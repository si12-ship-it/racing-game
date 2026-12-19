import {
  A as e,
  At as t,
  Bt as n,
  C as r,
  Ft as i,
  I as a,
  In as o,
  M as s,
  Nt as c,
  R as l,
  Rn as u,
  S as d,
  U as f,
  V as p,
  W as m,
  Wn as h,
  Xn as g,
  Yn as _,
  _ as v,
  a as y,
  bt as b,
  c as x,
  cr as S,
  d as ee,
  et as C,
  f as w,
  gt as T,
  h as E,
  it as D,
  j as O,
  jn as te,
  jt as k,
  kn as ne,
  lr as A,
  o as j,
  p as M,
  q as N,
  s as re,
  u as ie,
  vt as ae,
  wt as P,
  x as oe,
  yt as F,
  zn as se,
} from "./three.core-xXX0mxsb.js";
import {
  a as ce,
  c as I,
  d as le,
  f as ue,
  i as de,
  l as L,
  n as fe,
  o as pe,
  r as me,
  s as he,
  t as ge,
  u as _e,
} from "./index-ko-v2.js";
import { Physics as ve, RAPIER as R } from "./physics--bs4eQnC.js";
import {
  Parts as z,
  TOON as ye,
  buildKart as B,
} from "./kartModel-v2.js";
const CHARACTER_ABILITIES = {
  bunny: { id: `rabbitSprint`, name: `폭풍 질주`, cooldown: 14, duration: 3, color: `#74d6ff` },
  dog: { id: `dogBark`, name: `우렁찬 짖기`, cooldown: 16, duration: 2, color: `#ffd45c` },
  cat: { id: `catPounce`, name: `냥 덮치기`, cooldown: 15, duration: 1.5, color: `#a98cff` },
  frog: { id: `frogLeap`, name: `대점프`, cooldown: 12, duration: 1.4, color: `#8be06e` },
  hamster: { id: `tinyHamster`, name: `꼬마 변신`, cooldown: 16, duration: 3.5, color: `#ffb347` },
  pig: { id: `pigFly`, name: `하늘 날기`, cooldown: 13, duration: 3, color: `#ff9ec4` },
};
function hardenPts(def) {
  // Keep authored course points intact. Artificial midpoint offsets previously
  // introduced sudden lateral and vertical kinks on long straights.
  return def.pts.map((point) => [...point]);
}
function abilityFor(e) { return CHARACTER_ABILITIES[e?.id] || CHARACTER_ABILITIES.hamster; }
const HAZARD_CYLINDER = r;
// ---- 팀 매치: 두 카트를 잇는 줄 ----
const ROPE_BEADS = 130;   // 구슬 풀(필요한 만큼만 보이게 해서 거리가 멀어져도 끊겨 보이지 않는다)
const ROPE_SLACK = 11;      // 이 거리까지는 줄이 느슨해서 당기지 않는다
const ROPE_MAX_PULL = 13;   // 이 이상 늘어나도 당기는 힘은 더 세지지 않는다
const ROPE_SNAP_DIST = 160; // 줄이 그려지는 최대 거리(이보다 멀면 순간이동급이라 숨김)
const ROPE_PULL_DIST = 55;  // 이 이상 멀어지면(리스폰 등) 당기는 힘은 풀린 것으로 본다
const ROPE_COLORS = [`#ff5d9e`, `#3aa6f0`, `#f4b73d`];
var V = new A(0, 1, 0);
function H(e) {
  return Math.atan2(Math.sin(e), Math.cos(e));
}
var U = class {
    samples = [];
    length;
    step;
    closed;
    tmp = new A();
    constructor(e, t) {
      this.closed = t.closed;
      let n = new w(
        e.map((e) => new A(e.x, e.y, e.z)),
        t.closed,
        `centripetal`,
      );
      n.arcLengthDivisions = Math.max(400, e.length * 120);
      let r = n.getLength(),
        i = Math.max(8, Math.round(r / (t.step ?? 1)));
      ((this.step = r / i), (this.length = r));
      let a = t.closed ? i : i + 1,
        o = t.halfWidth ?? 6;
      for (let e = 0; e < a; e += 1) {
        let t = e / i,
          a = n.getPointAt(Math.min(1, t)),
          s = n.getTangentAt(Math.min(1, t)).normalize(),
          c = new A().crossVectors(s, V);
        (c.lengthSq() < 1e-6 && c.set(1, 0, 0), (c.y = 0), c.normalize());
        let l = e * this.step;
        this.samples.push({
          s: l,
          pos: a,
          tan: s,
          right: c,
          curvature: 0,
          halfWidth: typeof o == `number` ? o : o(l, r),
        });
      }
      let s = this.samples.length;
      for (let e = 0; e < s; e += 1) {
        let t =
            this.samples[this.closed ? (e - 1 + s) % s : Math.max(0, e - 1)],
          n = this.samples[this.closed ? (e + 1) % s : Math.min(s - 1, e + 1)],
          r = Math.atan2(t.tan.x, t.tan.z),
          i = Math.atan2(n.tan.x, n.tan.z),
          a = Math.max(
            this.step,
            n.s - t.s + (this.closed && n.s < t.s ? this.length : 0) ||
              this.step * 2,
          );
        this.samples[e].curvature = H(i - r) / a;
      }
    }
    wrap(e) {
      return this.closed
        ? ((e % this.length) + this.length) % this.length
        : Math.min(this.length, Math.max(0, e));
    }
    delta(e, t) {
      let n = t - e;
      return (
        this.closed &&
          (n > this.length / 2 && (n -= this.length),
          n < -this.length / 2 && (n += this.length)),
        n
      );
    }
    at(e, t) {
      let n = this.wrap(e),
        r = n / this.step,
        i = this.samples.length,
        a = Math.floor(r),
        o = r - a;
      !this.closed && a >= i - 1 && ((a = i - 2), (o = 1));
      let s = this.samples[a % i],
        c = this.samples[(a + 1) % i],
        l = t ?? {
          s: 0,
          pos: new A(),
          tan: new A(),
          right: new A(),
          curvature: 0,
          halfWidth: 0,
        };
      return (
        (l.s = n),
        l.pos.lerpVectors(s.pos, c.pos, o),
        l.tan.lerpVectors(s.tan, c.tan, o).normalize(),
        l.right.lerpVectors(s.right, c.right, o).normalize(),
        (l.curvature = s.curvature + (c.curvature - s.curvature) * o),
        (l.halfWidth = s.halfWidth + (c.halfWidth - s.halfWidth) * o),
        l
      );
    }
    pointAt(e, t = 0, n = new A()) {
      let r = this.at(e);
      return n.copy(r.pos).addScaledVector(r.right, t);
    }
    yawAt(e) {
      let t = this.at(e).tan;
      return Math.atan2(t.x, t.z);
    }
    headingChange(e, t) {
      return H(this.yawAt(e + t) - this.yawAt(e));
    }
    maxCurvature(e, t, n = 2) {
      let r = 0;
      for (let i = 0; i <= t; i += n)
        r = Math.max(r, Math.abs(this.at(e + i).curvature));
      return r;
    }
    closest(e, t = -1, n = 36) {
      let r = this.samples.length,
        i = -1,
        a = 1 / 0,
        o = (t, n) => {
          for (let o = t; o <= n; o += 1) {
            let t = this.closed ? ((o % r) + r) % r : o;
            if (t < 0 || t >= r) continue;
            let n = this.samples[t].pos,
              s = e.x - n.x,
              c = e.z - n.z,
              l = (e.y - n.y) * 0.5,
              u = s * s + c * c + l * l;
            u < a && ((a = u), (i = t));
          }
        };
      (t >= 0 && o(t - n, t + n),
        (i < 0 || a > 900) && ((a = 1 / 0), o(0, r - 1)));
      let s = this.samples[i],
        c = this.closed
          ? this.samples[(i - 1 + r) % r]
          : this.samples[Math.max(0, i - 1)],
        l = this.closed
          ? this.samples[(i + 1) % r]
          : this.samples[Math.min(r - 1, i + 1)],
        u = (t, n) => {
          let r = this.tmp.subVectors(n.pos, t.pos);
          r.y = 0;
          let i = r.lengthSq();
          return i < 1e-6
            ? 0
            : T.clamp(
                ((e.x - t.pos.x) * r.x + (e.z - t.pos.z) * r.z) / i,
                0,
                1,
              );
        },
        d = s.s,
        f = u(s, l);
      if (f > 0 && l !== s) d = s.s + f * this.step;
      else {
        let e = u(c, s);
        c !== s && (d = s.s - (1 - e) * this.step);
      }
      d = this.wrap(d);
      let p = this.at(d),
        m = e.x - p.pos.x,
        h = e.z - p.pos.z,
        g = m * p.right.x + h * p.right.z;
      return {
        s: d,
        index: i,
        lateral: g,
        distance: Math.hypot(m, h),
        height: p.pos.y,
      };
    }
  },
  be = class {
    skill;
    random;
    laneBias = 0;
    s = 0;
    debug = { target: new A(), targetSpeed: 0, lateral: 0 };
    hint = -1;
    stuckTime = 0;
    reverseTime = 0;
    wobbleTime = 0;
    wobbleDir = 0;
    avoid = 0;
    laneDrift = 0;
    driftHold = 0;
    constructor(e, t = Math.random) {
      ((this.skill = e), (this.random = t));
    }
    resetTracking() {
      ((this.hint = -1), (this.stuckTime = 0), (this.reverseTime = 0));
    }
    update(e, t, n, r) {
      let i = this.skill,
        a = t.closest(n.position, this.hint);
      ((this.hint = a.index), (this.s = a.s));
      let o = t.at(a.s).halfWidth;
      if (this.reverseTime > 0) {
        this.reverseTime -= e;
        let r = H(t.yawAt(a.s + 6) - n.yaw);
        return {
          throttle: 0,
          brake: 1,
          steer: T.clamp(r * 2, -1, 1),
          drift: !1,
        };
      }
      (Math.abs(n.speed) < 1.5
        ? (this.stuckTime += e)
        : (this.stuckTime = Math.max(0, this.stuckTime - e * 2)),
        this.stuckTime > 1.4 &&
          ((this.stuckTime = 0), (this.reverseTime = 0.9)),
        (this.laneDrift += (this.random() - 0.5) * e * 0.6),
        (this.laneDrift = T.clamp(this.laneDrift, -0.25, 0.25)));
      let s = 0,
        c = new A(Math.sin(n.yaw), 0, Math.cos(n.yaw));
      for (let e of r) {
        let t = e.position.x - n.position.x,
          r = e.position.z - n.position.z,
          a = t * c.x + r * c.z,
          o = e.hazard ? 26 : 12;
        if (a < 1 || a > o) continue;
        let l = t * -c.z + r * c.x,
          u = e.radius + 1.6;
        if (Math.abs(l) > u + 0.8) continue;
        let d = (1 - a / o) * (e.hazard ? 1.4 : 0.8) * (0.5 + i.skill * 0.5);
        s += -Math.sign(l || this.random() - 0.5) * (u + 0.8 - Math.abs(l)) * d;
      }
      this.avoid = T.damp(this.avoid, T.clamp(s, -6, 6), 6, e);
      let l = (i.lane + this.laneDrift) * (o - 2.2) + this.laneBias,
        u = t.headingChange(a.s + 6, 26),
        d = T.clamp(u * 3.4, -1, 1) * (o - 2.5) * 0.42 * i.skill,
        f = T.clamp(l * 0.7 - d + this.avoid, -(o - 1.8), o - 1.8),
        p = Math.abs(a.lateral) - (o - 1.6);
      (p > 0 && (f -= Math.sign(a.lateral) * Math.min(3, p * 2.2)),
        (this.debug.lateral = f));
      let m = t.maxCurvature(a.s, 18),
        h = 5.5 + Math.abs(n.speed) * 0.42;
      m > 1e-4 && (h = Math.min(h, Math.max(5, Math.sqrt(5.6 / m))));
      let g = t.pointAt(a.s + h, f, this.debug.target),
        _ = H(Math.atan2(g.x - n.position.x, g.z - n.position.z) - n.yaw);
      ((this.wobbleTime -= e),
        this.wobbleTime <= 0 &&
          this.random() < i.wobble * e &&
          ((this.wobbleTime = 0.25 + this.random() * 0.35),
          (this.wobbleDir = this.random() < 0.5 ? -1 : 1)),
        this.wobbleTime > 0 && (_ += this.wobbleDir * 0.12));
      let v = t.maxCurvature(a.s + 3, 12 + Math.abs(n.speed) * 0.9),
        y = n.turnRate * (n.drifting ? 1.15 : 0.9),
        b = v > 1e-4 ? (y / v) * (0.9 + i.bravery * 0.25) : 1 / 0,
        x = Math.min(n.maxSpeed, Math.max(12, b));
      this.debug.targetSpeed = x;
      let S = 1,
        ee = 0;
      n.speed > x + 2.5
        ? ((S = 0),
          (ee = T.clamp((n.speed - x) / 8, 0, 1) * (0.5 + i.skill * 0.5)))
        : n.speed > x && (S = 0.4);
      let C = !1,
        w = t.headingChange(a.s + 4, 30),
        E = Math.abs(w) > 0.6 - i.skill * 0.2 && n.speed > 15 && n.grounded;
      n.drifting
        ? ((this.driftHold += e),
          (C =
            (Math.abs(t.headingChange(a.s + 2, 18)) > 0.12 &&
              Math.sign(w) === -n.driftDir) ||
            this.driftHold < 0.5),
          Math.abs(_) > 0.75 && (C = !1),
          Math.abs(a.lateral) > o - 1.2 &&
            Math.sign(a.lateral) !== Math.sign(f || 1) &&
            this.driftHold > 0.35 &&
            (C = !1))
        : ((this.driftHold = 0),
          E && this.random() < (0.6 + i.skill) * e * 6 && (C = !0));
      let D;
      if (n.drifting && C) {
        let e = -_ * 2.6 * n.driftDir;
        ((D = T.clamp(e, -1, 1) * n.driftDir),
          (D = T.clamp(n.driftDir * 0.15 + D, -1, 1)));
      } else
        ((D = T.clamp(-_ * (2.2 + i.skill), -1, 1)),
          C && (D = -Math.sign(w) || D));
      return (
        Math.abs(_) > 1.2 && n.speed > 10 && ((S = 0.3), (ee = 0.4)),
        { throttle: S, brake: ee, steer: D, drift: C }
      );
    }
  },
  xe = class {
    camera;
    mode = `chase`;
    trauma = 0;
    reducedMotion = !1;
    lookBack = !1;
    yaw = 0;
    pos = new A();
    look = new A();
    fov = I.camera.fov;
    time = 0;
    orbitAngle = 0;
    initialised = !1;
    kick = 0;
    constructor() {
      this.camera = new c(I.camera.fov, innerWidth / innerHeight, 0.3, 1400);
    }
    addTrauma(e) {
      this.trauma = Math.min(
        1,
        this.trauma + e * (this.reducedMotion ? 0.35 : 1),
      );
    }
    punch(e) {
      this.kick = Math.max(this.kick, e);
    }
    snap() {
      this.initialised = !1;
    }
    update(e, t, n, r, i, a, o, s) {
      this.time += e;
      let c = I.camera;
      if (this.mode === `orbit` || this.mode === `flyby`) {
        this.orbitAngle += e * (this.mode === `flyby` ? 0.32 : 0.22);
        let r = this.mode === `flyby` ? 11 - Math.min(4, this.time * 0.6) : 8.5,
          i = this.mode === `flyby` ? 3.2 + Math.max(0, 4 - this.time) : 3.2,
          a = new A(
            t.x + Math.sin(n + this.orbitAngle) * r,
            t.y + i,
            t.z + Math.cos(n + this.orbitAngle) * r,
          );
        (this.pos.lerp(a, 1 - Math.exp(-3 * e)),
          this.initialised || this.pos.copy(a),
          this.look.lerp(t.clone().setY(t.y + 1), 1 - Math.exp(-6 * e)),
          this.initialised || this.look.copy(t),
          (this.initialised = !0),
          (this.yaw = n),
          this.apply(e, c.fov));
        return;
      }
      let l = T.clamp(Math.abs(i) / 25, 0, 1),
        u = n + Se(r - n) * 0.45 * l;
      (i < -1 && (u = n),
        this.lookBack && (u += Math.PI),
        this.initialised || (this.yaw = u),
        (this.yaw +=
          Se(u - this.yaw) * (1 - Math.exp(-(this.lookBack ? 20 : 5.2) * e))));
      let d = c.distance + l * 1.1 + (a ? 0.8 : 0),
        f = c.height + l * 0.35 + (o ? 0.4 : 0),
        p = new A(
          t.x - Math.sin(this.yaw) * d,
          t.y + f,
          t.z - Math.cos(this.yaw) * d,
        );
      ((p.y = Math.max(p.y, s + 1.4)), this.initialised || this.pos.copy(p));
      let m = 1 - Math.exp(-c.follow * e);
      ((this.pos.x += (p.x - this.pos.x) * Math.min(1, m * 1.6)),
        (this.pos.z += (p.z - this.pos.z) * Math.min(1, m * 1.6)),
        (this.pos.y += (p.y - this.pos.y) * (1 - Math.exp(-(o ? 4 : 7) * e))));
      let h = new A(
        t.x + Math.sin(this.yaw) * c.lookAhead,
        t.y + 1.25,
        t.z + Math.cos(this.yaw) * c.lookAhead,
      );
      (this.initialised || this.look.copy(h),
        this.look.lerp(h, 1 - Math.exp(-14 * e)),
        (this.initialised = !0));
      let g = c.fov + l * 8 + (a ? c.boostFov - c.fov - 6 : 0) + this.kick * 10;
      this.apply(e, g);
    }
    apply(e, t) {
      if (
        ((this.kick = Math.max(0, this.kick - e * 3)),
        (this.fov += (t - this.fov) * (1 - Math.exp(-5 * e))),
        (this.camera.fov = this.fov),
        this.camera.updateProjectionMatrix(),
        this.camera.position.copy(this.pos),
        this.camera.lookAt(this.look),
        this.trauma > 0)
      ) {
        let t = this.trauma * this.trauma,
          n = this.time * 38;
        ((this.camera.position.x += (Ce(n) - 0.5) * 0.9 * t),
          (this.camera.position.y += (Ce(n + 17) - 0.5) * 0.7 * t),
          (this.camera.rotation.z += (Ce(n + 41) - 0.5) * 0.1 * t),
          (this.trauma = Math.max(0, this.trauma - e * 1.6)));
      }
    }
    showcase(e, t, n, r, i = 0.06) {
      ((this.time += e), (this.orbitAngle += e * i));
      let a = new A(
        t.x + Math.sin(this.orbitAngle) * n,
        t.y + r,
        t.z + Math.cos(this.orbitAngle) * n,
      );
      (this.initialised || this.pos.copy(a),
        this.pos.lerp(a, 1 - Math.exp(-1.5 * e)),
        this.initialised || this.look.copy(t),
        this.look.lerp(t, 1 - Math.exp(-2 * e)),
        (this.initialised = !0),
        this.apply(e, 55));
    }
    resetTime() {
      this.time = 0;
    }
  };
function Se(e) {
  return Math.atan2(Math.sin(e), Math.cos(e));
}
function Ce(e) {
  let t = Math.floor(e),
    n = e - t,
    r = (e) => {
      let t = Math.sin(e * 127.1) * 43758.5453;
      return t - Math.floor(t);
    },
    i = n * n * (3 - 2 * n);
  return r(t) * (1 - i) + r(t + 1) * i;
}
var W = class {
    max;
    mesh;
    items = [];
    free = [];
    dummy = new t();
    constructor(e, t = 600, n) {
      this.max = t;
      let r = n ?? new b({ transparent: !0, depthWrite: !1, toneMapped: !1 });
      ((this.mesh = new N(e, r, t)),
        (this.mesh.frustumCulled = !1),
        (this.mesh.count = 0),
        this.mesh.instanceMatrix.setUsage(O),
        this.mesh.setColorAt(0, new E()));
    }
    get count() {
      return this.items.length;
    }
    spawn(e) {
      if (this.items.length >= this.max) {
        let e = this.items.shift();
        e && this.free.push(e);
      }
      let t = this.free.pop() ?? {
        age: 0,
        life: 1,
        pos: new A(),
        vel: new A(),
        size: 1,
        endSize: 0,
        color: new E(),
        gravity: 0,
        drag: 0,
        spin: 0,
        rot: 0,
      };
      ((t.age = 0),
        (t.life = e.life),
        t.pos.copy(e.pos),
        t.vel.copy(e.vel),
        (t.size = e.size),
        (t.endSize = e.endSize ?? 0),
        t.color.copy(e.color),
        (t.gravity = e.gravity ?? 0),
        (t.drag = e.drag ?? 1.5),
        (t.spin = e.spin ?? 4),
        (t.rot = Math.random() * Math.PI),
        this.items.push(t));
    }
    update(e) {
      let t = 0;
      for (let n = 0; n < this.items.length; n += 1) {
        let r = this.items[n];
        if (((r.age += e), r.age >= r.life)) {
          this.free.push(r);
          continue;
        }
        ((r.vel.y += r.gravity * e),
          r.vel.multiplyScalar(Math.exp(-r.drag * e)),
          r.pos.addScaledVector(r.vel, e),
          (r.rot += r.spin * e));
        let i = r.age / r.life,
          a = r.size * (1 + (r.endSize - 1) * i);
        (this.dummy.position.copy(r.pos),
          this.dummy.rotation.set(r.rot, r.rot * 0.7, 0),
          this.dummy.scale.setScalar(Math.max(1e-4, a)),
          this.dummy.updateMatrix(),
          this.mesh.setMatrixAt(t, this.dummy.matrix),
          this.mesh.setColorAt(t, r.color),
          (this.items[t] = r),
          (t += 1));
      }
      ((this.items.length = t),
        (this.mesh.count = t),
        (this.mesh.instanceMatrix.needsUpdate = !0),
        this.mesh.instanceColor && (this.mesh.instanceColor.needsUpdate = !0));
    }
    clear() {
      (this.free.push(...this.items),
        (this.items.length = 0),
        (this.mesh.count = 0));
    }
  },
  we = class {
    max;
    width;
    mesh;
    points = [];
    pos;
    alpha;
    geo = new x();
    drain = 0;
    constructor(e = 24, t = 0.5, n = `#ffffff`, r = 0.8) {
      ((this.max = e),
        (this.width = t),
        (this.pos = new Float32Array(e * 2 * 3)),
        (this.alpha = new Float32Array(e * 2)),
        this.geo.setAttribute(`position`, new re(this.pos, 3).setUsage(O)),
        this.geo.setAttribute(`alpha`, new re(this.alpha, 1).setUsage(O)));
      let i = [];
      for (let t = 0; t < e - 1; t += 1)
        i.push(t * 2, t * 2 + 1, t * 2 + 2, t * 2 + 1, t * 2 + 3, t * 2 + 2);
      (this.geo.setIndex(i),
        (this.mesh = new F(
          this.geo,
          new se({
            transparent: !0,
            depthWrite: !1,
            blending: 2,
            side: 2,
            uniforms: { uColor: { value: new E(n) }, uOpacity: { value: r } },
            vertexShader: `attribute float alpha; varying float vA; void main(){ vA = alpha; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
            fragmentShader: `uniform vec3 uColor; uniform float uOpacity; varying float vA; void main(){ gl_FragColor = vec4(uColor * (0.6 + vA), vA * uOpacity); }`,
          }),
        )),
        (this.mesh.frustumCulled = !1));
    }
    set color(e) {
      this.mesh.material.uniforms.uColor.value.set(e);
    }
    reset() {
      ((this.points.length = 0), this.geo.setDrawRange(0, 0));
    }
    update(e, t, n) {
      if (n) {
        this.drain = 0;
        let t = this.points[0];
        !t || t.distanceToSquared(e) > 0.09
          ? (this.points.unshift(e.clone()),
            this.points.length > this.max && this.points.pop())
          : t.copy(e);
      } else
        ((this.drain += 1),
          this.drain % 1 == 0 && this.points.length && this.points.pop());
      let r = this.points.length;
      for (let e = 0; e < r; e += 1) {
        let n = this.points[e],
          i = 1 - e / Math.max(1, r - 1),
          a = this.width * (0.2 + 0.8 * i) * 0.5;
        (this.pos.set([n.x + t.x * a, n.y + t.y * a, n.z + t.z * a], e * 6),
          this.pos.set(
            [n.x - t.x * a, n.y - t.y * a, n.z - t.z * a],
            e * 6 + 3,
          ),
          (this.alpha[e * 2] = this.alpha[e * 2 + 1] = i * i));
      }
      ((this.geo.getAttribute(`position`).needsUpdate = !0),
        (this.geo.getAttribute(`alpha`).needsUpdate = !0),
        this.geo.setDrawRange(0, Math.max(0, (r - 1) * 6)));
    }
  },
  Te = class {
    max;
    mesh;
    next = 0;
    m = new ae();
    q = new n();
    s = new A();
    mid = new A();
    dir = new A();
    constructor(e = 700, t = `#3a1f2a`) {
      this.max = e;
      let n = new i(1, 1);
      (n.rotateX(-Math.PI / 2),
        (this.mesh = new N(
          n,
          new b({
            color: t,
            transparent: !0,
            opacity: 0.35,
            depthWrite: !1,
            polygonOffset: !0,
            polygonOffsetFactor: -2,
          }),
          e,
        )),
        (this.mesh.frustumCulled = !1),
        (this.mesh.count = 0),
        (this.mesh.renderOrder = 1));
    }
    add(e, t, n = 0.32) {
      this.dir.subVectors(t, e);
      let r = this.dir.length();
      r < 0.05 ||
        r > 4 ||
        (this.mid.addVectors(e, t).multiplyScalar(0.5),
        (this.mid.y += 0.04),
        this.q.setFromAxisAngle(
          new A(0, 1, 0),
          Math.atan2(this.dir.x, this.dir.z),
        ),
        this.s.set(n, 1, r + 0.05),
        this.m.compose(this.mid, this.q, this.s),
        this.mesh.setMatrixAt(this.next, this.m),
        (this.next = (this.next + 1) % this.max),
        (this.mesh.count = Math.max(
          this.mesh.count,
          this.next === 0 ? this.max : this.next,
        )),
        (this.mesh.instanceMatrix.needsUpdate = !0));
    }
    clear() {
      ((this.next = 0), (this.mesh.count = 0));
    }
  },
  Ee = [`#fff4d6`, `#62d8ff`, `#ff5fb4`, `#ffd23f`],
  G = (e) => new E(e),
  De = new A(),
  K = new A(),
  Oe = class {
    glow;
    puffs;
    bits;
    skids = new Te(900);
    ambient;
    ambientTimer = 0;
    scale = 1;
    constructor(e) {
      ((this.glow = new W(
        new k(0.5, 0),
        900,
        new b({ transparent: !0, depthWrite: !1, blending: 2, toneMapped: !1 }),
      )),
        (this.puffs = new W(
          new m(0.5, 0),
          500,
          new P({
            transparent: !0,
            opacity: 0.85,
            depthWrite: !1,
            flatShading: !0,
            roughness: 1,
          }),
        )),
        (this.bits = new W(
          new j(0.5, 0.12, 0.3),
          500,
          new P({ flatShading: !0, roughness: 0.5 }),
        )),
        (this.ambient = new W(
          new k(0.5, 0),
          160,
          new b({
            transparent: !0,
            opacity: 0.8,
            depthWrite: !1,
            blending: 2,
            toneMapped: !1,
          }),
        )),
        e.add(
          this.glow.mesh,
          this.puffs.mesh,
          this.bits.mesh,
          this.ambient.mesh,
          this.skids.mesh,
        ));
    }
    setDensity(e) {
      this.scale = e;
    }
    n(e) {
      let t = e * this.scale;
      return Math.floor(t) + +(Math.random() < t % 1);
    }
    sparks(e, t, n, r = 1) {
      let i = G(Ee[Math.min(3, n)]);
      for (let a = 0; a < this.n(2 * r); a += 1)
        (K.set(
          t.x * (2 + Math.random() * 3) + (Math.random() - 0.5) * 2,
          2 + Math.random() * 3.5,
          t.z * (2 + Math.random() * 3) + (Math.random() - 0.5) * 2,
        ),
          this.glow.spawn({
            pos: e,
            vel: K,
            life: 0.25 + Math.random() * 0.25,
            size: n >= 3 ? 0.3 : 0.22,
            endSize: 0.1,
            color:
              n >= 3 && Math.random() < 0.4
                ? G([`#7ef9ff`, `#ff7ae0`, `#b2ff7a`][a % 3])
                : i,
            gravity: -18,
            drag: 2,
          }));
    }
    dust(e, t = `#fff0f6`, n = 1, r = 1) {
      for (let i = 0; i < this.n(n); i += 1)
        (K.set(
          (Math.random() - 0.5) * 2 * r,
          0.6 + Math.random() * 1.5,
          (Math.random() - 0.5) * 2 * r,
        ),
          this.puffs.spawn({
            pos: De.copy(e).add(
              new A(
                (Math.random() - 0.5) * 0.4,
                0,
                (Math.random() - 0.5) * 0.4,
              ),
            ),
            vel: K,
            life: 0.5 + Math.random() * 0.5,
            size: 0.45 + Math.random() * 0.35,
            endSize: 2.2,
            color: G(t),
            gravity: 0.5,
            drag: 2.5,
          }));
    }
    flame(e, t, n = !1) {
      for (let r = 0; r < this.n(2); r += 1) {
        K.copy(t)
          .multiplyScalar(4 + Math.random() * 4)
          .add(
            new A(
              (Math.random() - 0.5) * 1.2,
              0.8 + Math.random(),
              (Math.random() - 0.5) * 1.2,
            ),
          );
        let r = G(
          n
            ? Math.random() < 0.5
              ? `#ff3b2f`
              : `#ffb13b`
            : Math.random() < 0.5
              ? `#ffd84d`
              : `#ff8a3d`,
        );
        this.glow.spawn({
          pos: e,
          vel: K,
          life: 0.18 + Math.random() * 0.14,
          size: 0.42,
          endSize: 0.1,
          color: r,
          gravity: 2,
          drag: 3,
        });
      }
    }
    confetti(
      e,
      t = 26,
      n = 1,
      r = [`#ff6fa8`, `#7fe0ff`, `#ffe066`, `#b58cff`, `#6ff0b0`, `#ffffff`],
    ) {
      for (let i = 0; i < this.n(t); i += 1)
        (K.set(
          (Math.random() - 0.5) * 12 * n,
          (3 + Math.random() * 7) * n,
          (Math.random() - 0.5) * 12 * n,
        ),
          this.bits.spawn({
            pos: e,
            vel: K,
            life: 0.9 + Math.random() * 0.8,
            size: 0.6 + Math.random() * 0.4,
            endSize: 0.2,
            color: G(r[i % r.length]),
            gravity: -16,
            drag: 1.4,
            spin: 10,
          }));
    }
    ring(e, t, n = 18, r = 9, i = 0.5) {
      for (let a = 0; a < this.n(n); a += 1) {
        let o = (a / n) * Math.PI * 2;
        (K.set(Math.cos(o) * r, i + Math.random(), Math.sin(o) * r),
          this.glow.spawn({
            pos: e,
            vel: K,
            life: 0.4 + Math.random() * 0.2,
            size: 0.34,
            endSize: 0.05,
            color: G(t),
            gravity: -3,
            drag: 3,
          }));
      }
    }
    pollen(e) {
      this.ring(e, `#ffe066`, 22, 10, 2);
      for (let t = 0; t < this.n(10); t += 1)
        this.dust(e, t % 2 ? `#ffe98a` : `#fff6c2`, 1, 1.8);
    }
    goo(e, t = [`#7ef0c0`, `#ff9ec4`]) {
      for (let n = 0; n < this.n(14); n += 1)
        (K.set(
          (Math.random() - 0.5) * 8,
          2 + Math.random() * 5,
          (Math.random() - 0.5) * 8,
        ),
          this.puffs.spawn({
            pos: e,
            vel: K,
            life: 0.6 + Math.random() * 0.4,
            size: 0.5,
            endSize: 0.3,
            color: G(t[n % 2]),
            gravity: -20,
            drag: 1,
          }));
    }
    bubblePop(e) {
      (this.ring(e, `#9ff4ff`, 24, 8, 1), this.ring(e, `#ffb0e8`, 16, 6, 3));
    }
    landing(e, t) {
      let n = Math.min(14, Math.floor(t));
      for (let t = 0; t < n; t += 1) {
        let r = (t / n) * Math.PI * 2;
        this.puffs.spawn({
          pos: e,
          vel: K.set(Math.cos(r) * 5, 0.6, Math.sin(r) * 5),
          life: 0.55,
          size: 0.5,
          endSize: 2,
          color: G(`#fff0f6`),
          gravity: 0,
          drag: 3,
        });
      }
    }
    wallHit(e, t) {
      for (let n = 0; n < this.n(10); n += 1)
        (K.copy(t)
          .multiplyScalar(4 + Math.random() * 4)
          .add(
            new A(
              (Math.random() - 0.5) * 4,
              2 + Math.random() * 3,
              (Math.random() - 0.5) * 4,
            ),
          ),
          this.glow.spawn({
            pos: e,
            vel: K,
            life: 0.3,
            size: 0.26,
            endSize: 0.05,
            color: G(n % 2 ? `#ffffff` : `#ffe066`),
            gravity: -20,
            drag: 1.5,
          }));
    }
    updateAmbient(e, t) {
      for (this.ambientTimer += e * this.scale; this.ambientTimer > 0.06;) {
        this.ambientTimer -= 0.06;
        let e = new A(
          t.x + (Math.random() - 0.5) * 70,
          t.y + Math.random() * 14,
          t.z + (Math.random() - 0.5) * 70,
        );
        this.ambient.spawn({
          pos: e,
          vel: new A(
            (Math.random() - 0.5) * 0.6,
            0.4 + Math.random() * 0.4,
            (Math.random() - 0.5) * 0.6,
          ),
          life: 3 + Math.random() * 2,
          size: 0.12 + Math.random() * 0.1,
          endSize: 0,
          color: G(
            [`#ffffff`, `#ffe3f1`, `#fff4b8`, `#d4f7ff`][
              Math.floor(Math.random() * 4)
            ],
          ),
          drag: 0.2,
          spin: 1,
        });
      }
    }
    update(e) {
      (this.glow.update(e),
        this.puffs.update(e),
        this.bits.update(e),
        this.ambient.update(e));
    }
    clear() {
      (this.glow.clear(),
        this.puffs.clear(),
        this.bits.clear(),
        this.skids.clear());
    }
  },
  q = { GROUND: 1, WALL: 2, DEBRIS: 4, KART: 8 },
  J = (e, t) => ((e & 65535) << 16) | (t & 65535);
new A(0, 1, 0);
var ke = class {
    physics;
    spec;
    surfaceAt;
    body;
    collider;
    position = new A();
    prevPosition = new A();
    velocity = new A();
    groundNormal = new A(0, 1, 0);
    yaw = 0;
    prevYaw = 0;
    speed = 0;
    grounded = !0;
    airTime = 0;
    drifting = !1;
    driftDir = 0;
    driftCharge = 0;
    driftTier = 0;
    boostTime = 0;
    boostPower = 1;
    spinTime = 0;
    spinTotal = 0;
    stickTime = 0;
    stunTime = 0;
    spinAngle = 0;
    bumpTime = 0;
    speedScale = 1;
    surface = { speedMul: 1, gripMul: 1, boostPad: !1 };
    groundCollider = null;
    steerSmoothed = 0;
    hopTime = 0;
    flyTargetY = null;
    driftHeldPrev = !1;
    pendingDrift = !1;
    intended = new A();
    ray = new R.Ray({ x: 0, y: 0, z: 0 }, { x: 0, y: -1, z: 0 });
    fwd = new A();
    right = new A();
    constructor(e, t, n, r, i) {
      ((this.physics = e),
        (this.spec = t),
        (this.surfaceAt = i),
        (this.body = e.world.createRigidBody(
          R.RigidBodyDesc.dynamic()
            .setTranslation(n.x, n.y + t.rideHeight, n.z)
            .lockRotations()
            .setGravityScale(0)
            .setCcdEnabled(!0)
            .setLinearDamping(0),
        )),
        (this.collider = e.world.createCollider(
          R.ColliderDesc.ball(t.radius)
            .setMass(t.mass)
            .setFriction(0)
            .setRestitution(0.35)
            .setFrictionCombineRule(R.CoefficientCombineRule.Min)
            .setRestitutionCombineRule(R.CoefficientCombineRule.Max)
            .setCollisionGroups(J(q.KART, q.WALL | q.KART)),
          this.body,
        )),
        this.teleport(n, r));
    }
    get forward() {
      return this.fwd.set(Math.sin(this.yaw), 0, Math.cos(this.yaw));
    }
    get boosting() {
      return this.boostTime > 0;
    }
    get stunned() {
      return this.spinTime > 0 || this.stunTime > 0;
    }
    teleport(e, t) {
      (this.body.setTranslation(
        { x: e.x, y: e.y + this.spec.rideHeight, z: e.z },
        !0,
      ),
        this.body.setLinvel({ x: 0, y: 0, z: 0 }, !0),
        this.position.set(e.x, e.y + this.spec.rideHeight, e.z),
        this.prevPosition.copy(this.position),
        this.velocity.set(0, 0, 0),
        (this.yaw = this.prevYaw = t),
        (this.speed = 0),
        (this.drifting = !1),
        (this.driftCharge = 0),
        (this.driftTier = 0),
        (this.boostTime = 0),
        (this.spinTime = this.stickTime = this.stunTime = this.bumpTime = 0),
        (this.spinAngle = 0),
        (this.grounded = !0),
        (this.airTime = 0));
    }
    boost(e, t = 1) {
      ((this.boostTime = Math.max(this.boostTime, e)),
        (this.boostPower =
          this.boostTime > 0 && this.boostPower > t ? this.boostPower : t));
    }
    spinOut(e, t = 0.35) {
      ((this.spinTime = e),
        (this.spinTotal = e),
        (this.speed *= t),
        this.cancelDrift(),
        (this.boostTime = 0));
    }
    stick(e) {
      ((this.stickTime = Math.max(this.stickTime, e)),
        this.cancelDrift(),
        (this.boostTime = 0));
    }
    impulse(e) {
      let t = this.body.linvel();
      (this.body.setLinvel({ x: t.x + e.x, y: t.y + e.y, z: t.z + e.z }, !0),
        e.y > 1 && (this.grounded = !1),
        (this.bumpTime = Math.max(this.bumpTime, 0.35)));
    }
    cancelDrift() {
      ((this.drifting = !1),
        (this.driftCharge = 0),
        (this.driftTier = 0),
        (this.pendingDrift = !1));
    }
    step(e, t, n) {
      let r = this.spec;
      (this.prevPosition.copy(this.position), (this.prevYaw = this.yaw));
      let i = this.body.translation();
      this.position.set(i.x, i.y, i.z);
      let a = this.body.linvel();
      this.velocity.set(a.x, a.y, a.z);
      let o = this.grounded,
        s = 1.2,
        c = o ? 0.45 : 0.06;
      this.ray.origin = { x: i.x, y: i.y + s, z: i.z };
      let l = this.physics.world.castRayAndGetNormal(
          this.ray,
          s + r.rideHeight + c,
          !0,
          void 0,
          J(65535, q.GROUND),
        ),
        u = -1 / 0;
      if (
        (l && (this.velocity.y < 3 || o)
          ? ((u = i.y + s - l.timeOfImpact),
            this.groundNormal.set(l.normal.x, l.normal.y, l.normal.z),
            this.groundNormal.y < 0.5 && this.groundNormal.set(0, 1, 0),
            (this.groundCollider = l.collider),
            (this.grounded = this.hopTime <= 0))
          : ((this.grounded = !1), (this.groundCollider = null)),
        this.grounded &&
          !o &&
          (n.push({
            type: `land`,
            impact: Math.max(0, -this.velocity.y),
            airTime: this.airTime,
          }),
          this.pendingDrift &&
            t.drift &&
            Math.abs(t.steer) > 0.2 &&
            this.speed > r.driftMinSpeed &&
            this.startDrift(Math.sign(t.steer), n),
          (this.pendingDrift = !1)),
        !this.grounded && o && this.hopTime <= 0 && n.push({ type: `takeoff` }),
        (this.airTime = this.grounded ? 0 : this.airTime + e),
        (this.hopTime = Math.max(0, this.hopTime - e)),
        (this.surface = this.surfaceAt(this.position, this.groundCollider)),
        this.grounded &&
          this.surface.boostPad &&
          (this.boostTime < 0.9 &&
            n.push({ type: `boost`, source: `pad`, seconds: 1.1 }),
          this.boost(1.1, 1.1)),
        (this.boostTime = Math.max(0, this.boostTime - e)),
        (this.stickTime = Math.max(0, this.stickTime - e)),
        (this.stunTime = Math.max(0, this.stunTime - e)),
        (this.bumpTime = Math.max(0, this.bumpTime - e)),
        this.spinTime > 0)
      ) {
        this.spinTime = Math.max(0, this.spinTime - e);
        let t = this.spinTotal > 0 ? e / this.spinTotal : 0;
        this.spinAngle +=
          Math.PI *
          4 *
          t *
          (0.4 + 1.6 * (this.spinTime / Math.max(0.01, this.spinTotal)));
      } else
        this.spinAngle = T.damp(
          this.spinAngle,
          Math.round(this.spinAngle / (Math.PI * 2)) * Math.PI * 2,
          10,
          e,
        );
      let d = this.stunned,
        f = d ? 0 : T.clamp(t.throttle, 0, 1),
        p = d ? 0 : T.clamp(t.brake, 0, 1),
        m = d ? 0 : T.clamp(t.steer, -1, 1);
      this.steerSmoothed = m;
      let h = this.forward,
        g = this.right.set(-h.z, 0, h.x),
        _ = this.velocity.x * h.x + this.velocity.z * h.z,
        v = this.velocity.x * g.x + this.velocity.z * g.z;
      this.speed = _;
      let y = t.drift && !this.driftHeldPrev && !d;
      if (
        ((this.driftHeldPrev = t.drift),
        y &&
          this.grounded &&
          _ > 4 &&
          ((this.hopTime = 0.1),
          (this.grounded = !1),
          (this.velocity.y = r.hopSpeed),
          (this.pendingDrift = !0),
          n.push({ type: `hop` }),
          Math.abs(m) > 0.2 &&
            _ > r.driftMinSpeed &&
            (this.startDrift(Math.sign(m), n), (this.pendingDrift = !1))),
        this.pendingDrift &&
          t.drift &&
          Math.abs(m) > 0.25 &&
          _ > r.driftMinSpeed &&
          !this.drifting &&
          (this.startDrift(Math.sign(m), n), (this.pendingDrift = !1)),
        this.drifting)
      ) {
        let i = !t.drift,
          a = _ < r.driftMinSpeed * 0.7 || d || this.surface.speedMul < 0.75;
        if (i || a) {
          let e = this.driftTier;
          if ((n.push({ type: `driftEnd`, tier: e }), !a && e > 0)) {
            let t = r.tierBoost[e - 1];
            (this.boost(t, 1 + e * 0.06),
              n.push({ type: `boost`, source: `drift`, seconds: t }));
          }
          this.cancelDrift();
        } else if (this.grounded) {
          let t = m * this.driftDir;
          this.driftCharge += e * (0.75 + 0.55 * Math.max(0, t));
          let i = r.tiers.filter((e) => this.driftCharge >= e).length;
          i > this.driftTier &&
            ((this.driftTier = i), n.push({ type: `driftTier`, tier: i }));
        }
      }
      let b = this.stickTime > 0 ? 0.32 : 1,
        x = r.maxSpeed * this.speedScale * this.surface.speedMul * b,
        S = r.accel * (this.stickTime > 0 ? 0.4 : 1);
      if (
        (this.boostTime > 0 &&
          ((x = Math.max(
            x,
            r.boostSpeed *
              this.speedScale *
              this.boostPower *
              (this.surface.speedMul < 1 ? 0.92 : 1),
          )),
          (S = r.boostAccel)),
        this.grounded)
      ) {
        if (this.boostTime > 0 && _ < x) _ = Math.min(x, _ + S * e);
        else if (f > 0 && _ < x) {
          let t = 1 - 0.55 * T.clamp(_ / x, 0, 1);
          _ = Math.min(x, _ + S * f * t * e);
        } else
          _ > x &&
            (_ = Math.max(x, _ - (this.surface.speedMul < 1 ? 38 : 14) * e));
        if (
          (p > 0 &&
            (_ > 0.5
              ? (_ -= r.brakeDecel * p * e)
              : (_ = Math.max(-r.reverseSpeed, _ - r.accel * 0.6 * p * e))),
          f === 0 && p === 0 && this.boostTime <= 0)
        ) {
          let t = r.coastDecel * e;
          _ = Math.abs(_) <= t ? 0 : _ - Math.sign(_) * t;
        }
        (this.stickTime > 0 && (_ *= Math.exp(-2.2 * e)),
          this.spinTime > 0 && (_ *= Math.exp(-2.4 * e)));
      } else f > 0 && _ < x && (_ += S * 0.15 * e);
      let ee = Math.abs(_),
        C = T.clamp(ee / 7, 0, 1) * (1 - 0.28 * T.clamp((ee - 14) / 18, 0, 1)),
        w = 0;
      if (this.drifting) {
        let e = m * this.driftDir,
          t = T.lerp(r.driftWide, r.driftTight, (e + 1) / 2);
        w = this.driftDir * r.turnRate * t * Math.max(0.6, C);
      } else w = m * r.turnRate * C * Math.sign(_ || 1);
      (this.grounded || (w *= 0.55), (this.yaw -= w * e));
      let E = this.forward,
        D = this.right.set(-E.z, 0, E.x),
        O = h.x * _ + g.x * v,
        te = h.z * _ + g.z * v;
      ((_ = O * E.x + te * E.z), (v = O * D.x + te * D.z));
      let k = (this.drifting ? r.driftGrip : r.grip) * this.surface.gripMul;
      (this.bumpTime > 0 && (k *= 0.25),
        this.spinTime > 0 && (k *= 0.35),
        this.grounded || (k *= 0.15));
      let ne = Math.abs(v) * (1 - Math.exp(-k * e));
      ((v *= Math.exp(-k * e)), this.drifting && _ > 0 && (_ += ne * 0.55));
      let A = E.x * _ + D.x * v,
        j = E.z * _ + D.z * v,
        M = this.velocity.y;
      if (this.grounded) {
        let e = this.groundNormal;
        M = -(e.x * A + e.z * j) / Math.max(0.3, e.y);
        let t = u + r.rideHeight;
        M += T.clamp((t - i.y) * 14, -8, 8);
      } else if (this.flyTargetY != null) M = T.clamp((this.flyTargetY - i.y) * 5, -9, 12);
      else M = Math.max(r.maxFall, M + r.gravity * e);
      (this.intended.set(A, M, j),
        this.body.setLinvel({ x: A, y: M, z: j }, !0),
        (this.speed = _));
    }
    postStep(e) {
      let t = this.body.translation();
      this.position.set(t.x, t.y, t.z);
      let n = this.body.linvel(),
        r = n.x - this.intended.x,
        i = n.z - this.intended.z,
        a = Math.hypot(r, i);
      if (
        a > 3.5 &&
        ((this.bumpTime = Math.max(this.bumpTime, 0.18)),
        e.push({ type: `bump`, strength: a, normal: new A(r / a, 0, i / a) }),
        a > 9 && this.cancelDrift(),
        Math.hypot(n.x, n.z) > 3 && !this.stunned)
      ) {
        let e = Math.atan2(n.x, n.z) - this.yaw;
        ((e = Math.atan2(Math.sin(e), Math.cos(e))),
          Math.abs(e) < 1.9 &&
            (this.yaw += T.clamp(e * this.spec.wallGlance, -0.4, 0.4)));
      }
    }
    startDrift(e, t) {
      ((this.drifting = !0),
        (this.driftDir = e),
        (this.driftCharge = 0),
        (this.driftTier = 0),
        t.push({ type: `driftStart`, dir: e }));
    }
    renderPosition(e, t) {
      return t.lerpVectors(this.prevPosition, this.position, e);
    }
    renderYaw(e) {
      let t = this.yaw - this.prevYaw;
      return ((t = Math.atan2(Math.sin(t), Math.cos(t))), this.prevYaw + t * e);
    }
    dispose() {
      this.physics.world.removeRigidBody(this.body);
    }
  },
  Ae = (() => {
    let e = new z();
    return (
      e.add(new j(1.5, 1.5, 1.5), `#ffffff`),
      e.add(new j(1.56, 1.56, 0.34), `#fff3a8`),
      e.add(new j(0.34, 1.56, 1.56), `#fff3a8`),
      e.mesh().geometry
    );
  })();
function je() {
  let e = new z();
  (e.add(
    new _(0.28, 0.1, 5, 8),
    `#ffe066`,
    [0.26, 0.95, 0],
    [0, Math.PI / 2, 0.5],
  ),
    e.add(
      new _(0.28, 0.1, 5, 8),
      `#ffe066`,
      [-0.26, 0.95, 0],
      [0, Math.PI / 2, -0.5],
    ),
    e.add(new m(0.14, 0), `#ffd23f`, [0, 0.86, 0]));
  for (let [t, n] of [
    [0, 0],
    [0, Math.PI / 2],
    [0, Math.PI],
    [0, -Math.PI / 2],
  ]) {
    let i = new s(t, n, 0),
      a = (t, a, o) => {
        let s = new A(t, a, 0.79).applyEuler(i);
        e.add(
          new r(o, o, 0.04, 8),
          `#ffffff`,
          [s.x, s.y, s.z],
          [Math.PI / 2, n, 0],
        );
      };
    (a(0.38, -0.36, 0.17),
      a(0.2, -0.1, 0.07),
      a(0.38, -0.02, 0.07),
      a(0.56, -0.1, 0.07));
  }
  return e.mesh().geometry;
}
var Y = class {
    physics;
    track;
    fx;
    hooks;
    crates = [];
    traps = [];
    bees = [];
    shards = [];
    group = new p();
    crateMats = [];
    shardGeo = new j(0.55, 0.55, 0.12);
    shardMats = [`#ff7ab6`, `#7fe0ff`, `#ffe066`, `#b58cff`].map(
      (e) =>
        new P({
          color: e,
          flatShading: !0,
          roughness: 0.4,
          emissive: e,
          emissiveIntensity: 0.25,
        }),
    );
    bowGeo = je();
    time = 0;
    constructor(e, t, n, r, i) {
      ((this.physics = t),
        (this.track = n),
        (this.fx = r),
        (this.hooks = i),
        e.add(this.group));
      let a = [`#ff7ab6`, `#7fd9ff`, `#b58cff`, `#ffb347`];
      n.itemSpots.forEach((e, t) => {
        let n = new P({
          color: a[t % a.length],
          vertexColors: !0,
          flatShading: !0,
          roughness: 0.25,
          metalness: 0.05,
          emissive: a[t % a.length],
          emissiveIntensity: 0.28,
          transparent: !0,
          opacity: 0.94,
        });
        this.crateMats.push(n);
        let r = new p(),
          i = new F(Ae, n);
        i.castShadow = !0;
        let o = new F(
          this.bowGeo,
          new P({ vertexColors: !0, flatShading: !0, roughness: 0.3 }),
        );
        (r.add(i, o),
          r.position.copy(e.pos),
          this.group.add(r),
          this.crates.push({
            mesh: r,
            pos: e.pos.clone(),
            respawn: 0,
            spin: t * 0.7,
          }));
      });
    }
    reset() {
      for (let e of this.crates)
        ((e.respawn = 0), (e.mesh.visible = !0), e.mesh.scale.setScalar(1));
      for (let e of this.traps) this.removeTrap(e);
      this.traps.length = 0;
      for (let e of this.bees) this.group.remove(e.mesh, e.trail.mesh);
      this.bees.length = 0;
      for (let e of this.shards) this.removeShard(e);
      this.shards.length = 0;
    }
    step(e, t, n) {
      this.time += e;
      for (let n of this.crates) {
        if (n.respawn > 0) {
          ((n.respawn -= e),
            n.respawn <= 0 &&
              ((n.mesh.visible = !0), n.mesh.scale.setScalar(0.01)));
          continue;
        }
        for (let e of t)
          if (
            !(e.respawnTime > 0) &&
            e.position.distanceToSquared(n.pos) < 2.3 * 2.3
          ) {
            (this.breakCrate(n, e),
              !e.item &&
                e.roulette <= 0 &&
                ((e.roulette = I.items.roulette),
                (e.rouletteItem = pe(e.place - 1, t.length, Math.random)),
                this.hooks.got(e)));
            break;
          }
      }
      for (let n of t)
        (n.roulette > 0 &&
          ((n.roulette -= e),
          n.roulette <= 0 &&
            ((n.item = n.rouletteItem),
            (n.rouletteItem = null),
            (n.aiItemDelay = 0.6 + Math.random() * 2.2))),
          (n.shieldTime = Math.max(0, n.shieldTime - e)),
          (n.goo = Math.max(0, n.goo - e)),
          (n.incomingBee = 0));
      for (let n = this.traps.length - 1; n >= 0; --n) {
        let r = this.traps[n];
        ((r.life -= e), (r.armed -= e), (r.wobble = Math.max(0, r.wobble - e)));
        let i = r.body.translation();
        if (r.life <= 0 || i.y < -30) {
          (this.removeTrap(r), this.traps.splice(n, 1));
          continue;
        }
        for (let e of t) {
          if (e.respawnTime > 0 || (e === r.owner && r.armed > 0)) continue;
          if (r.owner && e !== r.owner && Number.isInteger(e.team) && e.team === r.owner.team) continue;
          let t = e.position.x - i.x,
            a = e.position.y - i.y,
            o = e.position.z - i.z;
          if (t * t + o * o < 3.0625 && Math.abs(a) < 2) {
            let t = new A(i.x, i.y, i.z);
            (this.fx.goo(t),
              this.hooks.sfx(`taffyHit`, t),
              e.shielded
                ? ((e.shieldTime = 0),
                  this.fx.bubblePop(e.position),
                  this.hooks.blocked(e))
                : (e.kart.stick(I.items.trapStick),
                  e.kart.spinOut(0.55, 0.6),
                  (e.goo = I.items.trapStick),
                  e.kart.impulse(new A(0, 5.5, 0)),
                  e.bounce(1.2),
                  this.hooks.hit(e, r.owner === e ? null : r.owner, `taffy`)),
              this.removeTrap(r),
              this.traps.splice(n, 1));
            break;
          }
        }
      }
      for (let t = this.bees.length - 1; t >= 0; --t) {
        let n = this.bees[t];
        ((n.life -= e), n.target && n.target.finished && (n.target = null));
        let r = !1;
        if (n.life <= 0) {
          (this.fx.ring(n.pos, `#ffe066`, 10, 4),
            this.removeBee(n),
            this.bees.splice(t, 1));
          continue;
        }
        let i = n.target,
          a = I.items.beeSpeed;
        i && (i.incomingBee = Math.max(i.incomingBee, 1));
        let o = i ? n.pos.distanceTo(i.position) : 1 / 0;
        if (i && o < I.items.beeHoming) {
          let t = i.position
              .clone()
              .add(new A(0, 0.6, 0))
              .sub(n.pos),
            o = t.length();
          (n.pos.addScaledVector(t.normalize(), Math.min(o, a * 1.1 * e)),
            (n.s = i.tracker.loc.path === `main` ? i.tracker.loc.s : n.s),
            o < 1.8 && (r = !0));
        } else {
          n.s = this.track.main.wrap(n.s + a * e);
          let r =
            i && i.tracker.loc.path === `main` ? i.tracker.loc.lateral : 0;
          n.lateral += (r - n.lateral) * (1 - Math.exp(-2 * e));
          let o = this.track.main.pointAt(n.s, n.lateral);
          ((o.y += 1.6 + Math.sin(this.time * 9 + t) * 0.3),
            n.pos.lerp(o, 1 - Math.exp(-12 * e)));
        }
        if (r && i) {
          if (
            (this.fx.pollen(i.position),
            this.hooks.sfx(`beeHit`, i.position),
            i.shielded)
          )
            ((i.shieldTime = 0),
              this.fx.bubblePop(i.position),
              this.hooks.blocked(i));
          else {
            i.kart.spinOut(I.items.beeSpin, 0.3);
            let e = new A(
              (Math.random() - 0.5) * 6,
              7.5,
              (Math.random() - 0.5) * 6,
            );
            (i.kart.impulse(e),
              i.bounce(1.6),
              this.hooks.hit(i, n.owner, `bee`));
          }
          (this.removeBee(n), this.bees.splice(t, 1));
        }
      }
      for (let t = this.shards.length - 1; t >= 0; --t) {
        let n = this.shards[t];
        ((n.life -= e),
          n.life <= 0 && (this.removeShard(n), this.shards.splice(t, 1)));
      }
    }
    animate(e, t) {
      for (let n of this.crates) {
        if (!n.mesh.visible) continue;
        ((n.mesh.rotation.y = t * 1.4 + n.spin),
          (n.mesh.rotation.x = Math.sin(t * 1.3 + n.spin) * 0.18),
          (n.mesh.position.y = n.pos.y + Math.sin(t * 2.2 + n.spin) * 0.22));
        let r = n.mesh.scale.x;
        r < 1 && n.mesh.scale.setScalar(Math.min(1, r + e * 4 * (1.2 - r)));
      }
      this.crateMats.forEach(
        (e, n) => (e.emissiveIntensity = 0.22 + Math.sin(t * 4 + n) * 0.1),
      );
      for (let e of this.shards) {
        let t = e.body.translation(),
          n = e.body.rotation();
        (e.mesh.position.set(t.x, t.y, t.z),
          e.mesh.quaternion.set(n.x, n.y, n.z, n.w),
          e.life < 0.5 && e.mesh.scale.setScalar(Math.max(0.01, e.life / 0.5)));
      }
      for (let e of this.traps) {
        let n = e.body.translation(),
          r = e.body.rotation();
        (e.mesh.position.set(n.x, n.y - 0.25, n.z),
          e.mesh.quaternion.set(r.x, r.y, r.z, r.w));
        let i = 1 + Math.sin(t * 5 + n.x) * 0.05;
        e.mesh.scale.set(i, 1 / i, i);
      }
      for (let e of this.bees) {
        e.mesh.position.copy(e.pos);
        let n = e.target ? e.target.position : this.track.main.pointAt(e.s + 5);
        e.mesh.lookAt(n.x, e.pos.y, n.z);
        for (let [n, r] of e.wing.entries())
          r.rotation.z = (n ? -1 : 1) * (0.5 + Math.sin(t * 70) * 0.5);
        (e.trail.update(e.pos, new A(0, 1, 0), !0),
          Math.random() < 0.5 &&
            this.fx.glow.spawn({
              pos: e.pos,
              vel: new A(
                (Math.random() - 0.5) * 2,
                0.5,
                (Math.random() - 0.5) * 2,
              ),
              life: 0.35,
              size: 0.18,
              endSize: 0,
              color: new E(`#ffe066`),
              drag: 2,
            }));
      }
    }
    use(e, t) {
      let n = e.item;
      if (!n) return null;
      e.item = null;
      let r = e.kart,
        i = r.forward.clone();
      switch (n) {
        case `star`:
          (e.shieldTime = 4.5), r.boost(4.5, 1.12), this.fx.confetti(e.position, 30, 1), this.hooks.sfx(`shieldUp`, e.position);
          break;
        case `lightning`:
          for (let o of t.slice(0, Math.max(0, t.indexOf(e)))) {
            if (o.finished) continue;
            if (o.shielded) (o.shieldTime = 0), this.fx.bubblePop(o.position), this.hooks.blocked(o);
            else o.kart.spinOut(0.9, 0.55), o.bounce(1.2), this.fx.ring(o.position, `#8fd8ff`, 20, 8, 1), this.hooks.hit(o, e, `bee`);
          }
          this.hooks.sfx(`beeHit`, e.position);
          break;
        case `magnet`: {
          let o = t[t.indexOf(e) - 1];
          if (o && !o.finished) {
            if (o.shielded) (o.shieldTime = 0), this.fx.bubblePop(o.position), this.hooks.blocked(o);
            else o.kart.stick(1.2), (o.goo = 1.2), this.hooks.hit(o, e, `taffy`);
          }
          r.boost(1.8, 1.15), this.fx.ring(e.position, `#ff5f8f`, 18, 7, 0.6), this.hooks.sfx(`pepper`, e.position);
          break;
        }
        case `shield`:
          ((e.shieldTime = I.items.shieldSeconds),
            this.fx.ring(e.position, `#9ff4ff`, 18, 6, 1),
            this.hooks.sfx(`shieldUp`, e.position));
          break;
        case `pepper`:
          (r.boost(I.items.pepperSeconds, I.items.pepperPower),
            r.cancelDrift(),
            this.fx.ring(
              e.position.clone().addScaledVector(i, -1.5),
              `#ff5a36`,
              16,
              7,
              0.5,
            ),
            this.hooks.sfx(`pepper`, e.position));
          break;
        case `taffy`:
          (this.dropTrap(e), this.hooks.sfx(`taffyDrop`, e.position));
          break;
        case `bee`: {
          let n = t.indexOf(e),
            r = n > 0 ? t[n - 1] : null;
          (this.launchBee(e, r), this.hooks.sfx(`beeLaunch`, e.position));
          break;
        }
        case `rocket`:
          (r.boost(3.2, 1.34),
            r.cancelDrift(),
            this.fx.ring(e.position.clone().addScaledVector(i, -1.5), `#ff7a3a`, 22, 9, 0.7),
            this.fx.confetti(e.position, 18, 0.8),
            this.hooks.sfx(`pepper`, e.position));
          break;
        case `shockwave`: {
          for (let o of t) {
            if (o === e || o.finished || o.position.distanceTo(e.position) > 18) continue;
            if (o.shielded) (o.shieldTime = 0), this.fx.bubblePop(o.position), this.hooks.blocked(o);
            else o.kart.spinOut(0.8, 0.5), o.bounce(1.1), this.hooks.hit(o, e, `bee`);
          }
          this.fx.ring(e.position, `#ffd84d`, 26, 18, 1.2);
          this.hooks.sfx(`beeHit`, e.position);
          break;
        }
        case `triple`:
          (this.dropTrap(e, 2.6, 0),
            this.dropTrap(e, 5.2, -2.2),
            this.dropTrap(e, 5.2, 2.2),
            this.hooks.sfx(`taffyDrop`, e.position));
          break;
        case `frost`: {
          let ix = t.indexOf(e);
          for (let o of t.slice(0, Math.max(0, ix))) {
            if (o.finished) continue;
            if (o.shielded) (o.shieldTime = 0), this.fx.bubblePop(o.position), this.hooks.blocked(o);
            else o.kart.stick(1), (o.goo = 1), this.fx.ring(o.position, `#bfeaff`, 18, 8, 0.8), this.hooks.hit(o, e, `taffy`);
          }
          this.fx.ring(e.position, `#bfeaff`, 22, 10, 0.9);
          this.hooks.sfx(`shieldUp`, e.position);
          break;
        }
        case `swarm`: {
          let ix = t.indexOf(e),
            aa = ix > 0 ? t[ix - 1] : null,
            bb = ix > 1 ? t[ix - 2] : null;
          (this.launchBee(e, aa), bb && this.launchBee(e, bb), this.hooks.sfx(`beeLaunch`, e.position));
          break;
        }
        case `dizzy`: {
          let ix = t.indexOf(e);
          for (let o of t.slice(0, Math.max(0, ix))) {
            if (o.finished) continue;
            if (o.shielded) (o.shieldTime = 0), this.fx.bubblePop(o.position), this.hooks.blocked(o);
            else (o.confuseTime = Math.max(o.confuseTime || 0, 2.5)), this.fx.ring(o.position, `#ff9ee8`, 16, 6, 0.6), this.hooks.hit(o, e, `taffy`);
          }
          this.fx.ring(e.position, `#ff9ee8`, 22, 10, 0.8);
          this.hooks.sfx(`shieldUp`, e.position);
          break;
        }
        case `spring`:
          r.impulse(new A(0, 15, 0)), (r.hopTime = 0.15), r.boost(1, 1.1), e.bounce(1.2),
            this.fx.ring(e.position, `#7ef0c0`, 18, 7, 0.5), this.hooks.sfx(`pepper`, e.position);
          break;
        case `feather`:
          (e.flyTime = 3), r.impulse(new A(0, 9, 0)), (r.hopTime = 0.3), r.boost(3, 1.1),
            this.fx.ring(e.position, `#bfeaff`, 20, 7, 0.6), this.fx.confetti(e.position, 16, 0.8, [`#ffffff`, `#bfeaff`]), this.hooks.sfx(`shieldUp`, e.position);
          break;
        case `potion`:
          (e.shrinkTime = 4), r.boost(4, 1.1), this.fx.ring(e.position, `#b48cff`, 16, 5, 0.5), this.hooks.sfx(`shieldUp`, e.position);
          break;
        case `giant`:
          (e.giantTime = 4), (e.shieldTime = Math.max(e.shieldTime, 4)), r.boost(4, 1.2),
            this.fx.ring(e.position, `#ff5f5f`, 26, 10, 0.8), this.fx.confetti(e.position, 26, 1), this.hooks.sfx(`shieldUp`, e.position);
          break;
        case `rain`:
          for (let o of t) {
            if (o === e || o.finished) continue;
            if (o.shielded) (o.shieldTime = 0), this.fx.bubblePop(o.position), this.hooks.blocked(o);
            else (o.envHazardTime = Math.max(o.envHazardTime || 0, 3)), (o.envHazardScale = 0.58), this.fx.ring(o.position, `#9fd0ff`, 16, 6, 0.7), this.hooks.hit(o, e, `taffy`);
          }
          this.fx.ring(e.position, `#9fd0ff`, 24, 12, 1);
          this.hooks.sfx(`beeHit`, e.position);
          break;
        case `lucky`: {
          let leader = t.indexOf(e) === 0,
            pool = [`shield`, `pepper`, `star`, `rocket`, `shockwave`, `triple`, `spring`, `feather`, `potion`, `giant`];
          leader || pool.push(`frost`, `dizzy`, `rain`, `lightning`, `magnet`);
          e.item = pool[Math.floor(Math.random() * pool.length)];
          this.fx.confetti(e.position, 24, 0.9);
          return this.use(e, t);
        }
      }
      return n;
    }
    applyRemote(src, kind, targets, me, hitMe) {
      const guard = () => {
        if (me.finished || me.respawnTime > 0) return !1;
        if (me.shielded) return (me.shieldTime = 0), this.fx.bubblePop(me.position), this.hooks.blocked(me), !1;
        return !0;
      };
      switch (kind) {
        case `bee`:
        case `swarm`:
          if (targets.length) for (const o of targets) this.launchBee(src, o);
          else this.launchBee(src, null);
          this.hooks.sfx(`beeLaunch`, src.position);
          break;
        case `taffy`:
          this.dropTrap(src, 2.6, 0);
          this.hooks.sfx(`taffyDrop`, src.position);
          break;
        case `triple`:
          this.dropTrap(src, 2.6, 0);
          this.dropTrap(src, 5.2, -2.2);
          this.dropTrap(src, 5.2, 2.2);
          this.hooks.sfx(`taffyDrop`, src.position);
          break;
        case `lightning`:
          if (hitMe && guard()) me.kart.spinOut(0.9, 0.55), me.bounce(1.2), this.fx.ring(me.position, `#8fd8ff`, 20, 8, 1), this.hooks.hit(me, src, `bee`);
          this.hooks.sfx(`beeHit`, src.position);
          break;
        case `magnet`:
          if (hitMe && guard()) me.kart.stick(1.2), (me.goo = 1.2), this.hooks.hit(me, src, `taffy`);
          break;
        case `frost`:
          if (hitMe && guard()) me.kart.stick(1), (me.goo = 1), this.fx.ring(me.position, `#bfeaff`, 18, 8, 0.8), this.hooks.hit(me, src, `taffy`);
          this.fx.ring(src.position, `#bfeaff`, 22, 10, 0.9);
          break;
        case `shockwave`:
          if (src.position.distanceTo(me.position) <= 18 && guard()) me.kart.spinOut(0.8, 0.5), me.bounce(1.1), this.hooks.hit(me, src, `bee`);
          this.fx.ring(src.position, `#ffd84d`, 26, 18, 1.2);
          this.hooks.sfx(`beeHit`, src.position);
          break;
        case `shield`:
          src.shieldTime = I.items.shieldSeconds;
          break;
        case `star`:
          src.shieldTime = 4.5;
          break;
        case `dizzy`:
          if (hitMe && guard()) (me.confuseTime = Math.max(me.confuseTime || 0, 2.5)), this.fx.ring(me.position, `#ff9ee8`, 16, 6, 0.6), this.hooks.hit(me, src, `taffy`);
          this.fx.ring(src.position, `#ff9ee8`, 22, 10, 0.8);
          break;
        case `rain`:
          if (guard()) (me.envHazardTime = Math.max(me.envHazardTime || 0, 3)), (me.envHazardScale = 0.58), this.fx.ring(me.position, `#9fd0ff`, 16, 6, 0.7), this.hooks.hit(me, src, `taffy`);
          this.fx.ring(src.position, `#9fd0ff`, 24, 12, 1);
          break;
        case `giant`:
          src.shieldTime = 4;
          this.fx.ring(src.position, `#ff5f5f`, 26, 10, 0.8);
          break;
        case `spring`:
        case `feather`:
        case `potion`:
          this.fx.ring(src.position, `#bfeaff`, 18, 7, 0.5);
          break;
        case `rocket`:
        case `pepper`:
          this.fx.ring(src.position.clone().addScaledVector(src.kart.forward, -1.5), `#ff7a3a`, 16, 7, 0.5);
          break;
      }
    }
    beeFor(e) {
      return this.bees.find((t) => t.target === e);
    }
    obstacles() {
      return this.traps.map((e) => {
        let t = e.body.translation();
        return { position: new A(t.x, t.y, t.z), radius: 1.3, hazard: !0 };
      });
    }
    breakCrate(e, t) {
      ((e.mesh.visible = !1),
        (e.respawn = I.items.boxRespawn),
        this.fx.confetti(e.pos, 22, 0.9),
        this.fx.ring(e.pos, `#ffffff`, 12, 7, 0.5),
        this.hooks.sfx(`crate`, e.pos));
      let n = t.kart.velocity;
      for (let t = 0; t < 7; t += 1) {
        let r = new F(this.shardGeo, this.shardMats[t % this.shardMats.length]);
        (r.position
          .copy(e.pos)
          .add(
            new A(
              (Math.random() - 0.5) * 1.2,
              (Math.random() - 0.5) * 1.2,
              (Math.random() - 0.5) * 1.2,
            ),
          ),
          (r.castShadow = !0),
          this.group.add(r));
        let i = this.physics.world.createRigidBody(
          R.RigidBodyDesc.dynamic()
            .setTranslation(r.position.x, r.position.y, r.position.z)
            .setLinvel(
              n.x * 0.7 + (Math.random() - 0.5) * 9,
              4 + Math.random() * 6,
              n.z * 0.7 + (Math.random() - 0.5) * 9,
            )
            .setAngvel({
              x: (Math.random() - 0.5) * 20,
              y: (Math.random() - 0.5) * 20,
              z: (Math.random() - 0.5) * 20,
            })
            .setLinearDamping(0.3),
        );
        (this.physics.world.createCollider(
          R.ColliderDesc.cuboid(0.27, 0.27, 0.06)
            .setRestitution(0.45)
            .setFriction(0.6)
            .setDensity(0.6)
            .setCollisionGroups(J(q.DEBRIS, q.GROUND | q.WALL)),
          i,
        ),
          this.shards.push({
            mesh: r,
            body: i,
            life: 1.8 + Math.random() * 0.6,
          }));
      }
    }
    dropTrap(e, back = 2.6, side = 0) {
      let t = e.kart,
        n = t.forward,
        r = t.position.clone().addScaledVector(n, -back);
      side && ((r.x += n.z * side), (r.z -= n.x * side));
      r.y += 0.5;
      let i = new p(),
        a = new z();
      (a.add(
        new m(1, 1),
        `#7ef0c0`,
        [0, 0.35, 0],
        [0, 0, 0],
        [1.25, 0.5, 1.25],
      ),
        a.add(
          new m(0.6, 1),
          `#ff9ec4`,
          [0.25, 0.62, 0.1],
          [0, 0, 0],
          [1, 0.6, 1],
        ),
        a.add(new m(0.35, 0), `#fff6fb`, [-0.3, 0.75, -0.2]));
      for (let e = 0; e < 6; e += 1) {
        let t = (e / 6) * Math.PI * 2;
        a.add(
          new m(0.28, 0),
          e % 2 ? `#7ef0c0` : `#ff9ec4`,
          [Math.cos(t) * 1.2, 0.12, Math.sin(t) * 1.2],
          [0, 0, 0],
          [1.2, 0.4, 1.2],
        );
      }
      let o = a.mesh(
        new P({
          vertexColors: !0,
          flatShading: !0,
          roughness: 0.18,
          metalness: 0.05,
          emissive: `#3a1030`,
          emissiveIntensity: 0.15,
        }),
      );
      (i.add(o), this.group.add(i));
      let s = this.physics.world.createRigidBody(
        R.RigidBodyDesc.dynamic()
          .setTranslation(r.x, r.y, r.z)
          .setLinvel(
            t.velocity.x * 0.25 - n.x * 2,
            2.5,
            t.velocity.z * 0.25 - n.z * 2,
          )
          .setLinearDamping(1.8)
          .setAngularDamping(4)
          .enabledRotations(!1, !0, !1),
      );
      if (
        (this.physics.world.createCollider(
          R.ColliderDesc.ball(0.5)
            .setRestitution(0.2)
            .setFriction(1)
            .setCollisionGroups(J(q.DEBRIS, q.GROUND | q.WALL)),
          s,
        ),
        this.traps.push({
          mesh: i,
          body: s,
          owner: e,
          life: I.items.trapLife,
          armed: 0.8,
          wobble: 0,
        }),
        this.traps.length > I.items.maxTraps)
      ) {
        let e = this.traps.shift();
        this.removeTrap(e);
      }
    }
    launchBee(e, t) {
      let n = new p(),
        i = new z();
      (i.add(new m(0.42, 1), `#ffd23f`, [0, 0, 0], [0, 0, 0], [0.9, 0.9, 1.25]),
        i.add(
          new r(0.4, 0.4, 0.14, 10),
          `#2b1a2e`,
          [0, 0, -0.08],
          [Math.PI / 2, 0, 0],
        ),
        i.add(
          new r(0.33, 0.33, 0.12, 10),
          `#2b1a2e`,
          [0, 0, -0.34],
          [Math.PI / 2, 0, 0],
        ),
        i.add(new m(0.3, 1), `#2b1a2e`, [0, 0.05, 0.5]),
        i.add(new m(0.08, 0), `#ffffff`, [0.12, 0.12, 0.74]),
        i.add(new m(0.08, 0), `#ffffff`, [-0.12, 0.12, 0.74]),
        i.add(
          new v(0.08, 0.25, 5),
          `#2b1a2e`,
          [0, 0, -0.62],
          [-Math.PI / 2, 0, 0],
        ),
        n.add(i.mesh()));
      let a = new b({
          color: `#e8fbff`,
          transparent: !0,
          opacity: 0.75,
          side: 2,
        }),
        o = [];
      for (let e of [1, -1]) {
        let t = new p();
        t.position.set(e * 0.15, 0.32, 0);
        let r = new F(new M(0.34, 8), a);
        (r.position.set(e * 0.3, 0.05, 0),
          (r.rotation.x = -Math.PI / 2),
          r.scale.set(1, 0.6, 1),
          t.add(r),
          n.add(t),
          o.push(t));
      }
      n.scale.setScalar(1.35);
      let s = e.position.clone().add(new A(0, 1.6, 0));
      n.position.copy(s);
      let c = new we(18, 0.3, `#ffe066`, 0.7);
      this.group.add(n, c.mesh);
      let l = e.tracker.loc;
      this.bees.push({
        mesh: n,
        owner: e,
        target: t,
        s: l.mainS,
        lateral: l.path === `main` ? l.lateral : 0,
        pos: s,
        life: I.items.beeLife,
        trail: c,
        wing: o,
        path: `main`,
      });
    }
    removeTrap(e) {
      (this.group.remove(e.mesh),
        e.mesh.children[0].geometry.dispose(),
        this.physics.world.getRigidBody(e.body.handle) &&
          this.physics.world.removeRigidBody(e.body));
    }
    removeBee(e) {
      this.group.remove(e.mesh, e.trail.mesh);
    }
    removeShard(e) {
      (this.group.remove(e.mesh),
        this.physics.world.getRigidBody(e.body.handle) &&
          this.physics.world.removeRigidBody(e.body));
    }
  },
  Me = 53,
  Ne = [
    [0, 4, 7],
    [9, 12, 16],
    [5, 9, 12],
    [7, 11, 14],
  ],
  Pe = [
    [0, 12, 2],
    [2, 16, 2],
    [4, 19, 3],
    [8, 16, 2],
    [10, 19, 2],
    [12, 21, 4],
  ],
  Fe = [
    [0, 19, 2],
    [2, 17, 2],
    [4, 16, 2],
    [6, 14, 2],
    [8, 12, 4],
    [12, 14, 2],
    [14, 16, 2],
  ],
  X = {
    bpm: 146,
    step(e, t, n) {
      let r = Math.floor(e / 16) % 8,
        i = e % 16,
        a = Ne[r % 4],
        o = Me + a[0],
        s = 60 / 146 / 4;
      (i % 4 == 0 && n.kick(t, i === 0 ? 0.75 : 0.6),
        (i === 4 || i === 12) && n.snare(t, 0.32),
        i % 2 == 1 && n.hat(t, 0.07),
        i === 14 && n.hat(t, 0.09, !0),
        i % 2 == 0 &&
          n.note(
            o - 12 + (i % 4 == 2 ? 12 : 0),
            t,
            s * 1.8,
            `square`,
            0.1,
            900,
          ));
      let c = a[(i >> 1) % 3] + 12;
      i % 2 == 0 && n.note(Me + c + 12, t, s * 1.5, `triangle`, 0.045, 5e3);
      let l = r < 4 ? Pe : Fe;
      if (r % 2 == 0 || r >= 4)
        for (let [e, r, o] of l)
          e === i &&
            n.note(Me + a[0] + r, t, s * o * 0.95, `square`, 0.06, 3200);
      if (i === 0)
        for (let e of a)
          n.note(Me + e + 12, t, s * 12, `sawtooth`, 0.018, 1600);
    },
  },
  Ie = [
    [0, 4, 7, 11],
    [9, 12, 16, 19],
    [5, 9, 12, 16],
    [7, 11, 14, 17],
  ],
  Z = {
    bpm: 98,
    step(e, t, n) {
      let r = Math.floor(e / 16) % 4,
        i = e % 16,
        a = Ie[r],
        o = 60 / 98 / 4;
      ((i === 0 || i === 10) && n.kick(t, 0.45),
        i === 8 && n.snare(t, 0.18),
        i % 4 == 2 && n.hat(t, 0.05),
        i % 2 == 0 &&
          n.note(
            58 + a[(i >> 1) % 4] + 12,
            t,
            o * 2.8,
            `triangle`,
            0.055,
            4200,
          ),
        i === 0 && n.note(58 + a[0] - 12, t, o * 14, `sine`, 0.16, 600),
        i === 8 && n.note(58 + a[2] - 12, t, o * 6, `sine`, 0.1, 600));
      let s = [
        [0, 24],
        [6, 23],
        [12, 19],
      ];
      if (r % 2 == 1)
        for (let [e, r] of s)
          e === i && n.note(58 + a[0] + r, t, o * 5, `sine`, 0.05, 6e3);
    },
  },
  Le = {
    bpm: 110,
    step(e, t, n) {
      let r = Math.floor(e / 16) % 2,
        i = e % 16,
        a = r === 0 ? [0, 4, 7] : [5, 9, 12],
        o = 60 / 110 / 4;
      (i % 8 == 0 && n.kick(t, 0.4),
        (i === 4 || i === 12) && n.hat(t, 0.06, !0),
        i % 4 == 0 &&
          n.note(60 + a[(i >> 2) % 3] + 12, t, o * 3.5, `triangle`, 0.06, 5e3),
        i === 0 && n.note(60 + a[0] - 12, t, o * 15, `sine`, 0.14, 700));
    },
  },
  INTRO_THEME = {
    bpm: 104,
    step(e, t, n) {
      const bar = Math.floor(e / 16) % 4, beat = e % 16, chords = [[0, 4, 7, 11], [5, 9, 12, 16], [7, 11, 14, 17], [2, 5, 9, 12]], step = 60 / 104 / 4;
      if (beat % 4 === 0) n.note(60 + chords[bar][0] - 12, t, step * 3.6, `sine`, 0.11, 900);
      if (beat % 2 === 0) n.note(60 + chords[bar][(beat >> 1) % 4] + 12, t, step * 1.7, `triangle`, 0.052, 4200);
      if (beat === 0 || beat === 8) n.note(72 + chords[bar][(bar + 1) % 4], t, step * 2.8, `sine`, 0.045, 6200);
      if (beat % 4 === 2) n.hat(t, 0.025);
    },
  },
  CHRISTMAS_THEME = {
    bpm: 136,
    step(e, t, n) {
      const bar = Math.floor(e / 16) % 4, beat = e % 16, chords = [[0, 4, 7], [5, 9, 12], [7, 11, 14], [0, 4, 7]], melody = [19, 19, 19, -1, 19, 19, 19, -1, 19, 22, 15, 17, 19, -1, 15, 15], step = 60 / 136 / 4;
      if (beat % 4 === 0) n.note(60 + chords[bar][0] - 12, t, step * 3.4, `sine`, 0.12, 1100);
      if (beat % 8 === 0) n.kick(t, 0.28);
      if (beat === 4 || beat === 12) n.snare(t, 0.12);
      if (beat % 2 === 1) n.hat(t, 0.03, true);
      const note = melody[beat];
      if (note >= 0) n.note(60 + note, t, step * (beat % 4 === 0 ? 2.6 : 1.55), `sine`, 0.09, 7200);
      if (beat % 2 === 0) n.note(60 + chords[bar][(beat >> 1) % 3] + 12, t, step * 1.05, `triangle`, 0.035, 5400);
    },
  },
  Re = [
    [-40, 0, 0],
    [30, 0, 0],
    [75, -10, 0],
    [98, -45, 0.5],
    [95, -90, 1],
    [70, -118, 1],
    [35, -120, 1],
    [12, -100, 1.5],
    [10, -70, 2],
    [-10, -48, 2.5],
    [-40, -45, 3],
    [-62, -65, 5],
    [-72, -100, 7.5],
    [-80, -140, 4],
    [-100, -165, 1.5],
    [-135, -165, 1],
    [-155, -135, 1],
    [-150, -90, 0.5],
    [-128, -45, 0],
    [-100, -8, 0],
  ],
  ROAD_HALF = 6.6,
  COURSE_DEFS = {
    candy: {
      // 교차 없는 둥근 사탕 광장 루프와 안쪽 지름길
      pts: [
        [-42, 4, 0], [30, 4, 0], [88, -24, 2], [102, -80, 5], [78, -130, 9],
        [25, -156, 13], [-35, -154, 16], [-92, -178, 11], [-145, -148, 7],
        [-158, -92, 3], [-138, -42, 1], [-88, -10, 0.4],
      ],
      short: { from: [84, -28], via: [[72, -62, 0.8], [58, -98, 1.2]], to: [42, -126] },
      rampPt: [-35, -154],
      padPts: [[52, -34, -3], [-96, -146, 3.5], [0, -156, 0]],
      itemPts: [[12, 4], [-42, -154], [-118, -148]],
      archOffset: -12,
      ponds: [{ x: -118, z: -116, r: 18 }, { x: 58, z: -76, r: 12 }, { x: 26, z: 24, r: 22 }],
      overviewCam: { pos: [-10, 50, 56], look: [-42, 5, -96] },
    },
    christmas: {
      // 교차 없는 큰 겨울 루프: 트리 광장을 감싸고 뒤쪽 눈 언덕으로 이동
      pts: [
        [-54, 2, 0], [28, 2, 0], [100, -24, 1], [128, -72, 4], [106, -118, 7],
        [55, -140, 10], [0, -158, 14], [-68, -174, 18], [-126, -150, 13],
        [-158, -104, 7], [-154, -50, 3], [-118, -12, 0],
      ],
      short: { from: [106, -28], via: [[108, -62, 4], [92, -98, 7]], to: [66, -126] },
      rampPt: [-68, -174],
      padPts: [[116, -58, -3], [22, -150, 0], [-146, -78, 3]],
      itemPts: [[12, 2], [76, -130], [-82, -166]],
      archOffset: -18,
      treeCenter: { x: 74, z: -62 },
      snowHills: [
        { x: -72, z: -190, r: 42, h: 27 },
        { x: -18, z: -170, r: 32, h: 19 },
        { x: -124, z: -176, r: 36, h: 22 },
      ],
      ponds: [{ x: -60, z: -36, r: 20 }],
      overviewCam: { pos: [26, 48, 54], look: [24, 10, -94] },
    },
    autumn: {
      // 교차 없는 외곽형 헤어핀: 긴 직선과 두 번의 큰 U턴
      pts: [
        [-50, 4, 0], [46, 4, 0], [104, -24, 2], [124, -78, 5], [96, -116, 8],
        [30, -126, 9], [-42, -126, 7], [-104, -150, 5], [-144, -196, 4],
        [-134, -244, 8], [-92, -278, 12], [-22, -286, 13], [52, -274, 11],
        [112, -292, 8], [144, -338, 4], [122, -382, 1], [58, -404, 0],
        [-18, -398, 0], [-112, -386, 1], [-180, -344, 3], [-218, -286, 5],
        [-222, -220, 4], [-204, -166, 2], [-164, -120, 0], [-112, -64, 0],
      ],
      short: { from: [104, -38], via: [[102, -72, 4], [82, -104, 7]], to: [42, -122] },
      rampPt: [52, -274],
      padPts: [[112, -72, -2.5], [-40, -132, 0], [-148, -214, 3]],
      itemPts: [[14, 4], [30, -124], [-134, -300]],
      archOffset: -14,
      ponds: [{ x: -82, z: -92, r: 24 }, { x: 72, z: -350, r: 16 }],
      overviewCam: { pos: [-16, 56, 58], look: [-30, 8, -194] },
    },
    cloud: {
      // 교차 없는 고저차 롤러코스터 루프: 파도처럼 오르내리는 하늘길
      pts: [
        [-52, 2, 5], [22, 2, 8], [78, -24, 16], [108, -70, 24], [94, -118, 20],
        [50, -148, 14], [0, -142, 20], [-48, -126, 28], [-104, -142, 34],
        [-148, -112, 30], [-162, -64, 22], [-142, -20, 14], [-96, 4, 7],
      ],
      short: { from: [90, -34], via: [[94, -70, 22], [76, -108, 17]], to: [50, -136] },
      rampPt: [78, -24],
      padPts: [[96, -48, 0], [2, -142, -2.5], [-150, -82, 2.5]],
      itemPts: [[12, 2], [54, -144], [-138, -110]],
      archOffset: -16,
      arch2Pt: [-48, -126],
      ponds: [],
      overviewCam: { pos: [-14, 68, 64], look: [-20, 18, -74] },
    },
  },
  Q = COURSE_DEFS.candy.short,
  $ = 10.9,
  ze = 4.6,
  Be = 5.5,
  Ve = class {
    hintMain = -1;
    hintShort = -1;
    loc = {
      path: `main`,
      s: 0,
      lateral: 0,
      mainS: 0,
      half: ROAD_HALF,
      height: 0,
      distance: 0,
    };
  },
  He = new E(`#b07862`),
  Ue = new E(`#a36b55`),
  We = new E(`#fff5e4`),
  Ge = new E(`#ff6b9d`),
  Ke = new E(`#fff9fc`),
  qe = new E(`#fff0d4`),
  Je = [`#ff7aa8`, `#7fe0ff`, `#ffd84d`, `#a78bff`, `#8ef0a0`].map(
    (e) => new E(e),
  ),
  Ye = new E(`#e4a869`),
  Xe = new E(`#ffd6ee`),
  ROAD_PALETTES = {
    candy:     { road1: `#b07862`, road2: `#a36b55`, curbA: `#ff6b9d`, curbB: `#fff9fc`, dash: `#fff5e4`, sh: `#e4a869`, fluff: `#ffd6ee`, shoulder: `#fff0d4` },
    christmas: { road1: `#8ca6be`, road2: `#7e9ab5`, curbA: `#e8445c`, curbB: `#ffffff`, dash: `#fff8d6`, sh: `#b8d0e2`, fluff: `#eaf8ff`, shoulder: `#e6f5ff` },
    autumn:    { road1: `#a66b48`, road2: `#965e3d`, curbA: `#e87a30`, curbB: `#fff1c9`, dash: `#ffe6a3`, sh: `#cf9553`, fluff: `#f5d287`, shoulder: `#f2d99d` },
    cloud:     { road1: `#99cbe8`, road2: `#89bee0`, curbA: `#5bc4f5`, curbB: `#ffffff`, dash: `#fffbe6`, sh: `#c9e8fa`, fluff: `#f3fbff`, shoulder: `#e8f7ff` },
  },
  Ze = class {
    physics;
    mapId;
    def;
    roadPal;
    main;
    short;
    group = new p();
    pads = [];
    ramps = [];
    itemSpots = [];
    coinSpots = [];
    fluff = { from: 0.36, to: 0.7 };
    shortMap;
    padMeshes = [];
    landmarks;
    shortBox = new y();
    chevron;
    constructor(e, mapId = `candy`) {
      let def = COURSE_DEFS[mapId] || COURSE_DEFS.candy,
        rp = ROAD_PALETTES[mapId] || ROAD_PALETTES.candy;
      ((this.physics = e),
        (this.mapId = COURSE_DEFS[mapId] ? mapId : `candy`),
        (this.def = def),
        (this.roadPal = Object.fromEntries(Object.entries(rp).map(([k, v]) => [k, new E(v)]))),
        (this.main = new U(
          hardenPts(def).map(([e, t, n]) => ({ x: e, y: n, z: t })),
          { closed: !0, step: 1, halfWidth: ROAD_HALF },
        )),
        this.main.length);
      let sh = def.short,
        t = this.main.closest(new A(sh.from[0], 0, sh.from[1])).s,
        n = this.main.closest(new A(sh.to[0], 1, sh.to[1])).s,
        r = this.main.closest(new A(sh.via[0][0], 0, sh.via[0][1])),
        i = Math.sign(r.lateral) || 1,
        a = [
          this.main.pointAt(t - 20, i * 2.5),
          this.main.pointAt(t - 8, i * 6),
          this.main.pointAt(t + 4, i * 11.5),
          ...sh.via.map(([e, t, n]) => new A(e, n, t)),
          this.main.pointAt(n - 4, i * 11.5),
          this.main.pointAt(n + 8, i * 6),
          this.main.pointAt(n + 20, i * 2.5),
        ];
      ((this.short = new U(a, { closed: !1, step: 1, halfWidth: ze })),
        (this.shortMap = {
          start: this.main.wrap(t - 20),
          end: this.main.wrap(n + 20),
        }));
      for (let e of this.short.samples) this.shortBox.expandByPoint(e.pos);
      (this.shortBox.expandByScalar(7.5), (this.chevron = tt()));
      let o = (e, t) => this.main.closest(new A(e, 0, t)).s,
        s = o(def.rampPt[0], def.rampPt[1]);
      (this.ramps.push({ s: s + 9, length: 8, width: 7.2, lip: 1.35 }),
        this.pads.push({
          path: `main`,
          s: s + 1.5,
          lateral: 0,
          length: 5,
          width: 5.5,
        }));
      for (let [px, pz, plat] of def.padPts)
        this.pads.push({ path: `main`, s: o(px, pz), lateral: plat, length: 5, width: 4.8 });
      // Each village has extra jump beats in different sections, making the route technical without crossing it.
      const extraRampPoints = {
        candy: [[88, -80], [-145, -92], [30, -154]],
        christmas: [[106, -118], [-126, -150], [32, -158]],
        autumn: [[124, -78], [-140, -332], [-42, -126]],
        cloud: [[108, -70], [-148, -112], [-48, -126]],
      }[this.mapId] || [];
      for (const [rx, rz] of extraRampPoints) {
        const rs = o(rx, rz);
        this.ramps.push({ s: rs + 2, length: 7, width: 6.6, lip: 1.05 });
        this.pads.push({ path: `main`, s: rs - 1, lateral: 0, length: 4.5, width: 5.6 });
      }
      this.pads.push({
        path: `short`,
        s: this.short.length * 0.25,
        lateral: 0,
        length: 5,
        width: 5,
      });
      let c = (e, t = [-5.4, -1.8, 1.8, 5.4]) => {
        for (let n of t)
          this.itemSpots.push({
            pos: this.main.pointAt(e, n).add(new A(0, 1.1, 0)),
            path: `main`,
            mainS: this.main.wrap(e),
          });
      };
      for (let [ix, iz] of def.itemPts) c(o(ix, iz));
      for (let e of [-1.6, 1.6]) {
        let t = this.short.length * 0.83;
        this.itemSpots.push({
          pos: this.short.pointAt(t, e).add(new A(0, 1.1, 0)),
          path: `short`,
          mainS: this.mapShort(t),
        });
      }
      const mainArcs = [0.09, 0.21, 0.34, 0.48, 0.62, 0.76, 0.89];
      for (let ai = 0; ai < mainArcs.length; ai += 1) {
        let baseS = this.main.length * mainArcs[ai],
          lat = (ai % 3 - 1) * 2.8;
        for (let k = 0; k < 3; k += 1)
          this.coinSpots.push(this.main.pointAt(baseS + k * 7.5, lat).add(new A(0, 1.15, 0)));
      }
      for (let k = 0; k < 3; k += 1)
        this.coinSpots.push(this.short.pointAt(this.short.length * (0.4 + k * 0.12), 0).add(new A(0, 1.15, 0)));
      (this.buildRoad(),
        this.buildShortcut(),
        this.buildWalls(),
        this.buildPads(),
        this.buildRamps(),
        this.buildStartLine(),
        this.buildThemedObstacles());
      let l = s + (def.archOffset ?? -10),
        arch2S = def.arch2Pt ? o(def.arch2Pt[0], def.arch2Pt[1]) : null;
      this.landmarks = {
        arch: this.main.pointAt(l),
        archYaw: this.main.yawAt(l),
        arch2: arch2S !== null ? this.main.pointAt(arch2S) : null,
        arch2Yaw: arch2S !== null ? this.main.yawAt(arch2S) : 0,
        ramp: this.main.pointAt(this.ramps[0].s),
        treeCenter: def.treeCenter || null,
      };
    }
    buildThemedObstacles() {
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
        cursor += extent + 38 + hash(idx) * 16 + Math.max(0, len - 900) / 14; idx += 1;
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
    get length() {
      return this.main.length;
    }
    mapShort(e) {
      let t = this.main.delta(this.shortMap.start, this.shortMap.end);
      return this.main.wrap(this.shortMap.start + (e / this.short.length) * t);
    }
    locate(e, t) {
      let n = this.main.closest(e, t.hintMain);
      t.hintMain = n.index;
      let r = {
        path: `main`,
        s: n.s,
        lateral: n.lateral,
        mainS: n.s,
        half: ROAD_HALF,
        height: n.height,
        distance: n.distance,
      };
      if (this.shortBox.containsPoint(e)) {
        let i = this.short.closest(e, t.hintShort);
        ((t.hintShort = i.index),
          Math.abs(n.lateral) > 10.700000000000001 &&
            Math.abs(i.lateral) < 7 &&
            i.s > 1 &&
            i.s < this.short.length - 1 &&
            (r = {
              path: `short`,
              s: i.s,
              lateral: i.lateral,
              mainS: this.mapShort(i.s),
              half: ze,
              height: i.height,
              distance: i.distance,
            }));
      } else t.hintShort = -1;
      return ((t.loc = r), r);
    }
    surface(e) {
      let t = 1,
        n = 1;
      if (
        (Math.abs(e.lateral) > e.half + 0.25 &&
          ((t = I.surface.offroadSpeed), (n = I.surface.offroadGrip)),
        e.path === `short`)
      ) {
        let r = e.s / this.short.length;
        r > this.fluff.from &&
          r < this.fluff.to &&
          ((t = Math.min(t, I.surface.fluffSpeed)), (n = 0.85));
      }
      let special = null;
      const progress = e.path === `main` ? e.s / this.main.length : e.s / this.short.length;
      const inZone = (from, to) => progress > from && progress < to && Math.abs(e.lateral) < e.half + 0.8;
      if (this.mapId === `candy` && (inZone(0.27, 0.36) || inZone(0.72, 0.80))) { t = Math.min(t, 0.68); n *= 0.68; special = `sticky`; }
      if (this.mapId === `christmas` && (inZone(0.46, 0.58) || inZone(0.78, 0.85))) { t = Math.min(t, 0.70); n *= 0.58; special = `ice`; }
      if (this.mapId === `autumn` && (inZone(0.18, 0.25) || inZone(0.66, 0.76))) { t = Math.min(t, 0.74); n *= 0.66; special = `leaves`; }
      if (this.mapId === `cloud` && (inZone(0.19, 0.29) || inZone(0.68, 0.77))) { t = Math.min(t, 0.72); n *= 0.62; special = `wind`; }
      let r = !1;
      for (let t of this.pads) {
        if (t.path !== e.path) continue;
        let n = (t.path === `main` ? this.main : this.short).delta(t.s, e.s);
        n >= -t.length / 2 &&
          n <= t.length / 2 &&
          Math.abs(e.lateral - t.lateral) < t.width / 2 &&
          (r = !0);
      }
      return { speedMul: t, gripMul: n, boostPad: r, special };
    }
    respawn(e, t = 6) {
      let n = e.path === `main` ? this.main : this.short,
        r = e.path === `main` ? e.s - t : Math.max(2, e.s - t),
        i = n.pointAt(r, T.clamp(e.lateral * 0.3, -2, 2));
      for (let t of this.ramps)
        e.path === `main` &&
          Math.abs(this.main.delta(t.s, r)) < t.length + 3 &&
          i.copy(this.main.pointAt(t.s - t.length - 4, 4));
      return { pos: i, yaw: n.yawAt(r) };
    }
    gridSlot(e) {
      let t = Math.floor(e / 2),
        n = e % 2,
        r = this.main.length - 7 - t * 7 - n * 3.2;
      return {
        pos: this.main.pointAt(r, n === 0 ? -3.4 : 3.4),
        yaw: this.main.yawAt(r),
        s: r,
      };
    }
    outline(e = 5) {
      let t = [];
      for (let n = 0; n < this.main.length; n += e) {
        let e = this.main.pointAt(n);
        t.push([e.x, e.z]);
      }
      let n = [];
      for (let t = 0; t <= this.short.length; t += e) {
        let e = this.short.pointAt(t);
        n.push([e.x, e.z]);
      }
      return { main: t, short: n };
    }
    updateVisuals(e) {
      this.chevron.offset.y = -e * 1.6;
      for (const a of this.anim || []) a.mesh.position.y = a.y + Math.sin(e * 2.4 + a.ph) * 0.16;
      for (let t of this.padMeshes)
        t.material.color.setScalar(0.85 + Math.sin(e * 8) * 0.15);
    }
    insideShortFootprint(e, t) {
      if (!this.shortBox.containsPoint(e)) return !1;
      let n = this.short.closest(e);
      return n.distance < 4.6 + t && n.s > 0.5 && n.s < this.short.length - 0.5;
    }
    insideMainFootprint(e, t) {
      return this.main.closest(e).distance < 10.4 + t;
    }
    buildRoad() {
      let e = this.main,
        rp = this.roadPal,
        t = $e(
          e,
          [
            { a: -10.4, b: -ROAD_HALF, color: (e, t) => (this.mapId === `candy` ? Qe(e, t) : rp.shoulder) },
            {
              a: -ROAD_HALF,
              b: -(ROAD_HALF - 0.9),
              color: (e) => (Math.floor(e / 2) % 2 ? rp.curbA : rp.curbB),
              y: 0.03,
            },
            {
              a: -(ROAD_HALF - 0.9),
              b: -0.18,
              color: (e, t) => ((e * 7 + t) % 5 == 0 ? rp.road2 : rp.road1),
            },
            {
              a: -0.18,
              b: 0.18,
              color: (e) => (Math.floor(e / 3) % 2 ? rp.dash : rp.road1),
            },
            {
              a: 0.18,
              b: ROAD_HALF - 0.9,
              color: (e, t) => ((e * 5 + t) % 7 == 0 ? rp.road2 : rp.road1),
            },
            {
              a: ROAD_HALF - 0.9,
              b: ROAD_HALF,
              color: (e) => (Math.floor(e / 2) % 2 ? rp.curbB : rp.curbA),
              y: 0.03,
            },
            { a: ROAD_HALF, b: 10.4, color: (e, t) => (this.mapId === `candy` ? Qe(e + 3, t) : rp.shoulder) },
          ],
          2,
          2,
        ),
        n = new F(
          t,
          new P({ vertexColors: !0, flatShading: !0, roughness: 0.85 }),
        );
      ((n.receiveShadow = !0),
        this.group.add(n),
        this.addGroundCollider(e, 13.9));
    }
    buildShortcut() {
      let e = this.short,
        rp = this.roadPal,
        t = e.length,
        r = ze,
        i = (e) => {
          let n = (e * 2) / t;
          return n > this.fluff.from && n < this.fluff.to;
        },
        fluffAlt = rp.fluff.clone().lerp(new E(`#ffffff`), 0.35),
        a = $e(
          e,
          [
            {
              a: -5.3,
              b: -4.6,
              color: (e) => (Math.floor(e / 2) % 2 ? rp.curbA : rp.curbB),
              y: 0.03,
            },
            {
              a: -4.6,
              b: 0,
              color: (e, t) => (i(e) ? (t % 2 ? rp.fluff : fluffAlt) : rp.sh),
            },
            {
              a: 0,
              b: r,
              color: (e, t) => (i(e) ? (t % 2 ? fluffAlt : rp.fluff) : rp.sh),
            },
            {
              a: r,
              b: 5.3,
              color: (e) => (Math.floor(e / 2) % 2 ? rp.curbB : rp.curbA),
              y: 0.03,
            },
          ],
          2,
          2,
          -0.03,
          (e) => this.insideMainFootprint(e, -0.4),
        ),
        o = new F(
          a,
          new P({ vertexColors: !0, flatShading: !0, roughness: 0.9 }),
        );
      ((o.receiveShadow = !0),
        this.group.add(o),
        this.addGroundCollider(e, 8, -0.02));
      let c = new m(0.6, 0),
        l = new N(
          c,
          new P({ color: rp.fluff, flatShading: !0, roughness: 1 }),
          80,
        ),
        u = new ae(),
        d = 0;
      for (
        let r = t * this.fluff.from;
        r < t * this.fluff.to && d < 80;
        r += 1.3
      )
        for (let t of [-1, 1]) {
          let i = e.pointAt(
              r,
              t * (4.199999999999999 + Math.sin(r * 3.1) * 0.3),
            ),
            a = 0.6 + ((r * 13.7) % 1) * 0.6;
          (u.compose(
            i.setY(i.y + 0.15),
            new n().setFromEuler(new s(r, r * 2, 0)),
            new A(a * 1.3, a * 0.7, a),
          ),
            d < 80 && l.setMatrixAt(d++, u));
        }
      ((l.count = d), (l.receiveShadow = !0), this.group.add(l));
    }
    addGroundCollider(e, t, n = 0) {
      let r = [],
        i = [],
        a = [-t, -t * 0.5, 0, t * 0.5, t],
        o = e.samples.length;
      for (let t of e.samples)
        for (let e of a)
          r.push(t.pos.x + t.right.x * e, t.pos.y + n, t.pos.z + t.right.z * e);
      let s = e.closed ? o : o - 1,
        c = a.length;
      for (let e = 0; e < s; e += 1) {
        let t = e * c,
          n = ((e + 1) % o) * c;
        for (let e = 0; e < c - 1; e += 1)
          i.push(t + e, n + e, t + e + 1, t + e + 1, n + e, n + e + 1);
      }
      this.physics.addStaticTrimesh(
        new Float32Array(r),
        new Uint32Array(i),
        J(q.GROUND, q.DEBRIS),
      );
    }
    buildWalls() {
      let e = [],
        t = [],
        r = [],
        i = J(q.WALL, q.KART | q.DEBRIS),
        o = (a, o, s) => {
          let c = a.samples.length,
            l = a.closed ? c : c - 2;
          for (let u of [-1, 1]) {
            let d = 0;
            for (let f = 0; f < l; f += 2) {
              let l = a.samples[f],
                p = a.samples[(f + 2) % c],
                m = l.pos.clone().addScaledVector(l.right, u * o),
                h = p.pos.clone().addScaledVector(p.right, u * o);
              if (((d += 1), s(m) || s(h))) continue;
              let g = h.clone().sub(m),
                _ = g.length();
              g.normalize();
              let v = new A(l.right.x, 0, l.right.z).multiplyScalar(u * 0.5),
                y = m.clone().add(h).multiplyScalar(0.5).add(v);
              y.y += 0.3;
              let b = new n().setFromUnitVectors(new A(0, 0, 1), g);
              // Keep the safety rail outside the drivable shoulder. The old 2m-wide,
              // 4m-tall collider sat too close to the road and felt like an invisible wall.
              this.physics.addStaticBox(y, new A(0.45, 1.25, _ + 0.18), b, 0, i);
              let x = d % 2 ? Ge : Ke;
              (et(e, t, m, h, l.right, p.right, u, x), d % 4 == 0 && r.push(m));
            }
          }
        };
      // Leave a generous shoulder between the road and the safety rails.
      // This prevents normal steering, ramps, and shortcut exits from hitting
      // an unseen collider before the kart is actually off-course.
      (o(this.main, 12.1, (e) => this.insideShortFootprint(e, 1.2)),
        o(this.short, 6.6, (e) => this.insideMainFootprint(e, 1.6)));
      let s = new x();
      (s.setAttribute(`position`, new a(e, 3)),
        s.setAttribute(`color`, new a(t, 3)),
        s.computeVertexNormals());
      let c = new F(
        s,
        new P({ vertexColors: !0, flatShading: !0, roughness: 0.55 }),
      );
      ((c.castShadow = !0), (c.receiveShadow = !0), this.group.add(c));
      let l = new h(0.42, 7, 5, 0, Math.PI * 2, 0, Math.PI / 2),
        u = new N(l, new P({ flatShading: !0, roughness: 0.35 }), r.length),
        d = new ae(),
        f = [`#ff6fa8`, `#7fe0ff`, `#ffd84d`, `#a78bff`, `#6ff0b0`].map(
          (e) => new E(e),
        );
      (r.forEach((e, t) => {
        (d.makeTranslation(e.x, e.y + 1.02, e.z),
          u.setMatrixAt(t, d),
          u.setColorAt(t, f[t % f.length]));
      }),
        (u.castShadow = !0),
        this.group.add(u));
    }
    buildPads() {
      for (let e of this.pads) {
        let t = e.path === `main` ? this.main : this.short,
          n = new x(),
          r = [],
          i = [];
        for (let n = 0; n <= 4; n += 1) {
          let a = e.s - e.length / 2 + (e.length * n) / 4,
            o = t.pointAt(a, e.lateral - e.width / 2),
            s = t.pointAt(a, e.lateral + e.width / 2);
          (r.push(o.x, o.y + 0.06, o.z, s.x, s.y + 0.06, s.z),
            i.push(0, n / 4, 1, n / 4));
        }
        let o = [];
        for (let e = 0; e < 4; e += 1)
          o.push(e * 2, e * 2 + 1, e * 2 + 2, e * 2 + 1, e * 2 + 3, e * 2 + 2);
        (n.setAttribute(`position`, new a(r, 3)),
          n.setAttribute(`uv`, new a(i, 2)),
          n.setIndex(o),
          n.computeVertexNormals());
        let s = new F(
          n,
          new b({
            map: this.chevron,
            toneMapped: !1,
            transparent: !0,
            side: 2,
          }),
        );
        ((s.renderOrder = 2), this.padMeshes.push(s), this.group.add(s));
      }
    }
    buildRamps() {
      for (let e of this.ramps) {
        let t = this.main,
          n = [];
        for (let r = 0; r <= 8; r += 1) {
          let i = (e.length * r) / 8,
            a = e.lip * (r / 8) ** 1.25,
            o = [];
          for (let n of [-e.width / 2, e.width / 2]) {
            let r = t.pointAt(e.s - e.length + i, n);
            o.push(r.clone().setY(r.y + a + 0.02), r.clone().setY(r.y - 0.3));
          }
          n.push(o);
        }
        let r = [],
          i = [],
          o = (e, t, n, a) => {
            r.push(e.x, e.y, e.z, t.x, t.y, t.z, n.x, n.y, n.z);
            for (let e = 0; e < 3; e += 1) i.push(a.r, a.g, a.b);
          },
          s = [new E(`#f2c27b`), new E(`#d99a52`)],
          c = new E(`#c07a3c`);
        for (let e = 0; e < 8; e += 1) {
          let [t, r, i, a] = [n[e][0], n[e][1], n[e][2], n[e][3]],
            [l, u, d, f] = [n[e + 1][0], n[e + 1][1], n[e + 1][2], n[e + 1][3]],
            p = s[e % 2];
          (o(t, l, i, p),
            o(i, l, d, p),
            o(r, l, t, c),
            o(r, u, l, c),
            o(a, i, d, c),
            o(a, d, f, c));
        }
        let l = n[8];
        (o(l[0], l[1], l[2], c), o(l[2], l[1], l[3], c));
        let u = new x();
        (u.setAttribute(`position`, new a(r, 3)),
          u.setAttribute(`color`, new a(i, 3)),
          u.computeVertexNormals());
        let d = new F(
          u,
          new P({ vertexColors: !0, flatShading: !0, roughness: 0.7, side: 2 }),
        );
        ((d.castShadow = !0), (d.receiveShadow = !0), this.group.add(d));
        let f = [],
          p = [];
        n.forEach((e) =>
          f.push(e[0].x, e[0].y, e[0].z, e[2].x, e[2].y, e[2].z),
        );
        for (let e = 0; e < 8; e += 1)
          p.push(e * 2, e * 2 + 2, e * 2 + 1, e * 2 + 1, e * 2 + 2, e * 2 + 3);
        this.physics.addStaticTrimesh(
          new Float32Array(f),
          new Uint32Array(p),
          J(q.GROUND, q.DEBRIS),
        );
        let m = new x(),
          h = [],
          g = [];
        for (let e = 0; e <= 8; e += 1) {
          let t = n[e][0].clone().lerp(n[e][2], 0.3),
            r = n[e][0].clone().lerp(n[e][2], 0.7);
          (h.push(t.x, t.y + 0.03, t.z, r.x, r.y + 0.03, r.z),
            g.push(0, e / 8, 1, e / 8));
        }
        let _ = [];
        for (let e = 0; e < 8; e += 1)
          _.push(e * 2, e * 2 + 1, e * 2 + 2, e * 2 + 1, e * 2 + 3, e * 2 + 2);
        (m.setAttribute(`position`, new a(h, 3)),
          m.setAttribute(`uv`, new a(g, 2)),
          m.setIndex(_));
        let v = new F(
          m,
          new b({
            map: this.chevron,
            toneMapped: !1,
            transparent: !0,
            side: 2,
          }),
        );
        (this.padMeshes.push(v), this.group.add(v));
      }
    }
    buildStartLine() {
      let e = [],
        t = [],
        n = new E(`#ffffff`),
        r = new E(`#ff4f86`);
      for (let i = 0; i < 2; i += 1)
        for (let a = 0; a < 16; a += 1) {
          let o = -8 + (16 * a) / 16,
            s = -8 + (16 * (a + 1)) / 16,
            c = -1 + i,
            l = c + 1,
            u = this.main.pointAt(c, o),
            d = this.main.pointAt(c, s),
            f = this.main.pointAt(l, o),
            p = this.main.pointAt(l, s),
            m = (i + a) % 2 ? n : r;
          for (let n of [u, d, f, d, p, f])
            (e.push(n.x, n.y + 0.05, n.z), t.push(m.r, m.g, m.b));
        }
      let i = new x();
      (i.setAttribute(`position`, new a(e, 3)),
        i.setAttribute(`color`, new a(t, 3)),
        i.computeVertexNormals());
      let o = new F(i, new P({ vertexColors: !0, roughness: 0.6, side: 2 }));
      ((o.receiveShadow = !0), this.group.add(o));
    }
  };
function Qe(e, t) {
  let n = Math.sin(e * 12.9898 + t * 78.233) * 43758.5453,
    r = n - Math.floor(n);
  return r > 0.8 ? Je[Math.floor(r * 50) % Je.length] : qe;
}
function $e(e, t, n, r, i = 0, o) {
  let s = [],
    c = [],
    l = e.samples.length,
    u = e.closed ? l : l - 1,
    d = new A();
  for (let a = 0; a < u; a += n) {
    let u = e.samples[a],
      f = e.samples[Math.min(e.closed ? (a + n) % l : a + n, l - 1)];
    (o && o(u.pos) && o(f.pos)) ||
      t.forEach((e, t) => {
        for (let o = 0; o < r; o += 1) {
          let l = e.a + ((e.b - e.a) * o) / r,
            p = e.a + ((e.b - e.a) * (o + 1)) / r,
            m = i + (e.y ?? 0),
            h = d.copy(u.pos).addScaledVector(u.right, l).clone(),
            g = u.pos.clone().addScaledVector(u.right, p),
            _ = f.pos.clone().addScaledVector(f.right, l),
            v = f.pos.clone().addScaledVector(f.right, p),
            y = e.color(a / n, t * 10 + o);
          for (let e of [h, g, _, g, v, _])
            (s.push(e.x, e.y + m, e.z), c.push(y.r, y.g, y.b));
        }
      });
  }
  let f = new x();
  return (
    f.setAttribute(`position`, new a(s, 3)),
    f.setAttribute(`color`, new a(c, 3)),
    f.computeVertexNormals(),
    f
  );
}
function et(e, t, n, r, i, a, o, s) {
  let c = 0.34,
    l = 0.25,
    u = 1.25,
    d = n.clone(),
    f = r.clone(),
    p = n.clone().addScaledVector(i, o * c),
    m = r.clone().addScaledVector(a, o * c),
    h = (e, t) => e.clone().setY(e.y + t),
    g = (n, r, i, a, o) => {
      for (let s of [n, r, i, i, r, a])
        (e.push(s.x, s.y, s.z), t.push(o.r, o.g, o.b));
    },
    _ = s.clone().multiplyScalar(0.8);
  (g(h(d, l), h(f, l), h(d, u), h(f, u), s),
    g(h(d, u), h(f, u), h(d, l), h(f, l), s),
    g(h(d, u), h(f, u), h(p, u), h(m, u), s),
    g(h(p, u), h(m, u), h(d, u), h(f, u), s),
    g(h(p, 0), h(m, 0), h(p, u), h(m, u), _),
    g(h(p, u), h(m, u), h(p, 0), h(m, 0), _),
    g(h(d, -0.3), h(f, -0.3), h(d, l), h(f, l), new E(`#f7e3ef`)),
    g(h(d, l), h(f, l), h(d, -0.3), h(f, -0.3), new E(`#f7e3ef`)));
}
function tt() {
  let e = document.createElement(`canvas`);
  ((e.width = 64), (e.height = 128));
  let t = e.getContext(`2d`);
  ((t.fillStyle = `#ff9a2e`), t.fillRect(0, 0, 64, 128));
  let n = t.createLinearGradient(0, 0, 64, 0);
  (n.addColorStop(0, `#ff6a3d`),
    n.addColorStop(0.5, `#ffd84d`),
    n.addColorStop(1, `#ff6a3d`),
    (t.fillStyle = n),
    t.fillRect(0, 0, 64, 128),
    (t.fillStyle = `#fff8e0`));
  for (let e = 0; e < 2; e += 1) {
    let n = e * 64;
    (t.beginPath(),
      t.moveTo(6, n + 44),
      t.lineTo(32, n + 16),
      t.lineTo(58, n + 44),
      t.lineTo(58, n + 58),
      t.lineTo(32, n + 30),
      t.lineTo(6, n + 58),
      t.closePath(),
      t.fill());
  }
  let r = new ie(e);
  return ((r.wrapS = r.wrapT = ne), r.repeat.set(1, 2), (r.colorSpace = o), r);
}
var nt = class {
    id;
    character;
    isPlayer;
    kart;
    view;
    tracker = new Ve();
    driver;
    events = [];
    progress;
    place = 1;
    item = null;
    roulette = 0;
    rouletteItem = null;
    shieldTime = 0;
    abilityCooldown = 0;
    abilityTime = 0;
    abilityFlash = 0;
    confuseTime = 0;
    confuseTick = 0;
    flyTime = 0;
    shrinkTime = 0;
    shrinkScale = 1;
    giantTime = 0;
    shrunk = false;
    pounceTime = 0;
    pounceTarget = null;
    solidHitCooldown = 0;
    wings = null;
    wingPhase = 0;
    respawnTime = 0;
    aiItemDelay = 0;
    aiUseShortcut = !1;
    shortRoute = !1;
    aiStuck = 0;
    incomingBee = 0;
    finishPlace = 0;
    goo = 0;
    wrongWay = 0;
    hitFlash = 0;
    input = { throttle: 0, brake: 0, steer: 0, drift: !1 };
    trails;
    wheelSpin = 0;
    lean = 0;
    pitch = 0;
    squash = 0;
    squashVel = 0;
    lastRear = [null, null];
    goo3d;
    rp = new A();
    constructor(e, t, n, r, i, a, o, loadout = {}) {
      ((this.id = e), (this.character = t), (this.isPlayer = n));
      let s = L(t.stats);
      ((this.kart = new ke(r, s, a.pos, a.yaw, (e) =>
        i.surface(i.locate(e, this.tracker)),
      )),
        (this.view = B(t, loadout)),
        (this.progress = me(a.s, i.length)),
        n ||
          (this.driver = new be({
            skill: o,
            lane: ((e * 0.37) % 1) * 1.2 - 0.6,
            bravery: 0.4 + o * 0.6,
            wobble: (1 - o) * 0.5,
          })),
        (this.trails = [
          new we(22, 0.35, t.ui, 0.9),
          new we(22, 0.35, t.ui, 0.9),
        ]),
        (this.goo3d = new F(
          new m(1.1, 1),
          new P({
            color: `#7ef0c0`,
            transparent: !0,
            opacity: 0.85,
            roughness: 0.2,
            flatShading: !0,
          }),
        )),
        this.goo3d.scale.set(1.3, 0.45, 1.5),
        (this.goo3d.position.y = 0.4),
        (this.goo3d.visible = !1),
        this.view.root.add(this.goo3d),
        abilityFor(t).id === `pigFly` && this.buildWings(),
        this.view.root.traverse((e) => {
          e.isMesh && e !== this.view.shield && (e.castShadow = !0);
        }));
    }
    buildWings() {
      this.wings = new p();
      const featherMat = (c) => new P({ color: c, emissive: `#ffd9ec`, emissiveIntensity: 0.22, roughness: 0.55, flatShading: !0 });
      for (const side of [-1, 1]) {
        const wing = new p();
        wing.userData.side = side;
        wing.position.set(side * 0.34, 1.15, -0.62);
        const root = new F(new m(0.5, 1), featherMat(`#ffffff`));
        root.scale.set(0.42, 0.42, 0.12);
        wing.add(root);
        const feathers = [[1.15, 0.9, `#ffffff`], [1.0, 0.55, `#ffffff`], [0.88, 0.22, `#fff3f8`], [0.74, -0.1, `#ffe1ee`], [0.6, -0.42, `#ffcfe3`]];
        for (const [len, ang, color] of feathers) {
          const arm = new p();
          arm.rotation.z = side * ang;
          const f = new F(new m(0.5, 1), featherMat(color));
          f.scale.set(len, 0.34, 0.07);
          f.position.set(side * (len / 2 + 0.12), 0, 0);
          arm.add(f);
          wing.add(arm);
        }
        this.wings.add(wing);
      }
      this.wings.visible = false;
      this.view.root.add(this.wings);
    }
    abilityVisuals(dt) {
      if (!this.wings && this.flyTime > 0) this.buildWings();
      const goal = this.giantTime > 0 ? 1.55 : this.shrinkTime > 0 ? 0.5 : 1;
      this.shrinkScale += (goal - this.shrinkScale) * Math.min(1, dt * 10);
      this.view.root.scale.setScalar(this.shrinkScale);
      if (this.wings) {
        const on = this.flyTime > 0;
        this.wings.visible = on;
        if (on) {
          this.wingPhase += dt * 16;
          for (const w of this.wings.children) w.rotation.z = w.userData.side * (0.35 + Math.sin(this.wingPhase) * 0.45);
        }
      }
    }
    findPounceTarget(racers) {
      let best = null, bestGap = 1e9;
      const mine = this.progress?.u || 0;
      for (const o of racers) {
        if (o === this || o.finished || o.respawnTime > 0) continue;
        const gap = (o.progress?.u || 0) - mine;
        if (gap > 0 && gap < bestGap && this.position.distanceTo(o.position) < 55) { best = o; bestGap = gap; }
      }
      return best;
    }
    useAbility(racers, game) {
      if (this.abilityCooldown > 0 || this.finished) return false;
      const a = abilityFor(this.character);
      const fx = game?.fx;
      const k = this.kart;
      this.abilityCooldown = a.cooldown;
      this.abilityTime = a.duration;
      this.abilityFlash = 0.55;
      switch (a.id) {
        case `rabbitSprint`:
          k.boost(a.duration, 1.42);
          fx?.ring(this.position, a.color, 16, 5, 0.3);
          break;
        case `dogBark`:
          fx?.ring(this.position, `#ffe066`, 46, 9, 0.5);
          for (const other of racers) {
            if (other === this || other.finished || other.shielded) continue;
            if (Number.isInteger(this.team) && other.team === this.team) continue; // 같은 팀(줄로 연결된 팀원)은 혼란에 빠지지 않는다
            if (this.position.distanceTo(other.position) > 80) continue;
            other.confuseTime = a.duration;
            other.hitFlash = 0.35;
            fx?.ring(other.position, `#ffe066`, 12, 4, 0.35);
          }
          game?.sfxAt?.(`bump`, this.position, 1);
          break;
        case `catPounce`: {
          const target = this.findPounceTarget(racers);
          this.pounceTarget = target;
          this.pounceTime = target ? a.duration : 0;
          k.impulse(new A(0, target ? 7.5 : 6, 0));
          k.hopTime = 0.12;
          k.boost(target ? 1.15 : 0.8, target ? 1.6 : 1.2);
          if (!target) this.abilityCooldown = a.cooldown * 0.4;
          fx?.ring(this.position, a.color, 14, 5, 0.3);
          break;
        }
        case `frogLeap`:
          k.impulse(new A(0, 19, 0));
          k.hopTime = 0.15;
          k.boost(1.2, 1.12);
          this.bounce?.(1);
          fx?.ring(this.position, a.color, 16, 6, 0.35);
          break;
        case `tinyHamster`:
          this.shrinkTime = a.duration;
          k.boost(a.duration, 1.1);
          fx?.ring(this.position, a.color, 14, 4, 0.3);
          break;
        case `pigFly`:
          this.flyTime = a.duration;
          k.impulse(new A(0, 9, 0));
          k.hopTime = 0.3;
          k.boost(a.duration, 1.12);
          fx?.ring(this.position, a.color, 18, 6, 0.4);
          break;
      }
      return true;
    }
    get position() {
      return this.kart.position;
    }
    get finished() {
      return this.progress.finished;
    }
    get shielded() {
      return this.shieldTime > 0;
    }
    animate(e, t, n, r, i) {
      this.abilityVisuals(t);
      let a = this.kart,
        o = this.view,
        c = a.renderPosition(e, this.rp);
      o.root.position.set(c.x, c.y - a.spec.rideHeight, c.z);
      let l = a.renderYaw(e);
      o.root.rotation.set(0, l, 0);
      let u = a.groundNormal,
        d = new A(Math.sin(l), 0, Math.cos(l)),
        f = new A(-d.z, 0, d.x),
        p = a.grounded
          ? -Math.asin(T.clamp(u.x * d.x + u.z * d.z, -0.6, 0.6))
          : T.clamp(-a.velocity.y * 0.025, -0.35, 0.3);
      this.pitch = T.damp(this.pitch, p, 10, t);
      let m = a.drifting
          ? a.driftDir * 0.6 + this.input.steer * 0.4
          : this.input.steer,
        h =
          (a.drifting ? a.driftDir * 0.16 : m * 0.09) *
          T.clamp(Math.abs(a.speed) / 20, 0, 1);
      ((this.lean = T.damp(this.lean, h, 8, t)),
        (this.squashVel += (-this.squash * 220 - this.squashVel * 14) * t),
        (this.squash += this.squashVel * t),
        o.body.rotation.set(
          this.pitch,
          a.drifting ? -a.driftDir * 0.32 : 0,
          this.lean,
        ),
        (o.body.rotation.y += a.spinAngle),
        o.body.scale.set(
          1 + this.squash * 0.5,
          1 - this.squash,
          1 + this.squash * 0.5,
        ),
        (this.wheelSpin += (a.speed * t) / 0.36));
      for (let e of o.wheels) e.rotation.x = this.wheelSpin;
      for (let e of o.frontPivots) e.rotation.y = -m * 0.42;
      if (
        (o.head.rotation.set(
          Math.sin(n * 9) * 0.03 * Math.min(1, Math.abs(a.speed) / 10),
          -m * 0.35,
          this.lean * 1.5,
        ),
        (o.driver.position.y =
          Math.abs(Math.sin(n * 14)) *
          0.02 *
          Math.min(1, Math.abs(a.speed) / 12)),
        o.tail &&
          (o.tail.rotation.x =
            -0.3 +
            Math.sin(n * 6) * 0.1 -
            Math.min(0.6, Math.abs(a.speed) / 40)),
        (o.shield.visible = this.shieldTime > 0),
        o.shield.visible)
      ) {
        let e = o.shield.material;
        e.uniforms.uTime.value = n;
        let t = this.shieldTime < 1.5 ? (Math.sin(n * 30) > 0 ? 1 : 0.3) : 1;
        o.shield.scale.setScalar(t);
      }
      if (((this.goo3d.visible = this.goo > 0), this.goo > 0)) {
        let e = 1 + Math.sin(n * 12) * 0.06;
        this.goo3d.scale.set(1.3 * e, 0.45 / e, 1.5);
      }
      (o.shadow.position.set(
        c.x,
        c.y -
          a.spec.rideHeight +
          0.06 -
          (a.grounded ? 0 : Math.min(6, a.airTime * 6)),
        c.z,
      ),
        (o.shadow.visible = !0));
      let g = a.grounded ? 1 : Math.max(0.3, 1 - a.airTime);
      if (
        ((o.shadow.material.opacity = 0.32 * g), (o.shadow.rotation.z = -l), !i)
      ) {
        for (let e of this.trails) e.update(c, f, !1);
        return;
      }
      let _ = (e) =>
        e
          .clone()
          .applyEuler(new s(0, l, 0))
          .add(o.root.position);
      (a.drifting && a.grounded
        ? o.sparkPoints.forEach((e, t) => {
            let n = _(e);
            a.driftTier > 0
              ? r.sparks(
                  n,
                  f.clone().multiplyScalar(-a.driftDir),
                  a.driftTier,
                  0.8,
                )
              : Math.random() < 0.35 && r.dust(n, `#fff0f6`, 1, 0.6);
            let i = this.lastRear[t];
            (i && r.skids.add(i, n), (this.lastRear[t] = n));
          })
        : (this.lastRear = [null, null]),
        a.grounded &&
          a.surface.speedMul < 0.9 &&
          Math.abs(a.speed) > 6 &&
          Math.random() < 0.6 &&
          r.dust(
            _(o.sparkPoints[Math.random() < 0.5 ? 0 : 1]),
            a.surface.speedMul < 0.52 ? `#ffd1ec` : `#fff3d6`,
            1,
            0.8,
          ));
      let v = a.boostTime > 0;
      if (o.spinner) o.spinner.rotation.y += t * (8 + Math.abs(a.speed) * 0.65);
      if (o.haloMesh) o.haloMesh.position.y = (this.character.id === `frog` ? 0.86 : 0.9) + Math.sin(n * 4.5) * 0.045;
      o.exhausts.forEach((e, t) => {
        let n = _(e);
        (v && r.flame(n, d.clone().multiplyScalar(-1), a.boostPower > 1.15),
          (this.trails[t].color = v
            ? a.boostPower > 1.15
              ? `#ff7b3d`
              : Ee[
                  Math.max(
                    1,
                    Math.min(3, Math.round((a.boostPower - 1) / 0.06)),
                  )
                ]
            : this.character.ui),
          this.trails[t].update(
            _(o.sparkPoints[t]).setY(o.root.position.y + 0.45),
            f,
            v && a.grounded ? !0 : v,
          ));
      });
    }
    bounce(e) {
      this.squashVel += e * 6;
    }
  },
  rt = (e) => (e.index ? e.toNonIndexed() : e);
function it(e) {
  let t = e >>> 0;
  return () => {
    t = (t + 1831565813) >>> 0;
    let e = t;
    return (
      (e = Math.imul(e ^ (e >>> 15), e | 1)),
      (e ^= e + Math.imul(e ^ (e >>> 7), e | 61)),
      ((e ^ (e >>> 14)) >>> 0) / 4294967296
    );
  };
}
function at(e, t) {
  let n = Math.sin(e * 127.1 + t * 311.7) * 43758.5453;
  return n - Math.floor(n);
}
function ot(e, t) {
  let n = Math.floor(e),
    r = Math.floor(t),
    i = e - n,
    a = t - r,
    o = i * i * (3 - 2 * i),
    s = a * a * (3 - 2 * a),
    c = at(n, r),
    l = at(n + 1, r),
    u = at(n, r + 1),
    d = at(n + 1, r + 1);
  return c + (l - c) * o + (u - c) * s + (c - l - u + d) * o * s;
}
function st(e, t) {
  return (
    ot(e, t) * 0.55 + ot(e * 2.1, t * 2.1) * 0.3 + ot(e * 4.3, t * 4.3) * 0.15
  );
}
var ct = [
    { x: -112, z: -108, r: 21 },
    { x: 47, z: -64, r: 10 },
    { x: 60, z: 40, r: 26 },
  ],
  lt = class {
    size;
    cells = new Map();
    constructor(e, t = 12) {
      this.size = t;
      for (let [n, r] of [
        [e.main, $],
        [e.short, Be],
      ])
        for (let e = 0; e < n.samples.length; e += 2) {
          let i = n.samples[e].pos,
            a = `${Math.floor(i.x / t)},${Math.floor(i.z / t)}`,
            o = this.cells.get(a);
          (o || this.cells.set(a, (o = [])),
            o.push({ x: i.x, z: i.z, y: i.y, w: r }));
        }
    }
    query(e, t, n = 3) {
      let r = Math.floor(e / this.size),
        i = Math.floor(t / this.size),
        a = 1 / 0,
        o = 0;
      for (let s = -n; s <= n; s += 1)
        for (let c = -n; c <= n; c += 1) {
          let n = this.cells.get(`${r + s},${i + c}`);
          if (n)
            for (let r of n) {
              let n = Math.hypot(r.x - e, r.z - t) - r.w;
              n < a && ((a = n), (o = r.y));
            }
        }
      return { d: a, y: o };
    }
  };
function ut(t, o, c, u) {
  let d = it(20260926),
    g = new lt(o),
    mapId = o.mapId || `candy`,
    ponds = o.def?.ponds ?? ct,
    snowHills = o.def?.snowHills ?? [],
    treeCenter = o.landmarks?.treeCenter ?? null,
    root = new p();
  root.name = `scenery-root`;
  t.add(root);
  ((t.fog = new l(`#9be4ff`, 175, 620)), (t.background = new E(`#9be4ff`)));
  let v = new F(
    new h(900, 32, 16),
    new se({
      side: 1,
      depthWrite: !1,
      fog: !1,
      uniforms: {
        uSun: { value: new A(0.45, 0.42, -0.78).normalize() },
        uTop: { value: new A(0.28, 0.70, 0.98) },
        uMid: { value: new A(0.62, 0.87, 1.0) },
        uHorizon: { value: new A(1.0, 0.88, 0.94) },
        uGlow: { value: new A(1.0, 0.95, 0.76) },
      },
      vertexShader: `varying vec3 vDir; void main(){ vDir = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
      fragmentShader: `varying vec3 vDir; uniform vec3 uSun; uniform vec3 uTop; uniform vec3 uMid; uniform vec3 uHorizon; uniform vec3 uGlow;
        void main(){
          float h = clamp(vDir.y, -0.2, 1.0);
          vec3 col = mix(uHorizon, uMid, smoothstep(0.0, 0.25, h));
          col = mix(col, uTop, smoothstep(0.25, 0.9, h));
          float s = max(dot(normalize(vDir), uSun), 0.0);
          col += uGlow * (pow(s, 48.0) * 0.7 + pow(s, 5.0) * 0.14);
          gl_FragColor = vec4(col, 1.0);
        }`,
    }),
  );
  const hemisphere = new f(`#ffffff`, `#9fdcb4`, 1.18);
  ((v.renderOrder = -10), root.add(v), root.add(hemisphere));
  let y = new e(`#fff8e6`, 2.65);
  y.castShadow = !0;
  let S = y.shadow.camera;
  ((S.left = S.bottom = -48),
    (S.right = S.top = 48),
    (S.near = 10),
    (S.far = 220),
    (y.shadow.bias = -6e-4),
    (y.shadow.normalBias = 0.04),
    y.shadow.mapSize.set(c, c),
    root.add(y, y.target));
  let ee = new A(0.45, 0.82, -0.55).normalize(),
    C = new e(`#b5f0ff`, 0.95);
  (C.position.set(-0.6, 0.5, 0.8), root.add(C));
  let w = -270,
    D = mapId === `autumn` ? -450 : -280,
    O = 3.4,
    terrainRows = mapId === `autumn` ? 180 : 115,
    terrainCols = 142,
    terrainStride = terrainCols + 1,
    k = new Float32Array((terrainRows + 1) * terrainStride),
    ne = (e, t) => {
      let n =
          st(e * 0.012, t * 0.012) * 16 - 4 + st(e * 0.05 + 7, t * 0.05) * 2.5,
        r = e + 30,
        i = t + 80,
        a = Math.hypot(r * 0.85, i);
      n += T.smoothstep(a, 150, 260) * 26;
      for (let h of snowHills) {
        let dist = Math.hypot(e - h.x, t - h.z);
        if (dist < h.r * 1.35) {
          let f = 1 - T.smoothstep(dist, 0, h.r * 1.35);
          n = Math.max(n, h.h * f * f + 2.5);
        }
      }
      if (treeCenter) {
        let td = Math.hypot(e - treeCenter.x, t - treeCenter.z);
        if (td < 24) n = T.lerp(1.0, n, T.smoothstep(td, 14, 24));
      }
      if (mapId === `cloud`) {
        n = n * 0.55 - 4;
      }
      for (let r of ponds) {
        let i = Math.hypot(e - r.x, t - r.z);
        n = Math.min(
          n,
          T.lerp(-3.2, n, T.smoothstep(i, r.r * 0.55, r.r * 1.45)),
        );
      }
      let o = g.query(e, t);
      if (o.d < 40) {
        let e = T.smoothstep(o.d, 0.5, 14);
        ((n = T.lerp(o.y - 0.45, Math.max(n, o.y - 6), e)),
          o.d > 0.5 && (n = Math.max(n, o.y - 0.45 - o.d * 0.6)));
      }
      return n;
    };
  for (let e = 0; e <= terrainRows; e += 1)
    for (let t = 0; t <= terrainCols; t += 1) k[e * terrainStride + t] = ne(w + t * O, D + e * O);
  let re = [],
    ie = [],
    oe = new E(`#8be39a`),
    ce = new E(`#68cf8b`),
    I = new E(`#ffc2de`),
    le = new E(`#ffe3b0`),
    ue = new E(`#ffffff`),
    de = new E(`#fff0b8`),
    L = new E(),
    fe = (e, t, n, r, i, a, o, s, c) => {
      re.push(e, o, t, n, s, r, i, c, a);
      let l = (e + n + i) / 3,
        u = (t + r + a) / 3,
        d = (o + s + c) / 3,
        f = st(l * 0.03, u * 0.03);
      (L.copy(oe).lerp(ce, T.clamp(f * 1.6 - 0.3, 0, 1)),
        f > 0.72 && L.lerp(I, 0.5),
        f < 0.26 && L.lerp(de, 0.4),
        d < -1.1 && L.copy(le),
        d > 16 && L.lerp(ue, T.clamp((d - 16) / 6, 0, 1)));
      let p = 0.95 + at(l, u) * 0.08;
      L.multiplyScalar(p);
      for (let e = 0; e < 3; e += 1) ie.push(L.r, L.g, L.b);
    };
  for (let e = 0; e < terrainRows; e += 1)
    for (let t = 0; t < terrainCols; t += 1) {
      let n = w + t * O,
        r = D + e * O,
        i = k[e * terrainStride + t],
        a = k[e * terrainStride + t + 1],
        o = k[(e + 1) * terrainStride + t],
        s = k[(e + 1) * terrainStride + t + 1];
      (t + e) % 2 == 0
        ? (fe(n, r, n, r + O, n + O, r, i, o, a),
          fe(n + O, r, n, r + O, n + O, r + O, a, o, s))
        : (fe(n, r, n, r + O, n + O, r + O, i, o, s),
          fe(n, r, n + O, r + O, n + O, r, i, s, a));
    }
  let pe = new x();
  (pe.setAttribute(`position`, new a(re, 3)),
    pe.setAttribute(`color`, new a(ie, 3)),
    pe.computeVertexNormals());
  let me = new F(
    pe,
    new P({ vertexColors: !0, flatShading: !0, roughness: 0.92 }),
  );
  ((me.receiveShadow = !0), root.add(me));
  let ge = new F(new te(420, 1400, 48), new b({ color: `#b6ecff` }));
  ((ge.rotation.x = -Math.PI / 2), ge.position.set(-30, 16, -80), root.add(ge));
  let _e = new P({
      color: `#6ee4ff`,
      emissive: `#44c0eb`,
      emissiveIntensity: 0.22,
      roughness: 0.14,
      metalness: 0.08,
      transparent: !0,
      opacity: 0.88,
      flatShading: !0,
    }),
    ve = [];
  for (let e of ponds) {
    let n = new M(e.r * 1.25, 28, 0, Math.PI * 2),
      r = new F(n, _e);
    ((r.rotation.x = -Math.PI / 2),
      r.position.set(e.x, -1.05, e.z),
      (r.receiveShadow = !0),
      root.add(r),
      ve.push(r));
  }
  let R = (e, t, n, r) => {
      let i = 0,
        a = 0;
      for (; i < e && a < e * 40;) {
        a += 1;
        let e = -250 + d() * 440,
          o = -260 + d() * 350,
          s = g.query(e, o, 4);
        s.d < t ||
          s.d > n ||
          ponds.some((t) => Math.hypot(e - t.x, o - t.z) < t.r * 1.2) ||
          (treeCenter && Math.hypot(e - treeCenter.x, o - treeCenter.z) < 22) ||
          (r(e, o, ne(e, o), i), (i += 1));
      }
      return i;
    },
    z = [
      `#ff72ab`,
      `#ffb64d`,
      `#76daff`,
      `#ba94ff`,
      `#ffe169`,
      `#6ff2b2`,
      `#ff8f7a`,
    ].map((e) => new E(e)),
    B = new ae(),
    V = new n(),
    H = new A(),
    U = new A(),
    candyProps = [];
  if (mapId === `candy`) {
    let be = new N(
        new r(0.16, 0.2, 1, 6),
        new P({ color: `#fff5ea`, flatShading: !0, roughness: 0.5 }),
        90,
      ),
      xe = new N(
        dt(),
        new P({ vertexColors: !0, flatShading: !0, roughness: 0.28 }),
        90,
      );
    be.count = xe.count = R(90, 3, 90, (e, t, n, r) => {
      let i = 3.2 + d() * 3,
        a = 1.3 + d() * 1.1;
      (B.compose(H.set(e, n + i / 2, t), V.identity(), U.set(1, i, 1)),
        be.setMatrixAt(r, B),
        V.setFromEuler(new s(0, d() * Math.PI * 2, (d() - 0.5) * 0.2)),
        B.compose(H.set(e, n + i + a * 0.7, t), V, U.set(a, a, a)),
        xe.setMatrixAt(r, B),
        xe.setColorAt(r, z[r % z.length]));
    });
    for (let e of [be, xe])
      ((e.castShadow = !0), (e.receiveShadow = !0), root.add(e), candyProps.push(e));
    let Se = new N(ft(), new P({ flatShading: !0, roughness: 0.3 }), 220);
    ((Se.count = R(220, 1.2, 120, (e, t, n, r) => {
      let i = 0.8 + d() * 1.6;
      (B.compose(
        H.set(e, n - 0.1, t),
        V.setFromEuler(new s(0, d() * 6, 0)),
        U.set(i, i * (0.8 + d() * 0.4), i),
      ),
        Se.setMatrixAt(r, B),
        Se.setColorAt(r, z[Math.floor(d() * z.length)]));
    })),
      (Se.castShadow = !0),
      (Se.receiveShadow = !0),
      root.add(Se),
      candyProps.push(Se));
    let Ce = new N(
      pt(),
      new P({ vertexColors: !0, flatShading: !0, roughness: 0.35 }),
      28,
    );
    ((Ce.count = R(28, 4, 70, (e, t, n, r) => {
      let i = 1.4 + d() * 1.4;
      (B.compose(
        H.set(e, n - 0.3, t),
        V.setFromEuler(new s(0, d() * 6, 0)),
        U.set(i, i, i),
      ),
        Ce.setMatrixAt(r, B));
    })),
      (Ce.castShadow = !0),
      root.add(Ce),
      candyProps.push(Ce));
    let W = new N(
        new r(1, 1, 1.1, 9),
        new P({ flatShading: !0, roughness: 0.9 }),
        60,
      ),
      we = [`#fff6f2`, `#ffd9ea`, `#ffe9c7`, `#e6dcff`].map((e) => new E(e));
    ((W.count = R(60, 1.5, 60, (e, t, n, r) => {
      let i = 0.7 + d() * 1.2;
      (B.compose(
        H.set(e, n + 0.35 * i, t),
        V.setFromEuler(new s((d() - 0.5) * 0.4, d() * 6, (d() - 0.5) * 0.4)),
        U.set(i, i, i),
      ),
        W.setMatrixAt(r, B),
        W.setColorAt(r, we[r % we.length]));
    })),
      (W.castShadow = !0),
      (W.receiveShadow = !0),
      root.add(W),
      candyProps.push(W));
    let Te = new p(),
      Ee = [`#ff9ec7`, `#b6a1ff`, `#9ee7ff`, `#ffd27a`, `#ffb3a1`];
    for (let e = 0; e < 11; e += 1) {
      let t = (e / 11) * Math.PI * 2 + 0.3,
        n = 290 + (e % 3) * 40,
        r = -30 + Math.cos(t) * n * 1.1,
        i = -80 + Math.sin(t) * n * 0.85,
        a = 28 + (e % 4) * 9,
        o = ht(Ee[e % Ee.length], a);
      (o.position.set(r, 8 + (e % 2) * 6, i), (o.rotation.y = t), Te.add(o));
    }
    root.add(Te);
    candyProps.push(Te);
    let Oe = new p(),
      q = new F(
        new _(14, 2.5, 10, 36),
        new P({ color: `#f0aa64`, flatShading: !0, roughness: 0.65 }),
      ),
      J = new F(
        new _(14, 2.75, 10, 36, Math.PI * 1.02),
        new P({ color: `#ff7eb6`, flatShading: !0, roughness: 0.28 }),
      );
    ((J.position.z = 0.25), (J.rotation.z = -0.01), Oe.add(q, J));
    let ke = new j(0.22, 0.22, 0.9),
      Ae = new N(ke, new P({ flatShading: !0, roughness: 0.38 }), 90);
    for (let e = 0; e < 90; e += 1) {
      let t = d() * Math.PI,
        n = (d() - 0.5) * 2.4,
        r = 14 + Math.cos(n) * 2.8;
      (B.compose(
        H.set(Math.cos(t) * r, Math.sin(t) * r, 0.25 + Math.sin(n) * 2.8),
        V.setFromEuler(new s(d() * 3, d() * 3, d() * 3)),
        U.set(1, 1, 1),
      ),
        Ae.setMatrixAt(e, B),
        Ae.setColorAt(e, z[e % z.length]));
    }
    (Oe.add(Ae),
      Oe.traverse((e) => {
        e.castShadow = !0;
      }),
      Oe.position.copy(o.landmarks.arch).setY(o.landmarks.arch.y - 1.5),
      (Oe.rotation.y = o.landmarks.archYaw),
      root.add(Oe),
      candyProps.push(Oe));
  }
  let G = new p(),
    De = new P({
      color: `#ffffff`,
      emissive: `#fff4fa`,
      emissiveIntensity: 0.22,
      flatShading: !0,
      roughness: 1,
      fog: !0,
    }),
    K = new m(1, 1);
  for (let e = 0; e < 18; e += 1) {
    let e = new p(),
      t = 4 + Math.floor(d() * 4);
    for (let n = 0; n < t; n += 1) {
      let r = new F(K, De),
        i = 5 + d() * 7;
      (r.scale.set(i * 1.3, i * 0.8, i),
        r.position.set((n - t / 2) * 7 + d() * 3, d() * 3, d() * 5),
        e.add(r));
    }
    (e.position.set(-300 + d() * 560, 72 + d() * 50, -330 + d() * 420),
      (e.userData.speed = 1 + d() * 2),
      G.add(e));
  }
  root.add(G);
  let je = new p(),
    Y = o.main.at(0),
    Me = mt(0.7, 9.5, 14);
  for (let e of [-1, 1]) {
    let t = new F(
      Me,
      new P({ vertexColors: !0, flatShading: !0, roughness: 0.4 }),
    );
    (t.position.copy(Y.pos).addScaledVector(Y.right, e * ($ + 1.1)),
      (t.position.y += 4.75),
      (t.castShadow = !0),
      je.add(t));
    let n = new F(
      new m(1.1, 1),
      new P({ color: `#ffe066`, flatShading: !0, roughness: 0.3 }),
    );
    (n.position.copy(t.position).setY(t.position.y + 5.3), je.add(n));
  }
  let Ne = _t(),
    Pe = new F(new j(($ + 1.1) * 2, 2.6, 0.6), [
      new P({ color: `#ff6b9d` }),
      new P({ color: `#ff6b9d` }),
      new P({ color: `#ff6b9d` }),
      new P({ color: `#ff6b9d` }),
      new P({ map: Ne, roughness: 0.55 }),
      new P({ map: Ne, roughness: 0.55 }),
    ]);
  (Pe.position.copy(Y.pos).setY(Y.pos.y + 8.3),
    (Pe.rotation.y = Math.atan2(Y.tan.x, Y.tan.z)),
    (Pe.castShadow = !0),
    je.add(Pe));
  let Fe = [];
  for (let e = 0; e < 3; e += 1) {
    let t = new F(new M(0.55, 16), new b({ color: `#3a2440`, toneMapped: !1 }));
    (t.position
      .copy(Pe.position)
      .addScaledVector(Y.right, (e - 1) * 1.6)
      .addScaledVector(Y.tan, -0.32),
      (t.position.y -= 2.1),
      (t.rotation.y = Pe.rotation.y + Math.PI));
    let n = new F(new M(0.75, 16), new P({ color: `#2b1a2e` }));
    (n.position.copy(t.position).addScaledVector(Y.tan, 0.02),
      (n.rotation.y = t.rotation.y),
      je.add(n, t),
      Fe.push(t));
  }
  root.add(je);
  let X = { mesh: new N(gt(), ye, 60), base: [], phase: [] },
    Ie = new P({ color: `#ffb6d5`, flatShading: !0, roughness: 0.65 }),
    Z = 0;
  for (let [e, r] of [
    [-40, 1],
    [-70, -1],
    [20, 1],
  ]) {
    let i = o.main.at(e),
      a = Math.atan2(i.tan.x, i.tan.z);
    for (let e = 0; e < 3; e += 1) {
      let o = new F(new j(22, 1, 2.2), Ie);
      (o.position.copy(i.pos).addScaledVector(i.right, r * ($ + 4 + e * 2.2)),
        (o.position.y += 0.5 + e * 1),
        (o.scale.y = 1 + e),
        (o.position.y = i.pos.y + (1 + e) * 0.5),
        (o.rotation.y = a),
        (o.castShadow = o.receiveShadow = !0),
        root.add(o));
      for (let t = 0; t < 7 && Z < 60; t += 1) {
        let o = i.pos
          .clone()
          .addScaledVector(i.right, r * ($ + 4 + e * 2.2))
          .addScaledVector(i.tan, (t - 3) * 3 + (d() - 0.5));
        o.y = i.pos.y + (1 + e) + 0.05;
        let c = new ae().compose(
          o,
          new n().setFromEuler(
            new s(0, a + (r > 0 ? -Math.PI / 2 : Math.PI / 2), 0),
          ),
          new A(1, 1, 1),
        );
        (X.base.push(c),
          X.phase.push(d() * 10),
          X.mesh.setMatrixAt(Z, c),
          X.mesh.setColorAt(Z, z[Z % z.length]),
          (Z += 1));
      }
    }
  }
  ((X.mesh.count = Z), (X.mesh.castShadow = !0), root.add(X.mesh));
  let Le = new p(),
    Re = o.short.at(3),
    Q = new F(new r(0.15, 0.15, 3.6, 6), new P({ color: `#fff5ea` }));
  Q.position.y = 1.8;
  let ze = new F(new j(2.8, 1.3, 0.2), [
    new P({ color: `#ffd84d` }),
    new P({ color: `#ffd84d` }),
    new P({ color: `#ffd84d` }),
    new P({ color: `#ffd84d` }),
    new P({ map: vt() }),
    new P({ color: `#ffd84d` }),
  ]);
  ((ze.position.y = 3.4), Le.add(Q, ze));
  let Be = o.main.closest(Re.pos);
  if (
    (Le.position.copy(
      o.main.pointAt(Be.s - 18, Math.sign(Be.lateral || 1) * ($ + 1.3)),
    ),
    (Le.rotation.y = o.main.yawAt(Be.s - 18) + Math.PI),
    Le.traverse((e) => (e.castShadow = !0)),
    root.add(Le),
    u && mapId === `candy`)
  )
    for (let [e, n, r] of [
      [118, 1, 2.5],
      [-94, -1, 2.15],
    ]) {
      let i = o.main.at(e),
        a = u.clone(!0);
      (a.scale.setScalar(r),
        a.position.copy(i.pos).addScaledVector(i.right, n * ($ + 7.5)),
        (a.position.y = i.pos.y),
        (a.rotation.y = o.main.yawAt(e) + (n > 0 ? Math.PI / 2 : -Math.PI / 2)),
        a.traverse((e) => {
          ((e.castShadow = !0), (e.receiveShadow = !0));
        }),
        root.add(a), candyProps.push(a));
    }
  const themeScenery = createVillageThemes(t, root, o, me, ne, g, v, y, C, hemisphere, candyProps, G, ve, ge);
  themeScenery.setTheme(mapId);
  const animatedMatrix = new ae();
  return {
    setTheme: (id) => themeScenery.setTheme(id),
    sun: y,
    startLights: Fe,
    setShadowMap: (e) => {
      (y.shadow.mapSize.set(e, e),
        y.shadow.map?.dispose(),
        (y.shadow.map = null));
    },
    update(e, t, n) {
      (y.position.copy(n).addScaledVector(ee, 110), y.target.position.copy(n));
      themeScenery.update(e, t, n);
      for (let t of ve)
        t.position.y = -1.05 + Math.sin(e * 0.8 + t.position.x) * 0.06;
      for (let e of G.children)
        ((e.position.x += e.userData.speed * t),
          e.position.x > 280 && (e.position.x = -320));
      let r = animatedMatrix;
      for (let t = 0; t < X.base.length; t += 1) {
        let n = Math.max(0, Math.sin(e * 7 + X.phase[t])) * 0.35;
        (r.copy(X.base[t]), (r.elements[13] += n), X.mesh.setMatrixAt(t, r));
      }
      X.mesh.instanceMatrix.needsUpdate = !0;
    },
    dispose() {
      t.remove(root);
    },
  };
}
function createVillageThemes(scene, sceneryRoot, track, terrain, heightAt, proximity, sky, sun, fill, hemi, candy, clouds, water, horizon) {
  const themes = {
    candy: {
      fog: '#9be4ff', sky: [[0.28,0.70,0.98],[0.62,0.87,1.0],[1.0,0.88,0.94]], glow: [1.0,0.95,0.76],
      sun: '#fff8e6', fill: '#b5f0ff', hemi: '#ffffff', ground: '#9fdcb4', strength: 2.65, fillStrength: 0.95, hemiStrength: 1.18,
      cloud: '#ffffff', terrain: ['#8be39a','#68cf8b'], horizon: '#b6ecff', water: '#6ee4ff',
    },
    christmas: {
      fog: '#cbe8fc', sky: [[0.24,0.56,0.88],[0.62,0.84,0.98],[0.93,0.97,1.0]], glow: [1.0,0.93,0.72],
      sun: '#fff4dc', fill: '#b8e4ff', hemi: '#f6fbff', ground: '#9cc3df', strength: 2.7, fillStrength: 0.95, hemiStrength: 1.22,
      cloud: '#ffffff', terrain: ['#f7fcff','#cde8f7'], horizon: '#e6f5ff', water: '#9fe7fc',
    },
    autumn: {
      fog: '#ffd9a6', sky: [[0.28,0.62,0.88],[0.88,0.78,0.56],[1.0,0.86,0.62]], glow: [1.0,0.88,0.58],
      sun: '#ffe5b0', fill: '#bce4ff', hemi: '#fff2d6', ground: '#b88e56', strength: 2.55, fillStrength: 0.80, hemiStrength: 1.18,
      cloud: '#fff8e8', terrain: ['#dcc464','#b89c46'], horizon: '#f3d19a', water: '#6cdbc4',
    },
    cloud: {
      fog: '#dcf1ff', sky: [[0.22,0.66,0.99],[0.55,0.85,1.0],[0.93,0.98,1.0]], glow: [1.0,0.99,0.90],
      sun: '#fffbe8', fill: '#c8ecff', hemi: '#ffffff', ground: '#b4d9f2', strength: 2.65, fillStrength: 0.95, hemiStrength: 1.26,
      cloud: '#ffffff', terrain: ['#f4fbff','#cbe7f8'], horizon: '#ebf7ff', water: '#ecfaff',
    },
  };
  const groups = new Map(), palettes = new Map(), rng = it(20261213);
  const terrainColor = terrain.geometry.getAttribute('color');
  const originalTerrain = new Float32Array(terrainColor.array);
  const tempColor = new E(), tempMix = new E();
  const sharedGeo = {
    box: new j(1, 1, 1), roundhouse: new r(0.5, 0.5, 1, 12), ball: new h(1, 10, 7), foliage: new m(1, 1),
    cone: new r(0, 1, 1, 9), roof: new r(0, 1, 1, 4), trunk: new r(0.8, 1, 1, 7),
    leaf: new m(1, 0), arch: new _(1, 0.08, 7, 44, Math.PI),
  };
  const normal = new P({ color: '#ffffff', flatShading: true, roughness: 0.85 });
  const glow = new P({ color: '#ffffff', emissive: '#ffea9e', emissiveIntensity: 0.72, roughness: 0.35 });
  const matrix = new ae(), position = new A(), rotation = new n(), scale = new A(), euler = new s();
  const particles = new N(new h(0.13, 4, 3), new b({ color: '#ffffff', transparent: true, opacity: 0.85, depthWrite: false }), 110);
  particles.frustumCulled = false;
  particles.visible = false;
  particles.name = 'theme-weather';
  sceneryRoot.add(particles);
  const particleSeeds = Array.from({ length: 110 }, () => [rng() * 110 - 55, rng() * 35, rng() * 110 - 55, rng() * Math.PI * 2]);
  let current = '';

  function build(id) {
    const root = new p(), batches = new Map(), rand = it(id === 'christmas' ? 1248 : id === 'autumn' ? 7431 : 4265);
    root.name = 'village-' + id;
    const tc = track.landmarks.treeCenter;
    const ponds = track.def?.ponds ?? [];
    function part(kind, x, y, z, sx, sy, sz, color, yaw = 0, tilt = 0, lit = false) {
      const key = kind + (lit ? '-lit' : '');
      let batch = batches.get(key);
      if (!batch) batches.set(key, batch = { kind, lit, entries: [] });
      batch.entries.push([x, y, z, sx, sy, sz, color, yaw, tilt]);
    }
    function puff(x, y, z, size, color = '#ffffff') {
      for (let i = 0; i < 5; i++) part('ball', x + (i - 2) * size * 0.68, y + Math.sin(i * 1.7) * size * 0.18, z + (i % 2) * size * 0.3, size, size * (0.55 + (i % 2) * 0.15), size * 0.85, color);
    }
    function tree(x, z, size) {
      // Anchor the trunk to the highest nearby terrain sample. On slopes this
      // prevents the base from clipping into the uphill side or appearing to float
      // because the tree footprint is wider than a single terrain sample.
      const y = Math.max(
        heightAt(x, z),
        heightAt(x - 0.75, z), heightAt(x + 0.75, z),
        heightAt(x, z - 0.75), heightAt(x, z + 0.75),
      );
      if (id === 'christmas') {
        part('trunk', x, y + size * 0.22, z, size * 0.16, size * 0.44, size * 0.16, '#7a5240');
        for (let k = 0; k < 3; k++) {
          const width = size * (0.48 - k * 0.11), cy = y + size * (0.42 + k * 0.22);
          part('cone', x, cy, z, width, size * 0.68, width, k % 2 ? '#298063' : '#1f6b52');
          part('cone', x, cy + size * 0.13, z, width * 0.85, size * 0.42, width * 0.85, '#f6fcff');
        }
        if (size > 9) {
          part('foliage', x, y + size * 1.1, z, 0.72, 1.0, 0.72, '#ffe066', 0, 0, true);
          for (let k = 0; k < 6; k++) {
            const angle = k * 2.4, cy = y + size * (0.4 + k * 0.06), rad = size * (0.37 - k * 0.026);
            part('ball', x + Math.cos(angle) * rad, cy, z + Math.sin(angle) * rad, 0.32, 0.32, 0.32, k % 2 ? '#ffd859' : '#ff4f73', 0, 0, true);
          }
        }
      } else {
        part('trunk', x, y + size * 0.32, z, size * 0.12, size * 0.64, size * 0.12, '#7d4f34');
        const colors = ['#f28229', '#ffc73b', '#e05324', '#ffd65c', '#e6942e'];
        for (let k = 0; k < 3; k++) part('foliage', x + Math.cos(k * 2.4) * size * 0.2, y + size * (0.68 + (k % 2) * 0.16), z + Math.sin(k * 2.4) * size * 0.2, size * 0.42, size * 0.45, size * 0.41, colors[Math.floor(rand() * colors.length)], k);
      }
    }
    function present(x, y, z, size, color) {
      part('box', x, y + size * 0.5, z, size, size, size, color);
      part('box', x, y + size * 0.51, z, size * 1.04, size * 1.04, size * 0.17, '#ffe89e');
      part('box', x, y + size * 0.51, z, size * 0.17, size * 1.05, size * 1.04, '#ffe89e');
      for (const side of [-1, 1]) part('ball', x + side * size * 0.18, y + size * 1.09, z, size * 0.24, size * 0.13, size * 0.13, '#ffe89e');
    }
    function pumpkin(x, y, z, size) {
      part('ball', x, y + size * 0.46, z, size * 0.62, size * 0.48, size * 0.59, '#f58c28');
      for (const side of [-1, 1]) part('ball', x + side * size * 0.29, y + size * 0.45, z, size * 0.30, size * 0.43, size * 0.51, '#e87822');
      part('trunk', x, y + size * 1.02, z, size * 0.11, size * 0.30, size * 0.11, '#5d733e', 0.3, 0.2);
    }
    function snowman(x, z, sc = 1) {
      const base = heightAt(x, z);
      for (let k = 0; k < 3; k++) part('ball', x, base + [1.2, 2.85, 4.1][k] * sc, z, [1.55, 1.18, 0.82][k] * sc, [1.4, 1.05, 0.78][k] * sc, [1.55, 1.18, 0.82][k] * sc, '#ffffff');
      part('trunk', x, base + 4.95 * sc, z, 0.86 * sc, 0.9 * sc, 0.86 * sc, '#33445c');
      part('trunk', x, base + 4.5 * sc, z, 1.2 * sc, 0.15 * sc, 1.2 * sc, '#33445c');
      part('box', x, base + 3.6 * sc, z, 2.4 * sc, 0.32 * sc, 2.3 * sc, '#e84868');
      part('cone', x, base + 4.15 * sc, z + 0.88 * sc, 0.22 * sc, 0.8 * sc, 0.22 * sc, '#ff9a3d', 0, Math.PI / 2);
    }
    function house(x, z, size, index, floating = false) {
      // Houses are scenery, not airborne obstacles. Always anchor their base
      // to the sampled terrain, including the cloud village.
      const y = heightAt(x, z), cloud = id === 'cloud';
      const wall = cloud ? ['#fffaf0','#f4fbff','#e6f2ff'][index % 3] : id === 'christmas' ? ['#d4555b','#f0cf9e','#6fa4a8'][index % 3] : ['#f0c688','#f9dfa8','#cc8e5e'][index % 3];
      if (cloud) puff(x, y - size * 0.3, z, size * 0.75);
      part(cloud ? 'roundhouse' : 'box', x, y + size * 0.47, z, size, size * 0.94, size * 0.82, wall);
      part(cloud ? 'cone' : 'roof', x, y + size * 1.17, z, size * (cloud ? 1.15 : 1.06), size * 0.74, size * (cloud ? 0.96 : 1.06), cloud ? ['#72c2f5','#baa8f0','#78dce8'][index % 3] : id === 'christmas' ? '#f5fcff' : '#a35434', cloud ? 0 : Math.PI / 4);
      if (cloud) part('foliage', x, y + size * 1.63, z, size * 0.1, size * 0.2, size * 0.1, '#ffe066', 0, 0, true);
      else {
        part('box', x + size * 0.43, y + size * 1.15, z + size * 0.15, size * 0.18, size * 0.8, size * 0.22, '#96624f');
        part('box', x + size * 0.43, y + size * 1.57, z + size * 0.15, size * 0.23, size * 0.1, size * 0.27, id === 'christmas' ? '#ffffff' : '#ba825a');
      }
      part('box', x, y + size * 0.29, z + size * 0.423, size * 0.24, size * 0.58, size * 0.06, cloud ? '#8ab2dc' : '#7a503f');
      for (const side of [-1, 1]) {
        part('box', x + side * size * 0.29, y + size * 0.6, z + size * 0.43, size * 0.21, size * 0.27, size * 0.065, '#ffe89e', 0, 0, true);
        part('box', x + side * size * 0.29, y + size * 0.6, z + size * 0.47, size * 0.027, size * 0.28, size * 0.02, '#fff5d9');
      }
      part('box', x + size * 0.512, y + size * 0.6, z, size * 0.04, size * 0.24, size * 0.3, '#ffe89e', 0, 0, true);
      if (id === 'christmas') {
        present(x + size * 0.8, y, z + size * 0.5, size * 0.3, '#e04260');
        present(x + size * 1.05, y, z + size * 0.3, size * 0.23, '#44a07e');
      } else if (id === 'autumn') {
        pumpkin(x + size * 0.8, y, z + size * 0.45, size * 0.38);
        pumpkin(x + size * 1.12, y, z + size * 0.35, size * 0.25);
      }
    }

    // Giant 32m Illuminated Christmas Tree Roundabout centerpiece!
    if (id === 'christmas' && tc) {
      const base = heightAt(tc.x, tc.z);
      // Festive snow plaza ring + wooden tree base
      part('roundhouse', tc.x, base + 0.35, tc.z, 26, 0.7, 26, '#e8f7ff');
      part('roundhouse', tc.x, base + 0.85, tc.z, 21, 0.55, 21, '#e84862');
      part('roundhouse', tc.x, base + 1.25, tc.z, 19, 0.45, 19, '#ffffff');
      part('trunk', tc.x, base + 4.5, tc.z, 3.0, 7.2, 3.0, '#7c4c34');
      // 5 lush tiered pine cones reaching 32m tall
      const tiers = [
        { y: 9.8, w: 12.8, h: 9.5, c: '#1f6f54' },
        { y: 15.2, w: 10.6, h: 8.8, c: '#298765' },
        { y: 20.2, w: 8.4, h: 7.8, c: '#1f6f54' },
        { y: 24.6, w: 6.2, h: 6.8, c: '#2d926d' },
        { y: 28.4, w: 4.1, h: 5.5, c: '#247d5e' },
      ];
      for (const ti of tiers) {
        part('cone', tc.x, base + ti.y, tc.z, ti.w, ti.h, ti.w, ti.c);
        part('cone', tc.x, base + ti.y + ti.h * 0.2, tc.z, ti.w * 0.86, ti.h * 0.52, ti.w * 0.86, '#f6fcff');
      }
      // Glowing golden star topper
      part('foliage', tc.x, base + 32.3, tc.z, 2.3, 2.7, 2.3, '#ffe052', 0, 0, true);
      part('foliage', tc.x, base + 32.3, tc.z, 2.6, 1.3, 2.6, '#fff3a8', 0.6, 0, true);
      // Spiral garland of 36 glowing ornaments
      const orbCols = ['#ff4c6d', '#ffe052', '#64f2d4', '#ff9852', '#ffffff'];
      for (let k = 0; k < 36; k++) {
        const frac = k / 36;
        const ang = k * 0.95;
        const cy = base + 6.5 + frac * 22.8;
        const rad = 11.4 * (1 - frac * 0.76);
        part('ball', tc.x + Math.cos(ang) * rad, cy, tc.z + Math.sin(ang) * rad, 0.72, 0.72, 0.72, orbCols[k % orbCols.length], 0, 0, true);
      }
      // Ring of oversized Christmas gifts around the plaza
      const giftCols = ['#e63956', '#3ca67e', '#4c9cf0', '#f5a623', '#a66cf0', '#ff6fa8'];
      for (let k = 0; k < 10; k++) {
        const ang = (k / 10) * Math.PI * 2 + 0.2;
        const gr = 12.6 + (k % 2) * 2.2;
        present(tc.x + Math.cos(ang) * gr, base + 1.4, tc.z + Math.sin(ang) * gr, 2.2 + (k % 3) * 0.65, giftCols[k % giftCols.length]);
      }
      // Cheerful snowmen welcoming racers around the tree
      snowman(tc.x - 14.5, tc.z + 9.5, 1.15);
      snowman(tc.x + 15.0, tc.z - 8.5, 1.05);
    }

    // Close roadside scenery distributed along the entire course
    for (let k = 0; k < 105; k++) {
      const sample = track.main.at((k / 105) * track.length), side = k % 2 ? 1 : -1;
      const at = sample.pos.clone().addScaledVector(sample.right, side * (17 + rand() * 13));
      if (proximity.query(at.x, at.z, 4).d < 4) continue;
      if (tc && Math.hypot(at.x - tc.x, at.z - tc.z) < 25) continue;
      if (ponds.some(p => Math.hypot(at.x - p.x, at.z - p.z) < p.r * 1.1)) continue;
      if (id === 'cloud') {
        if (k % 2 === 0) puff(at.x, heightAt(at.x, at.z) + 0.5, at.z, 3.6 + rand() * 2.8, k % 3 === 0 ? '#ffffff' : '#eaf8ff');
        if (k % 8 === 0) house(at.x, at.z, 4.4 + rand() * 1.5, k, true);
      } else {
        tree(at.x, at.z, 7.5 + rand() * 6);
        if (k % 4 === 0) {
          const dx = at.x + 2.5, dz = at.z + 2.5;
          if (id === 'autumn') pumpkin(dx, heightAt(dx, dz), dz, 1.2 + rand());
          else present(dx, heightAt(dx, dz), dz, 1.3 + rand(), k % 2 ? '#e64566' : '#3ca37c');
        }
      }
    }
    // Village houses
    for (let k = 0; k < 24; k++) {
      const sample = track.main.at(((k + 0.35) / 24) * track.length), side = k % 2 ? 1 : -1;
      const at = sample.pos.clone().addScaledVector(sample.right, side * (32 + rand() * 12));
      if (tc && Math.hypot(at.x - tc.x, at.z - tc.z) < 28) continue;
      if (ponds.some(p => Math.hypot(at.x - p.x, at.z - p.z) < p.r * 1.15)) continue;
      if (proximity.query(at.x, at.z, 4).d > 10) house(at.x, at.z, 5.8 + rand() * 2.4, k, id === 'cloud');
    }
    if (id === 'cloud') {
      for (let k = 0; k < 26; k++) {
        const angle = (k / 26) * Math.PI * 2, x = -30 + Math.cos(angle) * (155 + rand() * 45), z = -75 + Math.sin(angle) * (145 + rand() * 35);
        puff(x, 28 + (k % 4) * 10, z, 11 + rand() * 8);
        if (k % 3 === 0) house(x, z, 6.5 + rand() * 3, k, true);
      }
      // Extra floating star gems along the cloud roller-coaster
      for (let k = 0; k < 14; k++) {
        const sp = track.main.at((k / 14) * track.length);
        const stAt = sp.pos.clone().addScaledVector(sp.right, (k % 2 ? 1 : -1) * 18);
        part('foliage', stAt.x, stAt.y + 2.2 + (k % 3) * 0.8, stAt.z, 1.2, 1.2, 1.2, '#ffe878', k, 0, true);
      }
    } else {
      for (let k = 0; k < 75; k++) {
        const x = -220 + rand() * 400, z = -235 + rand() * 315, distance = proximity.query(x, z, 4).d;
        if (tc && Math.hypot(x - tc.x, z - tc.z) < 28) continue;
        if (ponds.some(p => Math.hypot(x - p.x, z - p.z) < p.r * 1.15)) continue;
        if (distance > 15 && distance < 105) tree(x, z, 9 + rand() * 7.5);
      }
      if (id === 'christmas') {
        const sample = track.main.at(track.length - 36), at = sample.pos.clone().addScaledVector(sample.right, -19);
        snowman(at.x, at.z, 1.1);
      }
    }

    // Build themed gateway(s)
    const arches = [{ pos: track.landmarks.arch, yaw: track.landmarks.archYaw, label: id === 'christmas' ? '눈꽃 마을' : id === 'autumn' ? '단풍 마을' : '구름 마을' }];
    if (id === 'cloud' && track.landmarks.arch2) {
      arches.push({ pos: track.landmarks.arch2, yaw: track.landmarks.arch2Yaw, label: '무지개 언덕' });
    }
    const archGroups = [];
    const archBoundaries = [];
    for (const aDef of arches) {
      archBoundaries.push(new Map([...batches].map(([key, batch]) => [key, batch.entries.length])));
      const gatewayColor = id === 'christmas' ? '#24725d' : id === 'autumn' ? '#9c6638' : '#ffffff';
      for (const side of [-1, 1]) {
        part('trunk', side * 13.4, 7.5, 0, 1.05, 15, 1.05, gatewayColor);
        part('ball', side * 13.4, 15, 0, 1.75, 1.75, 1.75, id === 'autumn' ? '#f7b736' : '#ffffff');
      }
      part('box', 0, 15.4, 0, 28.6, 1.7, 1.4, gatewayColor);
      if (id === 'cloud') {
        const colors = ['#ff85b3','#ffd166','#8ce69e','#74d2ff','#b59cff'];
        for (let k = 0; k < colors.length; k++) part('arch', 0, 15.5, 0, 13.2 - k * 0.65, 7.4 - k * 0.48, 1, colors[k]);
        puff(-13.4, 14.7, 0, 2.8); puff(13.4, 14.7, 0, 2.8);
      } else {
        for (let k = -6; k <= 6; k++) {
          if (id === 'christmas') part('ball', k * 2.05, 16.55, 0, 0.42, 0.42, 0.42, k % 2 ? '#ffe066' : '#ff5274', 0, 0, true);
          else part('foliage', k * 2.05, 16.7, 0, 1.7, 1.75, 1.25, k % 2 ? '#ffc83d' : '#eb7d26');
        }
      }
      const arch = new p();
      arch.position.copy(aDef.pos);
      arch.rotation.y = aDef.yaw;
      archGroups.push({ arch, label: aDef.label });
    }
    // Bake body & per-arch batches
    for (const [key, batch] of batches) {
      const firstCut = archBoundaries[0]?.get(key) ?? batch.entries.length;
      const body = batch.entries.slice(0, firstCut);
      const addBatch = (list, parent) => {
        if (!list.length) return;
        const mesh = new N(sharedGeo[batch.kind], batch.lit ? glow : normal, list.length);
        mesh.castShadow = batch.kind !== 'arch'; mesh.receiveShadow = true;
        for (let k = 0; k < list.length; k++) {
          const [x, y, z, sx, sy, sz, color, yaw, tilt] = list[k];
          matrix.compose(position.set(x, y, z), rotation.setFromEuler(euler.set(0, yaw, tilt)), scale.set(sx, sy, sz));
          mesh.setMatrixAt(k, matrix); mesh.setColorAt(k, tempColor.set(color));
        }
        mesh.instanceMatrix.needsUpdate = true;
        parent.add(mesh);
      };
      addBatch(body, root);
      for (let ai = 0; ai < archGroups.length; ai++) {
        const start = archBoundaries[ai].get(key) || 0;
        const end = ai + 1 < archBoundaries.length ? (archBoundaries[ai + 1].get(key) || 0) : batch.entries.length;
        addBatch(batch.entries.slice(start, end), archGroups[ai].arch);
      }
    }
    for (const { arch, label } of archGroups) {
      const signCanvas = document.createElement('canvas'); signCanvas.width = 512; signCanvas.height = 96;
      const ctx = signCanvas.getContext('2d');
      ctx.fillStyle = id === 'cloud' ? '#58b3e8' : id === 'autumn' ? '#7a4b29' : '#1e6b58'; ctx.fillRect(0, 0, 512, 96);
      ctx.strokeStyle = '#fff5d6'; ctx.lineWidth = 6; ctx.strokeRect(6, 6, 500, 84);
      ctx.font = '400 50px "Jua", "Gowun Dodum", sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#fff8dc';
      ctx.fillText(label, 256, 52);
      const texture = new ie(signCanvas); texture.colorSpace = o;
      const sign = new F(new j(10.5, 2.1, 0.38), new P({ map: texture, roughness: 0.6 }));
      sign.position.set(0, 15.5, 0.9); arch.add(sign); root.add(arch);
    }
    sceneryRoot.add(root); groups.set(id, root);
    return root;
  }

  function palette(id) {
    if (palettes.has(id)) return palettes.get(id);
    const config = themes[id], low = new E(config.terrain[0]), high = new E(config.terrain[1]);
    const colors = new Float32Array(originalTerrain.length), pos = terrain.geometry.getAttribute('position');
    const accent = new E(id === 'autumn' ? '#eb8838' : id === 'christmas' ? '#ffffff' : '#e0f4ff');
    for (let k = 0; k < colors.length; k += 9) {
      const vertex = k / 3, x = pos.getX(vertex), z = pos.getZ(vertex), y = pos.getY(vertex);
      const f = st(x * 0.025, z * 0.025);
      tempMix.copy(low).lerp(high, f * 0.78);
      if (id === 'autumn' && f > 0.68) tempMix.lerp(accent, 0.45);
      if (id === 'christmas' && y > 8) tempMix.lerp(accent, Math.min(0.85, (y - 8) / 14));
      tempMix.multiplyScalar(0.95 + at(x, z) * 0.08);
      for (let v = 0; v < 3; v++) colors.set([tempMix.r, tempMix.g, tempMix.b], k + v * 3);
    }
    palettes.set(id, colors); return colors;
  }
  return {
    setTheme(id) {
      id = Object.prototype.hasOwnProperty.call(themes, id) ? id : 'candy';
      if (id === current) return id;
      const config = themes[id];
      for (const mesh of candy) mesh.visible = id === 'candy';
      for (const [name, group] of groups) group.visible = name === id;
      if (id !== 'candy') (groups.get(id) || build(id)).visible = true;
      const colors = id === 'candy' ? null : palette(id);
      terrainColor.array.set(colors || originalTerrain); terrainColor.needsUpdate = true;
      scene.background.set(config.fog); scene.fog.color.set(config.fog);
      scene.fog.near = id === 'christmas' ? 155 : 175; scene.fog.far = id === 'christmas' ? 560 : 620;
      for (let k = 0; k < 3; k++) sky.material.uniforms[['uTop','uMid','uHorizon'][k]].value.set(...config.sky[k]);
      sky.material.uniforms.uGlow.value.set(...config.glow);
      sun.color.set(config.sun); sun.intensity = config.strength;
      fill.color.set(config.fill); fill.intensity = config.fillStrength;
      hemi.color.set(config.hemi); hemi.groundColor.set(config.ground); hemi.intensity = config.hemiStrength;
      clouds.children.forEach(group => group.children.forEach(mesh => { mesh.material.color.set(config.cloud); mesh.material.emissive.set('#ffffff'); mesh.material.emissiveIntensity = 0.2; }));
      horizon.material.color.set(config.horizon);
      for (const mesh of water) { mesh.visible = id !== 'cloud'; mesh.material.color.set(config.water); mesh.material.emissive.set(config.water); mesh.material.emissiveIntensity = 0.18; }
      particles.visible = id === 'christmas' || id === 'autumn';
      particles.material.color.set(id === 'autumn' ? '#ffd15c' : '#ffffff');
      current = id;
      return id;
    },
    update(time, dt, target) {
      if (!particles.visible) return;
      for (let k = 0; k < particleSeeds.length; k++) {
        const seed = particleSeeds[k], fall = current === 'christmas' ? 2.3 : 1.4;
        const y = ((seed[1] - time * fall) % 35 + 35) % 35;
        matrix.compose(position.set(target.x + seed[0] + Math.sin(time * 0.6 + seed[3]) * 2, target.y + y - 3, target.z + seed[2]), rotation.setFromEuler(euler.set(time * 0.25, seed[3], time * 0.3)), scale.set(current === 'autumn' ? 1.8 : 1, current === 'autumn' ? 0.5 : 1, 1));
        particles.setMatrixAt(k, matrix);
      }
      particles.instanceMatrix.needsUpdate = true;
    },
  };
}

function dt() {
  let e = rt(new r(1, 1, 0.34, 18, 1));
  e.rotateX(Math.PI / 2);
  let t = e.getAttribute(`position`),
    n = new Float32Array(t.count * 3);
  for (let e = 0; e < t.count; e += 3) {
    let r = (t.getX(e) + t.getX(e + 1) + t.getX(e + 2)) / 3,
      i = (t.getY(e) + t.getY(e + 1) + t.getY(e + 2)) / 3,
      a = Math.atan2(i, r),
      o = Math.hypot(r, i),
      s = Math.sin(a * 2 + o * 9) > 0.2,
      c = s ? 1 : 0.55;
    for (let t = 0; t < 3; t += 1)
      ((n[(e + t) * 3] = s ? 1 : c),
        (n[(e + t) * 3 + 1] = s ? 1 : c),
        (n[(e + t) * 3 + 2] = s ? 1 : c));
  }
  for (let e = 0; e < n.length; e += 1) n[e] = n[e] > 0.9 ? 1 : 0.62;
  return (e.setAttribute(`color`, new re(n, 3)), e.computeVertexNormals(), e);
}
function ft() {
  let e = [];
  for (let t = 0; t <= 6; t += 1) {
    let n = t / 6;
    e.push(
      new S(
        Math.max(0.001, Math.cos(n * Math.PI * 0.5) * (1 - n * 0.15)),
        Math.sin(n * Math.PI * 0.5) * 1.15,
      ),
    );
  }
  return (e.unshift(new S(0.001, 0)), new C(e, 8));
}
function pt() {
  let e = new d();
  e.add(new D(new A(0, 0, 0), new A(0, 3.2, 0)));
  let t = new oe(
    new A(0, 3.2, 0),
    new A(0, 4.4, 0),
    new A(1.4, 4.4, 0),
    new A(1.4, 3.4, 0),
  );
  e.add(t);
  let n = rt(new g(e, 40, 0.28, 7, !1)),
    r = n.getAttribute(`position`),
    i = new Float32Array(r.count * 3),
    a = new E(`#ff3f6e`),
    o = new E(`#fff6f8`);
  for (let e = 0; e < r.count; e += 3) {
    let t = (r.getY(e) + r.getY(e + 1) + r.getY(e + 2)) / 3,
      n = (r.getX(e) + r.getX(e + 1) + r.getX(e + 2)) / 3,
      s = (r.getZ(e) + r.getZ(e + 1) + r.getZ(e + 2)) / 3,
      c = Math.sin((t + n) * 4 + Math.atan2(s, n) * 1.5) > 0 ? a : o;
    for (let t = 0; t < 3; t += 1) i.set([c.r, c.g, c.b], (e + t) * 3);
  }
  return (n.setAttribute(`color`, new re(i, 3)), n.computeVertexNormals(), n);
}
function mt(e, t, n) {
  let i = rt(new r(e, e, t, 10, n * 2)),
    a = i.getAttribute(`position`),
    o = new Float32Array(a.count * 3),
    s = new E(`#ff3f6e`),
    c = new E(`#fff6f8`);
  for (let e = 0; e < a.count; e += 3) {
    let t = (a.getY(e) + a.getY(e + 1) + a.getY(e + 2)) / 3,
      n = (a.getX(e) + a.getX(e + 1) + a.getX(e + 2)) / 3,
      r = (a.getZ(e) + a.getZ(e + 1) + a.getZ(e + 2)) / 3,
      i = Math.sin(t * 2.2 + Math.atan2(r, n)) > 0 ? s : c;
    for (let t = 0; t < 3; t += 1) o.set([i.r, i.g, i.b], (e + t) * 3);
  }
  return (i.setAttribute(`color`, new re(o, 3)), i.computeVertexNormals(), i);
}
function ht(e, t) {
  let n = new p(),
    i = new F(
      new r(t * 0.9, t * 0.7, t * 0.8, 18),
      new P({ color: `#f5b7c9`, flatShading: !0, roughness: 0.8 }),
    );
  i.position.y = t * 0.4;
  let a = new F(
    new m(t * 0.95, 1),
    new P({ color: e, flatShading: !0, roughness: 0.5 }),
  );
  (a.scale.set(1, 0.62, 1), (a.position.y = t * 0.95));
  let o = new F(
    new m(t * 0.55, 1),
    new P({ color: e, flatShading: !0, roughness: 0.5 }),
  );
  (o.scale.set(1, 0.7, 1), (o.position.y = t * 1.45));
  let s = new F(
    new m(t * 0.2, 1),
    new P({ color: `#ff3355`, flatShading: !0, roughness: 0.25 }),
  );
  return ((s.position.y = t * 1.9), n.add(i, a, o, s), n);
}
function gt() {
  let e = [],
    t = rt(new ee(0.42, 0.5, 2, 7));
  t.translate(0, 0.72, 0);
  let n = rt(new m(0.17, 0));
  n.translate(0.25, 1.38, 0);
  let r = n.clone();
  r.translate(-0.5, 0, 0);
  let i = rt(new m(0.06, 0));
  i.translate(0.14, 1.05, 0.38);
  let o = i.clone();
  o.translate(-0.28, 0, 0);
  let s = (t, n) => {
    let r = t.getAttribute(`position`).count;
    (t.deleteAttribute(`uv`),
      t.setAttribute(`color`, new re(new Float32Array(r * 3).fill(n), 3)),
      e.push(t));
  };
  (s(t, 1), s(n, 0.8), s(r, 0.8), s(i, 0.05), s(o, 0.05));
  let c = e[0],
    l = e.map((e) => e),
    u = [],
    d = [];
  for (let e of l)
    (u.push(...e.getAttribute(`position`).array),
      d.push(...e.getAttribute(`color`).array));
  return (
    (c = new x()),
    c.setAttribute(`position`, new a(u, 3)),
    c.setAttribute(`color`, new a(d, 3)),
    c.computeVertexNormals(),
    c
  );
}
function _t() {
  let e = document.createElement(`canvas`);
  ((e.width = 1024), (e.height = 128));
  let t = e.getContext(`2d`);
  for (let e = 0; e < 32; e += 1)
    ((t.fillStyle = e % 2 ? `#ffffff` : `#ff4f86`),
      t.fillRect(e * 32, 0, 32, 16),
      (t.fillStyle = e % 2 ? `#ff4f86` : `#ffffff`),
      t.fillRect(e * 32, 112, 32, 16));
  ((t.fillStyle = `#ff5f8f`),
    t.fillRect(0, 16, 1024, 96),
    (t.font = `400 66px "Jua", "Gowun Dodum", sans-serif`),
    (t.textAlign = `center`),
    (t.textBaseline = `middle`),
    (t.lineWidth = 12),
    (t.strokeStyle = `#43244f`),
    (t.lineJoin = `round`),
    t.strokeText(`몽글 레이싱`, 512, 68),
    (t.fillStyle = `#fff6c4`),
    t.fillText(`몽글 레이싱`, 512, 68));
  let n = new ie(e);
  return ((n.colorSpace = o), (n.anisotropy = 4), n);
}
function vt() {
  let e = document.createElement(`canvas`);
  ((e.width = 256), (e.height = 128));
  let t = e.getContext(`2d`);
  ((t.fillStyle = `#ffd84d`),
    t.fillRect(0, 0, 256, 128),
    (t.strokeStyle = `#2b1a2e`),
    (t.lineWidth = 10),
    t.strokeRect(5, 5, 246, 118),
    (t.fillStyle = `#ff4f86`),
    (t.strokeStyle = `#2b1a2e`),
    (t.lineWidth = 8),
    t.beginPath(),
    t.moveTo(40, 50),
    t.lineTo(150, 50),
    t.lineTo(150, 22),
    t.lineTo(215, 64),
    t.lineTo(150, 106),
    t.lineTo(150, 78),
    t.lineTo(40, 78),
    t.closePath(),
    t.fill(),
    t.stroke());
  let n = new ie(e);
  return ((n.colorSpace = o), n);
}
function yt(e) {
  (e.register(`uiMove`, (e) => e.tone(880, 1100, 0.05, `triangle`, 0.12)),
    e.register(`uiSelect`, (e) => {
      (e.tone(660, 990, 0.08, `square`, 0.1),
        e.tone(990, 1320, 0.1, `triangle`, 0.12, 0.06));
    }),
    e.register(`uiBack`, (e) => e.tone(600, 380, 0.1, `triangle`, 0.13)),
    e.register(`count`, (e) => {
      (e.tone(660, 660, 0.22, `square`, 0.13),
        e.tone(1320, 1320, 0.18, `sine`, 0.08));
    }),
    e.register(`go`, (e) => {
      (e.tone(990, 990, 0.5, `square`, 0.14),
        e.tone(1485, 1485, 0.5, `sine`, 0.1),
        e.tone(495, 495, 0.5, `sawtooth`, 0.06));
    }),
    e.register(`crate`, (e) => {
      (e.noise(0.18, 0.35, `bandpass`, 2600, 900, 0, 1.2),
        e.tone(1200, 2400, 0.12, `triangle`, 0.14),
        e.tone(1800, 3e3, 0.1, `sine`, 0.08, 0.05));
    }),
    e.register(`tick`, (e) => e.tone(1500, 1500, 0.03, `square`, 0.05)),
    e.register(`itemReady`, (e) => {
      (e.tone(784, 784, 0.08, `triangle`, 0.14),
        e.tone(1175, 1175, 0.14, `triangle`, 0.14, 0.07));
    }),
    e.register(`shieldUp`, (e) => {
      (e.tone(300, 1200, 0.35, `sine`, 0.18),
        e.tone(450, 1800, 0.35, `triangle`, 0.06, 0.03));
    }),
    e.register(`shieldPop`, (e) => {
      (e.noise(0.12, 0.3, `highpass`, 3e3, 6e3),
        e.tone(1400, 300, 0.18, `sine`, 0.2));
    }),
    e.register(`pepper`, (e) => {
      (e.noise(0.7, 0.4, `lowpass`, 900, 4e3, 0, 0.8),
        e.tone(120, 60, 0.5, `sawtooth`, 0.12));
    }),
    e.register(`taffyDrop`, (e) => {
      (e.tone(300, 120, 0.2, `sine`, 0.25),
        e.noise(0.12, 0.12, `lowpass`, 600, 200));
    }),
    e.register(`taffyHit`, (e) => {
      (e.tone(180, 60, 0.35, `sine`, 0.35),
        e.tone(420, 140, 0.25, `triangle`, 0.15, 0.03),
        e.noise(0.25, 0.2, `lowpass`, 1200, 200));
    }),
    e.register(`icicleHit`, (e) => {
      (e.noise(0.16, 0.28, `highpass`, 2800, 700),
        e.tone(920, 180, 0.24, `triangle`, 0.2),
        e.tone(150, 70, 0.28, `sine`, 0.26, 0.02));
    }),
    e.register(`icicleWarning`, (e) => {
      (e.tone(1150, 1450, 0.13, `sine`, 0.09),
        e.tone(780, 1050, 0.16, `triangle`, 0.07, 0.12));
    }),
    e.register(`icicleDrop`, (e) => {
      (e.noise(0.2, 0.16, `highpass`, 4600, 1200),
        e.tone(360, 130, 0.32, `sine`, 0.22));
    }),
    e.register(`gustHit`, (e) => {
      (e.noise(0.52, 0.25, `lowpass`, 1100, 180),
        e.tone(380, 190, 0.38, `sine`, 0.12),
        e.tone(240, 520, 0.32, `triangle`, 0.08, 0.08));
    }),
    e.register(`stickyHit`, (e) => {
      (e.tone(330, 75, 0.34, `sine`, 0.24),
        e.tone(520, 160, 0.22, `triangle`, 0.12, 0.12),
        e.noise(0.22, 0.13, `lowpass`, 700, 180));
    }),
    e.register(`beeLaunch`, (e) => {
      (e.tone(220, 330, 0.3, `sawtooth`, 0.08),
        e.tone(660, 990, 0.18, `square`, 0.06, 0.02));
    }),
    e.register(`beeHit`, (e) => {
      (e.noise(0.3, 0.4, `bandpass`, 1500, 400, 0, 2),
        e.tone(700, 120, 0.4, `square`, 0.12),
        e.tone(90, 45, 0.3, `sine`, 0.35));
    }),
    e.register(`hitMe`, (e) => {
      (e.tone(90, 40, 0.35, `sine`, 0.45),
        e.noise(0.25, 0.3, `lowpass`, 2e3, 300));
    }),
    e.register(`bump`, (e, t) => {
      (e.tone(140 * t.rate, 70, 0.14, `sine`, 0.3),
        e.noise(0.08, 0.2, `lowpass`, 1500, 400));
    }),
    e.register(`wall`, (e) => {
      (e.tone(110, 55, 0.16, `square`, 0.12),
        e.noise(0.12, 0.25, `bandpass`, 800, 300));
    }),
    e.register(`hop`, (e) => e.tone(380, 620, 0.09, `sine`, 0.14)),
    e.register(`land`, (e) => {
      (e.tone(120, 60, 0.14, `sine`, 0.3),
        e.noise(0.1, 0.15, `lowpass`, 900, 200));
    }),
    e.register(`tier`, (e, t) => {
      let n = 900 * t.rate;
      (e.tone(n, n * 1.5, 0.1, `triangle`, 0.14),
        e.tone(n * 1.5, n * 2, 0.12, `sine`, 0.08, 0.05));
    }),
    e.register(`boost`, (e, t) => {
      (e.noise(0.45 * t.rate, 0.35, `bandpass`, 700, 3e3, 0, 0.9),
        e.tone(200, 600, 0.3, `sawtooth`, 0.07));
    }),
    e.register(`pad`, (e) => {
      (e.noise(0.4, 0.3, `bandpass`, 900, 3500, 0, 1),
        e.tone(500, 1e3, 0.2, `triangle`, 0.1));
    }),
    e.register(`lap`, (e) => {
      [784, 988, 1175].forEach((t, n) =>
        e.tone(t, t, 0.12, `square`, 0.1, n * 0.08),
      );
    }),
    e.register(`finalLap`, (e) => {
      ([659, 784, 988, 1319].forEach((t, n) =>
        e.tone(t, t, 0.16, `square`, 0.11, n * 0.09),
      ),
        e.tone(1319, 1319, 0.5, `triangle`, 0.1, 0.36));
    }),
    e.register(`finish`, (e) => {
      ([523, 659, 784, 1047, 784, 1047].forEach((t, n) =>
        e.tone(t, t, 0.2, `square`, 0.1, n * 0.1),
      ),
        e.tone(1047, 1047, 0.9, `triangle`, 0.14, 0.6),
        e.tone(523, 523, 0.9, `triangle`, 0.1, 0.6),
        e.noise(0.6, 0.12, `highpass`, 5e3, 9e3, 0.6));
    }),
    e.register(`lose`, (e) => {
      [523, 494, 440, 392].forEach((t, n) =>
        e.tone(t, t * 0.98, 0.22, `triangle`, 0.12, n * 0.16),
      );
    }),
    e.register(`overtake`, (e) => e.tone(880, 1320, 0.12, `triangle`, 0.08)),
    e.register(`respawn`, (e) => {
      (e.tone(400, 1200, 0.4, `sine`, 0.14),
        e.noise(0.3, 0.1, `highpass`, 4e3, 8e3));
    }),
    e.register(`splash`, (e) => e.noise(0.5, 0.4, `lowpass`, 2500, 300)),
    e.register(`warn`, (e) => {
      (e.tone(1200, 1200, 0.07, `square`, 0.07),
        e.tone(1200, 1200, 0.07, `square`, 0.07, 0.12));
    }),
    e.register(`coin`, (e) => {
      (e.tone(988, 1319, 0.08, `triangle`, 0.18),
        e.tone(1319, 1760, 0.14, `sine`, 0.16, 0.05));
    }),
    e.register(`stall`, (e) => e.tone(160, 50, 0.5, `sawtooth`, 0.12)));
}
class CoinManager {
  group = new p();
  coins = [];
  constructor(scene, track, fx, audio) {
    this.scene = scene;
    this.fx = fx;
    this.audio = audio;
    const rimGeo = new r(0.56, 0.56, 0.16, 18);
    rimGeo.rotateX(Math.PI / 2);
    const innerGeo = new r(0.38, 0.38, 0.19, 16);
    innerGeo.rotateX(Math.PI / 2);
    const rimMat = new P({ color: `#ffcf33`, emissive: `#ffaa00`, emissiveIntensity: 0.35, roughness: 0.22, metalness: 0.35 });
    const innerMat = new P({ color: `#fff29c`, emissive: `#ffd23f`, emissiveIntensity: 0.28, roughness: 0.2, metalness: 0.2 });
    const spots = track.coinSpots || [];
    for (let i = 0; i < spots.length; i += 1) {
      const pos = spots[i];
      const g = new p();
      g.add(new F(rimGeo, rimMat), new F(innerGeo, innerMat));
      g.position.copy(pos);
      g.traverse((m) => (m.castShadow = !0));
      this.group.add(g);
      this.coins.push({ mesh: g, basePos: pos.clone(), respawn: 0, phase: i * 0.65 });
    }
    scene.add(this.group);
  }
  reset() {
    for (const c of this.coins) {
      c.respawn = 0;
      c.mesh.visible = !0;
      c.mesh.position.copy(c.basePos);
    }
  }
  step(dt, racers, time) {
    for (const c of this.coins) {
      if (c.respawn > 0) {
        c.respawn -= dt;
        if (c.respawn <= 0) c.mesh.visible = !0;
        continue;
      }
      c.mesh.rotation.y = time * 2.8 + c.phase;
      c.mesh.position.y = c.basePos.y + Math.sin(time * 3.6 + c.phase) * 0.16;
      for (const racer of racers) {
        if (racer.position.distanceToSquared(c.basePos) < 5.4) {
          c.respawn = 10;
          c.mesh.visible = !1;
          racer.trackCoins = (racer.trackCoins || 0) + 1;
          this.fx.ring(c.basePos, `#ffe052`, 10, 4.5);
          if (racer.isPlayer) this.audio.play(`coin`);
          break;
        }
      }
    }
  }
  dispose() {
    this.scene.remove(this.group);
    this.coins = [];
  }
}
var bt = [0.98, 0.92, 0.86, 0.8, 0.74],
  xt = class {
    renderer;
    input;
    audio;
    hooks;
    mode = `title`;
    phase = `intro`;
    reducedMotion = !1;
    sensitivity = 1;
    scene = new u();
    cam = new xe();
    track;
    racers = [];
    ordered = [];
    player;
    physics;
    scenery;
    theme = `candy`;
    loadout = { kart: `default`, accessory: `none`, hairColor: `default`, outfitColor: `default` };
    glbProp;
    showroomGroup;
    coins;
    fx;
    items;
    music;
    bgmSource;
    bgmGain;
    bgmToken = 0;
    time = 0;
    raceTime = 0;
    phaseTime = 0;
    countdownShown = 4;
    throttleSince = null;
    hitstop = 0;
    attractTarget = 0;
    autopilot = !1;
    playerSteer = 0;
    attractSwitch = 0;
    tutorial = !1;
    tutorialStep = `none`;
    hintTimer = 0;
    wrongTimer = 0;
    resultTimer = -1;
    finishedResult;
    lastPlace = 0;
    engine;
    squeal;
    wind;
    buzz;
    showroom;
    selectSnap = !1;
    showroomAt;
    trick = new Map();
    remoteById = new Map();
    netAiById = new Map();
    launched = new Set();
    resultsShown = !1;
    playerDriver = new be({ skill: 0.8, lane: 0, bravery: 0.6, wobble: 0 });
    constructor(e, t, n, i, a, o) {
      ((this.renderer = e),
        (this.input = t),
        (this.audio = n),
        (this.hooks = i),
        (this.glbProp = o),
        (this.physics = new ve(-26)),
        (this.track = new Ze(this.physics, `candy`)),
        this.scene.add(this.track.group),
        (this.scenery = ut(this.scene, this.track, e.shadowMapSize, o)),
        (this.fx = new Oe(this.scene)),
        this.setQuality(a),
        this.buildItemManager(),
        (this.coins = new CoinManager(this.scene, this.track, this.fx, this.audio)),
        yt(n),
        (this.music = new ue(n)));
      this.buildShowroomPedestal();
      this.startAttract();
      globalThis.__monggleGame = this;
    }
    buildItemManager() {
      this.items = new Y(this.scene, this.physics, this.track, this.fx, {
        sfx: (e, t, n) => this.sfxAt(e, t, n),
        hit: (e, t, n) => this.onHit(e, t, n),
        blocked: (e) => {
          (this.sfxAt(`shieldPop`, e.position),
            e.isPlayer && this.hooks.hurt(`blocked`));
        },
        got: (e) => {
          e.isPlayer &&
            (this.hooks.hint(
              this.tutorial && this.tutorialStep === `crate`
                ? `item`
                : `none`,
            ),
            this.tutorial &&
              this.tutorialStep === `crate` &&
              (this.tutorialStep = `item`));
        },
      });
    }
    buildShowroomPedestal() {
      if (this.showroomGroup) this.scene.remove(this.showroomGroup);
      let s = this.track.main.at(this.track.length - 60);
      ((this.showroomAt = s.pos.clone().addScaledVector(s.right, -($ + 16))),
        (this.showroomAt.y = s.pos.y + 34));
      let c = new F(
        new r(3.4, 3.8, 0.6, 16),
        new P({ color: `#fff6e8`, flatShading: !0, roughness: 0.35 }),
      );
      (c.position.copy(this.showroomAt).setY(this.showroomAt.y - 0.3),
        (c.receiveShadow = !0));
      let l = new F(
        new _(3.5, 0.18, 6, 32),
        new P({ color: `#ff6fa8`, flatShading: !0 }),
      );
      ((l.rotation.x = Math.PI / 2),
        l.position.copy(this.showroomAt),
        (this.showroomGroup = new p()),
        this.showroomGroup.add(c, l),
        this.scene.add(this.showroomGroup));
    }
    loadCourse(mapId) {
      let id = Object.prototype.hasOwnProperty.call(COURSE_DEFS, mapId) ? mapId : `candy`;
      if (id === this.theme && this.track?.mapId === id && (id === `cloud` || this.mapHazards?.length)) return this.theme;
      let prevMode = this.mode,
        prevShowId = this.showroom?.id || `hamster`;
      this.clearRace();
      for (const hazard of this.mapHazards || []) {
        this.scene.remove(hazard);
        hazard.geometry.dispose();
        hazard.material.dispose();
      }
      this.mapHazards = [];
      this.removeShowroom();
      this.coins?.dispose();
      if (this.items) {
        this.items.reset();
        this.scene.remove(this.items.group);
      }
      if (this.track) this.scene.remove(this.track.group);
      this.scenery?.dispose?.();
      this.physics?.dispose?.();
      this.physics = new ve(-26);
      this.track = new Ze(this.physics, id);
      this.scene.add(this.track.group);
      this.scenery = ut(this.scene, this.track, this.renderer.shadowMapSize, this.glbProp);
      this.scenery.setTheme(id);
      this.buildItemManager();
      this.coins = new CoinManager(this.scene, this.track, this.fx, this.audio);
      this.buildShowroomPedestal();
      this.theme = id;
      this.mapHazards = [];
      const hazardLook = id === `christmas`
        ? { color: `#a8edff`, top: 0, bottom: 0.88, height: 4.2, lift: 2.1 }
        : id === `candy`
          ? { color: `#ff4eaa`, top: 1.05, bottom: 1.05, height: 1.8, lift: 0.9 }
          : null;
      if (hazardLook) {
        for (const [index, fraction] of [0.035, 0.17, 0.34, 0.52, 0.71, 0.88].entries()) {
          const sample = this.track.main.at(this.track.length * fraction);
          const side = id === `candy` ? [-4.8, 4.8, -3.8, 4.1, -4.6, 4.5][index] : 0;
          const mesh = new F(
            new HAZARD_CYLINDER(hazardLook.top, hazardLook.bottom, hazardLook.height, 10),
            new P({ color: hazardLook.color, emissive: hazardLook.color, emissiveIntensity: 0.35, roughness: 0.3 }),
          );
          mesh.position.copy(sample.pos).addScaledVector(sample.right, side);
          mesh.position.y = sample.pos.y + hazardLook.lift;
          mesh.rotation.y = sample.s * 0.07;
          if (id === `christmas`) {
            mesh.rotation.z = Math.PI;
            mesh.scale.set(0.95, 1, 0.95);
            mesh.visible = false;
            mesh.position.y = sample.pos.y + hazardLook.lift + 15;
            mesh.userData.phase = `idle`;
            mesh.userData.phaseTime = 0;
            mesh.userData.baseY = sample.pos.y + hazardLook.lift;
            mesh.userData.courseS = sample.s;
          } else mesh.scale.set(1.05, 0.9, 1.05);
          mesh.userData.hazardRadius = id === `christmas` ? 2.15 : 1.65;
          mesh.userData.hazardKind = id;
          mesh.castShadow = true;
          mesh.receiveShadow = true;
          this.scene.add(mesh);
          this.mapHazards.push(mesh);
        }
      }
      this.hooks.trackChanged?.(this.track.outline(4), id);
      if (prevMode === `title`) this.startAttract();
      else if (prevMode === `select`) this.showSelect(prevShowId, this.loadout);
      return this.theme;
    }
    setLoadout(loadout) {
      this.loadout = {
        kart: loadout?.kart || `default`,
        accessory: loadout?.accessory || `none`,
        hairColor: loadout?.hairColor || `default`,
        outfitColor: loadout?.outfitColor || `default`,
      };
      if (this.mode === `select` && this.showroom) {
        this.showSelect(this.showroom.id, this.loadout);
      }
    }
    clearRace() {
      this.disposeRope && this.disposeRope();
      this.soloPairs = null;
      this.teamMateId = null;
      this.netMode = `normal`;
      for (let e of this.racers)
        (e.envHazardVisual && (this.scene.remove(e.envHazardVisual), e.envHazardVisual.geometry.dispose(), e.envHazardVisual.material.dispose()),
          this.scene.remove(
          e.view.root,
          e.view.shadow,
          ...e.trails.map((e) => e.mesh),
        ),
          e.kart.dispose());
      ((this.racers = []),
        (this.ordered = []),
        (this.player = void 0),
        this.items?.reset(),
        this.coins?.reset(),
        this.fx.clear(),
        this.trick.clear(),
        this.launched.clear(),
        this.netAiById.clear(),
        this.remoteById.clear());
    }
    spawn(e) {
      this.clearRace();
      let t = _e.filter((t) => t !== e),
        n = [],
        r = 0;
      for (let i = 0; i < I.race.racers; i += 1)
        n.push(e && i === 3 ? e : t[r++ % t.length]);
      (n.forEach((t, n) => {
        let r = t ?? _e[n],
          i = !!e && n === 3,
          a = i ? 0 : Math.min(bt.length - 1, n > 3 ? n - 1 : n),
          o = new nt(
            n,
            r,
            i,
            this.physics,
            this.track,
            this.track.gridSlot(n),
            bt[a],
            i ? this.loadout : {},
          );
        o.trackCoins = 0;
        (this.scene.add(
          o.view.root,
          o.view.shadow,
          ...o.trails.map((e) => e.mesh),
        ),
          i && (this.player = o),
          (o.aiUseShortcut =
            Math.random() < I.ai.shortcutChance[Math.min(4, a)]),
          this.racers.push(o));
      }),
        (this.ordered = [...this.racers]),
        this.updateStandings());
    }
    startAttract() {
      ((this.mode = `title`),
        this.spawn(null),
        (this.phase = `racing`),
        (this.raceTime = 0));
      for (let e of this.racers) e.kart.boost(0.5 + Math.random());
      ((this.cam.mode = `orbit`),
        this.cam.snap(),
        this.removeShowroom(),
        this.stopLoops(),
        this.audio.running && this.playExternalBgm(`/audio/intro-menu.mp3`, INTRO_THEME));
    }
    playTitleMusic() {
      this.playExternalBgm(`/audio/intro-menu.mp3`, INTRO_THEME);
    }
    stopExternalBgm() {
      this.bgmToken += 1;
      if (!this.bgmSource) return;
      const now = this.audio.ctx.currentTime;
      try {
        this.bgmGain?.gain.cancelScheduledValues(now);
        this.bgmGain?.gain.setTargetAtTime(1e-4, now, 0.06);
        this.bgmSource.stop(now + 0.3);
      } catch {}
      this.bgmSource = this.bgmGain = void 0;
    }
    playExternalBgm(url, fallback) {
      this.stopExternalBgm();
      this.music.stop();
      const token = this.bgmToken;
      this.audio.unlock();
      this.audio.load(url).then(async (buffer) => {
        if (token !== this.bgmToken) return;
        if (!this.audio.running) await this.audio.ctx.resume();
        if (token !== this.bgmToken || !this.audio.running) return;
        const ctx = this.audio.ctx, source = ctx.createBufferSource(), gain = ctx.createGain();
        source.buffer = buffer;
        source.loop = true;
        gain.gain.setValueAtTime(1e-4, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.72, ctx.currentTime + 0.35);
        source.connect(gain).connect(this.audio.musicBus);
        source.start();
        this.bgmSource = source;
        this.bgmGain = gain;
      }).catch((error) => {
        if (token === this.bgmToken) {
          console.warn(`BGM asset unavailable: ${url}`, error);
          fallback && this.music.start(fallback);
        }
      });
    }
    applyAbilityEffects(r, dt) {
      const k = r.kart;
      if (this.phase !== `racing` || r.finished) {
        k.flyTargetY = null;
        return;
      }
      this.checkSolidHits(r, dt);
      if (r.giantTime > 0) r.giantTime = Math.max(0, r.giantTime - dt);
      if (r.confuseTime > 0) {
        r.confuseTime = Math.max(0, r.confuseTime - dt);
        r.confuseTick -= dt;
        if (r.confuseTick <= 0) {
          r.confuseTick = 0.45;
          this.fx.ring(r.position.clone().add(new A(0, 1.8, 0)), `#ffe066`, 8, 2.5, 0.3);
        }
        const wob = Math.sin(this.raceTime * 9 + (r.id || 0) * 1.7);
        r.input = { ...r.input, steer: T.clamp(-r.input.steer * 0.8 + wob * 0.55, -1, 1), drift: !1 };
      }
      if (r.flyTime > 0) {
        r.flyTime = Math.max(0, r.flyTime - dt);
        const loc = this.track.locate(r.position, r.tracker);
        k.flyTargetY = (loc?.height ?? k.position.y) + 4.3 + k.spec.rideHeight;
        k.hopTime = Math.max(k.hopTime, 0.15);
      } else if (k.flyTargetY != null) k.flyTargetY = null;
      if (r.shrinkTime > 0) {
        r.shrinkTime = Math.max(0, r.shrinkTime - dt);
        if (!r.shrunk) {
          r.shrunk = !0;
          k.collider.setRadius(k.spec.radius * 0.5);
          k.collider.setCollisionGroups(J(q.KART, q.WALL));
        }
      } else if (r.shrunk) {
        r.shrunk = !1;
        k.collider.setRadius(k.spec.radius);
        k.collider.setCollisionGroups(J(q.KART, q.WALL | q.KART));
      }
      if (r.pounceTime > 0) {
        r.pounceTime -= dt;
        const t = r.pounceTarget;
        if (!t || t.finished) r.pounceTime = 0;
        else {
          const dx = t.position.x - r.position.x, dz = t.position.z - r.position.z, dist = Math.hypot(dx, dz);
          const want = Math.atan2(dx, dz);
          const diff = Math.atan2(Math.sin(want - k.yaw), Math.cos(want - k.yaw));
          k.yaw += T.clamp(diff, -7 * dt, 7 * dt);
          k.boost(0.3, 1.6);
          {
            const lv = k.body.linvel(), fwdX = Math.sin(k.yaw), fwdZ = Math.cos(k.yaw);
            const want = Math.max(Math.hypot(lv.x, lv.z), 36);
            k.body.setLinvel({ x: fwdX * want, y: lv.y, z: fwdZ * want }, !0);
          }
          if (dist < 3.2 && Math.abs(r.position.y - t.position.y) < 4.5) {
            r.pounceTime = 0;
            r.pounceTarget = null;
            if (!t.shielded) {
              t.kart.spinOut(1.3, 0.25);
              t.kart.impulse(new A(0, 5, 0));
              t.hitFlash = 0.5;
              t.bounce?.(1);
              this.fx.confetti(t.position.clone().add(new A(0, 1, 0)), 26, 0.8, [`#a98cff`, `#ffffff`, `#ffe066`]);
              this.fx.ring(t.position, `#a98cff`, 22, 6, 0.35);
              this.sfxAt(`bump`, t.position, 1);
              if (t.isPlayer) { this.cam.addTrauma(0.7); this.audio.play(`hitMe`); }
              k.boost(1.4, 1.3);
              r.bounce?.(1);
            } else {
              t.shieldTime = 0;
              k.spinOut(0.5, 0.5);
            }
          }
        }
      }
    }
    checkSolidHits(r, dt) {
      r.solidHitCooldown = Math.max(0, (r.solidHitCooldown || 0) - dt);
      if (r.solidHitCooldown > 0 || r.giantTime > 0 || r.shielded || r.kart.spinTime > 0 || r.respawnTime > 0) return;
      for (const s of this.track.solids || []) {
        if (!s.hit) continue;
        const dx = r.position.x - s.position.x, dz = r.position.z - s.position.z;
        if (dx * dx + dz * dz > (s.radius + 3.2) ** 2) continue;
        const c = Math.cos(s.yaw), sn = Math.sin(s.yaw);
        const lx = dx * c - dz * sn, lz = dx * sn + dz * c;
        if (Math.abs(lx) > s.halfW + 0.95 || Math.abs(lz) > s.halfD + 0.95) continue;
        if (r.position.y - r.kart.spec.rideHeight > s.top + 0.2) continue;
        r.solidHitCooldown = 1.4;
        r.kart.spinOut(0.7, 0.4);
        const away = new A(dx, 0, dz);
        if (away.lengthSq() > 1e-4) r.kart.impulse(away.normalize().multiplyScalar(5).setY(3));
        r.hitFlash = 0.35;
        r.bounce?.(1);
        this.fx.ring(r.position, s.color || `#ffffff`, 20, 5, 0.3);
        this.fx.confetti(r.position, 18, 0.7, s.confetti || [`#ffffff`, `#ffd45c`]);
        if (r.isPlayer) { this.cam.addTrauma(0.6); this.audio.play(`hitMe`); this.input.rumble?.(0.8, 0.6, 220); }
        else this.sfxAt(`bump`, r.position, 0.6);
        break;
      }
    }
    aiAbility(r, dt) {
      if (r.isRemote || this.remoteById.size > 0 || this.phase !== `racing` || this.mode !== `playing` || r.finished || r.respawnTime > 0) return;
      if (r.abilityCooldown > 0) return;
      r.aiAbilityDelay = (r.aiAbilityDelay ?? 4 + Math.random() * 6) - dt;
      if (r.aiAbilityDelay > 0) return;
      const id = abilityFor(r.character).id;
      const near = (d) => this.racers.some((o) => o !== r && !o.finished && o.position.distanceTo(r.position) < d);
      let ok = !1;
      if (id === `rabbitSprint` || id === `pigFly`) ok = !0;
      else if (id === `dogBark`) ok = near(22);
      else if (id === `catPounce`) { const t = r.findPounceTarget(this.racers); ok = !!t && t.position.distanceTo(r.position) < 30; }
      else if (id === `tinyHamster`) ok = near(6);
      r.aiAbilityDelay = ok ? 5 + Math.random() * 6 : 1.2;
      if (ok) r.useAbility(this.racers, this);
    }
    stepMapHazards(dt) {
      if (this.theme !== `christmas` || this.mode !== `playing` || this.phase !== `racing` || !this.player || !this.track?.length) {
        for (const hazard of this.mapHazards || []) if (hazard.userData.hazardKind === `christmas`) {
          hazard.visible = false;
          hazard.userData.phase = `idle`;
          hazard.userData.phaseTime = 0;
          hazard.position.y = hazard.userData.baseY + 15;
        }
        return;
      }
      const distance = this.player.progress?.u || 0, length = this.track.length;
      for (const hazard of this.mapHazards || []) {
        if (hazard.userData.hazardKind !== `christmas`) continue;
        const data = hazard.userData;
        if (data.phase === `idle`) {
          let target = Math.floor(distance / length) * length + data.courseS;
          if (target < distance - 3) target += length;
          if (target - distance <= 24 && target - distance >= -2) {
            data.phase = `warning`;
            data.phaseTime = 0.82;
            hazard.visible = true;
            hazard.position.y = data.baseY + 15;
            const warningAt = hazard.position.clone(); warningAt.y = data.baseY;
            this.fx.ring(warningAt, `#a8edff`, 14, 3.2, 0.32);
            this.sfxAt(`icicleWarning`, warningAt, 0.55);
          }
        } else if (data.phase === `warning`) {
          data.phaseTime -= dt;
          hazard.visible = Math.floor(data.phaseTime * 16) % 2 === 0;
          if (data.phaseTime <= 0) {
            data.phase = `falling`;
            data.phaseTime = 0.56;
            hazard.visible = true;
            this.sfxAt(`icicleDrop`, hazard.position, 0.7);
          }
        } else if (data.phase === `falling`) {
          data.phaseTime -= dt;
          const progress = T.clamp(1 - data.phaseTime / 0.56, 0, 1);
          hazard.position.y = data.baseY + 15 * (1 - progress);
          if (data.phaseTime <= 0) {
            data.phase = `landed`;
            data.phaseTime = 0.24;
            hazard.position.y = data.baseY;
          }
        } else if (data.phase === `landed`) {
          data.phaseTime -= dt;
          if (data.phaseTime <= 0) {
            data.phase = `idle`;
            hazard.visible = false;
            hazard.position.y = data.baseY + 15;
          }
        }
      }
    }
    showSelect(e, loadout = this.loadout) {
      let ld = { kart: loadout?.kart || `default`, accessory: loadout?.accessory || `none`, hairColor: loadout?.hairColor || `default`, outfitColor: loadout?.outfitColor || `default` };
      this.loadout = ld;
      if (
        ((this.mode = `select`),
        (this.selectSnap = !0),
        this.showroom?.id === e &&
          this.showroom?.kart === ld.kart &&
          this.showroom?.accessory === ld.accessory &&
          this.showroom?.hairColor === ld.hairColor && this.showroom?.outfitColor === ld.outfitColor)
      )
        return;
      this.removeShowroom();
      let t = B(le(e), ld);
      (t.root.position.copy(this.showroomAt),
        t.root.traverse((e) => (e.castShadow = !0)),
        this.scene.add(t.root),
        (this.showroom = { view: t, id: e, kart: ld.kart, accessory: ld.accessory }),
        this.fx.confetti(
          this.showroomAt.clone().setY(this.showroomAt.y + 2.6),
          10,
          0.6,
        ));
    }
    removeShowroom() {
      this.showroom &&= (this.scene.remove(this.showroom.view.root), void 0);
    }
    setTheme(mapId) {
      return this.loadCourse(mapId);
    }
    captureMapOverview(mapId) {
      this.loadCourse(mapId);
      const prevShowVis = this.showroomGroup?.visible ?? !0;
      if (this.showroomGroup) this.showroomGroup.visible = !1;
      if (this.showroom) this.showroom.view.root.visible = !1;
      const cam = this.cam.camera;
      const prevPos = cam.position.clone();
      const prevQuat = cam.quaternion.clone();
      const prevFov = cam.fov;
      const ov = this.track.def.overviewCam;
      cam.fov = 50;
      cam.position.set(ov.pos[0], ov.pos[1], ov.pos[2]);
      cam.lookAt(ov.look[0], ov.look[1], ov.look[2]);
      cam.updateProjectionMatrix();
      const lookV = new A(ov.look[0], ov.look[1], ov.look[2]);
      this.scenery.update(this.time, 0, lookV);
      this.renderer.render(this.scene, cam);
      const dataUrl = this.renderer.gl.domElement.toDataURL(`image/png`);
      cam.position.copy(prevPos);
      cam.quaternion.copy(prevQuat);
      cam.fov = prevFov;
      cam.updateProjectionMatrix();
      if (this.showroomGroup) this.showroomGroup.visible = prevShowVis;
      if (this.showroom) this.showroom.view.root.visible = !0;
      return dataUrl;
    }
    setSoloTeam(enabled = true) {
      this.netMode = enabled ? `team` : `normal`;
      this.teamMateId = null;
      this.remoteById.clear();
      this.netAiById.clear();
      this.disposeRope && this.disposeRope();
      this.soloPairs = null;
      for (const r of this.racers) r.team = null;
      if (!enabled || !this.player) return;
      // 나 + AI 1명이 0팀, 남은 AI끼리 2명씩 1팀·2팀… (AI는 원격 플레이어가 아니므로 그대로 직접 주행한다)
      const order = [this.player, ...this.racers.filter((r) => r !== this.player)];
      const pairs = [];
      for (let k = 0; k + 1 < order.length; k += 2) {
        const team = k / 2;
        order[k].team = team; order[k + 1].team = team;
        pairs.push({ a: order[k], b: order[k + 1], team, rope: null });
      }
      this.soloPairs = pairs;
    }
    startRace(e, t) {
      (this.removeShowroom(),
        this.spawn(le(e)),
        (this.mode = `playing`),
        (this.phase = `intro`),
        (this.phaseTime = 0),
        (this.raceTime = 0),
        (this.countdownShown = 4),
        (this.throttleSince = null),
        (this.resultTimer = -1),
        (this.resultsShown = !1),
        (this.finishedResult = void 0),
        (this.tutorial = t),
        (this.tutorialStep = t ? `drive` : `none`),
        (this.lastPlace = this.player.place),
        (this.cam.mode = `flyby`),
        this.cam.resetTime(),
        this.cam.snap());
      for (let e of this.scenery.startLights) e.material.color.set(`#3a2440`);
      (this.stopExternalBgm(), this.music.stop(), this.startLoops());
    }
    prepareOnlineRace(players, myId, mode, hostId) {
      if (!this.player) return false;
      this.netMode = mode === `team` ? `team` : mode === `random` ? `random` : `normal`;
      this.teamMateId = null;
      this.player.netFinishPlace = 0; this.player.finishPlace = 0; this.netMyId = myId;
      for (const racer of this.racers) {
        if (racer === this.player) continue;
        this.scene.remove(racer.view.root, racer.view.shadow, ...racer.trails.map(trail => trail.mesh));
        racer.kart.dispose();
        this.trick.delete(racer);
        this.launched.delete(racer);
      }
      this.racers = [this.player];
      this.ordered = [this.player];
      this.remoteById.clear();
      this.netAiById.clear();
      const own = players.find(player => player.id === myId);
      const seat = Number.isInteger(own?.seat) ? own.seat : 0;
      const slot = this.track.gridSlot(seat % I.race.racers);
      this.player.kart.teleport(slot.pos, slot.yaw);
      this.player.progress = me(slot.s, this.track.length);
      this.player.tracker = new Ve();
      this.track.locate(slot.pos, this.player.tracker);
      this.syncOnlinePlayers(players, myId, hostId);
      this.cam.snap();
      return true;
    }
    ensureLocalAi(n) {
      // 방장 화면에서 직접 주행하는 AI 레이서(다른 참가자에게는 서버가 위치를 전달해 원격 레이서로 보인다)
      let r = this.netAiById.get(n.id);
      const team = Number.isInteger(n.team) ? n.team : null;
      if (r) { r.team = team; return r; }
      const idx = Math.min(bt.length - 1, this.netAiById.size);
      r = new nt(200 + n.seat, le(n.character), !1, this.physics, this.track, this.track.gridSlot(n.seat % I.race.racers), bt[idx], {
        kart: n.kart || `default`,
        accessory: n.accessory || `none`,
      });
      r.trackCoins = 0;
      r.netAiId = n.id;
      r.team = team;
      r.aiUseShortcut = Math.random() < I.ai.shortcutChance[Math.min(4, idx)];
      this.scene.add(r.view.root, r.view.shadow, ...r.trails.map((trail) => trail.mesh));
      this.netAiById.set(n.id, r);
      this.racers.push(r);
      return r;
    }
    networkAi() {
      const total = this.track.length * I.race.laps, out = [];
      for (const [id, r] of this.netAiById)
        out.push({ id, x: r.position.x, z: r.position.z, vx: r.kart.velocity.x, vz: r.kart.velocity.z, heading: r.kart.yaw,
          progress: r.progress.finished ? 1 : Math.max(0, Math.min(1, r.progress.u / total)) });
      return out;
    }
    stepOnlineAiRopes(dt) {
      if (this.netMode !== `team` || this.mode !== `playing` || this.phase !== `racing`) return;
      for (const a of this.netAiById.values()) {
        if (!Number.isInteger(a.team) || a.finished || a.respawnTime > 0) continue;
        const b = this.racers.find((x) => x !== a && x.team === a.team);
        if (!b || b.finished || (b.respawnTime || 0) > 0) continue;
        if (a.progress.u > b.progress.u) continue; // 앞선 AI는 끌려가지 않고, 뒤처진 AI만 당겨진다
        const dx = b.position.x - a.position.x, dz = b.position.z - a.position.z;
        const dist = Math.hypot(dx, dz) || 0.001;
        const slack = dist - ROPE_SLACK;
        if (slack <= 0 || dist >= ROPE_PULL_DIST) continue;
        const nx = dx / dist, nz = dz / dist;
        const lv = a.kart.body.linvel();
        const rel = (b.kart.velocity.x - lv.x) * nx + (b.kart.velocity.z - lv.z) * nz;
        let pull = Math.min(slack, ROPE_MAX_PULL) * 3.4 + Math.max(-12, Math.min(12, rel)) * 0.9;
        pull = Math.max(0, Math.min(pull, 46));
        a.kart.body.setLinvel({ x: lv.x + nx * pull * dt, y: lv.y, z: lv.z + nz * pull * dt }, !0);
        const fwd = a.kart.forward;
        if (nx * fwd.x + nz * fwd.z > 0.3 && slack > 2.5) a.kart.boost(0.12, 1.1);
      }
    }
    syncOnlinePlayers(e, t, hostId) {
      const iAmHost = !!hostId && hostId === t;
      let n = new Set(e.filter((e) => e.id !== t && !(e.ai && iAmHost)).map((e) => e.id));
      for (const [aiId, r] of this.netAiById)
        if (!e.some((x) => x.id === aiId)) {
          this.scene.remove(r.view.root, r.view.shadow, ...r.trails.map((trail) => trail.mesh));
          r.kart.dispose();
          this.netAiById.delete(aiId);
          this.racers = this.racers.filter((x) => x !== r);
        }
      for (let [e, t] of this.remoteById)
        n.has(e) ||
          (this.scene.remove(
            t.view.root,
            t.view.shadow,
            ...t.trails.map((e) => e.mesh),
          ),
          t.kart.dispose(),
          this.remoteById.delete(e),
          (this.racers = this.racers.filter((e) => e !== t)));
      this.netMyId = t;
      {
        const own = e.find((x) => x.id === t);
        const ownTeam = Number.isInteger(own?.team) ? own.team : null;
        if (this.player) this.player.team = ownTeam;
        this.teamMateId = this.netMode === `team` && ownTeam !== null ? e.find((x) => x.id !== t && x.team === ownTeam)?.id || null : null;
        this.ropeColor = this.netMode === `team` && ownTeam !== null ? ROPE_COLORS[ownTeam % ROPE_COLORS.length] : null;
        if (this.rope && this.ropeColor) { this.rope.material.color.set(this.ropeColor); this.rope.material.emissive.set(this.ropeColor); }
      }
      for (let n of e) {
        if (n.id === t) {
          this.applyNetFinish(n.id, n.finishPlace);
          continue;
        }
        if (n.ai && iAmHost && !this.remoteById.has(n.id)) {
          this.ensureLocalAi(n);
          if (Number.isInteger(n.finishPlace) && n.finishPlace > 0) this.applyNetFinish(n.id, n.finishPlace);
          continue;
        }
        let remote = this.remoteById.get(n.id);
        if (remote) remote.team = Number.isInteger(n.team) ? n.team : null;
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
        if (remote) continue;
        let e = le(n.character),
          r = this.track.gridSlot(n.seat % I.race.racers),
          i = new nt(100 + n.seat, e, !1, this.physics, this.track, r, 0.8, {
            kart: n.kart || `default`,
            accessory: n.accessory || `none`,
          });
        ((i.isRemote = !0),
          (i.team = Number.isInteger(n.team) ? n.team : null),
          this.remoteById.set(n.id, i),
          this.racers.push(i),
          this.scene.add(
            i.view.root,
            i.view.shadow,
            ...i.trails.map((e) => e.mesh),
          ));
      }
      this.updateStandings();
    }
    applyNetFinish(id, place) {
      if (!Number.isInteger(place) || place < 1) return;
      const r = id === this.netMyId ? this.player : this.remoteById.get(id) || this.netAiById.get(id);
      if (!r) return;
      r.netFinishPlace = place;
      r.finishPlace = place;
      if (r !== this.player && !this.netAiById.has(id) && !r.progress.finished) r.progress = { ...r.progress, finished: true, finishTime: this.raceTime };
      this.updateStandings();
      this.refreshOnlineResult();
    }
    refreshOnlineResult() {
      const res = this.finishedResult;
      if (res && this.remoteById.size === 0) { if (this.soloPairs) this.buildTeamResult(res); return; }
      if (!res || this.remoteById.size === 0) return;
      const key = (row) => (row.racer?.netFinishPlace > 0 ? row.racer.netFinishPlace : Infinity);
      res.rows.sort((a, b) => key(a) - key(b) || a.time - b.time);
      res.rows.forEach((row, i) => (row.place = i + 1));
      const me = res.rows.find((row) => row.me);
      if (me) { res.place = me.place; this.player.finishPlace = me.place; }
      this.buildTeamResult(res);
    }
    buildTeamResult(res) {
      if (this.netMode === `team`) {
        const byTeam = new Map();
        for (const row of res.rows) {
          const tm = row.racer?.team;
          row.team = Number.isInteger(tm) ? tm : null;
          if (row.team === null) continue;
          const entry = byTeam.get(tm) || { team: tm, score: 0, places: [], characters: [], me: false };
          entry.score += row.place;
          entry.places.push(row.place);
          entry.characters.push(row.character);
          entry.me = entry.me || row.me;
          entry.estimated = entry.estimated || !!row.estimated;
          byTeam.set(tm, entry);
        }
        const teams = [...byTeam.values()].sort((a, b) => a.score - b.score || Math.min(...a.places) - Math.min(...b.places));
        teams.forEach((entry, i) => (entry.place = i + 1));
        res.teamResult = { teams, mine: teams.find((entry) => entry.me) || null };
      }
    }
    teamMateRacer() {
      return this.teamMateId ? this.remoteById.get(this.teamMateId) || this.netAiById.get(this.teamMateId) || null : null;
    }
    ensureRope() {
      if (this.rope) return this.rope;
      const color = this.ropeColor || ROPE_COLORS[0];
      const geo = new m(1, 1), beads = [], group = new p();
      const material = new P({ color, roughness: 0.4, flatShading: !0, emissive: color, emissiveIntensity: 0.35 });
      for (let k = 0; k < ROPE_BEADS; k += 1) {
        const bead = new F(geo, material);
        group.add(bead);
        beads.push(bead);
      }
      group.visible = !1;
      this.scene.add(group);
      return (this.rope = { group, beads, geo, material });
    }
    disposeRope() {
      if (this.otherRopes) {
        for (const rope of this.otherRopes.values()) { this.scene.remove(rope.group); rope.geo.dispose(); rope.material.dispose(); }
        this.otherRopes.clear();
      }
      if (this.soloPairs) for (const pair of this.soloPairs) {
        if (!pair.rope) continue;
        this.scene.remove(pair.rope.group);
        pair.rope.geo.dispose();
        pair.rope.material.dispose();
        pair.rope = null;
      }
      if (!this.rope) return;
      this.scene.remove(this.rope.group);
      this.rope.geo.dispose();
      this.rope.material.dispose();
      this.rope = null;
    }
    drawRope(rope, me, mate, dist, tension) {
      rope.group.visible = dist < ROPE_SNAP_DIST;
      if (!rope.group.visible) return;
      const sag = Math.max(0, ROPE_SLACK - dist) * 0.4;
      const ax = me.position.x, ay = me.position.y + 0.8, az = me.position.z;
      const bx = mate.position.x, by = mate.position.y + 0.8, bz = mate.position.z;
      rope.material.emissiveIntensity = 0.3 + tension * 0.7;
      const size = 0.16 + tension * 0.05;
      // 구슬이 서로 겹치도록 거리에 맞춰 개수와 크기를 정한다: 멀리 떨어져도 하나로 이어진 줄로 보인다
      const total = Math.hypot(bx - ax, by - ay, bz - az);
      const used = Math.max(12, Math.min(ROPE_BEADS, Math.ceil(total / 0.34) + 1));
      const spacing = total / (used - 1);
      const radius = Math.max(size, spacing * 0.62);
      rope.beads.forEach((bead, k) => {
        if (k >= used) { bead.visible = false; return; }
        bead.visible = true;
        const u = k / (used - 1);
        bead.position.set(ax + (bx - ax) * u, ay + (by - ay) * u - sag * 4 * u * (1 - u), az + (bz - az) * u);
        bead.scale.setScalar(radius);
      });
    }
    makeSoloRope(color) {
      const geo = new m(1, 1), beads = [], group = new p();
      const material = new P({ color, roughness: 0.4, flatShading: !0, emissive: color, emissiveIntensity: 0.35 });
      for (let k = 0; k < ROPE_BEADS; k += 1) {
        const bead = new F(geo, material);
        group.add(bead);
        beads.push(bead);
      }
      group.visible = !1;
      this.scene.add(group);
      return { group, beads, geo, material };
    }
    stepSoloRopes(dt) {
      const hidden = this.mode === `title` || this.mode === `select`;
      for (const pair of this.soloPairs) {
        const { a, b } = pair;
        if (!pair.rope) pair.rope = this.makeSoloRope(ROPE_COLORS[pair.team % ROPE_COLORS.length]);
        const rope = pair.rope;
        if (hidden) { rope.group.visible = !1; continue; }
        const dx = b.position.x - a.position.x, dz = b.position.z - a.position.z;
        const dist = Math.hypot(dx, dz) || 0.001;
        const slack = dist - ROPE_SLACK;
        const tension = Math.max(0, Math.min(1, slack / ROPE_MAX_PULL));
        this.drawRope(rope, a, b, dist, tension);
        const withPlayer = a === this.player || b === this.player;
        const live = this.mode === `playing` && this.phase === `racing` && !a.finished && !b.finished && a.respawnTime <= 0 && b.respawnTime <= 0 && !(withPlayer && this.autopilot) && dist < ROPE_PULL_DIST;
        if (!live || slack <= 0) continue;
        // 둘 다 이 화면에서 직접 계산하는 카트이므로 양쪽 모두에 같은 스프링 힘을 준다
        for (const [x, y, sign] of [[a, b, 1], [b, a, -1]]) {
          // 앞서가는 AI는 줄에 뒤로 끌려 멈추지 않는다: 뒤처진 쪽만 앞으로 당겨 따라잡게 한다(속도 조절은 driveAi에서)
          if (!x.isPlayer && x.progress.u > y.progress.u) continue;
          const nx = (dx / dist) * sign, nz = (dz / dist) * sign;
          const lv = x.kart.body.linvel();
          const rel = (y.kart.velocity.x - lv.x) * nx + (y.kart.velocity.z - lv.z) * nz;
          let pull = Math.min(slack, ROPE_MAX_PULL) * 3.4 + Math.max(-12, Math.min(12, rel)) * 0.9;
          pull = Math.max(0, Math.min(pull, 46));
          x.kart.body.setLinvel({ x: lv.x + nx * pull * dt, y: lv.y, z: lv.z + nz * pull * dt }, !0);
          const fwd = x.kart.forward;
          if (nx * fwd.x + nz * fwd.z > 0.3 && slack > 2.5) x.kart.boost(0.12, 1.1);
        }
      }
    }
    stepOtherPairRopes() {
      // 온라인 팀전: 내 팀 밖의 팀(AI끼리, 다른 사람끼리)도 줄로 이어져 보이게 그린다
      if (!this.otherRopes) this.otherRopes = new Map();
      const show = this.netMode === `team` && this.mode === `playing` && !!this.player;
      const groups = new Map();
      if (show) for (const r of this.racers) {
        if (!Number.isInteger(r.team) || r.team === this.player.team) continue;
        const list = groups.get(r.team) || [];
        list.push(r);
        groups.set(r.team, list);
      }
      for (const [team, rope] of this.otherRopes) if (!groups.has(team)) rope.group.visible = !1;
      for (const [team, list] of groups) {
        if (list.length < 2) continue;
        let rope = this.otherRopes.get(team);
        if (!rope) { rope = this.makeSoloRope(ROPE_COLORS[team % ROPE_COLORS.length]); this.otherRopes.set(team, rope); }
        const [a, b] = list;
        const dist = Math.hypot(b.position.x - a.position.x, b.position.z - a.position.z) || 0.001;
        this.drawRope(rope, a, b, dist, Math.max(0, Math.min(1, (dist - ROPE_SLACK) / ROPE_MAX_PULL)));
      }
    }
    stepRope(dt) {
      this.stepOtherPairRopes();
      this.netAiById.size && this.stepOnlineAiRopes(dt);
      if (this.soloPairs?.length && this.netMode === `team`) return this.stepSoloRopes(dt);
      const me = this.player, mate = this.teamMateRacer();
      if (this.netMode !== `team` || !me || !mate || this.mode === `title` || this.mode === `select`) {
        if (this.rope) this.rope.group.visible = !1;
        return;
      }
      const rope = this.ensureRope();
      const dx = mate.position.x - me.position.x, dz = mate.position.z - me.position.z;
      const dist = Math.hypot(dx, dz) || 0.001;
      const slack = dist - ROPE_SLACK;
      const tension = Math.max(0, Math.min(1, slack / ROPE_MAX_PULL));
      this.drawRope(rope, me, mate, dist, tension);
      const live = this.mode === `playing` && this.phase === `racing` && !me.finished && !mate.finished && me.respawnTime <= 0 && !this.autopilot && dist < ROPE_PULL_DIST;
      if (!live || slack <= 0) return;
      // 서로를 끌어당기는 스프링: 각자의 화면에서 내 카트에만 힘을 주고, 팀원 쪽도 똑같이 계산하므로 양쪽이 균형을 이룬다
      const nx = dx / dist, nz = dz / dist;
      const lv = me.kart.body.linvel();
      const rel = (mate.kart.velocity.x - lv.x) * nx + (mate.kart.velocity.z - lv.z) * nz;
      let pull = Math.min(slack, ROPE_MAX_PULL) * 3.4 + Math.max(-12, Math.min(12, rel)) * 0.9;
      pull = Math.max(0, Math.min(pull, 46));
      me.kart.body.setLinvel({ x: lv.x + nx * pull * dt, y: lv.y, z: lv.z + nz * pull * dt }, !0);
      // 팀원이 앞에 있어 끌려가는 쪽은 살짝 가속되어 따라잡을 수 있다
      const fwd = me.kart.forward;
      if (nx * fwd.x + nz * fwd.z > 0.3 && slack > 2.5) me.kart.boost(0.12, 1.1);
    }
    applyRemotePose(e, t) {
      let n = this.remoteById.get(e);
      if (!n) return;
      n.netTarget = { x: t.x, z: t.z, heading: t.heading, vx: t.vx || 0, vz: t.vz || 0, at: performance.now() };
    }
    playerUse(r) {
      const kind = r.item;
      if (!kind) return null;
      const mateRacer = this.teamMateRacer();
      const ord = mateRacer ? this.ordered.filter((x) => x !== mateRacer) : this.ordered,
        ix = ord.indexOf(r);
      const idOf = (x) => {
        for (const [id, v] of this.remoteById) if (v === x) return id;
        return null;
      };
      const ids = (list) => list.filter((x) => x && !x.finished).map(idOf).filter(Boolean);
      let targets = [];
      if (kind === `bee` || kind === `magnet`) targets = ids([ix > 0 ? ord[ix - 1] : null]);
      else if (kind === `swarm`) targets = ids([ix > 0 ? ord[ix - 1] : null, ix > 1 ? ord[ix - 2] : null]);
      else if (kind === `lightning` || kind === `frost` || kind === `dizzy`) targets = ids(ord.slice(0, Math.max(0, ix)));
      const used = this.items.use(r, ord);
      used && this.netUse && this.netUse(used, targets);
      return used;
    }
    applyRemoteItem(pid, kind, ids, myId) {
      const src = this.remoteById.get(pid);
      if (!src || !this.player || this.phase === `intro` || this.phase === `countdown`) return;
      const fromMate = !!this.teamMateId && pid === this.teamMateId;
      const list = fromMate ? [] : (ids || []).filter((i) => i !== myId).map((i) => this.remoteById.get(i) || this.netAiById.get(i)).filter(Boolean);
      const hitMe = !fromMate && (ids || []).includes(myId);
      this.items.applyRemote(src, kind, hitMe ? [this.player, ...list] : list, this.player, hitMe);
    }
    updateRemotes(dt) {
      const now = performance.now();
      for (const n of this.remoteById.values()) {
        const g = n.netTarget;
        if (!g) continue;
        const age = Math.min(0.25, (now - g.at) / 1000);
        const tx = g.x + g.vx * age, tz = g.z + g.vz * age;
        const cur = n.netCur || (n.netCur = { x: tx, z: tz, h: g.heading });
        const dx = tx - cur.x, dz = tz - cur.z;
        if (dx * dx + dz * dz > 900) { cur.x = tx; cur.z = tz; cur.h = g.heading; }
        else {
          const k = 1 - Math.exp(-dt * 14);
          cur.x += dx * k; cur.z += dz * k;
          let dh = g.heading - cur.h;
          dh = Math.atan2(Math.sin(dh), Math.cos(dh));
          cur.h += dh * k;
        }
        const loc = this.track.locate(new A(cur.x, n.position.y, cur.z), n.tracker);
        const h = loc.height;
        n.kart.teleport(new A(cur.x, h, cur.z), cur.h);
        if (this.phase === `racing` || this.phase === `done`) {
          const { state } = ge(n.progress, loc.mainS, this.track.length, this.raceTime);
          n.progress = state;
        }
        n.kart.velocity.set(g.vx, 0, g.vz);
        n.kart.speed = Math.hypot(g.vx, g.vz);
      }
    }
    skipIntro() {
      this.mode === `playing` &&
        this.phase === `intro` &&
        this.phaseTime > 0.4 &&
        (this.phaseTime = 99);
    }
    pause() {
      (this.mode === `playing` || this.mode === `ended`) &&
        ((this.mode = `paused`),
        this.audio.duck(0.6),
        this.engine?.silence(),
        this.squeal?.silence(),
        this.wind?.silence(),
        this.buzz?.silence());
    }
    resume() {
      this.mode === `paused` &&
        ((this.mode = this.resultsShown ? `ended` : `playing`),
        this.audio.duck(0));
    }
    toTitle() {
      (this.audio.duck(0), this.startAttract());
    }
    setQuality(e) {
      (this.renderer.applyQuality(e),
        this.scenery.setShadowMap(this.renderer.shadowMapSize),
        this.fx.setDensity(e === `low` ? 0.4 : e === `medium` ? 0.7 : 1));
    }
    startLoops() {
      (this.stopLoops(),
        this.audio.running &&
          ((this.engine = this.audio.loop(`tone`, `sawtooth`, `lowpass`)),
          (this.squeal = this.audio.loop(`noise`, `sine`, `bandpass`)),
          (this.wind = this.audio.loop(`noise`, `sine`, `lowpass`)),
          (this.buzz = this.audio.loop(`tone`, `square`, `bandpass`))));
    }
    stopLoops() {
      for (let e of [this.engine, this.squeal, this.wind, this.buzz]) e?.stop();
      this.engine = this.squeal = this.wind = this.buzz = void 0;
    }
    step(e) {
      if (this.mode === `paused`) return;
      if (((this.time += e), this.hitstop > 0)) {
        this.hitstop -= e;
        return;
      }
      if (this.mode === `select`) {
        this.phaseTime += e;
        return;
      }
      let t = this.phase === `racing` || this.phase === `done`;
      for (const racer of this.racers) racer.mapHazardHitCooldown = Math.max(0, (racer.mapHazardHitCooldown || 0) - e);
      ((this.phaseTime += e),
        this.mode === `playing` &&
          this.phase === `intro` &&
          ((this.input.consume(`confirm`) || this.input.consume(`item`)) &&
            this.skipIntro(),
          this.phaseTime > 3.2 &&
            ((this.phase = `countdown`),
            (this.phaseTime = 0),
            (this.cam.mode = `chase`),
            this.cam.snap(),
            this.tutorial && this.hooks.hint(`drive`))),
        this.mode === `playing` &&
          this.phase === `countdown` &&
          this.stepCountdown(),
        t && (this.raceTime += e));
      this.updateRemotes(e);
      this.stepRope(e);
      this.track.updateMovers && this.track.updateMovers(this.raceTime);
      this.stepMapHazards(e);
      let n = this.items.obstacles().concat(this.track.solids || []);
      for (let r of this.racers)
        if (![...this.remoteById.values()].includes(r)) {
          r.abilityCooldown = Math.max(0, r.abilityCooldown - e);
          r.abilityTime = Math.max(0, r.abilityTime - e);
          r.abilityFlash = Math.max(0, r.abilityFlash - e);
          if (r.respawnTime > 0) {
            r.respawnTime -= e;
            let t = this.track.respawn(r.tracker.loc);
            (r.kart.teleport(
              t.pos.setY(t.pos.y + (r.respawnTime > 0.3 ? 1.2 : 0)),
              t.yaw,
            ),
              (r.input = { throttle: 0, brake: 0, steer: 0, drift: !1 }));
            continue;
          }
          if (!t) r.input = { throttle: 0, brake: 0, steer: 0, drift: !1 };
          else if (r.isPlayer && !r.finished && !this.autopilot) {
            let t = this.input.axes,
              n = T.clamp(t.steer * (0.75 + this.sensitivity * 0.25), -1, 1),
              i =
                Math.abs(n) < Math.abs(this.playerSteer) ||
                n * this.playerSteer < 0
                  ? 12
                  : 7.5;
            ((this.playerSteer += T.clamp(n - this.playerSteer, -i * e, i * e)),
              (r.input = {
                throttle: t.throttle,
                brake: t.brake,
                steer: this.playerSteer,
                drift: this.input.held(`drift`),
              }),
              (this.cam.lookBack = this.input.held(`lookBack`)),
              this.input.consume(`ability`) && r.useAbility(this.racers, this),
              this.input.consume(`item`) &&
                this.playerUse(r) &&
                this.tutorial &&
                this.tutorialStep === `item` &&
                this.advanceTutorial(`shortcut`),
              this.launched.has(r) &&
                r.kart.airTime > 0.1 &&
                this.input.consume(`drift`) &&
                !this.trick.has(r) &&
                this.startTrick(r));
          } else this.driveAi(r, n, e);
          (r.isPlayer && !r.finished && (r.kart.speedScale = 1),
            r.envHazardTime > 0 && (r.envHazardTime = Math.max(0, r.envHazardTime - e)),
            r.envHazardTime > 0 && r.envHazardVisual && (() => {
              const forward = new A(Math.sin(r.kart.yaw), 0, Math.cos(r.kart.yaw));
              r.envHazardVisual.position.copy(r.position).addScaledVector(forward, 5);
              const fall = this.theme === `christmas` ? Math.max(1.1, (r.envHazardTime / 2.6) * 7) : this.theme === `candy` ? 1.0 : 1.6;
              r.envHazardVisual.position.y = r.position.y + fall;
              r.envHazardVisual.rotation.y += e * 2.2;
            })(),
            r.envHazardTime <= 0 && r.envHazardVisual && (this.scene.remove(r.envHazardVisual), r.envHazardVisual.geometry.dispose(), r.envHazardVisual.material.dispose(), r.envHazardVisual = null),
            r.envHazardTime > 0 && (r.kart.speedScale = Math.min(r.kart.speedScale, r.envHazardScale || 1)),
            this.mode === `playing` && this.phase === `racing` && !r.finished && !r.isRemote &&
              (() => {
                const course = this.theme || this.track.mapId;
                const u = Math.max(0, r.progress?.u || 0);
                const segment = Math.floor(u / 145);
                const trigger = course === `autumn` && segment % 5 === 1;
                if (trigger && r.envHazardSegment !== segment) {
                  r.envHazardSegment = segment;
                  r.envHazardTime = 2.6;
                  r.envHazardScale = 0.72;
                  if (r.isPlayer) {
                    if (r.envHazardVisual) this.scene.remove(r.envHazardVisual);
                    const geometry = course === `christmas` ? new HAZARD_CYLINDER(0, 1.25, 3.2, 9) : course === `candy` ? new HAZARD_CYLINDER(1.55, 1.55, 1.1, 10) : null;
                    const color = course === `christmas` ? `#9eeaff` : course === `autumn` ? `#ffab32` : `#ff63bd`;
                    if (geometry) {
                      const visual = new F(geometry, new P({ color, emissive: color, emissiveIntensity: 0.38, roughness: 0.32, metalness: 0.04 }));
                      visual.castShadow = true;
                      if (course === `christmas`) visual.rotation.z = Math.PI;
                      if (course === `candy`) visual.scale.set(1.4, 0.8, 1.25);
                      r.envHazardVisual = visual;
                      this.scene.add(visual);
                    }
                  }
                  if (course === `autumn`) {
                    this.fx.confetti(r.position, 30, 0.8, [`#ef7b32`, `#ffc34d`, `#b94f32`, `#ffe18a`]);
                    this.fx.ring(r.position, `#ffc34d`, 18, 3.5, 0.2);
                    if (r.isPlayer) this.sfxAt(`gustHit`, r.position, 0.9);
                  }
                }
              })(),
            this.applyAbilityEffects(r, e),
            r.kart.step(e, r.input, r.events));
        }
      (t || this.input.consume(`drift`), this.physics.step(e));
      for (let e of this.racers) {
        if ([...this.remoteById.values()].includes(e)) continue;
        e.kart.postStep(e.events);
        let n = this.track.locate(e.position, e.tracker);
        if (t) {
          let { state: t, events: r } = ge(
            e.progress,
            n.mainS,
            this.track.length,
            this.raceTime,
          );
          e.progress = t;
          if (this.phase === `racing` && !e.finished && e.mapHazardHitCooldown <= 0) {
            const hit = (this.mapHazards || []).find(hazard => {
              const dx = e.position.x - hazard.position.x, dz = e.position.z - hazard.position.z;
              const kind = hazard.userData.hazardKind;
              if (kind === `christmas` && (![`falling`, `landed`].includes(hazard.userData.phase) || Math.abs(e.position.y - hazard.position.y) > 3.1)) return false;
              if (kind === `autumn`) return false;
              return dx * dx + dz * dz < (hazard.userData.hazardRadius || 2.8) ** 2;
            });
            if (hit) {
              const kind = hit.userData.hazardKind || this.theme;
              e.mapHazardHitCooldown = 2.4;
              e.envHazardTime = Math.max(e.envHazardTime || 0, kind === `candy` ? 1.8 : 1.1);
              e.envHazardScale = kind === `candy` ? 0.42 : 0.52;
              if (kind === `christmas`) e.kart.stunTime = Math.max(e.kart.stunTime, 0.45);
              this.fx.ring(e.position, kind === `christmas` ? `#a8edff` : kind === `autumn` ? `#ffae38` : `#ff66b9`, 26, 5, 0.35);
              if (kind === `christmas`) this.fx.confetti(e.position.clone().add(new A(0, 2, 0)), 24, 0.7, [`#ffffff`, `#a8edff`, `#d8f7ff`]);
              else if (kind === `autumn`) this.fx.confetti(e.position, 28, 0.8, [`#ef7b32`, `#ffc34d`, `#b94f32`, `#ffe18a`]);
              else this.fx.goo(e.position, [`#ff70b5`, `#ffd65c`]);
              if (e.isPlayer) this.sfxAt(kind === `christmas` ? `icicleHit` : kind === `autumn` ? `gustHit` : `stickyHit`, e.position, 1);
            }
          }
          for (let t of r)
            this.onProgress(e, t.type, t.type === `lap` ? t.lap : 0);
        }
        ((e.position.y < n.height - 8 || n.distance > 18.9) &&
          this.startRespawn(e),
          this.handleEvents(e));
      }
      (this.kartContacts(),
        this.updateStandings(),
        this.items.step(e, this.racers, this.ordered),
        this.coins?.step(e, this.racers, this.time));
      for (let t of this.racers)
        (!t.isPlayer || t.finished || this.autopilot) && (this.aiItems(t, e), this.aiAbility(t, e));
      (this.player && t && this.playerChecks(e),
        this.resultTimer > 0 &&
          ((this.resultTimer -= e),
          this.resultTimer <= 0 &&
            this.finishedResult &&
            (this.remoteById.size > 0 && !(this.player.netFinishPlace > 0) && (this.resultHold = (this.resultHold || 0) + 1) < 120
              ? (this.resultTimer = 0.02)
              : ((this.resultHold = 0),
                (this.mode = `ended`),
                (this.resultsShown = !0),
                this.hooks.finished(this.finishedResult),
                this.stopExternalBgm(), this.music.start(Le)))),
        this.mode === `title` && this.attractStep(e),
        this.input.consume(`confirm`));
    }
    stepCountdown() {
      let e = I.race.countdown + 0.6 - this.phaseTime,
        t = Math.ceil(e),
        n = this.input.axes.throttle > 0.5;
      if (
        (n && this.throttleSince === null && (this.throttleSince = e),
        n || (this.throttleSince = null),
        t < this.countdownShown &&
          t >= 1 &&
          t <= 3 &&
          ((this.countdownShown = t),
          this.hooks.countdown(t),
          this.audio.play(`count`),
          this.scenery.startLights[3 - t].material.color.set(`#ff4f6d`)),
        e <= 0)
      ) {
        ((this.phase = `racing`),
          (this.phaseTime = 0),
          this.hooks.countdown(0),
          this.hooks.banner(`go`),
          this.audio.play(`go`));
        for (let e of this.scenery.startLights) e.material.color.set(`#62ff9a`);
        ((this.music.tempoScale = 1), this.theme === `christmas` ? this.playExternalBgm(`/audio/christmas-race.mp3`, CHRISTMAS_THEME) : (this.stopExternalBgm(), this.music.start(X)));
        let e = this.player;
        this.throttleSince !== null &&
          (this.throttleSince <= I.race.startBoostWindow
            ? (e.kart.boost(1.1, 1.1),
              this.hooks.toast(`toast.startBoost`),
              this.audio.play(`boost`),
              this.cam.punch(0.8))
            : this.throttleSince > I.race.stallBefore &&
              ((e.kart.stunTime = 0.7),
              this.hooks.toast(`toast.stall`),
              this.audio.play(`stall`)));
        for (let e of this.racers)
          !e.isPlayer &&
            Math.random() < 0.45 + (e.driver?.skill.skill ?? 0) * 0.3 &&
            e.kart.boost(0.9, 1.08);
        this.tutorial && this.hooks.hint(`drive`);
      }
    }
    driveAi(e, t, n) {
      let r = e.driver ?? this.playerDriver,
        i = e.kart,
        a = e.tracker.loc,
        o = a.path === `short`,
        s = this.track.main.delta(this.track.shortMap.start, a.s);
      if (
        (!e.shortRoute &&
          (o || (e.aiUseShortcut && a.path === `main` && s > -45 && s < 1)) &&
          ((e.shortRoute = !0), r.resetTracking()),
        e.shortRoute)
      ) {
        let t = this.track.short.closest(i.position),
          n = a.path === `main` && s > 34 && s < 200;
        (t.s > this.track.short.length - 4 || t.distance > 30 || n) &&
          ((e.shortRoute = !1), r.resetTracking());
      }
      let c = e.shortRoute ? this.track.short : this.track.main;
      if (
        ((e.aiStuck =
          Math.abs(i.speed) < 3 && this.phase === `racing`
            ? e.aiStuck + n
            : Math.max(0, e.aiStuck - n * 2)),
        e.aiStuck > 3.5)
      ) {
        ((e.aiStuck = 0), (e.shortRoute = !1), this.startRespawn(e));
        return;
      }
      let l = t.slice();
      for (let t of this.racers)
        t !== e &&
          t.position.distanceToSquared(i.position) < 400 &&
          l.push({ position: t.position, radius: 1.1, hazard: !1 });
      if (
        ((r.laneBias = 0), !e.item && e.roulette <= 0 && c === this.track.main)
      )
        for (let t of this.items.crates) {
          if (t.respawn > 0) continue;
          let n = t.pos.distanceTo(i.position);
          if (n < 34 && n > 4) {
            let n = this.track.main.closest(t.pos, e.tracker.hintMain);
            if (this.track.main.delta(a.s, n.s) > 0) {
              r.laneBias = (n.lateral - a.lateral) * 0.6;
              break;
            }
          }
        }
      let u = {
        position: i.position,
        yaw: i.yaw,
        speed: i.speed,
        maxSpeed: i.spec.maxSpeed * i.speedScale * (i.boostTime > 0 ? 1.25 : 1),
        turnRate: i.spec.turnRate,
        drifting: i.drifting,
        driftDir: i.driftDir,
        driftTier: i.driftTier,
        grounded: i.grounded,
      };
      e.input = r.update(n, c, u, l);
      let d = this.player && !this.player.finished ? this.player : null,
        f = e.isPlayer ? 0.96 : 0.955 + (e.driver?.skill.skill ?? 0.7) * 0.05;
      ((i.speedScale =
        d && !e.isPlayer ? f * fe(d.progress.u - e.progress.u) : f),
        (() => {
          if (e.isPlayer || !Number.isInteger(e.team)) return;
          const mate = this.racers.find((x) => x !== e && x.team === e.team);
          if (!mate || mate.finished) return;
          const lead = e.progress.u - mate.progress.u;
          if (lead > 16) i.speedScale *= Math.max(0.74, 1 - (lead - 16) * 0.012);
        })(),
        Math.abs(this.track.main.delta(0, a.s)) < 1 &&
          (e.aiUseShortcut =
            Math.random() <
            I.ai.shortcutChance[
              Math.floor((e.driver?.skill.skill ?? 0.7) * 4.9) % 5
            ]),
        this.launched.has(e) &&
          i.airTime > 0.15 &&
          i.airTime < 0.2 &&
          !this.trick.has(e) &&
          Math.random() < (e.driver?.skill.skill ?? 0.5) * 0.25 &&
          this.startTrick(e));
    }
    aiItems(e, t) {
      if (
        !e.item ||
        e.isRemote ||
        this.phase === `countdown` ||
        this.phase === `intro` ||
        ((e.aiItemDelay -= t), e.aiItemDelay > 0)
      )
        return;
      let n = e.tracker.loc,
        r = Math.random(),
        i = !1;
      switch (e.item) {
        case `shield`:
          i = !!this.items.beeFor(e) || r < t * 0.25;
          break;
        case `rocket`:
        case `pepper`: {
          let a =
              (n.path === `main`
                ? this.track.main
                : this.track.short
              ).maxCurvature(n.s, 40, 4) < 0.025,
            o =
              n.path === `short` &&
              n.s / this.track.short.length > 0.3 &&
              n.s / this.track.short.length < 0.5;
          i = (a && e.kart.speed > 14) || o || r < t * 0.05;
          break;
        }
        case `triple`:
        case `taffy`:
          i =
            this.racers.some(
              (t) =>
                t !== e &&
                e.progress.u - t.progress.u > 3 &&
                e.progress.u - t.progress.u < 18 &&
                Math.abs(t.tracker.loc.lateral - n.lateral) < 4,
            ) || r < t * 0.08;
          break;
        case `star`:
          i = !0;
          break;
        case `lightning`:
          i = this.ordered.indexOf(e) > 0;
          break;
        case `swarm`:
        case `magnet`:
        case `bee`: {
          let t = this.ordered.indexOf(e),
            n = t > 0 ? this.ordered[t - 1] : null;
          i = !!n && !n.finished && n.progress.u - e.progress.u < 160;
          break;
        }
        case `shockwave`:
          i = this.racers.some((o) => o !== e && !o.finished && o.position.distanceTo(e.position) < 14);
          break;
        case `frost`:
          i = this.ordered.indexOf(e) > 1;
          break;
        case `dizzy`:
          i = this.ordered.indexOf(e) > 0;
          break;
        case `rain`:
          i = this.ordered.indexOf(e) > 1;
          break;
        case `giant`:
        case `lucky`:
          i = !0;
          break;
        case `potion`:
          i = this.racers.some((o) => o !== e && !o.finished && o.position.distanceTo(e.position) < 8) || r < t * 0.1;
          break;
        case `spring`:
          i = e.kart.grounded && r < t * 0.12;
          break;
        case `feather`:
          i = r < t * 0.2;
          break;
      }
      i ? this.items.use(e, this.ordered) : (e.aiItemDelay = 0.3);
    }
    startTrick(e) {
      (this.trick.set(e, 0),
        e.bounce(-0.8),
        e.isPlayer && this.audio.play(`hop`, { rate: 1.4 }));
    }
    startRespawn(e) {
      e.respawnTime > 0 ||
        ((e.respawnTime = I.race.respawnSeconds),
        e.kart.cancelDrift(),
        this.fx.ring(e.position, `#ffffff`, 16, 6),
        e.isPlayer &&
          (this.audio.play(`respawn`), this.hooks.toast(`toast.respawn`)));
    }
    handleEvents(e) {
      let t = e.isPlayer,
        n = this.player ? e.position.distanceTo(this.player.position) < 45 : !1;
      for (let r of e.events)
        switch (r.type) {
          case `hop`:
            (e.bounce(-0.6), t && this.audio.play(`hop`));
            break;
          case `driftStart`:
            t &&
              this.tutorial &&
              this.tutorialStep === `drift` &&
              this.advanceTutorial(`driftRelease`);
            break;
          case `driftTier`:
            t &&
              (this.audio.play(`tier`, { rate: [1, 1, 1.25, 1.5][r.tier] }),
              this.input.rumble(0.1 * r.tier, 0.3, 80));
            break;
          case `driftEnd`:
            break;
          case `boost`:
            t &&
              (this.audio.play(r.source === `pad` ? `pad` : `boost`, {
                rate: r.source === `drift` ? 0.8 + r.seconds * 0.3 : 1,
              }),
              this.cam.punch(
                r.source === `drift` ? 0.3 + r.seconds * 0.35 : 0.5,
              ),
              this.input.rumble(0.3, 0.5, 160),
              r.source === `drift` &&
                this.tutorial &&
                this.tutorialStep === `driftRelease` &&
                this.advanceTutorial(`crate`));
            break;
          case `land`:
            (this.launched.delete(e),
              this.trick.get(e) !== void 0 &&
                (this.trick.delete(e),
                e.kart.boost(0.9, 1.1),
                t &&
                  (this.audio.play(`boost`),
                  this.hooks.toast(`toast.trick`),
                  this.cam.punch(0.5))),
              r.airTime > 0.35 &&
                (e.bounce(Math.min(2.5, r.impact * 0.12)),
                n && this.fx.landing(e.view.root.position, r.impact),
                t &&
                  (this.audio.play(`land`, {
                    gain: Math.min(1, r.impact / 10),
                  }),
                  this.cam.addTrauma(Math.min(0.35, r.impact * 0.025)),
                  this.input.rumble(0.5, 0.2, 120))));
            break;
          case `bump`: {
            let i = this.racers.find(
              (t) => t !== e && t.position.distanceTo(e.position) < 2.4,
            );
            (n &&
              r.strength > 5 &&
              this.fx.wallHit(
                e.position.clone().addScaledVector(r.normal, -0.8),
                r.normal,
              ),
              t &&
                (this.audio.play(
                  i ? `bump` : `wall`,
                  { gain: Math.min(1, r.strength / 12) },
                  0.12,
                ),
                this.cam.addTrauma(Math.min(0.4, r.strength * 0.03)),
                this.input.rumble(0.4, 0.4, 100)));
            break;
          }
          case `takeoff`:
            this.launched.add(e);
        }
      e.events.length = 0;
      let r = this.trick.get(e);
      r !== void 0 && this.trick.set(e, Math.min(1, r + 1 / 60 / 0.4));
    }
    kartContacts() {
      for (let e = 0; e < this.racers.length; e += 1)
        for (let t = e + 1; t < this.racers.length; t += 1) {
          let n = this.racers[e],
            r = this.racers[t];
          if (n.position.distanceTo(r.position) > 1.9) continue;
          if (n.shrinkTime > 0 || r.shrinkTime > 0 || n.flyTime > 0 || r.flyTime > 0) continue;
          let i = (e) =>
              +!!e.shielded +
              +(e.kart.boostPower > 1.15 && e.kart.boostTime > 0) +
              (e.giantTime > 0 ? 2 : 0),
            a = i(n),
            o = i(r);
          if (a === o) continue;
          let [s, c] = a > o ? [n, r] : [r, n];
          if (c.kart.spinTime > 0 || c.shielded) continue;
          let l = c.position.clone().sub(s.position).setY(0).normalize();
          (c.kart.impulse(l.multiplyScalar(9).add(new A(0, 4, 0))),
            c.kart.spinOut(0.7, 0.55),
            c.bounce(1),
            this.fx.ring(c.position, `#ffffff`, 12, 6),
            this.sfxAt(`bump`, c.position),
            c.isPlayer && (this.cam.addTrauma(0.5), this.hooks.hurt(`bee`)));
        }
    }
    onHit(e, t, n) {
      e.isPlayer
        ? (this.hooks.hurt(n),
          this.audio.play(`hitMe`),
          this.cam.addTrauma(0.75),
          (this.hitstop = 0.07),
          this.input.rumble(1, 0.8, 300))
        : t?.isPlayer &&
          (this.hooks.toast(n === `bee` ? `toast.beeHit` : `toast.taffyHit`, {
            name: `char.${e.character.id}.name`,
          }),
          (this.hitstop = 0.04));
    }
    onProgress(e, t, n) {
      if (t === `finish`) {
        ((e.finishPlace = this.racers.filter((e) => e.finished).length),
          e.isPlayer && this.onPlayerFinish());
        return;
      }
      e.isPlayer &&
        (n === I.race.laps
          ? (this.hooks.banner(`final`),
            this.audio.play(`finalLap`),
            (this.music.tempoScale = 1.08))
          : (this.hooks.banner(`lap`, { lap: n, laps: I.race.laps }),
            this.audio.play(`lap`)));
    }
    onPlayerFinish() {
      let e = this.player;
      ((this.phase = `done`),
        (this.cam.mode = `orbit`),
        this.cam.resetTime(),
        this.hooks.banner(`finish`, { place: e.finishPlace }),
        this.audio.play(e.finishPlace <= 3 ? `finish` : `lose`),
        this.stopExternalBgm(), this.music.stop(),
        this.fx.confetti(e.position.clone().setY(e.position.y + 2), 60, 1.4),
        (this.resultTimer = I.race.resultsDelay),
        this.hooks.hint(`none`),
        (this.tutorial = !1));
      let t = this.racers.map((e) => {
        let t = I.race.laps * this.track.length - e.progress.u,
          n = e.finished
            ? e.progress.finishTime
            : ce(this.raceTime, t, Math.max(16, e.kart.spec.maxSpeed * 0.82)),
          r = e.progress.lapTimes;
        return {
          place: 0,
          character: e.character.id,
          time: n,
          bestLap: r.length ? Math.min(...r) : 0,
          me: e.isPlayer,
          estimated: !e.finished,
          racer: e,
        };
      });
      (t.sort((e, t) => e.time - t.time),
        t.forEach((e, t) => (e.place = t + 1)));
      let n = t.find((e) => e.me);
      this.finishedResult = {
        rows: t,
        place: n.place,
        time: n.time,
        bestLap: n.bestLap,
        character: e.character.id,
        trackCoins: e.trackCoins || 0,
      };
      this.refreshOnlineResult();
    }
    playerChecks(e) {
      let t = this.player;
      t.place !== this.lastPlace &&
        this.phase === `racing` &&
        (this.phaseTime > 2 &&
          (this.hooks.placeChange(t.place < this.lastPlace),
          t.place < this.lastPlace && this.audio.play(`overtake`)),
        (this.lastPlace = t.place));
      let n = t.tracker.loc,
        r = (n.path === `main` ? this.track.main : this.track.short).at(
          n.s,
        ).tan,
        i = t.kart.forward,
        a = i.x * r.x + i.z * r.z < -0.4 && Math.abs(t.kart.speed) > 3;
      ((this.wrongTimer = a
        ? this.wrongTimer + e
        : Math.max(0, this.wrongTimer - e * 3)),
        (t.wrongWay = +(this.wrongTimer > 1.4)),
        this.tutorial &&
          ((this.hintTimer += e),
          this.tutorialStep === `drive` &&
            this.phase === `racing` &&
            this.phaseTime > 3 &&
            this.advanceTutorial(`drift`),
          this.tutorialStep === `shortcut` &&
            this.hintTimer > 7 &&
            this.advanceTutorial(`none`),
          this.tutorialStep === `crate` &&
            t.item &&
            this.advanceTutorial(`item`)),
        t.item &&
          !t.rouletteItem &&
          t.roulette <= 0 &&
          !t._announced &&
          ((t._announced = !0),
          this.hooks.itemReady(t.item),
          this.audio.play(`itemReady`)),
        t.item || (t._announced = !1));
    }
    advanceTutorial(e) {
      ((this.tutorialStep = e),
        (this.hintTimer = 0),
        this.hooks.hint(e),
        e === `none` && (this.tutorial = !1));
    }
    updateStandings() {
      let e = he(
        this.racers.map((e) => ({
          id: e.id,
          u: e.progress.u,
          finished: e.finished,
          finishTime: e.netFinishPlace > 0 ? e.netFinishPlace - 1e6 : e.progress.finishTime,
        })),
      );
      ((this.ordered = e.map((id) => this.racers.find((racer) => racer.id === id)).filter(Boolean)),
        this.ordered.forEach((e, t) => (e.place = t + 1)));
    }
    attractStep(e) {
      ((this.attractSwitch -= e),
        this.attractSwitch <= 0 &&
          ((this.attractSwitch = 7),
          (this.attractTarget =
            (this.attractTarget + 1 + Math.floor(Math.random() * 3)) %
            this.racers.length),
          this.cam.snap()));
      for (let e of this.racers)
        e.progress.lapsDone >= I.race.laps - 1 &&
          (e.progress = {
            ...e.progress,
            lapsDone: 0,
            u: e.progress.u - this.track.length * (I.race.laps - 1),
          });
    }
    render(e, t) {
      let n = Math.min(t, 0.05),
        r =
          this.mode === `title` ? this.racers[this.attractTarget] : this.player,
        i = this.cam.camera.position;
      for (let t of this.racers) {
        let r = t.position.distanceToSquared(i) < 12100;
        t.animate(e, n, this.time, this.fx, r);
        let a = t.respawnTime > 0 && Math.floor(this.time * 16) % 2 == 0;
        t.view.root.visible = !a;
        let o = this.trick.get(t);
        o !== void 0 &&
          (t.view.body.rotation.z += St(o) * Math.PI * 2 * (t.id % 2 ? 1 : -1));
      }
      if (
        (this.items.animate(n, this.time),
        this.track.updateVisuals(this.time),
        this.fx.update(this.mode === `paused` ? 0 : n),
        this.mode === `select`)
      ) {
        this.showroom &&
          ((this.showroom.view.root.rotation.y = this.time * 0.6),
          (this.showroom.view.head.rotation.y =
            Math.sin(this.time * 1.3) * 0.4),
          this.showroom.view.spinner &&
            (this.showroom.view.spinner.rotation.y += n * 14),
          this.showroom.view.haloMesh &&
            (this.showroom.view.haloMesh.position.y =
              1.12 + Math.sin(this.time * 4) * 0.05));
        let e = this.showroomAt.clone(),
          t = this.track.main.at(this.track.length - 60),
          r = t.right.clone().multiplyScalar(-1),
          i = e
            .clone()
            .add(new A(0, 1.55, 0))
            .addScaledVector(t.tan, -1.9),
          a = e
            .clone()
            .addScaledVector(r, -8.4)
            .addScaledVector(t.tan, -1.8)
            .add(new A(0, 3, 0));
        (this.selectSnap &&
          ((this.selectSnap = !1),
          this.cam.camera.position
            .copy(a)
            .addScaledVector(r, -3)
            .add(new A(0, 1.5, 0)),
          (this.cam.camera.fov = 48)),
          this.cam.camera.position.lerp(a, 1 - Math.exp(-4 * n)),
          this.cam.camera.lookAt(i),
          (this.cam.camera.fov +=
            (40 - this.cam.camera.fov) * (1 - Math.exp(-4 * n))),
          this.cam.camera.updateProjectionMatrix(),
          this.cam.snap());
      } else if (r) {
        let t = r.kart,
          i = r.view.root.position
            .clone()
            .setY(r.view.root.position.y + t.spec.rideHeight),
          a = t.velocity,
          o = Math.hypot(a.x, a.z) > 2 ? Math.atan2(a.x, a.z) : t.yaw;
        ((this.cam.reducedMotion = this.reducedMotion),
          this.mode !== `paused` &&
            this.cam.update(
              n,
              i,
              t.renderYaw(e),
              o,
              t.speed,
              t.boostTime > 0,
              !t.grounded,
              r.tracker.loc.height,
            ));
      }
      let a =
        this.mode === `select`
          ? this.showroomAt
          : (r?.position ?? this.track.main.at(0).pos);
      (this.scenery.update(this.time, n, a),
        this.mode !== `paused` &&
          this.fx.updateAmbient(n, this.cam.camera.position),
        this.updateAudio(),
        this.renderer.render(this.scene, this.cam.camera));
    }
    updateAudio() {
      let e = this.player;
      if (!e || this.mode !== `playing` || !this.engine) return;
      let t = e.kart,
        n = Math.abs(t.speed),
        r = t.boostTime > 0,
        i =
          55 +
          n * 5.2 +
          (r ? 24 : 0) +
          (this.phase === `countdown` && this.input.axes.throttle > 0.5
            ? 60 + Math.sin(this.time * 30) * 8
            : 0);
      (this.engine.set(
        i,
        0.05 + Math.min(0.06, n * 0.002) + (r ? 0.02 : 0),
        500 + n * 45 + (r ? 900 : 0),
      ),
        this.squeal?.set(
          0,
          t.drifting && t.grounded ? 0.05 + t.driftTier * 0.015 : 0,
          1600 + t.driftTier * 500,
          0,
          3,
        ),
        this.wind?.set(
          0,
          Math.min(0.08, n * 0.0025) * (r ? 1.6 : 1),
          300 + n * 40,
        ));
      let a = 0;
      for (let t of this.items.bees) {
        let n = t.pos.distanceTo(e.position);
        a = Math.max(a, Math.max(0, 1 - n / 50) * 0.06);
      }
      this.buzz?.set(210 + Math.sin(this.time * 40) * 8, a, 900, 0, 4);
    }
    sfxAt(e, t, n = 1) {
      let r = this.cam.camera,
        i = t.distanceTo(r.position);
      if (i > 80 || this.mode === `title`) return;
      let a = t.clone().sub(r.position).normalize(),
        o = new A(1, 0, 0).applyQuaternion(r.quaternion);
      this.audio.play(e, {
        gain: n * Math.max(0.15, 1 - i / 80),
        pan: a.dot(o) * 0.7,
      });
    }
    hud() {
      let e = this.player,
        t = e.kart;
      return {
        phase: this.phase,
        place: e.finished ? (e.netFinishPlace || e.finishPlace) : e.place,
        total: this.racers.length,
        lap: de(e.progress),
        laps: I.race.laps,
        time: e.finished ? e.progress.finishTime : this.raceTime,
        lastLap: e.progress.lapTimes[e.progress.lapTimes.length - 1] ?? 0,
        item: e.item,
        ability: abilityFor(e.character),
        abilityCooldown: e.abilityCooldown,
        abilityTime: e.abilityTime,
        abilityReady: e.abilityCooldown <= 0,
        rolling: e.roulette > 0,
        shield: e.shieldTime,
        driftTier: t.driftTier,
        driftCharge: t.driftCharge,
        drifting: t.drifting,
        speed: Math.abs(t.speed),
        boost: t.boostTime > 0,
        trackCoins: e.trackCoins || 0,
        wrongWay: e.wrongWay > 0,
        beeWarning: e.incomingBee > 0,
        map: this.racers.map((e) => ({
          x: e.position.x,
          z: e.position.z,
          color: e.character.ui,
          me: e.isPlayer,
          place: e.place,
        })),
        finished: e.finished,
        countdown:
          this.phase === `countdown`
            ? Math.max(0, I.race.countdown + 0.6 - this.phaseTime)
            : 0,
      };
    }
    networkPose() {
      let e = this.player;
      return {
        x: e.position.x,
        z: e.position.z,
        vx: e.kart.velocity.x,
        vz: e.kart.velocity.z,
        heading: e.kart.yaw,
      };
    }
    networkProgress() {
      let e = this.player;
      return e
        ? Math.max(
            0,
            Math.min(1, e.progress.u / (this.track.length * I.race.laps)),
          )
        : 0;
    }
  };
function St(e) {
  return e < 0.5 ? 2 * e * e : 1 - (-2 * e + 2) ** 2 / 2;
}
export { xt as Game };
