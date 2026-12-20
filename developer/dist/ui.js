(function () {
  const $ = (id) => document.getElementById(id),
    el = (tag, cls = "", txt = "") => {
      let a = document.createElement(tag);
      a.className = cls;
      a.textContent = tr(txt);
      return a;
    },
    btn = (label, fn, cls = "", title = label) => {
      let b = el("button", cls, label);
      b.onclick = (e) => {
        e.stopPropagation();
        fn(e);
      };
      b.title = tr(title);
      return b;
    },
    copy = structuredClone;
  for (let i = 0; i < 10; i++)
    $("logo").innerHTML +=
      '<ellipse cx="0" cy="-7.6" rx="2.1" ry="7" transform="rotate(' +
      36 * i +
      ')" fill="#75edcd"/>';
  let doc = copy(presets[27]),
    sel = 0,
    historyStack = [],
    future = [],
    view = "alpha",
    lib = true,
    expanded = new Set([doc.layers[0].modifiers[0].id]),
    nt;
  function toast(t) {
    $("note").hidden = false;
    $("note").textContent = tr(t);
    clearTimeout(nt);
    nt = setTimeout(() => ($("note").hidden = true), 3600);
  }
  function dialog(t) {
    let a = $("modal");a.className="";a.onclose=null;
    a.replaceChildren();
    let h = el("div", "line");
    h.append(
      el("h2", "space", t),
      btn("✕", () => a.close(),"closeDialog","Fermer"),
    );
    a.append(h);h.lastChild.setAttribute("aria-label",tr("Fermer"));
    a.showModal();
    return a;
  }
  let popup=null
  function dismiss(focus=false){
    if(!popup)return
    let {anchor,list}=popup
    popup=null;list.remove();anchor.setAttribute('aria-expanded','false')
    if(focus)anchor.focus({preventScroll:true})
  }
  function optionsButton(arr,i,isLayer){
    let anchor=btn('•••',()=>actions(arr,i,isLayer,anchor),'more','Options')
    anchor.setAttribute('aria-haspopup','menu')
    anchor.setAttribute('aria-expanded','false')
    anchor.setAttribute('aria-label','Options · '+tr(arr[i].name||M[arr[i].type]?.label||''))
    return anchor
  }
  function menu(anchor,items){
    if(popup?.anchor===anchor)return dismiss(true)
    dismiss()
    const list=el('div','contextList')
    list.setAttribute('role','menu');list.setAttribute('aria-label',anchor.getAttribute('aria-label'))
    for(let [k,fn,disabled] of items){
      let b=btn(k,()=>{dismiss(true);fn()},k==='Supprimer'?'danger':'')
      b.disabled=!!disabled;b.setAttribute('role','menuitem');list.append(b)
    }
    document.body.append(list);popup={list,anchor};anchor.setAttribute('aria-expanded','true')
    let r=anchor.getBoundingClientRect()
    list.style.left=Math.max(6,Math.min(innerWidth-6,r.right)-list.offsetWidth)+'px'
    list.style.top=Math.max(6,r.bottom+list.offsetHeight+12<innerHeight?r.bottom+5:r.top-list.offsetHeight-5)+'px'
    let choices=[...list.querySelectorAll('button:enabled')]
    list.onkeydown=e=>{
      if(e.key==='Escape'){e.preventDefault();dismiss(true);return}
      let i=choices.indexOf(document.activeElement)
      let dest={Home:0,End:choices.length-1,ArrowDown:(i+1)%choices.length,ArrowUp:(i+choices.length-1)%choices.length}[e.key]
      if(dest!=null){e.preventDefault();choices[dest].focus()}
    }
    choices[0].focus({preventScroll:true})
  }
  for(let event of ['pointerdown','focusin'])document.addEventListener(event,e=>{
    if(popup&&!popup.list.contains(e.target)&&!popup.anchor.contains(e.target))dismiss()
  },true)
  window.addEventListener('resize',()=>dismiss())
  document.addEventListener('scroll',e=>{if(popup&&e.target!==popup.list)dismiss()},true)
  function worker() {
    let url = URL.createObjectURL(
      new Blob(
        [
          engine.toString(),
          png.toString(),tiff.toString(),
          `
const e=engine()
onmessage=async({data:{p,n,id,profile,compareId,drag,epoch}})=>{
try{
let a=e.render(p,n,v=>{if(profile)postMessage({progress:v})})
if(profile)postMessage({file:profile.format==="tiff"?tiff(a,n,profile.invert):await png(a,n,profile.bitDepth,profile.invert)})
else {
let before
if(compareId){
for(let l of p.layers)for(let m of l.modifiers)if(m.id===compareId)m.enabled=false
before=e.render(p,n)
}
postMessage({id,n,a,before,compareId,drag,epoch},before?[a.buffer,before.buffer]:[a.buffer])
}
}catch(err){postMessage({error:err.message,id})}}
`,
        ],
        { type: "text/javascript" },
      ),
    );
    let w = new Worker(url);
    URL.revokeObjectURL(url);
    return w;
  }
  const lang=(en,fr)=>language==='en'?en:fr
  let watchdog,started=0
  function failWorker(){
    clearTimeout(watchdog);w.terminate();w=worker();configure();busy=false
    if(pending)dispatch()
    else{$('state').textContent=lang('Preview failed • retry','Erreur • réessayer');$('state').onclick=()=>preview()}
  }
  let w = worker(),
    rev = 0,
    busy = false,
    pending,
    latest,
    timer,
    zoom = 1,
    panX = 0,
    panY = 0;
  function paint(c, a, n, mode) {
    c.width = c.height = n;
    let ctx = c.getContext("2d"),
      im = ctx.createImageData(n, n);
    for (let i = 0; i < a.length; i++) {
      let v = mode==="tile"?a[(Math.floor(i/n)*3%n)*n+(i%n*3%n)]:a[i];
      if (mode === "negative") v = 1 - v;
      if (mode === "relief") {
        let x = ((i%n===n-1 ? 0 : a[i+1]) - (i%n===0 ? 0 : a[i-1])) * n * 0.045,
          y = ((a[i + n] || 0) - (a[i - n] || 0)) * n * 0.045;
        v =
          0.15 +
          0.85 *
            Math.max(
              0,
              (0.59 + 0.47 * x + 0.65 * y) / Math.sqrt(1 + x * x + y * y),
            );
      }
      im.data.fill(Math.round(255 * v), i * 4, i * 4 + 3);
      im.data[i * 4 + 3] = 255;
    }
    ctx.putImageData(im, 0, 0);
  }
  function display() {
    if (latest) {
      let {a,before,n,compareId}=latest
if(before&&compareId===compare){
 if(compareMode==='before')a=before
 if(compareMode==='delta')a=a.map((v,i)=>Math.min(1,Math.abs(v-before[i])*4))
}
paint($("canvas"),a,n,compare&&compareMode==='delta'?'alpha':view);
      fitFrame();
    }
  }
  function dispatch() {
    if (!busy && pending) {
      busy = true;
      started=performance.now();watchdog=setTimeout(failWorker,30000);w.postMessage(pending);
      pending = null;
    }
  }
  let epoch=0
  function preview(drag = false) {
    if(!drag)epoch++
    if(busy&&performance.now()-started>450){clearTimeout(watchdog);w.terminate();w=worker();configure();busy=false}
    $('state').onclick=null
    $('test').disabled=true
    clearTimeout(timer);
    let p=doc,l=doc.layers[sel]
if(solo&&l)p={...doc,fit:0,periodic:false,layers:[{...l,visible:true,opacity:1,blend:'max'}],globalModifiers:[]}
if(tool==='curve'&&l)p={...doc,fit:0,periodic:false,layers:[{...l,visible:true,opacity:1,blend:'max',modifiers:[]}],globalModifiers:[]}
pending = { p,compareId:tool==='curve'?null:compare,drag,epoch,id: ++rev, n: drag ? 256 : doc.canvas.previewSize };
    $("state").textContent = tr("Calcul…");
    dispatch();
    if (drag) timer = setTimeout(() => preview(), 140);
  }
  function configure(){
  w.onerror=w.onmessageerror=failWorker
  w.onmessage = ({ data: r }) => {
    clearTimeout(watchdog);busy=false
    if(r.id===rev){
      if (r.error) {
        toast(r.error);
        $("state").textContent = tr("Erreur");
      } else {
        latest = r;
if(r.before&&compare===r.compareId){
let changed=0
for(let i=0;i<r.a.length;i++)if(Math.abs(r.a[i]-r.before[i])>=1/255)changed++
$('diff').textContent=stat=changed?(100*changed/r.a.length).toFixed(2)+' %':tr('Aucun changement visible')
}
        display();
        $("state").textContent = (tool==='curve'?lang('Source • ','Source • '):r.drag?lang('Draft • ','Brouillon • '):'')+r.n + " × " + r.n + " px";
        $('test').disabled=r.drag||solo||tool==='curve';
      }
    }
    dispatch();
  };
  }
  configure()
  const thumbs=worker(), jobs=new Map(),thumbCache=new Map()
  let job=0,activeThumb=false
  function pump(){
    if(activeThumb)return
    for(let [id,item] of jobs){
      if(!item.c.isConnected){jobs.delete(id);continue}
      activeThumb=true;thumbs.postMessage({id,p:item.p,n:item.n});break
    }
  }
  thumbs.onmessage=({data:r})=>{
    const item=jobs.get(r.id);jobs.delete(r.id);activeThumb=false
    if(item&&!r.error){
      if(thumbCache.size>180)thumbCache.delete(thumbCache.keys().next().value)
      if(item.key)thumbCache.set(item.key,r.a);paint(item.c,r.a,r.n)
    }
    pump()
  }
  function thumbnail(c,p,n){
    const key=p.layers.some(l=>l.source.asset)?null:JSON.stringify([p,n])
    if(thumbCache.has(key))return paint(c,thumbCache.get(key),n)
    c.width=c.height=n;jobs.set(++job,{c,p:copy(p),n,key});queueMicrotask(pump)
  }
  function fitFrame() {
    let s = $("stage"),
      a =
        Math.max(50, Math.min(s.clientWidth - 64, s.clientHeight - 103)) * zoom;
    Object.assign($("frame").style, {
      width: a + "px",
      height: a + "px",
      transform:
        "translate(calc(-50% + " +
        panX +
        "px),calc(-50% + " +
        (panY - 18) +
        "px))",
    });
    $("one").textContent = Math.round((a / doc.canvas.previewSize) * 100) + "%";
  }
  function scale(k) {
    zoom = Math.min(12, Math.max(0.15, zoom * k));
    fitFrame();
  }
  $("stage").onwheel = (e) => {
    e.preventDefault();
    scale(e.deltaY > 0 ? 0.88 : 1.13);
  };

let solo=false,compare=null,compareMode='after',tool='move',gesture
const isPlant=l=>E.plantSources.includes(l?.source.type)
const growth=m=>E.plantMods.includes(m.type)
function boundary(arr){let i=arr.findIndex(m=>!growth(m));return i===-1?arr.length:i}
function insertModifier(t){
if(tool==="curve")setTool("move");mode="stack";let l=doc.layers[sel],a=l.modifiers
if(a.length>=48)return toast("Limite atteinte")
let m=fresh(t);m.id=uid()
act(()=>{
if(growth(m)){
a.splice(boundary(a),0,m)
compare=null
}else{a.push(m);compare=m.id}
stat='';compareMode='after'
expanded.add(m.id)
})
$('right').querySelectorAll('.effect')[a.indexOf(m)]?.scrollIntoView({block:'nearest'})
}
function handles(){
let l=doc.layers[sel],box=$('handles'),use=isPlant(l)
$('curveTool').hidden=!use
box.hidden=!use||tool!=='curve'
if(box.hidden)return
let p=l.source.params,points=[0,1,2,3].map(i=>[(1+p['x'+i])*50,(1-p['y'+i])*50])
box.innerHTML='<svg viewBox="0 0 100 100"><path stroke="#eee" stroke-dasharray="1 1" d="M'+points[0]+' L'+points[1]+' M'+points[2]+' L'+points[3]+'"/><path stroke="#75edcd" d="M'+points[0]+' C'+points.slice(1).join(' ')+'"/></svg>'
points.forEach(([x,y],i)=>{
let h=btn('',()=>{},'handle '+(i===0||i===3?'end':''),'P'+i)
h.dataset.point=i;h.style.left=x+'%';h.style.top=y+'%'
h.setAttribute('aria-label',tr('Courbe')+' P'+i)
h.onkeydown=e=>{
if(!e.key.startsWith('Arrow'))return
e.preventDefault()
let axis=['ArrowUp','ArrowDown'].includes(e.key)?'y':'x'
act(()=>p[axis+i]+=(['ArrowUp','ArrowRight'].includes(e.key)?1:-1)*(e.shiftKey?.05:.01))
box.querySelectorAll('button')[i]?.focus()
}
box.append(h)
})
}
$('curveTool').onclick=()=>setTool(tool==='curve'?'move':'curve')

function setTool(t){
if(t==='curve'&&!isPlant(doc.layers[sel]))t='move'

let changed=tool!==t;tool=t;if(changed){compare=null;solo=false;comparison(doc.layers[sel]);preview()}handles();$('right').querySelector('.grow button')?.classList.toggle('accent',tool==='curve')
for(let k of ['move','pan','curve'])$(k+'Tool').className=t===k?'accent':''
$('stage').style.cursor=t==='move'?'move':'grab'
}
$('moveTool').onclick=()=>setTool('move')
$('panTool').onclick=()=>setTool('pan')
$('stage').onpointerdown=e=>{
let l=doc.layers[sel],move=tool==='move'&&l&&!e.button&&e.target===$('canvas')
if(move&&!l.visible&&!solo)return toast('Calque masqué')
gesture={x:e.clientX,y:e.clientY,move,l,panX,panY,point:e.target.dataset.point}
$('stage').setPointerCapture(e.pointerId)
}
$('stage').onpointermove=e=>{
let g=gesture
if(!g||!$('stage').hasPointerCapture(e.pointerId))return
let dx=e.clientX-g.x,dy=e.clientY-g.y
if(g.point!=null){
let p=g.l.source.params,r=$('frame').getBoundingClientRect()
if(!g.edited){mark();g.edited=true}
p['x'+g.point]=Math.max(-1,Math.min(1,2*(e.clientX-r.left)/r.width-1))
p['y'+g.point]=Math.max(-1,Math.min(1,1-2*(e.clientY-r.top)/r.height))
handles();preview(true);return
}
if(!g.move){panX=g.panX+dx;panY=g.panY+dy;fitFrame();return}
if(!g.m){
if(Math.abs(dx)+Math.abs(dy)<3)return
let a=g.l.modifiers,m=a.at(-1)
if(m?.type!=='transform'||!m.enabled){
if(a.length>=48)return toast('Limite atteinte')
mark();m=op('transform');m.id=uid();a.push(m)
}else mark()
g.m=m;g.start={...m.params};expanded.add(m.id)
}
let u=2/$('frame').getBoundingClientRect().width
g.m.params=params('transform',{...g.start,x:g.start.x+dx*u,y:g.start.y-dy*u})
preview(true)
}
$('stage').onlostpointercapture=()=>{if(gesture?.m||gesture?.edited)refresh();gesture=null}
  $("fit").onclick = () => {
    panX = panY = 0;
    zoom = 1;
    fitFrame();
  };
  $("one").onclick = () => {
    let s = $("stage");
    zoom =
      doc.canvas.previewSize /
      Math.max(50, Math.min(s.clientWidth - 64, s.clientHeight - 103));
    fitFrame();
  };
  $("plus").onclick = () => scale(1.25);
  $("minus").onclick = () => scale(0.8);
  window.onresize = fitFrame;
  for (let k of ["alpha", "relief", "negative","tile"])
    $(k).onclick = () => {
      $(view).className = "";
      view = k;
      $(k).className = "active";
      display();
    };
  function snapshot() {
    return copy({ doc, sel });
  }
  function mark() {
    historyStack.push(snapshot());
    while(historyStack.length > (doc.layers.some(l=>l.source.asset)?8:80)) historyStack.shift();
    future = [];
  }
  function act(f) {
    const before=JSON.stringify(doc),oldFuture=future;mark();
    f();if(JSON.stringify(doc)===before){historyStack.pop();future=oldFuture}
    refresh();
  }
  function restore(a, b) {
    if (!a.length) return;
    b.push(snapshot());
    ({ doc, sel } = a.pop());solo=false;compare=null;tool="move";
    refresh();
  }
  $("undo").onclick = () => restore(historyStack, future);
  $("redo").onclick = () => restore(future, historyStack);
  function replace(p,force=false) {
    if(dirty()&&!force){
      let d=dialog(lang('Save changes first?','Enregistrer les modifications ?'))
      d.className='decision'
      let buttons=el('div','decisionButtons')
      buttons.append(btn('Annuler',()=>d.close(),'secondary'),
        btn(lang('Discard changes','Abandonner les modifications'),()=>{d.close();replace(p,true)},'danger'),
        btn(lang('Save & continue','Enregistrer et continuer'),()=>{$('save').click();d.close();replace(p,true)},'primary'))
      let title=el('strong','docLabel');title.textContent=doc.name
      d.append(title,el('p','',lang('Save a project file to keep these edits.','Enregistrez le projet pour conserver vos modifications.')),buttons)
      buttons.firstChild.focus();return
    }
    mode='quick';tool='move';view='alpha';$('alpha').click();$('right').scrollTop=0
    saved=JSON.stringify(p)

    act(() => {
      doc = copy(p);solo=false;compare=null;
      sel = doc.name === "Rosace solaire" ? 1 : doc.layers.length - 1;
      sel = Math.min(sel, doc.layers.length - 1);
      expanded = new Set(doc.layers[sel]?.modifiers.slice(-1).map((m) => m.id));
      $("fit").click();
    });
  }
  function uid() {
    return crypto.randomUUID();
  }
  function newLayer(t) {
    if (doc.layers.length >= 64) return toast("Limite de 64 calques");
    act(() => {
      mode="stack";let l = L(op(t));l.source.id=uid();
      l.id = uid();
      doc.layers.push(l);
      sel = doc.layers.length - 1;
      expanded.add(l.id);
    });
  }
  function pixels(){return doc.layers.reduce((n,l)=>n+(l.source.asset?l.source.asset.w*l.source.asset.h:0),0)}
  $('image').onclick=()=>{
    if(doc.algorithmVersion===1)return toast(lang('Upgrade legacy rendering first','Migrez le rendu en 0.5'))
    if(doc.layers.length>=64)return toast('Limite atteinte')
    let d=dialog(lang('Add image layer','Ajouter une image')),input=el('input'),channel='gray',msg=el('p','warn')
    input.type='file';input.accept='image/png,image/jpeg'
    let choice=select([lang('Luminance','Luminance'),'Alpha'],'Luminance',v=>channel=v==='Alpha'?'alpha':'gray')
    d.append(el('p','','PNG 8/16 gray · JPEG · 4 MP'),input,choice,msg,btn(lang('Add image','Ajouter'),async e=>{
      let f=input.files[0];if(!f)return
      e.target.disabled=true
      try{
        let asset=await imageAsset(f,channel)
        if(!d.open||!input.isConnected)return
        if(pixels()+asset.w*asset.h>4194304)throw Error('4 MP max')
        d.close();act(()=>{let l=L({...op('bitmap'),asset,id:uid()});l.id=uid();l.name=f.name;sel=doc.layers.push(l)-1;mode='quick'})
      }catch(err){msg.textContent=err.message;e.target.disabled=false}
    },'primary'))
  }
  const previews=new Map()
  const sources=Object.keys(S).filter(t=>t!=="bitmap").map(t=>({...project(S[t].label,L(op(t))),group:categories.find(x=>x[1].includes(t))[0]}))
  const normalize=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim().toLowerCase()
  let galleryFrame
  function gallery() {
    cancelAnimationFrame(galleryFrame)
    const items=lib?[...presets,...studio]:sources, queue=[]
    const matches=s=>normalize(s).includes(normalize($('query').value))
    $("library").className = lib ? "active" : "";
    $("sources").className = lib ? "" : "active";
    let group=$('group'),key=group.value
group.replaceChildren(new Option(tr('Toutes les catégories')+' ('+items.length+')',''))
for(let k of new Set(items.map(p=>p.group)))group.add(new Option(tr(k)+' ('+items.filter(p=>p.group===k).length+')',k))
group.value=key; if(group.selectedIndex<0)group.selectedIndex=0
    let a = $("gallery");
    a.replaceChildren();
    a.scrollTop=0
    for (let p of items) {
      if ((group.value && p.group!==group.value)||![p.name,tr(p.name),tr(p.group),...p.layers.flatMap(l=>[l.source,...l.modifiers].flatMap(m=>[m.type,(S[m.type]||M[m.type]).label,tr((S[m.type]||M[m.type]).label)]))].some(matches))continue
      let b = btn(
        "",
        () => (lib ? replace(p) : newLayer(p.layers[0].source.type)),
        lib && !dirty() && doc.name === p.name ? "selected" : "",
      );
      let c = el("canvas");
      b.append(c, tr(p.name));b.dataset.preset=p.name;b.title=(lib?lang('Use preset','Utiliser'):lang('Add layer','Ajouter'))+' · '+tr(p.name);
      a.append(b);
      c.width=c.height=112
      if(previews.has(p))paint(c,previews.get(p),112)
      else queue.push([c,p])
    }
    function drawNext(){
      if(!queue.length)return
      const [c,p]=queue.shift()
      thumbnail(c,p,112)
      if(queue.length)galleryFrame=requestAnimationFrame(drawNext)
    }
    if(queue.length)galleryFrame=requestAnimationFrame(drawNext)
    if (!a.children.length) a.append(tr("Aucun résultat"));
  }
  $("query").oninput = $("group").onchange = gallery;
  for (let k of ["library", "sources"])
    $(k).onclick = () => {
      if(lib!==(k==="library"))$("group").value=""
      lib = k === "library";
      $("query").value = "";
      gallery();
    };
  function choose(table, title, fn) {

let d=dialog(title),search=el('input'),list=el('section')
d.className='picker';search.type='search';search.placeholder=tr('Rechercher…');d.append(search,list)
function filter(){list.replaceChildren()
for(let [group,keys] of categories){
let found=keys.filter(k=>table[k]&&(!E.plantMods.includes(k)||(mode!=='finish'&&isPlant(doc.layers[sel])))&&tr(table[k].label).toLowerCase().includes(search.value.trim().toLowerCase()))
if(!found.length)continue
let grid=el('div','choices')
list.append(el('h3','',group),grid)
for(let k of found){
let b=btn('',()=>{d.close();fn(k)}),c=el('canvas')
let l=table===S?L(op(k)):E.plantMods.includes(k)?L(stem(),fresh(k)):L(op('ellipse',{rx:.26,ry:.14}),op('transform',{x:.12,angle:25}),fresh(k))
thumbnail(c,project('',l),52)
b.append(c,tr(table[k].label));grid.append(b)
}}
if(!list.children.length)list.append(tr('Aucun résultat'))}
search.oninput=filter;filter();search.focus()
}
function fresh(t){
return op(t,({transform:{x:.16},levels:{outWhite:.68},falloff:{inner:.1,outer:.48},mirror:{px:.16},twist:{angle:120},threshold:{softness:.12}})[t])
}
    const fr = {
 tips:'Pointes',innerRatio:'Rayon interne',pattern:'Rendu',jitter:'Irrégularité',seam:'Joint',distance:'Distance',
 thickness:'Épaisseur',taper:'Effilement',breadth:'Largeur du limbe',profile:'Profil',teeth:'Denture',veins:'Nervures',shoots:'Tiges',spread:'Ouverture °',base:'Base',variation:'Variation',branches:'Branches',start:'Début',end:'Fin',reach:'Portée',bend:'Courbure',shrink:'Réduction',paired:'Par paires',density:'Densité',leafSize:'Taille feuille',shade:'Nuances',

    radius: "Rayon",
    width: "Largeur",
    height: "Hauteur",
    sides: "Côtés",
    angle: "Angle °",
    length: "Longueur",
    round: "Arrondi",
    count: "Nombre",
    orient: "Orientation",
    opacity: "Opacité",
    amount: "Quantité",
    strength: "Force",
    seed: "Graine",
    frequency: "Fréquence",
    shape: "Forme",
    inner: "Intérieur",
    outer: "Extérieur",
    curve: "Profil",
    top: "Sommet",
    threshold: "Seuil",
    exponent: "Exposant",
    cols: "Colonnes",
    rows: "Lignes",
    spacingX: "Pas X",
    spacingY: "Pas Y",
    stagger: "Décalage",
    centred: "Centrer",
    keepOriginal: "Conserver",
    axis: "Inverser",
    sizeMin: "Taille min",
    sizeMax: "Taille max",
    localSeed: "Graine",
    angleMin: "Angle min",
    angleMax: "Angle max",
    intensityMin: "Niveau min",
    intensityMax: "Niveau max",
    cutoff: "Seuil",
    softness: "Douceur",
    inBlack: "Noir entrée",
    inWhite: "Blanc entrée",
    outBlack: "Noir sortie",
    outWhite: "Blanc sortie",
    px: "Pivot X",
    py: "Pivot Y",
    sx: "Échelle X",
    sy: "Échelle Y",
    rx: "Rayon X",
    ry: "Rayon Y",
    steps: "Paliers",
  };
  function select(options, value, fn) {
    let a = el("select");
    for (let k of options) a.add(new Option(opt(k), k));
    a.value = value;
    a.onchange = () => fn(a.value);
    return a;
  }
  function field(m, k) {
    let t = m.type,
      p = t ? m.params : m,
      v = p[k],
      q = el("div", "field"),
      r = range(t, k),
      label = el("span", "", fr[k] || k),
      def = t ? (M[t] || S[t]).params[k] : 1;
    label.title = tr("Réinitialiser")+" · " + def;
    label.onclick = () => act(() => (p[k] = def));
    q.append(label);
    if (typeof v === "boolean") {
      let a = el("input");
      a.type = "checkbox";
      a.checked = v;
      a.onchange = () => act(() => (p[k] = a.checked));
      q.append(a);
    } else if (typeof v === "string")
      q.append(select(r, v, (x) => act(() => (p[k] = x))));
    else {
      let a = el("input"),
        b = el("input");
      a.type = "range";
      b.type = "number";
      for (let x of [a, b]) {
        x.min = r[0];
        x.max = r[1];
        x.step = r[2] || 0.001;
        x.value = v;
        x.setAttribute("aria-label", label.textContent);
      }
      let style = () =>
        a.style.setProperty(
          "--pct",
          ((a.value - r[0]) / (r[1] - r[0])) * 100 + "%",
        );
      style();
      let moving = false;
      a.oninput = () => {
        if (!moving) {
          mark();
          moving = true;
        }
        p[k] = +a.value;
        b.value = a.value;
        style();
        handles();preview(true);
      };
      a.onchange = () => {
        moving = false;
        const index=document.activeElement===a?[...$("right").querySelectorAll('input[type=range]')].indexOf(a):-1
        refresh();
        if(index>=0)$("right").querySelectorAll('input[type=range]')[index]?.focus({preventScroll:true})
      };
      b.onchange = () =>
        act(() => {
          p[k] = b.value===""?v:Math.max(r[0], Math.min(r[1], +b.value));
        });
      q.append(a, b);
    }
    return q;
  }
  function move(arr, i, j) {
    if (j < 0 || j >= arr.length || i === j) return;
if(arr!==doc.layers&&growth(arr[i])!==growth(arr[j]))return toast('Les effets de croissance précèdent les filtres.')
    act(() => {
      let active = doc.layers[sel];
      arr.splice(j, 0, arr.splice(i, 1)[0]);
      sel = doc.layers.indexOf(active);
    });
let rows=document.querySelectorAll(arr===doc.layers?'.layer':'.card.effect')
rows[arr===doc.layers?arr.length-1-j:j]?.scrollIntoView({block:'nearest'})

  }
  let drag,marker
  function clearMarker(){
    marker?.classList.remove('insertAbove','insertBelow')
    marker=null
  }
  function endSort(){
    clearMarker();drag?.row.classList.remove('dragSource');drag=null
  }
  function destination(arr,from,index,above){
    // Layers display in reverse document order. Effects display in evaluation order.
    let gap=index+Number(arr===doc.layers?above:!above)
    let target=gap-Number(from<gap)
    if(target===from||target<0||target>=arr.length)return -1
    if(arr!==doc.layers&&growth(arr[from])!==growth(arr[target]))return -1
    return target
  }
  function sortable(row,arr,i){
    row.draggable=true
    const grip=el('span','grip','⠿')
    grip.title=lang('Drag to reorder','Glisser pour déplacer')
    row.prepend(grip)
    row.sortInfo={arr,i}
    // Pointer capture keeps a handle drag alive even between adjacent rows.
    grip.onpointerdown=e=>{
      if(!e.isPrimary||e.button!==0)return
      e.preventDefault();e.stopPropagation()
      dismiss();endSort();row.draggable=false
      grip.setPointerCapture(e.pointerId)
      let moved=false,target=-1,frame=0,last=e
      function locate(){
        frame=0;clearMarker();target=-1
        const pane=$('right'),bounds=pane.getBoundingClientRect()
        let x=last.clientX,y=last.clientY
        if(x<bounds.left||x>bounds.right)return
        let delta=y<bounds.top+55?-8:y>bounds.bottom-24?8:0
        if(delta){let t=pane.scrollTop;pane.scrollTop+=delta;if(t!==pane.scrollTop)frame=requestAnimationFrame(locate)}
        let item=document.elementFromPoint(x,y)?.closest('.layer,.effect')
        if(item?.classList.contains('effect'))item=item.querySelector('.top')
        if(item?.sortInfo?.arr!==arr)return
        let r=item.getBoundingClientRect(),above=y<r.top+r.height/2
        target=destination(arr,i,item.sortInfo.i,above)
        if(target>=0){marker=item;item.classList.add(above?'insertAbove':'insertBelow')}
      }
      grip.onpointermove=ev=>{
        if(!moved&&Math.hypot(ev.clientX-e.clientX,ev.clientY-e.clientY)<4)return
        moved=true;last=ev;drag={row,arr,i};row.classList.add('dragSource')
        cancelAnimationFrame(frame);locate()
      }
      function finish(ev){
        if(ev.type==='pointerup'&&moved){last=ev;cancelAnimationFrame(frame);locate()}
        cancelAnimationFrame(frame);row.draggable=true;endSort()
        grip.onpointermove=grip.onpointerup=grip.onpointercancel=grip.onlostpointercapture=null
        if(ev.type==='pointerup'&&moved&&target>=0)move(arr,i,target)
      }
      grip.onpointerup=grip.onpointercancel=grip.onlostpointercapture=finish
    }
    grip.onclick=e=>e.stopPropagation()
    row.ondragstart=e=>{
      if(e.target.closest('select,input')){e.preventDefault();return}
      dismiss();drag={arr,i,row};e.dataTransfer.effectAllowed='move'
      e.dataTransfer.setData('text/plain',String(i))
      requestAnimationFrame(()=>{if(drag?.row===row)row.classList.add('dragSource')})
    }
    const position=e=>{
      clearMarker()
      if(drag?.arr!==arr)return -1
      const r=row.getBoundingClientRect(),above=e.clientY<r.top+r.height/2
      let target=destination(arr,drag.i,i,above)
      if(target>=0){
        marker=row;row.classList.add(above?'insertAbove':'insertBelow')
        e.preventDefault();e.dataTransfer.dropEffect='move'
      }
      return target
    }
    row.ondragover=position
    row.ondragleave=e=>{if(marker===row&&!row.contains(e.relatedTarget))clearMarker()}
    row.ondrop=e=>{
      let target=position(e),from=drag?.i
      endSort();if(target>=0)move(arr,from,target)
    }
    row.ondragend=endSort
  }
  document.addEventListener('dragend',endSort)
  function blendControl(v,index){
    const selectMode=select(Object.keys(E.blends),v.blend,value=>{
      act(()=>v.blend=value)
      document.querySelectorAll('.blendMode')[doc.layers.length-1-index]?.focus({preventScroll:true})
    })
    selectMode.className='blendMode'
    selectMode.title=lang('Blend mode','Mode de fusion')+' · '+tr(v.name)+' · '+opt(v.blend)
    selectMode.setAttribute('aria-label',selectMode.title)
    selectMode.onclick=e=>e.stopPropagation()
    selectMode.onpointerdown=e=>e.stopPropagation()
    return selectMode
  }
  function duplicate(o) {
    let a = copy(o);
    for (let z of [a, ...(a.source?[a.source]:[]), ...(a.modifiers || [])]) {
      z.randomKey ??= z.id;
      z.id = uid();
    }
    return a;
  }
  function heading(t, b) {
    let a = el("div", "line heading");
    a.append(el("h3", "", t), b);
    return a;
  }
  function actions(arr, i, layerMode,anchor) {
    let a = arr[i],
      dir = layerMode ? 1 : -1;
    let list = [
      ["Monter", () => move(arr, i, i + dir)],
      ["Descendre", () => move(arr, i, i - dir)],
      [
        "Dupliquer",
        () => {
          if(layerMode&&a.source.asset&&pixels()+a.source.asset.w*a.source.asset.h>4194304)return toast("4 MP max");if (arr.length >= (layerMode ? 64 : 48))
            return toast("Limite atteinte");
          act(() => {
            arr.splice(i + 1, 0, duplicate(a));
            if (layerMode) sel = i + 1;
          });
        },
      ],
      [
        "Renommer",
        () => {
          let d = dialog("Renommer"),
            input = el("input");
          input.value = a.name || M[a.type].label;
          let ok = btn(
            "Valider",
            () => {
              d.close();
              act(() => (a.name = input.value.trim() || "Sans titre"));
            },
            "primary",
          );
          input.onkeydown = (e) => {
            if (e.key === "Enter") ok.click();
          };
          d.append(input, ok);
          input.select();
        },
      ],
      [
        "Supprimer",
        () =>
          act(() => {
            if(layerMode&&i<sel)sel--;arr.splice(i, 1);
            if (layerMode) sel = Math.min(sel, arr.length - 1);
          }),
      ],
    ];
    if (!layerMode)
      list.push([
        "Réinitialiser",
        () => act(() => (a.params = params(a.type))),
      ]);
    for(let k=0;k<2;k++){
      let neighbor=arr[i+(k===0?dir:-dir)]
      list[k][2]=!neighbor||(!layerMode&&growth(a)!==growth(neighbor))
    }
    menu(anchor,list);
  }

function arrows(row,arr,i,dir){
for(let [label,k,title] of [['↑',dir,'Monter'],['↓',-dir,'Descendre']]){
let b=btn(label,()=>move(arr,i,i+k),'arrow',title)
b.disabled=i+k<0||i+k>=arr.length||(arr!==doc.layers&&growth(arr[i])!==growth(arr[i+k]));b.setAttribute('aria-label',tr(title));row.append(b)
}}
function eye(on,fn,title){
let b=btn('',fn,'eye',title)
b.setAttribute('aria-label',tr(title));b.setAttribute('aria-pressed',String(on))
b.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M2 12Q12 -3 22 12Q12 27 2 12Z"/><circle cx="12" cy="12" r="3"/>'+(on?'':'<path d="M2 2L22 22"/>')+'</svg>'
return b}
function comparison(l){
let a=$('compare'),m=l?.modifiers.find(x=>x.id===compare&&x.enabled)
a.replaceChildren();if(!m)compare=null
a.hidden=!compare&&!solo
if(solo)a.append(btn('◉ '+tr('Calque isolé')+' ×',()=>{solo=false;refresh()},'accent'))
if(!m)return
for(let [k,label] of [['before','Avant'],['after','Après'],['delta','Écart']]){
let b=btn(label,()=>{compareMode=k;comparison(l);display();if(latest?.before)$('diff').textContent=stat},k===compareMode?'accent':'')
a.append(b)}
let info=el("span","small");info.title=language==="en"?"Pixels changed by at least 1 gray level out of 255. Difference is amplified ×4.":"Pixels modifiés d’au moins un niveau sur 255. Écart amplifié ×4.";info.id='diff';info.textContent=stat
a.append(info,btn('✕',()=>{compare=null;refresh()},'', 'Fermer'))
}
let stat=''
function panel() {
    dismiss();
    let a = $("right"),
      l = doc.layers[sel],
      scroll = a.scrollTop;
    if(!l)solo=false
    if(tool==='curve'){compare=null;solo=false}
    comparison(l)
    a.replaceChildren(
      heading(
        tr("Calques")+" · " + doc.layers.length,
        btn(
          "＋ Ajouter",
          () => choose(S, "Ajouter un calque", newLayer),
          "accent",
        ),
      ),
    );
    inspector(a,l)
    if(mode!=='stack')return
    for (let i = doc.layers.length - 1; i >= 0; i--) {
      let v = doc.layers[i],
        row = el(
          "div",
          "line layer" +
            (i === sel ? " selected" : "") +
            (v.visible ? "" : " off"),
        ),
        c = el("canvas");
      row.onclick = () => {
        sel = i;
        refresh();
      };
      sortable(row, doc.layers, i);
      thumbnail(c,{...doc,fit:0,periodic:false,layers:[{...v,visible:true,opacity:1,blend:"max"}],globalModifiers:[]},48)
      row.append(
        eye(v.visible,()=>act(()=>v.visible=!v.visible),v.visible?'Masquer':'Afficher'),
        c,
        btn(v.name,row.onclick,"truncate"),
        blendControl(v,i),
        optionsButton(doc.layers,i,true),
      );
      arrows(row,doc.layers,i,1);a.append(row);
    }
    if (!l) return;
    if(['min','multiply','subtract'].includes(doc.layers.find(x=>x.visible)?.blend))a.append(el('p','warn',lang('Bottom layer blends against black. Try Max.','Le fond est noir. Essayez Max sur le premier calque.')))
    let blend = el("div", "line blend");
    blend.append(

      field(l, "opacity"),
    );
    blend.append(btn(solo?'◉':'◎',()=>{solo=!solo;refresh()},solo?'accent':'',solo?'Tous les calques':'Isoler'))
a.append(blend);
if(!l.visible&&!solo)a.append(el('div','warn','Calque masqué'))
    function card(m, i) {
      let src = i < 0,
        id = src ? l.id : m.id,
        open = expanded.has(id),
        box = el("div", "card" + (m.enabled === false ? " off" : "")),
        head = el("div", "line top");
      if (!src) {
        sortable(head, l.modifiers, i);
        box.classList.add('effect')
head.append(eye(m.enabled,()=>act(()=>m.enabled=!m.enabled),m.enabled?'Désactiver':'Activer'))
      }
      head.append(
        btn(
          (open ? "⌄  " : "›  ") + (m.name || tr((src ? S : M)[m.type].label)),
          () => {
            if (open) expanded.delete(id);
            else expanded.add(id);
            panel();
          },
          "truncate",
        ),
      );
      if (src)
        head.append(
          btn(
            "Remplacer",
            () =>
              choose(S, "Remplacer la primitive", (t) =>
                act(() => {
if(isPlant(l)&&!E.plantSources.includes(t)&&l.modifiers.some(growth)){
toast(language==='en'?'Remove growth modifiers before switching to a geometric source.':'Retirez les effets de croissance avant de changer de famille.');return
}
l.source=op(t);l.source.id=uid();l.name=S[t].label;expanded.add(l.id)
}),
              ),
            "small",
          ),
          btn(
            "↺",
            () => act(() => (m.params = params(m.type))),
            "",
            "Réinitialiser",
          ),
        );
      else
        head.append(
          optionsButton(l.modifiers,i,false),
        );
      if(!src){
let test=btn('◧',()=>{compare=compare===id?null:id;stat='';compareMode='after';refresh()},compare===id?'accent':'','Voir l’effet sur le rendu')
test.disabled=!m.enabled;test.setAttribute('aria-label',tr('Comparer'));head.insertBefore(test,head.lastChild)
arrows(head,l.modifiers,i,-1)
if(compare===id)box.classList.add('comparing')
}
box.append(head);
if(!src&&!m.enabled&&open)box.append(el('div','warn','Effet désactivé'))
      if (open) {
        let f = el("div", "fields");
        for (let k of Object.keys(m.params)) if(relevant(m,k)&&!(k==="seam"&&m.params.pattern==="distance")&&!/^[xy][0-3]$/.test(k)) f.append(field(m, k));
if(src&&isPlant(l)){
let details=el('details');details.append(el('summary','','Poignées'))
for(let k of Object.keys(m.params))if(/^[xy][0-3]$/.test(k))details.append(field(m,k))
details.append(btn('Réinitialiser la courbe',()=>act(()=>{for(let k in m.params)if(/^[xy][0-3]$/.test(k))m.params[k]=S[m.type].params[k]})))
f.append(details)
}
        box.append(f);
      }
      a.append(box);
    }
    a.append(heading("Primitive", el("span")));
    card(l.source, -1);
if(isPlant(l)){
let quick=el('div','grow')
quick.append(btn('Courbe',()=>setTool(tool==='curve'?'move':'curve'),tool==='curve'?'accent':'','Modifier les quatre points de Bézier'))
for(let k of E.plantMods)quick.append(btn('＋ '+tr(M[k].label),()=>insertModifier(k)))
a.append(quick)
}
    a.append(
      heading(
        "Modificateurs",
        btn(
          "＋ Ajouter",
          () =>
            choose(M, "Ajouter un modificateur", insertModifier),
          "accent",
        ),
      ),
    );
    l.modifiers.forEach(card);
    a.scrollTop = scroll;
  }
  function refresh() {
    endSort();
    for(let m of doc.globalModifiers)m.params=params(m.type,m.params);for (let l of doc.layers)
      for (let m of [l.source, ...l.modifiers])
        m.params = params(m.type, m.params);
    setTool(tool)
    $("name").value = doc.name;sync();
    $("seed").value = doc.seed;
    $("resolution").value = doc.canvas.previewSize;
    $("undo").disabled = !historyStack.length;
    $("redo").disabled = !future.length;
    for (let b of $("gallery").children)
      b.classList.toggle("selected", lib && b.dataset.preset===doc.name&&!dirty());
    panel();
    preview();
  }
  $("new").onclick = () => replace(project("Sans titre", L(C(0.45))));
  $("name").onchange = (e) =>
    act(() => (doc.name = e.target.value.trim() || "Sans titre"));
  $("seed").onchange = (e) =>
    act(() => (doc.seed = Math.trunc(+e.target.value) || 0));
  $("dice").onclick = () =>
    act(
      () =>
        (doc.seed = crypto.getRandomValues(new Uint32Array(1))[0] % 1000000),
    );
  $("resolution").onchange = (e) =>
    act(() => (doc.canvas.previewSize = +e.target.value));
  function download(file, name) {
    let a = el("a");
    a.href = URL.createObjectURL(file);
    a.download = name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 30000);
  }
  $("save").onclick = () => {saved=JSON.stringify(doc);sync();download(
      new Blob([JSON.stringify(doc, null, 2)], { type: "application/json" }),
      doc.name + ".omnibrush.json",
    );
  };$("open").onclick = () => $("file").click();
  $("file").onchange = async (e) => {
    try {
      let f = e.target.files[0];
      if (!f) return;
      if (f.size > 16e6) throw Error("Fichier trop volumineux");
      replace(check(JSON.parse(await f.text())));
    } catch (err) {
      toast(err.message);
    }
    e.target.value = "";
  };
  $("export").onclick = () => {
    const d=dialog(lang('Export final alpha','Exporter l’alpha final')),p=copy(doc.exportProfile)
    let n=doc.canvas.exportSize,task,closed=false,ready=false
    const targets={painter:'Substance Painter',photoshop:'Photoshop',zbrush:'ZBrush',generic:lang('Generic','Générique')}
    function line(t,x){let l=el('label','',t);l.append(x);d.append(l)}
    const c=el('canvas'),hist=el('canvas'),notice=el('p','warn'),hint=el('p'),name=el('input')
    c.className='proof';hist.width=320;hist.height=36;hist.style.width='100%';d.append(c,hist,notice)
    if(solo||compare||tool==='curve')d.append(el('p','warn',lang('All visible layers, final effects included.','Tous les calques visibles et les effets finaux.')))
    const inv=el('input');inv.type='checkbox';inv.checked=p.invert
    const size=select([512,1024,2048,4096],n,v=>{n=+v;update()}),depth=select([8,16],p.bitDepth,v=>{p.bitDepth=+v;update()})
    line('Profil',select(Object.values(targets),targets[p.target],v=>{
      p.target=Object.keys(targets).find(k=>targets[k]===v)
      n=2048;size.value=n;p.bitDepth=p.target==='photoshop'?8:16;depth.value=p.bitDepth
      inv.checked=p.invert=p.target==='photoshop';update()
    }))
    line('Résolution (px)',size);line('Bits / pixel',depth);line('Inverser les gris',inv)
    name.value=doc.name;line(lang('Filename','Fichier'),name);d.append(hint)
    inv.onchange=()=>{p.invert=inv.checked;update()}
    const go=btn('',()=>{
      if(!ready)return
      const snapshot=copy(doc);snapshot.canvas.exportSize=n;snapshot.exportProfile=copy(p)
      if(doc.canvas.exportSize!==n||JSON.stringify(p)!==JSON.stringify(doc.exportProfile))act(()=>{doc.canvas.exportSize=n;doc.exportProfile=copy(p)})
      task=worker()
      let filename=(name.value.trim()||'alpha').replace(/[^a-zA-Z0-9._À-ž -]/g,'_')+'-'+n+'-'+p.target+'.'+p.format
      d.replaceChildren(el('h2','','Calcul en cours…'),btn('Annuler',()=>{closed=true;task.terminate();d.close()},'primary'))
      task.onmessage=async({data:r})=>{
        if(closed||!d.open)return
        if(r.progress!==undefined){d.firstChild.textContent=r.progress===1?lang('Encoding…','Encodage…'):lang('Rendering ','Calcul ')+Math.round(r.progress*100)+' %';return}
        if(r.error){failure(r.error);return}
        try{
        if(zip.checked){
          d.firstChild.textContent='ZIP…'
          const data=await bundle([[filename,r.file],['recipe.omnibrush.json',new Blob([JSON.stringify(snapshot)])]])
          if(!closed&&d.open)download(data,filename+'.zip')
        }else download(r.file,filename)
        task.terminate();d.close()
        }catch(e){failure(e.message)}
      }
      task.onerror=task.onmessageerror=()=>failure(tr('Échec du rendu'))
      task.postMessage({p:snapshot,n,profile:p})
    },'primary')
    function failure(msg){task?.terminate();d.replaceChildren(el('p','warn',msg),btn('Fermer',()=>d.close()))}
    d.append(btn(lang('Save recipe','Enregistrer la recette'),()=>{
      download(new Blob([JSON.stringify({...doc,canvas:{...doc.canvas,exportSize:n},exportProfile:p})]),doc.name+'.omnibrush.json')
    },'accent'),go)
    let zip=el('input');zip.type='checkbox';zip.onchange=update;line(lang('ZIP with recipe','ZIP avec recette'),zip)
    let a
    function update(){
      let z=p.target==='zbrush',ps=p.target==='photoshop'
      p.format=z?'tiff':'png';depth.disabled=z
      if(z){depth.value=16;p.bitDepth=16}
      size.lastChild.disabled=ps
      if(ps&&n>2500)size.value=n=2048
      go.textContent=lang('Download ','Télécharger ')+(zip.checked?'ZIP · ':'')+p.format.toUpperCase()+' · '+p.bitDepth+' bit'
      hint.textContent=(p.invert?lang('Inverted','Inversé'):lang('Original values','Valeurs originales'))+' · '+(n===4096?lang('64 MiB per buffer','64 Mio par tampon'):n+' × '+n)
      go.disabled=!ready
      if(!a)return
      paint(c,a,256,p.invert?'negative':'alpha')
      let bins=new Uint32Array(64),touch=false
      for(let i=0;i<a.length;i++){let x=i%256,y=i>>8;bins[Math.round((p.invert?1-a[i]:a[i])*63)]++;if((!x||!y||x===255||y===255)&&a[i]>.004)touch=true}
      let ctx=hist.getContext('2d');ctx.clearRect(0,0,320,36);ctx.fillStyle='#75edcd'
      bins.forEach((v,i)=>ctx.fillRect(i*5,36,4,-35*Math.log1p(v)/Math.log1p(Math.max(...bins))))
      notice.textContent=bins.some(v=>v===65536)?lang('Almost uniform alpha','Alpha quasi uniforme'):touch?lang('Content touches the edge','Motif au bord du cadre'):''
    }
    update()
    let checkWorker=worker()
    d.onclose=()=>{if(d.open)return;closed=true;checkWorker.terminate();task?.terminate()}
    checkWorker.onmessage=({data:r})=>{checkWorker.terminate();if(r.error)return failure(r.error);a=r.a;ready=true;update()}
    checkWorker.onerror=()=>failure(tr('Échec du rendu'))
    checkWorker.postMessage({p:doc,n:256})
  };
  document.onkeydown = (e) => {
    if ($("modal").open||popup) return;
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") {
      e.preventDefault();
      $("save").click();
    }
    if(e.target.matches('input:not([type=range]):not([type=checkbox])'))return;
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z") {
      e.preventDefault();
      $(e.shiftKey ? "redo" : "undo").click();
    }
    if (e.key === "Delete" && !e.target.matches("input,select,button") && sel >= 0)
      act(() => {
        doc.layers.splice(sel, 1);
        sel = Math.min(sel, doc.layers.length - 1);
      });
  };

const texts=[]
for(let a of document.querySelectorAll('header button,nav button,footer label,#group option'))for(let n of a.childNodes)if(n.nodeType===3)texts.push([n,n.nodeValue.trim()])
const titles=[...document.querySelectorAll('[title]')].map(a=>[a,a.title])
function locale(){
document.documentElement.lang=language
$('image').textContent=lang('+ Image layer','+ Calque image');$('my').textContent=lang('My brushes','Mes brushes')
$('test').textContent=lang('Test stroke','Tester le trait')
$('test').className='accent'
$('tile').textContent=lang('Repeat','Répéter')
$('tile').title=lang('3 × 3 preview • seams possible','Aperçu 3 × 3 • raccords possibles')
for(let [n,v] of texts)n.nodeValue=tr(v)
for(let [a,v] of titles)a.title=tr(v)
$('name').setAttribute('aria-label',language==='en'?'Project name':'Nom du projet')
$('query').placeholder=tr('Rechercher…')
$('settings').textContent='⚙ '+tr('Paramètres')
$('moveTool').textContent=tr('Déplacer');$('moveTool').title=tr('Déplacer le calque sélectionné')
$('panTool').textContent=tr('Naviguer');$('panTool').title=tr('Déplacer la vue')
$('curveTool').textContent=tr('Courbe');$('curveTool').title=tr('Modifier les quatre points de Bézier')
setTool(tool);gallery();refresh()
}
$('settings').onclick=()=>{
let d=dialog('Paramètres'),line=el('label','', 'Langue')
line.append(select(['English','Français'],language==='en'?'English':'Français',v=>{
language=v==='English'?'en':'fr'
try{localStorage.setItem('omni.lang',language)}catch{}
d.close();locale()
}));d.append(line)}

let mode='quick',saved=JSON.stringify(doc),db,previous=null
const dirty=()=>saved!==JSON.stringify(doc)
function cacheDoc(key,value){
 if(!db)return
 try{let tx=db.transaction('projects','readwrite');tx.onabort=()=>toast(lang('Local storage full. Save a file.','Stockage plein. Enregistrez un fichier.'))
 if(value)tx.objectStore('projects').put(value,key);else tx.objectStore('projects').delete(key)
 }catch{toast(lang('Local save unavailable','Sauvegarde locale indisponible'))}
}
function sync(){
 $('save').textContent=(dirty()?'●  ':'')+tr('Enregistrer')
 if(!db)return
 const value=dirty()?JSON.stringify(doc):null
 if(previous!==value){previous=value;cacheDoc('draft',value?doc:null)}
}
function startDB(){
 const unavailable=()=>toast(lang('Local recovery unavailable. Save a file.','Récupération indisponible. Enregistrez un fichier.'))
 try{
 let r=indexedDB.open('omnibrush-05',1);r.onupgradeneeded=()=>r.result.createObjectStore('projects');r.onerror=unavailable
 r.onsuccess=()=>{
 db=r.result
 let q=db.transaction('projects').objectStore('projects').get('draft')
 q.onsuccess=()=>{if(q.result){
 previous=JSON.stringify(q.result)
 let d=dialog(lang('Recover unsaved work?','Récupérer le brouillon ?'))
 d.className='decision';d.append(el('p','',q.result.name),btn(lang('Discard draft','Supprimer le brouillon'),()=>{previous=null;cacheDoc('draft',null);d.close()},'danger'),btn(lang('Recover','Restaurer'),()=>{d.close();replace(check(q.result),true);saved='';sync()},'primary'))
 }else sync()}
 }
 }catch{unavailable()}
}
window.onbeforeunload=e=>{if(dirty()){e.preventDefault();e.returnValue=true}}
function relevant(m,k){
 let p=m.params
 if(k==='teeth'&&doc.algorithmVersion===1&&p.profile!=='oval')return false
 if(k==='aspect'&&p.shape==='circle'||k==='seam'&&p.pattern==='distance')return false
 if(['gain','octaves','lacunarity'].includes(k)&&p.mode==='value')return false
 if(['px','py'].includes(k)&&m.type==='transform'&&p.angle===0&&p.sx===1&&p.sy===1)return false
 return true
}
function inspector(a,l){
 let tabs=el('nav','tabs')
 for(let [key,en,fr] of [['quick','Quick','Rapide'],['stack','Layers','Calques'],['finish','Finish','Finition']]){
 tabs.append(btn(lang(en,fr)+(key==='finish'&&doc.globalModifiers.length?' •':''),()=>{mode=key;if(key!=='stack'){compare=null;solo=false;tool='move';refresh()}else panel();a.scrollTop=0},mode===key?'active':''))
 }
 a.prepend(tabs)
 if(doc.algorithmVersion===1)tabs.after(btn(lang('Legacy • Upgrade rendering to 0.5','Ancien rendu • Migrer en 0.5'),()=>act(()=>doc.algorithmVersion=2),'accent'))
 if(mode==='stack')return
 a.querySelector('.heading').remove()
 if(mode==='quick'){
 if(!l){a.append(btn('＋ Ajouter',()=>choose(S,'Primitive',newLayer),'accent'));return}
 
 let choice=select(doc.layers.map((v,i)=>(i+1)+' · '+tr(v.name)),(sel+1)+' · '+tr(l.name),v=>{sel=parseInt(v)-1;refresh()})
 choice.style.width='100%'
 a.append(heading('Calques',btn('＋ Ajouter',()=>choose(S,'Primitive',newLayer),'accent')),choice)
 if(!l.visible)a.append(el('p','warn','Calque masqué'))
 let ops=[l.source,...l.modifiers.filter(m=>m.enabled)],seen=new Set(),budget=6
 for(let m of ops){
 if(m.type==='branch'&&seen.has('branch')||budget<=0)continue;seen.add(m.type)
 let keys=Object.keys(m.params).filter(k=>!/^([xy][0-3]?|seed|localSeed|px|py)$/.test(k)&&relevant(m,k))
 if(!keys.length)keys=Object.keys(m.params).filter(k=>relevant(m,k))
 if(!keys.length)continue
 let card=el('section','quickCard')
 card.append(el('h3','',(M[m.type]||S[m.type]).label))
 let important={bitmap:['sx','sy','x','y'],branch:['branches','angle','reach'],foliage:['density','leafSize','shade'],clump:['shoots','spread','variation'],scatter:['count','radius','sizeMax'],transform:['angle','sx','sy'],levels:['inBlack','inWhite','gamma']}
 for(let k of (important[m.type]||keys.slice(0,3)).slice(0,Math.min(budget,ops.length>2?2:4))){card.append(field(m,k));budget--}
 a.append(card)
 }
 if(isPlant(l))a.append(btn('Courbe',()=>setTool(tool==='curve'?'move':'curve'),'accent'))
 a.append(btn(lang('+ Modifier','+ Modificateur'),()=>choose(M,'Modificateurs',insertModifier),'accent'))
 if(ops.some(m=>['scatter','voronoi','noiseMultiply','noiseWarp','noise','clump','branch','foliage'].includes(m.type)))a.append(btn(lang('Variations','Variantes'),variations,'accent'))
 return
 }
 a.append(heading(lang('Final alpha','Alpha final'),btn('＋ Ajouter',()=>choose(M,'Modificateurs',t=>{
 if(E.plantMods.includes(t)||doc.globalModifiers.length>=48)return toast('Limite atteinte')
 act(()=>{let m=fresh(t);m.id=uid();doc.globalModifiers.push(m)})
 }),'accent')))
 if(doc.algorithmVersion===2){
 let repeat=el('input');repeat.type='checkbox';repeat.checked=!!doc.periodic
 repeat.onchange=()=>act(()=>{doc.periodic=repeat.checked;doc.fit=0})
 let label=el('label','pad',lang('Blend tile edges','Fondre les raccords'));label.append(repeat);a.append(label)
 let pad=el('label','pad',lang('Fit & margin','Cadrage et marge'))
 pad.append(select(['Off','2%','5%','10%','15%','20%'],doc.fit?doc.fit+'%':'Off',v=>act(()=>doc.fit=parseInt(v)||0)));if(!doc.periodic)a.append(pad)
 }
 for(let t of ['levels','blur','invert'])a.append(btn('＋ '+tr(M[t].label),()=>{if(doc.globalModifiers.length<48)act(()=>{let m=op(t);m.id=uid();doc.globalModifiers.push(m)})},'accent'))
 doc.globalModifiers.forEach((m,i)=>{
 let box=el('section','quickCard'),h=el('div','line')
 h.append(eye(m.enabled,()=>act(()=>m.enabled=!m.enabled),'Activer'),el('span','space',M[m.type].label))
 arrows(h,doc.globalModifiers,i,-1)
 h.append(btn('×',()=>act(()=>doc.globalModifiers.splice(i,1)),'','Supprimer'));box.append(h)
 for(let k in m.params)if(relevant(m,k))box.append(field(m,k))
 a.append(box)
 })
}
function variations(){
 let d=dialog(lang('Seed variations','Variantes de graine')),grid=el('div','variants');d.append(grid)
 for(let i=0;i<6;i++){
 let p={...doc,seed:(doc.seed+i+1)%1000000},c=el('canvas'),b=btn('',()=>{d.close();act(()=>doc.seed=p.seed)})
 thumbnail(c,p,128);b.append(c,String(p.seed));grid.append(b)
 }
}
$('my').onclick=()=>{
 if(!db)return toast(lang('Storage unavailable','Stockage indisponible'))
 let d=dialog(lang('My brushes','Mes brushes')),list=el('div','variants')
 d.append(btn(lang('Store a copy','Conserver une copie'),()=>{cacheDoc('brush-'+uid(),doc);d.close();$('my').click()},'primary'),list)
 let q=db.transaction('projects').objectStore('projects').openCursor()
 q.onsuccess=()=>{let cursor=q.result;if(!cursor)return
 let key=cursor.key,p=cursor.value
 if(key!=='draft'){
 let b=btn('',()=>{d.close();replace(check(p))}),c=el('canvas'),box=el('div')
 thumbnail(c,p,112);b.append(c,p.name);box.append(b,btn('×',()=>{if(confirm(lang('Remove this copy?','Supprimer la copie ?'))){cacheDoc(key,null);box.remove()}},'','Supprimer'));list.append(box)
 }
 cursor.continue()}
}
$('test').onclick=()=>{
 if(!latest||latest.id!==rev)return
 let d=dialog(lang('Test stroke','Tester le trait'));d.className='stroke'
 let c=el('canvas'),tip=el('canvas'),ctx=c.getContext('2d'),n=latest.n
 c.width=1080;c.height=480;d.append(c)
 paint(tip,latest.a,n)
 let tc=tip.getContext('2d'),im=tc.getImageData(0,0,n,n)
 for(let i=0;i<im.data.length;i+=4){im.data[i+3]=im.data[i];im.data.fill(255,i,i+3)}
 tc.putImageData(im,0,0)
 let path=[],size=105,spacing=.22,flow=.82,follow=true
 function stamp(x,y,r,pressure){
 ctx.save();ctx.translate(x,y);if(follow)ctx.rotate(r);ctx.globalAlpha=flow*pressure;ctx.drawImage(tip,-size/2,-size/2,size,size);ctx.restore()
 }
 let last,rest
 function point(x,y,p=1,start=false){
 if(start||!last){stamp(x,y,0,p);rest=size*spacing}
 else{
 let dx=x-last.x,dy=y-last.y,len=Math.hypot(dx,dy)
 while(rest<=len&&len){stamp(last.x+dx*rest/len,last.y+dy*rest/len,Math.atan2(dy,dx),last.p+(p-last.p)*rest/len);rest+=size*spacing}
 rest-=len
 }
 last={x,y,p}
 }
 function redraw(){ctx.clearRect(0,0,c.width,c.height);last=null;for(let pt of path)point(...pt)}
 function demo(){path=Array.from({length:301},(_,i)=>[120+840*i/300,240+112*Math.sin(2*Math.PI*i/300),1,i===0]);redraw()}
 function draw(e,start){let r=c.getBoundingClientRect(),pt=[(e.clientX-r.left)*c.width/r.width,(e.clientY-r.top)*c.height/r.height,e.pointerType==='pen'?e.pressure:1,start];path.push(pt);point(...pt)}
 c.onpointerdown=e=>{c.setPointerCapture(e.pointerId);draw(e,true)}
 c.onpointermove=e=>{if(c.hasPointerCapture(e.pointerId))draw(e,false)}
 for(let [title,min,max,v,fn] of [[lang('Size','Taille'),12,300,size,x=>size=x],[lang('Spacing %','Espacement %'),4,180,spacing*100,x=>spacing=x/100],[lang('Flow %','Flux %'),1,100,82,x=>flow=x/100]]){
 let label=el('label','',title),r=el('input'),out=el('output','',Math.round(v));Object.assign(r,{type:'range',min,max,value:v})
 r.oninput=()=>{fn(+r.value);out.textContent=r.value;redraw()};label.append(r,out);d.append(label)
 }
 let f=el('input');f.type='checkbox';f.setAttribute('aria-label',lang('Follow stroke','Suivre le trait'));f.checked=follow;f.onchange=()=>{follow=f.checked;redraw()}
 d.append(f,lang(' Follow stroke  ',' Suivre le trait  '),btn(lang('Clear','Effacer'),()=>{path=[];redraw()}),btn(lang('S curve','Courbe S'),demo),btn('↓ '+lang('Export','Exporter'),()=>{$('export').click()},'primary'));demo()
}

locale();startDB();
})();
