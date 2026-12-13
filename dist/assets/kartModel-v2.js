import {
  A as e,
  Bt as t,
  C as n,
  In as r,
  M as i,
  Nt as a,
  Rn as o,
  U as s,
  V as c,
  W as l,
  Yn as u,
  _ as d,
  bt as f,
  d as p,
  h as m,
  lr as h,
  o as g,
  p as _,
  pr as v,
  s as y,
  vt as b,
  wt as x,
  yt as S,
  zn as C,
} from "./three.core-xXX0mxsb.js";
import { p as w } from "./index-ko-v2.js";
var T = new x({
    vertexColors: !0,
    flatShading: !0,
    roughness: 0.62,
    metalness: 0.02,
  }),
  E = class {
    list = [];
    add(e, n, r = [0, 0, 0], a = [0, 0, 0], o = [1, 1, 1]) {
      let s = e.index ? e.toNonIndexed() : e.clone();
      s.deleteAttribute(`uv`);
      let c = new b().compose(
        new h(...r),
        new t().setFromEuler(new i(...a)),
        new h(...o),
      );
      s.applyMatrix4(c);
      let l = new m(n),
        u = s.getAttribute(`position`).count,
        d = new Float32Array(u * 3);
      for (let e = 0; e < u; e += 1)
        ((d[e * 3] = l.r), (d[e * 3 + 1] = l.g), (d[e * 3 + 2] = l.b));
      return (s.setAttribute(`color`, new y(d, 3)), this.list.push(s), this);
    }
    limb(e, n, r, a) {
      let o = new h(...e),
        s = new h(...n),
        c = o.distanceTo(s),
        l = new p(r, Math.max(0.01, c), 2, 6),
        u = new t().setFromUnitVectors(
          new h(0, 1, 0),
          s.clone().sub(o).normalize(),
        ),
        d = new i().setFromQuaternion(u),
        f = o.add(s).multiplyScalar(0.5);
      return this.add(l, a, [f.x, f.y, f.z], [d.x, d.y, d.z]);
    }
    mesh(e = T) {
      let t = w(this.list, !1);
      t.computeVertexNormals();
      for (let e of this.list) e.dispose();
      this.list = [];
      let n = new S(t, e);
      return ((n.castShadow = !0), (n.receiveShadow = !0), n);
    }
  },
  D = (e, t = 1) => new l(e, t),
  O = (e, t, n) => new g(e, t, n),
  k = (e, t, r, i = 8) => new n(e, t, r, i),
  A = (e, t, n = 6) => new d(e, t, n),
  j = `#2b1a2e`,
  M = `#fffaf2`,
  N = `#ff9ec4`;
function P() {
  return new C({
    transparent: !0,
    depthWrite: !1,
    uniforms: { uTime: { value: 0 }, uPop: { value: 0 } },
    vertexShader: `
      varying vec3 vN; varying vec3 vV; varying vec3 vP;
      uniform float uTime;
      void main() {
        vec3 p = position * (1.0 + 0.035 * sin(uTime * 6.0 + position.y * 4.0));
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); vP = position;
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: `
      varying vec3 vN; varying vec3 vV; varying vec3 vP;
      uniform float uTime; uniform float uPop;
      void main() {
        float f = pow(1.0 - abs(dot(vN, vV)), 2.2);
        vec3 a = vec3(0.55, 0.95, 1.0); vec3 b = vec3(1.0, 0.6, 0.9);
        vec3 col = mix(a, b, 0.5 + 0.5 * sin(vP.y * 3.0 + uTime * 2.0));
        float alpha = (0.08 + f * 0.75) * (1.0 - uPop);
        gl_FragColor = vec4(col * (1.0 + f), alpha);
      }`,
  });
}
function F(e) {
  let n = new c(),
    r = new E(),
    outfit = {
      hamster: [`#74452e`, `#ed6046`],
      hedgehog: [`#78884a`, `#efce85`],
      sloth: [`#e7edf5`, `#7ce2e8`],
      redpanda: [`#292b45`, `#ffb52e`],
      bunny: [`#70bde0`, `#fff5dc`],
      frog: [`#ffce46`, `#fff0a1`],
    }[e.id];
  (r.add(D(0.42), outfit[0], [0, 0.95, -0.32], [0, 0, 0], [1, 1.05, 0.9]),
    r.add(D(0.3), outfit[1], [0, 0.9, -0.08], [0, 0, 0], [1, 1.1, 0.45]),
    r.add(
      new u(0.28, 0.09, 5, 10),
      outfit[1],
      [0, 1.24, -0.28],
      [Math.PI / 2, 0, 0],
    ),
    r.limb([0.34, 1.08, -0.22], [0.17, 0.98, 0.3], 0.1, outfit[0]),
    r.limb([-0.34, 1.08, -0.22], [-0.17, 0.98, 0.3], 0.1, outfit[0]),
    r.add(D(0.1, 0), e.furDark, [0.16, 0.98, 0.34]),
    r.add(D(0.1, 0), e.furDark, [-0.16, 0.98, 0.34]));

  // Clothing stays on the torso; all headgear below follows the animated head.
  switch (e.id) {
    case `hamster`:
      r.add(O(0.56, 0.08, 0.08), `#fff0ce`, [0, 0.8, 0.09]);
      r.add(O(0.12, 0.13, 0.04), `#eab859`, [0, 0.8, 0.15]);
      r.add(
        O(0.2, 0.08, 0.62),
        outfit[1],
        [-0.29, 1.24, -0.62],
        [0.12, -0.4, -0.2],
      );
      r.add(
        O(0.16, 0.07, 0.42),
        `#ffd48a`,
        [-0.43, 1.22, -0.85],
        [0.18, -0.6, -0.2],
      );
      break;
    case `hedgehog`:
      r.add(O(0.52, 0.55, 0.25), `#7b5838`, [0, 1.03, -0.76]);
      r.add(
        k(0.11, 0.11, 0.62, 6),
        `#c5b877`,
        [0, 1.35, -0.79],
        [0, 0, Math.PI / 2],
      );
      for (let side of [-1, 1]) {
        r.add(
          O(0.07, 0.43, 0.06),
          `#5d412c`,
          [side * 0.2, 1, -0.015],
          [0, 0, side * 0.12],
        );
        r.add(O(0.12, 0.16, 0.05), `#e6bf6b`, [side * 0.2, 0.85, 0.03]);
      }
      break;
    case `sloth`:
      r.add(O(0.29, 0.24, 0.07), `#596883`, [0, 0.98, 0.1]);
      r.add(O(0.17, 0.055, 0.035), `#7ce2e8`, [0, 1.04, 0.15]);
      r.add(D(0.04, 0), `#ffbd70`, [0.07, 0.92, 0.15]);
      for (let side of [-1, 1])
        r.add(k(0.12, 0.12, 0.48, 6), `#b9c8dc`, [side * 0.2, 1, -0.76]);
      break;
    case `redpanda`:
      r.add(O(0.1, 0.51, 0.07), `#ff9e32`, [-0.12, 0.95, 0.06], [0, 0, -0.18]);
      r.add(O(0.065, 0.51, 0.07), M, [0.03, 0.95, 0.07], [0, 0, -0.18]);
      r.add(
        O(0.21, 0.08, 0.7),
        `#fa563b`,
        [0.3, 1.25, -0.67],
        [0.18, 0.5, 0.12],
      );
      r.add(
        A(0.16, 0.3, 3),
        `#ffad32`,
        [0.49, 1.21, -0.98],
        [-Math.PI / 2, 0, 0],
      );
      break;
    case `bunny`:
      r.add(O(0.08, 0.57, 0.065), `#bb7650`, [0, 0.99, 0.08], [0, 0, -0.55]);
      r.add(O(0.28, 0.23, 0.15), `#efb47b`, [-0.3, 0.85, 0.03], [0, 0, -0.1]);
      r.add(O(0.18, 0.11, 0.02), M, [-0.3, 0.9, 0.12]);
      for (let side of [-1, 1])
        for (let feather = 0; feather < 3; feather += 1)
          r.add(
            D(0.16, 0),
            feather % 2 ? `#d8eff8` : M,
            [side * (0.43 + feather * 0.13), 1.14 + feather * 0.09, -0.53],
            [0, 0, -side * 0.55],
            [0.55, 1.6 - feather * 0.18, 0.38],
          );
      break;
    case `frog`:
      r.add(
        A(0.48, 0.54, 8),
        outfit[0],
        [0, 0.91, -0.32],
        [0, Math.PI / 8, 0],
        [1, 1, 0.85],
      );
      r.add(O(0.035, 0.43, 0.05), `#b48426`, [0, 0.92, 0.12]);
      for (let y of [0.8, 0.95, 1.1])
        r.add(D(0.035, 0), `#fff7cf`, [0.08, y, 0.12]);
      r.add(O(0.16, 0.15, 0.06), `#d19b2e`, [-0.21, 0.89, 0.07]);
      break;
  }
  n.add(r.mesh());
  let a = new c();
  a.position.set(0, 1.58, -0.24);
  let o = new E(),
    s = (e, t, n, r = 1, i = 0.075) => {
      (o.add(D(i, 1), j, [e, t, n], [0, 0, 0], [1, r, 0.8]),
        r > 0.6 &&
          o.add(D(i * 0.35, 0), M, [e + 0.025, t + 0.03, n + i * 0.7]));
    },
    l = (e = -0.12, t = 0.36) => {
      (o.add(D(0.075, 1), N, [0.3, e, t], [0, 0, 0], [1, 0.6, 0.4]),
        o.add(D(0.075, 1), N, [-0.3, e, t], [0, 0, 0], [1, 0.6, 0.4]));
    },
    d;
  switch (e.id) {
    case `hamster`:
      (o.add(D(0.5), e.fur, [0, 0, 0], [0, 0, 0], [1.08, 0.95, 1]),
        o.add(D(0.2), e.belly, [0.3, -0.14, 0.22], [0, 0, 0], [1, 0.85, 0.9]),
        o.add(D(0.2), e.belly, [-0.3, -0.14, 0.22], [0, 0, 0], [1, 0.85, 0.9]),
        o.add(D(0.26), e.belly, [0, -0.12, 0.33], [0, 0, 0], [1.1, 0.75, 0.6]));
      for (let t of [1, -1])
        (o.add(
          D(0.15),
          e.furDark,
          [t * 0.32, 0.38, -0.02],
          [0, 0, 0],
          [1, 1, 0.45],
        ),
          o.add(D(0.09), N, [t * 0.32, 0.38, 0.04], [0, 0, 0], [1, 1, 0.3]));
      (s(0.18, 0.06, 0.43),
        s(-0.18, 0.06, 0.43),
        o.add(D(0.05, 0), `#ff6f91`, [0, -0.05, 0.52]),
        l());
      break;
    case `hedgehog`:
      (o.add(D(0.48), e.fur, [0, 0, 0]),
        o.add(D(0.3), e.belly, [0, -0.08, 0.26], [0, 0, 0], [1.1, 0.9, 0.9]),
        o.add(A(0.14, 0.32, 6), e.belly, [0, -0.1, 0.55], [Math.PI / 2, 0, 0]),
        o.add(D(0.07, 0), j, [0, -0.1, 0.72]),
        s(0.17, 0.08, 0.42),
        s(-0.17, 0.08, 0.42),
        l(-0.14, 0.34));
      for (let n = 0; n < 16; n += 1) {
        let r = (n / 16) * Math.PI * 2,
          a = n % 2 == 0 ? 0.35 : 0.8,
          s = new h(
            Math.cos(r) * 0.9,
            Math.sin(r) * 0.9 + 0.35,
            -0.9 + a * 0.4,
          ).normalize(),
          c = new t().setFromUnitVectors(new h(0, 1, 0), s),
          l = new i().setFromQuaternion(c),
          u = s.clone().multiplyScalar(0.42);
        u.z > 0.15 ||
          o.add(
            A(0.13, 0.46, 4),
            n % 2 ? `#527f45` : `#92b65d`,
            [u.x, u.y, u.z],
            [l.x, l.y, l.z],
            [1, 1, 0.45],
          );
      }
      for (let t of [1, -1])
        o.add(D(0.1), e.furDark, [t * 0.3, 0.36, 0.05], [0, 0, 0], [1, 1, 0.5]);
      break;
    case `sloth`:
      (o.add(D(0.5), e.fur, [0, 0, 0], [0, 0, 0], [1.02, 0.96, 1]),
        o.add(D(0.36), e.belly, [0, -0.02, 0.2], [0, 0, 0], [1.2, 0.95, 0.85]));
      for (let t of [1, -1])
        (o.add(
          D(0.13),
          e.furDark,
          [t * 0.19, 0.02, 0.42],
          [0, 0, t * 0.5],
          [1.5, 0.75, 0.45],
        ),
          o.add(
            D(0.05, 1),
            j,
            [t * 0.2, 0.02, 0.48],
            [0, 0, 0],
            [1.3, 0.45, 0.6],
          ));
      (o.add(
        D(0.07, 0),
        `#3b2a22`,
        [0, -0.12, 0.53],
        [0, 0, 0],
        [1.2, 0.8, 0.8],
      ),
        o.add(O(0.14, 0.025, 0.02), `#3b2a22`, [0, -0.24, 0.49]),
        o.add(
          D(0.14, 0),
          e.furDark,
          [0.05, 0.5, -0.02],
          [0.4, 0, 0.3],
          [1, 1.4, 1],
        ),
        l(-0.18, 0.4));
      break;
    case `redpanda`:
      (o.add(D(0.5), e.fur, [0, 0, 0], [0, 0, 0], [1.1, 0.95, 1]),
        o.add(D(0.26), e.belly, [0, -0.14, 0.34], [0, 0, 0], [1.2, 0.75, 0.6]));
      for (let t of [1, -1])
        (o.add(
          A(0.17, 0.32, 5),
          e.fur,
          [t * 0.33, 0.43, -0.02],
          [0, 0, -t * 0.35],
        ),
          o.add(A(0.1, 0.2, 5), M, [t * 0.32, 0.41, 0.06], [0, 0, -t * 0.35]),
          o.add(D(0.065, 0), M, [t * 0.2, 0.21, 0.42]),
          o.add(
            D(0.12),
            e.furDark,
            [t * 0.22, -0.18, 0.3],
            [0, 0, 0],
            [0.7, 1.2, 0.5],
          ));
      (s(0.19, 0.06, 0.44),
        s(-0.19, 0.06, 0.44),
        o.add(D(0.055, 0), j, [0, -0.08, 0.55]));
      break;
    case `bunny`:
      (o.add(D(0.48), e.fur, [0, 0, 0], [0, 0, 0], [1, 0.98, 1]),
        o.add(D(0.24), e.belly, [0, -0.14, 0.32], [0, 0, 0], [1.2, 0.75, 0.6]));
      for (let t of [1, -1])
        (o.add(
          new p(0.11, 0.82, 2, 6),
          e.fur,
          [t * 0.2, 0.81, -0.1],
          [-0.25, 0, -t * 0.18],
        ),
          o.add(
            new p(0.055, 0.68, 2, 5),
            N,
            [t * 0.2, 0.81, -0.02],
            [-0.25, 0, -t * 0.18],
            [1, 1, 0.5],
          ));
      (s(0.17, 0.06, 0.42),
        s(-0.17, 0.06, 0.42),
        o.add(D(0.055, 0), `#ff6f91`, [0, -0.07, 0.5]),
        o.add(O(0.1, 0.09, 0.03), M, [0, -0.2, 0.47]),
        l());
      break;
    case `frog`:
      (o.add(D(0.5), e.fur, [0, 0, 0], [0, 0, 0], [1.25, 0.78, 1]),
        o.add(D(0.36), e.belly, [0, -0.2, 0.18], [0, 0, 0], [1.35, 0.5, 0.9]));
      for (let t of [1, -1])
        (o.add(D(0.18), e.fur, [t * 0.25, 0.32, 0.12]),
          o.add(D(0.13), M, [t * 0.25, 0.35, 0.22]),
          o.add(D(0.07), j, [t * 0.25, 0.36, 0.33]),
          o.add(D(0.025, 0), M, [t * 0.25 + 0.03, 0.39, 0.39]));
      (o.add(O(0.46, 0.03, 0.03), `#2d5c2a`, [0, -0.13, 0.49], [0, 0, 0]),
        l(-0.08, 0.42));
  }

  // Low-poly, opaque accessories leave the species' faces and eyes readable.
  switch (e.id) {
    case `hamster`:
      o.add(
        D(0.49, 0),
        `#74452e`,
        [0, 0.18, -0.09],
        [0, 0, 0],
        [1.03, 0.68, 1],
      );
      o.add(O(0.72, 0.07, 0.07), `#3c2d30`, [0, 0.24, 0.34]);
      for (let side of [-1, 1]) {
        o.add(
          D(0.12, 0),
          `#e4b15b`,
          [side * 0.18, 0.25, 0.43],
          [0, 0, 0],
          [1.1, 0.9, 0.4],
        );
        o.add(
          D(0.085, 0),
          `#86dce7`,
          [side * 0.18, 0.25, 0.477],
          [0, 0, 0],
          [1.1, 0.85, 0.25],
        );
        o.add(
          O(0.12, 0.23, 0.17),
          `#74452e`,
          [side * 0.46, 0.02, -0.06],
          [0, 0, side * 0.15],
        );
      }
      o.add(O(0.12, 0.035, 0.045), `#e4b15b`, [0, 0.24, 0.46]);
      break;
    case `hedgehog`:
      o.add(k(0.44, 0.48, 0.065, 8), `#d8bb7c`, [0, 0.4, -0.02]);
      o.add(
        D(0.35, 0),
        `#efce85`,
        [0, 0.45, -0.04],
        [0, 0, 0],
        [1, 0.55, 0.95],
      );
      o.add(k(0.31, 0.34, 0.07, 8), `#7b5838`, [0, 0.46, -0.04]);
      o.add(
        D(0.12, 0),
        `#67a651`,
        [0.24, 0.6, 0],
        [0, 0, -0.6],
        [0.45, 1.3, 0.22],
      );
      break;
    case `sloth`:
      o.add(new u(0.48, 0.045, 4, 10), `#c9d6eb`, [0, 0.03, -0.08]);
      for (let side of [-1, 1]) {
        o.add(
          k(0.17, 0.17, 0.12, 6),
          `#566581`,
          [side * 0.5, 0.06, 0],
          [0, 0, Math.PI / 2],
        );
        o.add(
          k(0.11, 0.11, 0.135, 6),
          `#83e4e9`,
          [side * 0.51, 0.06, 0],
          [0, 0, Math.PI / 2],
        );
      }
      o.limb([0.5, -0.02, 0.08], [0.3, -0.22, 0.45], 0.022, `#566581`);
      o.add(D(0.045, 0), `#83e4e9`, [0.28, -0.22, 0.46]);
      o.add(
        k(0.018, 0.018, 0.3, 5),
        `#c9d6eb`,
        [0.42, 0.44, -0.05],
        [0, 0, -0.35],
      );
      o.add(D(0.065, 0), `#ffdc77`, [0.47, 0.59, -0.05]);
      break;
    case `redpanda`:
      o.add(
        D(0.5, 0),
        `#d74330`,
        [0, 0.19, -0.1],
        [0, 0, 0],
        [1.06, 0.72, 0.99],
      );
      o.add(O(0.1, 0.12, 0.48), `#ffd060`, [0, 0.51, -0.06], [-0.12, 0, 0]);
      for (let side of [-1, 1]) {
        o.add(
          O(0.13, 0.26, 0.2),
          `#292b45`,
          [side * 0.47, 0.02, -0.02],
          [0, 0, side * 0.15],
        );
        o.add(
          D(0.13, 0),
          `#292b45`,
          [side * 0.19, 0.25, 0.42],
          [0, 0, 0],
          [1.1, 0.8, 0.4],
        );
        o.add(
          D(0.09, 0),
          `#ffc477`,
          [side * 0.19, 0.25, 0.47],
          [0, 0, 0],
          [1.1, 0.7, 0.22],
        );
        o.add(
          A(0.075, 0.2, 3),
          `#ff9b35`,
          [side * 0.17, 0.59, -0.12],
          [0, 0, -side * 0.25],
        );
      }
      o.add(O(0.15, 0.04, 0.04), `#292b45`, [0, 0.25, 0.46]);
      break;
    case `bunny`:
      o.add(O(0.83, 0.07, 0.17), `#397da6`, [0, 0.25, 0.21]);
      o.add(O(0.66, 0.045, 0.25), `#a6e7f2`, [0, 0.24, 0.35], [-0.12, 0, 0]);
      for (let side of [-1, 1])
        o.add(
          A(0.15, 0.21, 3),
          `#ff8ebc`,
          [0.22 + side * 0.11, 0.54, 0.04],
          [0, 0, (side * Math.PI) / 2],
          [1, 1, 0.4],
        );
      o.add(D(0.07, 0), `#ffe8a3`, [0.22, 0.54, 0.09]);
      break;
    case `frog`:
      o.add(k(0.27, 0.27, 0.09, 6), `#e9ad31`, [0, 0.48, -0.01]);
      for (let x of [-0.19, 0, 0.19]) {
        o.add(A(0.09, x === 0 ? 0.28 : 0.2, 4), `#ffda55`, [x, 0.61, 0.01]);
        o.add(D(0.035, 0), `#fff1ae`, [x, x === 0 ? 0.76 : 0.72, 0.01]);
      }
      o.add(D(0.055, 0), `#45bddd`, [0, 0.5, 0.24], [0, 0, 0], [0.75, 1, 0.4]);
      break;
  }
  let f = o.mesh();
  if ((a.add(f), n.add(a), e.id === `redpanda`)) {
    ((d = new c()), d.position.set(0, 0.8, -0.95));
    let t = new E();
    for (let n = 0; n < 6; n += 1) {
      let r = n / 5;
      t.add(
        D(0.2 - r * 0.04, 1),
        n % 2 == 0 ? e.fur : e.furDark,
        [0, r * 0.55, -0.1 - Math.sin(r * 2.2) * 0.35],
        [0, 0, 0],
        [1, 0.9, 1],
      );
    }
    (d.add(t.mesh()), n.add(d));
  } else if (e.id === `bunny` || e.id === `hamster`) {
    let t = new E().add(
      D(0.12),
      e.id === `bunny` ? M : e.furDark,
      [0, 0.82, -0.72],
    );
    n.add(t.mesh());
  }
  return { driver: n, head: a, tail: d };
}
function I(e) {
  let t = new c(),
    n = new c();
  t.add(n);
  let r = new E(),
    i = e.kart,
    a = e.kartAccent;
  (r.add(O(1.36, 0.26, 2), i, [0, 0.42, 0]),
    r.add(O(0.36, 0.3, 1.25), a, [0.72, 0.44, -0.05]),
    r.add(O(0.36, 0.3, 1.25), a, [-0.72, 0.44, -0.05]),
    r.add(k(0.13, 0.13, 1.5, 8), M, [0, 0.33, 1.45], [0, 0, Math.PI / 2]),
    r.add(O(0.78, 0.12, 0.62), `#4a2f3c`, [0, 0.6, -0.34]),
    r.add(O(0.82, 0.72, 0.16), a, [0, 0.94, -0.72], [-0.12, 0, 0]),
    r.add(O(0.95, 0.42, 0.48), `#5b3a2a`, [0, 0.62, -0.98]));
  for (let e of [1, -1])
    (r.add(k(0.1, 0.12, 0.5, 7), a, [e * 0.3, 0.8, -1.26], [-1.1, 0, 0]),
      r.add(k(0.12, 0.1, 0.1, 7), M, [e * 0.3, 0.9, -1.48], [-1.1, 0, 0]),
      r.add(O(0.06, 0.45, 0.06), j, [e * 0.55, 1.05, -1.02]));
  (r.add(O(1.55, 0.08, 0.38), a, [0, 1.27, -1.08], [0.12, 0, 0]),
    r.add(O(1.55, 0.05, 0.4), i, [0, 1.32, -1.08], [0.12, 0, 0]),
    r.add(k(0.04, 0.04, 0.5, 5), j, [0, 0.78, 0.42], [-0.9, 0, 0]),
    r.add(new u(0.2, 0.045, 5, 10), j, [0, 0.96, 0.3], [-0.55, 0, 0]),
    r.add(k(0.12, 0.12, 0.03, 8), M, [0, 0.66, 1.1], [1.29, 0, 0]));
  for (let [e, t] of [
    [-0.11, 0.1],
    [0, 0.14],
    [0.11, 0.1],
  ])
    r.add(
      k(0.045, 0.045, 0.03, 6),
      M,
      [e, 0.7 + t * 0.3, 1.2 - t * 0.1],
      [1.29, 0, 0],
    );

  // Each chassis has a different nose and silhouette, not just a recolor.
  switch (e.id) {
    case `hamster`:
      r.add(D(0.53, 0), i, [0, 0.58, 1.08], [0, 0, 0], [1, 0.55, 1]);
      r.add(
        k(0.16, 0.16, 0.08, 8),
        `#e8b762`,
        [0, 0.62, 1.55],
        [Math.PI / 2, 0, 0],
      );
      r.add(O(0.64, 0.065, 0.05), `#74452e`, [0, 0.62, 1.62], [0, 0, 0.35]);
      r.add(O(0.065, 0.64, 0.05), `#74452e`, [0, 0.62, 1.62], [0, 0, 0.35]);
      r.add(D(0.085, 0), `#e8b762`, [0, 0.62, 1.67]);
      for (let side of [-1, 1]) {
        r.add(
          O(0.58, 0.07, 0.44),
          `#f4d59b`,
          [side * 0.83, 0.63, 0.1],
          [0, -side * 0.22, side * 0.08],
        );
        r.add(O(0.065, 0.22, 0.36), `#ed6046`, [side * 1.1, 0.73, 0.16]);
      }
      break;
    case `hedgehog`:
      r.add(D(0.53, 0), `#79a557`, [0, 0.57, 1.12], [0, 0, 0], [1, 0.35, 1.2]);
      r.add(O(0.045, 0.05, 0.8), `#d4dc99`, [0, 0.74, 1.12], [-0.14, 0, 0]);
      for (let side of [-1, 1]) {
        r.add(
          A(0.22, 0.62, 4),
          `#527f45`,
          [side * 0.78, 0.67, -0.1],
          [0.3, 0, -side * 0.7],
          [1, 1, 0.4],
        );
        r.add(O(0.17, 0.3, 0.33), `#a87945`, [side * 0.57, 0.72, -0.84]);
      }
      r.add(
        k(0.12, 0.12, 0.98, 6),
        `#b8bd7d`,
        [0, 1.43, -1.08],
        [0, 0, Math.PI / 2],
      );
      break;
    case `sloth`:
      r.add(D(0.55, 0), `#e7edf5`, [0, 0.56, 1.12], [0, 0, 0], [1, 0.6, 1]);
      r.add(D(0.25, 0), `#7ce2e8`, [0, 0.66, 1.49], [0, 0, 0], [1, 0.65, 0.24]);
      for (let side of [-1, 1]) {
        r.add(
          A(0.24, 0.48, 3),
          `#c9d6eb`,
          [side * 0.76, 0.69, -0.92],
          [0, 0, -side * 0.35],
          [0.6, 1, 1],
        );
        r.add(O(0.16, 0.055, 0.44), `#7ce2e8`, [side * 0.73, 0.63, 0.05]);
      }
      r.add(k(0.025, 0.025, 0.43, 5), `#596883`, [0.64, 1.4, -1.06]);
      r.add(
        k(0.19, 0.09, 0.09, 8),
        `#e7edf5`,
        [0.64, 1.65, -1.06],
        [0.4, 0, -0.25],
      );
      break;
    case `redpanda`:
      r.add(
        A(0.58, 0.84, 4),
        i,
        [0, 0.53, 1.12],
        [Math.PI / 2, 0, Math.PI / 4],
        [1, 1, 0.48],
      );
      r.add(O(0.11, 0.045, 0.71), `#ffd060`, [0, 0.76, 1.08], [-0.1, 0, 0]);
      for (let side of [-1, 1]) {
        r.add(
          A(0.16, 0.46, 3),
          `#ff9b35`,
          [side * 0.79, 0.75, -0.32],
          [0, 0, -side * 0.2],
          [0.6, 1, 1],
        );
        r.add(
          O(0.065, 0.28, 0.49),
          `#d74330`,
          [side * 0.79, 1.34, -1.07],
          [0.12, 0, 0],
        );
      }
      r.add(O(0.75, 0.04, 0.24), `#ffd060`, [0, 1.37, -1.07], [0.12, 0, 0]);
      break;
    case `bunny`:
      r.add(O(0.84, 0.27, 0.61), `#fff5dc`, [0, 0.58, 1.12], [-0.18, 0, 0]);
      for (let side of [-1, 1]) {
        r.add(
          O(0.045, 0.055, 0.52),
          `#70bde0`,
          [side * 0.17, 0.77, 1.1],
          [0, side * 0.65, 0],
        );
        for (let feather = 0; feather < 3; feather += 1)
          r.add(
            D(0.22, 0),
            feather % 2 ? `#c4e9f6` : M,
            [
              side * (0.72 + feather * 0.18),
              0.64 + feather * 0.05,
              -0.08 - feather * 0.12,
            ],
            [0, side * 0.5, side * 0.16],
            [1.25, 0.2, 1.8],
          );
      }
      r.add(O(0.22, 0.2, 0.16), `#efb47b`, [0, 1.44, -1.08]);
      break;
    case `frog`:
      r.add(
        D(0.61, 0),
        `#79b94a`,
        [0, 0.56, 1.1],
        [0, 0, 0],
        [1.05, 0.28, 0.95],
      );
      r.add(O(0.06, 0.045, 0.66), `#c5df75`, [0, 0.72, 1.12], [-0.12, 0, 0]);
      for (let side of [-1, 1]) {
        r.add(
          O(0.39, 0.075, 0.65),
          `#ffce46`,
          [side * 0.81, 0.73, 0.76],
          [0, -side * 0.12, side * 0.1],
        );
        r.add(A(0.1, 0.2, 4), `#ffda55`, [side * 0.24, 0.83, 1.06]);
      }
      r.add(A(0.12, 0.31, 4), `#ffda55`, [0, 0.87, 1.06]);
      break;
  }
  n.add(r.mesh());
  let { driver: o, head: s, tail: d } = F(e);
  n.add(o);
  let p = [],
    m = [],
    g = (e, t) => {
      let n = new E();
      return (
        n.add(k(e, e, t, 10), `#3a2430`, [0, 0, 0], [0, 0, Math.PI / 2]),
        n.add(
          k(e * 0.55, e * 0.55, t + 0.04, 8),
          a,
          [0, 0, 0],
          [0, 0, Math.PI / 2],
        ),
        n.add(
          k(e * 0.2, e * 0.2, t + 0.08, 6),
          M,
          [0, 0, 0],
          [0, 0, Math.PI / 2],
        ),
        n.add(O(t + 0.02, e * 0.3, e * 2.02), `#2a1822`, [0, 0, 0]),
        n.mesh()
      );
    };
  for (let e of [1, -1]) {
    let n = new c();
    n.position.set(e * 0.8, 0.33, 0.78);
    let r = g(0.33, 0.3);
    (n.add(r), t.add(n), m.push(n), p.push(r));
    let i = g(0.39, 0.4);
    (i.position.set(e * 0.82, 0.39, -0.78), t.add(i), p.push(i));
  }
  let v = new S(new l(1.75, 2), P());
  ((v.position.y = 0.95), (v.visible = !1), t.add(v));
  let y = new S(
    new _(1.25, 16),
    new f({ color: `#2b1430`, transparent: !0, opacity: 0.32, depthWrite: !1 }),
  );
  return (
    (y.rotation.x = -Math.PI / 2),
    y.scale.set(0.85, 1.25, 1),
    (y.renderOrder = 1),
    {
      root: t,
      body: n,
      driver: o,
      head: s,
      tail: d,
      frontPivots: m,
      wheels: p,
      sparkPoints: [new h(0.82, 0.05, -1.05), new h(-0.82, 0.05, -1.05)],
      exhausts: [new h(0.3, 0.95, -1.55), new h(-0.3, 0.95, -1.55)],
      shield: v,
      shadow: y,
    }
  );
}
function L(t, n, i = 160) {
  let c = new Map(),
    l = new o();
  l.add(new s(`#fff4f8`, `#8a6a9a`, 1.6));
  let u = new e(`#fff0e0`, 2.4);
  (u.position.set(2, 3, 4), l.add(u));
  let d = new a(30, 1, 0.1, 20);
  (d.position.set(0.9, 1.75, 3.1), d.lookAt(0, 1.38, 0));
  let f = new v(i, i, { samples: 4 });
  f.texture.colorSpace = r;
  let p = new Uint8Array(i * i * 4),
    portraitCanvas = document.createElement(`canvas`);
  portraitCanvas.width = portraitCanvas.height = i;
  let g = portraitCanvas.getContext(`2d`),
    _ = t.getRenderTarget(),
    y = t.getClearColor(new m()),
    b = t.getClearAlpha(),
    x = t.toneMapping;
  t.setClearColor(0, 0);
  for (let e of n) {
    let { driver: n } = F(e);
    n.rotation.y = 0.35;
    // Fit the complete dressed silhouette, including long ears and headgear.
    n.updateWorldMatrix(!0, !0);
    let min = new h(Infinity, Infinity, Infinity),
      max = new h(-Infinity, -Infinity, -Infinity);
    n.traverse((part) => {
      if (!part.geometry) return;
      part.geometry.computeBoundingBox();
      let bounds = part.geometry.boundingBox;
      for (let x of [bounds.min.x, bounds.max.x])
        for (let y of [bounds.min.y, bounds.max.y])
          for (let z of [bounds.min.z, bounds.max.z]) {
            let point = new h(x, y, z).applyMatrix4(part.matrixWorld);
            min.min(point);
            max.max(point);
          }
    });
    let center = min.clone().add(max).multiplyScalar(0.5),
      size = max.clone().sub(min),
      distance =
        (Math.max(size.x, size.y) * 0.6) / Math.tan(Math.PI / 12) +
        size.z * 0.3;
    d.position.set(
      center.x + distance * 0.25,
      center.y + distance * 0.1,
      center.z + distance,
    );
    d.lookAt(center);
    (l.add(n),
      t.setRenderTarget(f),
      t.clear(),
      t.render(l, d),
      t.readRenderTargetPixels(f, 0, 0, i, i, p));
    let r = g.createImageData(i, i);
    for (let e = 0; e < i; e += 1) {
      let t = (i - 1 - e) * i * 4;
      r.data.set(p.subarray(t, t + i * 4), e * i * 4);
    }
    (g.clearRect(0, 0, i, i),
      g.putImageData(r, 0, 0),
      c.set(e.id, portraitCanvas.toDataURL(`image/png`)),
      l.remove(n),
      n.traverse((e) => e.geometry?.dispose()));
  }
  return (
    t.setRenderTarget(_),
    t.setClearColor(y, b),
    (t.toneMapping = x),
    f.dispose(),
    c
  );
}
export {
  E as Parts,
  T as TOON,
  P as bubbleMaterial,
  I as buildKart,
  L as renderPortraits,
};
