const fs=require('node:fs')
const code=['engine','projects','png'].map(k=>fs.readFileSync('dist/'+k+'.js','utf8')).join('\n')
new Function('fs',code+`
;(async()=>{
fs.mkdirSync('Splines',{recursive:true})
for(const p of presets.filter(p=>p.group==='Splines')){
let a=E.render(p,2048)
for(let [dir,b,inv] of [['Painter',16,false],['Photoshop',8,true]]){
fs.mkdirSync('Splines/'+dir,{recursive:true})
let file=await png(a,2048,b,inv)
fs.writeFileSync('Splines/'+dir+'/'+p.name+'.png',Buffer.from(await file.arrayBuffer()))
}
console.log(p.name)
}
})()`)(fs)
