from pathlib import Path
root=Path('/home/ubuntu/neonnibble')
p=root/'dist/assets/index-b-ZAG8IO.js'
s=p.read_text()
s='import { RaceLobby } from "./raceLobby.js";\n'+s
s=s.replace('item: [`Space`, `KeyE`]', 'item: [`KeyE`]')
s=s.replace('q(`Space`, !0)', 'q(`E`, !0)')
s=s.replace('`名`', '`위`')
s=s.replace('`사탕 상자를 부수면 아이템을 얻어요`','`선물 상자를 통과하면 아이템을 얻어요. E키로 사용하세요`')
s=s.replace('`{space}을(를) 눌러 아이템 사용`','`{space}키를 눌러 아이템 사용`')
s=s.replace('"game.subtitle": `네온 스낵 거리 야간 그랑프리`','"game.subtitle": `친구와 함께 떠나는 마을 그랑프리`')
s=s.replace('"game.tagline": `꼬마 레이서 여섯 명, 세 바퀴 질주! 거리 전체가 반짝여요.`','"game.tagline": `네 개의 마을, 여섯 레이서. 투표로 고르고 신나게 달려요!`')
s=s.replace('<span class="logo-sub">NEON SNACK STREET</span>', '<span class="logo-sub">사탕 · 크리스마스 · 가을 · 구름</span>')
s=s.replace('· Neon Snack Street`', '· 마을 그랑프리`')
s=s.replace('`글꼴: Sora, Figtree, Noto Sans CJK (SIL OFL 1.1)`','`글꼴: Sora, Figtree, Noto Sans KR (SIL OFL 1.1)`')
s=s.replace('aria-label="pause"', 'aria-label="일시 정지"')
s=s.replace('locale: ``,', 'locale: `ko`,')
s=s.replace('return e === `en` || e === `ko` ? e : Ft(t);', 'return e === `en` ? `en` : `ko`;')
s=s.replace('locale: n.locale === `en` || n.locale === `ko` ? n.locale : ``,','locale: n.locale === `en` ? `en` : `ko`,')
s=s.replace('`WebSocket connection failed`','`게임 서버에 연결하지 못했어요`')
s=s.replace('`Multiplayer error`','`온라인 연결 오류가 발생했어요`')
s=s.replace('this.emit(`countdown`, t.startsAt, t.durationMs);','this.emit(`countdown`, t.startsAt, t.durationMs, t.mapId);')
s=s.replace('this.emit(`room`, t.room);','if (t.serverTime) this.serverOffset = t.serverTime - Date.now();\n          this.emit(`room`, t.room);')
s=s.replace('lastPoseAt = 0;\n    roomCode', 'lastPoseAt = 0;\n    serverOffset = 0;\n    roomCode')
s=s.replace('t.addEventListener(`close`, () => this.emit(`close`)),','t.addEventListener(`close`, () => { if (this.socket === t) this.emit(`close`); }),')
s=s.replace('(this.socket?.close(), (this.socket = void 0));','(this.socket?.close(), (this.socket = void 0));\n      this.roomCode = ``; this.playerId = ``; this.resumeToken = ``;')
s=s.replace('let t = !n.data.tutorialDone;','let t = !m && !n.data.tutorialDone;')
s=s.replace('(p = y(e)),','(p = m ? Promise.resolve() : y(e)),')
start=s.index('    ee = async () => {',s.index('async function bn()'))
end=s.index('    b = (e) => {',start)
s=s[:start]+'''    ee = () => {
      if (!l) return;
      if (c.socket) c.close();
      m = !1; g = void 0;
      l.toTitle();
      lobby.open(`entry`, S.selected || n.data.character);
    },
'''+s[end:]
s=s.replace('S.onlineNotice(`Online leaderboard unavailable: ${f}`)', 'S.onlineNotice(`온라인 순위표를 이용할 수 없어요: ${f}`)')
s=s.replace('S.onlineNotice(`Online leaderboard unavailable: ${n.error}`)', 'S.onlineNotice(`온라인 순위표를 이용할 수 없어요: ${n.error}`)')
s=s.replace('`Online leaderboard updated.`', '`온라인 순위표를 갱신했어요.`')
s=s.replace('`Score submitted; board refresh unavailable.`', '`기록을 제출했지만 순위표를 새로 불러오지 못했어요.`')
start=s.index('  (c.on(`room`, (e) => {', s.index('async function bn()'))
end=s.index('  let x = () => {',start)
s=s[:start]+'''  const beginOnline = (startsAt, mapId) => {
    if (m || !l || !g) return;
    m = !0;
    u = g.players.find(e => e.id === c.playerId)?.character || lobby.character;
    l.setTheme(mapId || g.selectedMap || `candy`);
    v(u);
    l.prepareOnlineRace(g.players, c.playerId);
    l.phase = `countdown`;
    l.phaseTime = 3.6 - Math.max(0, (startsAt - (Date.now() + c.serverOffset)) / 1000);
    l.countdownShown = 4;
    l.cam.mode = `chase`; l.cam.snap();
  };
  (c.on(`welcome`, () => lobby.joined()),
    c.on(`room`, (e) => {
      g = e;
      if (!m) lobby.update(e);
      if (e.phase === `countdown` && !m) beginOnline(e.phaseEndsAt, e.selectedMap);
      if (m) l?.syncOnlinePlayers(e.players, c.playerId);
    }),
    c.on(`countdown`, (startsAt, duration, mapId) => beginOnline(startsAt,mapId)),
    c.on(`start`, () => {
      if (m && l?.phase === `countdown`) l.phaseTime = Math.max(l.phaseTime,3.6);
    }),
    c.on(`error`, message => lobby.error(message)),
    c.on(`close`, () => {
      if (m) { l?.pause(); S.show(`lobby`); }
      lobby.error(`서버 연결이 끊겼어요. 뒤로 나가 새 방을 만들어 주세요.`);
    }),
    c.on(`pose`, (e, t) => { if (m) l?.applyRemotePose(e,t); }));
'''+s[end:]
s=s.replace('      (l?.toTitle(), S.show(`title`));','      m = !1; g = void 0; c.close();\n      (l?.toTitle(), S.show(`title`));')
s=s.replace('      startRace: (e) => v(e),','      startRace: (e) => {\n        u=e; n.update({character:e});\n        lobby.open(`solo`,e);\n      },')
s=s.replace('      restart: () => v(u),','      restart: () => { if (m) { re(); ee(); } else lobby.open(`solo`,u); },')
s=s.replace('      again: () => v(u),','      again: () => { if (m) { re(); ee(); } else lobby.open(`solo`,u); },')
s=s.replace('      race: () => {\n        (a.unlock(),', '      race: () => {\n        m = !1; g = void 0; c.close();\n        (a.unlock(),')
s=s.replace('          (S.showResults(e), b(e.time));','          S.showResults(e); if (!m) b(e.time);')
s=s.replace('    case `select`:\n', '    case `select`:\n')
# Escape in the custom lobby leaves the room cleanly.
s=s.replace('        case `select`:\n          this.actions.backToTitle();','        case `lobby`:\n        case `select`:\n          this.actions.backToTitle();')
needle='  (S.show(`boot`), _(n.data));'
s=s.replace(needle,'''  const lobby = new RaceLobby({
    ui:S, net:c, save:n, roster:V, game:()=>l,
    onSolo:(character,mapId)=>{ m=!1; c.close(); g=void 0; l.setTheme(mapId); v(character); },
    onLeave:re,
  });
'''+needle)
s=s.replace('(window.__game = { game: T, ui: S, input: i, save: n })','(window.__game = { game: T, ui: S, input: i, save: n, lobby, net: c })')
s=s.replace('`Failed to start: ${String(e?.message ?? e).replace(/[<>&]/g, ``)}`','`게임을 시작하지 못했어요: ${String(e?.message ?? e).replace(/[<>&]/g, ``)}`')
s=s.replace('class="fatal">Failed to start:', 'class="fatal">게임을 시작하지 못했어요:')
p.write_text(s)
p=root/'dist/assets/index-Dd2P607V.css';s=p.read_text()
s=s.replace('Noto Sans SC','Noto Sans KR').replace('NotoSansSC-VF.subset.woff2','NotoSansKR-VF.woff2')
p.write_text(s)
p=root/'dist/index.html';s=p.read_text().replace('<html lang="en">','<html lang="ko">')
s=s.replace('<title>Neon Nibble Rally</title>','<title>네온 스낵 랠리 · 마을 그랑프리</title>')
s=s.replace('content="Neon Nibble Rally"','content="네온 스낵 랠리"')
s=s.replace('Race six tiny snack-street drivers through a glowing candy valley, drift around shortcuts, and battle for the fastest three-lap run.','사탕마을, 크리스마스 마을, 가을마을, 구름마을! 친구들과 맵을 투표하고 개성 넘치는 여섯 레이서로 함께 달려요.')
s=s.replace('  <!-- manus:game-sharing:start -->','    <link rel="stylesheet" href="./assets/lobby.css">\n    <link rel="preload" href="./fonts/NotoSansKR-VF.woff2" as="font" type="font/woff2" crossorigin>\n  <!-- manus:game-sharing:start -->')
p.write_text(s)
print('Client, input, Korean UI and lobby integration updated.')
