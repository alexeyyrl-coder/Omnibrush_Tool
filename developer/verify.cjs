const fs=require('node:fs'),assert=require('node:assert/strict')
const code=['engine','projects','png','assets'].map(k=>fs.readFileSync('dist/'+k+'.js','utf8')).join('\n')
new Function('fs','assert',code+`
;(async()=>{
let c=C(.55),base=project('base',L(c)),shift=project('shift',L(c,op('transform',{x:1.75}),op('transform',{x:-1.75})))
assert.deepEqual(E.render(base,128),E.render(shift,128));console.log('translations OK')
let ramp=Float32Array.from({length:65536},(_,i)=>i/65535)
let file=await png(ramp,256,16,false)
let asset=await imageAsset(file,'gray'),p=check(project('bitmap',L({...op('bitmap'),asset})))
assert.deepEqual(E.render(p,256),ramp);console.log('65,536 gray levels OK')
let bad=new Uint8Array(await file.arrayBuffer());bad[65]^=1;await assert.rejects(imageAsset(new Blob([bad]),'gray'))
for(let inv of [false,true])fs.writeFileSync('/tmp/gray'+inv+'.tif',Buffer.from(await tiff(ramp,256,inv).arrayBuffer()))
for(let i of [30,36])for(let n of [256,512,2048]){
 let a=E.render(presets[i],n),stack=new Uint32Array(a.length),k=1
 a[0]=1
 function visit(i){if(a[i]===0){a[i]=1;stack[k++]=i}}
 while(k){let j=stack[--k];if(j%n)visit(j-1);if(j%n<n-1)visit(j+1);visit(j-n);visit(j+n)}
 let holes=a.reduce((s,v)=>s+(v===0),0);console.log(presets[i].name,n,holes);assert.equal(holes,0)
}
let u=project('noise',L(op('noise')));u.periodic=true
let a=E.render(u,512);assert(a.every(Number.isFinite))
console.log('edge blend OK')
})()`)(fs,assert)
