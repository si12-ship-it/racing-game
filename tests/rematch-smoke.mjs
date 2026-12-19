import assert from 'node:assert/strict';
import { chromium } from 'playwright';

const base = process.env.GAME_URL || 'http://127.0.0.1:8787';
const browser = await chromium.launch({ headless: true, args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const errors = [];
async function open(label) {
  const context = await browser.newContext({ viewport: { width: 1000, height: 700 }, locale: 'ko-KR' });
  await context.addInitScript(() => localStorage.setItem('critterkart.save', JSON.stringify({ version: 2, locale: 'ko', quality: 'low', tutorialDone: true, muted: true })));
  const page = await context.newPage();
  page.on('pageerror', e => { errors.push(`${label}: ${e.stack}`); console.error('PAGEERROR', label, e.message); });
  await page.goto(base);
  await page.waitForFunction(() => window.__game && window.__game.ui.screen === 'title', undefined, { timeout: 90_000 });
  return page;
}
const racing = page => page.waitForFunction(() => window.__game.ui.screen === 'hud' && window.__game.game.phase === 'racing', undefined, { timeout: 40_000 });
const inLobby = (page, code, phase = 'lobby') => page.waitForFunction(([c, ph]) => { const l = window.__game.lobby; return window.__game.ui.screen === 'lobby' && l.mode === 'room' && l.room?.code === c && l.room.phase === ph && window.__game.net.socket?.readyState === 1; }, [code, phase], { timeout: 20_000 });
try {
  const p = await open('방장'); const q = await open('친구');
  await p.locator('[data-act="online"]').click(); await p.locator('[data-racer-name]').fill('방장');
  await p.locator('[data-lobby="create"]').click();
  await p.waitForFunction(() => window.__game.lobby.room?.code);
  const code = await p.evaluate(() => window.__game.lobby.room.code);
  await q.locator('[data-act="online"]').click(); await q.locator('[data-racer-name]').fill('친구');
  await q.locator('[data-room-code]').fill(code); await q.locator('[data-lobby="join"]').click();
  await p.waitForFunction(() => window.__game.lobby.room?.players.filter(x => x.connected).length === 2);
  const vote = async () => { await p.locator('[data-lobby="vote"][data-value="candy"]').click(); await q.locator('[data-lobby="vote"][data-value="candy"]').click(); await p.waitForFunction(() => window.__game.lobby.room?.voteCounts.candy === 2); };
  await vote(); await p.locator('[data-lobby="start"]').click();
  await Promise.all([racing(p), racing(q)]);
  // 시나리오 A: 방장이 경기 도중 '다시 시작' → 연결을 유지한 채 같은 방 대기실, 친구가 끝내면 새 판 준비
  await p.evaluate(() => window.__game.ui.actions.restart());
  await inLobby(p, code, 'racing');
  assert.match(await p.locator('.lobby-footer button').textContent(), /기다리는 중/);
  await q.evaluate(() => window.__game.net.send({ type: 'player.progress', progress: 1 }));
  await inLobby(p, code, 'lobby');
  console.log('A: 도중 다시 시작 → 같은 방 대기실 복귀 OK');
  // 시나리오 B: 둘 다 완주 후 '한 판 더'
  await q.evaluate(() => window.__game.ui.actions.again());
  await inLobby(q, code, 'lobby');
  await vote();
  assert.equal(await p.locator('[data-lobby="start"]').isDisabled(), false);
  await p.locator('[data-lobby="start"]').click();
  await Promise.all([racing(p), racing(q)]);
  await Promise.all([p, q].map(page => page.evaluate(() => window.__game.net.send({ type: 'player.progress', progress: 1 }))));
  await p.waitForTimeout(1500);
  await Promise.all([p, q].map(page => page.evaluate(() => window.__game.ui.actions.again())));
  await Promise.all([inLobby(p, code), inLobby(q, code)]);
  const codes = await Promise.all([p, q].map(page => page.evaluate(() => window.__game.net.roomCode)));
  assert.deepEqual(codes, [code, code]);
  console.log('B: 한 판 더 → 같은 방 코드로 대기실 복귀, 재출발 OK');
  assert.deepEqual(errors, []);
  console.log('PASS: 다시 시작해도 방 코드를 다시 입력하지 않는다');
} finally { await browser.close(); }
