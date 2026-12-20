const fs=require('node:fs'),crypto=require('node:crypto'),zlib=require('node:zlib');
const source=['engine','projects','png'].map(k=>fs.readFileSync('dist/'+k+'.js','utf8')).join('\n');
eval(source+`
const out=[]; const test=(name,fn)=>{try{let v=fn();out.push({name,pass:!!v?.ok,...v})}catch(e){out.push({name,pass:false,error:e.message})}}
const eq=(a,b)=>a.length===b.length&&a.every((v,i)=>v===b[i]);
const meanDiff=(a,b)=>a.reduce((s,v,i)=>s+Math.abs(v-b[i]),0)/a.length;
const img=(type,p={},mods=[],n=128)=>E.render(project('probe',{...L({...op(type,p),id:'s'},...mods.map((x,i)=>({...x,id:'m'+i}))),id:'l'}),n);
const base=E.run(128,'circle',params('circle',{radius:.55}),0);
const run=(t,p,A=base,n=128)=>E.run(n,t,params(t,p),333,A);
test('Réversibilité translation hors cadre',()=>{let a=run('transform',{x:1.75}),b=run('transform',{x:-1.75},a);return {ok:eq(b,base),originalMax:Math.max(...base),afterMax:Math.max(...b),mae:meanDiff(base,b)}})
test('Polygon angle zéro : rayon maximal sur le cadran',()=>{let a=img('polygon',{sides:4,radius:.8});let pixel=(x,y)=>a[(Math.floor((1-y)*64))*128+Math.floor((1+x)*64)];return{ok:pixel(.7,0)>.5,axial:pixel(.7,0),diagonal:pixel(.5,.5),note:'radius convention to clarify; polygon normals currently rotated relative to star'}})
test('Directional blur infinitésimal neutre (diagonale)',()=>{let a=run('directionalBlur',{distance:.000001,angle:45});return {ok:meanDiff(a,base)<1e-5,mae:meanDiff(a,base),maxDiff:a.reduce((m,v,i)=>Math.max(m,Math.abs(v-base[i])),0)}})
test('Directional blur symétrie 180°',()=>{let a=run('directionalBlur',{distance:.3,angle:28}),b=run('directionalBlur',{distance:.3,angle:-152});return{ok:meanDiff(a,b)<1e-6,mae:meanDiff(a,b)}})
test('Voronoi seed fixe, déterminisme',()=>{let a=img('voronoi',{seed:42});return{ok:eq(a,img('voronoi',{seed:42}))}})
test('Global seed noiseMultiply',()=>{let p=project('probe',L(C(.5)));p.globalModifiers=[op('noiseMultiply',{seed:1,amount:1})];let a=E.render(p,128);p.globalModifiers[0].params.seed=2;return{ok:!eq(a,E.render(p,128))}})
test('Global localSeed scatter',()=>{let p=project('probe',L(C(.1)));p.globalModifiers=[op('scatter',{localSeed:1})];let a=E.render(p,128);p.globalModifiers[0].params.localSeed=2;return{ok:!eq(a,E.render(p,128))}})
test('Validation ID source absent',()=>{let p=project('probe',L(C(.5)));delete p.layers[0].source.id;try{check(p);return{ok:false}}catch(e){return{ok:true}}})
test('Validation ID source en collision',()=>{let p=project('probe',L(C(.5),B(.1)));p.layers[0].source.id=p.layers[0].modifiers[0].id;try{check(p);return{ok:false}}catch(e){return{ok:true}}})
test('Validation profil inventé',()=>{let p=project('probe',L(C(.5)));p.exportProfile.target='abc';p.exportProfile.invert='false';p.exportProfile.format='abc';try{check(p);return{ok:false}}catch(e){return{ok:true}}})
test('Validation primitive params null',()=>{let p=project('probe',L(C(.5)));p.layers[0].source.params=null;try{check(p);return{ok:false}}catch(e){return{ok:true,error:e.message}}})
test('Validation clé aléatoire invalide',()=>{let p=project('probe',L(C(.5)));p.layers[0].randomKey={bad:1};try{check(p);return{ok:false}}catch(e){return{ok:true}}})
test('Bevel propagation sur bord gauche',()=>{let A=new Float32Array(128*128);for(let y=44;y<84;y++)for(let x=0;x<5;x++)A[y*128+x]=1;let a=run('bevel',{width:.3},A);return{ok:a[64*128]<=.05,left:a[64*128],next:a[64*128+1],note:'see side propagation and border policy'}})
test('Premier calque Multiply',()=>{let p=project('probe',{...L(C(.5)),blend:'multiply'});return{ok:E.render(p,128).some(x=>x>0),note:'mathematical zero-on-black, UX warning needed'}})
test('Arc 0 et count>1',()=>{let p=params('radialArray',{count:8,arc:0});let a=E.instances('radialArray',p,123);return{ok:true,unique:new Set(a.map(JSON.stringify)).size}})
test('Star innerRatio=1, radius: filled center',()=>({ok:img('star',{innerRatio:1})[64*128+64]>.99}))
test('Range input constraints finite defaults',()=>{let count=0;for(let [t,o] of Object.entries({...S,...M}))for(let [k,d] of Object.entries(o.params)){let r=range(t,k);if(typeof d==='number'&&(d<r[0]||d>r[1]))throw Error(t+' '+k+' default '+d+' range '+r);count++}return{ok:true,count}})
for(let profile of ['oval','lance','lobed','needle'])test('Leaf teeth '+profile,()=>{let a=img('leaf',{profile,teeth:0}),b=img('leaf',{profile,teeth:.45});return{ok:!eq(a,b),mae:meanDiff(a,b),conditional:profile!=='oval'}})
test('Leaf Clump variations (spread=0/base=0)',()=>{let a=img('leaf',{},[op('clump',{shoots:1,spread:0,base:0,variation:0})]),b=img('leaf',{},[op('clump',{shoots:1,spread:0,base:0,variation:1})]);return{ok:!eq(a,b),mae:meanDiff(a,b)}})
const sweep=[];
for(let [type,def] of Object.entries({...S,...M})){
 const isSource=!!S[type],isPlant=E.plantSources.includes(type),growth=E.plantMods.includes(type);
 const p=params(type);
 const get=(q)=>isSource?img(type,q,[],96):growth?img('spline',{},[{...op(type,q),id:'m'}],96):E.run(96,type,params(type,q),123,E.run(96,'ellipse',params('ellipse',{rx:.41,ry:.2}),1));
 let a=get(p);
 for(let [k,v] of Object.entries(p)){
  let r=range(type,k),alts=typeof v==='boolean'?[!v]:typeof v==='string'?r.filter(x=>x!==v):[r[0],r[1]].filter(x=>x!==v);
  let rows=[];
  for(let alt of alts){try{let b=get({...p,[k]:alt});rows.push({value:alt,finite:b.every(Number.isFinite),min:b.reduce((m,x)=>Math.min(m,x),1),max:b.reduce((m,x)=>Math.max(m,x),0),mae:meanDiff(a,b)})}catch(e){rows.push({value:alt,error:e.message})}}
  sweep.push({type,param:k,default:v,results:rows})
 }
}
fs.writeFileSync('probe.json',JSON.stringify({out,sweep},null,2));console.log(JSON.stringify(out,null,2));console.log('SWEEP',sweep.length,'cases',sweep.reduce((s,x)=>s+x.results.length,0));
`);
