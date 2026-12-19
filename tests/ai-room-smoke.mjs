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
try {
  const p = await open('방장');
  await p.locator('[data-act="online"]').click();
  await p.locator('[data-racer-name]').fill('방장');
  await p.locator('[data-lobby="create"]').click();
  await p.waitForFunction(() => window.__game.lobby.room?.code);
  const code = await p.evaluate(() => window.__game.lobby.room.code);
  const q = await open('친구');
  await q.locator('[data-act="online"]').click();
  await q.locator('[data-racer-name]').fill('친구');
  await q.locator('[data-room-code]').fill(code);
  await q.locator('[data-lobby="join"]').click();
  await q.waitForFunction(() => window.__game.lobby.room?.players.filter(x => x.connected).length === 2);
  // 친구에게는 AI 조절 버튼이 없고, 방장에게만 있다
  await p.waitForFunction(() => window.__game.lobby.room?.players.length === 2);
  assert.equal(await q.locator('[data-lobby="ai"]').count(), 0, '방장이 아니면 AI 조절 버튼이 없어야 합니다');
  assert.equal(await p.locator('[data-lobby="ai"]').count(), 2, '방장은 AI 줄이기/늘리기 버튼이 있어야 합니다');
  await p.locator('[data-lobby="mode"][data-value="team"]').click();
  await p.waitForFunction(() => window.__game.lobby.room?.mode === 'team');
  await p.locator('[data-lobby="ai"][data-value="1"]').click();
  await p.waitForFunction(() => window.__game.lobby.room?.aiCount === 1);
  await p.locator('[data-lobby="vote"][data-value="candy"]').click();
  await q.locator('[data-lobby="vote"][data-value="candy"]').click();
  await p.waitForFunction(() => window.__game.lobby.room?.voteCounts.candy === 2);
  assert.equal(await p.locator('[data-lobby="start"]').isDisabled(), true, '사람 2 + AI 1 = 홀수라 출발 불가');
  await p.locator('[data-lobby="ai"][data-value="1"]').click();
  await p.waitForFunction(() => window.__game.lobby.room?.aiCount === 2);
  await q.waitForFunction(() => window.__game.lobby.room?.aiCount === 2);
  assert.equal(await p.locator('[data-lobby="start"]').isDisabled(), false);
  await p.screenshot({ path: '/tmp/lobby-host.png' });
  await q.screenshot({ path: '/tmp/lobby-guest.png' });
  await p.locator('[data-lobby="start"]').click();
  await Promise.all([p, q].map(page => page.waitForFunction(() => window.__game.ui.screen === 'hud' && window.__game.game.phase === 'racing', undefined, { timeout: 40_000 })));
  const info = page => page.evaluate(() => { const g = window.__game.game; return { racers: g.racers.length, remotes: g.remoteById.size, localAi: g.netAiById.size, team: g.netMode, mate: !!g.teamMateRacer(), mateAi: g.teamMateId?.startsWith('ai-') || false }; });
  const hostInfo = await info(p), guestInfo = await info(q);
  console.log('host', JSON.stringify(hostInfo), 'guest', JSON.stringify(guestInfo));
  assert.equal(hostInfo.racers, 4); assert.equal(hostInfo.localAi, 2); assert.equal(hostInfo.remotes, 1);
  assert.equal(guestInfo.racers, 4); assert.equal(guestInfo.localAi, 0); assert.equal(guestInfo.remotes, 3);
  // AI가 실제로 달리고, 친구 화면에서도 같은 AI가 움직이는지
  const aiPos = page => page.evaluate(() => [...window.__game.game.remoteById.entries()].filter(([id]) => id.startsWith('ai-')).map(([id, r]) => [id, r.position.x, r.position.z]));
  const hostAi = () => p.evaluate(() => [...window.__game.game.netAiById.entries()].map(([id, r]) => [id, r.position.x, r.position.z]));
  const h0 = await hostAi(), g0 = await aiPos(q);
  await p.evaluate(() => { const g = window.__game.game; g.player.kart.boost && g.player.kart.boost(3, 1.5); });
  await p.waitForTimeout(4000);
  const h1 = await hostAi(), g1 = await aiPos(q);
  const moved = (a, b) => a.some(([id, x, z]) => { const o = b.find(e => e[0] === id); return Math.hypot(o[1] - x, o[2] - z) > 3; });
  assert.ok(moved(h0, h1), '방장 화면의 AI가 달려야 합니다');
  assert.ok(moved(g0, g1), '친구 화면에서도 AI가 움직여야 합니다');
  // 줄: 구슬이 끊김 없이 이어져 있는지(이웃 구슬 간격 < 지름)
  for (const [label, page] of [['방장', p], ['친구', q]]) {
    for (let k = 0; k < 6; k += 1) {
      const rope = await page.evaluate(() => {
        const g = window.__game.game; const r = g.rope; if (!r || !r.group.visible) return null;
        const v = r.beads.filter(b => b.visible); let worst = 0;
        for (let i = 1; i < v.length; i += 1) worst = Math.max(worst, v[i].position.distanceTo(v[i - 1].position) / (v[i].scale.x * 2));
        return { n: v.length, worst };
      });
      assert.ok(rope, `${label}: 팀매치 줄이 보여야 합니다`);
      assert.ok(rope.worst < 1.2, `${label}: 줄 구슬 사이가 벌어져 끊겨 보입니다 (${rope.worst})`);
      await page.waitForTimeout(400);
    }
  }
  // 줄을 억지로 길게 늘려도(40m) 이어져 보여야 한다
  const far = await p.evaluate(() => {
    const g = window.__game.game; const mate = g.teamMateRacer(); const me = g.player;
    mate.kart.teleport && me.kart.teleport(new me.position.constructor(me.position.x + 40, me.position.y, me.position.z), me.kart.yaw);
    g.stepRope(0.016);
    const v = g.rope.beads.filter(b => b.visible); let worst = 0;
    for (let i = 1; i < v.length; i += 1) worst = Math.max(worst, v[i].position.distanceTo(v[i - 1].position) / (v[i].scale.x * 2));
    return { visible: g.rope.group.visible, n: v.length, worst };
  });
  console.log('far rope', JSON.stringify(far));
  assert.ok(far.visible && far.worst < 1.2, '멀리 떨어져도 줄이 이어져 보여야 합니다');
  assert.deepEqual(errors, [], '브라우저 런타임 오류가 없어야 합니다');
  console.log('PASS: 방장 AI 수 조절, 팀매치 AI 편성, AI 동기화, 끊기지 않는 줄');
} finally {
  await browser.close();
}
