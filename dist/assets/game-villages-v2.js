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
      } else M = Math.max(r.maxFall, M + r.gravity * e);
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
      }
      return n;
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
    dropTrap(e) {
      let t = e.kart,
        n = t.forward,
        r = t.position.clone().addScaledVector(n, -2.6);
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
  Q = {
    from: [84, -22],
    via: [
      [74, -50, 0.4],
      [69, -82, 0.8],
    ],
    to: [55, -110],
  },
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
      half: 8,
      height: 0,
      distance: 0,
    };
  },
  He = new E(`#7b4b3f`),
  Ue = new E(`#724338`),
  We = new E(`#f4d9c8`),
  Ge = new E(`#ff5f8f`),
  Ke = new E(`#fff4f7`),
  qe = new E(`#ffe9c9`),
  Je = [`#ff7aa8`, `#7fe0ff`, `#ffd84d`, `#a78bff`, `#8ef0a0`].map(
    (e) => new E(e),
  ),
  Ye = new E(`#c98652`),
  Xe = new E(`#ffc9ea`),
  Ze = class {
    physics;
    main;
    short;
    group = new p();
    pads = [];
    ramps = [];
    itemSpots = [];
    fluff = { from: 0.36, to: 0.7 };
    shortMap;
    padMeshes = [];
    landmarks;
    shortBox = new y();
    chevron;
    constructor(e) {
      ((this.physics = e),
        (this.main = new U(
          Re.map(([e, t, n]) => ({ x: e, y: n, z: t })),
          { closed: !0, step: 1, halfWidth: 8 },
        )),
        this.main.length);
      let t = this.main.closest(new A(Q.from[0], 0, Q.from[1])).s,
        n = this.main.closest(new A(Q.to[0], 1, Q.to[1])).s,
        r = this.main.closest(new A(Q.via[0][0], 0, Q.via[0][1])),
        i = Math.sign(r.lateral) || 1,
        a = [
          this.main.pointAt(t - 20, i * 2.5),
          this.main.pointAt(t - 8, i * 6),
          this.main.pointAt(t + 4, i * 11.5),
          ...Q.via.map(([e, t, n]) => new A(e, n, t)),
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
        s = o(-72, -100);
      (this.ramps.push({ s: s + 9, length: 8, width: 7.2, lip: 1.35 }),
        this.pads.push({
          path: `main`,
          s: s + 1.5,
          lateral: 0,
          length: 5,
          width: 5.5,
        }),
        this.pads.push({
          path: `main`,
          s: o(10, -78),
          lateral: -3,
          length: 5,
          width: 4.5,
        }),
        this.pads.push({
          path: `main`,
          s: o(-150, -96),
          lateral: 3.5,
          length: 5,
          width: 4.5,
        }),
        this.pads.push({
          path: `short`,
          s: this.short.length * 0.25,
          lateral: 0,
          length: 5,
          width: 5,
        }));
      let c = (e, t = [-5.4, -1.8, 1.8, 5.4]) => {
        for (let n of t)
          this.itemSpots.push({
            pos: this.main.pointAt(e, n).add(new A(0, 1.1, 0)),
            path: `main`,
            mainS: this.main.wrap(e),
          });
      };
      (c(o(12, 0)), c(o(-30, -44)), c(o(-152, -118)));
      for (let e of [-1.6, 1.6]) {
        let t = this.short.length * 0.83;
        this.itemSpots.push({
          pos: this.short.pointAt(t, e).add(new A(0, 1.1, 0)),
          path: `short`,
          mainS: this.mapShort(t),
        });
      }
      (this.buildRoad(),
        this.buildShortcut(),
        this.buildWalls(),
        this.buildPads(),
        this.buildRamps(),
        this.buildStartLine());
      let l = s - 10;
      this.landmarks = {
        arch: this.main.pointAt(l),
        archYaw: this.main.yawAt(l),
        ramp: this.main.pointAt(this.ramps[0].s),
      };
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
        half: 8,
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
      let r = !1;
      for (let t of this.pads) {
        if (t.path !== e.path) continue;
        let n = (t.path === `main` ? this.main : this.short).delta(t.s, e.s);
        n >= -t.length / 2 &&
          n <= t.length / 2 &&
          Math.abs(e.lateral - t.lateral) < t.width / 2 &&
          (r = !0);
      }
      return { speedMul: t, gripMul: n, boostPad: r };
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
        t = $e(
          e,
          [
            { a: -10.4, b: -8, color: (e, t) => Qe(e, t) },
            {
              a: -8,
              b: -7.1,
              color: (e) => (Math.floor(e / 2) % 2 ? Ge : Ke),
              y: 0.03,
            },
            {
              a: -7.1,
              b: -0.18,
              color: (e, t) => ((e * 7 + t) % 5 == 0 ? Ue : He),
            },
            {
              a: -0.18,
              b: 0.18,
              color: (e) => (Math.floor(e / 3) % 2 ? We : He),
            },
            {
              a: 0.18,
              b: 7.1,
              color: (e, t) => ((e * 5 + t) % 7 == 0 ? Ue : He),
            },
            {
              a: 7.1,
              b: 8,
              color: (e) => (Math.floor(e / 2) % 2 ? Ke : Ge),
              y: 0.03,
            },
            { a: 8, b: 10.4, color: (e, t) => Qe(e + 3, t) },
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
        t = e.length,
        r = ze,
        i = (e) => {
          let n = (e * 2) / t;
          return n > this.fluff.from && n < this.fluff.to;
        },
        a = $e(
          e,
          [
            {
              a: -5.3,
              b: -4.6,
              color: (e) => (Math.floor(e / 2) % 2 ? Ge : Ke),
              y: 0.03,
            },
            {
              a: -4.6,
              b: 0,
              color: (e, t) => (i(e) ? (t % 2 ? Xe : new E(`#ffe0f3`)) : Ye),
            },
            {
              a: 0,
              b: r,
              color: (e, t) => (i(e) ? (t % 2 ? new E(`#ffe0f3`) : Xe) : Ye),
            },
            {
              a: r,
              b: 5.3,
              color: (e) => (Math.floor(e / 2) % 2 ? Ke : Ge),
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
          new P({ color: `#ffd3ee`, flatShading: !0, roughness: 1 }),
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
              y.y += 2;
              let b = new n().setFromUnitVectors(new A(0, 0, 1), g);
              this.physics.addStaticBox(y, new A(1, 6, _ + 0.5), b, 0, i);
              let x = d % 2 ? Ge : Ke;
              (et(e, t, m, h, l.right, p.right, u, x), d % 4 == 0 && r.push(m));
            }
          }
        };
      (o(this.main, $, (e) => this.insideShortFootprint(e, 1.2)),
        o(this.short, Be, (e) => this.insideMainFootprint(e, 1.6)));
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
    u = 0.95,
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
    constructor(e, t, n, r, i, a, o) {
      ((this.id = e), (this.character = t), (this.isPlayer = n));
      let s = L(t.stats);
      ((this.kart = new ke(r, s, a.pos, a.yaw, (e) =>
        i.surface(i.locate(e, this.tracker)),
      )),
        (this.view = B(t)),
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
        this.view.root.traverse((e) => {
          e.isMesh && e !== this.view.shield && (e.castShadow = !0);
        }));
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
    g = new lt(o);
  ((t.fog = new l(`#17123d`, 150, 560)), (t.background = new E(`#17123d`)));
  let v = new F(
    new h(900, 32, 16),
    new se({
      side: 1,
      depthWrite: !1,
      fog: !1,
      uniforms: {
        uSun: { value: new A(0.45, 0.35, -0.8).normalize() },
        uTop: { value: new A(.04, .10, .28) },
        uMid: { value: new A(.16, .08, .36) },
        uHorizon: { value: new A(.56, .08, .34) },
        uGlow: { value: new A(.2, .85, 1) }
      },
      vertexShader: `varying vec3 vDir; void main(){ vDir = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
      fragmentShader: `varying vec3 vDir; uniform vec3 uSun; uniform vec3 uTop; uniform vec3 uMid; uniform vec3 uHorizon; uniform vec3 uGlow;
        void main(){
          float h = clamp(vDir.y, -0.2, 1.0);
          vec3 top = uTop;
          vec3 mid = uMid;
          vec3 hor = uHorizon;
          vec3 col = mix(hor, mid, smoothstep(0.0, 0.25, h));
          col = mix(col, top, smoothstep(0.25, 0.9, h));
          float s = max(dot(normalize(vDir), uSun), 0.0);
          col += uGlow * (pow(s, 64.0) * 0.8 + pow(s, 6.0) * 0.12);
          gl_FragColor = vec4(col, 1.0);
        }`,
    }),
  );
  const hemisphere = new f(`#9beeff`, `#17113c`, 0.85);
  ((v.renderOrder = -10), t.add(v), t.add(hemisphere));
  let y = new e(`#ffb8e8`, 2.15);
  y.castShadow = !0;
  let S = y.shadow.camera;
  ((S.left = S.bottom = -48),
    (S.right = S.top = 48),
    (S.near = 10),
    (S.far = 220),
    (y.shadow.bias = -6e-4),
    (y.shadow.normalBias = 0.04),
    y.shadow.mapSize.set(c, c),
    t.add(y, y.target));
  let ee = new A(0.45, 0.8, -0.55).normalize(),
    C = new e(`#5ff4ff`, 0.72);
  (C.position.set(-0.6, 0.4, 0.8), t.add(C));
  let w = -270,
    D = -280,
    O = 3.4,
    k = new Float32Array(16588),
    ne = (e, t) => {
      let n =
          st(e * 0.012, t * 0.012) * 16 - 4 + st(e * 0.05 + 7, t * 0.05) * 2.5,
        r = e + 30,
        i = t + 80,
        a = Math.hypot(r * 0.85, i);
      n += T.smoothstep(a, 150, 260) * 26;
      for (let r of ct) {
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
  for (let e = 0; e <= 115; e += 1)
    for (let t = 0; t <= 142; t += 1) k[e * 143 + t] = ne(w + t * O, D + e * O);
  let re = [],
    ie = [],
    oe = new E(`#25205b`),
    ce = new E(`#38318d`),
    I = new E(`#a946a8`),
    le = new E(`#4c2b6c`),
    ue = new E(`#a5f7ff`),
    de = new E(`#7339b7`),
    L = new E(),
    fe = (e, t, n, r, i, a, o, s, c) => {
      re.push(e, o, t, n, s, r, i, c, a);
      let l = (e + n + i) / 3,
        u = (t + r + a) / 3,
        d = (o + s + c) / 3,
        f = st(l * 0.03, u * 0.03);
      (L.copy(oe).lerp(ce, T.clamp(f * 1.6 - 0.3, 0, 1)),
        f > 0.74 && L.lerp(I, 0.55),
        f < 0.25 && L.lerp(de, 0.35),
        d < -1.2 && L.copy(le),
        d > 16 && L.lerp(ue, T.clamp((d - 16) / 6, 0, 1)));
      let p = 0.94 + at(l, u) * 0.1;
      L.multiplyScalar(p);
      for (let e = 0; e < 3; e += 1) ie.push(L.r, L.g, L.b);
    };
  for (let e = 0; e < 115; e += 1)
    for (let t = 0; t < 142; t += 1) {
      let n = w + t * O,
        r = D + e * O,
        i = k[e * 143 + t],
        a = k[e * 143 + t + 1],
        o = k[(e + 1) * 143 + t],
        s = k[(e + 1) * 143 + t + 1];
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
    new P({ vertexColors: !0, flatShading: !0, roughness: 0.95 }),
  );
  ((me.receiveShadow = !0), t.add(me));
  let he = new F(new i(3e3, 3e3), new b({ color: `#110d2a` }));
  ((he.rotation.x = -Math.PI / 2), (he.position.y = 8), (he.renderOrder = -5));
  let ge = new F(new te(420, 1400, 48), new b({ color: `#281052` }));
  ((ge.rotation.x = -Math.PI / 2), ge.position.set(-30, 18, -80), t.add(ge));
  let _e = new P({
      color: `#86e3ff`,
      emissive: `#4fb7e6`,
      emissiveIntensity: 0.25,
      roughness: 0.12,
      metalness: 0.1,
      transparent: !0,
      opacity: 0.88,
      flatShading: !0,
    }),
    ve = [];
  for (let e of ct) {
    let n = new M(e.r * 1.25, 28, 0, Math.PI * 2),
      r = new F(n, _e);
    ((r.rotation.x = -Math.PI / 2),
      r.position.set(e.x, -1.05, e.z),
      (r.receiveShadow = !0),
      t.add(r),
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
          ct.some((t) => Math.hypot(e - t.x, o - t.z) < t.r * 1.2) ||
          (r(e, o, ne(e, o), i), (i += 1));
      }
      return i;
    },
    z = [
      `#ff6fa8`,
      `#ffb347`,
      `#7fd9ff`,
      `#b58cff`,
      `#ffe066`,
      `#6ff0b0`,
      `#ff8a7a`,
    ].map((e) => new E(e)),
    B = new ae(),
    V = new n(),
    H = new A(),
    U = new A(),
    be = new N(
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
    ((e.castShadow = !0), (e.receiveShadow = !0), t.add(e));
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
    t.add(Se));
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
    t.add(Ce));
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
    t.add(W));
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
  t.add(Te);
  let G = new p(),
    De = new P({
      color: `#fff3fa`,
      emissive: `#ffd9ec`,
      emissiveIntensity: 0.35,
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
    (e.position.set(-300 + d() * 560, 70 + d() * 50, -330 + d() * 420),
      (e.userData.speed = 1 + d() * 2),
      G.add(e));
  }
  t.add(G);
  let Oe = new p(),
    q = new F(
      new _(14, 2.5, 10, 36),
      new P({ color: `#e9a15e`, flatShading: !0, roughness: 0.7 }),
    ),
    J = new F(
      new _(14, 2.75, 10, 36, Math.PI * 1.02),
      new P({ color: `#ff7eb6`, flatShading: !0, roughness: 0.3 }),
    );
  ((J.position.z = 0.25), (J.rotation.z = -0.01), Oe.add(q, J));
  let ke = new j(0.22, 0.22, 0.9),
    Ae = new N(ke, new P({ flatShading: !0, roughness: 0.4 }), 90);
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
    t.add(Oe));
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
      new P({ color: `#ff5f8f` }),
      new P({ color: `#ff5f8f` }),
      new P({ color: `#ff5f8f` }),
      new P({ color: `#ff5f8f` }),
      new P({ map: Ne, roughness: 0.6 }),
      new P({ map: Ne, roughness: 0.6 }),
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
  t.add(je);
  let X = { mesh: new N(gt(), ye, 60), base: [], phase: [] },
    Ie = new P({ color: `#b98cff`, flatShading: !0, roughness: 0.7 }),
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
        t.add(o));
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
  ((X.mesh.count = Z), (X.mesh.castShadow = !0), t.add(X.mesh));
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
  let Be = o.main.closest(Re.pos),
    Ve = o.main.at(Be.s);
  const candyProps = [be, xe, Se, Ce, W, Te, Oe];
  if (
    (Le.position
      .copy(Ve.pos)
      .addScaledVector(Ve.right, Math.sign(Be.lateral) * -1 * ($ + 1.2) * -1),
    Le.position.copy(Re.pos).addScaledVector(Re.right, 0).add(new A()),
    Le.position.copy(
      o.main.pointAt(Be.s - 18, Math.sign(Be.lateral || 1) * ($ + 1.3)),
    ),
    (Le.rotation.y = o.main.yawAt(Be.s - 18) + Math.PI),
    Le.traverse((e) => (e.castShadow = !0)),
    t.add(Le),
    u)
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
        t.add(a), candyProps.push(a));
    }
  const themeScenery = createVillageThemes(t, o, me, ne, g, v, y, C, hemisphere, candyProps, G, ve, ge);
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
  };
}
// Visual-only map themes. Course samples, colliders, ramps and handling stay untouched.
function createVillageThemes(scene, track, terrain, heightAt, proximity, sky, sun, fill, hemi, candy, clouds, water, horizon) {
  const themes = {
    candy: { fog: '#17123d', sky: [[.04,.10,.28],[.16,.08,.36],[.56,.08,.34]], glow: [.2,.85,1], sun: '#ffb8e8', fill: '#5ff4ff', hemi: '#9beeff', ground: '#17113c', strength: 2.15, fillStrength: .72, cloud: '#fff3fa', terrain: ['#25205b','#38318d'], road: ['#7b4b3f','#724338','#ff5f8f','#fff4f7','#f4d9c8','#c98652','#ffc9ea','#38318d'], horizon: '#281052', water: '#86e3ff' },
    christmas: { fog: '#b9d7eb', sky: [[.16,.40,.64],[.50,.73,.88],[.83,.92,1]], glow: [1,.87,.64], sun: '#fff1d4', fill: '#a8d8ff', hemi: '#e4f4ff', ground: '#7b94ad', strength: 2.4, fillStrength: .8, cloud: '#ffffff', terrain: ['#f5fbff','#bddbe9'], road: ['#657a8b','#5a7084','#bf304b','#f6fbff','#f6fbff','#9aafba','#eaf7ff','#a2bdcc'], horizon: '#dceef7', water: '#b8eafa' },
    autumn: { fog: '#f3bd78', sky: [[.25,.55,.71],[.81,.72,.48],[1,.76,.43]], glow: [1,.76,.37], sun: '#ffd19a', fill: '#b4d2e1', hemi: '#ffe5ba', ground: '#775932', strength: 2.25, fillStrength: .48, cloud: '#fff4de', terrain: ['#b6a34f','#87783b'], road: ['#805139','#714632','#c96e2d','#ffe0a1','#ffdb91','#aa7c45','#cfaa64','#9c893e'], horizon: '#b69458', water: '#77c9b4' },
    cloud: { fog: '#d4edff', sky: [[.23,.63,.95],[.48,.79,1],[.88,.96,1]], glow: [1,1,.91], sun: '#fff9e6', fill: '#c1e8ff', hemi: '#ffffff', ground: '#91bbd8', strength: 2.15, fillStrength: .75, cloud: '#ffffff', terrain: ['#eaf7ff','#bedff0'], road: ['#91bcd8','#82abc9','#62bde9','#ffffff','#ffffff','#b7d7e8','#f1faff','#cfe6f3'], horizon: '#e6f5ff', water: '#ecfaff' }
  };
  const groups = new Map(), palettes = new Map(), rng = it(20261213);
  const terrainColor = terrain.geometry.getAttribute('color');
  const originalTerrain = new Float32Array(terrainColor.array);
  const roadSources = track.group.children.slice(0, 2).filter(mesh => mesh.geometry?.getAttribute('color')).map(mesh => ({ mesh, attr: mesh.geometry.getAttribute('color'), original: new Float32Array(mesh.geometry.getAttribute('color').array) }));
  const originalRoadColors = [He, Ue, Ge, Ke, We, Ye, Xe];
  const tempColor = new E(), tempMix = new E();
  const sharedGeo = {
    box: new j(1, 1, 1), roundhouse: new r(.5, .5, 1, 12), ball: new h(1, 10, 7), foliage: new m(1, 1),
    cone: new r(0, 1, 1, 9), roof: new r(0, 1, 1, 4), trunk: new r(.8, 1, 1, 7),
    leaf: new m(1, 0), arch: new _(1, .075, 7, 44, Math.PI)
  };
  const normal = new P({ color: '#ffffff', flatShading: true, roughness: .88 });
  const glow = new P({ color: '#ffffff', emissive: '#ffe6a1', emissiveIntensity: .55, roughness: .45 });
  const matrix = new ae(), position = new A(), rotation = new n(), scale = new A(), euler = new s();
  const particles = new N(new h(.11, 4, 3), new b({ color: '#ffffff', transparent: true, opacity: .82, depthWrite: false }), 100);
  particles.frustumCulled = false;
  particles.visible = false;
  particles.name = 'theme-weather';
  scene.add(particles);
  const particleSeeds = Array.from({ length: 100 }, () => [rng() * 110 - 55, rng() * 35, rng() * 110 - 55, rng() * Math.PI * 2]);
  let current = 'candy';

  function build(id) {
    const root = new p(), batches = new Map(), rand = it(id === 'christmas' ? 1248 : id === 'autumn' ? 7431 : 4265);
    root.name = 'village-' + id;
    function part(kind, x, y, z, sx, sy, sz, color, yaw = 0, tilt = 0, lit = false) {
      const key = kind + (lit ? '-lit' : '');
      let batch = batches.get(key);
      if (!batch) batches.set(key, batch = { kind, lit, entries: [] });
      batch.entries.push([x, y, z, sx, sy, sz, color, yaw, tilt]);
    }
    function puff(x, y, z, size, color = '#ffffff') {
      for (let i = 0; i < 5; i++) part('ball', x + (i - 2) * size * .68, y + Math.sin(i * 1.7) * size * .18, z + (i % 2) * size * .3, size, size * (.55 + (i % 2) * .15), size * .85, color);
    }
    function tree(x, z, size) {
      const y = heightAt(x, z);
      if (id === 'christmas') {
        part('trunk', x, y + size * .23, z, size * .16, size * .46, size * .16, '#6d493b');
        for (let k = 0; k < 3; k++) {
          const width = size * (.46 - k * .105), cy = y + size * (.43 + k * .22);
          part('cone', x, cy, z, width, size * .68, width, k % 2 ? '#246b58' : '#185440');
          part('cone', x, cy + size * .13, z, width * .84, size * .43, width * .84, '#f1fbff');
        }
        if (size > 9) {
          part('foliage', x, y + size * 1.09, z, .65, .95, .65, '#ffd87b', 0, 0, true);
          for (let k = 0; k < 6; k++) {
            const angle = k * 2.4, cy = y + size * (.4 + k * .06), rad = size * (.36 - k * .026);
            part('ball', x + Math.cos(angle) * rad, cy, z + Math.sin(angle) * rad, .29, .29, .29, k % 2 ? '#ffd366' : '#ec5275', 0, 0, true);
          }
        }
      } else {
        part('trunk', x, y + size * .32, z, size * .12, size * .64, size * .12, '#71472f');
        const colors = ['#e97a24', '#f2b92e', '#c95022', '#f6cd54', '#d58c25'];
        for (let k = 0; k < 3; k++) part('foliage', x + Math.cos(k * 2.4) * size * .2, y + size * (.67 + (k % 2) * .16), z + Math.sin(k * 2.4) * size * .2, size * .40, size * .44, size * .39, colors[Math.floor(rand() * colors.length)], k);
      }
    }
    function present(x, y, z, size, color) {
      part('box', x, y + size * .5, z, size, size, size, color);
      part('box', x, y + size * .51, z, size * 1.03, size * 1.03, size * .16, '#ffe3a2');
      part('box', x, y + size * .51, z, size * .16, size * 1.04, size * 1.03, '#ffe3a2');
      for (const side of [-1, 1]) part('ball', x + side * size * .18, y + size * 1.09, z, size * .22, size * .12, size * .12, '#ffe3a2');
    }
    function pumpkin(x, y, z, size) {
      part('ball', x, y + size * .46, z, size * .62, size * .48, size * .59, '#ed8629');
      for (const side of [-1, 1]) part('ball', x + side * size * .29, y + size * .45, z, size * .30, size * .43, size * .51, '#e07422');
      part('trunk', x, y + size * 1.02, z, size * .11, size * .30, size * .11, '#526337', .3, .2);
    }
    function house(x, z, size, index, floating = false) {
      const y = heightAt(x, z) + (floating ? 8 + index % 3 * 2 : 0), cloud = id === 'cloud';
      const wall = cloud ? ['#fff9e7','#f4fbff','#e4f0ff'][index % 3] : id === 'christmas' ? ['#b44c4f','#e5c18e','#658f91'][index % 3] : ['#e7ba7a','#f3d29a','#ba7d51'][index % 3];
      if (cloud) puff(x, y - size * .3, z, size * .72);
      part(cloud ? 'roundhouse' : 'box', x, y + size * .47, z, size, size * .94, size * .82, wall);
      part(cloud ? 'cone' : 'roof', x, y + size * 1.17, z, size * (cloud ? 1.14 : 1.05), size * .74, size * (cloud ? .95 : 1.05), cloud ? ['#75b8e6','#b3a2df','#7fcee1'][index % 3] : id === 'christmas' ? '#effaff' : '#8d492d', cloud ? 0 : Math.PI / 4);
      if (cloud) part('foliage', x, y + size * 1.62, z, size * .09, size * .18, size * .09, '#f8d475', 0, 0, true);
      else {
        part('box', x + size * .43, y + size * 1.15, z + size * .15, size * .18, size * .80, size * .22, '#8c5a48');
        part('box', x + size * .43, y + size * 1.57, z + size * .15, size * .23, size * .1, size * .27, id === 'christmas' ? '#ffffff' : '#aa7651');
      }
      part('box', x, y + size * .29, z + size * .423, size * .24, size * .58, size * .06, cloud ? '#8daed2' : '#6d4838');
      for (const side of [-1, 1]) {
        part('box', x + side * size * .29, y + size * .60, z + size * .43, size * .21, size * .27, size * .065, '#ffe4a3', 0, 0, true);
        part('box', x + side * size * .29, y + size * .60, z + size * .47, size * .027, size * .28, size * .02, '#f7f0d6');
      }
      part('box', x + size * .512, y + size * .60, z, size * .04, size * .24, size * .30, '#ffe4a3', 0, 0, true);
      if (id === 'christmas') {
        present(x + size * .8, y, z + size * .5, size * .29, '#cc3d59');
        present(x + size * 1.03, y, z + size * .3, size * .22, '#418b70');
      } else if (id === 'autumn') {
        pumpkin(x + size * .8, y, z + size * .45, size * .38);
        pumpkin(x + size * 1.12, y, z + size * .35, size * .25);
      }
    }

    // Close roadside scenery is distributed along the entire existing course.
    for (let k = 0; k < 100; k++) {
      const sample = track.main.at(k / 100 * track.length), side = k % 2 ? 1 : -1;
      const at = sample.pos.clone().addScaledVector(sample.right, side * (17 + rand() * 13));
      if (proximity.query(at.x, at.z, 4).d < 4) continue;
      if (id === 'cloud') {
        if (k % 3 === 0) puff(at.x, heightAt(at.x, at.z) + .2, at.z, 3.3 + rand() * 2.4, k % 2 ? '#ffffff' : '#eaf8ff');
        if (k % 8 === 0) house(at.x, at.z, 4 + rand() * 1.5, k, true);
      } else {
        tree(at.x, at.z, 7 + rand() * 6);
        if (k % 4 === 0) {
          const dx = at.x + 2.5, dz = at.z + 2.5;
          if (id === 'autumn') pumpkin(dx, heightAt(dx, dz), dz, 1.1 + rand());
          else present(dx, heightAt(dx, dz), dz, 1.2 + rand(), k % 2 ? '#dc4869' : '#3d9276');
        }
      }
    }
    // Dense little villages remain visible from the intro flyby and chase camera.
    for (let k = 0; k < 24; k++) {
      const sample = track.main.at((k + .35) / 24 * track.length), side = k % 2 ? 1 : -1;
      const at = sample.pos.clone().addScaledVector(sample.right, side * (32 + rand() * 12));
      if (proximity.query(at.x, at.z, 4).d > 10) house(at.x, at.z, 5.5 + rand() * 2.5, k, id === 'cloud');
    }
    if (id === 'cloud') {
      // Elevated cloud-island hamlets and tall white cloud banks silhouette the skyline.
      for (let k = 0; k < 22; k++) {
        const angle = k / 22 * Math.PI * 2, x = -30 + Math.cos(angle) * (165 + rand() * 40), z = -75 + Math.sin(angle) * (150 + rand() * 30);
        puff(x, 32 + k % 4 * 10, z, 10 + rand() * 8);
        if (k % 3 === 0) house(x, z, 6 + rand() * 3, k, true);
      }
    } else {
      for (let k = 0; k < 70; k++) {
        const x = -220 + rand() * 400, z = -235 + rand() * 315, distance = proximity.query(x, z, 4).d;
        if (distance > 15 && distance < 100) tree(x, z, 9 + rand() * 7);
      }
      if (id === 'christmas') {
        const sample = track.main.at(track.length - 38), at = sample.pos.clone().addScaledVector(sample.right, -19), base = heightAt(at.x, at.z);
        for (let k = 0; k < 3; k++) part('ball', at.x, base + [1.2, 2.9, 4.2][k], at.z, [1.55, 1.18, .8][k], [1.4, 1.05, .77][k], [1.55, 1.18, .8][k], '#ffffff');
        part('trunk', at.x, base + 5, at.z, .9, .9, .9, '#33445c');
        part('trunk', at.x, base + 4.55, at.z, 1.2, .14, 1.2, '#33445c');
        part('box', at.x, base + 3.66, at.z, 2.5, .32, 2.4, '#d74966');
        part('cone', at.x, base + 4.2, at.z + .9, .22, .8, .22, '#f2a14a', 0, Math.PI / 2);
      }
    }

    // Replace the candy-donut landmark with a theme-specific gateway, same clear span.
    const gatewayStart = new Map([...batches].map(([key, batch]) => [key, batch.entries.length]));
    const arch = new p();
    arch.position.copy(track.landmarks.arch);
    arch.rotation.y = track.landmarks.archYaw;
    const gatewayColor = id === 'christmas' ? '#215d50' : id === 'autumn' ? '#885b34' : '#ffffff';
    for (const side of [-1, 1]) {
      part('trunk', side * 13.4, 7.5, 0, 1.05, 15, 1.05, gatewayColor);
      part('ball', side * 13.4, 15, 0, 1.7, 1.7, 1.7, id === 'autumn' ? '#edaa35' : '#ffffff');
    }
    part('box', 0, 15.4, 0, 28.6, 1.7, 1.4, gatewayColor);
    if (id === 'cloud') {
      const colors = ['#efafc4','#ffd994','#b8e2bc','#9bd3ef','#bdb7ec'];
      for (let k = 0; k < colors.length; k++) part('arch', 0, 15.5, 0, 13 - k * .63, 7 - k * .45, 1, colors[k]);
      puff(-13.4, 14.7, 0, 2.6); puff(13.4, 14.7, 0, 2.6);
    } else {
      for (let k = -6; k <= 6; k++) {
        if (id === 'christmas') part('ball', k * 2.05, 16.55, 0, .38, .38, .38, k % 2 ? '#ffd878' : '#ec6b83', 0, 0, true);
        else part('foliage', k * 2.05, 16.7, 0, 1.65, 1.7, 1.2, k % 2 ? '#f5be39' : '#e17a27');
      }
    }
    // Bake the gateway's entries separately so all transforms above remain local to it.
    for (const [key, batch] of batches) {
      const boundary = gatewayStart.get(key) || 0;
      const body = batch.entries.slice(0, boundary), gate = batch.entries.slice(boundary);
      for (const [list, parent] of [[body, root], [gate, arch]]) {
        if (!list.length) continue;
        const mesh = new N(sharedGeo[batch.kind], batch.lit ? glow : normal, list.length);
        mesh.castShadow = batch.kind !== 'arch'; mesh.receiveShadow = true;
        for (let k = 0; k < list.length; k++) {
          const [x, y, z, sx, sy, sz, color, yaw, tilt] = list[k];
          matrix.compose(position.set(x, y, z), rotation.setFromEuler(euler.set(0, yaw, tilt)), scale.set(sx, sy, sz));
          mesh.setMatrixAt(k, matrix); mesh.setColorAt(k, tempColor.set(color));
        }
        mesh.instanceMatrix.needsUpdate = true;
        parent.add(mesh);
      }
    }
    const signCanvas = document.createElement('canvas'); signCanvas.width = 512; signCanvas.height = 96;
    const ctx = signCanvas.getContext('2d');
    ctx.fillStyle = id === 'cloud' ? '#6eacd2' : id === 'autumn' ? '#684227' : '#1c5149'; ctx.fillRect(0, 0, 512, 96);
    ctx.font = '900 48px "Noto Sans KR", sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#fff4cf';
    ctx.fillText(id === 'christmas' ? '눈꽃 마을' : id === 'autumn' ? '단풍 마을' : '구름 마을', 256, 50);
    const texture = new ie(signCanvas); texture.colorSpace = o;
    const sign = new F(new j(10, 2, .35), new P({ map: texture, roughness: .7 }));
    sign.position.set(0, 15.5, .9); arch.add(sign); root.add(arch);
    scene.add(root); groups.set(id, root);
    return root;
  }

  function palette(id) {
    if (palettes.has(id)) return palettes.get(id);
    const config = themes[id], low = new E(config.terrain[0]), high = new E(config.terrain[1]);
    const colors = new Float32Array(originalTerrain.length), pos = terrain.geometry.getAttribute('position');
    for (let k = 0; k < colors.length; k += 9) {
      const vertex = k / 3, x = pos.getX(vertex), z = pos.getZ(vertex), y = pos.getY(vertex);
      tempMix.copy(low).lerp(high, st(x * .025, z * .025) * .8).multiplyScalar(.94 + at(x, z) * .1);
      if (id === 'christmas' && y > 12) tempMix.lerp(low, .7);
      for (let v = 0; v < 3; v++) colors.set([tempMix.r, tempMix.g, tempMix.b], k + v * 3);
    }
    const road = roadSources.map(({ original }) => {
      const arr = new Float32Array(original.length), choices = config.road.map(c => new E(c));
      for (let k = 0; k < arr.length; k += 3) {
        let match = 7;
        for (let c = 0; c < originalRoadColors.length; c++) {
          const col = originalRoadColors[c];
          if (Math.abs(original[k] - col.r) + Math.abs(original[k + 1] - col.g) + Math.abs(original[k + 2] - col.b) < .025) { match = c; break; }
        }
        const color = choices[match]; arr.set([color.r, color.g, color.b], k);
      }
      return arr;
    });
    const result = { colors, road }; palettes.set(id, result); return result;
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
      terrainColor.array.set(colors ? colors.colors : originalTerrain); terrainColor.needsUpdate = true;
      roadSources.forEach(({ attr, original }, index) => { attr.array.set(colors ? colors.road[index] : original); attr.needsUpdate = true; });
      scene.background.set(config.fog); scene.fog.color.set(config.fog);
      scene.fog.near = id === 'christmas' ? 120 : 150; scene.fog.far = id === 'christmas' ? 490 : 560;
      for (let k = 0; k < 3; k++) sky.material.uniforms[['uTop','uMid','uHorizon'][k]].value.set(...config.sky[k]);
      sky.material.uniforms.uGlow.value.set(...config.glow);
      sun.color.set(config.sun); sun.intensity = config.strength;
      fill.color.set(config.fill); fill.intensity = config.fillStrength;
      hemi.color.set(config.hemi); hemi.groundColor.set(config.ground); hemi.intensity = id === 'candy' ? .85 : 1.1;
      clouds.children.forEach(group => group.children.forEach(mesh => { mesh.material.color.set(config.cloud); mesh.material.emissive.set(id === 'candy' ? '#ffd9ec' : '#ffffff'); mesh.material.emissiveIntensity = id === 'candy' ? .35 : .1; }));
      horizon.material.color.set(config.horizon);
      for (const mesh of water) { mesh.visible = id !== 'cloud'; mesh.material.color.set(config.water); mesh.material.emissive.set(id === 'candy' ? '#4fb7e6' : config.water); }
      particles.visible = id === 'christmas' || id === 'autumn';
      particles.material.color.set(id === 'autumn' ? '#ffcf66' : '#ffffff');
      current = id;
      return id;
    },
    update(time, dt, target) {
      if (!particles.visible) return;
      for (let k = 0; k < particleSeeds.length; k++) {
        const seed = particleSeeds[k], fall = current === 'christmas' ? 2.3 : 1.4;
        const y = ((seed[1] - time * fall) % 35 + 35) % 35;
        matrix.compose(position.set(target.x + seed[0] + Math.sin(time * .6 + seed[3]) * 2, target.y + y - 3, target.z + seed[2]), rotation.setFromEuler(euler.set(time * .25, seed[3], time * .3)), scale.set(current === 'autumn' ? 1.8 : 1, current === 'autumn' ? .5 : 1, 1));
        particles.setMatrixAt(k, matrix);
      }
      particles.instanceMatrix.needsUpdate = true;
    }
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
    (t.font = `900 64px Sora, "Noto Sans KR", sans-serif`),
    (t.textAlign = `center`),
    (t.textBaseline = `middle`),
    (t.lineWidth = 12),
    (t.strokeStyle = `#2b1a2e`),
    (t.lineJoin = `round`),
    t.strokeText(`네온 스낵 랠리`, 512, 66),
    (t.fillStyle = `#a5f7ff`),
    t.fillText(`네온 스낵 랠리`, 512, 66));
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
    e.register(`stall`, (e) => e.tone(160, 50, 0.5, `sawtooth`, 0.12)));
}
var bt = [0.92, 0.84, 0.76, 0.68, 0.6],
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
    fx;
    items;
    music;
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
    launched = new Set();
    resultsShown = !1;
    playerDriver = new be({ skill: 0.8, lane: 0, bravery: 0.6, wobble: 0 });
    constructor(e, t, n, i, a, o) {
      ((this.renderer = e),
        (this.input = t),
        (this.audio = n),
        (this.hooks = i),
        (this.physics = new ve(-26)),
        (this.track = new Ze(this.physics)),
        this.scene.add(this.track.group),
        (this.scenery = ut(this.scene, this.track, e.shadowMapSize, o)),
        (this.fx = new Oe(this.scene)),
        this.setQuality(a),
        (this.items = new Y(this.scene, this.physics, this.track, this.fx, {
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
        })),
        yt(n),
        (this.music = new ue(n)));
      let s = this.track.main.at(this.track.length - 60);
      ((this.showroomAt = s.pos.clone().addScaledVector(s.right, -($ + 16))),
        (this.showroomAt.y = s.pos.y + 34));
      let c = new F(
        new r(3.4, 3.8, 0.6, 16),
        new P({ color: `#ffe3f0`, flatShading: !0, roughness: 0.4 }),
      );
      (c.position.copy(this.showroomAt).setY(this.showroomAt.y - 0.3),
        (c.receiveShadow = !0));
      let l = new F(
        new _(3.5, 0.18, 6, 32),
        new P({ color: `#ff6fa8`, flatShading: !0 }),
      );
      ((l.rotation.x = Math.PI / 2),
        l.position.copy(this.showroomAt),
        this.scene.add(c, l),
        this.startAttract());
    }
    clearRace() {
      for (let e of this.racers)
        (this.scene.remove(
          e.view.root,
          e.view.shadow,
          ...e.trails.map((e) => e.mesh),
        ),
          e.kart.dispose());
      ((this.racers = []),
        (this.ordered = []),
        (this.player = void 0),
        this.items.reset(),
        this.fx.clear(),
        this.trick.clear(),
        this.launched.clear(),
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
          );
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
        this.audio.running && this.music.start(Z));
    }
    playTitleMusic() {
      this.music.start(Z);
    }
    showSelect(e) {
      if (
        ((this.mode = `select`),
        (this.selectSnap = !0),
        this.showroom?.id === e)
      )
        return;
      this.removeShowroom();
      let t = B(le(e));
      (t.root.position.copy(this.showroomAt),
        t.root.traverse((e) => (e.castShadow = !0)),
        this.scene.add(t.root),
        (this.showroom = { view: t, id: e }),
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
      this.theme = this.scenery.setTheme(mapId);
      return this.theme;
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
      (this.music.stop(), this.startLoops());
    }
    prepareOnlineRace(players, myId) {
      if (!this.player) return false;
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
      const own = players.find(player => player.id === myId);
      const seat = Number.isInteger(own?.seat) ? own.seat : 0;
      const slot = this.track.gridSlot(seat % I.race.racers);
      this.player.kart.teleport(slot.pos, slot.yaw);
      this.player.progress = me(slot.s, this.track.length);
      this.player.tracker = new Ve();
      this.track.locate(slot.pos, this.player.tracker);
      this.syncOnlinePlayers(players, myId);
      this.cam.snap();
      return true;
    }
    syncOnlinePlayers(e, t) {
      let n = new Set(e.filter((e) => e.id !== t).map((e) => e.id));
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
      for (let n of e) {
        if (n.id === t || this.remoteById.has(n.id)) continue;
        let e = le(n.character),
          r = this.track.gridSlot(n.seat % I.race.racers),
          i = new nt(100 + n.seat, e, !1, this.physics, this.track, r, 0.8);
        (this.remoteById.set(n.id, i),
          this.racers.push(i),
          this.scene.add(
            i.view.root,
            i.view.shadow,
            ...i.trails.map((e) => e.mesh),
          ));
      }
      this.updateStandings();
    }
    applyRemotePose(e, t) {
      let n = this.remoteById.get(e);
      if (!n) return;
      let r = this.track.locate(
        new A(t.x, n.position.y, t.z),
        n.tracker,
      ).height;
      n.kart.teleport(new A(t.x, r, t.z), t.heading);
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
      (this.audio.duck(0), this.startAttract(), this.music.start(Z));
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
      let n = this.items.obstacles();
      for (let r of this.racers)
        if (![...this.remoteById.values()].includes(r)) {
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
              this.input.consume(`item`) &&
                this.items.use(r, this.ordered) &&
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
          for (let t of r)
            this.onProgress(e, t.type, t.type === `lap` ? t.lap : 0);
        }
        ((e.position.y < n.height - 8 || n.distance > 18.9) &&
          this.startRespawn(e),
          this.handleEvents(e));
      }
      (this.kartContacts(),
        this.updateStandings(),
        this.items.step(e, this.racers, this.ordered));
      for (let t of this.racers)
        (!t.isPlayer || t.finished || this.autopilot) && this.aiItems(t, e);
      (this.player && t && this.playerChecks(e),
        this.resultTimer > 0 &&
          ((this.resultTimer -= e),
          this.resultTimer <= 0 &&
            this.finishedResult &&
            ((this.mode = `ended`),
            (this.resultsShown = !0),
            this.hooks.finished(this.finishedResult),
            this.music.start(Le))),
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
        ((this.music.tempoScale = 1), this.music.start(X));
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
        case `bee`: {
          let t = this.ordered.indexOf(e),
            n = t > 0 ? this.ordered[t - 1] : null;
          i = !!n && !n.finished && n.progress.u - e.progress.u < 160;
          break;
        }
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
          let i = (e) =>
              +!!e.shielded +
              +(e.kart.boostPower > 1.15 && e.kart.boostTime > 0),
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
        this.music.stop(),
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
      };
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
          finishTime: e.progress.finishTime,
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
            Math.sin(this.time * 1.3) * 0.4));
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
        place: e.finished ? e.finishPlace : e.place,
        total: this.racers.length,
        lap: de(e.progress),
        laps: I.race.laps,
        time: e.finished ? e.progress.finishTime : this.raceTime,
        lastLap: e.progress.lapTimes[e.progress.lapTimes.length - 1] ?? 0,
        item: e.item,
        rolling: e.roulette > 0,
        shield: e.shieldTime,
        driftTier: t.driftTier,
        driftCharge: t.driftCharge,
        drifting: t.drifting,
        speed: Math.abs(t.speed),
        boost: t.boostTime > 0,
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
