const fs=require('node:fs'), {performance}=require('node:perf_hooks'),cp=require('node:child_process');
const code=['engine','projects','png'].map(k=>fs.readFileSync('dist/'+k+'.js','utf8')).join('\n');
if(process.argv[2]==='one'){
 new Function('fs',code+`
 (async()=>{let i=+process.argv[3],n=+process.argv[4],p=presets[i],t=performance.now(),a=E.render(p,n),ms=performance.now()-t;
 let min=1,max=0,nonzero=0,edge=0,invalid=0,sum=0;
 for(let k=0;k<a.length;k++){let v=a[k];if(!Number.isFinite(v)||v<0||v>1)invalid++;min=Math.min(min,v);max=Math.max(max,v);sum+=v;if(v>1/255){nonzero++;if(k%n<2||k%n>=n-2||k<2*n||k>=n*(n-2))edge++}}
 if(n===512){fs.mkdirSync('gallery',{recursive:true});fs.writeFileSync('gallery/'+i+'.png',Buffer.from(await (await png(a,n,8,false)).arrayBuffer()))}
 console.log(JSON.stringify({i,name:p.name,group:p.group,n,ms:Math.round(ms),min,max,coverage:nonzero/a.length,edge,invalid,mean:sum/a.length}))})().catch(e=>{console.log(JSON.stringify({i:+process.argv[3],n:+process.argv[4],error:e.message}));process.exitCode=2})
 `)(fs)
}else{
 const n=+process.argv[2],list=process.argv.slice(3).length?process.argv.slice(3).map(Number):Array.from({length:60},(_,i)=>i);
 for(let i of list){let r=cp.spawnSync(process.execPath,[__filename,'one',i,n],{encoding:'utf8',timeout:n===4096?25000:18000});console.log(r.stdout?.trim()||JSON.stringify({i,n,error:r.error?.code||'exit '+r.status,stderr:r.stderr?.slice(0,200)}))}
}
