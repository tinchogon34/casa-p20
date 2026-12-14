// Explorador de las mismas aristas y fichas emitidas por legajo/atlas.py.
const openNetworks=(()=>{
 const d=redesP20,T=THREE,vec=([x,y,z])=>new T.Vector3(x,z,-y),$=id=>document.getElementById(id);
 const dialog=document.createElement('dialog');dialog.id='netView';
 dialog.innerHTML=`<div class="netTop"><b>P20 <span> / </span> Redes 3D</b><span>R04 · Coordinación</span><button id="netClose" aria-label="Cerrar redes">Cerrar ×</button></div>
 <div id="netSpace"><canvas id="netCanvas" aria-label="Instalaciones en tres dimensiones"></canvas><div id="netLabels"></div>
 <div id="netTools"><button id="netIso">3D</button><button id="netPlan">Planta</button><button id="netFront">Frente</button><button id="netSide">Lateral</button><button id="netFit">Centrar</button></div>
 <div id="netHint">Arrastrá para girar · Pellizcá para acercar · Tocá un tramo</div></div>
 <div id="netSideBar">
 <label>Red<select id="netLayer"></select></label>
 <label>Destino<select id="netFloor"><option value="">Todos los niveles</option><option value="1">Planta baja</option><option value="2">Planta alta</option><option value="3">Cubierta</option></select></label>
 <label>Circuito o vía<select id="netCode"></select></label><label>Punto<select id="netEnd"></select></label>
 <form id="netSearch"><input aria-label="Buscar punto o tramo" placeholder="T46, J012, Z0012, estudio…" id="netQuery"><button>Buscar</button></form>
 <div id="netMsg" role="status"></div>
 <div class="netOpts"><label><input id="netHouse" type="checkbox" checked>Muros</label><label><input id="netBoxes" type="checkbox" checked>Registros</label><label><input id="netFeed" type="checkbox" checked>Alimentación</label></div>
 <button class="netStart" id="netReal">Superponer en la casa</button>
 <div id="netInfo"></div><p class="netWarn">Propuesta sin visar. Los cruces, pases, cotas, secciones y protecciones requieren revisión. No ejecutar ni comprar con estos datos.</p></div>`;
 document.body.append(dialog);
 const bar=document.createElement('div');bar.id='netLive';bar.hidden=true;
 bar.innerHTML='<button id="netAgain">Redes 3D</button><button id="netClear">Quitar trazado ×</button>';document.body.append(bar);
 const layer=$('netLayer'),floor=$('netFloor'),code=$('netCode'),end=$('netEnd'),space=$('netSpace'),cv=$('netCanvas'),info=$('netInfo');
 const opt=(sel,name,val)=>sel.add(new Option(name,val));
 opt(layer,'Todas las redes','');for(const [k,[name]] of Object.entries(d.layers))opt(layer,name,k);
 const scene=new T.Scene(),cam=new T.OrthographicCamera(-12,12,12,-12,.01,260);
 const house=new T.Group();scene.add(house);
 let rend,orbit,paths,live,select=[],shown=[],hot='',markers=[],view='iso',start;
 const conflicts=new Map();
 for(const [i,j] of d.crossings){
  for(const [a,b] of [[i,j],[j,i]]){
   if(!conflicts.has(a))conflicts.set(a,[]);
   conflicts.get(a).push(b);
  }
 }
 const target=new T.Vector3(),dir=new T.Vector3(1,.9,1.45);
 const num=x=>x.toFixed(2).replace('.',','),coords=p=>p.map(num).join(' / ');
 function dispose(g){
  if(!g)return;
  g.traverse(o=>{o.geometry?.dispose();o.material?.dispose()});
  g.removeFromParent();
 }
 function buildHouse(){
  const fill=new T.MeshBasicMaterial({color:0x819c95,transparent:true,opacity:.085,depthWrite:false});
  const ink=new T.LineBasicMaterial({color:0x57766e,transparent:true,opacity:.29,depthWrite:false});
  const strokes=[];
  function slab(x,y,w,h,z,d,l){
   if(w<.001||h<.001||d<.001)return;
   const geo=new T.BoxGeometry(w,d,h),obj=new T.Mesh(geo,fill);
   obj.position.set(x+w/2,z+d/2,-y-h/2);obj.userData.level=l;house.add(obj);
   const edge=new T.EdgesGeometry(geo);edge.translate(...obj.position.toArray());
   (strokes[l]??=[]).push(...edge.attributes.position.array);edge.dispose();
  }
  for(const w of d.walls){
   const l=w.z1>=3.3?2:1;
   function wall(a,b,z,h){
    if(w.dir==='x')slab(a,w.c-w.t/2,b-a,w.t,z,h-z,l);
    else slab(w.c-w.t/2,a,w.t,b-a,z,h-z,l);
   }
   let prev=w.a;
   for(const [a,b,z,h] of w.ops){
    wall(prev,a,w.z1,w.z2);wall(a,b,w.z1,z);wall(a,b,h,w.z2);prev=b;
   }
   wall(prev,w.b,w.z1,w.z2);
  }
  for(const [x,y,w,h,z,l] of [[0,0,17.21,30.38,-.12,1],[8.2,21,4.6,4,-1,1],[9,3,5.2,5.6,0,1],[5,11,7.85,3.45,.05,1],[5,11,7.85,3.45,3.24,2],[1,3.5,8,7.5,6.13,3]])slab(x,y,w,h,z,.11,l);
  for(const [x,y,b,c] of d.floors[1])slab(x,y,b-x,c-y,3.17,.18,2);
  strokes.forEach((arr,l)=>{
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(arr,3));
   const line=new T.LineSegments(g,ink);line.userData.level=l;house.add(line);
  });
 }
 function init(){
  if(rend)return;
  rend=new T.WebGLRenderer({canvas:cv,antialias:true,alpha:true});
  rend.setPixelRatio(Math.min(2,devicePixelRatio));rend.outputEncoding=T.sRGBEncoding;
  orbit=new T.OrbitControls(cam,cv);orbit.enableDamping=false;orbit.maxPolarAngle=Math.PI*.98;
  orbit.minZoom=.32;orbit.maxZoom=35;
  orbit.addEventListener('change',draw);buildHouse();
 }
 function draw(){
  if(!dialog.open||!rend)return;
  rend.render(scene,cam);
  const w=space.clientWidth,h=space.clientHeight,taken=[];
  for(const {node,pos} of markers){
   const p=pos.clone().project(cam),x=(p.x+1)*w/2,y=(1-p.y)*h/2;
   node.hidden=x<24||y<78||x>w-20||y>h-23||taken.some(([u,v])=>Math.abs(u-x)<56&&Math.abs(v-y)<25);
   if(!node.hidden){node.style.left=x+'px';node.style.top=y+'px';taken.push([x,y])}
  }
 }
 function center(mode=view){
  if(!dialog.open)return;
  view=mode;
  const w=space.clientWidth,h=space.clientHeight;
  if(!w||!h)return;
  rend.setSize(w,h,false);
  const bounds=new T.Box3();
  for(const r of shown)for(const p of r.path)bounds.expandByPoint(vec(p));
  if(!shown.length)bounds.setFromCenterAndSize(new T.Vector3(8,2,-14),new T.Vector3(16,6,28));
  bounds.getCenter(target);
  const v={iso:dir,plan:new T.Vector3(0,1,.00001),front:new T.Vector3(0,0,1),side:new T.Vector3(1,0,0)}[mode];
  orbit.target.copy(target);cam.position.copy(target).addScaledVector(v,55);cam.lookAt(target);cam.zoom=1;
  cam.updateMatrixWorld();
  let dx=1.9,dy=1.85;
  for(const r of shown)for(const p of r.path){
   const t=vec(p).applyMatrix4(cam.matrixWorldInverse);dx=Math.max(dx,Math.abs(t.x));dy=Math.max(dy,Math.abs(t.y));
  }
  const f=Math.max(dx*h/w,dy)*(h<430?1.72:1.34);
  cam.top=f;cam.bottom=-f;cam.right=f*w/h;cam.left=-cam.right;cam.updateProjectionMatrix();
  orbit.update();draw();
 }
 const color=k=>d.layers[k][1];
 function makeGroup(liveMode=false){
  const g=new T.Group(),mats=new Map(),dot=new T.SphereGeometry(1,10,8),cube=new T.BoxGeometry(1,1,1),tube=new T.CylinderGeometry(1,1,1,9);
  const up=new T.Vector3(0,1,0),seen=new Set(),nodes=new Set(),compact=shown.length>12;
  function make(geo,tint,data){
   if(!mats.has(tint))mats.set(tint,new T.MeshBasicMaterial({color:tint,depthTest:!liveMode,depthWrite:!liveMode,transparent:liveMode,toneMapped:false}));
   const obj=new T.Mesh(geo,mats.get(tint));obj.userData=data;obj.renderOrder=liveMode?900:1;g.add(obj);return obj;
  }
  function node(p,id,tint,data,shape=dot){
   if(nodes.has(id))return;nodes.add(id);
   const o=make(shape,tint,data);o.position.copy(vec(p));o.scale.setScalar(shape===cube ? .127 : compact ? .095 : .084);
   if(!liveMode&&(!compact||markers.length<45)){
    const b=document.createElement('button');b.textContent=id;b.style.color=tint;
    b.onclick=()=>pick(data);$('netLabels').append(b);markers.push({node:b,pos:o.position});
   }
  }
  for(const r of shown){
   const tint=select.includes(r)?color(r.layer):'#586573';
   node(r.path.at(-1),r.id,tint,{r});
   if(r.edges.length)node(r.path[0],r.origin,'#172c33',{r,source:true});
   for(const id of r.edges){
    if(seen.has(id))continue;seen.add(id);
    const e=d.edges[id],a=vec(e.a),b=vec(e.b),v=b.clone().sub(a),radius=id===hot ? .073 : liveMode ? .055 : compact ? .024 : .036;
    const o=make(tube,id===hot?'#ff6022':tint,{id,r});
    o.scale.set(radius,v.length(),radius);o.position.copy(a).lerp(b,.5);o.quaternion.setFromUnitVectors(up,v.normalize());
   }
  }
  if($('netBoxes').checked)for(const b of d.boxes)if(b.edges.some(id=>seen.has(id)))node(b.p,b.id,'#635536',{box:b},cube);
  return g;
 }
 function paint(fit=true){
  dispose(paths);markers=[];$('netLabels').replaceChildren();
  paths=makeGroup();scene.add(paths);house.visible=$('netHouse').checked;
  const max=floor.value||Math.max(...shown.map(r=>r.level),1);
  for(const o of house.children)o.visible=o.userData.level<=max;
  if(fit)center();else draw();
 }
 function help(r){
  const c=d.circuits[r.code],extra=shown.filter(q=>!select.includes(q));
  return `<h3>${r.id} · ${r.zone}</h3><p>${r.note}</p><b>${r.sheet} · ${r.code} · ${num(r.length)} m</b>
   ${extra.length?'<p>Con alimentación · '+num(shown.reduce((t,q)=>t+q.length,0))+' m</p>':''}
   <p>${[...extra.flatMap(q=>[q.origin,...q.boxes||[]]),...(r.edges.length?[r.origin]:[]),...r.boxes||[],r.id].join(' → ')}</p>
   ${c?`<p>${c.board} · Fase ${c.fase} · ${c.W} W · ${num(c.i)} A<br>ΔV estimada del circuito ${num(c.drop)} %</p>`:''}
   ${r.bore?`<p>${r.wire} · ${r.qty} ${r.sec?'× '+r.sec+' mm²':'cables'}<br>Ø interior de ensayo ${r.bore} mm · ${num(r.fill)} % ocupado</p>`:''}
   <p>XYZ · ${coords(r.path.at(-1))} m</p>
   ${r.flags.length?'<p class="netWarn">Revisar · '+r.flags.join(', ')+'</p>':''}`;
 }
 function detail(){
  info.innerHTML='<div id="netFocus" aria-live="polite"></div>';
  if(select.length===1)info.insertAdjacentHTML('beforeend',help(select[0]));
  else info.insertAdjacentHTML('beforeend','<h3>'+select.length+' fichas</h3><p>Filtrá por destino o tocá una etiqueta. Se mantienen visibles los tramos que llegan desde otros niveles.</p>');
  if(select.length<=8){
   const set=new Set(shown.flatMap(r=>r.edges));
   for(const i of set){
    const b=document.createElement('button');b.className='netLine';b.textContent=i+'   ·   '+d.edges[i].code+'   /   '+num(d.edges[i].m)+' m';b.onclick=()=>pick({id:i});info.append(b);
   }
  }
  if(select.length!==1)for(const r of select){
   const b=document.createElement('button');b.className='netLine';b.style.borderLeft='4px solid '+color(r.layer);
   b.textContent=r.id+' · '+r.zone+' / '+r.code;b.onclick=()=>focus(r);info.append(b);
  }
 }
 function refresh(reset=true){
  hot='';$('netMsg').textContent='';
  select=d.routes.filter(r=>(!layer.value||r.layer===layer.value)&&(!floor.value||r.level==floor.value));
  if(reset){
   const codes=[...new Set(select.map(r=>r.code))];code.replaceChildren();opt(code,'Todas las vías','');
   codes.forEach(k=>opt(code,k+(d.circuits[k]?' · '+d.circuits[k].name:''),k));
  }
  select=select.filter(r=>!code.value||r.code===code.value);
  if(reset||reset===0){
   end.replaceChildren();opt(end,'Todos los puntos','');
   select.forEach(r=>opt(end,r.id+' · '+r.zone+' · '+r.code,d.routes.indexOf(r)));
  }
  if(end.value!=='')select=[d.routes[+end.value]];
  shown=[...select];
  if($('netFeed').checked){
   for(const key of ['AS','AG']){
    const feed=d.routes.find(r=>r.code===key);
    if(shown.some(r=>r.origin===feed.id&&r.edges.length)&&!shown.includes(feed))shown.unshift(feed);
   }
  }
  paint();detail();$('netReal').disabled=!shown.length;
 }
 function focus(r){
  layer.value=r.layer;floor.value=r.level;refresh();code.value=r.code;refresh(0);end.value=d.routes.indexOf(r);refresh(false);
 }
 function pick({r,id,box,source}){
  if(!id&&!box&&!source){focus(r);return}
  if(id){
   const e=d.edges[id];hot=id;
   $('netFocus').innerHTML=`<b>${e.id} · ${e.code} · ${num(e.m)} m</b><p>${coords(e.a)} → ${coords(e.b)} m</p><p>Hacia ${e.to.join(', ')}<br>${e.bore?e.wire+' · Øi '+e.bore+' mm · área libre '+num(100-e.fill)+' %':'Sección pendiente'}</p>${e.flags.join(' · ')}`;
   const hits=conflicts.get(id)||[];
   if(hits.length){
    const others=document.createElement('select');
    others.setAttribute('aria-label','Superponer cruce de estudio');
    opt(others,'Comparar proximidades ('+hits.length+')','');
    for(const other of hits){
     const f=d.edges[other];opt(others,other+' · '+f.code+' / '+f.to.join(', '),other);
    }
    others.onchange=()=>{
     const other=others.value;
     if(!other)return;
     const f=d.edges[other];
     select=[r||d.routes.find(q=>q.edges.includes(id)),d.routes.find(q=>q.edges.includes(other))];
     shown=select.slice();hot=id;paint();detail();
     $('netFocus').textContent='Comparación de '+id+' ('+e.code+') y '+other+' ('+f.code+'). Proximidad geométrica de ensayo, revisar cotas y separación.';
    };
    $('netFocus').append(others);
   }
  }else if(box){
   hot=box.edges.find(i=>shown.some(r=>r.edges.includes(i)));
   $('netFocus').textContent=box.id+' · '+box.kind+' · '+coords(box.p)+' m · '+box.edges.join(', ');
  }else $('netFocus').textContent=r.origin+' · Origen · '+coords(r.path[0])+' m';
  paint(false);$('netFocus').scrollIntoView({block:'nearest'});
 }
 $('netSearch').onsubmit=e=>{
  e.preventDefault();const s=$('netQuery').value.trim().toUpperCase();if(!s)return;
  const box=d.boxes.find(b=>b.id===s),id=box?.edges[0]||s;
  const r=d.routes.find(r=>r.id===s)||d.routes.find(r=>r.edges.includes(id))||d.routes.find(r=>(r.zone+' '+r.note).toUpperCase().includes(s));
  if(!r){$('netMsg').textContent='Sin coincidencias. Probá con T46 o D28.';return}
  focus(r);if(box)pick({box});else if(d.edges[s])pick({id:s});
 };
 function clear(){window.overlayP20(null);dispose(live);live=null;bar.hidden=true}
 $('netReal').onclick=()=>{
  clear();live=makeGroup(true);dialog.close();$('doc').close();bar.hidden=false;
  window.overlayP20(live,Math.max(...select.map(r=>r.level)));
 };
 $('netClear').onclick=clear;$('netAgain').onclick=()=>{clear();dialog.showModal();center()};
 layer.onchange=floor.onchange=()=>refresh();code.onchange=()=>refresh(0);end.onchange=$('netFeed').onchange=()=>refresh(false);
 $('netBoxes').onchange=$('netHouse').onchange=()=>paint(false);
 for(const [name,v] of Object.entries({Iso:'iso',Plan:'plan',Front:'front',Side:'side',Fit:null}))$('net'+name).onclick=()=>center(v||view);
 $('netClose').onclick=()=>dialog.close();
 cv.addEventListener('pointerdown',e=>start=[e.clientX,e.clientY]);
 cv.addEventListener('pointerup',e=>{
  if(!start||Math.hypot(e.clientX-start[0],e.clientY-start[1])>5)return;
  const b=cv.getBoundingClientRect(),ray=new T.Raycaster();
  ray.setFromCamera({x:(e.clientX-b.left)*2/b.width-1,y:1-(e.clientY-b.top)*2/b.height},cam);
  const hit=ray.intersectObjects(paths.children)[0];if(hit)pick(hit.object.userData);
 });
 new ResizeObserver(()=>{if(dialog.open&&rend)center()}).observe(space);
 return id=>{
  dialog.showModal();init();view='iso';$('netQuery').value='';$('netSideBar').scrollTop=0;
  if(id)focus(d.routes.find(r=>r.id===id));
  else{layer.value='T';floor.value='2';refresh()}
 };
})();
