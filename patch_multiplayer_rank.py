from pathlib import Path
ROOT=Path(__file__).parent
for rel in ['server/multiplayer/server.mjs','racing-game-main 2/server/multiplayer/server.mjs']:
 p=ROOT/rel;s=p.read_text()
 s=s.replace('finishedAt: null, mapVote: null,','finishedAt: null, finishPlace: null, mapVote: null,',1)
 s=s.replace('finishedAt: player.finishedAt, mapVote: player.mapVote,','finishedAt: player.finishedAt, finishPlace: player.finishPlace, mapVote: player.mapVote,',1)
 old="if (player.progress >= 1 && !player.finishedAt) { player.finishedAt = Date.now(); broadcast(room, { type: 'race.finished', playerId: player.id, finishedAt: player.finishedAt }) }"
 new="if (player.progress >= 1 && !player.finishedAt) { player.finishedAt = Date.now(); player.finishPlace = [...room.players.values()].filter(member => member.finishedAt).length; broadcast(room, { type: 'race.finished', playerId: player.id, finishedAt: player.finishedAt, finishPlace: player.finishPlace }) }"
 if old not in s: raise SystemExit(f'finish handler missing {rel}')
 s=s.replace(old,new,1)
 old="players: [...room.players.values()].sort((a, b) => (b.progress - a.progress) || ((a.finishedAt || Infinity) - (b.finishedAt || Infinity))).map(publicPlayer)"
 new="players: [...room.players.values()].sort((a, b) => (a.finishPlace ?? Infinity) - (b.finishPlace ?? Infinity) || (b.progress - a.progress) || ((a.finishedAt || Infinity) - (b.finishedAt || Infinity))).map(publicPlayer)"
 if old not in s: raise SystemExit(f'results sort missing {rel}')
 s=s.replace(old,new,1)
 p.write_text(s)

for rel in ['dist/assets/game-villages-v2.js','racing-game-main 2/dist/assets/game-villages-v2.js']:
 p=ROOT/rel;s=p.read_text()
 old='''      for (let n of e) {
        if (n.id === t || this.remoteById.has(n.id)) continue;
        let e = le(n.character),'''
 new='''      for (let n of e) {
        if (n.id === t) {
          if (Number.isInteger(n.finishPlace) && n.finishPlace > 0) {
            this.player.netFinishPlace = n.finishPlace;
            this.player.finishPlace = n.finishPlace;
            if (this.finishedResult) {
              this.finishedResult.place = n.finishPlace;
              const ownRow = this.finishedResult.rows.find(row => row.me);
              if (ownRow) ownRow.place = n.finishPlace;
              this.finishedResult.rows.sort((a, b) => a.place - b.place);
              if (this.phase === `done`) this.hooks.banner(`finish`, { place: n.finishPlace });
            }
          }
          continue;
        }
        let remote = this.remoteById.get(n.id);
        if (remote && n.progress && Number.isFinite(n.progress)) {
          const u = Math.max(0, Math.min(1, n.progress)) * I.race.laps * this.track.length;
          remote.progress = {
            ...remote.progress,
            u,
            finished: Number.isInteger(n.finishPlace) && n.finishPlace > 0,
            finishTime: Number.isInteger(n.finishPlace) && n.finishPlace > 0 ? n.finishPlace : 0,
          };
          if (remote.progress.finished) remote.finishPlace = n.finishPlace;
        }
        if (remote) continue;
        let e = le(n.character),'''
 if old not in s: raise SystemExit(f'sync block anchor missing {rel}')
 s=s.replace(old,new,1)
 # Update local result place from authoritative server result at the instant result is formed.
 old='''      let n = t.find((e) => e.me);
      this.finishedResult = {
        rows: t,
        place: n.place,'''
 new='''      let n = t.find((e) => e.me);
      if (Number.isInteger(e.netFinishPlace) && e.netFinishPlace > 0) {
        n.place = e.netFinishPlace;
        t.sort((a, b) => (a.me ? e.netFinishPlace : a.place) - (b.me ? e.netFinishPlace : b.place));
        t.forEach((row, ix) => { if (!row.me) row.place = Math.max(row.place, ix + 1); });
      }
      this.finishedResult = {
        rows: t,
        place: e.netFinishPlace || n.place,'''
 if old not in s: raise SystemExit(f'result place anchor missing {rel}')
 s=s.replace(old,new,1)
 p.write_text(s)
