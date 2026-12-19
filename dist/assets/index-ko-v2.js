import { RaceLobby, MAPS } from "./raceLobby-v2.js";
import {
  SHOP_KARTS,
  SHOP_ACCESSORIES,
  SHOP_HAIR_COLORS,
  SHOP_OUTFIT_COLORS,
  STARTING_COINS,
  calcRaceCoins,
  getKartItem,
  getAccessoryItem,
  getHairColorItem,
  getOutfitColorItem,
} from "./shopCatalog.js";
const __vite__mapDeps = (
  i,
  m = __vite__mapDeps,
  d = m.f ||
    (m.f = [
      "./game-villages-v2.js",
      "./three.core-xXX0mxsb.js",
      "./physics--bs4eQnC.js",
      "./kartModel-v2.js",
      "./renderer-B07I7Q4K.js",
    ]),
) => i.map((i) => d[i]);
import {
  $ as e,
  A as t,
  At as n,
  Bt as r,
  Ct as i,
  Dt as a,
  Et as o,
  F as s,
  G as c,
  Gn as l,
  Hn as u,
  In as d,
  It as f,
  K as p,
  Kn as m,
  Lt as h,
  Mt as g,
  Nt as _,
  Ot as v,
  Q as y,
  Rt as ee,
  Tt as b,
  Un as te,
  V as x,
  Vn as ne,
  Vt as re,
  X as S,
  Y as ie,
  Z as C,
  a as ae,
  at as oe,
  bt as w,
  c as se,
  cr as ce,
  ct as le,
  dr as ue,
  ft as de,
  g as T,
  gt as fe,
  h as E,
  ht as D,
  i as pe,
  kn as me,
  kt as he,
  lr as O,
  lt as ge,
  m as _e,
  mt as ve,
  n as ye,
  nt as be,
  ot as xe,
  pt as k,
  q as Se,
  qn as Ce,
  rt as we,
  s as A,
  st as Te,
  ut as j,
  vt as M,
  wt as Ee,
  yt as De,
  zt as Oe,
} from "./three.core-xXX0mxsb.js";
var ke = Object.defineProperty,
  Ae = (e, t) => {
    let n = {};
    for (var r in e) ke(n, r, { get: e[r], enumerable: !0 });
    return (t || ke(n, Symbol.toStringTag, { value: `Module` }), n);
  };
(function () {
  let e = document.createElement(`link`).relList;
  if (e && e.supports && e.supports(`modulepreload`)) return;
  for (let e of document.querySelectorAll(`link[rel="modulepreload"]`)) n(e);
  new MutationObserver((e) => {
    for (let t of e)
      if (t.type === `childList`)
        for (let e of t.addedNodes)
          e.tagName === `LINK` && e.rel === `modulepreload` && n(e);
  }).observe(document, { childList: !0, subtree: !0 });
  function t(e) {
    let t = {};
    return (
      e.integrity && (t.integrity = e.integrity),
      e.referrerPolicy && (t.referrerPolicy = e.referrerPolicy),
      (t.credentials =
        e.crossOrigin === `use-credentials`
          ? `include`
          : e.crossOrigin === `anonymous`
            ? `omit`
            : `same-origin`),
      t
    );
  }
  function n(e) {
    if (e.ep) return;
    e.ep = !0;
    let n = t(e);
    fetch(e.href, n);
  }
})();
function je(e, t = !1) {
  let n = e[0].index !== null,
    r = new Set(Object.keys(e[0].attributes)),
    i = new Set(Object.keys(e[0].morphAttributes)),
    a = {},
    o = {},
    s = e[0].morphTargetsRelative,
    c = new se(),
    l = 0;
  for (let u = 0; u < e.length; ++u) {
    let d = e[u],
      f = 0;
    if (n !== (d.index !== null))
      return (
        console.error(
          `THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index ` +
            u +
            `. All geometries must have compatible attributes; make sure index attribute exists among all geometries, or in none of them.`,
        ),
        null
      );
    for (let e in d.attributes) {
      if (!r.has(e))
        return (
          console.error(
            `THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index ` +
              u +
              `. All geometries must have compatible attributes; make sure "` +
              e +
              `" attribute exists among all geometries, or in none of them.`,
          ),
          null
        );
      (a[e] === void 0 && (a[e] = []), a[e].push(d.attributes[e]), f++);
    }
    if (f !== r.size)
      return (
        console.error(
          `THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index ` +
            u +
            `. Make sure all geometries have the same number of attributes.`,
        ),
        null
      );
    if (s !== d.morphTargetsRelative)
      return (
        console.error(
          `THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index ` +
            u +
            `. .morphTargetsRelative must be consistent throughout all geometries.`,
        ),
        null
      );
    for (let e in d.morphAttributes) {
      if (!i.has(e))
        return (
          console.error(
            `THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index ` +
              u +
              `.  .morphAttributes must be consistent throughout all geometries.`,
          ),
          null
        );
      (o[e] === void 0 && (o[e] = []), o[e].push(d.morphAttributes[e]));
    }
    if (t) {
      let e;
      if (n) e = d.index.count;
      else if (d.attributes.position !== void 0)
        e = d.attributes.position.count;
      else
        return (
          console.error(
            `THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index ` +
              u +
              `. The geometry must have either an index or a position attribute`,
          ),
          null
        );
      (c.addGroup(l, e, u), (l += e));
    }
  }
  if (n) {
    let t = 0,
      n = [];
    for (let r = 0; r < e.length; ++r) {
      let i = e[r].index;
      for (let e = 0; e < i.count; ++e) n.push(i.getX(e) + t);
      t += e[r].attributes.position.count;
    }
    c.setIndex(n);
  }
  for (let e in a) {
    let t = Me(a[e]);
    if (!t)
      return (
        console.error(
          `THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the ` +
            e +
            ` attribute.`,
        ),
        null
      );
    c.setAttribute(e, t);
  }
  for (let e in o) {
    let t = o[e][0].length;
    if (t !== 0) {
      ((c.morphAttributes = c.morphAttributes || {}),
        (c.morphAttributes[e] = []));
      for (let n = 0; n < t; ++n) {
        let t = [];
        for (let r = 0; r < o[e].length; ++r) t.push(o[e][r][n]);
        let r = Me(t);
        if (!r)
          return (
            console.error(
              `THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the ` +
                e +
                ` morphAttribute.`,
            ),
            null
          );
        c.morphAttributes[e].push(r);
      }
    }
  }
  return c;
}
function Me(e) {
  let t,
    n,
    r,
    i = -1,
    a = 0;
  for (let o = 0; o < e.length; ++o) {
    let s = e[o];
    if ((t === void 0 && (t = s.array.constructor), t !== s.array.constructor))
      return (
        console.error(
          `THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.array must be of consistent array types across matching attributes.`,
        ),
        null
      );
    if ((n === void 0 && (n = s.itemSize), n !== s.itemSize))
      return (
        console.error(
          `THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.itemSize must be consistent across matching attributes.`,
        ),
        null
      );
    if ((r === void 0 && (r = s.normalized), r !== s.normalized))
      return (
        console.error(
          `THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.normalized must be consistent across matching attributes.`,
        ),
        null
      );
    if ((i === -1 && (i = s.gpuType), i !== s.gpuType))
      return (
        console.error(
          `THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.gpuType must be consistent across matching attributes.`,
        ),
        null
      );
    a += s.count * n;
  }
  let o = new t(a),
    s = new A(o, n, r),
    c = 0;
  for (let t = 0; t < e.length; ++t) {
    let r = e[t];
    if (r.isInterleavedBufferAttribute) {
      let e = c / n;
      for (let t = 0, i = r.count; t < i; t++)
        for (let i = 0; i < n; i++) {
          let n = r.getComponent(t, i);
          s.setComponent(t + e, i, n);
        }
    } else o.set(r.array, c);
    c += r.count * n;
  }
  return (i !== void 0 && (s.gpuType = i), s);
}
function Ne(e, t) {
  if (t === 0)
    return (
      console.warn(
        `THREE.BufferGeometryUtils.toTrianglesDrawMode(): Geometry already defined as triangles.`,
      ),
      e
    );
  if (t === 2 || t === 1) {
    let n = e.getIndex();
    if (n === null) {
      let t = [],
        r = e.getAttribute(`position`);
      if (r !== void 0) {
        for (let e = 0; e < r.count; e++) t.push(e);
        (e.setIndex(t), (n = e.getIndex()));
      } else
        return (
          console.error(
            `THREE.BufferGeometryUtils.toTrianglesDrawMode(): Undefined position attribute. Processing not possible.`,
          ),
          e
        );
    }
    let r = n.count - 2,
      i = [];
    if (t === 2)
      for (let e = 1; e <= r; e++)
        (i.push(n.getX(0)), i.push(n.getX(e)), i.push(n.getX(e + 1)));
    else
      for (let e = 0; e < r; e++)
        e % 2 == 0
          ? (i.push(n.getX(e)), i.push(n.getX(e + 1)), i.push(n.getX(e + 2)))
          : (i.push(n.getX(e + 2)), i.push(n.getX(e + 1)), i.push(n.getX(e)));
    return (
      i.length / 3 !== r &&
        console.error(
          `THREE.BufferGeometryUtils.toTrianglesDrawMode(): Unable to generate correct amount of triangles.`,
        ),
      e.setIndex(i),
      e.clearGroups(),
      e
    );
  }
  return (
    console.error(
      `THREE.BufferGeometryUtils.toTrianglesDrawMode(): Unknown draw mode:`,
      t,
    ),
    e
  );
}
function Pe(e) {
  let t = new Map(),
    n = new Map(),
    r = e.clone();
  return (
    Fe(e, r, function (e, r) {
      (t.set(r, e), n.set(e, r));
    }),
    r.traverse(function (e) {
      if (!e.isSkinnedMesh) return;
      let r = e,
        i = t.get(e),
        a = i.skeleton.bones;
      ((r.skeleton = i.skeleton.clone()),
        r.bindMatrix.copy(i.bindMatrix),
        (r.skeleton.bones = a.map(function (e) {
          return n.get(e);
        })),
        r.bind(r.skeleton, r.bindMatrix));
    }),
    r
  );
}
function Fe(e, t, n) {
  n(e, t);
  for (let r = 0; r < e.children.length; r++)
    Fe(e.children[r], t.children[r], n);
}
var Ie = class extends de {
  constructor(e) {
    (super(e),
      (this.dracoLoader = null),
      (this.ktx2Loader = null),
      (this.meshoptDecoder = null),
      (this.pluginCallbacks = []),
      this.register(function (e) {
        return new Ve(e);
      }),
      this.register(function (e) {
        return new He(e);
      }),
      this.register(function (e) {
        return new Ze(e);
      }),
      this.register(function (e) {
        return new Qe(e);
      }),
      this.register(function (e) {
        return new $e(e);
      }),
      this.register(function (e) {
        return new We(e);
      }),
      this.register(function (e) {
        return new Ge(e);
      }),
      this.register(function (e) {
        return new Ke(e);
      }),
      this.register(function (e) {
        return new qe(e);
      }),
      this.register(function (e) {
        return new Be(e);
      }),
      this.register(function (e) {
        return new Je(e);
      }),
      this.register(function (e) {
        return new Ue(e);
      }),
      this.register(function (e) {
        return new Xe(e);
      }),
      this.register(function (e) {
        return new Ye(e);
      }),
      this.register(function (e) {
        return new Re(e);
      }),
      this.register(function (e) {
        return new et(e, P.EXT_MESHOPT_COMPRESSION);
      }),
      this.register(function (e) {
        return new et(e, P.KHR_MESHOPT_COMPRESSION);
      }),
      this.register(function (e) {
        return new tt(e);
      }));
  }
  load(e, t, n, r) {
    let i = this,
      a;
    if (this.resourcePath !== ``) a = this.resourcePath;
    else if (this.path !== ``) {
      let t = k.extractUrlBase(e);
      a = k.resolveURL(t, this.path);
    } else a = k.extractUrlBase(e);
    this.manager.itemStart(e);
    let o = function (t) {
        (r ? r(t) : console.error(t),
          i.manager.itemError(e),
          i.manager.itemEnd(e));
      },
      c = new s(this.manager);
    (c.setPath(this.path),
      c.setResponseType(`arraybuffer`),
      c.setRequestHeader(this.requestHeader),
      c.setWithCredentials(this.withCredentials),
      c.load(
        e,
        function (n) {
          try {
            i.parse(
              n,
              a,
              function (n) {
                (t(n), i.manager.itemEnd(e));
              },
              o,
            );
          } catch (e) {
            o(e);
          }
        },
        n,
        o,
      ));
  }
  setDRACOLoader(e) {
    return ((this.dracoLoader = e), this);
  }
  setKTX2Loader(e) {
    return ((this.ktx2Loader = e), this);
  }
  setMeshoptDecoder(e) {
    return ((this.meshoptDecoder = e), this);
  }
  register(e) {
    return (
      this.pluginCallbacks.indexOf(e) === -1 && this.pluginCallbacks.push(e),
      this
    );
  }
  unregister(e) {
    return (
      this.pluginCallbacks.indexOf(e) !== -1 &&
        this.pluginCallbacks.splice(this.pluginCallbacks.indexOf(e), 1),
      this
    );
  }
  parse(e, t, n, r) {
    let i,
      a = {},
      o = {},
      s = new TextDecoder();
    if (typeof e == `string`) i = JSON.parse(e);
    else if (e instanceof ArrayBuffer) {
      if (s.decode(new Uint8Array(e, 0, 4)) === nt) {
        try {
          a[P.KHR_BINARY_GLTF] = new it(e);
        } catch (e) {
          r && r(e);
          return;
        }
        i = JSON.parse(a[P.KHR_BINARY_GLTF].content);
      } else i = JSON.parse(s.decode(e));
    } else i = e;
    if (i.asset === void 0 || i.asset.version[0] < 2) {
      r &&
        r(
          Error(
            `THREE.GLTFLoader: Unsupported asset. glTF versions >=2.0 are supported.`,
          ),
        );
      return;
    }
    let c = new Tt(i, {
      path: t || this.resourcePath || ``,
      crossOrigin: this.crossOrigin,
      requestHeader: this.requestHeader,
      manager: this.manager,
      ktx2Loader: this.ktx2Loader,
      meshoptDecoder: this.meshoptDecoder,
    });
    c.fileLoader.setRequestHeader(this.requestHeader);
    for (let e = 0; e < this.pluginCallbacks.length; e++) {
      let t = this.pluginCallbacks[e](c);
      (t.name ||
        console.error(`THREE.GLTFLoader: Invalid plugin found: missing name`),
        (o[t.name] = t),
        (a[t.name] = !0));
    }
    if (i.extensionsUsed)
      for (let e = 0; e < i.extensionsUsed.length; ++e) {
        let t = i.extensionsUsed[e],
          n = i.extensionsRequired || [];
        switch (t) {
          case P.KHR_MATERIALS_UNLIT:
            a[t] = new ze();
            break;
          case P.KHR_DRACO_MESH_COMPRESSION:
            a[t] = new at(i, this.dracoLoader);
            break;
          case P.KHR_TEXTURE_TRANSFORM:
            a[t] = new ot();
            break;
          case P.KHR_MESH_QUANTIZATION:
            a[t] = new st();
            break;
          default:
            n.indexOf(t) >= 0 &&
              o[t] === void 0 &&
              console.warn(`THREE.GLTFLoader: Unknown extension "` + t + `".`);
        }
      }
    (c.setExtensions(a), c.setPlugins(o), c.parse(n, r));
  }
  parseAsync(e, t) {
    let n = this;
    return new Promise(function (r, i) {
      n.parse(e, t, r, i);
    });
  }
};
function Le() {
  let e = {};
  return {
    get: function (t) {
      return e[t];
    },
    add: function (t, n) {
      e[t] = n;
    },
    remove: function (t) {
      delete e[t];
    },
    removeAll: function () {
      e = {};
    },
  };
}
function N(e, t, n) {
  let r = e.json.materials[t];
  return r.extensions && r.extensions[n] ? r.extensions[n] : null;
}
var P = {
    KHR_BINARY_GLTF: `KHR_binary_glTF`,
    KHR_DRACO_MESH_COMPRESSION: `KHR_draco_mesh_compression`,
    KHR_LIGHTS_PUNCTUAL: `KHR_lights_punctual`,
    KHR_MATERIALS_CLEARCOAT: `KHR_materials_clearcoat`,
    KHR_MATERIALS_DISPERSION: `KHR_materials_dispersion`,
    KHR_MATERIALS_IOR: `KHR_materials_ior`,
    KHR_MATERIALS_SHEEN: `KHR_materials_sheen`,
    KHR_MATERIALS_SPECULAR: `KHR_materials_specular`,
    KHR_MATERIALS_TRANSMISSION: `KHR_materials_transmission`,
    KHR_MATERIALS_IRIDESCENCE: `KHR_materials_iridescence`,
    KHR_MATERIALS_ANISOTROPY: `KHR_materials_anisotropy`,
    KHR_MATERIALS_UNLIT: `KHR_materials_unlit`,
    KHR_MATERIALS_VOLUME: `KHR_materials_volume`,
    KHR_TEXTURE_BASISU: `KHR_texture_basisu`,
    KHR_TEXTURE_TRANSFORM: `KHR_texture_transform`,
    KHR_MESH_QUANTIZATION: `KHR_mesh_quantization`,
    KHR_MATERIALS_EMISSIVE_STRENGTH: `KHR_materials_emissive_strength`,
    EXT_MATERIALS_BUMP: `EXT_materials_bump`,
    EXT_TEXTURE_WEBP: `EXT_texture_webp`,
    EXT_TEXTURE_AVIF: `EXT_texture_avif`,
    EXT_MESHOPT_COMPRESSION: `EXT_meshopt_compression`,
    KHR_MESHOPT_COMPRESSION: `KHR_meshopt_compression`,
    EXT_MESH_GPU_INSTANCING: `EXT_mesh_gpu_instancing`,
  },
  Re = class {
    constructor(e) {
      ((this.parser = e),
        (this.name = P.KHR_LIGHTS_PUNCTUAL),
        (this.cache = { refs: {}, uses: {} }));
    }
    _markDefs() {
      let e = this.parser,
        t = this.parser.json.nodes || [];
      for (let n = 0, r = t.length; n < r; n++) {
        let r = t[n];
        r.extensions &&
          r.extensions[this.name] &&
          r.extensions[this.name].light !== void 0 &&
          e._addNodeRef(this.cache, r.extensions[this.name].light);
      }
    }
    _loadLight(e) {
      let n = this.parser,
        r = `light:` + e,
        i = n.cache.get(r);
      if (i) return i;
      let a = n.json,
        o = (((a.extensions && a.extensions[this.name]) || {}).lights || [])[e],
        s,
        c = new E(16777215);
      o.color !== void 0 && c.setRGB(o.color[0], o.color[1], o.color[2], j);
      let u = o.range === void 0 ? 0 : o.range;
      switch (o.type) {
        case `directional`:
          ((s = new t(c)), s.target.position.set(0, 0, -1), s.add(s.target));
          break;
        case `point`:
          ((s = new f(c)), (s.distance = u));
          break;
        case `spot`:
          ((s = new l(c)),
            (s.distance = u),
            (o.spot = o.spot || {}),
            (o.spot.innerConeAngle =
              o.spot.innerConeAngle === void 0 ? 0 : o.spot.innerConeAngle),
            (o.spot.outerConeAngle =
              o.spot.outerConeAngle === void 0
                ? Math.PI / 4
                : o.spot.outerConeAngle),
            (s.angle = o.spot.outerConeAngle),
            (s.penumbra = 1 - o.spot.innerConeAngle / o.spot.outerConeAngle),
            s.target.position.set(0, 0, -1),
            s.add(s.target));
          break;
        default:
          throw Error(`THREE.GLTFLoader: Unexpected light type: ` + o.type);
      }
      return (
        s.position.set(0, 0, 0),
        B(s, o),
        o.intensity !== void 0 && (s.intensity = o.intensity),
        (s.name = n.createUniqueName(o.name || `light_` + e)),
        (i = Promise.resolve(s)),
        n.cache.add(r, i),
        i
      );
    }
    getDependency(e, t) {
      if (e === `light`) return this._loadLight(t);
    }
    createNodeAttachment(e) {
      let t = this,
        n = this.parser,
        r = n.json.nodes[e],
        i = ((r.extensions && r.extensions[this.name]) || {}).light;
      return i === void 0
        ? null
        : this._loadLight(i).then(function (e) {
            return n._getNodeRef(t.cache, i, e);
          });
    }
  },
  ze = class {
    constructor() {
      this.name = P.KHR_MATERIALS_UNLIT;
    }
    getMaterialType() {
      return w;
    }
    extendParams(e, t, n) {
      let r = [];
      ((e.color = new E(1, 1, 1)), (e.opacity = 1));
      let i = t.pbrMetallicRoughness;
      if (i) {
        if (Array.isArray(i.baseColorFactor)) {
          let t = i.baseColorFactor;
          (e.color.setRGB(t[0], t[1], t[2], j), (e.opacity = t[3]));
        }
        i.baseColorTexture !== void 0 &&
          r.push(n.assignTexture(e, `map`, i.baseColorTexture, d));
      }
      return Promise.all(r);
    }
  },
  Be = class {
    constructor(e) {
      ((this.parser = e), (this.name = P.KHR_MATERIALS_EMISSIVE_STRENGTH));
    }
    extendMaterialParams(e, t) {
      let n = N(this.parser, e, this.name);
      return (
        n === null ||
          (n.emissiveStrength !== void 0 &&
            (t.emissiveIntensity = n.emissiveStrength)),
        Promise.resolve()
      );
    }
  },
  Ve = class {
    constructor(e) {
      ((this.parser = e), (this.name = P.KHR_MATERIALS_CLEARCOAT));
    }
    getMaterialType(e) {
      return N(this.parser, e, this.name) === null ? null : i;
    }
    extendMaterialParams(e, t) {
      let n = N(this.parser, e, this.name);
      if (n === null) return Promise.resolve();
      let r = [];
      if (
        (n.clearcoatFactor !== void 0 && (t.clearcoat = n.clearcoatFactor),
        n.clearcoatTexture !== void 0 &&
          r.push(
            this.parser.assignTexture(t, `clearcoatMap`, n.clearcoatTexture),
          ),
        n.clearcoatRoughnessFactor !== void 0 &&
          (t.clearcoatRoughness = n.clearcoatRoughnessFactor),
        n.clearcoatRoughnessTexture !== void 0 &&
          r.push(
            this.parser.assignTexture(
              t,
              `clearcoatRoughnessMap`,
              n.clearcoatRoughnessTexture,
            ),
          ),
        n.clearcoatNormalTexture !== void 0 &&
          (r.push(
            this.parser.assignTexture(
              t,
              `clearcoatNormalMap`,
              n.clearcoatNormalTexture,
            ),
          ),
          n.clearcoatNormalTexture.scale !== void 0))
      ) {
        let e = n.clearcoatNormalTexture.scale;
        t.clearcoatNormalScale = new ce(e, e);
      }
      return Promise.all(r);
    }
  },
  He = class {
    constructor(e) {
      ((this.parser = e), (this.name = P.KHR_MATERIALS_DISPERSION));
    }
    getMaterialType(e) {
      return N(this.parser, e, this.name) === null ? null : i;
    }
    extendMaterialParams(e, t) {
      let n = N(this.parser, e, this.name);
      return (
        n === null ||
          (t.dispersion = n.dispersion === void 0 ? 0 : n.dispersion),
        Promise.resolve()
      );
    }
  },
  Ue = class {
    constructor(e) {
      ((this.parser = e), (this.name = P.KHR_MATERIALS_IRIDESCENCE));
    }
    getMaterialType(e) {
      return N(this.parser, e, this.name) === null ? null : i;
    }
    extendMaterialParams(e, t) {
      let n = N(this.parser, e, this.name);
      if (n === null) return Promise.resolve();
      let r = [];
      return (
        n.iridescenceFactor !== void 0 && (t.iridescence = n.iridescenceFactor),
        n.iridescenceTexture !== void 0 &&
          r.push(
            this.parser.assignTexture(
              t,
              `iridescenceMap`,
              n.iridescenceTexture,
            ),
          ),
        n.iridescenceIor !== void 0 && (t.iridescenceIOR = n.iridescenceIor),
        t.iridescenceThicknessRange === void 0 &&
          (t.iridescenceThicknessRange = [100, 400]),
        n.iridescenceThicknessMinimum !== void 0 &&
          (t.iridescenceThicknessRange[0] = n.iridescenceThicknessMinimum),
        n.iridescenceThicknessMaximum !== void 0 &&
          (t.iridescenceThicknessRange[1] = n.iridescenceThicknessMaximum),
        n.iridescenceThicknessTexture !== void 0 &&
          r.push(
            this.parser.assignTexture(
              t,
              `iridescenceThicknessMap`,
              n.iridescenceThicknessTexture,
            ),
          ),
        Promise.all(r)
      );
    }
  },
  We = class {
    constructor(e) {
      ((this.parser = e), (this.name = P.KHR_MATERIALS_SHEEN));
    }
    getMaterialType(e) {
      return N(this.parser, e, this.name) === null ? null : i;
    }
    extendMaterialParams(e, t) {
      let n = N(this.parser, e, this.name);
      if (n === null) return Promise.resolve();
      let r = [];
      if (
        ((t.sheenColor = new E(0, 0, 0)),
        (t.sheenRoughness = 0),
        (t.sheen = 1),
        n.sheenColorFactor !== void 0)
      ) {
        let e = n.sheenColorFactor;
        t.sheenColor.setRGB(e[0], e[1], e[2], j);
      }
      return (
        n.sheenRoughnessFactor !== void 0 &&
          (t.sheenRoughness = n.sheenRoughnessFactor),
        n.sheenColorTexture !== void 0 &&
          r.push(
            this.parser.assignTexture(
              t,
              `sheenColorMap`,
              n.sheenColorTexture,
              d,
            ),
          ),
        n.sheenRoughnessTexture !== void 0 &&
          r.push(
            this.parser.assignTexture(
              t,
              `sheenRoughnessMap`,
              n.sheenRoughnessTexture,
            ),
          ),
        Promise.all(r)
      );
    }
  },
  Ge = class {
    constructor(e) {
      ((this.parser = e), (this.name = P.KHR_MATERIALS_TRANSMISSION));
    }
    getMaterialType(e) {
      return N(this.parser, e, this.name) === null ? null : i;
    }
    extendMaterialParams(e, t) {
      let n = N(this.parser, e, this.name);
      if (n === null) return Promise.resolve();
      let r = [];
      return (
        n.transmissionFactor !== void 0 &&
          (t.transmission = n.transmissionFactor),
        n.transmissionTexture !== void 0 &&
          r.push(
            this.parser.assignTexture(
              t,
              `transmissionMap`,
              n.transmissionTexture,
            ),
          ),
        Promise.all(r)
      );
    }
  },
  Ke = class {
    constructor(e) {
      ((this.parser = e), (this.name = P.KHR_MATERIALS_VOLUME));
    }
    getMaterialType(e) {
      return N(this.parser, e, this.name) === null ? null : i;
    }
    extendMaterialParams(e, t) {
      let n = N(this.parser, e, this.name);
      if (n === null) return Promise.resolve();
      let r = [];
      ((t.thickness = n.thicknessFactor === void 0 ? 0 : n.thicknessFactor),
        n.thicknessTexture !== void 0 &&
          r.push(
            this.parser.assignTexture(t, `thicknessMap`, n.thicknessTexture),
          ),
        (t.attenuationDistance = n.attenuationDistance || 1 / 0));
      let i = n.attenuationColor || [1, 1, 1];
      return (
        (t.attenuationColor = new E().setRGB(i[0], i[1], i[2], j)),
        Promise.all(r)
      );
    }
  },
  qe = class {
    constructor(e) {
      ((this.parser = e), (this.name = P.KHR_MATERIALS_IOR));
    }
    getMaterialType(e) {
      return N(this.parser, e, this.name) === null ? null : i;
    }
    extendMaterialParams(e, t) {
      let n = N(this.parser, e, this.name);
      return n === null
        ? Promise.resolve()
        : ((t.ior = n.ior === void 0 ? 1.5 : n.ior),
          t.ior === 0 && (t.ior = 1e3),
          Promise.resolve());
    }
  },
  Je = class {
    constructor(e) {
      ((this.parser = e), (this.name = P.KHR_MATERIALS_SPECULAR));
    }
    getMaterialType(e) {
      return N(this.parser, e, this.name) === null ? null : i;
    }
    extendMaterialParams(e, t) {
      let n = N(this.parser, e, this.name);
      if (n === null) return Promise.resolve();
      let r = [];
      ((t.specularIntensity =
        n.specularFactor === void 0 ? 1 : n.specularFactor),
        n.specularTexture !== void 0 &&
          r.push(
            this.parser.assignTexture(
              t,
              `specularIntensityMap`,
              n.specularTexture,
            ),
          ));
      let i = n.specularColorFactor || [1, 1, 1];
      return (
        (t.specularColor = new E().setRGB(i[0], i[1], i[2], j)),
        n.specularColorTexture !== void 0 &&
          r.push(
            this.parser.assignTexture(
              t,
              `specularColorMap`,
              n.specularColorTexture,
              d,
            ),
          ),
        Promise.all(r)
      );
    }
  },
  Ye = class {
    constructor(e) {
      ((this.parser = e), (this.name = P.EXT_MATERIALS_BUMP));
    }
    getMaterialType(e) {
      return N(this.parser, e, this.name) === null ? null : i;
    }
    extendMaterialParams(e, t) {
      let n = N(this.parser, e, this.name);
      if (n === null) return Promise.resolve();
      let r = [];
      return (
        (t.bumpScale = n.bumpFactor === void 0 ? 1 : n.bumpFactor),
        n.bumpTexture !== void 0 &&
          r.push(this.parser.assignTexture(t, `bumpMap`, n.bumpTexture)),
        Promise.all(r)
      );
    }
  },
  Xe = class {
    constructor(e) {
      ((this.parser = e), (this.name = P.KHR_MATERIALS_ANISOTROPY));
    }
    getMaterialType(e) {
      return N(this.parser, e, this.name) === null ? null : i;
    }
    extendMaterialParams(e, t) {
      let n = N(this.parser, e, this.name);
      if (n === null) return Promise.resolve();
      let r = [];
      return (
        n.anisotropyStrength !== void 0 &&
          (t.anisotropy = n.anisotropyStrength),
        n.anisotropyRotation !== void 0 &&
          (t.anisotropyRotation = n.anisotropyRotation),
        n.anisotropyTexture !== void 0 &&
          r.push(
            this.parser.assignTexture(t, `anisotropyMap`, n.anisotropyTexture),
          ),
        Promise.all(r)
      );
    }
  },
  Ze = class {
    constructor(e) {
      ((this.parser = e), (this.name = P.KHR_TEXTURE_BASISU));
    }
    loadTexture(e) {
      let t = this.parser,
        n = t.json,
        r = n.textures[e];
      if (!r.extensions || !r.extensions[this.name]) return null;
      let i = r.extensions[this.name],
        a = t.options.ktx2Loader;
      if (!a) {
        if (
          n.extensionsRequired &&
          n.extensionsRequired.indexOf(this.name) >= 0
        )
          throw Error(
            `THREE.GLTFLoader: setKTX2Loader must be called before loading KTX2 textures`,
          );
        return null;
      }
      return t.loadTextureImage(e, i.source, a);
    }
  },
  Qe = class {
    constructor(e) {
      ((this.parser = e), (this.name = P.EXT_TEXTURE_WEBP));
    }
    loadTexture(e) {
      let t = this.name,
        n = this.parser,
        r = n.json,
        i = r.textures[e];
      if (!i.extensions || !i.extensions[t]) return null;
      let a = i.extensions[t],
        o = r.images[a.source],
        s = n.textureLoader;
      if (o.uri) {
        let e = n.options.manager.getHandler(o.uri);
        e !== null && (s = e);
      }
      return n.loadTextureImage(e, a.source, s);
    }
  },
  $e = class {
    constructor(e) {
      ((this.parser = e), (this.name = P.EXT_TEXTURE_AVIF));
    }
    loadTexture(e) {
      let t = this.name,
        n = this.parser,
        r = n.json,
        i = r.textures[e];
      if (!i.extensions || !i.extensions[t]) return null;
      let a = i.extensions[t],
        o = r.images[a.source],
        s = n.textureLoader;
      if (o.uri) {
        let e = n.options.manager.getHandler(o.uri);
        e !== null && (s = e);
      }
      return n.loadTextureImage(e, a.source, s);
    }
  },
  et = class {
    constructor(e, t) {
      ((this.name = t), (this.parser = e));
    }
    loadBufferView(e) {
      let t = this.parser.json,
        n = t.bufferViews[e];
      if (n.extensions && n.extensions[this.name]) {
        let e = n.extensions[this.name],
          r = this.parser.getDependency(`buffer`, e.buffer),
          i = this.parser.options.meshoptDecoder;
        if (!i || !i.supported) {
          if (
            t.extensionsRequired &&
            t.extensionsRequired.indexOf(this.name) >= 0
          )
            throw Error(
              `THREE.GLTFLoader: setMeshoptDecoder must be called before loading compressed files`,
            );
          return null;
        }
        return r.then(function (t) {
          let n = e.byteOffset || 0,
            r = e.byteLength || 0,
            a = e.count,
            o = e.byteStride,
            s = new Uint8Array(t, n, r);
          return i.decodeGltfBufferAsync
            ? i
                .decodeGltfBufferAsync(a, o, s, e.mode, e.filter)
                .then(function (e) {
                  return e.buffer;
                })
            : i.ready.then(function () {
                let t = new ArrayBuffer(a * o);
                return (
                  i.decodeGltfBuffer(
                    new Uint8Array(t),
                    a,
                    o,
                    s,
                    e.mode,
                    e.filter,
                  ),
                  t
                );
              });
        });
      }
      return null;
    }
  },
  tt = class {
    constructor(e) {
      ((this.name = P.EXT_MESH_GPU_INSTANCING), (this.parser = e));
    }
    createNodeMesh(e) {
      let t = this.parser.json,
        i = t.nodes[e];
      if (!i.extensions || !i.extensions[this.name] || i.mesh === void 0)
        return null;
      let a = t.meshes[i.mesh];
      for (let e of a.primitives)
        if (
          e.mode !== I.TRIANGLES &&
          e.mode !== I.TRIANGLE_STRIP &&
          e.mode !== I.TRIANGLE_FAN &&
          e.mode !== void 0
        )
          return null;
      let o = i.extensions[this.name].attributes,
        s = [],
        c = {};
      for (let e in o)
        s.push(
          this.parser
            .getDependency(`accessor`, o[e])
            .then((t) => ((c[e] = t), c[e])),
        );
      return s.length < 1
        ? null
        : (s.push(this.parser.createNodeMesh(e)),
          Promise.all(s).then((e) => {
            let t = e.pop(),
              i = t.isGroup ? t.children : [t],
              a = e[0].count,
              o = [];
            for (let e of i) {
              let t = new M(),
                i = new O(),
                s = new r(),
                l = new O(1, 1, 1),
                u = new Se(e.geometry, e.material, a);
              for (let e = 0; e < a; e++)
                (c.TRANSLATION && i.fromBufferAttribute(c.TRANSLATION, e),
                  c.ROTATION && s.fromBufferAttribute(c.ROTATION, e),
                  c.SCALE && l.fromBufferAttribute(c.SCALE, e),
                  u.setMatrixAt(e, t.compose(i, s, l)));
              let d = null;
              for (let e in c)
                if (e === `_COLOR_0`) {
                  let t = c[e];
                  u.instanceColor = new p(t.array, t.itemSize, t.normalized);
                } else if (
                  e !== `TRANSLATION` &&
                  e !== `ROTATION` &&
                  e !== `SCALE`
                ) {
                  if (d === null) {
                    let e = u.geometry;
                    ((d = new se()), (d.name = e.name));
                    for (let t in e.attributes)
                      d.setAttribute(t, e.attributes[t]);
                    for (let t in e.morphAttributes)
                      d.morphAttributes[t] = e.morphAttributes[t];
                    (e.index !== null && d.setIndex(e.index),
                      (d.morphTargetsRelative = e.morphTargetsRelative));
                    for (let t of e.groups)
                      d.addGroup(t.start, t.count, t.materialIndex);
                    (e.boundingBox !== null &&
                      (d.boundingBox = e.boundingBox.clone()),
                      e.boundingSphere !== null &&
                        (d.boundingSphere = e.boundingSphere.clone()),
                      (d.drawRange.start = e.drawRange.start),
                      (d.drawRange.count = e.drawRange.count),
                      (d.userData = Object.assign({}, e.userData)),
                      (u.geometry = d));
                  }
                  let t = c[e];
                  d.setAttribute(e, new p(t.array, t.itemSize, t.normalized));
                }
              (n.prototype.copy.call(u, e),
                this.parser.assignFinalMaterial(u),
                o.push(u));
            }
            return t.isGroup ? (t.clear(), t.add(...o), t) : o[0];
          }));
    }
  },
  nt = `glTF`,
  F = 12,
  rt = { JSON: 1313821514, BIN: 5130562 },
  it = class {
    constructor(e) {
      ((this.name = P.KHR_BINARY_GLTF),
        (this.content = null),
        (this.body = null));
      let t = new DataView(e, 0, F),
        n = new TextDecoder();
      if (
        ((this.header = {
          magic: n.decode(new Uint8Array(e.slice(0, 4))),
          version: t.getUint32(4, !0),
          length: t.getUint32(8, !0),
        }),
        this.header.magic !== nt)
      )
        throw Error(`THREE.GLTFLoader: Unsupported glTF-Binary header.`);
      if (this.header.version < 2)
        throw Error(`THREE.GLTFLoader: Legacy binary file detected.`);
      let r = this.header.length - F,
        i = new DataView(e, F),
        a = 0;
      for (; a < r;) {
        let t = i.getUint32(a, !0);
        a += 4;
        let r = i.getUint32(a, !0);
        if (((a += 4), r === rt.JSON)) {
          let r = new Uint8Array(e, F + a, t);
          this.content = n.decode(r);
        } else if (r === rt.BIN) {
          let n = F + a;
          this.body = e.slice(n, n + t);
        }
        a += t;
      }
      if (this.content === null)
        throw Error(`THREE.GLTFLoader: JSON content not found.`);
    }
  },
  at = class {
    constructor(e, t) {
      if (!t)
        throw Error(`THREE.GLTFLoader: No DRACOLoader instance provided.`);
      ((this.name = P.KHR_DRACO_MESH_COMPRESSION),
        (this.json = e),
        (this.dracoLoader = t),
        this.dracoLoader.preload());
    }
    decodePrimitive(e, t) {
      let n = this.json,
        r = this.dracoLoader,
        i = e.extensions[this.name].bufferView,
        a = e.extensions[this.name].attributes,
        o = {},
        s = {},
        c = {};
      for (let e in a) {
        let t = mt[e] || e.toLowerCase();
        o[t] = a[e];
      }
      for (let t in e.attributes) {
        let r = mt[t] || t.toLowerCase();
        if (a[t] !== void 0) {
          let i = n.accessors[e.attributes[t]];
          ((c[r] = L[i.componentType].name), (s[r] = i.normalized === !0));
        }
      }
      return t.getDependency(`bufferView`, i).then(function (e) {
        return new Promise(function (t, n) {
          r.decodeDracoFile(
            e,
            function (e) {
              for (let t in e.attributes) {
                let n = e.attributes[t],
                  r = s[t];
                r !== void 0 && (n.normalized = r);
              }
              t(e);
            },
            o,
            c,
            j,
            n,
          );
        });
      });
    }
  },
  ot = class {
    constructor() {
      this.name = P.KHR_TEXTURE_TRANSFORM;
    }
    extendTexture(e, t) {
      if (
        (t.texCoord === void 0 || t.texCoord === e.channel) &&
        t.offset === void 0 &&
        t.rotation === void 0 &&
        t.scale === void 0
      )
        return e;
      if (
        ((e = e.clone()),
        t.texCoord !== void 0 && (e.channel = t.texCoord),
        t.offset !== void 0 && e.offset.fromArray(t.offset),
        t.rotation !== void 0 && (e.rotation = t.rotation),
        t.scale !== void 0 && e.repeat.fromArray(t.scale),
        t.rotation !== void 0)
      ) {
        let t = Math.cos(e.rotation),
          n = Math.sin(e.rotation);
        (e.matrix.set(
          e.repeat.x * t,
          e.repeat.y * n,
          e.offset.x,
          -e.repeat.x * n,
          e.repeat.y * t,
          e.offset.y,
          0,
          0,
          1,
        ),
          (e.matrixAutoUpdate = !1));
      }
      return ((e.needsUpdate = !0), e);
    }
  },
  st = class {
    constructor() {
      this.name = P.KHR_MESH_QUANTIZATION;
    }
  },
  ct = class extends C {
    constructor(e, t, n, r) {
      super(e, t, n, r);
    }
    copySampleValue_(e) {
      let t = this.resultBuffer,
        n = this.sampleValues,
        r = this.valueSize,
        i = e * r * 3 + r;
      for (let e = 0; e !== r; e++) t[e] = n[i + e];
      return t;
    }
    interpolate_(e, t, n, r) {
      let i = this.resultBuffer,
        a = this.sampleValues,
        o = this.valueSize,
        s = o * 2,
        c = o * 3,
        l = r - t,
        u = (n - t) / l,
        d = u * u,
        f = d * u,
        p = e * c,
        m = p - c,
        h = -2 * f + 3 * d,
        g = f - d,
        _ = 1 - h,
        v = g - d + u;
      for (let e = 0; e !== o; e++) {
        let t = a[m + e + o],
          n = a[m + e + s] * l,
          r = a[p + e + o],
          c = a[p + e] * l;
        i[e] = _ * t + v * n + h * r + g * c;
      }
      return i;
    }
  },
  lt = new r(),
  ut = class extends ct {
    interpolate_(e, t, n, r) {
      let i = super.interpolate_(e, t, n, r);
      return (lt.fromArray(i).normalize().toArray(i), i);
    }
  },
  I = {
    FLOAT: 5126,
    FLOAT_MAT3: 35675,
    FLOAT_MAT4: 35676,
    FLOAT_VEC2: 35664,
    FLOAT_VEC3: 35665,
    FLOAT_VEC4: 35666,
    LINEAR: 9729,
    REPEAT: 10497,
    SAMPLER_2D: 35678,
    POINTS: 0,
    LINES: 1,
    LINE_LOOP: 2,
    LINE_STRIP: 3,
    TRIANGLES: 4,
    TRIANGLE_STRIP: 5,
    TRIANGLE_FAN: 6,
    UNSIGNED_BYTE: 5121,
    UNSIGNED_SHORT: 5123,
  },
  L = {
    5120: Int8Array,
    5121: Uint8Array,
    5122: Int16Array,
    5123: Uint16Array,
    5125: Uint32Array,
    5126: Float32Array,
  },
  dt = { 9728: o, 9729: Te, 9984: v, 9985: ge, 9986: a, 9987: le },
  ft = { 33071: _e, 33648: b, 10497: me },
  pt = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4, MAT2: 4, MAT3: 9, MAT4: 16 },
  mt = {
    POSITION: `position`,
    NORMAL: `normal`,
    TANGENT: `tangent`,
    TEXCOORD_0: `uv`,
    TEXCOORD_1: `uv1`,
    TEXCOORD_2: `uv2`,
    TEXCOORD_3: `uv3`,
    COLOR_0: `color`,
    WEIGHTS_0: `skinWeight`,
    JOINTS_0: `skinIndex`,
  },
  R = {
    scale: `scale`,
    translation: `position`,
    rotation: `quaternion`,
    weights: `morphTargetInfluences`,
  },
  ht = { CUBICSPLINE: void 0, LINEAR: e, STEP: y },
  gt = { OPAQUE: `OPAQUE`, MASK: `MASK`, BLEND: `BLEND` };
function _t(e) {
  return (
    e.DefaultMaterial === void 0 &&
      (e.DefaultMaterial = new Ee({
        color: 16777215,
        emissive: 0,
        metalness: 1,
        roughness: 1,
        transparent: !1,
        depthTest: !0,
        side: 0,
      })),
    e.DefaultMaterial
  );
}
function z(e, t, n) {
  for (let r in n.extensions)
    e[r] === void 0 &&
      ((t.userData.gltfExtensions = t.userData.gltfExtensions || {}),
      (t.userData.gltfExtensions[r] = n.extensions[r]));
}
function B(e, t) {
  t.extras !== void 0 &&
    (typeof t.extras == `object`
      ? Object.assign(e.userData, t.extras)
      : console.warn(
          `THREE.GLTFLoader: Ignoring primitive type .extras, ` + t.extras,
        ));
}
function vt(e, t, n) {
  let r = !1,
    i = !1,
    a = !1;
  for (let e = 0, n = t.length; e < n; e++) {
    let n = t[e];
    if (
      (n.POSITION !== void 0 && (r = !0),
      n.NORMAL !== void 0 && (i = !0),
      n.COLOR_0 !== void 0 && (a = !0),
      r && i && a)
    )
      break;
  }
  if (!r && !i && !a) return Promise.resolve(e);
  let o = [],
    s = [],
    c = [];
  for (let l = 0, u = t.length; l < u; l++) {
    let u = t[l];
    if (r) {
      let t =
        u.POSITION === void 0
          ? e.attributes.position
          : n.getDependency(`accessor`, u.POSITION);
      o.push(t);
    }
    if (i) {
      let t =
        u.NORMAL === void 0
          ? e.attributes.normal
          : n.getDependency(`accessor`, u.NORMAL);
      s.push(t);
    }
    if (a) {
      let t =
        u.COLOR_0 === void 0
          ? e.attributes.color
          : n.getDependency(`accessor`, u.COLOR_0);
      c.push(t);
    }
  }
  return Promise.all([Promise.all(o), Promise.all(s), Promise.all(c)]).then(
    function (t) {
      let n = t[0],
        o = t[1],
        s = t[2];
      return (
        r && (e.morphAttributes.position = n),
        i && (e.morphAttributes.normal = o),
        a && (e.morphAttributes.color = s),
        (e.morphTargetsRelative = !0),
        e
      );
    },
  );
}
function yt(e, t) {
  if ((e.updateMorphTargets(), t.weights !== void 0))
    for (let n = 0, r = t.weights.length; n < r; n++)
      e.morphTargetInfluences[n] = t.weights[n];
  if (t.extras && Array.isArray(t.extras.targetNames)) {
    let n = t.extras.targetNames;
    if (e.morphTargetInfluences.length === n.length) {
      e.morphTargetDictionary = {};
      for (let t = 0, r = n.length; t < r; t++)
        e.morphTargetDictionary[n[t]] = t;
    } else
      console.warn(
        `THREE.GLTFLoader: Invalid extras.targetNames length. Ignoring names.`,
      );
  }
}
function bt(e) {
  let t,
    n = e.extensions && e.extensions[P.KHR_DRACO_MESH_COMPRESSION];
  if (
    ((t = n
      ? `draco:` + n.bufferView + `:` + n.indices + `:` + xt(n.attributes)
      : e.indices + `:` + xt(e.attributes) + `:` + e.mode),
    e.targets !== void 0)
  )
    for (let n = 0, r = e.targets.length; n < r; n++)
      t += `:` + xt(e.targets[n]);
  return t;
}
function xt(e) {
  let t = ``,
    n = Object.keys(e).sort();
  for (let r = 0, i = n.length; r < i; r++) t += n[r] + `:` + e[n[r]] + `;`;
  return t;
}
function St(e) {
  switch (e) {
    case Int8Array:
      return 1 / 127;
    case Uint8Array:
      return 1 / 255;
    case Int16Array:
      return 1 / 32767;
    case Uint16Array:
      return 1 / 65535;
    default:
      throw Error(
        `THREE.GLTFLoader: Unsupported normalized accessor component type.`,
      );
  }
}
function Ct(e) {
  return e.search(/\.jpe?g($|\?)/i) > 0 || e.search(/^data\:image\/jpeg/) === 0
    ? `image/jpeg`
    : e.search(/\.webp($|\?)/i) > 0 || e.search(/^data\:image\/webp/) === 0
      ? `image/webp`
      : e.search(/\.ktx2($|\?)/i) > 0 || e.search(/^data\:image\/ktx2/) === 0
        ? `image/ktx2`
        : `image/png`;
}
var wt = new M(),
  Tt = class {
    constructor(e = {}, t = {}) {
      ((this.json = e),
        (this.extensions = {}),
        (this.plugins = {}),
        (this.options = t),
        (this.cache = new Le()),
        (this.associations = new Map()),
        (this.primitiveCache = {}),
        (this.nodeCache = {}),
        (this.meshCache = { refs: {}, uses: {} }),
        (this.cameraCache = { refs: {}, uses: {} }),
        (this.lightCache = { refs: {}, uses: {} }),
        (this.sourceCache = {}),
        (this.textureCache = {}),
        (this.nodeNamesUsed = {}));
      let n = !1,
        r = -1,
        i = !1,
        a = -1;
      if (typeof navigator < `u` && navigator.userAgent !== void 0) {
        let e = navigator.userAgent;
        n = /^((?!chrome|android).)*safari/i.test(e) === !0;
        let t = e.match(/Version\/(\d+)/);
        ((r = n && t ? parseInt(t[1], 10) : -1),
          (i = e.indexOf(`Firefox`) > -1),
          (a = i ? e.match(/Firefox\/([0-9]+)\./)[1] : -1));
      }
      ((this.textureLoader =
        typeof createImageBitmap > `u` || (n && r < 17) || (i && a < 98)
          ? new Ce(this.options.manager)
          : new c(this.options.manager)),
        this.textureLoader.setCrossOrigin(this.options.crossOrigin),
        this.textureLoader.setRequestHeader(this.options.requestHeader),
        (this.fileLoader = new s(this.options.manager)),
        this.fileLoader.setResponseType(`arraybuffer`),
        this.options.crossOrigin === `use-credentials` &&
          this.fileLoader.setWithCredentials(!0));
    }
    setExtensions(e) {
      this.extensions = e;
    }
    setPlugins(e) {
      this.plugins = e;
    }
    parse(e, t) {
      let n = this,
        r = this.json,
        i = this.extensions;
      (this.cache.removeAll(),
        (this.nodeCache = {}),
        this._invokeAll(function (e) {
          return e._markDefs && e._markDefs();
        }),
        Promise.all(
          this._invokeAll(function (e) {
            return e.beforeRoot && e.beforeRoot();
          }),
        )
          .then(function () {
            return Promise.all([
              n.getDependencies(`scene`),
              n.getDependencies(`animation`),
              n.getDependencies(`camera`),
            ]);
          })
          .then(function (t) {
            let a = {
              scene: t[0][r.scene || 0],
              scenes: t[0],
              animations: t[1],
              cameras: t[2],
              asset: r.asset,
              parser: n,
              userData: {},
            };
            return (
              z(i, a, r),
              B(a, r),
              Promise.all(
                n._invokeAll(function (e) {
                  return e.afterRoot && e.afterRoot(a);
                }),
              ).then(function () {
                for (let e of a.scenes) e.updateMatrixWorld();
                e(a);
              })
            );
          })
          .catch(t));
    }
    _markDefs() {
      let e = this.json.nodes || [],
        t = this.json.skins || [],
        n = this.json.meshes || [];
      for (let n = 0, r = t.length; n < r; n++) {
        let r = t[n].joints;
        for (let t = 0, n = r.length; t < n; t++) e[r[t]].isBone = !0;
      }
      for (let t = 0, r = e.length; t < r; t++) {
        let r = e[t];
        (r.mesh !== void 0 &&
          (this._addNodeRef(this.meshCache, r.mesh),
          r.skin !== void 0 && (n[r.mesh].isSkinnedMesh = !0)),
          r.camera !== void 0 && this._addNodeRef(this.cameraCache, r.camera));
      }
    }
    _addNodeRef(e, t) {
      t !== void 0 &&
        (e.refs[t] === void 0 && (e.refs[t] = e.uses[t] = 0), e.refs[t]++);
    }
    _getNodeRef(e, t, n) {
      if (e.refs[t] <= 1) return n;
      let r = n.clone(),
        i = (e, t) => {
          let n = this.associations.get(e);
          n != null && this.associations.set(t, n);
          for (let [n, r] of e.children.entries()) i(r, t.children[n]);
        };
      return (i(n, r), (r.name += `_instance_` + e.uses[t]++), r);
    }
    _invokeOne(e) {
      let t = Object.values(this.plugins);
      t.push(this);
      for (let n = 0; n < t.length; n++) {
        let r = e(t[n]);
        if (r) return r;
      }
      return null;
    }
    _invokeAll(e) {
      let t = Object.values(this.plugins);
      t.unshift(this);
      let n = [];
      for (let r = 0; r < t.length; r++) {
        let i = e(t[r]);
        i && n.push(i);
      }
      return n;
    }
    getDependency(e, t) {
      let n = e + `:` + t,
        r = this.cache.get(n);
      if (!r) {
        switch (e) {
          case `scene`:
            r = this.loadScene(t);
            break;
          case `node`:
            r = this._invokeOne(function (e) {
              return e.loadNode && e.loadNode(t);
            });
            break;
          case `mesh`:
            r = this._invokeOne(function (e) {
              return e.loadMesh && e.loadMesh(t);
            });
            break;
          case `accessor`:
            r = this.loadAccessor(t);
            break;
          case `bufferView`:
            r = this._invokeOne(function (e) {
              return e.loadBufferView && e.loadBufferView(t);
            });
            break;
          case `buffer`:
            r = this.loadBuffer(t);
            break;
          case `material`:
            r = this._invokeOne(function (e) {
              return e.loadMaterial && e.loadMaterial(t);
            });
            break;
          case `texture`:
            r = this._invokeOne(function (e) {
              return e.loadTexture && e.loadTexture(t);
            });
            break;
          case `skin`:
            r = this.loadSkin(t);
            break;
          case `animation`:
            r = this._invokeOne(function (e) {
              return e.loadAnimation && e.loadAnimation(t);
            });
            break;
          case `camera`:
            r = this.loadCamera(t);
            break;
          default:
            if (
              ((r = this._invokeOne(function (n) {
                return n != this && n.getDependency && n.getDependency(e, t);
              })),
              !r)
            )
              throw Error(`Unknown type: ` + e);
        }
        this.cache.add(n, r);
      }
      return r;
    }
    getDependencies(e) {
      let t = this.cache.get(e);
      if (!t) {
        let n = this,
          r = this.json[e + (e === `mesh` ? `es` : `s`)] || [];
        ((t = Promise.all(
          r.map(function (t, r) {
            return n.getDependency(e, r);
          }),
        )),
          this.cache.add(e, t));
      }
      return t;
    }
    loadBuffer(e) {
      let t = this.json.buffers[e],
        n = this.fileLoader;
      if (t.type && t.type !== `arraybuffer`)
        throw Error(
          `THREE.GLTFLoader: ` + t.type + ` buffer type is not supported.`,
        );
      if (t.uri === void 0 && e === 0)
        return Promise.resolve(this.extensions[P.KHR_BINARY_GLTF].body);
      let r = this.options;
      return new Promise(function (e, i) {
        n.load(k.resolveURL(t.uri, r.path), e, void 0, function () {
          i(Error(`THREE.GLTFLoader: Failed to load buffer "` + t.uri + `".`));
        });
      });
    }
    loadBufferView(e) {
      let t = this.json.bufferViews[e];
      return this.getDependency(`buffer`, t.buffer).then(function (e) {
        let n = t.byteLength || 0,
          r = t.byteOffset || 0;
        return e.slice(r, r + n);
      });
    }
    loadAccessor(e) {
      let t = this,
        n = this.json,
        r = this.json.accessors[e];
      if (r.bufferView === void 0 && r.sparse === void 0) {
        let e = pt[r.type],
          t = L[r.componentType],
          n = r.normalized === !0,
          i = new t(r.count * e);
        return Promise.resolve(new A(i, e, n));
      }
      let i = [];
      return (
        r.bufferView === void 0
          ? i.push(null)
          : i.push(this.getDependency(`bufferView`, r.bufferView)),
        r.sparse !== void 0 &&
          (i.push(
            this.getDependency(`bufferView`, r.sparse.indices.bufferView),
          ),
          i.push(this.getDependency(`bufferView`, r.sparse.values.bufferView))),
        Promise.all(i).then(function (e) {
          let i = e[0],
            a = pt[r.type],
            o = L[r.componentType],
            s = o.BYTES_PER_ELEMENT,
            c = s * a,
            l = r.byteOffset || 0,
            u =
              r.bufferView === void 0
                ? void 0
                : n.bufferViews[r.bufferView].byteStride,
            d = r.normalized === !0,
            f,
            p;
          if (u && u !== c) {
            let e = Math.floor(l / u),
              n =
                `InterleavedBuffer:` +
                r.bufferView +
                `:` +
                r.componentType +
                `:` +
                e +
                `:` +
                r.count,
              c = t.cache.get(n);
            (c ||
              ((f = new o(i, e * u, (r.count * u) / s)),
              (c = new ie(f, u / s)),
              t.cache.add(n, c)),
              (p = new S(c, a, (l % u) / s, d)));
          } else
            ((f = i === null ? new o(r.count * a) : new o(i, l, r.count * a)),
              (p = new A(f, a, d)));
          if (r.sparse !== void 0) {
            let t = pt.SCALAR,
              n = L[r.sparse.indices.componentType],
              s = r.sparse.indices.byteOffset || 0,
              c = r.sparse.values.byteOffset || 0,
              l = new n(e[1], s, r.sparse.count * t),
              u = new o(e[2], c, r.sparse.count * a);
            (i !== null &&
              (p = new A(p.array.slice(), p.itemSize, p.normalized)),
              (p.normalized = !1));
            for (let e = 0, t = l.length; e < t; e++) {
              let t = l[e];
              if (
                (p.setX(t, u[e * a]),
                a >= 2 && p.setY(t, u[e * a + 1]),
                a >= 3 && p.setZ(t, u[e * a + 2]),
                a >= 4 && p.setW(t, u[e * a + 3]),
                a >= 5)
              )
                throw Error(
                  `THREE.GLTFLoader: Unsupported itemSize in sparse BufferAttribute.`,
                );
            }
            p.normalized = d;
          }
          return p;
        })
      );
    }
    loadTexture(e) {
      let t = this.json,
        n = this.options,
        r = t.textures[e].source,
        i = t.images[r],
        a = this.textureLoader;
      if (i.uri) {
        let e = n.manager.getHandler(i.uri);
        e !== null && (a = e);
      }
      return this.loadTextureImage(e, r, a);
    }
    loadTextureImage(e, t, n) {
      let r = this,
        i = this.json,
        a = i.textures[e],
        o = i.images[t],
        s = (o.uri || o.bufferView) + `:` + a.sampler;
      if (this.textureCache[s]) return this.textureCache[s];
      let c = this.loadImageSource(t, n)
        .then(function (t) {
          ((t.flipY = !1),
            (t.name = a.name || o.name || ``),
            t.name === `` &&
              typeof o.uri == `string` &&
              o.uri.startsWith(`data:image/`) === !1 &&
              (t.name = o.uri));
          let n = (i.samplers || {})[a.sampler] || {};
          return (
            (t.magFilter = dt[n.magFilter] || 1006),
            (t.minFilter = dt[n.minFilter] || 1008),
            (t.wrapS = ft[n.wrapS] || 1e3),
            (t.wrapT = ft[n.wrapT] || 1e3),
            (t.generateMipmaps =
              !t.isCompressedTexture &&
              t.minFilter !== 1003 &&
              t.minFilter !== 1006),
            r.associations.set(t, { textures: e }),
            t
          );
        })
        .catch(function () {
          return null;
        });
      return ((this.textureCache[s] = c), c);
    }
    loadImageSource(e, t) {
      let n = this,
        r = this.json,
        i = this.options;
      if (this.sourceCache[e] !== void 0)
        return this.sourceCache[e].then((e) => e.clone());
      let a = r.images[e],
        o = self.URL || self.webkitURL,
        s = a.uri || ``,
        c = !1;
      if (a.bufferView !== void 0)
        s = n.getDependency(`bufferView`, a.bufferView).then(function (e) {
          c = !0;
          let t = new Blob([e], { type: a.mimeType });
          return ((s = o.createObjectURL(t)), s);
        });
      else if (a.uri === void 0)
        throw Error(
          `THREE.GLTFLoader: Image ` + e + ` is missing URI and bufferView`,
        );
      let l = Promise.resolve(s)
        .then(function (e) {
          return new Promise(function (n, r) {
            let a = n;
            (t.isImageBitmapLoader === !0 &&
              (a = function (e) {
                let t = new m(e);
                ((t.needsUpdate = !0), n(t));
              }),
              t.load(k.resolveURL(e, i.path), a, void 0, r));
          });
        })
        .then(function (e) {
          return (
            c === !0 && o.revokeObjectURL(s),
            B(e, a),
            (e.userData.mimeType = a.mimeType || Ct(a.uri)),
            e
          );
        })
        .catch(function (e) {
          throw (
            console.error(`THREE.GLTFLoader: Couldn't load texture`, s),
            e
          );
        });
      return ((this.sourceCache[e] = l), l);
    }
    assignTexture(e, t, n, r) {
      let i = this;
      return this.getDependency(`texture`, n.index).then(function (a) {
        if (!a) return null;
        if (
          (n.texCoord !== void 0 &&
            n.texCoord > 0 &&
            ((a = a.clone()), (a.channel = n.texCoord)),
          i.extensions[P.KHR_TEXTURE_TRANSFORM])
        ) {
          let e =
            n.extensions === void 0
              ? void 0
              : n.extensions[P.KHR_TEXTURE_TRANSFORM];
          if (e) {
            let t = i.associations.get(a);
            ((a = i.extensions[P.KHR_TEXTURE_TRANSFORM].extendTexture(a, e)),
              i.associations.set(a, t));
          }
        }
        return (r !== void 0 && (a.colorSpace = r), (e[t] = a), a);
      });
    }
    assignFinalMaterial(e) {
      let t = e.geometry,
        n = e.material,
        r = t.attributes.tangent === void 0,
        i = t.attributes.color !== void 0,
        a = t.attributes.normal === void 0;
      if (e.isPoints) {
        let e = `PointsMaterial:` + n.uuid,
          t = this.cache.get(e);
        (t ||
          ((t = new ee()),
          D.prototype.copy.call(t, n),
          t.color.copy(n.color),
          (t.map = n.map),
          (t.sizeAttenuation = !1),
          this.cache.add(e, t)),
          (n = t));
      } else if (e.isLine) {
        let e = `LineBasicMaterial:` + n.uuid,
          t = this.cache.get(e);
        (t ||
          ((t = new we()),
          D.prototype.copy.call(t, n),
          t.color.copy(n.color),
          (t.map = n.map),
          this.cache.add(e, t)),
          (n = t));
      }
      if (r || i || a) {
        let e = `ClonedMaterial:` + n.uuid + `:`;
        (r && (e += `derivative-tangents:`),
          i && (e += `vertex-colors:`),
          a && (e += `flat-shading:`));
        let t = this.cache.get(e);
        (t ||
          ((t = n.clone()),
          i && (t.vertexColors = !0),
          a && (t.flatShading = !0),
          r &&
            (t.normalScale && (t.normalScale.y *= -1),
            t.clearcoatNormalScale && (t.clearcoatNormalScale.y *= -1)),
          this.cache.add(e, t),
          this.associations.set(t, this.associations.get(n))),
          (n = t));
      }
      e.material = n;
    }
    getMaterialType() {
      return Ee;
    }
    loadMaterial(e) {
      let t = this,
        n = this.json,
        r = this.extensions,
        i = n.materials[e],
        a,
        o = {},
        s = i.extensions || {},
        c = [];
      if (s[P.KHR_MATERIALS_UNLIT]) {
        let e = r[P.KHR_MATERIALS_UNLIT];
        ((a = e.getMaterialType()), c.push(e.extendParams(o, i, t)));
      } else {
        let n = i.pbrMetallicRoughness || {};
        if (
          ((o.color = new E(1, 1, 1)),
          (o.opacity = 1),
          Array.isArray(n.baseColorFactor))
        ) {
          let e = n.baseColorFactor;
          (o.color.setRGB(e[0], e[1], e[2], j), (o.opacity = e[3]));
        }
        (n.baseColorTexture !== void 0 &&
          c.push(t.assignTexture(o, `map`, n.baseColorTexture, d)),
          (o.metalness = n.metallicFactor === void 0 ? 1 : n.metallicFactor),
          (o.roughness = n.roughnessFactor === void 0 ? 1 : n.roughnessFactor),
          n.metallicRoughnessTexture !== void 0 &&
            (c.push(
              t.assignTexture(o, `metalnessMap`, n.metallicRoughnessTexture),
            ),
            c.push(
              t.assignTexture(o, `roughnessMap`, n.metallicRoughnessTexture),
            )),
          (a = this._invokeOne(function (t) {
            return t.getMaterialType && t.getMaterialType(e);
          })),
          c.push(
            Promise.all(
              this._invokeAll(function (t) {
                return t.extendMaterialParams && t.extendMaterialParams(e, o);
              }),
            ),
          ));
      }
      i.doubleSided === !0 && (o.side = 2);
      let l = i.alphaMode || gt.OPAQUE;
      if (
        (l === gt.BLEND
          ? ((o.transparent = !0), (o.depthWrite = !1))
          : ((o.transparent = !1),
            l === gt.MASK &&
              (o.alphaTest = i.alphaCutoff === void 0 ? 0.5 : i.alphaCutoff)),
        i.normalTexture !== void 0 &&
          a !== w &&
          (c.push(t.assignTexture(o, `normalMap`, i.normalTexture)),
          (o.normalScale = new ce(1, 1)),
          i.normalTexture.scale !== void 0))
      ) {
        let e = i.normalTexture.scale;
        o.normalScale.set(e, e);
      }
      if (
        (i.occlusionTexture !== void 0 &&
          a !== w &&
          (c.push(t.assignTexture(o, `aoMap`, i.occlusionTexture)),
          i.occlusionTexture.strength !== void 0 &&
            (o.aoMapIntensity = i.occlusionTexture.strength)),
        i.emissiveFactor !== void 0 && a !== w)
      ) {
        let e = i.emissiveFactor;
        o.emissive = new E().setRGB(e[0], e[1], e[2], j);
      }
      return (
        i.emissiveTexture !== void 0 &&
          a !== w &&
          c.push(t.assignTexture(o, `emissiveMap`, i.emissiveTexture, d)),
        Promise.all(c).then(function () {
          let n = new a(o);
          return (
            i.name && (n.name = i.name),
            B(n, i),
            t.associations.set(n, { materials: e }),
            i.extensions && z(r, n, i),
            n
          );
        })
      );
    }
    createUniqueName(e) {
      let t = Oe.sanitizeNodeName(e || ``);
      return t in this.nodeNamesUsed
        ? t + `_` + ++this.nodeNamesUsed[t]
        : ((this.nodeNamesUsed[t] = 0), t);
    }
    loadGeometries(e) {
      let t = this,
        n = this.extensions,
        r = this.primitiveCache;
      function i(e) {
        return n[P.KHR_DRACO_MESH_COMPRESSION]
          .decodePrimitive(e, t)
          .then(function (n) {
            return Dt(n, e, t);
          });
      }
      let a = [];
      for (let n = 0, o = e.length; n < o; n++) {
        let o = e[n],
          s = bt(o),
          c = r[s];
        if (c) a.push(c.promise);
        else {
          let e;
          ((e =
            o.extensions && o.extensions[P.KHR_DRACO_MESH_COMPRESSION]
              ? i(o)
              : Dt(new se(), o, t)),
            o.mode === I.TRIANGLE_STRIP
              ? (e = e.then((e) => Ne(e, 1)))
              : o.mode === I.TRIANGLE_FAN && (e = e.then((e) => Ne(e, 2))),
            (r[s] = { primitive: o, promise: e }),
            a.push(e));
        }
      }
      return Promise.all(a);
    }
    loadMesh(e) {
      let t = this,
        n = this.json,
        r = this.extensions,
        i = n.meshes[e],
        a = i.primitives,
        o = [];
      for (let e = 0, t = a.length; e < t; e++) {
        let t =
          a[e].material === void 0
            ? _t(this.cache)
            : this.getDependency(`material`, a[e].material);
        o.push(t);
      }
      return (
        o.push(t.loadGeometries(a)),
        Promise.all(o).then(async function (n) {
          let o = n.slice(0, n.length - 1),
            s = n[n.length - 1],
            c = [];
          for (let n = 0, l = s.length; n < l; n++) {
            let l = s[n],
              d = a[n],
              f,
              p = o[n];
            if (
              d.mode === I.TRIANGLES ||
              d.mode === I.TRIANGLE_STRIP ||
              d.mode === I.TRIANGLE_FAN ||
              d.mode === void 0
            ) {
              let e = i.isSkinnedMesh === !0,
                t = l.hasAttribute(`skinIndex`) && l.hasAttribute(`skinWeight`);
              (e &&
                t === !1 &&
                console.warn(
                  `THREE.GLTFLoader: Missing skinIndex or skinWeight attributes. Skinning disabled.`,
                ),
                (f = e && t ? new u(l, p) : new De(l, p)),
                f.isSkinnedMesh === !0 && f.normalizeSkinWeights());
            } else if (d.mode === I.LINES) f = new xe(l, p);
            else if (d.mode === I.LINE_STRIP) f = new be(l, p);
            else if (d.mode === I.LINE_LOOP) f = new oe(l, p);
            else if (d.mode === I.POINTS) f = new h(l, p);
            else
              throw Error(
                `THREE.GLTFLoader: Primitive mode unsupported: ` + d.mode,
              );
            (Object.keys(f.geometry.morphAttributes).length > 0 && yt(f, i),
              (f.name = t.createUniqueName(i.name || `mesh_` + e)),
              B(f, i),
              d.extensions && z(r, f, d),
              t.assignFinalMaterial(f),
              c.push(f));
          }
          for (let n = 0, r = c.length; n < r; n++)
            t.associations.set(c[n], { meshes: e, primitives: n });
          if (c.length === 1) return (i.extensions && z(r, c[0], i), c[0]);
          let l = new x();
          (i.extensions && z(r, l, i), t.associations.set(l, { meshes: e }));
          for (let e = 0, t = c.length; e < t; e++) l.add(c[e]);
          return l;
        })
      );
    }
    loadCamera(e) {
      let t,
        n = this.json.cameras[e],
        r = n[n.type];
      if (!r) {
        console.warn(`THREE.GLTFLoader: Missing camera parameters.`);
        return;
      }
      return (
        n.type === `perspective`
          ? (t = new _(
              fe.radToDeg(r.yfov),
              r.aspectRatio || 1,
              r.znear || 1,
              r.zfar || 2e6,
            ))
          : n.type === `orthographic` &&
            (t = new g(-r.xmag, r.xmag, r.ymag, -r.ymag, r.znear, r.zfar)),
        n.name && (t.name = this.createUniqueName(n.name)),
        B(t, n),
        Promise.resolve(t)
      );
    }
    loadSkin(e) {
      let t = this.json.skins[e],
        n = [];
      for (let e = 0, r = t.joints.length; e < r; e++)
        n.push(this._loadNodeShallow(t.joints[e]));
      return (
        t.inverseBindMatrices === void 0
          ? n.push(null)
          : n.push(this.getDependency(`accessor`, t.inverseBindMatrices)),
        Promise.all(n).then(function (e) {
          let n = e.pop(),
            r = e,
            i = [],
            a = [];
          for (let e = 0, o = r.length; e < o; e++) {
            let o = r[e];
            if (o) {
              i.push(o);
              let t = new M();
              (n !== null && t.fromArray(n.array, e * 16), a.push(t));
            } else
              console.warn(
                `THREE.GLTFLoader: Joint "%s" could not be found.`,
                t.joints[e],
              );
          }
          return new ne(i, a);
        })
      );
    }
    loadAnimation(e) {
      let t = this.json,
        n = this,
        r = t.animations[e],
        i = r.name ? r.name : `animation_` + e,
        a = [],
        o = [],
        s = [],
        c = [],
        l = [];
      for (let e = 0, t = r.channels.length; e < t; e++) {
        let t = r.channels[e],
          n = r.samplers[t.sampler],
          i = t.target,
          u = i.node,
          d = r.parameters === void 0 ? n.input : r.parameters[n.input],
          f = r.parameters === void 0 ? n.output : r.parameters[n.output];
        i.node !== void 0 &&
          (a.push(this.getDependency(`node`, u)),
          o.push(this.getDependency(`accessor`, d)),
          s.push(this.getDependency(`accessor`, f)),
          c.push(n),
          l.push(i));
      }
      return Promise.all([
        Promise.all(a),
        Promise.all(o),
        Promise.all(s),
        Promise.all(c),
        Promise.all(l),
      ]).then(function (e) {
        let t = e[0],
          a = e[1],
          o = e[2],
          s = e[3],
          c = e[4],
          l = [];
        for (let e = 0, r = t.length; e < r; e++) {
          let r = t[e],
            i = a[e],
            u = o[e],
            d = s[e],
            f = c[e];
          if (r === void 0) continue;
          r.updateMatrix && r.updateMatrix();
          let p = n._createAnimationTracks(r, i, u, d, f);
          if (p) for (let e = 0; e < p.length; e++) l.push(p[e]);
        }
        let u = new ye(i, void 0, l);
        return (B(u, r), u);
      });
    }
    createNodeMesh(e) {
      let t = this.json,
        n = this,
        r = t.nodes[e];
      return r.mesh === void 0
        ? null
        : n.getDependency(`mesh`, r.mesh).then(function (e) {
            let t = n._getNodeRef(n.meshCache, r.mesh, e);
            return (
              r.weights !== void 0 &&
                t.traverse(function (e) {
                  if (e.isMesh)
                    for (let t = 0, n = r.weights.length; t < n; t++)
                      e.morphTargetInfluences[t] = r.weights[t];
                }),
              t
            );
          });
    }
    loadNode(e) {
      let t = this.json,
        n = this,
        r = t.nodes[e],
        i = n._loadNodeShallow(e),
        a = [],
        o = r.children || [];
      for (let e = 0, t = o.length; e < t; e++)
        a.push(n.getDependency(`node`, o[e]));
      let s =
        r.skin === void 0
          ? Promise.resolve(null)
          : n.getDependency(`skin`, r.skin);
      return Promise.all([i, Promise.all(a), s]).then(function (e) {
        let t = e[0],
          n = e[1],
          r = e[2];
        r !== null &&
          t.traverse(function (e) {
            e.isSkinnedMesh && e.bind(r, wt);
          });
        for (let e = 0, r = n.length; e < r; e++) t.add(n[e]);
        if (t.userData.pivot !== void 0 && n.length > 0) {
          let e = t.userData.pivot,
            r = n[0];
          ((t.pivot = new O().fromArray(e)),
            (t.position.x -= e[0]),
            (t.position.y -= e[1]),
            (t.position.z -= e[2]),
            r.position.set(0, 0, 0),
            delete t.userData.pivot);
        }
        return t;
      });
    }
    _loadNodeShallow(e) {
      let t = this.json,
        r = this.extensions,
        i = this;
      if (this.nodeCache[e] !== void 0) return this.nodeCache[e];
      let a = t.nodes[e],
        o = a.name ? i.createUniqueName(a.name) : ``,
        s = [],
        c = i._invokeOne(function (t) {
          return t.createNodeMesh && t.createNodeMesh(e);
        });
      return (
        c && s.push(c),
        a.camera !== void 0 &&
          s.push(
            i.getDependency(`camera`, a.camera).then(function (e) {
              return i._getNodeRef(i.cameraCache, a.camera, e);
            }),
          ),
        i
          ._invokeAll(function (t) {
            return t.createNodeAttachment && t.createNodeAttachment(e);
          })
          .forEach(function (e) {
            s.push(e);
          }),
        (this.nodeCache[e] = Promise.all(s).then(function (t) {
          let s;
          if (
            ((s =
              a.isBone === !0
                ? new pe()
                : t.length > 1
                  ? new x()
                  : t.length === 1
                    ? t[0]
                    : new n()),
            s !== t[0])
          )
            for (let e = 0, n = t.length; e < n; e++) s.add(t[e]);
          if (
            (a.name && ((s.userData.name = a.name), (s.name = o)),
            B(s, a),
            a.extensions && z(r, s, a),
            a.matrix !== void 0)
          ) {
            let e = new M();
            (e.fromArray(a.matrix), s.applyMatrix4(e));
          } else
            (a.translation !== void 0 && s.position.fromArray(a.translation),
              a.rotation !== void 0 && s.quaternion.fromArray(a.rotation),
              a.scale !== void 0 && s.scale.fromArray(a.scale));
          if (!i.associations.has(s)) i.associations.set(s, {});
          else if (a.mesh !== void 0 && i.meshCache.refs[a.mesh] > 1) {
            let e = i.associations.get(s);
            i.associations.set(s, { ...e });
          }
          return ((i.associations.get(s).nodes = e), s);
        })),
        this.nodeCache[e]
      );
    }
    loadScene(e) {
      let t = this.extensions,
        n = this.json.scenes[e],
        r = this,
        i = new x();
      (n.name && (i.name = r.createUniqueName(n.name)),
        B(i, n),
        n.extensions && z(t, i, n));
      let a = n.nodes || [],
        o = [];
      for (let e = 0, t = a.length; e < t; e++)
        o.push(r.getDependency(`node`, a[e]));
      return Promise.all(o).then(function (e) {
        for (let t = 0, n = e.length; t < n; t++) {
          let n = e[t];
          n.parent === null ? i.add(n) : i.add(Pe(n));
        }
        return (
          (r.associations = ((e) => {
            let t = new Map();
            for (let [e, n] of r.associations)
              (e instanceof D || e instanceof m) && t.set(e, n);
            return (
              e.traverse((e) => {
                let n = r.associations.get(e);
                n != null && t.set(e, n);
              }),
              t
            );
          })(i)),
          i
        );
      });
    }
    _createAnimationTracks(t, n, r, i, a) {
      let o = [],
        s = t.name ? t.name : t.uuid,
        c = [];
      function l(e) {
        e.morphTargetInfluences && c.push(e.name ? e.name : e.uuid);
      }
      R[a.path] === R.weights
        ? (l(t), t.isGroup && t.children.forEach(l))
        : c.push(s);
      let u;
      switch (R[a.path]) {
        case R.weights:
          u = he;
          break;
        case R.rotation:
          u = re;
          break;
        case R.translation:
        case R.scale:
          u = ue;
          break;
        default:
          switch (r.itemSize) {
            case 1:
              u = he;
              break;
            default:
              u = ue;
          }
      }
      let d = i.interpolation === void 0 ? e : ht[i.interpolation],
        f = this._getArrayFromAccessor(r);
      for (let e = 0, t = c.length; e < t; e++) {
        let t = new u(c[e] + `.` + R[a.path], n.array, f, d);
        (i.interpolation === `CUBICSPLINE` &&
          this._createCubicSplineTrackInterpolant(t),
          o.push(t));
      }
      return o;
    }
    _getArrayFromAccessor(e) {
      let t = e.array;
      if (e.normalized) {
        let e = St(t.constructor),
          n = new Float32Array(t.length);
        for (let r = 0, i = t.length; r < i; r++) n[r] = t[r] * e;
        t = n;
      }
      return t;
    }
    _createCubicSplineTrackInterpolant(e) {
      ((e.createInterpolant = function (e) {
        return new (this instanceof re ? ut : ct)(
          this.times,
          this.values,
          this.getValueSize() / 3,
          e,
        );
      }),
        (e.createInterpolant.isInterpolantFactoryMethodGLTFCubicSpline = !0));
    }
  };
function Et(e, t, n) {
  let r = t.attributes,
    i = new ae();
  if (r.POSITION !== void 0) {
    let e = n.json.accessors[r.POSITION],
      t = e.min,
      a = e.max;
    if (t !== void 0 && a !== void 0) {
      if (
        (i.set(new O(t[0], t[1], t[2]), new O(a[0], a[1], a[2])), e.normalized)
      ) {
        let t = St(L[e.componentType]);
        (i.min.multiplyScalar(t), i.max.multiplyScalar(t));
      }
    } else {
      console.warn(
        `THREE.GLTFLoader: Missing min/max properties for accessor POSITION.`,
      );
      return;
    }
  } else return;
  let a = t.targets;
  if (a !== void 0) {
    let e = new O(),
      t = new O();
    for (let r = 0, i = a.length; r < i; r++) {
      let i = a[r];
      if (i.POSITION !== void 0) {
        let r = n.json.accessors[i.POSITION],
          a = r.min,
          o = r.max;
        if (a !== void 0 && o !== void 0) {
          if (
            (t.setX(Math.max(Math.abs(a[0]), Math.abs(o[0]))),
            t.setY(Math.max(Math.abs(a[1]), Math.abs(o[1]))),
            t.setZ(Math.max(Math.abs(a[2]), Math.abs(o[2]))),
            r.normalized)
          ) {
            let e = St(L[r.componentType]);
            t.multiplyScalar(e);
          }
          e.max(t);
        } else
          console.warn(
            `THREE.GLTFLoader: Missing min/max properties for accessor POSITION.`,
          );
      }
    }
    i.expandByVector(e);
  }
  e.boundingBox = i;
  let o = new te();
  (i.getCenter(o.center),
    (o.radius = i.min.distanceTo(i.max) / 2),
    (e.boundingSphere = o));
}
function Dt(e, t, n) {
  let r = t.attributes,
    i = [];
  function a(t, r) {
    return n.getDependency(`accessor`, t).then(function (t) {
      e.setAttribute(r, t);
    });
  }
  for (let t in r) {
    let n = mt[t] || t.toLowerCase();
    n in e.attributes || i.push(a(r[t], n));
  }
  if (t.indices !== void 0 && !e.index) {
    let r = n.getDependency(`accessor`, t.indices).then(function (t) {
      e.setIndex(t);
    });
    i.push(r);
  }
  return (
    T.workingColorSpace !== `srgb-linear` &&
      `COLOR_0` in r &&
      console.warn(
        `THREE.GLTFLoader: Converting vertex colors from "srgb-linear" to "${T.workingColorSpace}" not supported.`,
      ),
    B(e, t),
    Et(e, t, n),
    Promise.all(i).then(function () {
      return t.targets === void 0 ? e : vt(e, t.targets, n);
    })
  );
}
var Ot = class {
    manager = new ve();
    gltfLoader = new Ie(this.manager);
    textureLoader = new Ce(this.manager);
    cache = new Map();
    listeners = new Set();
    constructor() {
      this.manager.onProgress = (e, t, n) => {
        let r = n > 0 ? t / n : 1;
        for (let e of this.listeners) e(r);
      };
    }
    onProgress(e) {
      return (this.listeners.add(e), () => this.listeners.delete(e));
    }
    gltf(e) {
      return this.memo(e, () => this.gltfLoader.loadAsync(e));
    }
    texture(e, { color: t = !0, repeat: n } = {}) {
      return this.memo(`${e}#${t}#${n ?? 1}`, async () => {
        let r = await this.textureLoader.loadAsync(e);
        return (
          t && (r.colorSpace = d),
          n && ((r.wrapS = r.wrapT = me), r.repeat.set(n, n)),
          r
        );
      });
    }
    memo(e, t) {
      let n = this.cache.get(e);
      return (
        n ||
          ((n = t()),
          this.cache.set(e, n),
          n.catch(() => this.cache.delete(e))),
        n
      );
    }
  },
  kt = class {
    ctx;
    master;
    music;
    sfx;
    buffers = new Map();
    recipes = new Map();
    noiseBuffer;
    lastPlayed = new Map();
    constructor() {
      ((this.ctx = new AudioContext()),
        (this.master = this.ctx.createGain()),
        (this.music = this.ctx.createGain()),
        (this.sfx = this.ctx.createGain()));
      let e = this.ctx.createDynamicsCompressor();
      ((e.threshold.value = -14),
        (e.ratio.value = 4),
        this.music.connect(this.master),
        this.sfx.connect(this.master),
        this.master.connect(e).connect(this.ctx.destination));
      let t = this.ctx.sampleRate * 1.5;
      this.noiseBuffer = this.ctx.createBuffer(1, t, this.ctx.sampleRate);
      let n = this.noiseBuffer.getChannelData(0);
      for (let e = 0; e < t; e += 1) n[e] = Math.random() * 2 - 1;
    }
    get musicBus() {
      return this.music;
    }
    get sfxBus() {
      return this.sfx;
    }
    get running() {
      return this.ctx.state === `running`;
    }
    unlock() {
      this.ctx.state === `suspended` && this.ctx.resume();
    }
    setVolumes(e, t, n = !1) {
      let r = this.ctx.currentTime;
      (this.music.gain.setTargetAtTime(n ? 0 : e * 0.5, r, 0.05),
        this.sfx.gain.setTargetAtTime(n ? 0 : t * 0.85, r, 0.05));
    }
    duck(e) {
      this.master.gain.setTargetAtTime(1 - e, this.ctx.currentTime, 0.08);
    }
    register(e, t) {
      this.recipes.set(e, t);
    }
    play(e, t = {}, n = 0.03) {
      if (this.ctx.state !== `running`) return;
      let r = this.recipes.get(e);
      if (!r) return;
      let i = this.ctx.currentTime;
      if (i - (this.lastPlayed.get(e) ?? -1) < n) return;
      this.lastPlayed.set(e, i);
      let a = { gain: t.gain ?? 1, pan: t.pan ?? 0, rate: t.rate ?? 1 },
        o = this.ctx.createGain();
      o.gain.value = a.gain;
      let s = o;
      if (a.pan !== 0 && this.ctx.createStereoPanner) {
        let e = this.ctx.createStereoPanner();
        ((e.pan.value = Math.max(-1, Math.min(1, a.pan))),
          o.connect(e),
          (s = e));
      }
      s.connect(this.sfx);
      let c = this.ctx,
        l = i + 0.005;
      r(
        {
          ctx: c,
          t: l,
          tone: (e, t, n, r, i, s = 0) => {
            let u = c.createOscillator(),
              d = c.createGain();
            ((u.type = r),
              u.frequency.setValueAtTime(e * a.rate, l + s),
              u.frequency.exponentialRampToValueAtTime(
                Math.max(20, t * a.rate),
                l + s + n,
              ),
              d.gain.setValueAtTime(1e-4, l + s),
              d.gain.exponentialRampToValueAtTime(i, l + s + 0.01),
              d.gain.exponentialRampToValueAtTime(1e-4, l + s + n),
              u.connect(d).connect(o),
              u.start(l + s),
              u.stop(l + s + n + 0.05));
          },
          noise: (e, t, n, r, i = r, s = 0, u = 1) => {
            let d = c.createBufferSource();
            ((d.buffer = this.noiseBuffer), (d.playbackRate.value = a.rate));
            let f = c.createBiquadFilter();
            ((f.type = n),
              (f.Q.value = u),
              f.frequency.setValueAtTime(r, l + s),
              f.frequency.exponentialRampToValueAtTime(
                Math.max(20, i),
                l + s + e,
              ));
            let p = c.createGain();
            (p.gain.setValueAtTime(1e-4, l + s),
              p.gain.exponentialRampToValueAtTime(t, l + s + 0.008),
              p.gain.exponentialRampToValueAtTime(1e-4, l + s + e),
              d.connect(f).connect(p).connect(o),
              d.start(l + s, Math.random() * 0.5),
              d.stop(l + s + e + 0.05));
          },
        },
        a,
      );
    }
    loop(e, t = `sawtooth`, n = `lowpass`) {
      return new At(this.ctx, this.sfx, e, t, n, this.noiseBuffer);
    }
    async load(e) {
      let t = this.buffers.get(e);
      if (t) return t;
      let n = await (await fetch(e)).arrayBuffer(),
        r = await this.ctx.decodeAudioData(n);
      return (this.buffers.set(e, r), r);
    }
    playBuffer(e, t = `sfx`, n = !1) {
      let r = this.ctx.createBufferSource();
      return (
        (r.buffer = e),
        (r.loop = n),
        r.connect(t === `music` ? this.music : this.sfx),
        r.start(),
        r
      );
    }
    noiseAt(e, t, n, r, i, a) {
      let o = this.ctx.createBufferSource();
      o.buffer = this.noiseBuffer;
      let s = this.ctx.createBiquadFilter();
      ((s.type = i), (s.frequency.value = a));
      let c = this.ctx.createGain();
      (c.gain.setValueAtTime(r, t),
        c.gain.exponentialRampToValueAtTime(1e-4, t + n),
        o.connect(s).connect(c).connect(e),
        o.start(t, Math.random() * 0.5),
        o.stop(t + n + 0.02));
      return o;
    }
  },
  At = class {
    ctx;
    out;
    filter;
    panner;
    oscs = [];
    src;
    stopped = !1;
    constructor(e, t, n, r, i, a) {
      if (
        ((this.ctx = e),
        (this.out = e.createGain()),
        (this.out.gain.value = 0),
        (this.filter = e.createBiquadFilter()),
        (this.filter.type = i),
        (this.filter.frequency.value = 800),
        e.createStereoPanner
          ? ((this.panner = e.createStereoPanner()),
            this.filter.connect(this.out).connect(this.panner).connect(t))
          : this.filter.connect(this.out).connect(t),
        n === `tone`)
      ) {
        for (let t of [-7, 7]) {
          let n = e.createOscillator();
          ((n.type = r),
            (n.detune.value = t),
            (n.frequency.value = 80),
            n.connect(this.filter),
            n.start(),
            this.oscs.push(n));
        }
        let t = e.createOscillator();
        ((t.type = `square`), (t.frequency.value = 40));
        let n = e.createGain();
        ((n.gain.value = 0.35),
          t.connect(n).connect(this.filter),
          t.start(),
          this.oscs.push(t));
      } else
        ((this.src = e.createBufferSource()),
          (this.src.buffer = a),
          (this.src.loop = !0),
          this.src.connect(this.filter),
          this.src.start());
    }
    set(e, t, n, r = 0, i = 1) {
      if (this.stopped) return;
      let a = this.ctx.currentTime,
        o = 0.05;
      (this.oscs.forEach((t, n) =>
        t.frequency.setTargetAtTime(n === 2 ? e / 2 : e, a, o),
      ),
        this.out.gain.setTargetAtTime(Math.max(0, t), a, o),
        this.filter.frequency.setTargetAtTime(Math.max(40, n), a, o),
        this.filter.Q.setTargetAtTime(i, a, o),
        this.panner?.pan.setTargetAtTime(Math.max(-1, Math.min(1, r)), a, o));
    }
    silence() {
      this.stopped ||
        this.out.gain.setTargetAtTime(0, this.ctx.currentTime, 0.06);
    }
    stop() {
      if (this.stopped) return;
      this.stopped = !0;
      let e = this.ctx.currentTime;
      this.out.gain.setTargetAtTime(0, e, 0.05);
      for (let t of this.oscs) t.stop(e + 0.3);
      this.src?.stop(e + 0.3);
    }
  },
  jt = class {
    audio;
    activeNodes = new Set();
    timer = 0;
    stepIndex = 0;
    nextTime = 0;
    song;
    bus;
    tempoScale = 1;
    constructor(e) {
      ((this.audio = e),
        (this.bus = e.ctx.createGain()),
        (this.bus.gain.value = 1),
        this.bus.connect(e.musicBus));
    }
    get playing() {
      return this.song;
    }
    start(e) {
      if (this.song === e) return;
      (this.stop(), (this.song = e), (this.stepIndex = 0));
      let t = this.audio.ctx;
      ((this.nextTime = t.currentTime + 0.08),
        this.bus.gain.cancelScheduledValues(t.currentTime),
        this.bus.gain.setValueAtTime(1e-4, t.currentTime),
        this.bus.gain.exponentialRampToValueAtTime(1, t.currentTime + 0.6));
      let n = this.voices(),
        r = () => {
          if (this.song !== e) return;
          let t = this.audio.ctx.currentTime;
          for (
            this.nextTime < t - 0.2 && (this.nextTime = t + 0.02);
            this.nextTime < t + 0.14;
          )
            (e.step(this.stepIndex, this.nextTime, n),
              (this.stepIndex += 1),
              (this.nextTime += 60 / (e.bpm * this.tempoScale) / 4));
          this.timer = window.setTimeout(r, 30);
        };
      r();
    }
    stop() {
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
    voices() {
      let e = this.audio.ctx,
        t = this.bus,
        n = (e) => 440 * 2 ** ((e - 69) / 12);
      return {
        note: (r, i, a, o, s, c = 3e3) => {
          let l = e.createOscillator(),
            u = e.createBiquadFilter(),
            d = e.createGain();
          ((l.type = o),
            (l.frequency.value = n(r)),
            (u.type = `lowpass`),
            (u.frequency.value = c),
            d.gain.setValueAtTime(1e-4, i),
            d.gain.exponentialRampToValueAtTime(s, i + 0.01),
            d.gain.exponentialRampToValueAtTime(s * 0.6, i + a * 0.5),
            d.gain.exponentialRampToValueAtTime(1e-4, i + a),
            l.connect(u).connect(d).connect(t),
            this.trackNode(l).start(i),
            l.stop(i + a + 0.05));
        },
        kick: (n, r = 0.7) => {
          let i = e.createOscillator(),
            a = e.createGain();
          (i.frequency.setValueAtTime(150, n),
            i.frequency.exponentialRampToValueAtTime(42, n + 0.14),
            a.gain.setValueAtTime(r, n),
            a.gain.exponentialRampToValueAtTime(1e-4, n + 0.2),
            i.connect(a).connect(t),
            this.trackNode(i).start(n),
            i.stop(n + 0.25));
        },
        snare: (n, r = 0.35) => {
          this.trackNode(this.audio.noiseAt(t, n, 0.16, r, `bandpass`, 1800));
          let i = e.createOscillator(),
            a = e.createGain();
          ((i.type = `triangle`),
            i.frequency.setValueAtTime(240, n),
            i.frequency.exponentialRampToValueAtTime(140, n + 0.08),
            a.gain.setValueAtTime(r * 0.6, n),
            a.gain.exponentialRampToValueAtTime(1e-4, n + 0.1),
            i.connect(a).connect(t),
            this.trackNode(i).start(n),
            i.stop(n + 0.12));
        },
        hat: (e, n = 0.12, r = !1) =>
          this.audio.noiseAt(t, e, r ? 0.14 : 0.04, n, `highpass`, 7e3),
      };
    }
  },
  Mt = {
    "game.title": `Monggle Rally`,
    "game.subtitle": `Sunny Village Grand Prix`,
    "game.tagline": `Six cute racers. Four sunny courses. Vote and race together!`,
    "boot.loading": `Warming up the engines`,
    "menu.race": `Race`,
    "menu.leaderboard": `Leaderboard`,
    "menu.settings": `Settings`,
    "menu.resume": `Resume`,
    "menu.restart": `Restart race`,
    "menu.quit": `Quit to title`,
    "menu.back": `Back`,
    "menu.start": `Start race`,
    "menu.again": `Race again`,
    "menu.change": `Change racer`,
    "menu.title": `Title`,
    "menu.best": `Best time {time}`,
    "menu.paused": `Paused`,
    "select.title": `Pick your racer`,
    "select.hint": `{prev} {next} choose · {ok} start`,
    "stat.speed": `Top speed`,
    "stat.accel": `Acceleration`,
    "stat.handling": `Handling`,
    "stat.weight": `Weight`,
    "char.hamster.name": `Mochi`,
    "char.hamster.species": `Hamster`,
    "char.hamster.blurb": `Stuffs a snack in each cheek and never lifts off the gas.`,
    "char.hedgehog.name": `Burr`,
    "char.hedgehog.species": `Hedgehog`,
    "char.hedgehog.blurb": `Light and twitchy. Corners like a pinball.`,
    "char.sloth.name": `Lolo`,
    "char.sloth.species": `Sloth`,
    "char.sloth.blurb": `Slow to start, impossible to catch once rolling.`,
    "char.redpanda.name": `Ember`,
    "char.redpanda.species": `Red panda`,
    "char.redpanda.blurb": `Loves a long straight and a fluffy tail in the wind.`,
    "char.bunny.name": `Hopper`,
    "char.bunny.species": `Bunny`,
    "char.bunny.blurb": `Explodes off the line and bounces back from every bump.`,
    "char.dog.name": `Bark`,
    "char.dog.species": `Puppy`,
    "char.dog.blurb": `Loyal and loud. One big bark leaves rivals dizzy.`,
    "char.cat.name": `Mimi`,
    "char.cat.species": `Cat`,
    "char.cat.blurb": `Stalks quietly, then pounces on whoever is ahead.`,
    "char.pig.name": `Oink`,
    "char.pig.species": `Piglet`,
    "char.pig.blurb": `Round and heavy, but it can take to the sky.`,
    "char.frog.name": `Pip`,
    "char.frog.species": `Frog`,
    "char.frog.blurb": `Steady, sturdy and very hard to shove around.`,
    "item.shield": `Bubble Shield`,
    "item.pepper": `Pepper Blast`,
    "item.taffy": `Taffy Trap`,
    "item.bee": `Homing Bee`,
    "item.star": `Rainbow Star`,
    "item.star.desc": `Invincible and super fast for a while.`,
    "item.lightning": `Storm Cloud`,
    "item.lightning.desc": `Spins out every racer ahead of you.`,
    "item.magnet": `Magnet Jelly`,
    "item.magnet.desc": `Slows the racer ahead and pulls you forward.`,
    "item.shield.desc": `Blocks one hit and bumps rivals away.`,
    "item.pepper.desc": `A fiery burst of speed.`,
    "item.taffy.desc": `Drops a sticky blob behind you.`,
    "item.bee.desc": `Chases the racer right ahead of you.`,
    "item.rocket": `Rocket Boost`,
    "item.rocket.desc": `A long, very fast burst of speed.`,
    "item.shockwave": `Shockwave Pop`,
    "item.shockwave.desc": `Spins out every racer close to you.`,
    "item.triple": `Triple Taffy`,
    "item.triple.desc": `Drops three sticky blobs behind you.`,
    "item.frost": `Frost Cloud`,
    "item.frost.desc": `Freezes and slows every racer ahead.`,
    "item.swarm": `Bee Swarm`,
    "item.swarm.desc": `Two bees chase the two racers ahead.`,
    "item.dizzy": `Dizzy Candy`,
    "item.dizzy.desc": `Scrambles the steering of every racer ahead for 2.5 seconds.`,
    "item.spring": `Spring Jump`,
    "item.spring.desc": `Bounce high into the air and clear obstacles.`,
    "item.feather": `Sky Feather`,
    "item.feather.desc": `Grow wings and fly for 3 seconds.`,
    "item.potion": `Tiny Potion`,
    "item.potion.desc": `Shrink for 4 seconds and slip between racers.`,
    "item.giant": `Giant Mushroom`,
    "item.giant.desc": `Grow huge and unstoppable for 4 seconds.`,
    "item.rain": `Rain Cloud`,
    "item.rain.desc": `Everyone except you slows down for 3 seconds.`,
    "item.lucky": `Lucky Gift`,
    "item.lucky.desc": `A surprise item that is used right away.`,
    "hud.lap": `Lap`,
    "hud.time": `Time`,
    "hud.item": `Item`,
    "hud.place.1": `1st`,
    "hud.place.2": `2nd`,
    "hud.place.3": `3rd`,
    "hud.place.4": `4th`,
    "hud.place.5": `5th`,
    "hud.place.6": `6th`,
    "hud.go": `GO!`,
    "hud.lapBanner": `Lap {lap}/{laps}`,
    "hud.finalLap": `Final lap!`,
    "hud.finish": `Finish!`,
    "hud.wrongWay": `Wrong way!`,
    "hud.beeWarning": `Bee incoming!`,
    "hud.useItem": `{key} use`,
    "toast.startBoost": `Rocket start!`,
    "toast.stall": `Engine stalled…`,
    "toast.trick": `Trick boost!`,
    "toast.respawn": `Back on track`,
    "toast.beeHit": `Bee sting on {name}!`,
    "toast.taffyHit": `{name} got stuck!`,
    "toast.blocked": `Blocked!`,
    "toast.overtake": `Overtake!`,
    "hint.drive.keyboard": `Hold {up} to drive, {left} {right} to steer`,
    "hint.drive.gamepad": `{rt} gas, {lt} brake, {stick} steer`,
    "hint.drive.touch": `The kart drives itself — drag the stick to steer`,
    "hint.drift.keyboard": `Hold {shift} while turning to drift`,
    "hint.drift.gamepad": `Hold {rb} while turning to drift`,
    "hint.drift.touch": `Hold DRIFT while steering into a turn`,
    "hint.driftRelease": `Keep drifting until sparks glow, then let go for a boost`,
    "hint.crate": `Drive through a Candy Crate to grab an item`,
    "hint.item.keyboard": `Press {space} to use your item`,
    "hint.item.gamepad": `Press {x} to use your item`,
    "hint.item.touch": `Tap ITEM to use it`,
    "hint.shortcut": `Tip: the signposted shortcut is fluffy — boost through it!`,
    "hint.intro": `Get ready!`,
    "hint.skip": `{ok} skip`,
    "hint.startBoost": `Tip: press gas just as the last light turns on`,
    "tutorial.title": `How to race`,
    "tutorial.steer": `Steer`,
    "tutorial.gas": `Gas`,
    "tutorial.brake": `Brake / reverse`,
    "tutorial.drift": `Drift (hold)`,
    "tutorial.item": `Use item`,
    "tutorial.pause": `Pause`,
    "tutorial.tip1": `Drift through corners: sparks turn blue, pink, then gold. Release for a boost.`,
    "tutorial.tip2": `Tap drift in mid-air off a ramp for a trick boost.`,
    "results.title": `Race results`,
    "results.win": `Champion!`,
    "results.podium": `Podium finish!`,
    "results.place": `You finished {place}`,
    "results.time": `Total time`,
    "results.bestLap": `Best lap`,
    "results.estimated": `est.`,
    "results.save": `Save`,
    "results.saved": `Saved!`,
    "results.rank": `Leaderboard #{rank}`,
    "results.norank": `Not in the top 10 yet`,
    "results.name": `Your name`,
    "board.title": `Leaderboard`,
    "board.empty": `No races yet — set the first time!`,
    "board.rank": `#`,
    "board.name": `Racer`,
    "board.time": `Time`,
    "board.place": `Place`,
    "settings.title": `Settings`,
    "settings.audio": `Audio`,
    "settings.music": `Music`,
    "settings.sfx": `Effects`,
    "settings.mute": `Mute all`,
    "settings.controls": `Controls`,
    "settings.sensitivity": `Steering sensitivity`,
    "settings.autoGas": `Touch: auto gas`,
    "settings.display": `Display`,
    "settings.quality": `Quality`,
    "settings.quality.low": `Low`,
    "settings.quality.medium": `Medium`,
    "settings.quality.high": `High`,
    "settings.shake": `Reduce camera shake`,
    "settings.language": `Language`,
    "settings.tutorial": `Show tutorial again`,
    "prompt.select": `Select`,
    "prompt.back": `Back`,
    "touch.drift": `DRIFT`,
    "touch.item": `ITEM`,
    "touch.brake": `BRAKE`,
    "rotate.title": `Rotate your device`,
    "rotate.body": `Monggle Rally plays in landscape.`,
    "credits.fonts": `Fonts: Jua, Gowun Dodum, Sora, Figtree (SIL OFL 1.1)`,
    "menu.shop": `Custom Shop`,
    "shop.title": `Custom Shop`,
    "shop.karts": `Racing Cars`,
    "shop.accessories": `Accessories`,
    "shop.equipped": `Equipped`,
    "shop.equip": `Equip`,
    "shop.buy": `Buy`,
    "shop.notEnough": `Not enough coins! Finish higher to earn more.`,
    "shop.bought": `Purchased & equipped {name}!`,
    "results.coinsEarned": `Coins Earned`,
    "results.placeCoins": `Placement Bonus`,
    "results.trackCoins": `Track Coins`,
    "results.totalCoins": `Balance`,
  },
  Nt = {
    "game.title": `몽글 레이싱`,
    "game.subtitle": `친구와 함께 떠나는 마을 그랑프리`,
    "game.tagline": `네 개의 마을, 여섯 레이서. 투표로 고르고 신나게 달려요!`,
    "boot.loading": `엔진 예열 중`,
    "menu.race": `경기 시작`,
    "menu.shop": `꾸미기 상점`,
    "menu.leaderboard": `순위표`,
    "menu.settings": `설정`,
    "menu.resume": `경기 계속하기`,
    "menu.restart": `다시 시작`,
    "menu.quit": `타이틀로 돌아가기`,
    "menu.back": `뒤로`,
    "menu.start": `출발!`,
    "menu.again": `한 판 더`,
    "menu.change": `레이서 변경`,
    "menu.title": `타이틀 화면`,
    "menu.best": `최고 기록 {time}`,
    "menu.paused": `일시 정지`,
    "select.title": `레이서를 선택하세요`,
    "select.hint": `{prev} {next} 선택 · {ok} 출발`,
    "stat.speed": `최고 속도`,
    "stat.accel": `가속`,
    "stat.handling": `조작`,
    "stat.weight": `무게`,
    "char.hamster.name": `모찌 대장`,
    "char.hamster.species": `햄스터`,
    "char.hamster.blurb": `고글과 빨간 스카프를 갖춘 꼬마 비행사. 간식도 우승도 놓치지 않아요!`,
    "char.hedgehog.name": `솔솔`,
    "char.hedgehog.species": `고슴도치`,
    "char.hedgehog.blurb": `잎사귀 가시와 배낭을 챙긴 숲속 탐험가. 굽이진 지름길은 전부 알고 있죠.`,
    "char.sloth.name": `루루`,
    "char.sloth.species": `나무늘보`,
    "char.sloth.blurb": `졸린 눈으로 별을 따라 달리는 우주 여행자. 느긋하게 출발해 끝까지 달려요.`,
    "char.redpanda.name": `홍이`,
    "char.redpanda.species": `레서판다`,
    "char.redpanda.blurb": `불꽃 헬멧과 줄무늬 꼬리가 트레이드마크. 직선 코스에서 뜨겁게 달려요!`,
    "char.bunny.name": `토리`,
    "char.bunny.species": `토끼`,
    "char.bunny.blurb": `긴 귀와 작은 날개를 단 하늘 우체부. 설레는 소식을 가장 먼저 배달해요.`,
    "char.dog.name": `몽이`,
    "char.dog.species": `강아지`,
    "char.dog.blurb": `꼬리를 붕붕 흔들며 달리는 씩씩한 강아지. 우렁찬 한 번의 짖음으로 상대를 어지럽혀요!`,
    "char.cat.name": `나비`,
    "char.cat.species": `고양이`,
    "char.cat.blurb": `살금살금 뒤를 쫓다가 번개처럼 덮치는 사냥꾼. 앞서가는 레이서는 조심하세요!`,
    "char.pig.name": `꿀꿀이`,
    "char.pig.species": `돼지`,
    "char.pig.blurb": `통통한 몸에 숨겨둔 작은 날개! 마음먹으면 하늘도 훨훨 날아요.`,
    "char.frog.name": `개굴왕`,
    "char.frog.species": `개구리`,
    "char.frog.blurb": `황금 왕관과 노란 우비를 챙긴 연못의 왕. 어떤 길에서도 당당하게 전진해요!`,
    "item.shield": `방울 방패`,
    "item.pepper": `후추 부스터`,
    "item.taffy": `끈적이 사탕 함정`,
    "item.bee": `추적 벌`,
    "item.star": `무지개 별`,
    "item.star.desc": `잠깐 무적이 되고 아주 빨라져요.`,
    "item.lightning": `번개 구름`,
    "item.lightning.desc": `앞서가는 모든 레이서를 빙글 돌려요.`,
    "item.magnet": `자석 젤리`,
    "item.magnet.desc": `앞 레이서를 느리게 하고 나는 앞으로 당겨져요.`,
    "item.shield.desc": `공격을 한 번 막고 상대를 튕겨내요.`,
    "item.pepper.desc": `매콤한 부스터로 잠시 가속해요.`,
    "item.taffy.desc": `뒤에 끈적한 사탕 웅덩이를 남겨요.`,
    "item.bee.desc": `바로 앞에 있는 레이서를 쫓아가요.`,
    "item.rocket": `로켓 부스터`,
    "item.rocket.desc": `오래, 아주 빠르게 날아가요.`,
    "item.shockwave": `충격파 폭죽`,
    "item.shockwave.desc": `가까이 있는 모든 레이서를 빙글 돌려요.`,
    "item.triple": `삼중 사탕 함정`,
    "item.triple.desc": `뒤에 사탕 웅덩이를 세 개 깔아요.`,
    "item.frost": `서리 구름`,
    "item.frost.desc": `앞서가는 모든 레이서를 얼려 느리게 해요.`,
    "item.swarm": `벌떼 소환`,
    "item.swarm.desc": `앞의 두 레이서를 벌 두 마리가 쫓아가요.`,
    "item.dizzy": `어지럼 사탕`,
    "item.dizzy.desc": `앞서가는 모든 레이서의 조작이 2.5초간 뒤죽박죽이 돼요.`,
    "item.spring": `스프링 점프`,
    "item.spring.desc": `높이 튀어 올라 장애물을 훌쩍 넘어요.`,
    "item.feather": `하늘 깃털`,
    "item.feather.desc": `3초 동안 날개를 달고 하늘을 날아요.`,
    "item.potion": `꼬마 물약`,
    "item.potion.desc": `4초간 작아져서 레이서들 사이를 쏙 빠져나가요.`,
    "item.giant": `거대 버섯`,
    "item.giant.desc": `4초간 거대해져서 상대를 밀어내고 무적이 돼요.`,
    "item.rain": `소나기 구름`,
    "item.rain.desc": `나를 뺀 모든 레이서가 3초간 느려져요.`,
    "item.lucky": `럭키 선물`,
    "item.lucky.desc": `무엇이 나올지 몰라요! 바로 사용돼요.`,
    "hud.lap": `랩`,
    "hud.time": `시간`,
    "hud.item": `아이템`,
    "hud.place.1": `1위`,
    "hud.place.2": `2위`,
    "hud.place.3": `3위`,
    "hud.place.4": `4위`,
    "hud.place.5": `5위`,
    "hud.place.6": `6위`,
    "hud.go": `출발!`,
    "hud.lapBanner": `{lap}/{laps}랩`,
    "hud.finalLap": `마지막 랩!`,
    "hud.finish": `결승선 통과!`,
    "hud.wrongWay": `반대 방향이에요!`,
    "hud.beeWarning": `벌이 쫓아와요!`,
    "hud.useItem": `{key} 사용`,
    "toast.startBoost": `로켓 스타트!`,
    "toast.stall": `엔진이 꺼졌어요……`,
    "toast.trick": `트릭 부스트!`,
    "toast.respawn": `트랙으로 복귀`,
    "toast.beeHit": `벌이 {name}을(를) 쏘았어요!`,
    "toast.taffyHit": `{name}이(가) 끈적이에 붙었어요!`,
    "toast.blocked": `막아냈어요!`,
    "toast.overtake": `추월!`,
    "hint.drive.keyboard": `{up}을(를) 길게 눌러 전진, {left} {right}로 방향 전환`,
    "hint.drive.gamepad": `{rt} 가속, {lt} 브레이크, {stick} 방향 전환`,
    "hint.drive.touch": `카트는 자동으로 전진해요. 조이스틱을 드래그해 방향을 바꾸세요`,
    "hint.drift.keyboard": `코너를 돌 때 {shift}을(를) 길게 눌러 드리프트`,
    "hint.drift.gamepad": `코너를 돌 때 {rb}을(를) 길게 눌러 드리프트`,
    "hint.drift.touch": `코너를 돌 때 「드리프트」를 길게 누르세요`,
    "hint.driftRelease": `불꽃이 환해질 때까지 드리프트한 뒤, 놓으면 가속해요`,
    "hint.crate": `선물 상자를 통과하면 아이템을 얻어요. E키로 사용하세요`,
    "hint.item.keyboard": `{space}키를 눌러 아이템 사용`,
    "hint.item.gamepad": `{x}을(를) 눌러 아이템 사용`,
    "hint.item.touch": `「아이템」을 눌러 사용`,
    "hint.shortcut": `팁: 표지판이 가리키는 지름길은 마시멜로로 가득해요. 부스터를 쓰고 돌파하세요!`,
    "hint.intro": `출발 준비!`,
    "hint.skip": `{ok} 건너뛰기`,
    "hint.startBoost": `팁: 마지막 신호등이 켜질 때 액셀을 밟으세요`,
    "tutorial.title": `조작 방법`,
    "tutorial.steer": `방향 전환`,
    "tutorial.gas": `가속`,
    "tutorial.brake": `브레이크 / 후진`,
    "tutorial.drift": `드리프트 (길게 누르기)`,
    "tutorial.item": `아이템 사용`,
    "tutorial.pause": `일시 정지`,
    "tutorial.tip1": `코너에서 드리프트하세요. 불꽃이 파랑, 분홍, 금색 순으로 바뀌면 손을 떼어 가속하세요.`,
    "tutorial.tip2": `점프대에서 날아오를 때 공중에서 드리프트를 누르면 착지할 때 트릭 부스트를 얻어요.`,
    "results.title": `경기 결과`,
    "results.win": `우승!`,
    "results.podium": `시상대에 올랐어요!`,
    "results.place": `{place}을(를) 차지했어요`,
    "results.time": `총 기록`,
    "results.bestLap": `최고 랩타임`,
    "results.estimated": `예상`,
    "results.save": `저장`,
    "results.saved": `저장 완료!`,
    "results.rank": `순위표 {rank}위`,
    "results.norank": `아직 10위 안에 들지 못했어요`,
    "results.name": `이름`,
    "board.title": `순위표`,
    "board.empty": `아직 기록이 없어요. 첫 기록을 세워 보세요!`,
    "board.rank": `#`,
    "board.name": `레이서`,
    "board.time": `기록`,
    "board.place": `순위`,
    "settings.title": `설정`,
    "settings.audio": `오디오`,
    "settings.music": `음악`,
    "settings.sfx": `효과음`,
    "settings.mute": `모두 음소거`,
    "settings.controls": `조작`,
    "settings.sensitivity": `조향 감도`,
    "settings.autoGas": `터치 자동 가속`,
    "settings.display": `화면`,
    "settings.quality": `그래픽 품질`,
    "settings.quality.low": `낮음`,
    "settings.quality.medium": `보통`,
    "settings.quality.high": `높음`,
    "settings.shake": `화면 흔들림 줄이기`,
    "settings.language": `언어`,
    "settings.tutorial": `튜토리얼 다시 보기`,
    "prompt.select": `확인`,
    "prompt.back": `뒤로`,
    "touch.drift": `드리프트`,
    "touch.item": `아이템`,
    "touch.ability": `능력`,
    "touch.brake": `브레이크`,
    "rotate.title": `가로 모드로 플레이하세요`,
    "rotate.body": `몽글 레이싱은 가로 모드로 플레이해 주세요.`,
    "credits.fonts": `글꼴: 주아, 고운돋움, Sora, Figtree (SIL OFL 1.1)`,
    "shop.title": `꾸미기 상점`,
    "shop.karts": `레이싱카`,
    "shop.accessories": `캐릭터 장신구`,
    "shop.equipped": `장착 중`,
    "shop.equip": `장착하기`,
    "shop.buy": `구매`,
    "shop.notEnough": `코인이 부족해요! 높은 순위로 완주해 코인을 모아 보세요.`,
    "shop.bought": `{name} 구매 및 장착 완료!`,
    "results.coinsEarned": `획득 코인`,
    "results.placeCoins": `순위 보상`,
    "results.trackCoins": `트랙 코인`,
    "results.totalCoins": `보유 코인`,
  },
  Pt = { en: Mt, ko: Nt };
function Ft(e) {
  return ((e ?? []).find(Boolean) ?? ``).toLowerCase().startsWith(`ko`)
    ? `ko`
    : `en`;
}
function It(e, t) {
  return e === `en` ? `en` : `ko`;
}
var Lt = class {
  locale;
  listeners = new Set();
  constructor(e) {
    ((this.locale = e), (document.documentElement.lang = e));
  }
  t(e, t = {}) {
    return (Pt[this.locale][e] ?? Pt.en[e] ?? e).replace(/\{(\w+)\}/g, (e, n) =>
      String(t[n] ?? `{${n}}`),
    );
  }
  set(e) {
    if (e !== this.locale) {
      ((this.locale = e), (document.documentElement.lang = e));
      for (let t of this.listeners) t(e);
    }
  }
  onChange(e) {
    return (this.listeners.add(e), () => this.listeners.delete(e));
  }
};
(Object.keys(Mt), Object.keys(Nt));
var Rt = {
    accelerate: [`KeyW`, `ArrowUp`],
    brake: [`KeyS`, `ArrowDown`],
    drift: [`ShiftLeft`, `ShiftRight`],
    item: [`KeyE`],
    ability: [`KeyQ`],
    pause: [`Escape`, `KeyP`],
    confirm: [`Enter`, `NumpadEnter`],
    back: [],
    lookBack: [`KeyC`],
  },
  zt = { left: [`KeyA`, `ArrowLeft`], right: [`KeyD`, `ArrowRight`] },
  Bt = {
    accelerate: [7, 0],
    brake: [6, 1],
    drift: [5, 4],
    item: [2, 3],
    ability: [4],
    pause: [9],
    confirm: [0],
    back: [1],
    lookBack: [11],
  },
  Vt = class {
    axes = { steer: 0, throttle: 0, brake: 0 };
    move = { x: 0, y: 0 };
    method = `keyboard`;
    autoThrottle = !0;
    keys = new Set();
    held_ = new Set();
    pressed_ = new Set();
    touchSteer = 0;
    touchButtons = new Set();
    padPrev = new Set();
    listeners = [];
    constructor() {
      let e = (e, t) => {
        (window.addEventListener(e, t),
          this.listeners.push(() => window.removeEventListener(e, t)));
      };
      (e(`keydown`, (e) => {
        if (!e.target?.matches?.(`input, textarea`)) {
          if (!e.repeat) {
            (this.keys.add(e.code), (this.method = `keyboard`));
            for (let [t, n] of Object.entries(Rt))
              n.includes(e.code) && this.pressed_.add(t);
          }
          (e.code === `Space` ||
            e.code.startsWith(`Arrow`) ||
            e.code === `Tab`) &&
            e.preventDefault();
        }
      }),
        e(`keyup`, (e) => this.keys.delete(e.code)),
        e(`blur`, () => this.keys.clear()));
    }
    setTouchSteer(e) {
      ((this.method = `touch`),
        (this.touchSteer = Math.max(-1, Math.min(1, e))));
    }
    setTouchButton(e, t) {
      ((this.method = `touch`),
        t && !this.touchButtons.has(e) && this.pressed_.add(e),
        t ? this.touchButtons.add(e) : this.touchButtons.delete(e));
    }
    update() {
      let e = (e) => e.some((e) => this.keys.has(e)),
        t = +!!e(zt.right) - !!e(zt.left),
        n = +!!e(Rt.accelerate),
        r = +!!e(Rt.brake),
        i = t,
        a = n - r;
      this.held_.clear();
      for (let [t, n] of Object.entries(Rt)) e(n) && this.held_.add(t);
      for (let e of this.touchButtons) this.held_.add(e);
      this.method === `touch` &&
        ((t = this.touchSteer),
        (i = this.touchSteer),
        (n = this.touchButtons.has(`brake`)
          ? 0
          : this.autoThrottle || this.touchButtons.has(`accelerate`)
            ? 1
            : 0),
        (r = +!!this.touchButtons.has(`brake`)));
      let o = navigator.getGamepads?.().find((e) => e && e.connected);
      if (o) {
        let e = (e, t = 0.16) =>
            Math.abs(e) < t ? 0 : (e - Math.sign(e) * t) / (1 - t),
          s = e(o.axes[0] ?? 0),
          c = e(o.axes[1] ?? 0),
          l = o.buttons[7]?.value ?? 0,
          u = o.buttons[6]?.value ?? 0,
          d = +!!o.buttons[15]?.pressed - !!o.buttons[14]?.pressed,
          f = +!!o.buttons[12]?.pressed - !!o.buttons[13]?.pressed;
        ((s !== 0 ||
          c !== 0 ||
          l > 0.05 ||
          u > 0.05 ||
          o.buttons.some((e) => e.pressed)) &&
          (this.method = `gamepad`),
          this.method === `gamepad` &&
            ((t = s || d),
            (n = Math.max(l > 0.05 ? l : 0, +!!o.buttons[0]?.pressed)),
            (r = Math.max(u > 0.05 ? u : 0, +!!o.buttons[1]?.pressed)),
            (i = s || d),
            (a = -c || f)));
        let p = new Set();
        for (let [e, t] of Object.entries(Bt))
          t.some((e) => o.buttons[e]?.pressed) && p.add(e);
        for (let e of p)
          (this.held_.add(e), this.padPrev.has(e) || this.pressed_.add(e));
        this.padPrev = p;
      }
      ((this.axes.steer = Math.max(-1, Math.min(1, t))),
        (this.axes.throttle = Math.max(0, Math.min(1, n))),
        (this.axes.brake = Math.max(0, Math.min(1, r))),
        (this.move.x = i),
        (this.move.y = a));
    }
    held(e) {
      return this.held_.has(e);
    }
    pressed(e) {
      return this.pressed_.has(e);
    }
    consume(e) {
      return this.pressed_.delete(e);
    }
    clearPresses() {
      this.pressed_.clear();
    }
    rumble(e, t, n) {
      this.method === `gamepad` &&
        navigator
          .getGamepads?.()
          .find((e) => e && e.connected)
          ?.vibrationActuator?.playEffect?.(`dual-rumble`, {
            duration: n,
            strongMagnitude: Math.min(1, e),
            weakMagnitude: Math.min(1, t),
          })
          ?.catch?.(() => void 0);
    }
    dispose() {
      for (let e of this.listeners) e();
      this.listeners = [];
    }
  },
  Ht = class {
    callbacks;
    stepSeconds;
    accumulator = 0;
    last = 0;
    handle = 0;
    running = !1;
    paused = !1;
    maxFrameSeconds = 0.25;
    constructor(e, t = 60) {
      ((this.callbacks = e), (this.stepSeconds = 1 / t));
    }
    start() {
      if (this.running) return;
      ((this.running = !0), (this.last = performance.now()));
      let e = (t) => {
        if (!this.running) return;
        let n = Math.min((t - this.last) / 1e3, this.maxFrameSeconds);
        if (((this.last = t), !this.paused))
          for (this.accumulator += n; this.accumulator >= this.stepSeconds;)
            (this.callbacks.step(this.stepSeconds),
              (this.accumulator -= this.stepSeconds));
        (this.callbacks.render(
          this.paused ? 1 : this.accumulator / this.stepSeconds,
          n,
        ),
          (this.handle = requestAnimationFrame(e)));
      };
      this.handle = requestAnimationFrame(e);
    }
    stop() {
      ((this.running = !1), cancelAnimationFrame(this.handle));
    }
    resetAccumulator() {
      ((this.accumulator = 0), (this.last = performance.now()));
    }
  },
  Ut = `critterkart.save`;
function Wt() {
  return {
    version: 2,
    locale: `ko`,
    musicVolume: 0.7,
    sfxVolume: 0.8,
    muted: !1,
    sensitivity: 1,
    quality: `high`,
    reducedMotion: !1,
    autoGas: !0,
    tutorialDone: !1,
    playerName: `PLAYER`,
    character: `hamster`,
    coins: STARTING_COINS,
    ownedKarts: [`default`],
    ownedAccessories: [`none`],
    ownedHairColors: [`default`],
    ownedOutfitColors: [`default`],
    equippedHairColor: `default`,
    equippedOutfitColor: `default`,
    equippedKart: `default`,
    equippedAccessory: `none`,
    leaderboard: [],
  };
}
var Gt = (e, t) =>
    typeof e == `number` && Number.isFinite(e)
      ? Math.min(1, Math.max(0, e))
      : t,
  Kt = (e, t) => (typeof e == `number` && Number.isFinite(e) ? e : t);
function qt(e) {
  let t = Wt();
  if (!e) return t;
  let n;
  try {
    let r = JSON.parse(e);
    if (!r || typeof r != `object` || Array.isArray(r)) return t;
    n = r;
  } catch {
    return t;
  }
  if (n.version !== 2) return t;
  let r = Array.isArray(n.leaderboard) ? n.leaderboard : [];
  return {
    version: 2,
    locale: n.locale === `en` ? `en` : `ko`,
    musicVolume: Gt(n.musicVolume, t.musicVolume),
    sfxVolume: Gt(n.sfxVolume, t.sfxVolume),
    muted: n.muted === !0,
    sensitivity:
      typeof n.sensitivity == `number` &&
      n.sensitivity >= 0.5 &&
      n.sensitivity <= 2
        ? n.sensitivity
        : t.sensitivity,
    quality:
      n.quality === `low` || n.quality === `medium` || n.quality === `high`
        ? n.quality
        : t.quality,
    reducedMotion: n.reducedMotion === !0,
    autoGas: n.autoGas !== !1,
    tutorialDone: n.tutorialDone === !0,
    playerName:
      typeof n.playerName == `string` && n.playerName.trim()
        ? n.playerName.trim().slice(0, 16)
        : t.playerName,
    character:
      typeof n.character == `string` && /^[a-z]{2,16}$/.test(n.character)
        ? n.character
        : t.character,
    coins:
      typeof n.coins == `number` && Number.isFinite(n.coins) && n.coins >= 0
        ? Math.floor(n.coins)
        : t.coins,
    ownedKarts: Array.isArray(n.ownedKarts)
      ? [...new Set([`default`, ...n.ownedKarts.filter((x) => typeof x == `string`)])]
      : t.ownedKarts,
    ownedAccessories: Array.isArray(n.ownedAccessories)
      ? [...new Set([`none`, ...n.ownedAccessories.filter((x) => typeof x == `string`)])]
      : t.ownedAccessories,
    ownedHairColors: Array.isArray(n.ownedHairColors)
      ? [...new Set([`default`, ...n.ownedHairColors.filter((x) => typeof x == `string`)])]
      : t.ownedHairColors,
    ownedOutfitColors: Array.isArray(n.ownedOutfitColors)
      ? [...new Set([`default`, ...n.ownedOutfitColors.filter((x) => typeof x == `string`)])]
      : t.ownedOutfitColors,
    equippedHairColor: typeof n.equippedHairColor == `string` && SHOP_HAIR_COLORS.some((x) => x.id === n.equippedHairColor) ? n.equippedHairColor : t.equippedHairColor,
    equippedOutfitColor: typeof n.equippedOutfitColor == `string` && SHOP_OUTFIT_COLORS.some((x) => x.id === n.equippedOutfitColor) ? n.equippedOutfitColor : t.equippedOutfitColor,
    equippedKart:
      typeof n.equippedKart == `string` && SHOP_KARTS.some((k) => k.id === n.equippedKart)
        ? n.equippedKart
        : t.equippedKart,
    equippedAccessory:
      typeof n.equippedAccessory == `string` && SHOP_ACCESSORIES.some((a) => a.id === n.equippedAccessory)
        ? n.equippedAccessory
        : t.equippedAccessory,
    leaderboard: r
      .filter(
        (e) =>
          !!e &&
          typeof e == `object` &&
          typeof e.name == `string` &&
          Number.isFinite(e.time) &&
          e.time > 0,
      )
      .map((e) => ({
        name: e.name.slice(0, 16),
        character:
          typeof e.character == `string` ? e.character.slice(0, 16) : `hamster`,
        time: e.time,
        place: Math.max(1, Math.min(6, Math.floor(Kt(e.place, 6)))),
        bestLap: Kt(e.bestLap, 0),
        at: Kt(e.at, 0),
      }))
      .sort(Jt)
      .slice(0, 10),
  };
}
function Jt(e, t) {
  return e.time - t.time || e.place - t.place || e.at - t.at;
}
function Yt(e, t) {
  let n = [...e, t].sort(Jt).slice(0, 10);
  return { board: n, rank: n.indexOf(t) };
}
var Xt = class {
    storage;
    data;
    constructor(e = globalThis.localStorage) {
      this.storage = e;
      let t = null;
      try {
        t = this.storage?.getItem(`critterkart.save`) ?? null;
      } catch {
        t = null;
      }
      this.data = qt(t);
    }
    update(e) {
      this.data = { ...this.data, ...e };
      try {
        this.storage?.setItem(Ut, JSON.stringify(this.data));
      } catch {}
    }
  },
  Zt = class {
    input;
    i18n;
    active;
    el;
    knob;
    stickId = -1;
    stickX = 0;
    stickCenter = 0;
    constructor(e, t, n, r) {
      ((this.input = t),
        (this.i18n = n),
        (this.active = r),
        (this.el = document.createElement(`div`)),
        (this.el.className = `touch`),
        (this.el.innerHTML = `
      <div class="stick" data-stick><div class="stick-track"><span>◀</span><span>▶</span></div><div class="stick-knob" data-knob></div></div>
      <div class="tbtns">
        <button class="tbtn tbtn-item" data-a="item"><span data-l="touch.item"></span></button>
        <button class="tbtn tbtn-ability" data-a="ability"><span data-l="touch.ability"></span></button>
        <button class="tbtn tbtn-brake" data-a="brake"><span data-l="touch.brake"></span></button>
        <button class="tbtn tbtn-drift" data-a="drift"><span data-l="touch.drift"></span></button>
      </div>`),
        e.appendChild(this.el),
        (this.knob = this.el.querySelector(`[data-knob]`)));
      let i = this.el.querySelector(`[data-stick]`);
      (i.addEventListener(`pointerdown`, (e) => {
        (e.preventDefault(),
          (this.stickId = e.pointerId),
          i.setPointerCapture(e.pointerId));
        let t = i.getBoundingClientRect();
        ((this.stickCenter = t.left + t.width / 2),
          this.moveStick(e.clientX, t.width));
      }),
        i.addEventListener(`pointermove`, (e) => {
          e.pointerId === this.stickId &&
            this.moveStick(e.clientX, i.getBoundingClientRect().width);
        }));
      let a = (e) => {
        e.pointerId === this.stickId &&
          ((this.stickId = -1),
          (this.stickX = 0),
          this.input.setTouchSteer(0),
          (this.knob.style.transform = `translate(-50%, -50%)`));
      };
      (i.addEventListener(`pointerup`, a),
        i.addEventListener(`pointercancel`, a));
      for (let e of this.el.querySelectorAll(`[data-a]`)) {
        let t = e.dataset.a,
          n = (n) => {
            (n.preventDefault(),
              e.setPointerCapture(n.pointerId),
              e.classList.add(`down`),
              this.input.setTouchButton(t, !0));
          },
          r = () => {
            (e.classList.remove(`down`), this.input.setTouchButton(t, !1));
          };
        (e.addEventListener(`pointerdown`, n),
          e.addEventListener(`pointerup`, r),
          e.addEventListener(`pointercancel`, r),
          e.addEventListener(`contextmenu`, (e) => e.preventDefault()));
      }
      (this.relabel(), n.onChange(() => this.relabel()));
      let o = matchMedia(`(pointer: coarse)`),
        s = () =>
          document.body.classList.toggle(
            `touch-device`,
            o.matches || this.input.method === `touch`,
          );
      (s(),
        o.addEventListener?.(`change`, s),
        window.addEventListener(
          `touchstart`,
          () => document.body.classList.add(`touch-device`),
          { passive: !0 },
        ));
      let c = () => {
        (this.el.classList.toggle(`on`, this.active()),
          requestAnimationFrame(c));
      };
      c();
    }
    relabel() {
      for (let e of this.el.querySelectorAll(`[data-l]`))
        e.textContent = this.i18n.t(e.dataset.l);
    }
    moveStick(e, t) {
      let n = t / 2 - 20,
        r = Math.max(-n, Math.min(n, e - this.stickCenter)),
        i = r / n,
        a = Math.max(0, Math.abs(i) - 0.08) / 0.92;
      ((this.stickX = Math.sign(i) * a ** 1.25),
        this.input.setTouchSteer(this.stickX),
        (this.knob.style.transform = `translate(calc(-50% + ${r}px), -50%)`));
    }
  },
  Qt = Ae({ ROSTER: () => V, characterById: () => H }),
  V = [
    {
      id: `bunny`,
      ability: { ko: `폭풍 질주`, en: `Rabbit Sprint`, color: `#74d6ff`, desc: { ko: `3초 동안 아주 빠르게 달려요`, en: `Sprint at top speed for 3 seconds` } },
      stats: { speed: 3, accel: 5, handling: 4, weight: 2 },
      fur: `#f7f1f5`,
      furDark: `#d9c6d3`,
      belly: `#ffd6e6`,
      kart: `#6ec8ff`,
      kartAccent: `#ff8fc7`,
      ui: `#6ec8ff`,
    },
    {
      id: `dog`,
      ability: { ko: `우렁찬 짖기`, en: `Loud Bark`, color: `#ffd45c`, desc: { ko: `짖어서 다른 레이서를 2초간 혼란에 빠뜨려요`, en: `Bark to confuse rival racers for 2 seconds` } },
      stats: { speed: 3, accel: 3, handling: 4, weight: 3 },
      fur: `#d9a066`,
      furDark: `#9a6535`,
      belly: `#fff1d9`,
      kart: `#4f9bff`,
      kartAccent: `#fff1a8`,
      ui: `#4f9bff`,
    },
    {
      id: `cat`,
      ability: { ko: `냥 덮치기`, en: `Cat Pounce`, color: `#a98cff`, desc: { ko: `앞에 있는 레이서에게 뛰어올라 붙잡아요`, en: `Leap onto the racer ahead and catch them` } },
      stats: { speed: 4, accel: 3, handling: 4, weight: 2 },
      fur: `#8a90a0`,
      furDark: `#555b6b`,
      belly: `#eef0f5`,
      kart: `#b58cff`,
      kartAccent: `#ffe066`,
      ui: `#a98cff`,
    },
    {
      id: `frog`,
      ability: { ko: `대점프`, en: `Mega Leap`, color: `#8be06e`, desc: { ko: `아주 높이 점프해서 장애물을 훌쩍 넘어요`, en: `Jump very high and clear obstacles` } },
      stats: { speed: 3, accel: 3, handling: 3, weight: 4 },
      fur: `#6fcf5a`,
      furDark: `#3c8f3a`,
      belly: `#f4f19a`,
      kart: `#ff7a45`,
      kartAccent: `#7ef0ff`,
      ui: `#8be06e`,
    },
    {
      id: `hamster`,
      ability: { ko: `꼬마 변신`, en: `Tiny Mode`, color: `#ffb347`, desc: { ko: `작아져서 레이서들 틈으로 쏙 지나가요`, en: `Shrink and slip between other racers` } },
      stats: { speed: 3, accel: 4, handling: 3, weight: 3 },
      fur: `#f5a54a`,
      furDark: `#c9772e`,
      belly: `#fff1d6`,
      kart: `#ff5f8f`,
      kartAccent: `#ffe066`,
      ui: `#ff7aa2`,
    },
    {
      id: `pig`,
      ability: { ko: `하늘 날기`, en: `Sky Flight`, color: `#ff9ec4`, desc: { ko: `3초 동안 하늘을 훨훨 날아요`, en: `Fly through the sky for 3 seconds` } },
      stats: { speed: 3, accel: 2, handling: 2, weight: 5 },
      fur: `#ffb3c7`,
      furDark: `#e07f9f`,
      belly: `#ffe4ec`,
      kart: `#5fcf9a`,
      kartAccent: `#fff4c8`,
      ui: `#ff8fb0`,
    },
  ];
function H(e) {
  return V.find((t) => t.id === e) ?? V.find((t) => t.id === `hamster`) ?? V[0];
}
var U = {
    radius: 0.62,
    rideHeight: 0.62,
    mass: 1,
    maxSpeed: 25,
    accel: 17,
    reverseSpeed: 8,
    brakeDecel: 32,
    coastDecel: 5,
    turnRate: 2.05,
    grip: 11,
    driftGrip: 2.4,
    driftWide: 0.2,
    driftTight: 0.82,
    driftMinSpeed: 10,
    hopSpeed: 5.4,
    gravity: -34,
    maxFall: -42,
    tiers: [0.75, 1.65, 2.7],
    tierBoost: [0.55, 1, 1.5],
    boostSpeed: 32,
    boostAccel: 46,
    wallGlance: 0.6,
  },
  W = {
    race: {
      laps: 3,
      racers: 6,
      countdown: 3,
      startBoostWindow: 0.45,
      stallBefore: 1.6,
      killDepth: 14,
      respawnSeconds: 1.1,
      resultsDelay: 3.2,
    },
    surface: { offroadSpeed: 0.74, offroadGrip: 0.85, fluffSpeed: 0.5 },
    items: {
      boxRespawn: 3.2,
      roulette: 1.1,
      shieldSeconds: 8,
      pepperSeconds: 1.7,
      pepperPower: 1.2,
      trapStick: 1.35,
      trapLife: 40,
      maxTraps: 10,
      beeSpeed: 40,
      beeLife: 9,
      beeSpin: 1.25,
      beeHoming: 22,
    },
    ai: {
      catchUpMax: 0.07,
      slowDownMax: 0.06,
      catchUpRange: 140,
      shortcutChance: [0.25, 0.45, 0.65, 0.82, 0.92],
    },
    camera: {
      fov: 64,
      boostFov: 80,
      distance: 6.2,
      height: 2.35,
      lookAhead: 5,
      follow: 9,
    },
  };
structuredClone(W);
var $t = [`shield`, `pepper`, `taffy`, `bee`, `star`, `lightning`, `magnet`, `rocket`, `shockwave`, `triple`, `frost`, `swarm`, `dizzy`, `spring`, `feather`, `potion`, `giant`, `rain`, `lucky`];
function en(e) {
  let t = (e) => (e - 3) / 2;
  return {
    ...U,
    maxSpeed: U.maxSpeed * (1 + t(e.speed) * 0.035),
    boostSpeed: U.boostSpeed * (1 + t(e.speed) * 0.025),
    accel: U.accel * (1 + t(e.accel) * 0.14),
    turnRate: U.turnRate * (1 + t(e.handling) * 0.07),
    driftTight: U.driftTight * (1 + t(e.handling) * 0.05),
    grip: U.grip * (1 + t(e.handling) * 0.12),
    mass: 1 + t(e.weight) * 0.35,
  };
}
function tn(e, t) {
  return {
    u: e > t / 2 ? e - t : e,
    lastS: e,
    lapsDone: 0,
    lapStart: 0,
    lapTimes: [],
    finished: !1,
    finishTime: 0,
  };
}
function nn(e, t, n, r, i = W.race.laps) {
  if (e.finished) return { state: e, events: [] };
  let a = t - e.lastS;
  (a > n / 2 && (a -= n), a < -n / 2 && (a += n), Math.abs(a) > 60 && (a = 0));
  let o = e.u + a,
    s = [],
    c = { ...e, u: o, lastS: t },
    l = Math.floor(o / n);
  if (l > e.lapsDone && o >= 0) {
    let t = r - e.lapStart;
    ((c = { ...c, lapsDone: l, lapStart: r, lapTimes: [...e.lapTimes, t] }),
      l >= i
        ? ((c = { ...c, finished: !0, finishTime: r }),
          s.push({ type: `finish`, time: r }))
        : s.push({ type: `lap`, lap: l + 1, time: t }));
  }
  return { state: c, events: s };
}
function rn(e, t = W.race.laps) {
  return Math.min(t, Math.max(1, e.lapsDone + 1));
}
function an(e) {
  return [...e]
    .sort((e, t) =>
      e.finished && t.finished
        ? e.finishTime - t.finishTime || t.u - e.u
        : e.finished
          ? -1
          : t.finished
            ? 1
            : t.u - e.u,
    )
    .map((e) => e.id);
}
function on(e, t) {
  let n = t <= 1 ? 0 : e / (t - 1);
  return {
    shield: 0.42 - 0.3 * n,
    taffy: 0.42 - 0.3 * n,
    pepper: 0.1 + 0.32 * n,
    bee: e === 0 ? 0 : 0.14 + 0.26 * n,
    star: 0.04 + 0.12 * n,
    lightning: e === 0 ? 0 : 0.02 + 0.1 * n,
    magnet: e === 0 ? 0 : 0.1 + 0.1 * n,
    rocket: 0.03 + 0.14 * n,
    shockwave: e === 0 ? 0.02 : 0.06 + 0.08 * n,
    triple: 0.2 - 0.12 * n,
    frost: e === 0 ? 0 : 0.03 + 0.1 * n,
    swarm: e === 0 ? 0 : 0.02 + 0.1 * n,
    dizzy: e === 0 ? 0 : 0.06 + 0.08 * n,
    spring: 0.1 - 0.04 * n,
    feather: 0.04 + 0.08 * n,
    potion: 0.06 + 0.03 * n,
    giant: 0.02 + 0.1 * n,
    rain: e === 0 ? 0 : 0.02 + 0.08 * n,
    lucky: 0.1,
  };
}
function sn(e, t, n) {
  let r = on(e, t),
    i = Object.entries(r),
    a = i.reduce((e, [, t]) => e + Math.max(0, t), 0),
    o = n() * a;
  for (let [e, t] of i) if (((o -= Math.max(0, t)), o <= 0)) return e;
  return i[i.length - 1][0];
}
function cn(e, t = W.ai) {
  let n = Math.max(-1, Math.min(1, e / t.catchUpRange));
  return n >= 0 ? 1 + n * t.catchUpMax : 1 + n * t.slowDownMax;
}
function ln(e, t, n) {
  return e + Math.max(0, t) / Math.max(12, n);
}
function G(e) {
  let t = Math.floor(Math.max(0, e) * 100 + 1e-6),
    n = Math.floor(t / 6e3),
    r = Math.floor((t % 6e3) / 100),
    i = t % 100;
  return `${n}:${String(r).padStart(2, `0`)}.${String(i).padStart(2, `0`)}`;
}
function un(e) {
  let t = e % 100;
  return t >= 11 && t <= 13 ? `th` : ([`th`, `st`, `nd`, `rd`][e % 10] ?? `th`);
}
var K = `#2b1633`,
  dn = {
    star: `<svg viewBox=\"0 0 64 64\" aria-hidden=\"true\"><path d=\"M32 6l8 17 18 2-13 13 4 19-17-10-17 10 4-19L6 25l18-2z\" fill=\"#ffe066\" stroke=\"#2b1633\" stroke-width=\"4\"/></svg>`,
    lightning: `<svg viewBox=\"0 0 64 64\" aria-hidden=\"true\"><path d=\"M36 5L13 36h15l-4 23 27-34H35z\" fill=\"#8fd8ff\" stroke=\"#2b1633\" stroke-width=\"4\"/></svg>`,
    magnet: `<svg viewBox=\"0 0 64 64\" aria-hidden=\"true\"><path d=\"M12 10h13v24a7 7 0 0014 0V10h13v24a20 20 0 01-40 0z\" fill=\"#ff5f8f\" stroke=\"#2b1633\" stroke-width=\"4\"/></svg>`,
    shield: `<svg viewBox="0 0 64 64" aria-hidden="true"><defs><radialGradient id="gb" cx="40%" cy="35%" r="70%"><stop offset="0" stop-color="#e9fdff"/><stop offset=".55" stop-color="#8fe8ff"/><stop offset="1" stop-color="#d59cff"/></radialGradient></defs><circle cx="32" cy="33" r="25" fill="url(#gb)" stroke="${K}" stroke-width="4"/><path d="M18 27a15 15 0 0 1 12-11" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/><circle cx="45" cy="45" r="3.5" fill="#fff" opacity=".9"/><circle cx="24" cy="44" r="2" fill="#fff" opacity=".7"/></svg>`,
    pepper: `<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M10 40c4-3 8-3 10-1M8 48c5-1 9 0 11 2M14 31c3 0 6 2 7 4" fill="none" stroke="#ffb13b" stroke-width="4" stroke-linecap="round"/><path d="M22 44c4 10 22 12 30 1 6-8 5-22-1-28-5 7-10 11-17 13-7 2-14 5-12 14z" fill="#ff4b3a" stroke="${K}" stroke-width="4" stroke-linejoin="round"/><path d="M30 33c5-1 10-4 14-9" fill="none" stroke="#ff9a8a" stroke-width="4" stroke-linecap="round"/><path d="M50 17c1-5 4-8 8-9" fill="none" stroke="${K}" stroke-width="7" stroke-linecap="round"/><path d="M50 17c1-5 4-8 8-9" fill="none" stroke="#58d36b" stroke-width="3.5" stroke-linecap="round"/><path d="M44 19c3-3 8-4 12 0" fill="#58d36b" stroke="${K}" stroke-width="3.5" stroke-linejoin="round"/></svg>`,
    taffy: `<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M9 44c-2-9 6-14 11-14 1-9 11-15 19-11 7-5 17 1 16 10 6 3 5 12-1 15l-1 7c0 4-5 4-5 0v-4H20c-6 0-10-1-11-3z" fill="#7ef0c0" stroke="${K}" stroke-width="4" stroke-linejoin="round"/><path d="M20 38c4-7 12-6 14-1 2-6 11-8 14 0" fill="none" stroke="#ff8fc0" stroke-width="5" stroke-linecap="round"/><ellipse cx="25" cy="28" rx="4" ry="2.5" fill="#fff" opacity=".85"/></svg>`,
    bee: `<svg viewBox="0 0 64 64" aria-hidden="true"><ellipse cx="22" cy="18" rx="10" ry="7" fill="#e8fbff" stroke="${K}" stroke-width="3.5" transform="rotate(-25 22 18)"/><ellipse cx="38" cy="15" rx="10" ry="7" fill="#e8fbff" stroke="${K}" stroke-width="3.5" transform="rotate(20 38 15)"/><ellipse cx="30" cy="38" rx="20" ry="15" fill="#ffd23f" stroke="${K}" stroke-width="4"/><path d="M24 24c-4 8-4 20 0 28M36 24c-4 8-4 20 0 28" fill="none" stroke="${K}" stroke-width="6"/><circle cx="48" cy="34" r="8" fill="${K}"/><circle cx="50" cy="32" r="2.4" fill="#fff"/><path d="M9 40l-6 2 6 2" fill="${K}" stroke="${K}" stroke-width="3" stroke-linejoin="round"/><path d="M50 26c1-4 4-6 7-6" fill="none" stroke="${K}" stroke-width="3" stroke-linecap="round"/></svg>`,
    rocket: `<svg viewBox='0 0 64 64' aria-hidden='true'><path d='M32 5c9 8 12 20 10 32H22C20 25 23 13 32 5z' fill='#ff6a5a' stroke='#2b1633' stroke-width='4' stroke-linejoin='round'/><circle cx='32' cy='24' r='5' fill='#bfeaff' stroke='#2b1633' stroke-width='3'/><path d='M22 33l-9 12 11-3zM42 33l9 12-11-3z' fill='#ffd84d' stroke='#2b1633' stroke-width='3' stroke-linejoin='round'/><path d='M26 42c0 8 3 14 6 17 3-3 6-9 6-17z' fill='#ffb13b' stroke='#2b1633' stroke-width='3' stroke-linejoin='round'/></svg>`,
    shockwave: `<svg viewBox='0 0 64 64' aria-hidden='true'><circle cx='32' cy='32' r='27' fill='none' stroke='#8fd8ff' stroke-width='4' stroke-dasharray='9 6'/><circle cx='32' cy='32' r='18' fill='none' stroke='#ff8ec7' stroke-width='5'/><circle cx='32' cy='32' r='8' fill='#ffd84d' stroke='#2b1633' stroke-width='4'/></svg>`,
    triple: `<svg viewBox='0 0 64 64' aria-hidden='true'><g fill='#7ef0c0' stroke='#2b1633' stroke-width='3.5'><ellipse cx='20' cy='44' rx='14' ry='9'/><ellipse cx='44' cy='44' rx='14' ry='9'/><ellipse cx='32' cy='24' rx='14' ry='9'/></g><g fill='#ff9ec4'><circle cx='24' cy='41' r='3'/><circle cx='48' cy='41' r='3'/><circle cx='36' cy='21' r='3'/></g></svg>`,
    frost: `<svg viewBox='0 0 64 64' aria-hidden='true'><g stroke='#2b1633' stroke-width='9' stroke-linecap='round'><path d='M32 7v50M10.5 19.5l43 25M10.5 44.5l43-25'/></g><g stroke='#bfeaff' stroke-width='4.5' stroke-linecap='round'><path d='M32 7v50M10.5 19.5l43 25M10.5 44.5l43-25'/></g><circle cx='32' cy='32' r='6' fill='#fff' stroke='#2b1633' stroke-width='3'/></svg>`,
    swarm: `<svg viewBox='0 0 64 64' aria-hidden='true'><ellipse cx='22' cy='23' rx='8' ry='5' fill='#e8fbff' stroke='#2b1633' stroke-width='3'/><ellipse cx='24' cy='38' rx='14' ry='9' fill='#ffd23f' stroke='#2b1633' stroke-width='3.5'/><path d='M19 30v16M27 30v16' stroke='#2b1633' stroke-width='3.5'/><ellipse cx='46' cy='18' rx='6' ry='4' fill='#e8fbff' stroke='#2b1633' stroke-width='2.5'/><ellipse cx='47' cy='28' rx='10' ry='6.5' fill='#ffd23f' stroke='#2b1633' stroke-width='3'/><path d='M43 23v10M50 23v10' stroke='#2b1633' stroke-width='3'/></svg>`,
    dizzy: `<svg viewBox='0 0 64 64' aria-hidden='true'><circle cx='32' cy='32' r='25' fill='#ff9ee8' stroke='#2b1633' stroke-width='4'/><path d='M32 32c3 0 4 4 1 5s-7-1-7-6 6-9 11-7 8 9 5 14-10 9-17 6' fill='none' stroke='#fff' stroke-width='4' stroke-linecap='round'/></svg>`,
    spring: `<svg viewBox='0 0 64 64' aria-hidden='true'><ellipse cx='32' cy='55' rx='17' ry='5' fill='#ffd45c' stroke='#2b1633' stroke-width='3.5'/><path d='M20 46l24-6-24-7 24-7-24-7' fill='none' stroke='#2b1633' stroke-width='10' stroke-linecap='round' stroke-linejoin='round'/><path d='M20 46l24-6-24-7 24-7-24-7' fill='none' stroke='#7ef0c0' stroke-width='5' stroke-linecap='round' stroke-linejoin='round'/><ellipse cx='32' cy='10' rx='15' ry='5' fill='#ffd45c' stroke='#2b1633' stroke-width='3.5'/></svg>`,
    feather: `<svg viewBox='0 0 64 64' aria-hidden='true'><path d='M12 54C10 26 30 8 54 8c0 26-16 46-42 46z' fill='#e8f7ff' stroke='#2b1633' stroke-width='4' stroke-linejoin='round'/><path d='M12 54L42 20' stroke='#2b1633' stroke-width='3.5' stroke-linecap='round'/><path d='M24 40l-3-9M32 32l-2-9M40 24l2 8' stroke='#9fd8ff' stroke-width='3' stroke-linecap='round'/></svg>`,
    potion: `<svg viewBox='0 0 64 64' aria-hidden='true'><path d='M26 6h12v16l13 23a7 7 0 0 1-6 11H19a7 7 0 0 1-6-11l13-23z' fill='#e8f7ff' stroke='#2b1633' stroke-width='4' stroke-linejoin='round'/><path d='M19 40h26l6 8a5 5 0 0 1-4 8H17a5 5 0 0 1-4-8z' fill='#b48cff'/><circle cx='28' cy='47' r='3' fill='#fff'/><circle cx='38' cy='51' r='2.5' fill='#fff'/><rect x='24' y='3' width='16' height='6' rx='3' fill='#ffd45c' stroke='#2b1633' stroke-width='3'/></svg>`,
    giant: `<svg viewBox='0 0 64 64' aria-hidden='true'><path d='M24 34h16v17a8 7 0 0 1-16 0z' fill='#fff3d6' stroke='#2b1633' stroke-width='4' stroke-linejoin='round'/><path d='M6 36C6 18 18 8 32 8s26 10 26 28z' fill='#ff5f5f' stroke='#2b1633' stroke-width='4' stroke-linejoin='round'/><circle cx='20' cy='24' r='5' fill='#fff'/><circle cx='38' cy='18' r='4' fill='#fff'/><circle cx='47' cy='29' r='4' fill='#fff'/></svg>`,
    rain: `<svg viewBox='0 0 64 64' aria-hidden='true'><path d='M16 38a10 10 0 0 1 2-20 14 14 0 0 1 27 3 9 9 0 0 1 3 17z' fill='#9fb7d6' stroke='#2b1633' stroke-width='4' stroke-linejoin='round'/><path d='M20 46l-3 9M32 46l-3 9M44 46l-3 9' stroke='#2b1633' stroke-width='8' stroke-linecap='round'/><path d='M20 46l-3 9M32 46l-3 9M44 46l-3 9' stroke='#6ec8ff' stroke-width='4' stroke-linecap='round'/></svg>`,
    lucky: `<svg viewBox='0 0 64 64' aria-hidden='true'><rect x='10' y='28' width='44' height='27' rx='4' fill='#ffd45c' stroke='#2b1633' stroke-width='4'/><rect x='7' y='19' width='50' height='11' rx='3' fill='#ff7ab8' stroke='#2b1633' stroke-width='4'/><path d='M32 19v36' stroke='#2b1633' stroke-width='4'/><path d='M32 19c-11-13-20-2-9 0M32 19c11-13 20-2 9 0' fill='none' stroke='#2b1633' stroke-width='4' stroke-linecap='round'/></svg>`,
  };
function q(e, t = !1) {
  return `<kbd class="cap${t ? ` wide` : ``}">${e}</kbd>`;
}
var J = {
    A: `<kbd class="cap pad pad-a">A</kbd>`,
    B: `<kbd class="cap pad pad-b">B</kbd>`,
    X: `<kbd class="cap pad pad-x">X</kbd>`,
    Y: `<kbd class="cap pad pad-y">Y</kbd>`,
    RT: `<kbd class="cap pad wide">RT</kbd>`,
    LT: `<kbd class="cap pad wide">LT</kbd>`,
    RB: `<kbd class="cap pad wide">RB</kbd>`,
    LS: `<kbd class="cap pad wide">L-stick</kbd>`,
    START: `<kbd class="cap pad wide">☰</kbd>`,
  },
  Y = {
    pause: `<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="5" width="4" height="14" rx="1.5"/><rect x="14" y="5" width="4" height="14" rx="1.5"/></svg>`,
    trophy: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4h10v3a5 5 0 0 1-10 0z" /><path d="M7 5H4v1a3 3 0 0 0 3 3M17 5h3v1a3 3 0 0 1-3 3" fill="none" stroke="currentColor" stroke-width="2"/><rect x="10.5" y="11" width="3" height="5"/><rect x="7" y="16" width="10" height="3" rx="1"/></svg>`,
    flag: `<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="3" width="2" height="18" rx="1"/><path d="M6 4h13l-3 4 3 4H6z"/></svg>`,
    gear: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 8.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7zm8.4 4.6-1.8.4a7 7 0 0 1-.7 1.7l1 1.6-1.9 1.9-1.6-1a7 7 0 0 1-1.7.7l-.4 1.8h-2.6l-.4-1.8a7 7 0 0 1-1.7-.7l-1.6 1-1.9-1.9 1-1.6a7 7 0 0 1-.7-1.7l-1.8-.4v-2.6l1.8-.4a7 7 0 0 1 .7-1.7l-1-1.6 1.9-1.9 1.6 1a7 7 0 0 1 1.7-.7l.4-1.8h2.6l.4 1.8a7 7 0 0 1 1.7.7l1.6-1 1.9 1.9-1 1.6a7 7 0 0 1 .7 1.7l1.8.4z"/></svg>`,
    shop: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9l1.5-5h13L20 9v2a3 3 0 0 1-5 2.2A3 3 0 0 1 12 14a3 3 0 0 1-3-.8A3 3 0 0 1 4 11V9zm2 6h12v5a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1v-5z"/></svg>`,
    coin: `<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9.5" fill="#ffd43b" stroke="#3c2246" stroke-width="2.2"/><circle cx="12" cy="12" r="5.5" fill="#fff2a6"/><path d="M12 8.2l1.2 2.4 2.6.4-1.9 1.8.5 2.6L12 14.1l-2.4 1.3.5-2.6-1.9-1.8 2.6-.4z" fill="#f59f00"/></svg>`,
  },
  X = (e) => {
    let t = document.createElement(`template`);
    return ((t.innerHTML = e.trim()), t.content.firstElementChild);
  },
  Z = (e) =>
    e.replace(
      /[&<>"']/g,
      (e) =>
        ({
          "&": `&amp;`,
          "<": `&lt;`,
          ">": `&gt;`,
          '"': `&quot;`,
          "'": `&#39;`,
        })[e],
    ),
  fn = class {
    i18n;
    save;
    audio;
    input;
    actions;
    screen = `boot`;
    root;
    screens = new Map();
    portraits = new Map();
    selected;
    settingsReturn = `title`;
    shopReturn = `title`;
    shopTab = `kart`;
    shopToastMsg = ``;
    lastReward = null;
    outline;
    mapBounds = { minX: 0, maxX: 1, minZ: 0, maxZ: 1 };
    mapCanvas;
    mapBase;
    navCooldown = 0;
    rouletteTimer = 0;
    rouletteIndex = 0;
    lastPlace = 0;
    hintKey = `none`;
    toastTimer = 0;
    result;
    resultSaved = !1;
    tutorialShown = !1;
    lastHud;
    onlineBoard = null;
    onlineMessage = ``;
    constructor(e, t, n, r, i, a) {
      ((this.i18n = t),
        (this.save = n),
        (this.audio = r),
        (this.input = i),
        (this.actions = a),
        (this.root = e),
        (this.selected = H(n.data.character).id),
        this.build(),
        t.onChange(() => this.relabel()),
        window.addEventListener(`keydown`, (e) => this.onKey(e)),
        this.root.addEventListener(`pointerover`, (e) => {
          let t = e.target.closest(`[data-nav]`);
          t &&
            t !== document.activeElement &&
            this.current().contains(t) &&
            !(t instanceof HTMLInputElement && t.type === `text`) &&
            t.focus({ preventScroll: !0 });
        }));
    }
    t(e, t) {
      return this.i18n.t(e, t);
    }
    build() {
      this.root.innerHTML = ``;
      let e = (e, t) => {
        (t.classList.add(`screen`, `screen-${e}`),
          (t.dataset.screen = e),
          this.screens.set(e, t),
          this.root.appendChild(t));
      };
      (e(
        `boot`,
        X(
          `<section><img class="boot-icon" src="./assets/share/favicon.png" alt="" width="88" height="88" onerror="this.style.display='none'"><div class="logo boot-logo"><span class="logo-main" data-i18n="game.title"></span></div><div class="boot-bar"><i></i></div><p class="boot-label" data-i18n="boot.loading"></p></section>`,
        ),
      ),
        e(
          `title`,
          X(`<section>
        <div class="title-wrap">
          <div class="logo"><span class="logo-kicker" data-i18n="game.subtitle"></span><span class="logo-main" data-i18n="game.title"></span><span class="logo-sub">사탕 · 크리스마스 · 가을 · 구름</span></div>
          <p class="tagline" data-i18n="game.tagline"></p>
          <div class="coin-pill" data-coin-balance></div>
          <nav class="menu">
            <button class="btn btn-primary btn-big" data-nav data-act="race">${Y.flag}<span data-i18n="menu.race"></span></button>
            <button class="btn" data-nav data-act="online">${Y.flag}<span>${this.i18n.locale === `ko` ? `친구와 플레이` : `Play with friends`}</span></button>
            <button class="btn btn-gold" data-nav data-act="shop">${Y.shop}<span data-i18n="menu.shop"></span></button>
            <button class="btn" data-nav data-act="leaderboard">${Y.trophy}<span data-i18n="menu.leaderboard"></span></button>
            <button class="btn" data-nav data-act="settings">${Y.gear}<span data-i18n="menu.settings"></span></button>
          </nav>
          <p class="best" data-best></p>
        </div>
        <footer class="prompts" data-prompts></footer>
        <p class="credits" data-i18n="credits.fonts"></p>
      </section>`),
        ),
        e(
          `select`,
          X(`<section>
        <div class="select-left panel">
          <h2 class="panel-title" data-i18n="select.title"></h2>
          <div class="cards" data-cards></div>
          <p class="select-hint" data-select-hint></p>
        </div>
        <div class="select-info panel" data-info></div>
        <div class="select-actions">
          <button class="btn" data-nav data-act="back"><span data-i18n="menu.back"></span></button>
          <button class="btn btn-gold" data-nav data-act="shop">${Y.shop}<span data-i18n="menu.shop"></span></button>
          <button class="btn btn-primary btn-big" data-nav data-act="start">${Y.flag}<span data-i18n="menu.start"></span></button>
        </div>
      </section>`),
        ),
        e(
          `shop`,
          X(`<section>
        <div class="shop-left panel" data-shop></div>
        <div class="shop-actions">
          <button class="btn" data-nav data-act="back"><span data-i18n="menu.back"></span></button>
          <button class="btn btn-primary btn-big" data-nav data-act="start">${Y.flag}<span data-i18n="menu.start"></span></button>
        </div>
      </section>`),
        ),
        e(
          `hud`,
          X(`<section>
        <div class="speedlines" data-speedlines></div>
        <div class="vignette" data-vignette></div>
        <div class="race-map-badge" data-race-map></div>
        <div class="hud-tl">
          <div class="place" data-place><b data-place-num>1</b><span data-place-suf></span></div>
          <div class="lapbox"><span class="lap-label" data-i18n="hud.lap"></span><b data-lap>1/3</b></div>
          <div class="timebox" data-time>0:00.00</div>
          <div class="hud-coinbox">${Y.coin}<b data-hud-coins>0</b></div>
        </div>
        <div class="hud-tr">
          <div class="itemslot" data-itemslot><div class="item-icon" data-item-icon></div></div>
          <div class="item-name" data-item-name></div>
          <div class="item-key" data-item-key></div>
          <div class="abilityslot" data-abilityslot><b data-ability-name></b><span data-ability-key>Q 능력</span></div>
        </div>
        <button class="pausebtn" data-act="pause" aria-label="일시 정지">${Y.pause}</button>
        <div class="hud-bl"><canvas class="minimap" data-minimap width="220" height="220"></canvas></div>
        <div class="hud-br"><b data-speed>0</b><span>km/h</span></div>
        <div class="drift" data-drift><i></i><i></i><i></i></div>
        <div class="warn" data-warn></div>
        <div class="center"><div class="count" data-count></div><div class="banner" data-banner></div></div>
        <div class="toast" data-toast></div>
        <div class="hint" data-hint></div>
        <div class="tutorial panel" data-tutorial></div>
        <div class="skip" data-skip></div>
      </section>`),
        ),
        e(
          `pause`,
          X(`<section><div class="panel modal">
        <h2 class="panel-title big" data-i18n="menu.paused"></h2>
        <nav class="menu">
          <button class="btn btn-primary" data-nav data-act="resume"><span data-i18n="menu.resume"></span></button>
          <button class="btn" data-nav data-act="restart"><span data-i18n="menu.restart"></span></button>
          <button class="btn" data-nav data-act="settings"><span data-i18n="menu.settings"></span></button>
          <button class="btn" data-nav data-act="quit"><span data-i18n="menu.quit"></span></button>
        </nav></div></section>`),
        ),
        e(
          `settings`,
          X(
            `<section><div class="panel modal wide" data-settings></div></section>`,
          ),
        ),
        e(
          `leaderboard`,
          X(
            `<section><div class="panel modal wide"><h2 class="panel-title" data-i18n="board.title"></h2><div data-board></div><div class="modal-actions"><button class="btn" data-nav data-act="back"><span data-i18n="menu.back"></span></button></div></div></section>`,
          ),
        ),
        e(
          `results`,
          X(`<section><div class="results" data-results></div></section>`),
        ),
        this.root.appendChild(
          X(
            `<div class="rotate"><div class="panel"><h2 class="panel-title" data-i18n="rotate.title"></h2><p data-i18n="rotate.body"></p></div></div>`,
          ),
        ),
        this.root.addEventListener(`click`, (e) => {
          let t = e.target.closest(`[data-act]`);
          t && (this.audio.unlock(), this.act(t.dataset.act, t));
        }),
        (this.mapCanvas = this.q(`hud`, `[data-minimap]`)),
        this.buildCards(),
        this.buildSettings(),
        this.relabel());
    }
    q(e, t) {
      return this.screens.get(e).querySelector(t);
    }
    current() {
      return this.screens.get(this.screen);
    }
    act(e, t) {
      let n = e === `back` ? `uiBack` : `uiSelect`;
      switch (e) {
        case `race`:
          (this.audio.play(n), this.actions.race());
          break;
        case `online`:
          (this.audio.play(n), this.actions.online());
          break;
        case `shop`:
          (this.audio.play(n),
            (this.shopReturn = this.screen === `results` ? `title` : this.screen),
            (this.shopToastMsg = ``),
            this.actions.openShop?.(this.selected),
            this.renderShop(),
            this.show(`shop`));
          break;
        case `shop-tab`:
          (this.audio.play(`uiMove`),
            (this.shopTab = t.dataset.tab || `kart`),
            (this.shopToastMsg = ``),
            this.renderShop());
          break;
        case `shop-char`:
          (this.audio.play(`uiMove`),
            (this.selected = t.dataset.id),
            this.save.update({ character: this.selected }),
            this.actions.selectChanged(this.selected),
            this.renderShop());
          break;
        case `shop-item`:
          this.handleShopItem(t.dataset.kind, t.dataset.id);
          break;
        case `style-color`:
          this.handleStyleColor(t.dataset.kind, t.dataset.id);
          break;
        case `leaderboard`:
          (this.audio.play(n), this.renderBoard(), this.show(`leaderboard`));
          break;
        case `settings`:
          (this.audio.play(n),
            (this.settingsReturn = this.screen),
            this.show(`settings`));
          break;
        case `back`:
          (this.audio.play(n), this.back());
          break;
        case `start`:
          (this.audio.play(`go`), this.actions.startRace(this.selected));
          break;
        case `pick`:
          this.pick(t.dataset.id);
          break;
        case `resume`:
          (this.audio.play(n), this.actions.resume());
          break;
        case `restart`:
          (this.audio.play(n), this.actions.restart());
          break;
        case `quit`:
          (this.audio.play(`uiBack`), this.actions.quit());
          break;
        case `again`:
          (this.audio.play(n), this.actions.again());
          break;
        case `change`:
          (this.audio.play(n), this.actions.change());
          break;
        case `title`:
          (this.audio.play(`uiBack`), this.actions.quit());
          break;
        case `pause`:
          window.dispatchEvent(new Event(`game:pause`));
          break;
        case `save-name`:
          this.saveResult();
          break;
        case `skip`:
          this.actions.skipIntro();
      }
    }
    back() {
      switch (this.screen) {
        case `settings`:
          this.show(this.settingsReturn);
          break;
        case `shop`:
          this.shopReturn === `select`
            ? this.show(`select`)
            : this.actions.backToTitle();
          break;
        case `leaderboard`:
          this.show(`title`);
          break;
        case `lobby`:
        case `select`:
          this.actions.backToTitle();
          break;
        case `pause`:
          this.actions.resume();
      }
    }
    show(e) {
      this.screen = e;
      for (let [t, n] of this.screens) n.classList.toggle(`active`, t === e);
      ((document.body.dataset.screen = e),
        e === `title` && this.refreshTitle(),
        e === `settings` && this.refreshSettings(),
        e === `select` && this.pick(this.selected, !0),
        e === `shop` && this.renderShop(),
        e === `hud` &&
          ((this.lastPlace = 0),
          (this.q(`hud`, `[data-banner]`).className = `banner`)),
        requestAnimationFrame(() => {
          let t = this.current().querySelector(
            `.btn-primary[data-nav], [data-nav]`,
          );
          (e !== `hud` &&
            t &&
            !(t instanceof HTMLInputElement) &&
            t.focus({ preventScroll: !0 }),
            e === `select` &&
              this.current()
                .querySelector(`[data-id="${this.selected}"]`)
                ?.focus({ preventScroll: !0 }));
        }));
    }
    setBootProgress(e) {
      this.q(`boot`, `.boot-bar i`).style.width = `${Math.round(e * 100)}%`;
    }
    setPortraits(e) {
      ((this.portraits = e), this.buildCards());
    }
    setTrackOutline(e) {
      this.outline = e;
      let t = [...e.main, ...e.short],
        n = t.map((e) => e[0]),
        r = t.map((e) => e[1]);
      ((this.mapBounds = {
        minX: Math.min(...n),
        maxX: Math.max(...n),
        minZ: Math.min(...r),
        maxZ: Math.max(...r),
      }),
        (this.mapBase = void 0));
    }
    relabel() {
      for (let e of this.root.querySelectorAll(`[data-i18n]`))
        e.textContent = this.t(e.dataset.i18n);
      ((document.title = `${this.t(`game.title`)} · 마을 그랑프리`),
        this.buildCards(),
        this.buildSettings(),
        this.refreshTitle(),
        this.screen === `select` && this.pick(this.selected, !0),
        this.screen === `leaderboard` && this.renderBoard(),
        this.screen === `results` &&
          this.result &&
          this.renderResults(this.result),
        this.prompts(),
        this.hintKey !== `none` && this.hint(this.hintKey));
    }
    refreshTitle() {
      let e = this.save.data.leaderboard[0],
        t = this.q(`title`, `[data-best]`);
      ((t.textContent = e ? this.t(`menu.best`, { time: G(e.time) }) : ``),
        this.refreshCoinBadges(),
        this.prompts());
    }
    refreshCoinBadges() {
      const c = this.save.data.coins ?? STARTING_COINS;
      for (const el of this.root.querySelectorAll(`[data-coin-balance]`)) {
        el.innerHTML = `${Y.coin}<span>${c.toLocaleString()}</span><small>코인</small>`;
      }
    }
    handleShopItem(kind, id) {
      const isKart = kind === `kart`;
      const list = isKart ? SHOP_KARTS : SHOP_ACCESSORIES;
      const item = list.find((x) => x.id === id);
      if (!item) return;
      const ownedKey = isKart ? `ownedKarts` : `ownedAccessories`;
      const equipKey = isKart ? `equippedKart` : `equippedAccessory`;
      const owned = this.save.data[ownedKey] || [];
      const lang = this.i18n.locale === `en` ? `en` : `ko`;
      const label = item.name[lang] || item.name.ko;
      if (owned.includes(id)) {
        this.save.update({ [equipKey]: id });
        this.audio.play(`uiSelect`);
        this.shopToastMsg = lang === `ko` ? `${label} 장착!` : `Equipped ${label}!`;
        this.actions.loadoutChanged?.({
          kart: this.save.data.equippedKart,
          accessory: this.save.data.equippedAccessory,
          hairColor: this.save.data.equippedHairColor,
          outfitColor: this.save.data.equippedOutfitColor,
        });
        this.renderShop();
        return;
      }
      const coins = this.save.data.coins ?? 0;
      if (coins < item.price) {
        this.audio.play(`uiBack`);
        this.shopToastMsg = this.t(`shop.notEnough`);
        this.renderShop();
        return;
      }
      this.save.update({
        coins: coins - item.price,
        [ownedKey]: [...owned, id],
        [equipKey]: id,
      });
      this.audio.play(`coin`);
      this.shopToastMsg = this.t(`shop.bought`, { name: label });
      this.actions.loadoutChanged?.({
        kart: this.save.data.equippedKart,
        accessory: this.save.data.equippedAccessory,
      });
      this.refreshCoinBadges();
      this.renderShop();
    }
    handleStyleColor(kind, id) {
      const isHair = kind === `hair`;
      const list = isHair ? SHOP_HAIR_COLORS : SHOP_OUTFIT_COLORS;
      const item = list.find((x) => x.id === id);
      if (!item) return;
      const ownedKey = isHair ? `ownedHairColors` : `ownedOutfitColors`;
      const equipKey = isHair ? `equippedHairColor` : `equippedOutfitColor`;
      const owned = this.save.data[ownedKey] || [];
      const lang = this.i18n.locale === `en` ? `en` : `ko`;
      const label = item.name[lang] || item.name.ko;
      if (owned.includes(id)) {
        this.save.update({ [equipKey]: id });
        this.actions.loadoutChanged?.({ kart: this.save.data.equippedKart, accessory: this.save.data.equippedAccessory, hairColor: this.save.data.equippedHairColor, outfitColor: this.save.data.equippedOutfitColor });
        this.shopToastMsg = lang === `ko` ? `${label} 장착!` : `Equipped ${label}!`;
        this.renderShop();
        return;
      }
      const coins = this.save.data.coins ?? 0;
      if (coins < item.price) { this.shopToastMsg = this.t(`shop.notEnough`); this.renderShop(); return; }
      this.save.update({ coins: coins - item.price, [ownedKey]: [...owned, id], [equipKey]: id });
      this.actions.loadoutChanged?.({ kart: this.save.data.equippedKart, accessory: this.save.data.equippedAccessory, hairColor: this.save.data.equippedHairColor, outfitColor: this.save.data.equippedOutfitColor });
      this.shopToastMsg = this.t(`shop.bought`, { name: label });
      this.refreshCoinBadges();
      this.renderShop();
    }
    renderShop() {
      const container = this.screens.get(`shop`)?.querySelector(`[data-shop]`);
      if (!container) return;
      const lang = this.i18n.locale === `en` ? `en` : `ko`;
      const isKart = this.shopTab === `kart`;
      const isStyle = this.shopTab === `style`;
      const list = isKart ? SHOP_KARTS : SHOP_ACCESSORIES;
      const owned = isKart ? this.save.data.ownedKarts : this.save.data.ownedAccessories;
      const equipped = isKart ? this.save.data.equippedKart : this.save.data.equippedAccessory;
      const coins = this.save.data.coins ?? 0;
      const charBtns = V.map((c) => {
        const art = this.portraits.get(c.id);
        return `<button type="button" class="shop-char${c.id === this.selected ? ` on` : ``}" data-act="shop-char" data-id="${c.id}" style="--c:${c.ui}" title="${Z(this.t(`char.${c.id}.name`))}">${art ? `<img src="${art}" alt="">` : ``}</button>`;
      }).join(``);
      const colorCards = (kind, items, ownedIds, equippedId) => items.map((item) => {
        const has = ownedIds.includes(item.id), on = equippedId === item.id;
        const canBuy = !has && coins >= item.price;
        const nm = item.name[lang] || item.name.ko;
        const ds = item.desc[lang] || item.desc.ko;
        const status = on ? this.t(`shop.equipped`) : has ? this.t(`shop.equip`) : `${item.price} 코인`;
        return `<button type="button" class="shop-item style-item${on ? ` equipped` : has ? ` owned` : canBuy ? ` affordable` : ` locked`}" data-nav data-act="style-color" data-kind="${kind}" data-id="${item.id}" style="--sw:${item.swatch}"><span class="shop-swatch"></span><span class="shop-meta"><strong>${Z(nm)}</strong><small>${Z(ds)}</small></span><span class="shop-status">${!has ? Y.coin : ``}<span>${Z(status)}</span></span></button>`;
      }).join(``);
      const cards = list.map((item) => {
        const has = owned.includes(item.id);
        const on = equipped === item.id;
        const canBuy = !has && coins >= item.price;
        const nm = item.name[lang] || item.name.ko;
        const ds = item.desc[lang] || item.desc.ko;
        const statusText = on
          ? this.t(`shop.equipped`)
          : has
            ? this.t(`shop.equip`)
            : `${item.price} 코인`;
        return `<button type="button" class="shop-item${on ? ` equipped` : has ? ` owned` : canBuy ? ` affordable` : ` locked`}" data-nav data-act="shop-item" data-kind="${isKart ? `kart` : `acc`}" data-id="${item.id}" style="--sw:${item.swatch}">
          <span class="shop-swatch"></span>
          <span class="shop-meta"><strong>${Z(nm)}</strong><small>${Z(ds)}</small></span>
          <span class="shop-status">${!has ? Y.coin : ``}<span>${Z(statusText)}</span></span>
        </button>`;
      }).join(``);
      const styleCards = `<div class="style-section"><h3>헤어 컬러</h3><div class="shop-grid">${colorCards(`hair`, SHOP_HAIR_COLORS, this.save.data.ownedHairColors || [`default`], this.save.data.equippedHairColor || `default`)}</div></div><div class="style-section"><h3>의상 컬러</h3><div class="shop-grid">${colorCards(`outfit`, SHOP_OUTFIT_COLORS, this.save.data.ownedOutfitColors || [`default`], this.save.data.equippedOutfitColor || `default`)}</div></div>`;
      container.innerHTML = `
        <div class="shop-head">
          <h2 class="panel-title">${Z(this.t(`shop.title`))}</h2>
          <div class="coin-pill" data-coin-balance>${Y.coin}<span>${coins.toLocaleString()}</span><small>코인</small></div>
        </div>
        <div class="shop-chars" role="group" aria-label="미리보기 캐릭터">${charBtns}</div>
        <div class="shop-preview-card" data-shop-preview><strong>3D 미리보기</strong><span>아이템에 올리면 오른쪽 쇼룸에서 차량과 장신구가 바로 바뀝니다.</span></div>
        <div class="shop-tabs">
          <button type="button" class="shop-tab${isKart ? ` on` : ``}" data-act="shop-tab" data-tab="kart">${Z(this.t(`shop.karts`))} (${SHOP_KARTS.length})</button>
          <button type="button" class="shop-tab${!isKart && !isStyle ? ` on` : ``}" data-act="shop-tab" data-tab="acc">${Z(this.t(`shop.accessories`))} (${SHOP_ACCESSORIES.length})</button>
          <button type="button" class="shop-tab${isStyle ? ` on` : ``}" data-act="shop-tab" data-tab="style">스타일</button>
        </div>
        ${isStyle ? styleCards : `<div class="shop-grid">${cards}</div>`}
        <p class="shop-toast" role="status">${Z(this.shopToastMsg)}</p>
      `;
      const preview = (kind, id) => {
        const loadout = { kart: this.save.data.equippedKart, accessory: this.save.data.equippedAccessory, hairColor: this.save.data.equippedHairColor, outfitColor: this.save.data.equippedOutfitColor };
        loadout[kind === `kart` ? `kart` : `accessory`] = id;
        this.actions.loadoutPreview?.(loadout);
        const item = (kind === `kart` ? SHOP_KARTS : SHOP_ACCESSORIES).find((x) => x.id === id);
        const card = container.querySelector(`[data-shop-preview]`);
        if (card && item) card.innerHTML = `<strong>3D 미리보기 · ${Z(item.name[lang] || item.name.ko)}</strong><span>${Z(item.desc[lang] || item.desc.ko)}</span>`;
      };
      container.querySelectorAll(`[data-act="shop-item"]`).forEach((el) => {
        el.addEventListener(`mouseenter`, () => preview(el.dataset.kind, el.dataset.id));
        el.addEventListener(`focus`, () => preview(el.dataset.kind, el.dataset.id));
      });
      container.querySelectorAll(`[data-act="style-color"]`).forEach((el) => {
        const previewStyle = () => {
          const loadout = { kart: this.save.data.equippedKart, accessory: this.save.data.equippedAccessory, hairColor: el.dataset.kind === `hair` ? el.dataset.id : this.save.data.equippedHairColor, outfitColor: el.dataset.kind === `outfit` ? el.dataset.id : this.save.data.equippedOutfitColor };
          this.actions.loadoutPreview?.(loadout);
          const item = (el.dataset.kind === `hair` ? SHOP_HAIR_COLORS : SHOP_OUTFIT_COLORS).find((x) => x.id === el.dataset.id);
          const card = container.querySelector(`[data-shop-preview]`);
          if (card && item) card.innerHTML = `<strong>3D 미리보기 · ${Z(item.name[lang] || item.name.ko)}</strong><span>${Z(item.desc[lang] || item.desc.ko)}</span>`;
        };
        el.addEventListener(`mouseenter`, previewStyle); el.addEventListener(`focus`, previewStyle);
      });
    }
    prompts() {
      let e = this.input.method,
        t = e === `gamepad` ? J.A : q(`Enter`, !0),
        n = e === `gamepad` ? J.B : q(`Esc`, !0),
        r =
          e === `touch`
            ? ``
            : `<span>${t} ${Z(this.t(`prompt.select`))}</span><span>${n} ${Z(this.t(`prompt.back`))}</span>`;
      for (let e of this.root.querySelectorAll(`[data-prompts]`))
        e.innerHTML = r;
      let i = this.screens.get(`select`)?.querySelector(`[data-select-hint]`);
      i &&
        (i.innerHTML =
          e === `touch`
            ? ``
            : this.t(`select.hint`, {
                prev: e === `gamepad` ? `◀` : q(`←`),
                next: e === `gamepad` ? `▶` : q(`→`),
                ok: t,
              }));
    }
    buildCards() {
      let e = this.screens.get(`select`)?.querySelector(`[data-cards]`);
      e &&
        ((e.innerHTML = V.map((e) => {
          let t = this.portraits.get(e.id);
          return `<button class="card${e.id === this.selected ? ` on` : ``}" data-nav data-act="pick" data-id="${e.id}" style="--c:${e.ui}">
        <span class="card-art">${t ? `<img src="${t}" alt="">` : ``}</span>
        <span class="card-name">${Z(this.t(`char.${e.id}.name`))}</span>
      </button>`;
        }).join(``)),
        e
          .querySelectorAll(`.card`)
          .forEach((e) =>
            e.addEventListener(`focus`, () => this.pick(e.dataset.id)),
          ));
    }
    pick(e, t = !1) {
      if (e === this.selected && !t) return;
      (e !== this.selected && this.audio.play(`uiMove`), (this.selected = e));
      let n = H(e);
      this.screens
        .get(`select`)
        .querySelectorAll(`.card`)
        .forEach((t) => t.classList.toggle(`on`, t.dataset.id === e));
      let r = (e, t) =>
        `<div class="stat"><span>${Z(this.t(e))}</span><div class="pips">${[1, 2, 3, 4, 5].map((e) => `<i class="${e <= t ? `on` : ``}"></i>`).join(``)}</div></div>`;
      ((this.q(`select`, `[data-info]`).innerHTML = `
      <div class="info-head" style="--c:${n.ui}"><h3>${Z(this.t(`char.${e}.name`))}</h3><span class="tag">${Z(this.t(`char.${e}.species`))}</span></div>
      <div class="ability-card" style="--ability:${n.ability.color}"><span>능력</span><b>${Z(n.ability[this.i18n.locale === `en` ? `en` : `ko`])}</b><small>${Z(n.ability.desc?.[this.i18n.locale === `en` ? `en` : `ko`] || ``)} · Q 키 또는 능력 버튼</small></div>
      ${r(`stat.speed`, n.stats.speed)}${r(`stat.accel`, n.stats.accel)}${r(`stat.handling`, n.stats.handling)}${r(`stat.weight`, n.stats.weight)}
      <div class="loadout-chip">${Y.coin}<span>${(this.save.data.coins ?? 0).toLocaleString()} 코인</span> · <b>${Z(getKartItem(this.save.data.equippedKart).name[this.i18n.locale === `en` ? `en` : `ko`])}</b> / <b>${Z(getAccessoryItem(this.save.data.equippedAccessory).name[this.i18n.locale === `en` ? `en` : `ko`])}</b></div>
`),
        this.save.update({ character: e }),
        this.actions.selectChanged(e));
    }
    buildSettings() {
      let e = this.screens.get(`settings`)?.querySelector(`[data-settings]`);
      if (!e) return;
      let t = this.save.data,
        n = (e, n, r, i, a) =>
          `<label class="row"><span>${Z(this.t(n))}</span><input type="range" data-nav data-key="${e}" min="${r}" max="${i}" step="${a}" value="${t[e]}"><output>${pn(e, t[e])}</output></label>`,
        r = (e, n) =>
          `<label class="row"><span>${Z(this.t(n))}</span><button class="switch${t[e] ? ` on` : ``}" data-nav data-toggle="${e}" role="switch" aria-checked="${!!t[e]}"><i></i></button></label>`,
        i = (e, t, n, r) =>
          `<div class="row"><span>${Z(t)}</span><div class="seg">${n.map(([t, n]) => `<button class="opt${t === r ? ` on` : ``}" data-nav data-seg="${e}" data-v="${t}">${Z(n)}</button>`).join(``)}</div></div>`;
      ((e.innerHTML = `
      <h2 class="panel-title" data-i18n="settings.title">${Z(this.t(`settings.title`))}</h2>
      <div class="settings-grid">
        <div><h4>${Z(this.t(`settings.audio`))}</h4>
          ${n(`musicVolume`, `settings.music`, 0, 1, 0.05)}
          ${n(`sfxVolume`, `settings.sfx`, 0, 1, 0.05)}
          ${r(`muted`, `settings.mute`)}
          <h4>${Z(this.t(`settings.controls`))}</h4>
          ${n(`sensitivity`, `settings.sensitivity`, 0.5, 2, 0.1)}
          ${r(`autoGas`, `settings.autoGas`)}
        </div>
        <div><h4>${Z(this.t(`settings.display`))}</h4>
          ${i(
            `quality`,
            this.t(`settings.quality`),
            [`low`, `medium`, `high`].map((e) => [
              e,
              this.t(`settings.quality.${e}`),
            ]),
            t.quality,
          )}
          ${r(`reducedMotion`, `settings.shake`)}
          <h4>${Z(this.t(`settings.language`))}</h4>
          ${i(
            `locale`,
            this.t(`settings.language`),
            [
              [`ko`, `한국어`],
              [`en`, `English`],
            ],
            this.i18n.locale,
          )}
          <div class="row"><span>${Z(this.t(`settings.tutorial`))}</span><button class="btn btn-small${t.tutorialDone ? `` : ` done`}" data-nav data-tutorial-reset>↺</button></div>
        </div>
      </div>
      <div class="modal-actions"><button class="btn btn-primary" data-nav data-act="back"><span>${Z(this.t(`menu.back`))}</span></button></div>`),
        e.querySelectorAll(`input[type=range]`).forEach((e) =>
          e.addEventListener(`input`, () => {
            let t = e.dataset.key,
              n = Number(e.value);
            ((e.nextElementSibling.textContent = pn(t, n)),
              this.actions.settings({ [t]: n }),
              t === `sfxVolume` && this.audio.play(`uiMove`));
          }),
        ),
        e.querySelectorAll(`[data-toggle]`).forEach((e) =>
          e.addEventListener(`click`, () => {
            let t = e.dataset.toggle,
              n = !this.save.data[t];
            (this.actions.settings({ [t]: n }),
              e.classList.toggle(`on`, n),
              e.setAttribute(`aria-checked`, String(n)),
              this.audio.play(`uiMove`));
          }),
        ),
        e.querySelectorAll(`[data-seg]`).forEach((e) =>
          e.addEventListener(`click`, () => {
            let t = e.dataset.seg,
              n = e.dataset.v;
            (this.audio.play(`uiMove`),
              t === `locale`
                ? this.actions.settings({ locale: n })
                : this.actions.settings({ quality: n }),
              e.parentElement
                .querySelectorAll(`.opt`)
                .forEach((t) => t.classList.toggle(`on`, t === e)),
              t === `locale` &&
                requestAnimationFrame(() =>
                  this.current()
                    .querySelector(`[data-seg="locale"][data-v="${n}"]`)
                    ?.focus(),
                ));
          }),
        ),
        e
          .querySelector(`[data-tutorial-reset]`)
          ?.addEventListener(`click`, (e) => {
            (this.actions.settings({ tutorialDone: !1 }),
              e.currentTarget.classList.add(`done`),
              this.audio.play(`uiSelect`));
          }));
    }
    refreshSettings() {
      let e = document.activeElement,
        t = e?.dataset.key
          ? `[data-key="${e.dataset.key}"]`
          : e?.dataset.toggle
            ? `[data-toggle="${e.dataset.toggle}"]`
            : ``;
      (this.buildSettings(),
        t &&
          this.screen === `settings` &&
          this.current().querySelector(t)?.focus());
    }
    renderBoard() {
      let e = this.save.data.leaderboard,
        t = this.q(`leaderboard`, `[data-board]`);
      if (this.onlineBoard?.length) {
        t.innerHTML = `<table class="table"><thead><tr><th>${Z(this.t(`board.rank`))}</th><th>${Z(this.t(`board.name`))}</th><th>${Z(this.t(`board.place`))}</th><th>${Z(this.t(`board.time`))}</th></tr></thead><tbody>${this.onlineBoard.map((e, t) => `<tr class="${t < 3 ? `top top${t + 1}` : ``}"><td class="rank">${t + 1}</td><td class="who">${this.avatar(`hamster`)}<span>${Z(e.displayName)}</span></td><td>—</td><td class="mono">${G(e.score / 1e3)}</td></tr>`).join(``)}</tbody></table>`;
        return;
      }
      if (!e.length) {
        t.innerHTML = `<p class="empty">${Z(this.t(`board.empty`))}</p>`;
        return;
      }
      t.innerHTML = `<table class="table"><thead><tr><th>${Z(this.t(`board.rank`))}</th><th>${Z(this.t(`board.name`))}</th><th>${Z(this.t(`board.place`))}</th><th>${Z(this.t(`board.time`))}</th></tr></thead><tbody>${e.map((e, t) => `<tr class="${t < 3 ? `top top${t + 1}` : ``}"><td class="rank">${t + 1}</td><td class="who">${this.avatar(e.character)}<span>${Z(e.name)}</span></td><td>${Z(this.placeText(e.place))}</td><td class="mono">${G(e.time)}</td></tr>`).join(``)}</tbody></table>`;
    }
    avatar(e) {
      let t = this.portraits.get(e);
      return `<span class="avatar" style="--c:${H(e).ui}">${t ? `<img src="${t}" alt="">` : ``}</span>`;
    }
    placeText(e) {
      return this.t(`hud.place.${e}`);
    }
    showResults(e) {
      const reward = calcRaceCoins(e.place, e.trackCoins || 0);
      const newBalance = (this.save.data.coins ?? STARTING_COINS) + reward.totalCoins;
      this.save.update({ coins: newBalance });
      this.lastReward = { ...reward, balance: newBalance };
      this.refreshCoinBadges();
      ((this.result = e),
        (this.resultSaved = !1),
        this.renderResults(e),
        this.show(`results`),
        requestAnimationFrame(() =>
          this.current().querySelector(`[data-act="again"]`)?.focus(),
        ));
    }
    setOnlineBoard(e) {
      ((this.onlineBoard = e),
        this.screen === `leaderboard` && this.renderBoard());
    }
    onlineNotice(e) {
      this.onlineMessage = e;
      let t = this.screens.get(`results`)?.querySelector(`[data-online]`);
      t && (t.textContent = e);
    }
    teamResultHtml(e) {
      const tr = e.teamResult;
      if (!tr?.mine) return ``;
      const colors = [`#ff5d9e`, `#3aa6f0`, `#f4b73d`];
      const mine = tr.mine;
      const headline = mine.place === 1 ? `🏆 우리 팀 우승!` : `우리 팀 ${mine.place}위`;
      const rows = tr.teams.map((team) => `<li class="${team.me ? `me` : ``}" style="--team:${colors[team.team % colors.length]}"><b>${team.place}</b><span class="tn">${team.team + 1}팀</span><span class="tm">${team.characters.map((id) => this.avatar(id)).join(``)}</span><span class="mono">${team.places.join(` + `)} = ${team.score}점</span></li>`).join(``);
      return `<div class="team-result ${mine.place === 1 ? `win` : ``}"><strong>${Z(headline)}</strong><span>두 사람의 순위를 더한 점수가 낮을수록 좋아요${mine.estimated ? ` · 아직 달리는 팀원은 예상 순위` : ``}</span><ol class="team-board">${rows}</ol></div>`;
    }
    renderResults(e) {
      let t =
          e.place === 1
            ? this.t(`results.win`)
            : e.place <= 3
              ? this.t(`results.podium`)
              : this.t(`results.place`, { place: this.placeText(e.place) }),
        n = this.q(`results`, `[data-results]`),
        r = e.rows
          .map(
            (e, t) =>
              `<li class="${e.me ? `me` : ``}" style="--i:${t};--c:${H(e.character).ui}"><b class="pos p${e.place}">${e.place}</b>${this.avatar(e.character)}<span class="nm">${Z(this.t(`char.${e.character}.name`))}${e.me ? ` <em>${Z(this.save.data.playerName)}</em>` : ``}</span><span class="mono">${e.estimated ? `<small>${Z(this.t(`results.estimated`))}</small> ` : ``}${G(e.time)}</span></li>`,
          )
          .join(``),
        teamHtml = this.teamResultHtml(e);
      ((n.innerHTML = `
      <div class="panel res-main place-${Math.min(4, e.place)}">
        <div class="res-badge"><b>${e.place}</b><span>${Z(this.i18n.locale === `en` ? un(e.place) : ``)}</span></div>
        <h2 class="res-head">${Z(t)}</h2>
        ${teamHtml}
        <div class="podium">${[2, 1, 3].map((k) => { const w = e.rows.find((x) => x.place === k); return w ? `<div class="pd pd${k}${w.me ? ` me` : ``}">${k === 1 ? `<i>👑</i>` : ``}${this.avatar(w.character)}<small>${Z(w.me ? this.save.data.playerName : this.t(`char.${w.character}.name`))}</small><div class="pd-block">${k}</div></div>` : ``; }).join(``)}</div>
        <div class="res-stats"><div><span>${Z(this.t(`results.time`))}</span><b class="mono">${G(e.time)}</b></div><div><span>${Z(this.t(`results.bestLap`))}</span><b class="mono">${e.bestLap ? G(e.bestLap) : `—`}</b></div></div>
        ${this.lastReward ? `<div class="res-coins"><div class="res-coins-top">${Y.coin}<strong>+${this.lastReward.totalCoins} ${Z(this.t(`results.coinsEarned`))}</strong></div><div class="res-coins-break"><span>${Z(this.t(`results.placeCoins`))} +${this.lastReward.placeCoins}</span><span>${Z(this.t(`results.trackCoins`))} +${this.lastReward.bonusCoins}</span><span>${Z(this.t(`results.totalCoins`))} ${this.lastReward.balance.toLocaleString()}</span></div></div>` : ``}
        <div class="res-save" data-save>
          <label><span>${Z(this.t(`results.name`))}</span><input type="text" maxlength="16" data-nav data-name value="${Z(this.save.data.playerName)}"></label>
          <button class="btn btn-small" data-nav data-act="save-name">${Z(this.t(`results.save`))}</button>
        </div>
        <p class="res-rank" data-rank></p>
        <p class="res-online" data-online>${Z(this.onlineMessage)}</p>
        <div class="res-actions">
          <button class="btn btn-primary" data-nav data-act="again"><span>${Z(this.t(`menu.again`))}</span></button>
          <button class="btn btn-gold" data-nav data-act="shop">${Y.shop}<span>${Z(this.t(`menu.shop`))}</span></button>
          <button class="btn" data-nav data-act="change"><span>${Z(this.t(`menu.change`))}</span></button>
          <button class="btn" data-nav data-act="title"><span>${Z(this.t(`menu.title`))}</span></button>
        </div>
      </div>
      <div class="panel res-table"><h3 class="panel-title">${Z(this.t(`results.title`))}</h3><ol>${r}</ol></div>`),
        n.querySelector(`[data-name]`).addEventListener(`keydown`, (e) => {
          (e.key === `Enter` && (e.preventDefault(), this.saveResult()),
            e.stopPropagation());
        }),
        this.resultSaved && this.markSaved());
    }
    saveResult() {
      if (!this.result || this.resultSaved) return;
      let e = (
          this.current().querySelector(`[data-name]`)?.value.trim() || `PLAYER`
        ).slice(0, 16),
        t = this.result,
        { board: n, rank: r } = Yt(this.save.data.leaderboard, {
          name: e,
          character: t.character,
          time: t.time,
          place: t.place,
          bestLap: t.bestLap,
          at: Date.now(),
        });
      (this.save.update({ leaderboard: n, playerName: e }),
        (this.resultSaved = !0),
        (this.savedRank = r),
        this.audio.play(r >= 0 ? `lap` : `uiSelect`),
        this.markSaved(),
        this.current().querySelector(`[data-act="again"]`)?.focus());
    }
    savedRank = -1;
    markSaved() {
      let e = this.current().querySelector(`[data-save]`);
      e &&
        (e.innerHTML = `<span class="saved">✓ ${Z(this.t(`results.saved`))}</span>`);
      let t = this.current().querySelector(`[data-rank]`);
      t &&
        (t.textContent =
          this.savedRank >= 0
            ? this.t(`results.rank`, { rank: this.savedRank + 1 })
            : this.t(`results.norank`));
    }
    updateHud(e, t) {
      this.lastHud = e;
      let n = this.screens.get(`hud`);
      if (e.place !== this.lastPlace) {
        let t = this.q(`hud`, `[data-place-num]`),
          n = this.q(`hud`, `[data-place-suf]`);
        ((t.textContent = String(e.place)),
          (n.textContent = this.i18n.locale === `en` ? un(e.place) : `위`));
        let r = this.q(`hud`, `[data-place]`);
        ((r.dataset.p = String(Math.min(4, e.place))),
          r.classList.toggle(`zh`, this.i18n.locale !== `en`),
          this.lastPlace && Q(r, `pop`),
          (this.lastPlace = e.place));
      }
      ((this.q(`hud`, `[data-lap]`).textContent = `${e.lap}/${e.laps}`),
        (this.q(`hud`, `[data-time]`).textContent = G(e.time)),
        (this.q(`hud`, `[data-hud-coins]`).textContent = String((e.trackCoins || 0) * 5)),
        (this.q(`hud`, `[data-speed]`).textContent = String(
          Math.round(e.speed * 3.6),
        )));
      let r = this.q(`hud`, `[data-itemslot]`),
        i = this.q(`hud`, `[data-item-icon]`),
        a = this.q(`hud`, `[data-item-name]`),
        o = this.q(`hud`, `[data-item-key]`);
      (e.rolling
        ? ((this.rouletteTimer -= t),
          this.rouletteTimer <= 0 &&
            ((this.rouletteTimer = 0.07),
            (this.rouletteIndex = (this.rouletteIndex + 1) % $t.length),
            (i.innerHTML = dn[$t[this.rouletteIndex]]),
            this.audio.play(`tick`)),
          (r.className = `itemslot rolling`),
          (a.textContent = ``),
          (o.innerHTML = ``))
        : e.item
          ? ((r.dataset.item !== e.item || !r.classList.contains(`ready`)) &&
              ((i.innerHTML = dn[e.item]),
              (r.className = `itemslot ready`),
              Q(r, `pop`),
              (a.textContent = this.t(`item.${e.item}`))),
            (o.innerHTML =
              this.input.method === `touch`
                ? ``
                : this.t(`hud.useItem`, {
                    key: this.input.method === `gamepad` ? J.X : q(`E`, !0),
                  })))
          : (r.dataset.item ||
              r.classList.contains(`ready`) ||
              r.classList.contains(`rolling`)) &&
            ((i.innerHTML = ``),
            (r.className = `itemslot`),
            (a.textContent = ``),
            (o.innerHTML = ``)),
        (r.dataset.item = e.rolling ? `` : (e.item ?? ``)),
        r.classList.toggle(`shielded`, e.shield > 0));
      const abilitySlot = this.q(`hud`, `[data-abilityslot]`);
      if (abilitySlot) {
        const abilityName = this.q(`hud`, `[data-ability-name]`);
        const abilityKey = this.q(`hud`, `[data-ability-key]`);
        abilityName.textContent = e.ability?.[this.i18n.locale === `en` ? `en` : `ko`] || ``;
        abilityKey.textContent = e.abilityReady ? (this.input.method === `touch` ? `사용 가능` : `Q 능력`) : `${e.abilityCooldown.toFixed(1)}초`;
        abilitySlot.style.setProperty(`--ability`, e.ability?.color || `#ffd45c`);
        abilitySlot.classList.toggle(`ready`, !!e.abilityReady);
        abilitySlot.style.setProperty(`--charge`, String(e.abilityReady ? 1 : Math.max(0, 1 - e.abilityCooldown / (e.ability?.cooldown || 10))));
      }
      let s = this.q(`hud`, `[data-drift]`);
      (s.classList.toggle(`on`, e.drifting),
        (s.dataset.tier = String(e.driftTier)),
        s
          .querySelectorAll(`i`)
          .forEach((t, n) =>
            t.style.setProperty(
              `--f`,
              String(Math.max(0, Math.min(1, e.driftCharge - n))),
            ),
          ));
      let c = this.q(`hud`, `[data-speedlines]`);
      c.style.opacity = e.boost
        ? `0.85`
        : e.speed > 26
          ? String(Math.min(0.35, (e.speed - 26) / 20))
          : `0`;
      let l = this.q(`hud`, `[data-warn]`),
        u = e.wrongWay
          ? this.t(`hud.wrongWay`)
          : e.beeWarning
            ? this.t(`hud.beeWarning`)
            : ``;
      (l.textContent !== u && (l.textContent = u),
        l.classList.toggle(`on`, !!u),
        l.classList.toggle(`bee`, !e.wrongWay && e.beeWarning));
      let d = this.q(`hud`, `[data-tutorial]`),
        f =
          this.tutorialShown &&
          (e.phase === `intro` || e.phase === `countdown`);
      d.classList.toggle(`on`, f);
      let p = this.q(`hud`, `[data-skip]`),
        m = e.phase === `intro`;
      (p.classList.toggle(`on`, m),
        m &&
          !p.innerHTML &&
          (p.innerHTML = `<button class="btn btn-small" data-act="skip">${this.t(`hint.skip`, { ok: this.input.method === `gamepad` ? J.A : this.input.method === `touch` ? `▶` : q(`Enter`, !0) })}</button>`),
        !m && p.innerHTML && (p.innerHTML = ``),
        this.toastTimer > 0 &&
          ((this.toastTimer -= t),
          this.toastTimer <= 0 &&
            this.q(`hud`, `[data-toast]`).classList.remove(`on`)),
        this.drawMap(e),
        n.classList.toggle(`done`, e.finished));
    }
    drawMap(e) {
      if (!this.outline) return;
      let t = this.mapCanvas,
        n = t.width,
        r = this.mapBounds,
        i = (n - 32) / Math.max(r.maxX - r.minX, r.maxZ - r.minZ),
        a = 16 + (n - 32 - (r.maxX - r.minX) * i) / 2,
        o = 16 + (n - 32 - (r.maxZ - r.minZ) * i) / 2,
        s = (e) => n - (a + (e - r.minX) * i),
        c = (e) => o + (e - r.minZ) * i;
      if (!this.mapBase) {
        let e = document.createElement(`canvas`);
        e.width = e.height = n;
        let t = e.getContext(`2d`),
          r = (e, n) => {
            (t.beginPath(),
              e.forEach(([e, n], r) =>
                r ? t.lineTo(s(e), c(n)) : t.moveTo(s(e), c(n)),
              ),
              n && t.closePath());
          };
        t.lineJoin = t.lineCap = `round`;
        for (let [e, n, i, a, o] of [
          [this.outline.short, !1, 11, 6, `#ffd1ec`],
          [this.outline.main, !0, 15, 9, `#fff6ec`],
        ])
          (r(e, n),
            (t.strokeStyle = `#2b1633`),
            (t.lineWidth = i),
            t.stroke(),
            (t.strokeStyle = o),
            (t.lineWidth = a),
            t.stroke());
        let [i, a] = this.outline.main[0];
        ((t.fillStyle = `#2b1633`),
          t.fillRect(s(i) - 7, c(a) - 2.5, 14, 5),
          (t.fillStyle = `#fff`),
          t.fillRect(s(i) - 6, c(a) - 1.5, 5, 3),
          t.fillRect(s(i) + 1, c(a) - 1.5, 5, 3),
          (this.mapBase = e));
      }
      let l = t.getContext(`2d`);
      (l.clearRect(0, 0, n, n), l.drawImage(this.mapBase, 0, 0));
      let u = [...e.map].sort(
        (e, t) => Number(e.me) - Number(t.me) || t.place - e.place,
      );
      for (let e of u) {
        let t = e.me ? 8 : 6;
        (l.beginPath(),
          l.arc(s(e.x), c(e.z), t, 0, Math.PI * 2),
          (l.fillStyle = e.color),
          l.fill(),
          (l.lineWidth = e.me ? 3.5 : 2.5),
          (l.strokeStyle = e.me ? `#ffffff` : `#2b1633`),
          l.stroke());
      }
    }
    countdown(e) {
      let t = this.q(`hud`, `[data-count]`);
      ((t.textContent = e > 0 ? String(e) : ``),
        (t.dataset.n = String(e)),
        e > 0 && Q(t, `go`));
    }
    banner(e, t = {}) {
      let n = this.q(`hud`, `[data-banner]`);
      ((n.textContent =
        e === `go`
          ? this.t(`hud.go`)
          : e === `lap`
            ? this.t(`hud.lapBanner`, t)
            : e === `final`
              ? this.t(`hud.finalLap`)
              : e === `finish`
                ? this.t(`hud.finish`)
                : this.t(`hud.wrongWay`)),
        (n.className = `banner k-${e}`),
        Q(n, `show`));
    }
    toast(e, t = {}) {
      let n = {};
      for (let [e, r] of Object.entries(t))
        n[e] = typeof r == `string` && r.startsWith(`char.`) ? this.t(r) : r;
      let r = this.q(`hud`, `[data-toast]`);
      ((r.textContent = this.t(e, n)), Q(r, `on`), (this.toastTimer = 1.6));
    }
    hurt(e) {
      let t = this.q(`hud`, `[data-vignette]`);
      ((t.dataset.kind = e),
        Q(t, `on`),
        e === `blocked` && this.toast(`toast.blocked`));
    }
    placeChange(e) {
      e && this.toast(`toast.overtake`);
    }
    itemReady(e) {}
    hint(e) {
      this.hintKey = e;
      let t = this.q(`hud`, `[data-hint]`);
      if (e === `none`) {
        t.classList.remove(`on`);
        return;
      }
      let n = this.input.method,
        r = {
          up: n === `keyboard` ? `${q(`W`)}/${q(`↑`)}` : ``,
          left: q(`A`),
          right: q(`D`),
          shift: q(`Shift`, !0),
          space: q(`E`, !0),
          rt: J.RT,
          lt: J.LT,
          rb: J.RB,
          x: J.X,
          stick: J.LS,
        },
        i =
          e === `drive` || e === `drift` || e === `item`
            ? `hint.${e}.${n}`
            : `hint.${e}`;
      ((t.innerHTML = this.t(i, r)), Q(t, `on`));
    }
    showTutorial(e) {
      if (((this.tutorialShown = e), !e)) return;
      let t = this.input.method,
        n =
          t === `gamepad`
            ? [
                [`tutorial.steer`, J.LS],
                [`tutorial.gas`, J.RT],
                [`tutorial.brake`, J.LT],
                [`tutorial.drift`, J.RB],
                [`tutorial.item`, J.X],
                [`tutorial.pause`, J.START],
              ]
            : t === `touch`
              ? [
                  [`tutorial.steer`, `<kbd class="cap wide">◀ ▶</kbd>`],
                  [
                    `tutorial.drift`,
                    `<kbd class="cap wide">${this.t(`touch.drift`)}</kbd>`,
                  ],
                  [
                    `tutorial.item`,
                    `<kbd class="cap wide">${this.t(`touch.item`)}</kbd>`,
                  ],
                  [
                    `tutorial.brake`,
                    `<kbd class="cap wide">${this.t(`touch.brake`)}</kbd>`,
                  ],
                ]
              : [
                  [`tutorial.steer`, `${q(`A`)}${q(`D`)} / ${q(`←`)}${q(`→`)}`],
                  [`tutorial.gas`, `${q(`W`)} / ${q(`↑`)}`],
                  [`tutorial.brake`, `${q(`S`)} / ${q(`↓`)}`],
                  [`tutorial.drift`, q(`Shift`, !0)],
                  [`tutorial.item`, q(`E`, !0)],
                  [`tutorial.pause`, q(`Esc`, !0)],
                ];
      this.q(`hud`, `[data-tutorial]`).innerHTML =
        `<h3 class="panel-title">${Z(this.t(`tutorial.title`))}</h3><ul>${n.map(([e, t]) => `<li><span>${Z(this.t(e))}</span><span class="keys">${t}</span></li>`).join(``)}</ul><p class="tip">${Z(this.t(`tutorial.tip1`))}</p><p class="tip">${Z(this.t(`tutorial.tip2`))}</p><p class="tip">${Z(this.t(`hint.startBoost`))}</p>`;
    }
    resetHud() {
      let e = this.screens.get(`hud`);
      for (let t of [
        `[data-count]`,
        `[data-banner]`,
        `[data-toast]`,
        `[data-hint]`,
      ]) {
        let n = e.querySelector(t);
        (n.classList.remove(`on`, `show`, `go`),
          t === `[data-count]` && (n.textContent = ``));
      }
      ((this.hintKey = `none`), (this.lastPlace = 0));
      let t = this.q(`hud`, `[data-itemslot]`);
      ((t.className = `itemslot`),
        (t.dataset.item = ``),
        (this.q(`hud`, `[data-item-icon]`).innerHTML = ``),
        (this.q(`hud`, `[data-item-name]`).textContent = ``),
        e.classList.remove(`done`));
    }
    frame(e) {
      if (
        ((this.navCooldown -= e),
        this.screen === `hud` || this.screen === `boot`)
      )
        return;
      let t = this.input.move;
      if (
        (Math.abs(t.x) < 0.5 &&
          Math.abs(t.y) < 0.5 &&
          (this.navCooldown = Math.min(this.navCooldown, 0)),
        this.navCooldown <= 0 && this.input.method === `gamepad`)
      ) {
        if (t.y > 0.6) this.nav(`up`);
        else if (t.y < -0.6) this.nav(`down`);
        else if (t.x > 0.6) this.nav(`right`);
        else if (t.x < -0.6) this.nav(`left`);
        else return this.padButtons();
        this.navCooldown = 0.2;
      }
      this.padButtons();
    }
    padButtons() {
      if (this.input.method === `gamepad`) {
        if (this.input.consume(`confirm`)) {
          let e = document.activeElement;
          e && this.current().contains(e) && e.click();
        }
        (this.input.consume(`back`) && this.back(),
          this.screen === `pause` &&
            this.input.consume(`pause`) &&
            this.actions.resume());
      }
    }
    onKey(e) {
      if (this.screen === `hud` || this.screen === `boot`) return;
      let t = e.target,
        n = t instanceof HTMLInputElement && t.type === `text`;
      if (e.key === `Escape` || (e.key === `Backspace` && !n)) {
        if (this.screen === `pause`) return;
        (e.preventDefault(), this.back());
        return;
      }
      if (n) return;
      let r = {
        ArrowUp: `up`,
        ArrowDown: `down`,
        ArrowLeft: `left`,
        ArrowRight: `right`,
        KeyW: `up`,
        KeyS: `down`,
        KeyA: `left`,
        KeyD: `right`,
      }[e.code];
      (r && (e.preventDefault(), this.nav(r)),
        (e.code === `Space` || e.code === `Enter`) &&
          t?.matches?.(`[data-nav]`) &&
          (e.preventDefault(), t.click()));
    }
    nav(e) {
      let t = [...this.current().querySelectorAll(`[data-nav]`)].filter(
        (e) => e.offsetParent !== null,
      );
      if (!t.length) return;
      let n = document.activeElement;
      if (t.indexOf(n) < 0) {
        t[0].focus();
        return;
      }
      if (
        (e === `left` || e === `right`) &&
        n instanceof HTMLInputElement &&
        n.type === `range`
      ) {
        let t = Number(n.step) || 0.1;
        ((n.value = String(Number(n.value) + (e === `right` ? t : -t))),
          n.dispatchEvent(new Event(`input`)));
        return;
      }
      let r = n.getBoundingClientRect(),
        i = r.left + r.width / 2,
        a = r.top + r.height / 2,
        o = null,
        s = 1 / 0;
      for (let r of t) {
        if (r === n) continue;
        let t = r.getBoundingClientRect(),
          c = t.left + t.width / 2,
          l = t.top + t.height / 2,
          u = c - i,
          d = l - a,
          f = e === `up` ? -d : e === `down` ? d : e === `left` ? -u : u,
          p = Math.abs(e === `up` || e === `down` ? u : d);
        if (f <= 4) continue;
        let m = f + p * 2.2;
        m < s && ((s = m), (o = r));
      }
      o && (o.focus({ preventScroll: !0 }), this.audio.play(`uiMove`));
    }
    get hud() {
      return this.lastHud;
    }
  };
function pn(e, t) {
  return e === `sensitivity` ? `${t.toFixed(1)}×` : `${Math.round(t * 100)}%`;
}
function Q(e, t) {
  (e.classList.remove(t), e.offsetWidth, e.classList.add(t));
}
var mn = `/manus-storage/public/game/sha256/a4ec41d227d26a05a11a8f7a9c3bb7176847d881bfaf537a19fca5ca404ad28e.glb`;
function hn({
  identity: e,
  boardId: t,
  rulesVersion: n,
  auth: r,
  storage: i,
  fetch: a = globalThis.fetch,
  location: o = globalThis.location,
}) {
  if (
    ![`guest`, `account`].includes(e) ||
    typeof t != `string` ||
    !/^[a-zA-Z0-9_-]{1,64}$/.test(t) ||
    typeof n != `string` ||
    !/^[a-zA-Z0-9_-]{1,32}$/.test(n)
  )
    throw Error(`leaderboard_configuration_invalid`);
  if (e === `account` && !r) throw Error(`canonical_manus_auth_required`);
  let s = o.pathname.indexOf(`/__manus__/game-preview/`),
    c = s < 0 ? `` : o.pathname.slice(0, s),
    l = c + `/api/leaderboards/v1`,
    u = `manus-leaderboard:${c}:guest`,
    d = new WeakMap(),
    f = null,
    p = !1,
    m = null;
  try {
    e === `guest` &&
      ((i ??= globalThis.localStorage), (f = i?.getItem(u) || null));
  } catch {}
  function h(e) {
    f = e;
    try {
      e ? i?.setItem(u, e) : i?.removeItem(u);
    } catch {}
  }
  function g(e) {
    throw Error(e);
  }
  async function _(e) {
    try {
      return { ok: !0, value: await e() };
    } catch (e) {
      let t = e instanceof Error ? e.message : `leaderboard_unavailable`;
      return (
        t === `client_upgrade_required` && (p = !0),
        { ok: !1, error: t }
      );
    }
  }
  async function v(e, t = `GET`, n) {
    let r = await a(l + e, {
        method: t,
        credentials: `same-origin`,
        cache: `no-store`,
        redirect: `error`,
        signal: AbortSignal.timeout(1e4),
        headers: {
          ...(n ? { "Content-Type": `application/json` } : {}),
          ...(f ? { Authorization: `Bearer ${f}`, "X-Guest-Token": f } : {}),
        },
        ...(n ? { body: JSON.stringify(n) } : {}),
      }),
      i = await r.json();
    return (
      r.ok ||
        (r.status === 401 && h(null), g(i.error || `leaderboard_unavailable`)),
      i
    );
  }
  function y() {
    (p && g(`client_upgrade_required`),
      e === `guest` && !f && g(`guest_session_required`));
  }
  async function ee(n = 20) {
    return _(() =>
      e === `account`
        ? r.query(`leaderboard.list`, { boardId: t, limit: n })
        : v(`/boards/${encodeURIComponent(t)}?limit=${n}`),
    );
  }
  async function b(t, n) {
    return {
      receipt:
        e === `account`
          ? await r.mutate(`leaderboard.submitRun`, {
              runId: t.runId,
              ...n.payload,
            })
          : await v(`/runs/${t.runId}`, `PUT`, n.payload),
      leaderboard: await ee(),
    };
  }
  return Object.freeze({
    list: ee,
    ensureGuest(t) {
      return (
        (m ||= _(async () => {
          (e !== `guest` && g(`account_mode_has_no_guest`),
            f || h((await v(`/guests`, `POST`, { displayName: t })).token));
        }).finally(() => {
          m = null;
        })),
        m
      );
    },
    beginRun(i) {
      return _(async () => {
        y();
        let a = {
            protocolVersion: 1,
            rulesVersion: n,
            ...(i ? { releaseSha: i } : {}),
          },
          o =
            e === `account`
              ? await r.mutate(`leaderboard.beginRun`, { boardId: t, ...a })
              : await v(`/boards/${encodeURIComponent(t)}/runs`, `POST`, a),
          s = Object.freeze({ runId: o.runId });
        return (d.set(s, { payload: null }), s);
      });
    },
    submitRun(e, t, n) {
      return _(async () => {
        y();
        let r = d.get(e);
        return (
          r || g(`run_not_owned`),
          (!Number.isSafeInteger(t) ||
            Math.abs(t) > 1e9 ||
            !Number.isSafeInteger(n) ||
            n < 0 ||
            n > 18e5) &&
            g(`invalid_score`),
          r.payload &&
            (r.payload.score !== t || r.payload.durationMs !== n) &&
            g(`submission_conflict`),
          (r.payload = Object.freeze({ score: t, durationMs: n })),
          b(e, r)
        );
      });
    },
    retryRun(e) {
      return _(async () => {
        y();
        let t = d.get(e);
        return (t?.payload || g(`submission_not_started`), b(e, t));
      });
    },
  });
}
var gn = class {
    socket;
    listeners = {};
    lastPoseAt = 0;
    serverOffset = 0;
    roomCode = ``;
    playerId = ``;
    resumeToken = ``;
    on(e, t) {
      let n = (this.listeners[e] ??= new Set());
      return (n.add(t), () => n.delete(t));
    }
    emit(e, ...t) {
      for (let n of this.listeners[e] ?? []) n(...t);
    }
    connect() {
      if (this.socket?.readyState === WebSocket.OPEN) return Promise.resolve();
      let e = location.protocol === `https:` ? `wss:` : `ws:`,
        t = new WebSocket(`${e}//${location.host}/ws`);
      return (
        (this.socket = t),
        new Promise((e, n) => {
          (t.addEventListener(`open`, () => e()),
            t.addEventListener(`error`, () => {
              (this.emit(`error`, `게임 서버에 연결하지 못했어요`),
                n(Error(`게임 서버에 연결하지 못했어요`)));
            }),
            t.addEventListener(`close`, () => { if (this.socket === t) this.emit(`close`); }),
            t.addEventListener(`message`, (e) => this.receive(String(e.data))));
        })
      );
    }
    receive(e) {
      let t;
      try {
        t = JSON.parse(e);
      } catch {
        return;
      }
      switch (t.type) {
        case `welcome`:
          ((this.playerId = t.playerId),
            (this.roomCode = t.roomCode),
            (this.resumeToken = t.resumeToken),
            this.emit(`welcome`, t));
          break;
        case `room.snapshot`:
          if (t.serverTime) this.serverOffset = t.serverTime - Date.now();
          this.emit(`room`, t.room);
          break;
        case `race.countdown`:
          this.emit(`countdown`, t.startsAt, t.durationMs, t.mapId);
          break;
        case `race.start`:
          this.emit(`start`, t.startedAt, t.endsAt);
          break;
        case `player.pose`:
          this.emit(`pose`, t.playerId, t.pose);
          break;
        case `item.use`:
          this.emit(`item`, t.playerId, t.kind, t.targets);
          break;
        case `race.finished`:
          this.emit(`finished`, t.playerId, t.finishPlace);
          break;
        case `race.results`:
          this.emit(`results`, t.players);
          break;
        case `error`:
          this.emit(`error`, t.message || t.code || `온라인 연결 오류가 발생했어요`);
      }
    }
    send(e) {
      this.socket?.readyState === WebSocket.OPEN &&
        this.socket.send(JSON.stringify(e));
    }
    async create(e, t, kart = `default`, accessory = `none`) {
      (await this.connect(),
        this.send({ type: `room.create`, name: e, character: t, kart, accessory }));
    }
    async join(e, t, n, kart = `default`, accessory = `none`) {
      (await this.connect(),
        this.send({
          type: `room.join`,
          roomCode: e.trim().toUpperCase(),
          name: t,
          character: n,
          kart,
          accessory,
          resumeToken: this.resumeToken || void 0,
        }));
    }
    start() {
      this.send({ type: `room.start` });
    }
    sendPose(e) {
      let t = performance.now();
      t - this.lastPoseAt < 50 ||
        ((this.lastPoseAt = t),
        this.send({ type: `player.pose`, ...e, seq: Math.floor(t) }));
    }
    sendAi(bots) {
      let t = performance.now();
      t - (this.lastAiAt || 0) < 50 ||
        !bots.length ||
        ((this.lastAiAt = t), this.send({ type: `ai.state`, bots }));
    }
    sendItem(kind, targets) {
      this.send({ type: `item.use`, kind, targets });
    }
    sendProgress(e) {
      let t = performance.now();
      // 결승선 통과(progress >= 1)는 250ms 스로틀을 우회해 즉시 한 번 보낸다(서버 순위 판정 지연 방지).
      const final = e >= 1 && !this.finalSent;
      if (e < 0.5) this.finalSent = false;
      if (!final && t - (this.lastProgressAt || 0) < 250) return;
      this.lastProgressAt = t;
      if (final) this.finalSent = true;
      this.send({ type: `player.progress`, progress: e });
    }
    close() {
      (this.socket?.close(), (this.socket = void 0));
      this.roomCode = ``; this.playerId = ``; this.resumeToken = ``;
    }
  },
  _n = `modulepreload`,
  vn = function (e, t) {
    return new URL(e, t).href;
  },
  yn = {},
  $ = function (e, t, n) {
    let r = Promise.resolve();
    if (t && t.length > 0) {
      let e = document.getElementsByTagName(`link`),
        i = document.querySelector(`meta[property=csp-nonce]`),
        a = i?.nonce || i?.getAttribute(`nonce`);
      function o(e) {
        return Promise.all(
          e.map((e) =>
            Promise.resolve(e).then(
              (e) => ({ status: `fulfilled`, value: e }),
              (e) => ({ status: `rejected`, reason: e }),
            ),
          ),
        );
      }
      function s(e) {
        return import.meta.resolve
          ? import.meta.resolve(e)
          : new URL(e, import.meta.url).href;
      }
      r = o(
        t
          .map((t) => {
            if (((t = vn(t, n)), (t = s(t)), t in yn)) return;
            yn[t] = !0;
            let r = t.endsWith(`.css`);
            for (let n = e.length - 1; n >= 0; n--) {
              let i = e[n];
              if (i.href === t && (!r || i.rel === `stylesheet`)) return;
            }
            let i = document.createElement(`link`);
            if (
              ((i.rel = r ? `stylesheet` : _n),
              r || (i.as = `script`),
              (i.crossOrigin = ``),
              (i.href = t),
              a && i.setAttribute(`nonce`, a),
              document.head.appendChild(i),
              r)
            )
              return new Promise((e, n) => {
                (i.addEventListener(`load`, e),
                  i.addEventListener(`error`, () =>
                    n(Error(`Unable to preload CSS for ${t}`)),
                  ));
              });
          })
          .filter((e) => e !== void 0),
      );
    }
    function i(e) {
      let t = new Event(`vite:preloadError`, { cancelable: !0 });
      if (((t.payload = e), window.dispatchEvent(t), !t.defaultPrevented))
        throw e;
    }
    return r.then((t) => {
      for (let e of t || []) e.status === `rejected` && i(e.reason);
      return e().catch(i);
    });
  };
async function bn() {
  let e = document.querySelector(`#game`),
    t = xn(Ut) === null,
    n = new Xt(),
    r = new Lt(It(n.data.locale, navigator.languages)),
    i = new Vt(),
    a = new kt(),
    o = new Ot(),
    s = hn({
      identity: `guest`,
      boardId: `monggle-rally-v1`,
      rulesVersion: `v1`,
    }),
    c = new gn(),
    l,
    u = n.data.character,
    d,
    f = ``,
    p = Promise.resolve(),
    m = !1,
    h = !1,
    g,
    _ = (e) => {
      (a.setVolumes(e.musicVolume, e.sfxVolume, e.muted),
        (i.autoThrottle = e.autoGas),
        l &&
          ((l.reducedMotion = e.reducedMotion),
          (l.sensitivity = e.sensitivity)));
    },
    v = (e) => {
      if (!l) return;
      (a.unlock(), (u = e), n.update({ character: e }));
      let t = !m && !n.data.tutorialDone;
      (S.resetHud(),
        (S.q(`hud`, `[data-race-map]`).textContent = MAPS.find(map => map.id === l.theme)?.name || `사탕마을`),
        S.showTutorial(t),
        l.startRace(e, t),
        (p = m ? Promise.resolve() : y(e)),
        t && n.update({ tutorialDone: !0 }),
        S.show(`hud`),
        i.clearPresses(),
        E.resetAccumulator());
    },
    y = (e) => {
      ((d = void 0), (f = ``));
      let t = n.data.playerName === `PLAYER` ? e : n.data.playerName;
      return (async () => {
        let e = await s.ensureGuest(t);
        if (!e.ok) {
          f = e.error;
          return;
        }
        let n = await s.beginRun();
        n.ok ? (d = n.value) : (f = n.error);
      })();
    },
    ee = () => {
      if (!l) return;
      if (c.socket) c.close();
      m = !1; g = void 0;
      l.toTitle();
      lobby.open(`entry`, S.selected || n.data.character);
    },
    b = (e) => {
      p.then(async () => {
        if (!d) {
          return;
        }
        let t = Math.round(e * 1e3),
          n = await s.submitRun(d, t, t);
        if (!n.ok) {
          f = n.error;
          return;
        }
        (n.value.leaderboard.ok &&
          S.setOnlineBoard(n.value.leaderboard.value.entries),
          S.onlineNotice(
            n.value.leaderboard.ok
              ? `온라인 순위표를 갱신했어요.`
              : `기록을 제출했지만 순위표를 새로 불러오지 못했어요.`,
          ));
      });
    },
    te = () => {
      s.list().then((e) => {
        e.ok && S.setOnlineBoard(e.value.entries);
      });
    };
  const beginOnline = (startsAt, mapId) => {
    if (m || !l || !g) return;
    m = !0;
    const own = g.players.find(e => e.id === c.playerId);
    const randomRace = g.mode === `random`;
    const keepCharacter = n.data.character;
    const savedLoadout = () => ({ kart: n.data.equippedKart, accessory: n.data.equippedAccessory, hairColor: n.data.equippedHairColor, outfitColor: n.data.equippedOutfitColor });
    u = own?.character || lobby.character;
    l.setTheme(mapId || g.selectedMap || `candy`);
    if (randomRace && own) l.setLoadout({ ...savedLoadout(), kart: own.kart || `default`, accessory: own.accessory || `none` });
    v(u);
    if (randomRace) { l.setLoadout(savedLoadout()); n.update({ character: keepCharacter }); u = keepCharacter; }
    l.prepareOnlineRace([...g.players, ...(g.bots || [])], c.playerId, g.mode, g.hostId);
    l.phase = `countdown`;
    l.phaseTime = 3.6 - Math.max(0, (startsAt - (Date.now() + c.serverOffset)) / 1000);
    l.countdownShown = 4;
    l.cam.mode = `chase`; l.cam.snap();
  };
  // 온라인 '다시 시작/한 판 더': 연결을 끊지 않고 같은 방의 대기실로 돌아간다 (방 코드를 다시 입력할 필요 없음)
  const backToRoom = () => {
    if (!l || !c.socket || !g) { re(); ee(); return; }
    c.send({ type: `race.retire` });
    c.send({ type: `room.rematch` });
    m = !1;
    l.toTitle();
    lobby.backToRoom(g);
  };
  (c.on(`welcome`, () => lobby.joined()),
    c.on(`room`, (e) => {
      g = e;
      if (!m) lobby.update(e);
      if (e.phase === `countdown` && !m) beginOnline(e.phaseEndsAt, e.selectedMap);
      if (m) l?.syncOnlinePlayers([...e.players, ...(e.bots || [])], c.playerId, e.hostId);
      if (!m && lobby.mode === `room` && e.phase === `finished`) c.send({ type: `room.rematch` });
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
    c.on(`pose`, (e, t) => { if (m) l?.applyRemotePose(e,t); }),
    c.on(`finished`, (id, place) => { if (m) l?.applyNetFinish(id, place); }),
    c.on(`item`, (pid, kind, ids) => { if (m) l?.applyRemoteItem(pid, kind, ids, c.playerId); }));
  let x = () => {
      l?.mode === `playing` && (l.pause(), S.show(`pause`));
    },
    ne = () => {
      l?.mode === `paused` &&
        (l.resume(),
        S.show(l.mode === `ended` ? `results` : `hud`),
        i.clearPresses(),
        E.resetAccumulator());
    },
    re = () => {
      m = !1; g = void 0; c.close();
      (l?.toTitle(), S.show(`title`));
    },
    S = new fn(document.getElementById(`ui`), r, n, a, i, {
      race: () => {
        m = !1; g = void 0; c.close();
        (a.unlock(),
          l?.showSelect(n.data.character, { kart: n.data.equippedKart, accessory: n.data.equippedAccessory, hairColor: n.data.equippedHairColor, outfitColor: n.data.equippedOutfitColor }),
          S.show(`select`));
      },
      online: () => {
        ee();
      },
      openShop: (charId) => {
        a.unlock();
        l?.showSelect(charId || n.data.character, { kart: n.data.equippedKart, accessory: n.data.equippedAccessory, hairColor: n.data.equippedHairColor, outfitColor: n.data.equippedOutfitColor });
      },
      loadoutChanged: (loadout) => {
        l?.setLoadout(loadout);
      },
      loadoutPreview: (loadout) => {
        l?.setLoadout(loadout);
      },
      selectChanged: (e) => l?.showSelect(e, { kart: n.data.equippedKart, accessory: n.data.equippedAccessory, hairColor: n.data.equippedHairColor, outfitColor: n.data.equippedOutfitColor }),
      startRace: (e) => {
        u=e; n.update({character:e});
        lobby.open(`solo`,e);
      },
      backToTitle: re,
      resume: ne,
      restart: () => { if (m) backToRoom(); else lobby.open(`solo`,u); },
      quit: re,
      again: () => { if (m) backToRoom(); else lobby.open(`solo`,u); },
      change: () => {
        re(); (l?.showSelect(u, { kart: n.data.equippedKart, accessory: n.data.equippedAccessory, hairColor: n.data.equippedHairColor, outfitColor: n.data.equippedOutfitColor }), S.show(`select`));
      },
      skipIntro: () => l?.skipIntro(),
      settings: (e) => {
        let t = e.quality !== void 0 && e.quality !== n.data.quality;
        (n.update(e),
          _(n.data),
          e.locale && r.set(e.locale),
          t && l?.setQuality(n.data.quality));
      },
    });
  const lobby = new RaceLobby({
    ui:S, net:c, save:n, roster:V, game:()=>l,
    onSolo:(character,mapId,randomLoadout)=>{
      m=!1; c.close(); g=void 0; l.setTheme(mapId);
      const saved = () => ({ kart: n.data.equippedKart, accessory: n.data.equippedAccessory, hairColor: n.data.equippedHairColor, outfitColor: n.data.equippedOutfitColor });
      const keepCharacter = n.data.character;
      if (randomLoadout?.kart) l.setLoadout({ ...saved(), kart: randomLoadout.kart, accessory: randomLoadout.accessory });
      v(character);
      if (randomLoadout?.kart) { l.setLoadout(saved()); n.update({ character: keepCharacter }); u = keepCharacter; }
      if (randomLoadout?.teamMode) l.setSoloTeam(Boolean(randomLoadout.aiTeammate));
    },
    onLeave:re,
  });
  (S.show(`boot`), _(n.data));
  let ie = 0,
    C = (e) => e.then((e) => (S.setBootProgress(0.1 + (++ie / 4) * 0.8), e));
  S.setBootProgress(0.1);
  let [
    { Game: ae },
    { Renderer: oe, suggestQuality: w },
    se,
    { renderPortraits: ce },
  ] = await Promise.all([
    C(
      $(
        () => import(`./game-villages-v2.js`),
        __vite__mapDeps([0, 1, 2, 3]),
        import.meta.url,
      ),
    ),
    C(
      $(
        () => import(`./renderer-B07I7Q4K.js`),
        __vite__mapDeps([4, 1]),
        import.meta.url,
      ),
    ),
    C(
      $(
        () => import(`./physics--bs4eQnC.js`),
        __vite__mapDeps([2, 1]),
        import.meta.url,
      ),
    ),
    C(
      $(
        () => import(`./kartModel-v2.js`),
        __vite__mapDeps([3, 1]),
        import.meta.url,
      ),
    ),
    document.fonts.ready,
  ]);
  await se.initPhysics();
  let le; // 배포 패키지에 포함된 절차적 마을 풍경을 사용합니다.
  t && (n.update({ quality: w() }), S.refreshSettings());
  let ue = new oe(e, n.data.quality),
    { ROSTER: de } = await $(
      async () => {
        let { ROSTER: e } = await Promise.resolve().then(() => Qt);
        return { ROSTER: e };
      },
      void 0,
      import.meta.url,
    );
  (S.setPortraits(ce(ue.gl, de)),
    S.setBootProgress(0.95),
    (l = new ae(
      ue,
      i,
      a,
      {
        banner: (e, t) => S.banner(e, t),
        countdown: (e) => S.countdown(e),
        hurt: (e) => S.hurt(e),
        hint: (e) => S.hint(e),
        placeChange: (e) => S.placeChange(e),
        itemReady: (e) => S.itemReady(e),
        toast: (e, t) => S.toast(e, t),
        trackChanged: (outline) => S.setTrackOutline(outline),
        finished: (e) => {
          S.showResults(e); if (!m) b(e.time);
        },
      },
      n.data.quality,
      le,
    )),
    l.setLoadout({ kart: n.data.equippedKart, accessory: n.data.equippedAccessory, hairColor: n.data.equippedHairColor, outfitColor: n.data.equippedOutfitColor }),
    (l.netUse = (k, t) => { m && c.sendItem(k, t); }),
    g && l.syncOnlinePlayers([...g.players, ...(g.bots || [])], c.playerId, g.hostId),
    _(n.data),
    S.setTrackOutline(l.track.outline(4)));
  let T = l,
    fe = !1,
    E = new Ht({
      step: (e) => {
        (T.step(e),
          m &&
            T.player &&
            (c.sendPose(T.networkPose()), c.sendProgress(T.networkProgress()), T.netAiById.size && c.sendAi(T.networkAi())),
          (fe = !0));
      },
      render: (e, t) => {
        (i.update(),
          i.consume(`pause`) &&
            (T.mode === `playing` && S.screen === `hud`
              ? x()
              : T.mode === `paused` && S.screen === `pause` && ne()),
          S.frame(t),
          (E.paused = T.mode === `paused`),
          T.render(e, t),
          S.screen === `hud` && T.player && S.updateHud(T.hud(), t),
          (fe &&= (i.clearPresses(), !1)));
      },
    });
  (E.start(),
    document.addEventListener(`visibilitychange`, () => {
      document.hidden && x();
    }),
    window.addEventListener(`game:pause`, x));
  let D = () => {
    a.running ||
      (a.unlock(),
      (T.mode === `title` || T.mode === `select`) && T.playTitleMusic());
  };
  (window.addEventListener(`pointerdown`, D),
    window.addEventListener(`keydown`, D),
    new Zt(
      document.getElementById(`ui`),
      i,
      r,
      () => S.screen === `hud` && T.mode === `playing`,
    ),
    te(),
    S.setBootProgress(1),
    window.setTimeout(() => S.show(`title`), 200),
    (window.__game = { game: T, ui: S, input: i, save: n, lobby, net: c }));
}
function xn(e) {
  try {
    return localStorage.getItem(e);
  } catch {
    return null;
  }
}
bn().catch((e) => {
  console.error(e);
  let t = document.getElementById(`ui`);
  t &&
    (t.innerHTML = `<div class="fatal">게임을 시작하지 못했어요: ${String(e?.message ?? e).replace(/[<>&]/g, ``)}</div>`);
});
export {
  ln as a,
  W as c,
  H as d,
  jt as f,
  rn as i,
  en as l,
  cn as n,
  sn as o,
  je as p,
  tn as r,
  an as s,
  nn as t,
  V as u,
};
