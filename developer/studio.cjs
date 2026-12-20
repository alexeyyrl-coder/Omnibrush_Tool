const fs=require('node:fs'),assert=require('node:assert/strict')
new Function('fs','assert',['engine','projects','png','assets'].map(k=>fs.readFileSync('dist/'+k+'.js','utf8')).join('\n')+`
;(async()=>{
let items=[]
for(let p of studio){
check(p);let a=E.render(p,512);assert(a.some(x=>x>.1)&&a.every(x=>x>=0&&x<=1))
console.log(p.name,'OK');let name=p.name.replace(' · ','-');let json=JSON.stringify(p,null,2);fs.writeFileSync('recipes/'+name+'.omnibrush.json',json)
items.push([name+'.png',await png(a,512,16,false)],[name+'.omnibrush.json',new Blob([json])])
}
fs.writeFileSync('Studio.zip',Buffer.from(await (await bundle(items)).arrayBuffer()))
})()`)(fs,assert)
