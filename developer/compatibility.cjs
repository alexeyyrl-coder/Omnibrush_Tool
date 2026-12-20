const fs=require('node:fs'),crypto=require('node:crypto');
function load(dir){return new Function(['engine','projects'].map(x=>fs.readFileSync(dir+'/dist/'+x+'.js','utf8')).join('\n')+'\nreturn {engine,E,presets,check} ')()}
const old=load('legacy'),cur=load('.');
const hash=a=>crypto.createHash('sha256').update(Buffer.from(a.buffer,a.byteOffset,a.byteLength)).digest('hex')
const rows=[];
for(let p of cur.presets){let file='recipes/'+p.name+'.omnibrush.json',disk=cur.check(JSON.parse(fs.readFileSync(file,'utf8')));let original=cur.E.render(p,128),again=cur.E.render(disk,128),fresh=cur.engine().render(disk,128);let q=old.presets.find(x=>x.name===p.name);let sameOld=q?hash(old.E.render(q,128))===hash(cur.E.render(cur.check(structuredClone(q)),128)):null; rows.push({name:p.name,recipeMatch:hash(original)===hash(again),freshMatch:hash(original)===hash(fresh),sameOld})}
console.log(JSON.stringify(rows,null,2))
