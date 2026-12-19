from pathlib import Path
ROOT = Path('/home/claude/racing-game-main')

def sub(src, old, new, label):
    assert src.count(old) == 1, f'{label}: expected 1 match, got {src.count(old)}'
    return src.replace(old, new, 1)

# ---------------- game-villages-v2.js ----------------
p = ROOT / 'dist/assets/game-villages-v2.js'
s = p.read_text()

# 1) 온라인 동기화: 서버 스냅샷이 로컬 진행도/완주 상태를 덮어쓰지 않도록
start = s.index('      for (let n of e) {\n        if (n.id === t) {\n          if (Number.isInteger(n.finishPlace)')
end = s.index('        if (remote) continue;', start)
s = s[:start] + '''      this.netMyId = t;
      for (let n of e) {
        if (n.id === t) {
          this.applyNetFinish(n.id, n.finishPlace);
          continue;
        }
        let remote = this.remoteById.get(n.id);
        if (remote && Number.isFinite(n.progress)) {
          // 스냅샷은 레이스 중 0.5초 간격(+네트워크 지연)이라 로컬이 추적한 값보다 항상 늦다.
          // 로컬 완주 판정을 되돌리거나 진행도를 뒤로 덮어쓰면 "내가 1위"로 잘못 표시된다.
          const len = this.track.length, srv = Math.max(0, Math.min(1, n.progress)) * I.race.laps * len;
          const placed = Number.isInteger(n.finishPlace) && n.finishPlace > 0;
          const prev = remote.progress;
          const keep = prev.finished && (placed || n.progress >= 0.985);
          const u = keep ? prev.u : Math.max(prev.u, srv);
          remote.progress = { ...prev, u, finished: keep, lapsDone: keep ? prev.lapsDone : Math.min(prev.lapsDone, Math.floor(u / len)) };
          if (placed) this.applyNetFinish(n.id, n.finishPlace);
        }
''' + s[end:]

# 2) 서버 확정 순위 적용(스냅샷·race.finished 이벤트 공용) + 결과표 재정렬
s = sub(s, '    applyRemotePose(e, t) {', '''    applyNetFinish(id, place) {
      if (!Number.isInteger(place) || place < 1) return;
      const r = id === this.netMyId ? this.player : this.remoteById.get(id);
      if (!r) return;
      r.netFinishPlace = place;
      r.finishPlace = place;
      if (r !== this.player && !r.progress.finished) r.progress = { ...r.progress, finished: true, finishTime: this.raceTime };
      this.updateStandings();
      this.refreshOnlineResult();
    }
    refreshOnlineResult() {
      const res = this.finishedResult;
      if (!res || this.remoteById.size === 0) return;
      const key = (row) => (row.racer?.netFinishPlace > 0 ? row.racer.netFinishPlace : Infinity);
      res.rows.sort((a, b) => key(a) - key(b) || a.time - b.time);
      res.rows.forEach((row, i) => (row.place = i + 1));
      const me = res.rows.find((row) => row.me);
      if (me) { res.place = me.place; this.player.finishPlace = me.place; }
    }
    applyRemotePose(e, t) {''', 'applyNetFinish')

# 3) prepareOnlineRace: 이전 판의 확정 순위 초기화
s = sub(s, '      if (!this.player) return false;\n      for (const racer of this.racers) {',
        '      if (!this.player) return false;\n      this.player.netFinishPlace = 0; this.player.finishPlace = 0; this.netMyId = myId;\n      for (const racer of this.racers) {', 'prepareOnline')

# 4) 결과표: 서버 확정 전 로컬 추정으로 덮어쓰던 블록 제거, racer 참조 보관
s = sub(s, '''          me: e.isPlayer,
          estimated: !e.finished,
        };''', '''          me: e.isPlayer,
          estimated: !e.finished,
          racer: e,
        };''', 'rows racer')
a = s.index('      if (Number.isInteger(e.netFinishPlace) && e.netFinishPlace > 0) {\n        n.place = e.netFinishPlace;')
b = s.index('      this.finishedResult = {', a)
s = s[:a] + s[b:]
s = sub(s, '        place: e.netFinishPlace || n.place,\n        time: n.time,', '        place: n.place,\n        time: n.time,', 'result place')
s = sub(s, '        trackCoins: e.trackCoins || 0,\n      };\n    }\n    playerChecks(e) {',
        '        trackCoins: e.trackCoins || 0,\n      };\n      this.refreshOnlineResult();\n    }\n    playerChecks(e) {', 'refresh at finish')

# 5) 순위 정렬: 서버 확정 순위가 있으면 최우선
s = sub(s, '          finishTime: e.progress.finishTime,\n        })),\n      );\n      ((this.ordered',
        '          finishTime: e.netFinishPlace > 0 ? e.netFinishPlace - 1e6 : e.progress.finishTime,\n        })),\n      );\n      ((this.ordered', 'standings')
s = sub(s, '        place: e.finished ? e.finishPlace : e.place,\n        total:', '        place: e.finished ? (e.netFinishPlace || e.finishPlace) : e.place,\n        total:', 'hud place')

# 6) 온라인: 서버 확정 순위가 오기 전엔 결과 화면을 최대 4초 보류
s = sub(s, '''          this.resultTimer <= 0 &&
            this.finishedResult &&
            ((this.mode = `ended`),
            (this.resultsShown = !0),
            this.hooks.finished(this.finishedResult),
            this.stopExternalBgm(), this.music.start(Le))),''', '''          this.resultTimer <= 0 &&
            this.finishedResult &&
            (this.remoteById.size > 0 && !(this.player.netFinishPlace > 0) && (this.resultHold = (this.resultHold || 0) + 1) < 240
              ? (this.resultTimer = 0.02)
              : ((this.resultHold = 0),
                (this.mode = `ended`),
                (this.resultsShown = !0),
                this.hooks.finished(this.finishedResult),
                this.stopExternalBgm(), this.music.start(Le)))),''', 'result hold')
p.write_text(s)

# ---------------- index-ko-v2.js ----------------
p = ROOT / 'dist/assets/index-ko-v2.js'
s = p.read_text()
s = sub(s, '''        case `race.results`:''', '''        case `race.finished`:
          this.emit(`finished`, t.playerId, t.finishPlace);
          break;
        case `race.results`:''', 'recv finished')
s = sub(s, '''    sendProgress(e) {
      let t = performance.now();
      t - (this.lastProgressAt || 0) < 250 ||
        ((this.lastProgressAt = t), this.send({ type: `player.progress`, progress: e }));
    }''', '''    sendProgress(e) {
      let t = performance.now();
      // 결승선 통과(progress >= 1)는 250ms 스로틀을 우회해 즉시 한 번 보낸다(서버 순위 판정 지연 방지).
      const final = e >= 1 && !this.finalSent;
      if (e < 0.5) this.finalSent = false;
      if (!final && t - (this.lastProgressAt || 0) < 250) return;
      this.lastProgressAt = t;
      if (final) this.finalSent = true;
      this.send({ type: `player.progress`, progress: e });
    }''', 'sendProgress')
s = sub(s, '''    c.on(`pose`, (e, t) => { if (m) l?.applyRemotePose(e,t); }),''',
        '''    c.on(`pose`, (e, t) => { if (m) l?.applyRemotePose(e,t); }),
    c.on(`finished`, (id, place) => { if (m) l?.applyNetFinish(id, place); }),''', 'wire finished')
# 동시 완주 프레임 타이브레이크: 결승선을 더 많이 넘은 쪽(=먼저 넘은 쪽)이 앞
s = sub(s, '''      e.finished && t.finished
        ? e.finishTime - t.finishTime''', '''      e.finished && t.finished
        ? e.finishTime - t.finishTime || t.u - e.u''', 'tiebreak')
p.write_text(s)
print('ok')
