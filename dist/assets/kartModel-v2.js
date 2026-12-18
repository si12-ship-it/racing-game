import {
  A as DirLight,
  Bt as Quat,
  C as CylGeo,
  In as SRGBColorSpace,
  M as Euler,
  Nt as PerspCamera,
  Rn as Scene,
  U as HemiLight,
  V as Group,
  W as IcoGeo,
  Yn as TorusGeo,
  _ as ConeGeo,
  bt as BasicMat,
  d as CapsuleGeo,
  h as Color,
  lr as Vec3,
  o as BoxGeo,
  p as CircleGeo,
  pr as RenderTarget,
  s as Float32Attr,
  vt as Mat4,
  wt as StdMat,
  yt as Mesh,
  zn as ShaderMat,
} from "./three.core-xXX0mxsb.js";
import { p as mergeGeos } from "./index-ko-v2.js";

const TOON = new StdMat({
  vertexColors: true,
  flatShading: true,
  roughness: 0.55,
  metalness: 0.02,
});

const PLUSH = new StdMat({
  vertexColors: true,
  flatShading: false,
  roughness: 0.44,
  metalness: 0.03,
});

const GLOSS = new StdMat({
  vertexColors: true,
  flatShading: false,
  roughness: 0.16,
  metalness: 0.08,
});

class Parts {
  list = [];
  add(geo, hex, pos = [0, 0, 0], rot = [0, 0, 0], scl = [1, 1, 1]) {
    const g = geo.index ? geo.toNonIndexed() : geo.clone();
    g.deleteAttribute("uv");
    const m = new Mat4().compose(
      new Vec3(...pos),
      new Quat().setFromEuler(new Euler(...rot)),
      new Vec3(...scl),
    );
    g.applyMatrix4(m);
    const col = new Color(hex);
    const count = g.getAttribute("position").count;
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i += 1) {
      arr[i * 3] = col.r;
      arr[i * 3 + 1] = col.g;
      arr[i * 3 + 2] = col.b;
    }
    g.setAttribute("color", new Float32Attr(arr, 3));
    this.list.push(g);
    return this;
  }
  limb(a, b, radius, hex) {
    const va = new Vec3(...a);
    const vb = new Vec3(...b);
    const len = va.distanceTo(vb);
    const g = new CapsuleGeo(radius, Math.max(0.01, len), 4, 10);
    const q = new Quat().setFromUnitVectors(
      new Vec3(0, 1, 0),
      vb.clone().sub(va).normalize(),
    );
    const e = new Euler().setFromQuaternion(q);
    const mid = va.add(vb).multiplyScalar(0.5);
    return this.add(g, hex, [mid.x, mid.y, mid.z], [e.x, e.y, e.z]);
  }
  mesh(mat = TOON) {
    const merged = mergeGeos(this.list, false);
    if (mat.flatShading) merged.computeVertexNormals();
    for (const g of this.list) g.dispose();
    this.list = [];
    const m = new Mesh(merged, mat);
    m.castShadow = true;
    m.receiveShadow = true;
    return m;
  }
}

// Smooth sphere helper (detail=2 is velvety smooth with PLUSH material)
const SPH = (r, d = 2) => new IcoGeo(r, d);
const BOX = (x, y, z) => new BoxGeo(x, y, z);
const CYL = (rt, rb, h, seg = 12) => new CylGeo(rt, rb, h, seg);
const CONE = (r, h, seg = 10) => new ConeGeo(r, h, seg);
const TOR = (r, t, radSeg = 8, tubSeg = 18) => new TorusGeo(r, t, radSeg, tubSeg);

const INK = "#2c1b30";
const CREAM = "#fffdf8";
const BLUSH = "#ff8db8";
const GOLD = "#ffd24c";

function bubbleMaterial() {
  return new ShaderMat({
    transparent: true,
    depthWrite: false,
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
        vec3 a = vec3(0.55, 0.96, 1.0); vec3 b = vec3(1.0, 0.65, 0.92);
        vec3 col = mix(a, b, 0.5 + 0.5 * sin(vP.y * 3.0 + uTime * 2.0));
        float alpha = (0.1 + f * 0.72) * (1.0 - uPop);
        gl_FragColor = vec4(col * (1.0 + f), alpha);
      }`,
  });
}

function addAccessoryToHead(headParts, glossParts, headGroup, charId, accessory) {
  if (!accessory || accessory === "none" || accessory === "wings") return {};
  const topY = charId === "frog" ? 0.52 : charId === "bunny" ? 0.58 : 0.56;
  let spinner = null;
  let haloMesh = null;

  switch (accessory) {
    case "tiara": {
      glossParts.add(TOR(0.24, 0.032, 8, 18), GOLD, [0, topY - 0.02, 0.1], [Math.PI / 2 - 0.22, 0, 0]);
      for (const [x, h, r, gem] of [
        [-0.17, 0.16, 0.045, "#7be3ff"],
        [0, 0.25, 0.06, "#ff77aa"],
        [0.17, 0.16, 0.045, "#7be3ff"],
      ]) {
        glossParts.add(CONE(r, h, 8), GOLD, [x, topY + h * 0.42, 0.25 - Math.abs(x) * 0.35], [0.16, 0, 0]);
        glossParts.add(SPH(r * 0.62, 1), gem, [x, topY + h * 0.85, 0.27 - Math.abs(x) * 0.35]);
      }
      break;
    }
    case "flower": {
      const fx = 0.34, fy = topY - 0.1, fz = 0.22;
      for (let i = 0; i < 6; i += 1) {
        const a = (i / 6) * Math.PI * 2;
        headParts.add(
          SPH(0.085, 2),
          CREAM,
          [fx + Math.cos(a) * 0.11, fy + Math.sin(a) * 0.11, fz],
          [0, 0.3, a],
          [1.25, 0.72, 0.36],
        );
      }
      glossParts.add(SPH(0.075, 2), "#ffd447", [fx, fy, fz + 0.035], [0, 0, 0], [1, 1, 0.55]);
      headParts.add(SPH(0.09, 1), "#6ed16c", [fx + 0.14, fy - 0.1, fz - 0.03], [0, 0.2, -0.6], [1.3, 0.55, 0.3]);
      headParts.add(SPH(0.08, 1), "#8ae27a", [fx - 0.12, fy - 0.12, fz - 0.03], [0, 0.2, 0.7], [1.2, 0.5, 0.3]);
      break;
    }
    case "santa": {
      headParts.add(TOR(0.32, 0.085, 8, 18), CREAM, [0, topY - 0.04, -0.02], [Math.PI / 2, 0, 0]);
      headParts.add(CONE(0.3, 0.56, 12), "#f04155", [0, topY + 0.22, -0.04], [-0.25, 0, -0.22]);
      headParts.add(SPH(0.11, 2), CREAM, [0.16, topY + 0.48, -0.17]);
      break;
    }
    case "propeller": {
      // Colorful striped beanie cap
      headParts.add(SPH(0.34, 2), "#4fc3f7", [0, topY - 0.07, -0.02], [0, 0, 0], [1, 0.62, 1]);
      headParts.add(TOR(0.31, 0.05, 8, 16), "#ffcf48", [0, topY - 0.08, -0.02], [Math.PI / 2, 0, 0]);
      glossParts.add(CYL(0.03, 0.03, 0.14, 8), GOLD, [0, topY + 0.16, -0.02]);
      spinner = new Group();
      spinner.position.set(0, topY + 0.23, -0.02);
      const sp = new Parts();
      sp.add(SPH(0.055, 2), "#ff6b9d", [0, 0.01, 0]);
      sp.add(BOX(0.48, 0.024, 0.095), "#ffcf48", [0.12, 0, 0], [0.18, 0, 0]);
      sp.add(BOX(0.48, 0.024, 0.095), "#64e39a", [-0.12, 0, 0], [-0.18, 0, 0]);
      spinner.add(sp.mesh(GLOSS));
      headGroup.add(spinner);
      break;
    }
    case "halo": {
      const hp = new Parts();
      hp.add(TOR(0.32, 0.042, 10, 24), "#ffe566", [0, 0, 0], [Math.PI / 2, 0, 0]);
      haloMesh = hp.mesh(GLOSS);
      haloMesh.position.set(0, topY + 0.34, -0.04);
      headGroup.add(haloMesh);
      break;
    }
    case "ribbon": {
      for (const s of [-1, 1]) {
        headParts.add(TOR(0.13, 0.045, 8, 16), "#ff83b8", [s * 0.36, topY - 0.03, 0.13], [Math.PI / 2, 0, s * 0.3]);
        headParts.add(BOX(0.22, 0.08, 0.12), "#ffd34e", [s * 0.48, topY - 0.08, 0.16], [0, 0, s * 0.4]);
      }
      break;
    }
    case "starclip": {
      for (const [x, y] of [[0.32, topY - 0.02], [0.41, topY + 0.08], [0.23, topY + 0.08]]) headParts.add(CONE(0.07, 0.18, 5), "#ffe066", [x, y, 0.42], [0, 0, 0.3]);
      break;
    }
    case "bearcap": {
      headParts.add(SPH(0.36, 2), "#c99163", [0, topY - 0.08, -0.02], [0, 0, 0], [1.05, 0.58, 0.9]);
      for (const x of [-0.23, 0.23]) { headParts.add(SPH(0.13, 2), "#c99163", [x, topY + 0.18, 0]); headParts.add(SPH(0.07, 2), "#fff0c7", [x, topY + 0.18, 0.11]); }
      break;
    }
    case "backpack": {
      headParts.add(SPH(0.25, 2), "#8ad8ff", [0, -0.03, -0.38], [0, 0, 0], [1.1, 0.85, 0.48]);
      headParts.add(TOR(0.16, 0.035, 8, 16), "#ff91c8", [0, 0.08, -0.48], [Math.PI / 2, 0, 0]);
      break;
    }
  }
  return { spinner, haloMesh };
}

const STYLE_HAIR = { ink: "#171821", berry: "#ef75c7", sky: "#4d7ff2", mint: "#49b86d", sun: "#f4cf45" };
const STYLE_OUTFIT = { coral: "#ff7b68", ocean: "#4f74ec", leaf: "#67c96b", lemon: "#f4d75b", lavender: "#a889e8" };
function buildDriver(char, accessory = "none", style = {}) {
  // Animal chibi roster: rounded fur, species silhouettes, tiny muzzles and expressive eyes.
  const driver = new Group();
  const cid = char?.id || "hamster";
  const cfg = ({
    hamster: { fur: "#d58b57", muzzle: "#ffe0b1", belly: "#fff0cf", shirt: "#ff8a55", shoe: "#e86d4d", accent: "#8d553f" },
    hedgehog: { fur: "#9b765d", muzzle: "#f2d1b2", belly: "#fff0d7", shirt: "#6488ef", shoe: "#4d67c9", accent: "#4f72db" },
    sloth: { fur: "#8f6b59", muzzle: "#dcb99b", belly: "#f4e2c7", shirt: "#6fc978", shoe: "#4cae68", accent: "#5a9a55" },
    redpanda: { fur: "#d66d55", muzzle: "#fff0d6", belly: "#ffe6d2", shirt: "#f19bd2", shoe: "#dc6fb4", accent: "#ef75c7" },
    bunny: { fur: "#f2eee7", muzzle: "#fffdf6", belly: "#fffaf0", shirt: "#ef923c", shoe: "#df742f", accent: "#e47731" },
    dog: { fur: "#d9a066", muzzle: "#f7e1c1", belly: "#fff1d9", shirt: "#5aa9ff", shoe: "#3f83d6", accent: "#8a5a33" },
    cat: { fur: "#8d93a3", muzzle: "#eef0f5", belly: "#f4f5f9", shirt: "#ffd24d", shoe: "#e0aa2c", accent: "#4a4f5e" },
    pig: { fur: "#ffb3c7", muzzle: "#ff9dbb", belly: "#ffe4ec", shirt: "#7fd6a8", shoe: "#4fb386", accent: "#ff7fa6" },
    frog: { fur: "#71c96b", muzzle: "#b8ed9b", belly: "#e4f7a9", shirt: "#f1d65b", shoe: "#d7ad38", accent: "#f2cf45" },
  })[cid] || { fur: "#9cb9d6", muzzle: "#eff7ff", belly: "#ffffff", shirt: "#6ca9e8", shoe: "#4e82c4", accent: "#4d7ff2" };
  if (style.hairColor && STYLE_HAIR[style.hairColor]) cfg.accent = STYLE_HAIR[style.hairColor];
  if (style.outfitColor && STYLE_OUTFIT[style.outfitColor]) { cfg.shirt = STYLE_OUTFIT[style.outfitColor]; cfg.shoe = STYLE_OUTFIT[style.outfitColor]; }

  const torso = new Parts(), torsoGloss = new Parts();
  torso.add(SPH(0.44, 2), cfg.shirt, [0, 0.88, -0.24], [0, 0, 0], [0.96, 1.06, 0.76]);
  torso.add(SPH(0.31, 2), cfg.belly, [0, 0.92, 0.05], [0, 0, 0], [0.86, 0.82, 0.34]);
  torso.add(TOR(0.27, 0.08, 8, 18), cfg.accent, [0, 1.18, -0.28], [Math.PI / 2, 0, 0]);
  torso.limb([0.3, 1.04, -0.2], [0.48, 0.72, 0.12], 0.11, cfg.fur);
  torso.limb([-0.3, 1.04, -0.2], [-0.48, 0.72, 0.12], 0.11, cfg.fur);
  torso.add(SPH(0.14, 2), cfg.fur, [0.49, 0.7, 0.13], [0, 0, 0], [1.15, 0.8, 0.45]);
  torso.add(SPH(0.14, 2), cfg.fur, [-0.49, 0.7, 0.13], [0, 0, 0], [1.15, 0.8, 0.45]);
  torso.limb([0.16, 0.62, -0.02], [0.14, 0.28, 0.02], 0.15, cfg.fur);
  torso.limb([-0.16, 0.62, -0.02], [-0.14, 0.28, 0.02], 0.15, cfg.fur);
  torso.add(BOX(0.3, 0.1, 0.22), cfg.shoe, [0.14, 0.11, 0.08]);
  torso.add(BOX(0.3, 0.1, 0.22), cfg.shoe, [-0.14, 0.11, 0.08]);
  torsoGloss.add(SPH(0.055, 1), cfg.accent, [0, 0.91, 0.31]);
  torsoGloss.add(SPH(0.045, 1), cfg.accent, [0, 0.75, 0.31]);
  if (accessory === "wings") {
    for (const side of [-1, 1]) for (let f = 0; f < 3; f += 1)
      torso.add(SPH(0.17 - f * 0.02, 2), f === 1 ? "#eef8ff" : CREAM, [side * (0.42 + f * 0.15), 1.1 + f * 0.08, -0.64 - f * 0.03], [0.1, -side * 0.25, -side * (0.55 + f * 0.12)], [0.65, 1.65 - f * 0.15, 0.34]);
  }
  driver.add(torso.mesh(PLUSH));
  driver.add(torsoGloss.mesh(GLOSS));

  const head = new Group();
  head.position.set(0, 1.57, -0.2);
  head.scale.setScalar(1.08);
  const face = new Parts(), gloss = new Parts();
  face.add(SPH(0.57, 2), cfg.fur, [0, 0.03, 0], [0, 0, 0], [1.02, 1.02, 0.86]);
  // Species silhouettes: ears, eye bumps and hedgehog spines replace the former hair mass.
  if (cid === "bunny") {
    for (const x of [-0.2, 0.2]) face.add(SPH(0.17, 2), cfg.fur, [x, 0.63, 0.01], [0.08, 0, x * 0.18], [0.72, 1.9, 0.62]);
  } else if (cid === "frog") {
    for (const x of [-0.25, 0.25]) { face.add(SPH(0.2, 2), cfg.fur, [x, 0.48, 0.02], [0, 0, 0], [1, 0.9, 0.84]); gloss.add(SPH(0.052, 2), INK, [x, 0.53, 0.2], [0, 0, 0], [0.8, 1.0, 0.5]); }
  } else if (cid === "dog") {
    // Floppy dog ears hanging down the sides of the head.
    for (const x of [-1, 1]) {
      face.add(SPH(0.2, 2), cfg.accent, [x * 0.5, 0.18, 0.0], [0, 0, x * 0.28], [0.55, 1.45, 0.72]);
      face.add(SPH(0.07, 2), "#ffd1dc", [x * 0.22, -0.2, 0.5], [0, 0, 0], [1, 0.4, 0.3]);
    }
    face.add(SPH(0.09, 2), "#ff8fa8", [0, -0.27, 0.5], [0.2, 0, 0], [1, 0.8, 0.4]);
  } else if (cid === "cat") {
    // Pointed cat ears with pink inner ear + whiskers.
    for (const x of [-1, 1]) {
      face.add(CONE(0.19, 0.4, 4), cfg.fur, [x * 0.34, 0.54, 0.0], [0, Math.PI / 4, -x * 0.22]);
      face.add(CONE(0.1, 0.24, 4), "#ffb3c7", [x * 0.34, 0.5, 0.1], [0, Math.PI / 4, -x * 0.22]);
      for (const dy of [-0.03, 0.05]) face.add(BOX(0.34, 0.016, 0.016), "#ffffff", [x * 0.42, -0.08 + dy, 0.5], [0, 0, x * dy * 2.2]);
    }
  } else if (cid === "pig") {
    // Small folded pig ears and a big round snout.
    for (const x of [-1, 1]) face.add(SPH(0.2, 2), cfg.fur, [x * 0.36, 0.42, 0.04], [0.5, 0, x * 0.55], [0.9, 0.9, 0.38]);
    face.add(SPH(0.2, 2), "#ff8fb0", [0, -0.1, 0.55], [0, 0, 0], [1.2, 0.9, 0.55]);
    for (const x of [-1, 1]) gloss.add(SPH(0.032, 1), "#b83e68", [x * 0.07, -0.1, 0.65], [0, 0, 0], [0.8, 1.3, 0.5]);
  } else {
    for (const x of [-0.3, 0.3]) {
      const ear = cid === "hedgehog" ? 0.16 : 0.2;
      face.add(SPH(ear, 2), cfg.fur, [x, 0.42, 0.01], [0, 0, x * 0.15], [1, 0.9, 0.62]);
      face.add(SPH(ear * 0.52, 2), cid === "redpanda" ? "#f6b0a2" : cfg.muzzle, [x, 0.42, 0.13], [0, 0, 0], [1, 0.9, 0.32]);
    }
  }
  if (cid === "hedgehog") for (const [x, y, z, rot] of [[-0.38, 0.28, -0.3, -0.55], [-0.18, 0.44, -0.34, -0.28], [0.05, 0.5, -0.34, 0], [0.28, 0.4, -0.3, 0.28], [0.42, 0.24, -0.24, 0.52]]) face.add(CONE(0.13, 0.36, 7), cfg.accent, [x, y, z], [0, rot, 0]);
  if (cid === "redpanda") for (const x of [-0.32, 0.32]) face.add(BOX(0.1, 0.34, 0.08), "#fff0d6", [x, 0.18, 0.46], [0, 0, x * 0.35]);
  face.add(SPH(0.31, 2), cfg.muzzle, [0, -0.1, 0.43], [0, 0, 0], [1.15, 0.72, 0.42]);
  for (const x of [-0.19, 0.19]) {
    gloss.add(SPH(0.085, 2), INK, [x, 0.08, 0.49], [0, 0, 0], [0.88, 1.2, 0.42]);
    gloss.add(SPH(0.027, 1), CREAM, [x + 0.02, 0.115, 0.53]);
  }
  gloss.add(SPH(cid === "frog" ? 0.045 : 0.052, 1), cid === "frog" ? "#3c6e3b" : "#5d3340", [0, -0.1, 0.58], [0, 0, 0], [1.25, 0.72, 0.5]);
  if (cid === "frog") gloss.add(BOX(0.18, 0.025, 0.04), "#3c6e3b", [0, -0.2, 0.58]);
  else gloss.add(SPH(0.026, 1), INK, [0, -0.2, 0.59], [0, 0, 0], [1.5, 0.35, 0.3]);
  face.add(SPH(0.075, 2), "#ff9eae", [-0.33, -0.08, 0.46], [0, 0, 0], [1.1, 0.55, 0.25]);
  face.add(SPH(0.075, 2), "#ff9eae", [0.33, -0.08, 0.46], [0, 0, 0], [1.1, 0.55, 0.25]);
  const { spinner, haloMesh } = addAccessoryToHead(face, gloss, head, cid, accessory);
  head.add(face.mesh(PLUSH));
  head.add(gloss.mesh(GLOSS));
  driver.add(head);
  const tailParts = new Parts();
  const tailScale = cid === "redpanda" ? [0.28, 0.34, 0.5] : cid === "bunny" ? [0.23, 0.23, 0.23] : cid === "cat" ? [0.15, 0.15, 0.6] : cid === "dog" ? [0.18, 0.18, 0.46] : cid === "pig" ? [0.14, 0.14, 0.14] : [0.3, 0.3, 0.38];
  tailParts.add(SPH(tailScale[0], 2), cid === "frog" ? cfg.fur : cfg.accent, [0, 1.0, 0.66], [0, 0, 0], tailScale);
  driver.add(tailParts.mesh(PLUSH));
  return { driver, head, tail: driver.children.at(-1), spinner, haloMesh };
}

function buildChassisParts(char, kartId) {
  const p = new Parts();
  const g = new Parts();
  const primary = char.kart;
  const accent = char.kartAccent;

  // Common cockpit base: steering column, steering wheel, seat cushion, dual exhausts
  const addCockpitAndExhaust = (seatHex, backHex, pipeHex) => {
    p.add(BOX(0.8, 0.14, 0.64), seatHex, [0, 0.6, -0.34]);
    p.add(SPH(0.45, 2), backHex, [0, 0.92, -0.72], [-0.1, 0, 0], [1.0, 0.88, 0.25]);
    p.add(CYL(0.045, 0.045, 0.5, 8), INK, [0, 0.78, 0.42], [-0.9, 0, 0]);
    g.add(TOR(0.21, 0.048, 8, 16), INK, [0, 0.96, 0.3], [-0.55, 0, 0]);
    for (const s of [1, -1]) {
      g.add(CYL(0.11, 0.13, 0.52, 10), pipeHex, [s * 0.32, 0.78, -1.26], [-1.1, 0, 0]);
      g.add(CYL(0.13, 0.11, 0.1, 10), CREAM, [s * 0.32, 0.89, -1.48], [-1.1, 0, 0]);
    }
  };

  if (kartId === "cake") {
    // === STRAWBERRY SHORTCAKE CAR ===
    p.add(CYL(0.88, 0.92, 0.34, 18), "#ffe8b6", [0, 0.46, 0.05], [0, 0, 0], [0.95, 1, 1.38]);
    p.add(CYL(0.9, 0.9, 0.14, 18), "#ff8cb8", [0, 0.45, 0.05], [0, 0, 0], [0.97, 1, 1.4]);
    p.add(CYL(0.86, 0.88, 0.12, 18), CREAM, [0, 0.63, 0.05], [0, 0, 0], [0.94, 1, 1.36]);
    // Whipped cream scallops around the cake rim
    for (let i = 0; i < 12; i += 1) {
      const a = (i / 12) * Math.PI * 2;
      p.add(SPH(0.14, 2), CREAM, [Math.cos(a) * 0.76, 0.71, 0.05 + Math.sin(a) * 1.12]);
    }
    // Giant glossy strawberries on nose & rear spoiler
    for (const [x, y, z, sc] of [
      [0, 0.84, 1.05, 1.15],
      [-0.48, 1.38, -1.06, 0.9],
      [0, 1.42, -1.06, 1.05],
      [0.48, 1.38, -1.06, 0.9],
    ]) {
      g.add(SPH(0.19 * sc, 2), "#ff3b6b", [x, y, z], [0, 0, 0], [0.95, 1.25, 0.95]);
      p.add(CONE(0.14 * sc, 0.09 * sc, 6), "#63cc63", [x, y + 0.17 * sc, z], [Math.PI, 0, 0]);
    }
    // Wafer spoiler & biscuit bumper
    p.add(BOX(1.56, 0.1, 0.36), "#ff9ec4", [0, 1.24, -1.06], [0.08, 0, 0]);
    for (const s of [-1, 1]) p.add(CYL(0.055, 0.055, 0.55, 8), "#ffd699", [s * 0.56, 0.98, -1.04]);
    p.add(CYL(0.12, 0.12, 1.42, 12), CREAM, [0, 0.34, 1.42], [0, 0, Math.PI / 2]);
    addCockpitAndExhaust("#ff9ec4", "#ff74a8", "#ffd480");
    return { p, g, rimHex: "#ff9ec4", tireHex: "#66403c" };
  }

  if (kartId === "sleigh") {
    // === RUDOLPH SLEIGH CAR ===
    g.add(BOX(1.34, 0.3, 1.98), "#e63946", [0, 0.48, -0.02]);
    g.add(SPH(0.68, 2), "#e63946", [0, 0.56, 1.06], [0, 0, 0], [0.98, 0.52, 0.95]);
    // Golden sleigh runners along both sides + curled tips
    for (const s of [-1, 1]) {
      g.add(BOX(0.14, 0.1, 2.55), GOLD, [s * 0.8, 0.24, 0.02]);
      g.add(TOR(0.24, 0.055, 8, 16), GOLD, [s * 0.8, 0.44, 1.32], [0, Math.PI / 2, 0]);
      g.add(BOX(0.24, 0.32, 1.35), "#c92a38", [s * 0.72, 0.54, -0.1]);
      g.add(BOX(0.26, 0.08, 1.38), GOLD, [s * 0.72, 0.72, -0.1]);
      // Cute golden reindeer antlers on front hood
      g.add(CYL(0.04, 0.05, 0.42, 8), "#d9984a", [s * 0.28, 0.92, 1.08], [0.25, 0, -s * 0.45]);
      g.add(CYL(0.03, 0.035, 0.24, 8), "#d9984a", [s * 0.42, 1.04, 1.12], [0.1, 0, -s * 0.95]);
    }
    // Glowing red Rudolph nose on front!
    g.add(SPH(0.17, 2), "#ff2e4c", [0, 0.62, 1.66]);
    // Gift box on rear deck
    p.add(BOX(0.68, 0.46, 0.54), "#3ec97c", [0, 0.94, -1.04]);
    g.add(BOX(0.72, 0.1, 0.58), GOLD, [0, 0.94, -1.04]);
    g.add(BOX(0.12, 0.5, 0.58), GOLD, [0, 0.94, -1.04]);
    // Festive spoiler arch
    g.add(BOX(1.5, 0.09, 0.34), GOLD, [0, 1.3, -1.08], [0.1, 0, 0]);
    addCockpitAndExhaust("#7d2431", "#e63946", GOLD);
    return { p, g, rimHex: GOLD, tireHex: "#3e2226" };
  }

  if (kartId === "acorn") {
    // === GOLDEN ACORN CAR ===
    g.add(SPH(0.78, 2), "#d98b3a", [0, 0.52, 0.34], [0, 0, 0], [0.95, 0.62, 1.52]);
    // Textured acorn cap shell wrapping the rear
    p.add(SPH(0.84, 2), "#7a4a2a", [0, 0.64, -0.68], [0, 0, 0], [0.98, 0.78, 0.92]);
    p.add(CYL(0.12, 0.09, 0.48, 8), "#5c341d", [0, 1.28, -1.12], [-0.55, 0, 0]);
    // Woodland leaf wings on sides & rear
    for (const s of [-1, 1]) {
      p.add(SPH(0.36, 2), "#6ecf65", [s * 0.88, 0.64, -0.05], [0.1, -s * 0.3, s * 0.18], [1.25, 0.22, 1.65]);
      p.add(SPH(0.28, 2), "#98e677", [s * 0.55, 1.24, -1.08], [0.2, 0, -s * 0.35], [1.5, 0.22, 0.85]);
      g.add(SPH(0.12, 2), "#ffe999", [s * 0.42, 0.6, 1.32]);
    }
    p.add(CYL(0.11, 0.11, 1.36, 10), "#f3d8a0", [0, 0.34, 1.46], [0, 0, Math.PI / 2]);
    addCockpitAndExhaust("#6b3f22", "#8f552d", "#e3b25a");
    return { p, g, rimHex: "#8be072", tireHex: "#473022" };
  }

  if (kartId === "cloudjet") {
    // === CLOUD JET CAR ===
    g.add(SPH(0.72, 2), "#f4fbff", [0, 0.52, 0.22], [0, 0, 0], [0.95, 0.55, 1.68]);
    g.add(BOX(0.46, 0.12, 1.7), "#6bd5ff", [0, 0.84, 0.35]);
    // Fluffy cloud clusters along sidepods
    for (const s of [-1, 1]) {
      for (const [dz, r, dy] of [[-0.55, 0.28, 0.52], [-0.08, 0.34, 0.58], [0.42, 0.26, 0.5]]) {
        p.add(SPH(r, 2), CREAM, [s * 0.78, dy, dz]);
      }
      // Sky turbine jets
      g.add(CYL(0.17, 0.2, 0.72, 12), "#58c7ff", [s * 0.54, 0.86, -1.08], [Math.PI / 2, 0, 0]);
      g.add(CYL(0.12, 0.12, 0.12, 12), "#ffdf6b", [s * 0.54, 0.86, -1.44], [Math.PI / 2, 0, 0]);
    }
    // Pastel rainbow arch rear wing!
    for (const [rad, hex] of [
      [0.86, "#ff87b2"],
      [0.76, "#ffd666"],
      [0.66, "#7ce8a2"],
      [0.56, "#75d5ff"],
    ]) {
      g.add(TOR(rad, 0.055, 8, 22), hex, [0, 0.78, -1.08], [0.15, 0, 0], [1, 0.82, 1]);
    }
    addCockpitAndExhaust("#75d5ff", "#a4e5ff", "#75d5ff");
    return { p, g, rimHex: "#75d5ff", tireHex: "#3a455e" };
  }

  if (kartId === "crown") {
    // === ROYAL CROWN CAR ===
    g.add(BOX(1.38, 0.28, 2.04), "#fff9f0", [0, 0.44, 0]);
    g.add(SPH(0.68, 2), "#fff9f0", [0, 0.56, 1.08], [0, 0, 0], [1.0, 0.52, 0.98]);
    g.add(BOX(0.32, 0.08, 1.8), GOLD, [0, 0.62, 0.35]);
    for (const s of [-1, 1]) {
      g.add(BOX(0.36, 0.32, 1.32), GOLD, [s * 0.74, 0.48, -0.05]);
      g.add(BOX(0.18, 0.12, 1.24), "#ff6b9d", [s * 0.82, 0.54, -0.05]);
      g.add(SPH(0.11, 2), "#ff5c93", [s * 0.46, 0.62, 1.34]);
      g.add(CYL(0.05, 0.05, 0.52, 8), GOLD, [s * 0.58, 1.02, -1.04]);
    }
    // Golden crown hood ornament
    g.add(CYL(0.19, 0.15, 0.12, 10), GOLD, [0, 0.86, 1.18]);
    for (const x of [-0.14, 0, 0.14]) {
      g.add(CONE(0.06, x === 0 ? 0.24 : 0.17, 8), "#ffe066", [x, 0.98, 1.18]);
      g.add(SPH(0.035, 1), "#ff5c93", [x, x === 0 ? 1.11 : 1.07, 1.18]);
    }
    // Royal crown rear spoiler
    g.add(BOX(1.62, 0.1, 0.4), GOLD, [0, 1.28, -1.08], [0.12, 0, 0]);
    g.add(BOX(1.56, 0.06, 0.32), "#ff6b9d", [0, 1.34, -1.08], [0.12, 0, 0]);
    for (const x of [-0.55, 0, 0.55]) {
      g.add(CONE(0.08, x === 0 ? 0.26 : 0.18, 8), GOLD, [x, 1.46, -1.08]);
      g.add(SPH(0.045, 1), "#75e3ff", [x, x === 0 ? 1.6 : 1.56, -1.08]);
    }
    g.add(CYL(0.13, 0.13, 1.5, 12), GOLD, [0, 0.34, 1.46], [0, 0, Math.PI / 2]);
    addCockpitAndExhaust("#d93870", "#ff6b9d", GOLD);
    return { p, g, rimHex: GOLD, tireHex: "#3a2342" };
  }

  if (kartId === "bubblecar") {
    g.add(SPH(0.8, 2), "#8fe8ff", [0, 0.58, 0.12], [0, 0, 0], [1.0, 0.58, 1.45]);
    for (const s of [-1, 1]) { p.add(TOR(0.34, 0.08, 10, 20), "#ff91c8", [s * 0.72, 0.54, 0.1], [Math.PI / 2, 0, 0]); g.add(SPH(0.18, 2), "#fff2a8", [s * 0.83, 0.64, 0.86]); }
    g.add(TOR(0.74, 0.07, 10, 24), "#ff91c8", [0, 1.28, -1.05], [0.1, 0, 0]);
    addCockpitAndExhaust("#ffb4d9", "#8fe8ff", "#ff91c8");
    return { p, g, rimHex: "#ff91c8", tireHex: "#40334f" };
  }
  if (kartId === "rainbow") {
    g.add(BOX(1.4, 0.26, 2.05), "#fff7ef", [0, 0.43, 0]);
    for (const [x, hex] of [[-0.55, "#ff87b2"], [-0.18, "#ffd666"], [0.18, "#7ce8a2"], [0.55, "#75d5ff"]]) g.add(BOX(0.22, 0.1, 1.55), hex, [x, 0.67, 0.1], [0, 0, x * 0.12]);
    g.add(TOR(0.72, 0.06, 10, 24), "#ff87b2", [0, 1.32, -1.08], [0.15, 0, 0]);
    g.add(BOX(1.6, 0.08, 0.32), "#7ce8a2", [0, 1.4, -1.08], [0.12, 0, 0]);
    addCockpitAndExhaust("#cbb7ef", "#ff9bcf", "#7ce8a2");
    return { p, g, rimHex: "#ffd666", tireHex: "#3a455e" };
  }

  // === DEFAULT CHARACTER-SIGNATURE KART (upgraded smoother, brighter, cuter) ===
  g.add(BOX(1.36, 0.26, 2.0), primary, [0, 0.42, 0]);
  g.add(BOX(0.36, 0.3, 1.26), accent, [0.72, 0.44, -0.05]);
  g.add(BOX(0.36, 0.3, 1.26), accent, [-0.72, 0.44, -0.05]);
  g.add(CYL(0.13, 0.13, 1.5, 12), CREAM, [0, 0.33, 1.45], [0, 0, Math.PI / 2]);
  p.add(BOX(0.92, 0.4, 0.46), "#6d4854", [0, 0.62, -0.98]);
  for (const s of [1, -1]) {
    g.add(BOX(0.06, 0.45, 0.06), INK, [s * 0.55, 1.05, -1.02]);
    // Cute round glowing headlights
    g.add(SPH(0.12, 2), "#fff9c4", [s * 0.44, 0.58, 1.28], [0, 0, 0], [1, 1, 0.55]);
  }
  g.add(BOX(1.55, 0.08, 0.38), accent, [0, 1.27, -1.08], [0.12, 0, 0]);
  g.add(BOX(1.55, 0.05, 0.4), primary, [0, 1.32, -1.08], [0.12, 0, 0]);

  // Cute nose silhouette per character
  switch (char.id) {
    case "hamster":
      g.add(SPH(0.56, 2), primary, [0, 0.58, 1.06], [0, 0, 0], [1, 0.54, 1]);
      g.add(CYL(0.16, 0.16, 0.08, 12), GOLD, [0, 0.62, 1.54], [Math.PI / 2, 0, 0]);
      g.add(BOX(0.62, 0.065, 0.05), "#8c5439", [0, 0.62, 1.61], [0, 0, 0.35]);
      g.add(BOX(0.065, 0.62, 0.05), "#8c5439", [0, 0.62, 1.61], [0, 0, 0.35]);
      break;
    case "hedgehog":
      g.add(SPH(0.56, 2), "#84c265", [0, 0.56, 1.08], [0, 0, 0], [1, 0.42, 1.15]);
      for (const s of [-1, 1]) {
        p.add(SPH(0.24, 2), "#67ab54", [s * 0.78, 0.66, -0.05], [0.2, 0, -s * 0.5], [0.9, 1.2, 0.45]);
      }
      break;
    case "sloth":
      g.add(SPH(0.58, 2), "#eef6ff", [0, 0.56, 1.1], [0, 0, 0], [1, 0.56, 1]);
      g.add(SPH(0.26, 2), "#7ee8ff", [0, 0.68, 1.46], [0, 0, 0], [1, 0.62, 0.28]);
      break;
    case "redpanda":
      g.add(SPH(0.58, 2), primary, [0, 0.55, 1.08], [0, 0, 0], [1.05, 0.48, 1.1]);
      g.add(BOX(0.14, 0.05, 0.72), GOLD, [0, 0.77, 1.05], [-0.1, 0, 0]);
      break;
    case "bunny":
      g.add(SPH(0.56, 2), "#fff6fc", [0, 0.56, 1.08], [0, 0, 0], [1.05, 0.52, 1.05]);
      for (const s of [-1, 1]) {
        p.add(SPH(0.24, 2), CREAM, [s * 0.84, 0.64, -0.12], [0, s * 0.4, s * 0.16], [1.15, 0.25, 1.65]);
      }
      break;
    case "frog":
      g.add(SPH(0.6, 2), "#78cc62", [0, 0.55, 1.08], [0, 0, 0], [1.05, 0.36, 1.0]);
      g.add(CONE(0.12, 0.28, 8), GOLD, [0, 0.86, 1.06]);
      break;
    case "dog":
      g.add(SPH(0.56, 2), primary, [0, 0.57, 1.07], [0, 0, 0], [1, 0.5, 1.05]);
      g.add(SPH(0.17, 2), "#3a2434", [0, 0.68, 1.52], [0, 0, 0], [1.1, 0.7, 0.6]);
      g.add(BOX(0.5, 0.07, 0.07), CREAM, [0, 0.62, 0.84]);
      break;
    case "cat":
      g.add(SPH(0.56, 2), primary, [0, 0.57, 1.08], [0, 0, 0], [1, 0.5, 1.05]);
      for (const s of [-1, 1]) g.add(CONE(0.12, 0.3, 4), accent, [s * 0.3, 0.84, 1.0], [0, Math.PI / 4, 0]);
      g.add(SPH(0.1, 2), "#ffb3c7", [0, 0.66, 1.52], [0, 0, 0], [1, 0.6, 0.6]);
      break;
    case "pig":
      g.add(SPH(0.58, 2), primary, [0, 0.56, 1.08], [0, 0, 0], [1.05, 0.5, 1.08]);
      g.add(CYL(0.2, 0.2, 0.1, 12), "#ff93b3", [0, 0.62, 1.56], [Math.PI / 2, 0, 0]);
      for (const s of [-1, 1]) g.add(SPH(0.035, 1), "#b83e68", [s * 0.07, 0.62, 1.62], [0, 0, 0], [0.8, 1.4, 0.6]);
      break;
  }

  addCockpitAndExhaust("#57374b", accent, accent);
  return { p, g, rimHex: accent, tireHex: "#3a2434" };
}

function buildKart(char, loadout = {}) {
  const kartId = loadout?.kart || "default";
  const accessory = loadout?.accessory || "none";

  const root = new Group();
  const body = new Group();
  root.add(body);

  const { p, g, rimHex, tireHex } = buildChassisParts(char, kartId);
  if (p.list.length) body.add(p.mesh(PLUSH));
  if (g.list.length) body.add(g.mesh(GLOSS));

  const { driver, head, tail, spinner, haloMesh } = buildDriver(char, accessory, loadout);
  body.add(driver);

  const wheels = [];
  const frontPivots = [];
  const makeWheel = (rad, width) => {
    const wp = new Parts();
    wp.add(CYL(rad, rad, width, 14), tireHex, [0, 0, 0], [0, 0, Math.PI / 2]);
    wp.add(CYL(rad * 0.56, rad * 0.56, width + 0.04, 12), rimHex, [0, 0, 0], [0, 0, Math.PI / 2]);
    wp.add(CYL(rad * 0.22, rad * 0.22, width + 0.08, 8), CREAM, [0, 0, 0], [0, 0, Math.PI / 2]);
    wp.add(BOX(width + 0.02, rad * 0.28, rad * 2.02), "#2a1826", [0, 0, 0]);
    return wp.mesh(PLUSH);
  };

  for (const s of [1, -1]) {
    const pivot = new Group();
    pivot.position.set(s * 0.8, 0.33, 0.78);
    const fw = makeWheel(0.33, 0.3);
    pivot.add(fw);
    root.add(pivot);
    frontPivots.push(pivot);
    wheels.push(fw);

    const rw = makeWheel(0.39, 0.4);
    rw.position.set(s * 0.82, 0.39, -0.78);
    root.add(rw);
    wheels.push(rw);
  }

  const shield = new Mesh(new IcoGeo(1.78, 2), bubbleMaterial());
  shield.position.y = 0.95;
  shield.visible = false;
  root.add(shield);

  const shadow = new Mesh(
    new CircleGeo(1.25, 18),
    new BasicMat({ color: "#3d2248", transparent: true, opacity: 0.24, depthWrite: false }),
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.scale.set(0.85, 1.25, 1);
  shadow.renderOrder = 1;

  return {
    root,
    body,
    driver,
    head,
    tail,
    spinner,
    haloMesh,
    frontPivots,
    wheels,
    sparkPoints: [new Vec3(0.82, 0.05, -1.05), new Vec3(-0.82, 0.05, -1.05)],
    exhausts: [new Vec3(0.32, 0.94, -1.55), new Vec3(-0.32, 0.94, -1.55)],
    shield,
    shadow,
  };
}

function renderPortraits(renderer, chars, size = 160) {
  const out = new Map();
  const scene = new Scene();
  // Bright cheerful studio lighting for cute portraits
  scene.add(new HemiLight("#ffffff", "#ffd6ee", 2.0));
  const key = new DirLight("#fff8eb", 2.3);
  key.position.set(2.2, 3.2, 4.2);
  scene.add(key);
  const rim = new DirLight("#bfe8ff", 0.95);
  rim.position.set(-2.5, 2.0, -2.0);
  scene.add(rim);

  const cam = new PerspCamera(29, 1, 0.1, 20);
  const rt = new RenderTarget(size, size, { samples: 4 });
  rt.texture.colorSpace = SRGBColorSpace;
  const px = new Uint8Array(size * size * 4);
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");

  const prevRT = renderer.getRenderTarget();
  const prevCol = renderer.getClearColor(new Color());
  const prevAlpha = renderer.getClearAlpha();
  const prevTM = renderer.toneMapping;
  renderer.setClearColor(0, 0);

  for (const ch of chars) {
    const { driver } = buildDriver(ch, "none");
    driver.rotation.y = 0.32;
    driver.updateWorldMatrix(true, true);
    const min = new Vec3(Infinity, Infinity, Infinity);
    const max = new Vec3(-Infinity, -Infinity, -Infinity);
    driver.traverse((part) => {
      if (!part.geometry) return;
      part.geometry.computeBoundingBox();
      const b = part.geometry.boundingBox;
      for (const x of [b.min.x, b.max.x])
        for (const y of [b.min.y, b.max.y])
          for (const z of [b.min.z, b.max.z]) {
            const pt = new Vec3(x, y, z).applyMatrix4(part.matrixWorld);
            min.min(pt);
            max.max(pt);
          }
    });
    const center = min.clone().add(max).multiplyScalar(0.5);
    const sz = max.clone().sub(min);
    const dist = (Math.max(sz.x, sz.y) * 0.56) / Math.tan(Math.PI / 12) + sz.z * 0.3;
    cam.position.set(center.x + dist * 0.24, center.y + dist * 0.08, center.z + dist);
    cam.lookAt(center);

    scene.add(driver);
    renderer.setRenderTarget(rt);
    renderer.clear();
    renderer.render(scene, cam);
    renderer.readRenderTargetPixels(rt, 0, 0, size, size, px);

    const img = ctx.createImageData(size, size);
    for (let y = 0; y < size; y += 1) {
      const row = (size - 1 - y) * size * 4;
      img.data.set(px.subarray(row, row + size * 4), y * size * 4);
    }
    ctx.clearRect(0, 0, size, size);
    ctx.putImageData(img, 0, 0);
    out.set(ch.id, canvas.toDataURL("image/png"));
    scene.remove(driver);
    driver.traverse((part) => part.geometry?.dispose());
  }

  renderer.setRenderTarget(prevRT);
  renderer.setClearColor(prevCol, prevAlpha);
  renderer.toneMapping = prevTM;
  rt.dispose();
  return out;
}

export { Parts, TOON, PLUSH, GLOSS, bubbleMaterial, buildKart, renderPortraits };
