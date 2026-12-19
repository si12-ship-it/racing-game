from pathlib import Path
ROOT = Path('/home/claude/racing-game-main')
p = ROOT / 'dist/assets/game-villages-v2.js'
s = p.read_text()

def sub(src, old, new, label, count=1):
    assert src.count(old) == count, f'{label}: expected {count}, got {src.count(old)}'
    return src.replace(old, new)

# ---- 1) 도로 폭 8 -> 6.6 (시각 밴드 / 판정 / AI 레인이 모두 이 값에서 파생) ----
s = sub(s, '  COURSE_DEFS = {', '  ROAD_HALF = 6.6,\n  COURSE_DEFS = {', 'ROAD_HALF def')
s = sub(s, 'half: 8,', 'half: ROAD_HALF,', 'half', count=2)
s = sub(s, '{ closed: !0, step: 1, halfWidth: 8 }', '{ closed: !0, step: 1, halfWidth: ROAD_HALF }', 'main halfWidth')
s = sub(s, '{ a: -10.4, b: -8, color:', '{ a: -10.4, b: -ROAD_HALF, color:', 'band1')
s = sub(s, '              a: -8,\n              b: -7.1,', '              a: -ROAD_HALF,\n              b: -(ROAD_HALF - 0.9),', 'band2')
s = sub(s, '              a: -7.1,\n              b: -0.18,', '              a: -(ROAD_HALF - 0.9),\n              b: -0.18,', 'band3')
s = sub(s, '              a: 0.18,\n              b: 7.1,', '              a: 0.18,\n              b: ROAD_HALF - 0.9,', 'band4')
s = sub(s, '              a: 7.1,\n              b: 8,', '              a: ROAD_HALF - 0.9,\n              b: ROAD_HALF,', 'band5')
s = sub(s, '{ a: 8, b: 10.4, color:', '{ a: ROAD_HALF, b: 10.4, color:', 'band6')

# ---- 2) 장애물 시스템 전면 교체 ----
a = s.index('    buildThemedObstacles() {')
b = s.index('    get length() {', a)
NEW = r'''    buildThemedObstacles() {
      const props = new p();
      this.solids = [];
      this.movers = [];
      this.anim = [];
      const len = this.main.length, mapId = this.mapId, PI = Math.PI;
      const hash = (i) => { const x = Math.sin(i * 127.1 + mapId.length * 311.7 + len) * 43758.5453; return x - Math.floor(x); };
      const G = {
        sph: new m(1, 1), box: new j(1, 1, 1), cyl: new HAZARD_CYLINDER(1, 1, 1, 12),
        cone: new HAZARD_CYLINDER(0, 1, 1, 10), tor: new _(1, 0.16, 6, 18), tri: new HAZARD_CYLINDER(1, 1, 1, 3),
      };
      const matCache = new Map();
      const mat = (color, em) => {
        const key = color + (em ? 'e' : '');
        if (!matCache.has(key)) matCache.set(key, new P({ color, roughness: 0.45, flatShading: !0, ...(em ? { emissive: color, emissiveIntensity: 0.4 } : {}) }));
        return matCache.get(key);
      };
      // part: [geom, color, x, y, z, sx, sy, sz, {rx, ry, rz, em, bob}]  (y는 지면 기준)
      const assemble = (parts, origin, yaw) => {
        const group = new p();
        for (const [g, color, x, y, z, sx, sy, sz, o = {}] of parts) {
          const mesh = new F(G[g], mat(color, o.em));
          mesh.position.set(x, y, z); mesh.scale.set(sx, sy, sz);
          mesh.rotation.set(o.rx || 0, o.ry || 0, o.rz || 0);
          mesh.castShadow = !0; mesh.receiveShadow = !0;
          group.add(mesh);
          if (o.bob) this.anim.push({ mesh, y: y, ph: hash(this.anim.length + 3) * 6.28 });
        }
        group.position.copy(origin); group.rotation.y = yaw;
        return group;
      };
      const R = ROAD_HALF;
      const THEMES = {
        candy: { color: '#ff77b7', confetti: ['#ff77b7', '#ffe36d', '#ffffff'], ring: '#ffe36d', defs: [
          { w: 2.8, d: 2.8, h: 3.4, parts: [['cone', '#ff5fae', 0, 1.5, 0, 1.55, 3.0, 1.55], ['sph', '#ffe36d', 0, 3.0, 0, 1.0, 0.38, 1.0, { em: 1 }], ['sph', '#ffffff', 0, 3.4, 0, 0.32, 0.32, 0.32, { bob: 1 }]] },
          { w: 2.8, d: 2.8, h: 3.0, parts: [['cyl', '#ffb35c', 0, 0.7, 0, 1.3, 1.4, 1.3], ['sph', '#ff8fd0', 0, 1.75, 0, 1.5, 1.0, 1.5], ['sph', '#ff2d55', 0, 2.75, 0, 0.45, 0.45, 0.45, { bob: 1 }]] },
          { w: 2.8, d: 1.6, h: 3.6, parts: [['cyl', '#ffffff', 0, 1.3, 0, 0.18, 2.6, 0.18], ['cyl', '#ff6bb5', 0, 3.0, 0, 1.6, 0.45, 1.6, { rx: PI / 2 }], ['tor', '#ffe36d', 0, 3.0, 0, 1.15, 1.15, 1.15, { em: 1 }]] },
        ], mover: { ry: 1.5, r: 1.5, roll: !0, parts: [['sph', '#ff4fa3', 0, 0, 0, 1.5, 1.5, 1.5], ['tor', '#ffffff', 0, 0, 0, 1.52, 1.52, 1.52], ['tor', '#ffe36d', 0, 0, 0, 1.52, 1.52, 1.52, { ry: PI / 2 }]] } },
        christmas: { color: '#a8edff', confetti: ['#ffffff', '#a8edff', '#e0394a'], ring: '#a8edff', defs: [
          { w: 2.8, d: 2.8, h: 3.0, parts: [['box', '#e0394a', 0, 1.4, 0, 2.7, 2.7, 2.7], ['box', '#ffe066', 0, 1.4, 0, 0.5, 2.78, 2.78], ['box', '#ffe066', 0, 1.4, 0, 2.78, 2.78, 0.5], ['tor', '#ffe066', 0, 3.0, 0, 0.5, 0.5, 0.5, { bob: 1 }]] },
          { w: 2.6, d: 2.6, h: 3.9, parts: [['sph', '#ffffff', 0, 1.05, 0, 1.25, 1.1, 1.25], ['sph', '#ffffff', 0, 2.3, 0, 0.95, 0.9, 0.95], ['sph', '#ffffff', 0, 3.3, 0, 0.68, 0.66, 0.68], ['cone', '#ff8a2a', 0, 3.3, -0.75, 0.13, 0.8, 0.13, { rx: -PI / 2 }], ['cyl', '#2b2b3a', 0, 3.95, 0, 0.55, 0.55, 0.55], ['cyl', '#2b2b3a', 0, 3.66, 0, 0.85, 0.08, 0.85], ['tor', '#e0394a', 0, 2.8, 0, 0.95, 0.95, 0.95, { rx: PI / 2 }]] },
          { w: 2.6, d: 2.6, h: 3.7, parts: [['cone', '#9eeaff', 0, 1.8, 0, 1.1, 3.6, 1.1, { em: 1 }], ['cone', '#bff3ff', 0.9, 1.1, 0.3, 0.7, 2.2, 0.7, { em: 1 }], ['cone', '#7fd8ff', -0.8, 0.9, -0.3, 0.6, 1.8, 0.6, { em: 1 }]] },
        ], mover: { ry: 1.6, r: 1.6, roll: !0, parts: [['sph', '#f3fbff', 0, 0, 0, 1.6, 1.6, 1.6], ['sph', '#a8edff', 0.9, 0.6, 0.6, 0.5, 0.5, 0.5], ['sph', '#a8edff', -0.7, -0.5, 0.9, 0.45, 0.45, 0.45], ['sph', '#a8edff', 0.2, 0.9, -0.8, 0.4, 0.4, 0.4]] } },
        autumn: { color: '#ffae38', confetti: ['#ef7b32', '#ffc34d', '#b94f32', '#ffe18a'], ring: '#ffae38', defs: [
          { w: 5.0, d: 1.6, h: 1.9, parts: [['cyl', '#9b5b35', 0, 0.95, 0, 0.85, 5.2, 0.85, { rz: PI / 2 }], ['cyl', '#e8c37a', -2.6, 0.95, 0, 0.86, 0.06, 0.86, { rz: PI / 2 }], ['cyl', '#e8c37a', 2.6, 0.95, 0, 0.86, 0.06, 0.86, { rz: PI / 2 }], ['cone', '#ff7a1a', 0, 2.1, 0, 0.3, 0.9, 0.3, { em: 1 }]] },
          { w: 3.4, d: 3.0, h: 2.4, parts: [['sph', '#ff8a1f', -0.8, 0.8, 0, 1.1, 0.9, 1.1], ['sph', '#ff7a12', 0.9, 0.75, 0.3, 1.0, 0.85, 1.0], ['sph', '#ff9a2a', 0, 1.7, 0, 0.9, 0.8, 0.9], ['cyl', '#5a7a2a', 0, 2.45, 0, 0.12, 0.4, 0.12]] },
          { w: 3.6, d: 2.4, h: 2.0, parts: [['cyl', '#e6c15a', 0, 1.0, 0, 1.0, 3.2, 1.0, { rz: PI / 2 }], ['cyl', '#b8863a', -0.9, 1.0, 0, 1.04, 0.14, 1.04, { rz: PI / 2 }], ['cyl', '#b8863a', 0.9, 1.0, 0, 1.04, 0.14, 1.04, { rz: PI / 2 }]] },
        ], mover: { ry: 1.1, r: 1.1, roll: !0, parts: [['cyl', '#9b5b35', 0, 0, 0, 1.1, 3.4, 1.1, { rx: PI / 2 }], ['cyl', '#e8c37a', 0, 0, 1.7, 1.12, 0.05, 1.12, { rx: PI / 2 }], ['cyl', '#e8c37a', 0, 0, -1.7, 1.12, 0.05, 1.12, { rx: PI / 2 }], ['box', '#5a3318', 0, 1.1, 0, 0.25, 0.12, 3.0]] } },
        cloud: { color: '#b9b4ff', confetti: ['#ffffff', '#b9b4ff', '#ffc8ef'], ring: '#ff8ecb', defs: [
          { w: 3.4, d: 3.0, h: 2.4, parts: [['sph', '#8f8cc9', 0, 1.2, 0, 1.5, 1.5, 1.5], ['sph', '#8f8cc9', -0.9, 1.1, 0.3, 1.1, 1.1, 1.1], ['sph', '#8f8cc9', 0.9, 1.05, -0.2, 1.15, 1.15, 1.15], ['sph', '#8f8cc9', 0.1, 1.95, 0, 1.0, 1.0, 1.0], ['cone', '#ffe14d', 0, 3.1, 0, 0.35, 0.9, 0.35, { rx: PI, em: 1, bob: 1 }]] },
          { w: 3.4, d: 1.6, h: 3.6, parts: [['tor', '#ff8ecb', 0, 1.9, 0, 1.6, 1.6, 1.6, { em: 1 }], ['sph', '#ffe14d', 0, 1.9, 0, 0.75, 0.75, 0.75, { em: 1, bob: 1 }], ['cyl', '#b9b4ff', 0, 0.35, 0, 0.9, 0.7, 0.9]] },
          { w: 3.0, d: 3.0, h: 3.0, parts: [['sph', '#7e7bbf', 0, 2.4, 0, 1.3, 0.9, 1.3], ['sph', '#9a97d6', 0.6, 2.7, 0.2, 0.9, 0.7, 0.9], ['cone', '#7fd0ff', -0.5, 1.1, 0, 0.2, 1.2, 0.2, { rx: PI, em: 1 }], ['cone', '#7fd0ff', 0.5, 0.9, 0.3, 0.2, 1.0, 0.2, { rx: PI, em: 1 }], ['cone', '#7fd0ff', 0, 1.0, -0.5, 0.2, 1.1, 0.2, { rx: PI, em: 1 }]] },
        ], mover: { ry: 1.9, r: 1.4, roll: !1, parts: [['sph', '#8f8cc9', 0, 0, 0, 1.5, 1.2, 1.5], ['sph', '#8f8cc9', -1.0, -0.1, 0.2, 1.1, 0.9, 1.1], ['sph', '#8f8cc9', 1.0, -0.15, -0.2, 1.1, 0.9, 1.1], ['cone', '#ffe14d', 0, -1.2, 0, 0.4, 1.0, 0.4, { rx: PI, em: 1 }]] } },
      };
      const theme = THEMES[mapId] || THEMES.candy;
      // ---- 배치 금지 구간: 점프대/부스터/아이템/지름길/출발선 ----
      const zones = [];
      const zone = (c, before, after) => zones.push({ c, before, after });
      for (const r of this.ramps) zone(r.s, 8, r.length + 10);
      for (const pd of this.pads) if (pd.path === 'main') zone(pd.s, 6, 6);
      for (const it of this.itemSpots) if (it.path === 'main') zone(it.mainS, 7, 7);
      zone(this.shortMap.start, 6, 30); zone(this.shortMap.end, 30, 6);
      zone(0, 34, 20);
      const blocked = (s0, s1) => zones.some((z) => { const d0 = this.main.delta(z.c, s0); return d0 <= z.after && d0 + (s1 - s0) >= -z.before; });
      // ---- 생성기 ----
      const stat = (sPos, lateral, vi) => {
        const def = theme.defs[vi], ground = this.main.pointAt(sPos, lateral), yaw = this.main.yawAt(sPos);
        const pos = ground.clone().setY(ground.y + def.h / 2 - 0.1);
        this.physics.addStaticBox(pos, new A(def.w, def.h, def.d), new n().setFromAxisAngle(new A(0, 1, 0), yaw), 0, J(q.WALL, q.KART | q.DEBRIS));
        this.solids.push({ position: pos, radius: Math.max(def.w, def.d) / 2, hazard: !0, hit: !0, yaw, halfW: def.w / 2, halfD: def.d / 2, top: pos.y + def.h / 2, color: theme.color, confetti: theme.confetti });
        props.add(assemble(def.parts, ground, yaw));
        const ring = new F(new _(Math.max(def.w, def.d) * 0.68, 0.12, 8, 24), mat(theme.ring, !0));
        ring.rotation.x = PI / 2; ring.position.copy(ground).setY(ground.y + 0.05); props.add(ring);
      };
      const moverAt = (sPos, idx) => {
        const md = theme.mover, base = this.main.pointAt(sPos, 0), right = this.main.pointAt(sPos, 1).sub(base), yaw = this.main.yawAt(sPos);
        const group = new p(), roll = new p();
        for (const [g, color, x, y, z, sx, sy, sz, o = {}] of md.parts) {
          const mesh = new F(G[g], mat(color, o.em)); mesh.position.set(x, y, z); mesh.scale.set(sx, sy, sz);
          mesh.rotation.set(o.rx || 0, o.ry || 0, o.rz || 0); mesh.castShadow = !0; roll.add(mesh);
        }
        group.add(roll); group.rotation.y = yaw; props.add(group);
        const solid = { position: base.clone(), radius: 1.9, hazard: !0, hit: !0, yaw, halfW: 1.45, halfD: 1.45, top: base.y + md.ry + 1.4, color: theme.color, confetti: theme.confetti };
        this.solids.push(solid);
        this.movers.push({ group, roll, solid, base, right, md, amp: R - 2.3, period: 3.2 + hash(idx + 11) * 1.8, phase: hash(idx + 5) * 6.28 });
      };
      const sign = (sPos) => {
        for (const side of [-1, 1]) {
          const ground = this.main.pointAt(sPos, side * (R + 1.9));
          props.add(assemble([['cyl', '#d7d7e6', 0, 1.1, 0, 0.07, 2.2, 0.07], ['tri', '#ffd23f', 0, 2.5, 0, 0.7, 0.1, 0.7, { rx: PI / 2, em: 1 }], ['tri', '#2b1633', 0, 2.5, 0.07, 0.34, 0.1, 0.34, { rx: PI / 2 }]], ground, this.main.yawAt(sPos)));
        }
      };
      const KINDS = ['chicane', 'gate', 'mover'];
      let cursor = 26, idx = 0;
      while (cursor < len - 40) {
        const kind = KINDS[idx % KINDS.length];
        const extent = kind === 'chicane' ? 27 : kind === 'gate' ? 6 : 5;
        if (blocked(cursor - 4, cursor + extent)) { cursor += 5; continue; }
        const vi = Math.floor(hash(idx * 3 + 1) * 3), flip = hash(idx * 7 + 2) > 0.5 ? 1 : -1;
        if (kind === 'chicane') {
          for (let k = 0; k < 3; k += 1) stat(cursor + k * 12.5, flip * (k % 2 ? -1 : 1) * 3.6, Math.floor(hash(idx * 11 + k) * 3));
        } else if (kind === 'gate') {
          const g = [-2.4, 0, 2.4][Math.floor(hash(idx * 5 + 4) * 3)], off = 2.5 + theme.defs[vi].w / 2;
          stat(cursor, g - off, vi); stat(cursor, g + off, vi);
        } else moverAt(cursor, idx);
        sign(cursor - 22);
        cursor += extent + 24 + hash(idx) * 12; idx += 1;
      }
      this.group.add(props);
    }
    updateMovers(t) {
      for (const mv of this.movers || []) {
        const lat = mv.amp * Math.sin((t / mv.period) * 6.2832 + mv.phase);
        const y = mv.base.y + mv.md.ry + (mv.md.roll ? 0 : Math.sin(t * 2 + mv.phase) * 0.3);
        mv.group.position.set(mv.base.x + mv.right.x * lat, y, mv.base.z + mv.right.z * lat);
        if (mv.md.roll) mv.roll.rotation.z = -lat / mv.md.r;
        mv.solid.position.copy(mv.group.position);
        mv.solid.top = y + 1.4;
      }
    }
'''
s = s[:a] + NEW + s[b:]

# ---- 3) 애니메이션 훅(topper bob) + 이동 장애물 갱신 훅 ----
s = sub(s, '    updateVisuals(e) {\n      this.chevron.offset.y = -e * 1.6;', '    updateVisuals(e) {\n      this.chevron.offset.y = -e * 1.6;\n      for (const a of this.anim || []) a.mesh.position.y = a.y + Math.sin(e * 2.4 + a.ph) * 0.16;', 'updateVisuals')
s = sub(s, '      this.updateRemotes(e);\n      this.stepMapHazards(e);', '      this.updateRemotes(e);\n      this.track.updateMovers && this.track.updateMovers(this.raceTime);\n      this.stepMapHazards(e);', 'step hook')
p.write_text(s)
print('ok')
