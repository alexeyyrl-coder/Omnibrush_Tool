(async () => {
  let render = (p, n = 128) => E.render(p, n);
  {
  assert.equal(presets.length,60)
  assert.equal(new Set(presets.map(p=>p.name)).size,60)
  for(const name of [geo,mech,tex,art,'Splines'])assert.equal(presets.filter(p=>p.group===name).length,12)
  const stamp=(...ops)=>render(project('probe',{...L(...ops),randomKey:'test'}))
  let point=C(.045),h=stamp(point,streak(.6,0)),v=stamp(point,streak(.6,90))
  assert(h[64*128+78]>.05 && h[78*128+64]===0)
  assert(v[78*128+64]>.05 && v[64*128+78]<1e-6)
  assert.deepEqual(stamp(point),stamp(point,streak(0,43)))
  assert.notDeepEqual(stamp(star(5,.8,.42)),stamp(star(8,.8,.42)))
  assert.throws(()=>op('voronoi',{pattern:'invalid'}))
  for(let mode of ['edges','cells','distance']){
    let a=project('probe',L(cells(mode,7)))
    assert.notDeepEqual(render(a),render({...a,seed:8}))
    assert.deepEqual(render(a),engine().render(a,128))
  }
  }
  const oak=presets.find(p=>p.name==='Field Oak')
  for(let t of ['foliage','branch']){
    let changed=structuredClone(oak)
    changed.layers[0].modifiers.find(m=>m.type===t).enabled=false
    assert.notDeepEqual(render(changed),render(oak))
  }
  let bent=structuredClone(oak);bent.layers[0].source.params.x1=.73
  assert.notDeepEqual(render(bent),render(oak))
  bent=structuredClone(oak);bent.seed++
  assert.notDeepEqual(render(bent),render(oak))
  assert.throws(()=>check(project('invalid',L(C(.5),fork()))))
  assert.throws(()=>check(project('invalid',L(stem(),B(),fork()))))
  let full=render(oak,2048)
  fs.writeFileSync('/tmp/oak16.png',Buffer.from(await (await png(full,2048,16,false)).arrayBuffer()))
  for (let p of presets) {
    let a = render(p);
    assert(a.some((v) => v > 0.15) && a.every((v) => v >= 0 && v <= 1), p.name);
    assert.deepEqual(a, render(check(JSON.parse(JSON.stringify(p)))));
    if (process.argv[2])
      fs.writeFileSync(
        "recipes/" + p.name + ".omnibrush.json",
        JSON.stringify(p, null, 2),
      );
  }
  let disc = project("test", L(C(0.5))),
    a = render(disc);
  assert.equal(a[0], 0);
  assert.equal(a[8256], 1);
  assert.deepEqual(a, a.slice().reverse());
  let f = (...mods) => render(project("test", L(C(0.15), ...mods)));
  assert.notDeepEqual(f(B(0.1), T(3, 0.2)), f(T(3, 0.2), B(0.1)));
  for (let m of [op("blur", { sigma: 0 }), W(0), lev(0, 1), op("transform")])
    assert.deepEqual(f(m), f());
  assert(f(op("transform", { x: 0.3 }))[64 * 128 + 83] === 1);
  assert.equal(E.instances("radialArray", D(8, 0.4).params).length, 8);
  assert.equal(E.instances("linearArray", T(5, 0.2).params)[2][0], 0);
  let orig = f();
  assert(f(op("erode")).every((v, i) => v <= orig[i]));
  assert(f(op("dilate")).every((v, i) => v >= orig[i]));
  let s = structuredClone(presets[1]);
  assert.deepEqual(render(s), render(s));
  s.seed++;
  assert.notDeepEqual(render(s), render(presets[1]));
  for (let [k, v] of Object.entries({
    max: 0.75,
    min: 0.25,
    subtract: 0.5,
    add: 1,
    multiply: 0.1875,
    difference: 0.5,
    screen: 0.8125,
    replace: 0.25,
  }))
    assert.equal(E.blends[k](0.75, 0.25), v);
  assert.throws(() => check({}));
  assert.throws(() =>
    check({ ...disc, layers: [...disc.layers, ...disc.layers] }),
  );
  assert.deepEqual(f({ ...B(0.08), enabled: false }), f());
  assert.deepEqual(
    render(project("hide", ...disc.layers, { ...L(C(0.8)), opacity: 0 })),
    a,
  );
  assert.deepEqual(
    render(project("hide", ...disc.layers, { ...L(C(0.8)), visible: false })),
    a,
  );
  for (let t of Object.keys(M)) {let img=E.plantMods.includes(t)?render(project('growth',L(stem(),op(t)))):f(op(t));assert(img.every(Number.isFinite),t)}
  for (let t of Object.keys(S))
    assert(render(project("test", L(op(t)))).every(Number.isFinite), t);
  render(disc);
  let h = E.hits();
  render(disc);
  assert(E.hits() > h);
  for (let n of [256, 512, 1024, 2048, 4096]) {
    let start = performance.now();
    let img = render(presets[6], n);
    assert(img[(n * n) / 2 + n / 2] > 0.99);
    console.log(n, Math.round(performance.now() - start), "ms");
  }
  for (let bits of [8, 16])
    for (let inv of [false, true]) {
      let data = Float32Array.from(
          { length: 512 * 512 },
          (_, i) => (i % 512) / 511,
        ),
        file = await png(data, 512, bits, inv);
      fs.writeFileSync(
        "/tmp/omni" + bits + inv + ".png",
        Buffer.from(await file.arrayBuffer()),
      );
    }
  console.log("OK", presets.length, "presets");
})();
