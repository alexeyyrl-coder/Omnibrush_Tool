const fs=require('node:fs');eval(['engine','projects'].map(x=>fs.readFileSync('dist/'+x+'.js','utf8')).join('\n')+`
const out=[]; const eq=(a,b)=>a.every((x,i)=>x===b[i]);
for(let p of presets){
const a=E.render(p,96), fresh=engine(),tests=[];
for(let [li,l]of p.layers.entries()){
 let q=structuredClone(p);q.layers[li].visible=false;let r=structuredClone(p);r.layers.splice(li,1);
 tests.push({type:'hide',li,pass:eq(fresh.render(q,96),fresh.render(r,96))})
 for(let [mi,m]of l.modifiers.entries()){
  let q=structuredClone(p),r=structuredClone(p);q.layers[li].modifiers[mi].enabled=false;r.layers[li].modifiers.splice(mi,1);
  let b=fresh.render(q,96);tests.push({type:'bypass',li,mi,modifier:m.type,pass:eq(b,fresh.render(r,96)),changes:!eq(a,b)})
 }
}
out.push({name:p.name,tests})
}
fs.writeFileSync('invariants.json',JSON.stringify(out,null,2))
console.log('cases',out.flatMap(x=>x.tests).length,'fail',out.flatMap(x=>x.tests).filter(x=>!x.pass).length,'bypass unchanged',out.flatMap(x=>x.tests).filter(x=>x.type==='bypass'&&!x.changes).length)
`)
