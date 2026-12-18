from pathlib import Path

ROOT = Path(__file__).parent

# Extend the low-poly ground mesh for autumn's long southern section.
for rel in ['dist/assets/game-villages-v2.js', 'racing-game-main 2/dist/assets/game-villages-v2.js']:
    p = ROOT / rel
    s = p.read_text()
    old = '''  let w = -270,
    D = -280,
    O = 3.4,
    k = new Float32Array(16588),'''
    new = '''  let w = -270,
    D = mapId === `autumn` ? -450 : -280,
    O = 3.4,
    terrainRows = mapId === `autumn` ? 180 : 115,
    terrainCols = 142,
    terrainStride = terrainCols + 1,
    k = new Float32Array((terrainRows + 1) * terrainStride),'''
    if old not in s: raise SystemExit(f'terrain dimensions anchor missing: {rel}')
    s=s.replace(old,new,1)
    s=s.replace('for (let e = 0; e <= 115; e += 1)\n    for (let t = 0; t <= 142; t += 1) k[e * 143 + t] = ne(w + t * O, D + e * O);',
                'for (let e = 0; e <= terrainRows; e += 1)\n    for (let t = 0; t <= terrainCols; t += 1) k[e * terrainStride + t] = ne(w + t * O, D + e * O);',1)
    s=s.replace('for (let e = 0; e < 115; e += 1)\n    for (let t = 0; t < 142; t += 1) {',
                'for (let e = 0; e < terrainRows; e += 1)\n    for (let t = 0; t < terrainCols; t += 1) {',1)
    s=s.replace('k[e * 143 + t],\n        a = k[e * 143 + t + 1],\n        o = k[(e + 1) * 143 + t],\n        s = k[(e + 1) * 143 + t + 1];',
                'k[e * terrainStride + t],\n        a = k[e * terrainStride + t + 1],\n        o = k[(e + 1) * terrainStride + t],\n        s = k[(e + 1) * terrainStride + t + 1];',1)
    if 'k[e * 143 + t]' in s[s.find('let re = []'):s.find('let ge =')]:
        raise SystemExit(f'fixed grid strides remain in mesh generation: {rel}')
    p.write_text(s)

# Widen the autumn return side so parallel road/rail envelopes remain visually distinct.
for rel in ['dist/assets/game-villages-v2.js', 'racing-game-main 2/dist/assets/game-villages-v2.js']:
    p=ROOT/rel; s=p.read_text()
    changes={
        '[-18, -398, 0], [-92, -374, 1], [-140, -332, 3], [-158, -278, 5],\n        [-160, -220, 4], [-136, -168, 2], [-96, -122, 0], [-86, -64, 0],':
        '[-18, -398, 0], [-112, -386, 1], [-180, -344, 3], [-218, -286, 5],\n        [-222, -220, 4], [-204, -166, 2], [-164, -120, 0], [-112, -64, 0],'
    }
    for old,new in changes.items():
        if old not in s: raise SystemExit(f'autumn path anchor missing: {rel}')
        s=s.replace(old,new,1)
    p.write_text(s)

# Keep sequencer-owned scheduled voices cancellable, so switching to/from race or title
# cannot leave old, future-scheduled notes playing under a newly started tune.
for rel in ['dist/assets/index-ko-v2.js', 'racing-game-main 2/dist/assets/index-ko-v2.js']:
    p=ROOT/rel; s=p.read_text()
    old='''  jt = class {
    audio;
    timer = 0;'''
    new='''  jt = class {
    audio;
    activeNodes = new Set();
    timer = 0;'''
    if old not in s: raise SystemExit(f'music class anchor missing: {rel}')
    s=s.replace(old,new,1)
    old='''    stop() {
      ((this.song = void 0), clearTimeout(this.timer));
      let e = this.audio.ctx;
      (this.bus.gain.cancelScheduledValues(e.currentTime),
        this.bus.gain.setTargetAtTime(1e-4, e.currentTime, 0.1));
    }
    voices() {'''
    new='''    stop() {
      ((this.song = void 0), clearTimeout(this.timer));
      let e = this.audio.ctx;
      (this.bus.gain.cancelScheduledValues(e.currentTime),
        this.bus.gain.setTargetAtTime(1e-4, e.currentTime, 0.015));
      for (let node of this.activeNodes) {
        try { node.stop(e.currentTime + 0.01); } catch {}
      }
      this.activeNodes.clear();
    }
    trackNode(node) {
      this.activeNodes.add(node);
      node.addEventListener(`ended`, () => this.activeNodes.delete(node), { once: !0 });
      return node;
    }
    voices() {'''
    if old not in s: raise SystemExit(f'music stop anchor missing: {rel}')
    s=s.replace(old,new,1)
    # Track the three oscillator voice kinds; note() uses l, kick/snare use i.
    for old,new in [
      ('l.start(i),\n            l.stop(i + a + 0.05));','this.trackNode(l).start(i),\n            l.stop(i + a + 0.05));'),
      ('i.start(n),\n            i.stop(n + 0.25));','this.trackNode(i).start(n),\n            i.stop(n + 0.25));'),
      ('i.start(n),\n            i.stop(n + 0.12));','this.trackNode(i).start(n),\n            i.stop(n + 0.12));'),
    ]:
      if old not in s: raise SystemExit(f'voice tracking anchor missing: {rel} {old[:20]}')
      s=s.replace(old,new,1)
    # noiseAt returns the source; let the sequencer cancel hat/snare noise too.
    old='''        o.start(t, Math.random() * 0.5),
        o.stop(t + n + 0.02));
    }
  },'''
    new='''        o.start(t, Math.random() * 0.5),
        o.stop(t + n + 0.02));
      return o;
    }
  },'''
    if old not in s: raise SystemExit(f'noise return anchor missing: {rel}')
    s=s.replace(old,new,1)
    s=s.replace('this.audio.noiseAt(t, n, 0.16, r, `bandpass`, 1800);','this.trackNode(this.audio.noiseAt(t, n, 0.16, r, `bandpass`, 1800));',1)
    s=s.replace('this.audio.noiseAt(t, e, r ? 0.14 : 0.04, n, `highpass`, 7e3);','this.trackNode(this.audio.noiseAt(t, e, r ? 0.14 : 0.04, n, `highpass`, 7e3));',1)
    p.write_text(s)
print('Autumn terrain/path and music sequencing bundles patched.')
