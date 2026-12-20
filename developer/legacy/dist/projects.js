const E = engine(),
  { S, M, params, range } = E;
let serial = 0;
function op(type, p = {}) {
  return { type, params: params(type, p), enabled: true, id: "m" + ++serial };
}
function layer(source, ...modifiers) {
  return {
    id: "l" + ++serial,
    source,
    modifiers,
    name: S[source.type].label,
    visible: true,
    opacity: 1,
    blend: "max",
  };
}
function project(name, ...layers) {
  return {
    name,
    layers,
    seed: 2026,
    schemaVersion: 1,
    algorithmVersion: 1,
    canvas: { previewSize: 512, exportSize: 2048 },
    globalModifiers: [],
    exportProfile: {
      target: "painter",
      format: "png",
      bitDepth: 8,
      invert: false,
    },
  };
}
const presets = [];
function add(name, group, ...ls) {
  presets.push({ ...project(name, ...ls), group });
}
const C = (radius) => op("circle", { radius }),
  R = (width, height, round = 0.08) =>
    op("roundedRect", { width, height, round }),
  P = (length, radius, angle = 0) => op("capsule", { length, radius, angle }),
  G = (radius, sides = 6) => op("polygon", { radius, sides }),
  A = (radius, width) => op("ring", { radius, width }),
  B = (width) => op("bevel", { width }),
  H = (width) => op("dome", { width }),
  F = (inner, outer) => op("falloff", { inner, outer }),
  W = (strength, freq) => op("noiseWarp", { strength, freq }),
  L = layer,
  T = (count, dx) => op("linearArray", { count, dx }),
  D = (count, radius) => op("radialArray", { count, radius }),
  N = (amount, frequency) => op("noiseMultiply", { amount, frequency }),
  Q = (count, sizeMin, sizeMax, radius, o) =>
    op("scatter", { count, sizeMin, sizeMax, radius, ...o }),
  sub = (opacity, ...args) => ({ ...L(...args), opacity, blend: "subtract" }),
  el = (rx, ry) => op("ellipse", { rx, ry }),
  lev = (inBlack, inWhite) => op("levels", { inBlack, inWhite }),
  grid = (cols, spacingX, stagger = 0) =>
    op("gridArray", {
      cols,
      rows: cols,
      spacingX,
      spacingY: spacingX,
      stagger,
    });
const mech = "Mécanique",
  art = "Peinture",
  tex = "Texture",
  geo = "Motifs";
add(
  "Rosace solaire",
  geo,
  L(A(0.69, 0.018)),
  L(el(0.29, 0.069), H(0.074), D(24, 0.399)),
  L(C(0.165), B(0.05)),
  sub(0.85, C(0.11)),
  L(C(0.065), H(0.065)),
  L(C(0.018), D(48, 0.75)),
);
add(
  "Ink Splatter",
  art,
  L(el(0.46, 0.32), W(0.13, 7)),
  L(C(0.2), Q(65, 0.06, 0.45, 0.78), F(0.5, 0.94)),
);
add(
  "Hex Bolt",
  mech,
  { ...L(C(0.58), B(0.07)), opacity: 0.55 },
  L(G(0.42), B(0.045)),
  sub(0.55, P(0.39, 0.045)),
);
add("Halftone", geo, L(C(0.045), grid(15, 0.1), F()));
add(
  "Grunge Patch",
  tex,
  L(
    op("noise", { frequency: 13, octaves: 5 }),
    lev(0.28, 0.78),
    op("threshold", { cutoff: 0.49, softness: 0.25 }),
    F(0.38, 0.9),
  ),
);
add(
  "Gear Silhouette",
  mech,
  L(C(0.45)),
  L(R(0.2, 0.13, 0.012), D(12, 0.46)),
  sub(1, C(0.16)),
);
add(
  "Vent Slots",
  mech,
  L(R(1.5, 0.95, 0.12), B(0.08)),
  sub(0.8, P(0.62, 0.055, 90), T(6, 0.2)),
);
add(
  "Cloud Mass",
  art,
  L(
    op("noise", { frequency: 5, octaves: 5 }),
    lev(0.2, 0.84),
    op("blur"),
    F(0.3, 0.9),
  ),
);
add(
  "Fine Scratches",
  tex,
  L(
    P(0.5, 0.009),
    W(0.018),
    Q(45, 0.4, 1, 0.75, { angleMin: -20, angleMax: 20 }),
    F(),
  ),
);
add(
  "Double Stitch",
  tex,
  L(
    P(0.12, 0.025),
    T(10, 0.14),
    op("transform", { y: 0.15 }),
    op("mirror", { axis: "Y" }),
  ),
  { ...L(P(1.3, 0.04)), opacity: 0.3 },
);
add("Soft Stamp", art, L(C(0.68), H(0.5), op("blur", { sigma: 0.02 })));
add("Hard Stamp", art, L(R(0.9, 0.7), B(0.06)));
add(
  "Cross Screw",
  mech,
  L(C(0.55), H(0.22)),
  sub(0.7, P(0.55, 0.05)),
  sub(0.7, P(0.55, 0.05, 90)),
);
add("Rivet", mech, L(C(0.32), H(0.2)));
add("Rivet Strip", mech, L(C(0.1), H(0.075), T(7, 0.24)));
add(
  "Honeycomb Grille",
  mech,
  L(R(1.6, 1.4), B()),
  sub(1, G(0.09), grid(6, 0.21, 0.5), F(0.65, 0.8)),
);
add(
  "Hatch",
  mech,
  { ...L(R(1.4, 1.15), B()), opacity: 0.4 },
  L(A(0.36, 0.07)),
  L(C(0.07), D(6, 0.52)),
);
add(
  "Mechanical Dial",
  mech,
  L(A(0.55, 0.05)),
  L(P(0.18, 0.02), D(16, 0.64)),
  L(C(0.11)),
);
add(
  "Industrial Trim",
  mech,
  { ...L(R(1.5, 0.35), B()), opacity: 0.5 },
  L(P(0.14, 0.035), T(7, 0.2)),
);
add(
  "Panel Recess",
  mech,
  L(R(1.4, 0.95, 0.12), B()),
  sub(0.7, R(1.15, 0.7), B()),
);
add(
  "Spray Mist",
  art,
  L(
    C(0.1),
    H(0.09),
    Q(240, 0.08, 0.65, 0.8, { intensityMin: 0.2, intensityMax: 0.9 }),
    F(0.25, 0.9),
  ),
);
add(
  "Dust",
  tex,
  L(
    C(0.045),
    Q(320, 0.12, 0.9, 0.8, { intensityMin: 0.2, intensityMax: 0.75 }),
    F(),
  ),
);
add(
  "Broken Halftone",
  geo,
  L(C(0.045), grid(15, 0.1), F(), N(0.8), op("threshold", { cutoff: 0.35 })),
);
add("Dry Brush", art, L(el(0.7, 0.27), W(0.06), N(0.95, 64), lev(0.3, 0.9)));
add("Pores", tex, L(C(0.11), H(0.08), Q(180, 0.22, 0.75, 0.7), F()));
add("Geometric Rosette", geo, L(el(0.2, 0.075), D(8, 0.3)), L(C(0.12), B()));
add(
  "Damaged Plate",
  tex,
  L(G(0.6, 5), B(0.09), W(0.055), op("erode", { radius: 0.01 }), N(0.33)),
);
function check(p) {
  const ids = new Set(),
    assert = (b) => {
      if (!b) throw Error("Projet incompatible ou incomplet");
    },
    id = (m) => {
      assert(typeof m.id === "string" && !ids.has(m.id));
      ids.add(m.id);
    };
  assert(
    p.schemaVersion === 1 &&
      p.algorithmVersion === 1 &&
      typeof p.name === "string" &&
      Number.isInteger(p.seed) &&
      Array.isArray(p.layers) &&
      p.layers.length <= 64 &&
      [256, 512].includes(p.canvas.previewSize) &&
      [512, 1024, 2048, 4096].includes(p.canvas.exportSize) &&
      [8, 16].includes(p.exportProfile.bitDepth),
  );
  function mods(a) {
    assert(Array.isArray(a) && a.length <= 48);
    for (let m of a) {
      id(m);
      assert(Object.hasOwn(M, m.type) && typeof m.enabled === "boolean");
      m.params = params(m.type, m.params);
    }
  }
  for (let l of p.layers) {
    id(l);
    assert(
      typeof l.name === "string" &&
        typeof l.visible === "boolean" &&
        Number.isFinite(l.opacity) &&
        l.opacity >= 0 &&
        l.opacity <= 1 &&
        Object.hasOwn(E.blends, l.blend) &&
        Object.hasOwn(S, l.source.type),
    );
    l.source.params = params(l.source.type, l.source.params);
    l.source.enabled = true;
    mods(l.modifiers);
    let raster=false;for(let m of l.modifiers){if(E.plantMods.includes(m.type))assert(!raster&&E.plantSources.includes(l.source.type));else raster=true}
  }
  mods((p.globalModifiers ??= []));
  assert(!p.globalModifiers.some(m=>E.plantMods.includes(m.type)))
  return p;
}

// Editable spline brushes. Growth passes operate on the last generation.
const stem=(p={})=>op('spline',p),fork=(p={})=>op('branch',p),leaves=(p={})=>op('foliage',p),tuft=(p={})=>op('clump',p)
function botanical(name,...ops){add(name,'Splines',L(...ops))}
const trunk={x0:-.04,y0:-.85,x1:-.09,y1:-.19,x2:.12,y2:.1,x3:.04,y3:.69,thickness:.049}
botanical('Field Oak',stem(trunk),fork({branches:17,start:.32,reach:.72,angle:71,bend:.42}),fork({branches:8,angle:53,reach:.54,start:.19}),fork({branches:5,reach:.61,angle:56}),leaves({density:8,leafSize:.069,breadth:.69,variation:.58,shade:.52}))
botanical('Wild Grass',op('blade',{x0:0,y0:-.58,x1:.04,y1:.25,x2:.16,y2:.54,x3:.35,y3:.68,thickness:.022}),tuft({shoots:44,spread:36,base:.52,variation:.62}))
botanical('Fern',stem({x0:-.47,y0:-.81,x1:-.25,y1:.25,x2:.03,y2:.6,x3:.49,y3:.55,thickness:.021}),fork({branches:16,paired:true,angle:64,reach:.29,bend:0,variation:.13,start:.16}),leaves({density:16,paired:true,leafSize:.07,breadth:.59,angle:52,profile:'lance',variation:.28,start:.02}))
botanical('Hazel Leaf',op('leaf',{teeth:.105,breadth:.39,veins:.86}))
botanical('Low Shrub',stem({x1:.08,x2:-.05,x3:0,y0:-.47,y1:-.26,y2:.18,y3:.43,thickness:.026}),tuft({shoots:11,spread:63,base:.28}),fork({branches:10,reach:.46,angle:60}),leaves({density:23,leafSize:.124,breadth:.61,variation:.58,shade:.63}))
botanical('Winter Tree',stem(trunk),fork({branches:10,start:.29,reach:.47,angle:64,bend:.42}),fork({branches:9,reach:.54}),fork({branches:7,reach:.48,angle:43}))
botanical('Olive Sprig',stem({x0:-.53,y0:-.8,x1:.12,y1:-.2,x2:-.14,y2:.16,x3:.42,y3:.69,thickness:.023}),leaves({density:17,leafSize:.46,breadth:.32,angle:54,variation:.33,profile:'lance'}))
botanical('Pine',stem({...trunk,x1:0,x2:0,x3:0,thickness:.033}),fork({branches:22,paired:true,reach:.44,angle:105,bend:.16,start:.17,variation:.38}),fork({branches:13,angle:45,reach:.4,bend:.3}),leaves({density:16,profile:'needle',leafSize:.092,angle:53,variation:.55}))
botanical('Bamboo Leaves',op('leaf',{profile:'lance',breadth:.115,x1:0,x2:.15,x3:.19,y0:-.54,y3:.49}),tuft({shoots:5,spread:51,base:.04,variation:.31}))
botanical('Oak Leaf',op('leaf',{profile:'lobed',breadth:.35,veins:.84}))
botanical('Climbing Vine',stem({x0:-.47,y0:-.67,x1:.88,y1:-.32,x2:-.86,y2:.36,x3:.37,y3:.72,thickness:.018}),leaves({density:23,leafSize:.25,breadth:.71,angle:72,start:.04}))
botanical('Reeds',op('blade',{x1:-.13,x2:-.24,x3:-.19,thickness:.014}),tuft({shoots:15,spread:19,base:.66,variation:.53}),leaves({density:21,start:.80,leafSize:.12,profile:'needle',angle:28}))
