function engine(version=2) {
  const Math=globalThis.Math, modern=version===2
  let legacy
  const { PI, abs, min, max, sqrt, cos, sin, floor, pow } = Math,
    D = PI / 180,
    cl = (v) => max(0, min(1, v)),
    smooth = (t) => t * t * (3 - 2 * t),
    unit = [0, 1],
    rad = [0.01, 0.95],
    angle = [-180, 180],
    seed = [0, 999999, 1],
    center = { x: 0, y: 0 };
  const S = {},
    M = {};
  function def(table, type, label, params) {
    table[type] = { label, params };
  }
  function source(t, l, p) {
    def(S, t, l, p);
  }
  function mod(t, l, p) {
    def(M, t, l, p);
  }
  source("bitmap","Image",{x:0,y:0,sx:1,sy:1})
  source("star","Étoile",{tips:5,radius:.62,innerRatio:.44,angle:0});
  source("voronoi","Voronoï",{pattern:"edges",frequency:8,jitter:.88,seam:.12,seed:0});
  mod("directionalBlur","Flou directionnel",{distance:.22,angle:0});
  source("circle", "Disque", { radius: 0.45 });
  source("ellipse", "Ellipse", { rx: 0.5, ry: 0.25 });
  source("roundedRect", "Rectangle", { width: 0.9, height: 0.6, round: 0.08 });
  source("polygon", "Polygone", { sides: 6, radius: 0.45, angle: 0 });
  source("capsule", "Capsule", { length: 0.8, radius: 0.07, angle: 0 });
  source("ring", "Anneau", { radius: 0.45, width: 0.07 });
  source("linearGradient", "Dégradé linéaire", {
    ...center,
    angle: 0,
    width: 1,
  });
  source("radialGradient", "Dégradé radial", {
    ...center,
    radius: 0.6,
    exponent: 1,
  });
  source("noise", "Bruit", {
    mode: "fBm",
    frequency: 6,
    octaves: 4,
    gain: 0.5,
    lacunarity: 2,
    seed: 0,
  });
  mod("transform", "Transformation", {
    ...center,
    angle: 0,
    sx: 1,
    sy: 1,
    px: 0,
    py: 0,
  });
  mod("linearArray", "Répétition", {
    count: 5,
    dx: 0.22,
    dy: 0,
    centred: true,
  });
  mod("gridArray", "Grille", {
    cols: 5,
    rows: 5,
    spacingX: 0.25,
    spacingY: 0.25,
    stagger: 0,
  });
  mod("radialArray", "Réseau radial", {
    count: 8,
    radius: 0.55,
    phase: 0,
    arc: 360,
    orient: "radial",
  });
  mod("scatter", "Dispersion", {
    count: 40,
    zone: "disk",
    radius: 0.7,
    sizeMin: 0.1,
    sizeMax: 0.35,
    angleMin: -180,
    angleMax: 180,
    intensityMin: 0.6,
    intensityMax: 1,
    mode: "uniform",
    localSeed: 0,
  });
  mod("mirror", "Miroir", { axis: "X", px: 0, py: 0, keepOriginal: true });
  mod("noiseWarp", "Déformation", {
    strength: 0.08,
    freq: 6,
    octaves: 3,
    seed: 0,
  });
  mod("erode", "Érosion", { radius: 0.02 });
  mod("dilate", "Dilatation", { radius: 0.02 });
  mod("bevel", "Biseau", {
    width: 0.06,
    curve: "smooth",
    threshold: 0.5,
    top: 1,
  });
  mod("dome", "Bombé", { width: 0.2, exponent: 0.5, threshold: 0.5 });
  mod("blur", "Flou", { sigma: 0.015 });
  mod("levels", "Niveaux", {
    inBlack: 0,
    inWhite: 1,
    gamma: 1,
    outBlack: 0,
    outWhite: 1,
  });
  mod("invert", "Inversion", { amount: 1 });
  mod("threshold", "Seuil", { cutoff: 0.5, softness: 0.04 });
  mod("noiseMultiply", "Grain", {
    amount: 0.3,
    frequency: 48,
    octaves: 2,
    seed: 0,
  });
  mod("falloff", "Enveloppe", {
    shape: "circle",
    inner: 0.5,
    outer: 0.85,
    ...center,
    aspect: 1,
  });
  mod("twist", "Torsion", { angle: 60, radius: 0.8 });
  mod("posterize", "Quantification", { steps: 5 });
  // Cubic paths in normalized document coordinates. Generate the skeleton
  // before painting it, so export resolution never changes the topology.
  const pathDefaults={x0:0,y0:-.78,x1:-.22,y1:-.16,x2:.24,y2:.32,x3:0,y3:.76}
  source('spline','Tige Bézier',{thickness:.04,taper:.96,...pathDefaults})
  source('blade','Brin d’herbe',{thickness:.045,taper:1,...pathDefaults,x1:0,x2:.18,x3:.52,y3:.54})
  source('leaf','Feuille',{breadth:.32,profile:'oval',teeth:0,veins:.62,...pathDefaults,x1:-.12,x2:.04,x3:.21})
  mod('clump','Touffe',{shoots:17,spread:42,base:.22,variation:.39,seed:0})
  mod('branch','Ramification',{branches:9,start:.28,end:.94,reach:.39,angle:48,bend:.28,variation:.32,shrink:.61,paired:false,seed:0})
  mod('foliage','Feuillage',{density:14,start:.18,end:.98,leafSize:.105,breadth:.36,angle:48,profile:'oval',variation:.39,shade:.38,paired:false,seed:0})
  const plantSources=['spline','blade','leaf'],plantMods=['clump','branch','foliage']
  function vegetation(n,source,mods,rootSeed){
    const p=params(source.type,source.params),H=n/2,O=new Float32Array(n*n)
    let work=0
    // Rasterize a variable-width segment using a subpixel coverage ramp.
    function line(x,y,X,Y,r,R,v){
      x=(1+x)*H-.5;y=(1-y)*H-.5;X=(1+X)*H-.5;Y=(1-Y)*H-.5
      let dx=X-x,dy=Y-y,h=dx*dx+dy*dy||1,r0=r*H,r1=R*H,w=max(r0,r1)+1
      let left=max(0,floor(min(x,X)-w)),right=min(n-1,Math.ceil(max(x,X)+w)),top=max(0,floor(min(y,Y)-w)),bottom=min(n-1,Math.ceil(max(y,Y)+w))
      if(left>right||top>bottom)return
      work+=(right-left+1)*(bottom-top+1)
      if(work>450e6)throw Error('Reduce branch density or leaf size')
      for(let j=top;j<=bottom;j++)for(let i=left;i<=right;i++){
        let a=i-x,b=j-y,t=cl((a*dx+b*dy)/h),radius=r0+(r1-r0)*t
        a-=dx*t;b-=dy*t
        let z=min(1,radius*2,max(0,radius+.5-sqrt(a*a+b*b)))*v
        let k=j*n+i;if(z>O[k])O[k]=z
      }
    }
    function curve(points,width,tip,value,blade=false){
      let [a,b,c,d]=points,steps=modern?max(32,Math.ceil(sqrt(n)*1.5)):32,pts=[],length=0
      for(let i=0;i<=steps;i++){
        let t=i/steps,u=1-t,x=u*u*u*a[0]+3*u*u*t*b[0]+3*u*t*t*c[0]+t*t*t*d[0],
          y=u*u*u*a[1]+3*u*u*t*b[1]+3*u*t*t*c[1]+t*t*t*d[1]
        if(i)length+=Math.hypot(x-pts[i-1].x,y-pts[i-1].y)
        pts.push({x,y,length})
      }
      return {points,pts,width,tip,value,length,blade}
    }
    function at(path,t){
      let i=1,d=cl(t)*path.length
      while(i<path.pts.length-1&&path.pts[i].length<d)i++
      let a=path.pts[i-1],b=path.pts[i],u=(d-a.length)/(b.length-a.length||1)
      return {x:a.x+(b.x-a.x)*u,y:a.y+(b.y-a.y)*u,angle:Math.atan2(b.y-a.y,b.x-a.x)}
    }
    function draw(path){
      let a=path.pts[0],r=path.width
      for(let i=1;i<path.pts.length;i++){
        let b=path.pts[i],t=b.length/(path.length||1),R=path.width*(1-path.tip*(path.blade?t*t:t))
        line(a.x,a.y,b.x,b.y,r,R,path.value);a=b;r=R
      }
    }
    function profile(t,kind,teeth){
      let f=max(0,Math.sin(PI*t))
      if(modern&&teeth&&kind!=='oval')return profile(t,kind,0)*(1-teeth*.5*(1+cos(32*PI*t)))
      if(kind==='lance')return f**.94*(1.12-.5*t)
      if(kind==='lobed')return f**.6*(.77+.23*cos(10*PI*t))
      if(kind==='needle')return .4*f**.36
      return f**.68*(1-teeth*.5*(1+cos(32*PI*t)))
    }
    function leaf(x,y,angle,len,w,kind,value){
      let u=cos(angle),v=sin(angle),h=len*w*.5
      let cx=(x+1)*H-.5,cy=(1-y)*H-.5,l=len*H,r=h*H
      let left=max(0,floor(cx+min(0,u*l)-r-1)),right=min(n-1,Math.ceil(cx+max(0,u*l)+r+1)),top=max(0,floor(cy-max(0,v*l)-r-1)),bottom=min(n-1,Math.ceil(cy-min(0,v*l)+r+1))
      work+=max(0,right-left+1)*max(0,bottom-top+1)
      if(work>450e6)throw Error('Reduce branch density or leaf size')
      for(let j=top;j<=bottom;j++)for(let i=left;i<=right;i++){
        let dx=i-cx,dy=cy-j,t=(dx*u+dy*v)/l
        if(t<=0||t>=1)continue
        let a=dy*u-dx*v,b=r*profile(t,kind,0),k=j*n+i
        O[k]=max(O[k],value*cl(b-abs(a)+.5)*(.87+.13*cl(a/(b||1)+.5)))
      }
    }
    let points=[0,1,2,3].map(i=>[p['x'+i],p['y'+i]])
    let paths=[curve(points,p.thickness||.008,p.taper??1,1,source.type==='blade')]
    let stems=[],leaves=[]
    for(let m of mods){
      if(!m.enabled)continue
      let q=params(m.type,m.params),s=hash([rootSeed,m.randomKey||m.id,q.seed].join('/'))
      let next=[]
      for(let [index,path] of paths.entries()){
        let random=(i,k)=>rand(s+index*118823+i*151+k*13971)
        if(m.type==='clump'){
          for(let i=0;i<q.shoots;i++){
            let j=q.shoots===1?0:2*i/(q.shoots-1)-1
            let a=(j+.2*(random(i,2)-.5))*D*q.spread,scale=1-q.variation*random(i,3)
            let [x,y]=path.points[0],shift=(random(i,4)-.5)*q.base
            let pts=path.points.map(([X,Y])=>[x+shift+scale*((X-x)*cos(a)-(Y-y)*sin(a)),y+scale*((Y-y)*cos(a)+(X-x)*sin(a))])
            next.push(curve(pts,path.width*scale,path.tip,.64+.36*random(i,5),path.blade))
          }
        }else{
          let isBranch=m.type==='branch',count=isBranch?q.branches:q.density
          for(let i=0;i<count;i++)for(let side of q.paired?[-1,1]:[i%2?1:-1]){
            let t=cl(q.start+(q.end-q.start)*(i+.5+q.variation*(random(i,0)-.5))/count)
            let a=at(path,t),dir=a.angle+side*D*q.angle*(1+(random(i,1)-.5)*q.variation)
            let scale=1-q.variation*random(i,side+4),u=cos(dir),v=sin(dir)
            if(isBranch){
              let l=path.length*q.reach*scale*(1-.86*t),rise=q.bend*l
              let pts=[[a.x,a.y],[a.x+u*l*.35,a.y+v*l*.35],[a.x+u*l*.78,a.y+v*l*.78+rise*.35],[a.x+u*l,a.y+v*l+rise]]
              next.push(curve(pts,path.width*q.shrink*(1-.65*t),.98,path.value*(1-.18*random(i,6))))
            }else{
              leaves.push([a.x,a.y,dir,q.leafSize*scale*(1-.3*t),q.breadth,q.profile,1-q.shade*random(i,7+side)])
            }
          }
        }
        if(next.length+stems.length>4000||leaves.length>30000)throw Error('Reduce branch density or leaf size')
      }
      if(m.type==='branch')stems.push(...paths)
      if(m.type!=='foliage')paths=next
    }
    if(source.type==='leaf'){
      for(let path of paths){
        if(modern){
          // Scan convert a ribbon of connected cross sections, interpolating vein coordinates.
          const rows=max(128,Math.ceil(path.length*H)), stride=1/rows
          function section(t){
            const a=at(path,t),b=at(path,t-.018),c=at(path,t+.018)
            const theta=Math.atan2(c.y-b.y,c.x-b.x), r=profile(t,p.profile,p.teeth)*p.breadth*H
            return [-1,1].map(f=>[(1+a.x)*H-.5-sin(theta)*r*f,(1-a.y)*H-.5-cos(theta)*r*f,f,t])
          }
          function tri(a,b,c){
            let start=max(0,Math.ceil(min(a[1],b[1],c[1]))),end=min(n-1,floor(max(a[1],b[1],c[1])))
            let edges=[[a,b],[b,c],[c,a]]
            for(let y=start;y<=end;y++){
              let left=Infinity,right=-Infinity,F,G,T,U
              for(let [i,j] of edges){
                if(i[1]===j[1])continue
                let h=(y-i[1])/(j[1]-i[1]);if(h<0||h>1)continue
                let x=i[0]+h*(j[0]-i[0]),f=i[2]+h*(j[2]-i[2]),t=i[3]+h*(j[3]-i[3])
                if(x<left){left=x;F=f;T=t}
                if(x>right){right=x;G=f;U=t}
              }
              if(left>right)continue
              work+=right-left+1;if(work>180e6)throw Error('Reduce branch density or leaf size')
              for(let x=max(0,Math.ceil(left-1e-7));x<=min(n-1,right+1e-7);x++){
                let h=(x-left)/(right-left||1),f=F+h*(G-F),t=T+h*(U-T),d=abs(f),vein=abs(((t-.12*d)*12+3)%1-.5)
                let tone=1-p.veins*(.18+.26*d+.06*f+.22*Math.exp(-vein*vein*650)-.18*Math.exp(-d*d*2500))
                O[y*n+x]=max(O[y*n+x],cl(tone*path.value))
              }
            }
          }
          let [a,b]=section(0)
          for(let i=1;i<=rows;i++){let [c,d]=section(i*stride);tri(a,b,c);tri(b,c,d);a=c;b=d}
          continue
        }
        let rows=max(80,Math.ceil(path.length*H*3.4))
        for(let i=0;i<=rows;i++){
          let t=i/rows,a=at(path,t),u=-sin(a.angle),v=cos(a.angle),r=profile(t,p.profile,p.teeth)*p.breadth
          let count=Math.ceil(r*H*1.7);work+=2*count+1;if(work>180e6)throw Error("Reduce branch density or leaf size")
          for(let j=-count;j<=count;j++){
            let f=j/(count||1),d=abs(f),vein=Math.abs(((t-.12*d)*12+3)%1-.5)
            let tone=1-p.veins*(.18+.26*d+.06*f+.22*Math.exp(-vein*vein*650)-.18*Math.exp(-d*d*2500))
            let x=Math.floor((1+a.x+u*r*f)*H),y=Math.floor((1-a.y-v*r*f)*H)
            if(x>=0&&x<n&&y>=0&&y<n)O[y*n+x]=max(O[y*n+x],cl(tone))
          }
        }
      }
    }else stems.push(...paths)
    for(let path of stems)draw(path)
    for(let args of leaves)leaf(...args)
    return O
  }

  function range(t,k){
    if(t==="star" && k==="tips")return [3,48,1]
    if(k==="innerRatio")return [.03,1]
    if(k==="pattern")return ["edges","cells","distance"]
    if(k==="seam")return [.005,.8]
    if(k==="distance")return [0,1.5]
    if(/^[xy][0-3]$/.test(k))return [-1,1]
    if(plantSources.includes(t)||plantMods.includes(t)){
      const custom={thickness:[.002,.15],profile:['oval','lance','lobed','needle'],teeth:[0,.45],shoots:[1,90,1],spread:[0,100],branches:[1,36,1],density:[1,80,1],leafSize:[.01,.65],breadth:[.04,.95],bend:[-1,1],angle:[0,160],reach:[.02,1.3]}
      if(custom[k])return custom[k]
    }

    let c = [1, 64, 1],
      scale = [0.05, 5],
      pos = [-2, 2],
      f = [1, 128, 1];
    return (
      {
        x: pos,
        y: pos,
        px: pos,
        py: pos,
        dx: pos,
        dy: pos,
        sx: scale,
        sy: scale,
        frequency: f,
        freq: f,
        octaves: [1, 8, 1],
        lacunarity: [1, 4],
        angle,
        angleMin: angle,
        angleMax: angle,
        phase: angle,
        arc: [0, 360],
        steps: [2, 64, 1],
        sides: [3, 32, 1],
        width: t === "bevel" ? [0, 0.3] : [0.001, 2],
        height: [0.02, 1.9],
        length: [0.02, 1.9],
        radius: ["erode", "dilate"].includes(t) ? [0, 0.2] : rad,
        rx: rad,
        ry: rad,
        count: t === "scatter" ? [1, 1024, 1] : c,
        cols: c,
        rows: c,
        seed,
        localSeed: seed,
        mode: t === "noise" ? ["fBm", "value"] : ["uniform", "cluster"],
        zone: ["disk", "rect"],
        shape: ["circle", "ellipse", "rect"],
        curve: ["smooth", "linear"],
        axis: ["X", "Y", "both"],
        orient: ["radial", "tangent", "fixed"],
        sigma: [0, 0.15],
        strength: [0, 0.5],
        gamma: [0.1, 5],
        exponent: scale,
        aspect: scale,
        sizeMin: [0.001, 2],
        sizeMax: [0.001, 2],
        outer: [0.001, 2],
        inner: [0, 1.999],
      }[k] || unit
    );
  }
  function params(t, p = {}) {
    let q = {};
    for (let [k, d] of Object.entries((S[t] || M[t]).params)) {
      let v = p[k] ?? d,
        r = range(t, k);
      if (
        typeof v !== typeof d ||
        (typeof v === "string" && !r.includes(v)) ||
        (typeof v === "number" && !Number.isFinite(v))
      )
        throw Error("Paramètre invalide " + k);
      q[k] =
        typeof v === "number"
          ? min(r[1], max(r[0], r[2] ? Math.round(v) : v))
          : v;
    }
    if (t==="branch"||t==="foliage")q.end=max(q.start,q.end)
    if (t === "roundedRect") q.round = min(q.round, q.width / 2, q.height / 2);
    if (t === "ring") q.width = min(q.radius, q.width);
    for (let [a, b] of [
      ["inBlack", "inWhite"],
      ["inner", "outer"],
    ])
      if (a in q) {
        q[a] = min(q[a], range(t, b)[1] - 0.001);
        q[b] = max(q[b], q[a] + 0.001);
      }
    for (let k of ["angle", "size", "intensity"])
      if (k + "Min" in q) q[k + "Max"] = max(q[k + "Max"], q[k + "Min"]);
    return q;
  }
  function hash(s) {
    let a = 17;
    for (let ch of s) a = Math.imul(a ^ ch.charCodeAt(0), 16777619);
    return a;
  }
  function rand(i) {
    i = Math.imul(i ^ (i >>> 16), 0x7feb352d);
    i = Math.imul(i ^ (i >>> 15), 0x846ca68b);
    return ((i ^ (i >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y, p, s) {
    let f = p.freq || p.frequency,
      a = 1,
      b = 0,
      w = 0;
    for (let j = 0; j < (p.mode === "value" ? 1 : p.octaves); j++) {
      let X = x * f,
        Y = y * f,
        u = floor(X),
        v = floor(Y),
        h = s + u * 17389 + v * 39133 + j * 971,
        l = smooth(X - u),
        m = smooth(Y - v);
      b +=
        a *
        ((rand(h) * (1 - l) + rand(h + 17389) * l) * (1 - m) +
          (rand(h + 39133) * (1 - l) + rand(h + 56522) * l) * m);
      w += a;
      a *= p.gain ?? 0.5;
      f *= p.lacunarity ?? 2;
    }
    return b / w;
  }
  function instances(t, p, s) {
    let list = [],
      push = (x, y, r = 0, a = 1, b = a, w = 1) =>
        list.push([x, y, cos(r), sin(r), a, b, w]);
    if (t === "transform") {
      let r = p.angle * D;
      push(
        p.x + p.px - p.px * p.sx * cos(r) + p.py * p.sy * sin(r),
        p.y + p.py - p.px * p.sx * sin(r) - p.py * p.sy * cos(r),
        r,
        p.sx,
        p.sy,
      );
    }
    if (t === "mirror") {
      if (p.keepOriginal) push(0, 0);
      if (p.axis !== "Y") push(2 * p.px, 0, 0, -1, 1);
      if (p.axis !== "X") push(0, 2 * p.py, 0, 1, -1);
      if (p.axis === "both") push(2 * p.px, 2 * p.py, 0, -1, -1);
    }
    if (t === "gridArray")
      for (let j = 0; j < p.rows; j++)
        for (let i = 0; i < p.cols; i++)
          push(
            (i - (p.cols - 1) / 2 + (j % 2) * p.stagger) * p.spacingX,
            (j - (p.rows - 1) / 2) * p.spacingY,
          );
    for (let i = 0; i < p.count; i++) {
      if (t === "linearArray") {
        let k = i - (p.centred ? (p.count - 1) / 2 : 0);
        push(k * p.dx, k * p.dy);
      }
      if (t === "radialArray") {
        let r =
          (p.phase + (p.arc * i) / max(1, p.count - (p.arc === 360 ? 0 : 1))) *
          D;
        push(
          p.radius * cos(r),
          p.radius * sin(r),
          p.orient === "fixed" ? 0 : r + (p.orient === "tangent" ? PI / 2 : 0),
        );
      }
      if (t === "scatter") {
        let u = (k) => rand(s + i * 11 + k),
          mix = (k, j) => p[k + "Min"] + (p[k + "Max"] - p[k + "Min"]) * u(j),
          r = p.radius * (p.mode === "cluster" ? u(5) : 1),
          a = u(0) * 2 * PI,
          b = sqrt(u(1)),
          z = mix("size", 2);
        push(
          r * (p.zone === "disk" ? cos(a) * b : 2 * u(0) - 1),
          r * (p.zone === "disk" ? sin(a) * b : 2 * u(1) - 1),
          mix("angle", 3) * D,
          z,
          z,
          mix("intensity", 4),
        );
      }
    }
    return list;
  }
  function run(n, t, p, s, A) {
    let N = n * n,
      H = n / 2,
      O = new Float32Array(N),
      r = p.angle * D,
      c = cos(r),
      b = sin(r);
    function read(x, y) {
      return x < 0 || y < 0 || x >= n || y >= n ? 0 : A[y * n + x];
    }
    function sample(x, y) {
      let u = x * H + H - 0.5,
        v = H - 0.5 - y * H,
        i = floor(u),
        j = floor(v);
      u -= i;
      v -= j;
      return (
        (read(i, j) * (1 - u) + read(i + 1, j) * u) * (1 - v) +
        (read(i, j + 1) * (1 - u) + read(i + 1, j + 1) * u) * v
      );
    }
    if (
      [
        "transform",
        "linearArray",
        "gridArray",
        "radialArray",
        "scatter",
        "mirror",
      ].includes(t)
    ) {
      let X = 0,
        Y = 0;
      for (let k = 0; k < N; k++)
        if (A[k]) {
          X = max(X, abs((k % n) - H + 0.5) + 1);
          Y = max(Y, abs(floor(k / n) - H + 0.5) + 1);
        }
      let cost = 0;
      for (let [x, y, C, B, a, d, w] of instances(t, p, s)) {
        let h = abs(X * C * a) + abs(Y * B * d),
          v = abs(X * B * a) + abs(Y * C * d),
          l = max(0, floor((1 + x) * H - h)),
          R = min(n, Math.ceil((1 + x) * H + h)),
          U = max(0, floor((1 - y) * H - v)),
          V = min(n, Math.ceil((1 - y) * H + v));
        cost += max(0, R - l) * max(0, V - U);
        if (cost > 350e6)
          throw Error(
            "Trop de copies superposées. Réduisez la taille ou le nombre.",
          );
        for (let j = U; j < V; j++)
          for (let i = l; i < R; i++) {
            let u = (i + 0.5) / H - 1 - x,
              z = 1 - (j + 0.5) / H - y,
              k = j * n + i;
            O[k] = max(
              O[k],
              sample((u * C + z * B) / a, (z * C - u * B) / d) * w,
            );
          }
      }
      return O;
    }
    if (t === "bevel" || t === "dome") {
      for (let i = 0; i < N; i++) {
        let x = i % n,
          y = floor(i / n);
        O[i] = A[i] < p.threshold ? 0 : min(x + 1, y + 1, n - x, n - y);
      }
      for (let dir of [1, -1])
        for (let i = dir === 1 ? 0 : N - 1; i >= 0 && i < N; i += dir) {
          if (i % n && i % n < n - 1 && i >= n && i < N - n) {
            let j = i - dir * n;
            O[i] = min(
              O[i],
              1 + min(O[i - dir], O[j]),
              1.414214 + min(O[j - 1], O[j + 1]),
            );
          }
        }
      for (let i = 0; i < N; i++) {
        let u = p.width ? cl((O[i] - 0.5) / (p.width * H)) : A[i];
        O[i] =
          t === "dome"
            ? pow(u, p.exponent)
            : (p.curve === "smooth" ? smooth(u) : u) * p.top;
      }
      return O;
    }
    // Shear along the dominant axis, integrate each line, then undo the shear.
    // Two rolling scanlines keep scratch memory proportional to image width.
    if(t==="directionalBlur"){
      if(!p.distance)return A.slice()
      const horizontal=abs(c)>=abs(b), slope=horizontal?-b/c:-c/b
      const half=p.distance*H*max(abs(c),abs(b))/2
      if(modern&&half<.5){
        let t=4*half*half
        for(let i=0;i<N;i++){
          let x=(i%n+.5)/H-1,y=1-(floor(i/n)+.5)/H,dx=c*p.distance*.25,dy=b*p.distance*.25
          O[i]=A[i]*(1-t)+t*.5*(sample(x-dx,y-dy)+sample(x+dx,y+dy))
        }
        return O
      }
      const delta=Array.from({length:n},(_,i)=>slope*(i-H+.5))
      const idx=(i,j)=>horizontal?j*n+i:i*n+j
      const row=new Float64Array(n+1)
      const integral=x=>{x=max(0,min(n,x));let j=floor(x);return j===n?row[n]:row[j]+(x-j)*(row[j+1]-row[j])}
      const extra=Math.ceil(abs(slope)*H)
      for(let j=-extra;j<n+extra;j++){
        for(let i=0;i<n;i++){
          let y=j+delta[i], l=floor(y), f=y-l
          row[i+1]=row[i]+(l>=0&&l<n?A[idx(i,l)]*(1-f):0)+(l>=-1&&l<n-1?A[idx(i,l+1)]*f:0)
        }
        for(let i=0;i<n;i++){
          let y=j+delta[i], l=floor(y), f=y-l
          let value=cl((integral(i+.5+half)-integral(i+.5-half))/(2*half))
          if(l>=0&&l<n)O[idx(i,l)]+=value*(1-f)
          if(l>=-1&&l<n-1)O[idx(i,l+1)]+=value*f
        }
      }
      return O
    }
    // Cache the seed points, including a two-cell halo for boundary pixels.
    let sites,side
    if(t==="voronoi"){
      side=p.frequency+4
      sites=Array.from({length:side*side},(_,i)=>{
        let a=i%side-2,h=floor(i/side)-2,key=s+a*17389+h*39133
        return [a+.5+(rand(key)-.5)*p.jitter,h+.5+(rand(key+1)-.5)*p.jitter,rand(key+2)]
      })
    }
    if (["blur", "erode", "dilate"].includes(t)) {
      let blur = t === "blur",
        sig = H * p.sigma,
        m = blur ? Math.ceil(3 * sig) : Math.round(p.radius * H);
      if (!m) return A;
      if(modern&&(!blur||m>10)){
        const q=new Int32Array(n)
        const widths=blur?Array.from({length:3},(_,i)=>{let r=floor((sqrt(4*sig*sig+1)-1)/2);return r+(i<Math.round((3*sig*sig-r*(r+1)*3)/(2*r+2))?1:0)}):[m]
        for(let radius of widths)for(let step of [1,n]){
          O=new Float32Array(N)
          for(let j=0;j<n;j++){
            let off=step===1?j*n:j,total=0,start=0,end=0
            for(let i=-radius;i<n;i++){
              let h=i+radius
              if(h<n){
                let z=A[off+h*step]
                if(blur)total+=z
                else{while(end>start&&(t==='erode'?A[off+q[end-1]*step]>=z:A[off+q[end-1]*step]<=z))end--;q[end++]=h}
              }
              if(i<0)continue
              if(blur){if(i>radius)total-=A[off+(i-radius-1)*step];O[off+i*step]=cl(total/(2*radius+1))}
              else{if(q[start]<i-radius)start++;O[off+i*step]=t==='erode'&&(i<radius||h>=n)?0:A[off+q[start]*step]}
            }
          }
          A=O
        }
        return A
      }
      let weights = [],
        sum = 0;
      for (let k = -m; k <= m; k++) {
        let a = Math.exp((-k * k) / (2 * sig * sig));
        weights.push(a);
        sum += a;
      }
      for (let step of [1, n]) {
        O = new Float32Array(N);
        for (let j = 0; j < n; j++) {
          let off = step === 1 ? j * n : j;
          for (let i = 0; i < n; i++) {
            let v = t === "erode" && i >= m && i + m < n ? 1 : 0;
            for (let k = max(-m, -i); k <= min(m, n - 1 - i); k++) {
              let z = A[off + (i + k) * step];
              v = blur
                ? v + z * weights[k + m]
                : t === "erode"
                  ? min(v, z)
                  : max(v, z);
            }
            O[off + i * step] = blur ? v / sum : v;
          }
        }
        A = O;
      }
      return O;
    }
    for (let k = 0; k < N; k++) {
      let x = ((k % n) + 0.5) / H - 1 - (p.x || 0),
        y = 1 - (floor(k / n) + 0.5) / H - (p.y || 0),
        u = x * c + y * b,
        v = y * c - x * b,
        g = A ? A[k] : 0,
        d,
        z;
      switch (t) {
        case "bitmap": z=0;break;
        case "star": {
          let h=PI/p.tips,a=Math.atan2(u,v)
          a=abs(a-2*h*Math.round(a/(2*h)))
          let radius=sqrt(x*x+y*y), X=radius*cos(a)-p.radius,Y=radius*sin(a)
          let dx=p.radius*(p.innerRatio*cos(h)-1),dy=p.radius*p.innerRatio*sin(h)
          let f=cl((X*dx+Y*dy)/(dx*dx+dy*dy))
          d=sqrt((X-f*dx)**2+(Y-f*dy)**2)*(dx*Y-dy*X>=0?-1:1)
          break
        }
        case "voronoi": {
          let X=(x+1)*p.frequency/2,Y=(y+1)*p.frequency/2
          let a=floor(X),h=floor(Y),best=Infinity,next=Infinity,id
          for(let j=h;j<=h+4;j++)for(let i=a;i<=a+4;i++){
            let point=sites[j*side+i],dist=(X-point[0])**2+(Y-point[1])**2
            if(dist<best){next=best;best=dist;id=point[2]}
            else if(dist<next)next=dist
          }
          let edge=cl(.5+(p.seam-sqrt(next)+sqrt(best))*n/(2*p.frequency))
          z=p.pattern==="cells"?id*(1-edge):p.pattern==="distance"?1-sqrt(best):edge
          break
        }
        case "circle":
          d = sqrt(x * x + y * y) - p.radius;
          break;
        case "ellipse":
          d = (sqrt((x / p.rx) ** 2 + (y / p.ry) ** 2) - 1) * min(p.rx, p.ry);
          break;
        case "roundedRect":
          u = abs(x) - p.width / 2 + p.round;
          v = abs(y) - p.height / 2 + p.round;
          d =
            sqrt(max(u, 0) ** 2 + max(v, 0) ** 2) + min(0, max(u, v)) - p.round;
          break;
        case "polygon": {
          let h = (2 * PI) / p.sides,
            a = Math.atan2(v, u);
          d =
            sqrt(x * x + y * y) * cos(a - h * Math.round(a / h)) -
            p.radius * cos(h / 2);
          break;
        }
        case "ring":
          d = abs(sqrt(x * x + y * y) - p.radius) - p.width / 2;
          break;
        case "capsule":
          d = sqrt(max(0, abs(u) - p.length / 2) ** 2 + v * v) - p.radius;
          break;
        case "linearGradient":
          z = 0.5 + u / p.width;
          break;
        case "radialGradient":
          z = pow(cl(1 - sqrt(x * x + y * y) / p.radius), p.exponent);
          break;
        case "noise":
          z = noise(x, y, p, s);
          break;
        case "noiseWarp":
          z = sample(
            x + p.strength * (2 * noise(x, y, p, s) - 1),
            y + p.strength * (2 * noise(x, y, p, s + 7141) - 1),
          );
          break;
        case "twist": {
          let a = r * cl(1 - sqrt(x * x + y * y) / p.radius) ** 2;
          z = sample(x * cos(a) + y * sin(a), y * cos(a) - x * sin(a));
          break;
        }
        case "posterize":
          z = Math.round(g * (p.steps - 1)) / (p.steps - 1);
          break;
        case "noiseMultiply":
          z = g * (1 - p.amount + p.amount * noise(x, y, p, s));
          break;
        case "invert":
          z = g + (1 - 2 * g) * p.amount;
          break;
        case "threshold":
          z = p.softness
            ? smooth(cl(0.5 + (g - p.cutoff) / p.softness))
            : +(g >= p.cutoff);
          break;
        case "levels":
          z =
            p.outBlack +
            (p.outWhite - p.outBlack) *
              pow(cl((g - p.inBlack) / (p.inWhite - p.inBlack)), 1 / p.gamma);
          break;
        case "falloff":
          x /= p.shape === "circle" ? 1 : p.aspect;
          z =
            g *
            (1 -
              smooth(
                cl(
                  ((p.shape === "rect"
                    ? max(abs(x), abs(y))
                    : sqrt(x * x + y * y)) -
                    p.inner) /
                    (p.outer - p.inner),
                ),
              ));
          break;
        default:
          throw Error(t);
      }
      O[k] = cl(d === undefined ? z : 0.5 - H * d);
    }
    return O;
  }
  const blends = {
    max,
    add: (a, b) => min(1, a + b),
    subtract: (a, b) => max(0, a - b),
    multiply: (a, b) => a * b,
    min,
    replace: (a, b) => b,
    screen: (a, b) => 1 - (1 - a) * (1 - b),
    difference: (a, b) => abs(a - b),
  };
  let cache = new Map(),
    hits = 0;
  function render(P, n, progress = () => {}) {
    if(modern&&P.algorithmVersion===1)return (legacy??=engine(1)).render(P,n,progress)
    let B = new Float32Array(n * n);
    for (let [index, L] of P.layers.entries()) {
      if (!L.visible) continue;
      let A,
        key = JSON.stringify([P.seed, n, L.randomKey || L.id]);
      let stack=[L.source,...L.modifiers]
      if(L.source.type==='bitmap'){
        stack=L.modifiers
        const {w,h,data}=L.source.asset,q=L.source.params
        key+=JSON.stringify([L.source.id,q,data.length,data.slice(0,90)])
        const raw=atob(data),scale=max(w,h)/n
        A=new Float32Array(n*n)
        const read=(x,y)=>{if(x<0||x>=w||y<0||y>=h)return 0;let k=2*(y*w+x);return (raw.charCodeAt(k)*256+raw.charCodeAt(k+1))/65535}
        for(let i=0;i<A.length;i++){
          let x=(i%n+.5-n*(1+q.x)/2)*scale/q.sx+w/2-.5,y=(floor(i/n)+.5-n*(1-q.y)/2)*scale/q.sy+h/2-.5
          let u=floor(x),v=floor(y);x-=u;y-=v
          A[i]=(read(u,v)*(1-x)+read(u+1,v)*x)*(1-y)+(read(u,v+1)*(1-x)+read(u+1,v+1)*x)*y
        }
      }
      if(plantSources.includes(L.source.type)){
        let growth=L.modifiers.filter(m=>plantMods.includes(m.type))
        stack=L.modifiers.filter(m=>!plantMods.includes(m.type))
        key+=JSON.stringify([L.source,growth])
        A=cache.get(key)
        if(!A){
          A=vegetation(n,L.source,growth,[P.seed,L.randomKey||L.id])
          if(n<=512){cache.set(key,A);if(cache.size>42)cache.delete(cache.keys().next().value)}
        }
      }
      if(modern){
        const fused=[]
        const shift=m=>m?.type==='transform'&&m.params.angle===0&&m.params.sx===1&&m.params.sy===1
        for(let m of stack.filter(m=>m.enabled!==false)){
          let last=fused.at(-1)
          if(shift(last)&&shift(m))fused[fused.length-1]={...m,params:{...m.params,x:m.params.x+last.params.x,y:m.params.y+last.params.y}}
          else fused.push(m)
        }
        stack=fused
      }
      for (let m of stack) {
        if (m.enabled === false) continue;
        key += JSON.stringify(m);
        if (L.source.type!=="bitmap"&&cache.has(key)) {
          A = cache.get(key);
          hits++;
          continue;
        }
        let p = modern&&m.type==="transform"?m.params:params(m.type, m.params);
        A = run(
          n,
          m.type,
          p,
          hash(
            [
              P.seed,
              L.randomKey || L.id,
              m.randomKey || m.id,
              p.seed,
              p.localSeed,
            ].join("/"),
          ),
          A,
        );
        if (n <= 512&&L.source.type!=="bitmap") {
          cache.set(key, A);
          if (cache.size > 42) cache.delete(cache.keys().next().value);
        }
      }
      let f = blends[L.blend];
      for (let i = 0; i < B.length; i++)
        B[i] += L.opacity * (f(B[i], A[i]) - B[i]);
      progress(.85*(index + 1) / P.layers.length);
    }
    for (let m of P.globalModifiers || [])
      if (m.enabled)
        B = run(n, m.type, params(m.type, m.params), hash(modern?[P.seed,"global",m.randomKey||m.id,m.params.seed,m.params.localSeed].join("/"):P.seed+m.id), B);
    if(modern&&P.periodic){
      // Crossfade opposite half-period offsets. Values and slopes meet at each wrap.
      let result=new Float32Array(n*n),h=n/2
      for(let y=0;y<n;y++)for(let x=0;x<n;x++){
        let u=smooth(abs((x+.5)/h-1)),v=smooth(abs((y+.5)/h-1)),X=(x+h)%n,Y=(y+h)%n
        result[y*n+x]=(1-v)*((1-u)*B[y*n+x]+u*B[y*n+X])+v*((1-u)*B[Y*n+x]+u*B[Y*n+X])
      }
      B=result
    }
    if(modern&&P.fit&&!P.periodic){
      let lo=n,hi=-1,top=n,bottom=-1
      for(let i=0;i<B.length;i++)if(B[i]>1/65535){lo=min(lo,i%n);hi=max(hi,i%n);top=min(top,floor(i/n));bottom=max(bottom,floor(i/n))}
      if(hi>=0){let s=(1-P.fit/100*2)*n/max(hi-lo+1,bottom-top+1)
      B=run(n,"transform",{...params("transform"),sx:s,sy:s,x:(1-(lo+hi+1)/n)*s,y:((top+bottom+1)/n-1)*s},0,B)}
    }
    progress(1);
    return B;
  }
  return {
    plantSources,plantMods,render,
    S,
    M,
    params,
    range,
    instances,
    run,
    blends,
    hits: () => hits,
  };
}
