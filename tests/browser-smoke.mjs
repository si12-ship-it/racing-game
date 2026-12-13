import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import path from 'node:path';
import { chromium } from 'playwright';

const base = process.env.GAME_URL || 'http://127.0.0.1:8787';
const artifacts = process.env.TEST_ARTIFACTS || path.resolve('test-artifacts');
await mkdir(artifacts, { recursive: true });
const browser = await chromium.launch({ headless: true, args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const errors = [];
const contexts = [];
async function open(label) {
  const context = await browser.newContext({ viewport: { width: 1100, height: 720 }, locale: 'ko-KR' });
  contexts.push(context);
  await context.addInitScript(() => localStorage.setItem('critterkart.save',JSON.stringify({version:2,locale:'ko',quality:'low',tutorialDone:true,muted:true})));
  const page = await context.newPage();
  page.on('pageerror', e => { errors.push(`${label}: ${e.stack}`); console.error('PAGEERROR',label,e.message); });
  console.log(label, '로딩 시작');
  await page.goto(base);
  await page.waitForFunction(() => window.__game && window.__game.ui.screen === 'title', undefined, { timeout: 90_000 });
  console.log(label, '게임 초기화 통과');
  return page;
}
try {
  const p = await open('클라이언트 1');
  assert.equal(await p.locator('html').getAttribute('lang'), 'ko');
  await p.locator('[data-act="race"]').click();
  await p.waitForFunction(() => window.__game.ui.screen === 'select');
  await p.waitForTimeout(400);
  await p.screenshot({ path: `${artifacts}/characters.png`, animations:'disabled' });
  await p.locator('[data-act="start"]').click();
  await p.waitForFunction(() => window.__game.ui.screen === 'lobby');
  await p.waitForTimeout(400);
  await p.screenshot({ path: `${artifacts}/map-vote-solo.png`, animations:'disabled' });
  for (const map of ['candy','christmas','autumn','cloud']) {
    await p.locator(`[data-lobby="vote"][data-value="${map}"]`).click();
    assert.equal(await p.evaluate(() => window.__game.game.theme), map);
  }
  await p.locator('[data-lobby="start"]').click();
  await p.waitForFunction(() => window.__game.ui.screen === 'hud');
  await p.evaluate(() => {
    const {game, input} = window.__game;
    game.phase='racing'; game.phaseTime=0; game.autopilot=false;
    game.player.item='shield'; game.player.roulette=0;
    input.clearPresses();
  });
  await p.keyboard.press('Space');
  await p.waitForTimeout(200);
  assert.equal(await p.evaluate(() => window.__game.game.player.item), 'shield', '스페이스바는 아이템을 사용하지 않아야 합니다');
  await p.keyboard.press('e');
  await p.waitForFunction(() => window.__game.game.player.item === null && window.__game.game.player.shieldTime > 0);
  assert.equal(await p.locator('[data-place-suf]').textContent(), '위');
  console.log('한국어 순위, E키 사용, 스페이스바 비사용 통과');
  for (const map of ['candy','christmas','autumn','cloud']) {
    await p.evaluate(id => {
      const {game,ui}=window.__game;
      game.setTheme(id); game.startRace('hamster',false);
      game.phase='countdown'; game.phaseTime=-600;
      game.cam.mode='chase'; game.cam.snap();
      ui.resetHud(); ui.show('hud');
    },map);
    await p.waitForTimeout(350);
    await p.screenshot({path:`${artifacts}/map-${map}.png`});
    assert.equal(await p.evaluate(() => window.__game.game.theme),map);
  }
  console.log('맵 4종 전환 및 렌더링 통과');
  // Use real UI for room creation, joining and map voting.
  await p.evaluate(() => window.__game.ui.actions.quit());
  await p.locator('[data-act="online"]').click();
  await p.locator('[data-racer-name]').fill('방장 모찌');
  await p.locator('[data-lobby="create"]').click();
  await p.waitForFunction(() => window.__game.lobby.room?.code);
  const code = await p.evaluate(() => window.__game.lobby.room.code);
  console.log('방 생성 통과',code);
  await p.evaluate(()=>{ window.__game.game.render=()=>{}; });
  const q = await open('클라이언트 2');
  await q.evaluate(()=>{ window.__game.game.render=()=>{}; });
  await q.locator('[data-act="online"]').click();
  await q.locator('[data-racer-name]').fill('친구 토리');
  await q.locator('[data-lobby="character"][data-value="bunny"]').click();
  await q.locator('[data-room-code]').fill(code);
  await q.locator('[data-lobby="join"]').click();
  await q.waitForFunction(() => window.__game.lobby.room?.players.filter(p=>p.connected).length===2);
  await p.waitForFunction(() => window.__game.lobby.room?.players.filter(p=>p.connected).length===2);
  assert.equal(await p.locator('[data-lobby="start"]').isDisabled(),true);
  assert.equal(await q.locator('[data-lobby="start"]').isDisabled(),true);
  await p.locator('[data-lobby="vote"][data-value="christmas"]').click();
  await q.locator('[data-lobby="vote"][data-value="autumn"]').click();
  await q.waitForFunction(() => window.__game.lobby.room?.voteCounts.autumn===1);
  await q.locator('[data-lobby="vote"][data-value="christmas"]').click();
  await p.waitForFunction(() => window.__game.lobby.room?.voteCounts.christmas===2);
  await p.screenshot({path:`${artifacts}/map-vote-online.png`});
  assert.equal(await p.locator('[data-lobby="start"]').isDisabled(),false);
  assert.equal(await q.locator('[data-lobby="start"]').isDisabled(),true);
  await p.locator('[data-lobby="start"]').click();
  await Promise.all([p,q].map(page => page.waitForFunction(() => window.__game.ui.screen==='hud' && window.__game.game.phase==='racing',undefined,{timeout:30_000})));
  const states = await Promise.all([p,q].map(page => page.evaluate(() => ({theme:window.__game.game.theme,phase:window.__game.game.phase,racers:window.__game.game.racers.length,remotes:window.__game.game.remoteById.size,seat:window.__game.net.playerId}))));
  for(const state of states){assert.equal(state.theme,'christmas');assert.equal(state.racers,2);assert.equal(state.remotes,1);}
  console.log('두 참가자 생성·입장·투표 변경·동일 맵 출발 통과',JSON.stringify(states));
  // Landscape mobile layout must remain scrollable with four map choices.
  const mobile = await browser.newContext({viewport:{width:844,height:390},locale:'ko-KR'});
  contexts.push(mobile);
  await mobile.addInitScript(() => localStorage.setItem('critterkart.save',JSON.stringify({version:2,locale:'ko',quality:'low',tutorialDone:true,muted:true})));
  const r = await mobile.newPage();
  r.on('pageerror',e=>errors.push(`모바일: ${e.message}`));
  await r.goto(base);
  await r.waitForFunction(()=>window.__game?.ui.screen==='title',undefined,{timeout:90_000});
  await r.evaluate(()=>window.__game.lobby.open('solo','bunny'));
  assert.equal(await r.locator('.map-card').count(),4);
  await r.screenshot({path:`${artifacts}/mobile-lobby.png`});
  assert.deepEqual(errors,[],'브라우저 런타임 오류가 없어야 합니다');
  console.log('PASS: 한국어, 캐릭터, 맵 4종, E키, 두 참가자 투표/출발, 모바일 대기실.');
} finally {
  await browser.close();
}
