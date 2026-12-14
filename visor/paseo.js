const remote=$('remote'),gallery=$('gallery'),held=new Set();
const reach=new THREE.Raycaster(),stick={x:0,y:0};
let yaw=0,pitch=0,action,closest,frameId,last=0,drag,padId,noticeUntil=0;
// GUIA
function refreshPanel(){
 $('simclock').textContent=clock(hour);$('simtime').value=Math.round(hour*60);
 $('tv').textContent=tvOn?'Apagar TV':'Prender TV';
 $('shutters').textContent=+$('blinds').value?'Subir cortinas':'Bajar cortinas';
 circuits.forEach(({lamp},i)=>$('lights').children[i].setAttribute('aria-pressed',lamp.intensity>0));
 doors.forEach((d,i)=>$('openings').children[i].setAttribute('aria-pressed',!!d.target));
}
function toggleLight(i){
 circuits[i].override=!circuits[i].lamp.intensity;lighting();refreshPanel();if(walking)hint();
}
function setDoor(d,value=1-d.target){
 d.target=value;refreshPanel();schedule();
}
function controls(list,id,fn){
 list.forEach((item,i)=>{
  const button=document.createElement('button');
  button.textContent=item.name||item.label;button.onclick=()=>fn(i);$(id).append(button);
 });
}
controls(circuits,'lights',toggleLight);
controls(doors,'openings',i=>setDoor(doors[i]));
for(const [key,state] of [['allon',true],['alloff',false],['auto',null]]){
 $(key).onclick=()=>{circuits.forEach(l=>l.override=state);lighting();refreshPanel()};
}
$('openall').onclick=()=>doors.forEach(d=>setDoor(d,1));
$('shutall').onclick=()=>doors.forEach(d=>setDoor(d,0));
$('tv').onclick=()=>{
 if(!tvMaterial.emissiveMap){
  const texture=new THREE.TextureLoader().load(photoURL('jardin'),draw);
  texture.encoding=THREE.sRGBEncoding;tvMaterial.emissiveMap=texture;tvMaterial.needsUpdate=true;
 }
 tvOn=!tvOn;lighting();refreshPanel();
};
$('shutters').onclick=()=>{
 const b=$('blinds');
 if(!+b.value&&walking&&person.y<3&&Math.abs(person.z+11.16)<.22&&person.x>5&&person.x<11.3){
  $('shutters').textContent='Alejate del vidrio';return;
 }
 b.value=+b.value?'0':'3';b.dispatchEvent(new Event('change'));refreshPanel();
};
$('walkDay').oninput=e=>{dayOfYear=+e.target.value;update()};
$('walkHour').oninput=e=>sim(+e.target.value/60);
function sim(h){hour=h;update();refreshPanel()}
$('daylight').onclick=()=>sim(13.5);
$('dusk').onclick=()=>sim(solar(dayOfYear,12,rotation).set-.32);
$('midnight').onclick=()=>sim(22);
$('simtime').oninput=e=>sim(e.target.value/60);
document.querySelectorAll('[data-x]').forEach(b=>b.onclick=()=>b.closest('dialog').close());
document.querySelectorAll('.control').forEach(b=>b.onclick=()=>{
 stopInput();pause();refreshPanel();remote.showModal();
});
remote.onclose=()=>{if(walking)hint()};
const photos=[['frente',1],['jardin',2],['living',5],['suite',8],['galeria',7],['aerea',0],['pileta',10]];
let photo=0;
const photoURL=file=>'renders/'+file+'.jpg';
function showPhoto(i){
 photo=(i+photos.length)%photos.length;
 const [file,n]=photos[photo];
 $('shot').src=photoURL(file);
 $('shot').alt=views[n][0];$('caption').textContent=(photo+1)+' / '+photos.length+' · '+views[n][0];
}
$('photos').onclick=()=>{showPhoto(Math.max(0,photos.findIndex(p=>p[1]===index)));gallery.showModal()};
$('backpic').onclick=()=>showPhoto(photo-1);
$('nextpic').onclick=()=>showPhoto(photo+1);
$('visit').onclick=()=>{gallery.close();choose(photos[photo][1])};
function aimAt(x,y){
 cam.updateMatrixWorld();
 reach.setFromCamera({x:x/innerWidth*2-1,y:1-y/innerHeight*2},cam);
 reach.far=walking?3.25:150;
 const intersections=reach.intersectObjects(S.children,true);
 for(const {object:o,point,instanceId} of intersections){
  if(R.clippingPlanes.some(p=>p.distanceToPoint(point)<0))continue;
  let node=o,d=o.userData.owners?.[instanceId];
  while(node&&node.visible){if(node.userData.door)d=node.userData.door;node=node.parent}
  if(node)continue;
  if(d)return ()=>setDoor(d);
  if(o.material===tvMaterial)return $('tv').onclick;
  if(o.userData.circuit!=null)return ()=>toggleLight(o.userData.circuit);
  if(o.material===circuits[1].face)return ()=>toggleLight(1);
  if(blinds.includes(o))return $('shutters').onclick;
  if(o.material!==M.rail)break;
 }
}
function hint(){
 let score=Infinity;
 action=null;
 const look=cam.getWorldDirection(new THREE.Vector3());
 for(const d of doors){
  const v=d.base.localToWorld(new THREE.Vector3(d.w*.5,d.H*.52,0)).sub(cam.position);
  const r=v.length(),dot=v.normalize().dot(look);
  if(r>2.65||Math.abs(v.y*r)>1.3||dot<.48&&r>.43)continue;
  const q=r+.95*(1-dot);
  if(q<score){score=q;action=d}
 }
 const blocked=performance.now()<noticeUntil;
 $('use').hidden=!action&&!blocked;
 $('use').textContent=blocked?'Dejá libre el paso':action?'E · '+(action.target?'Cerrar ':'Abrir ')+action.label:'';
 let dist=Infinity;
 circuits.forEach(({lamp},i)=>{
  const v=lamp.position.clone().sub(cam.position);
  const q=v.x*v.x+v.z*v.z+v.y*v.y*.68;
  if(q<dist){closest=i;dist=q}
 });
 const n=-person.z;
 if(person.x<3.27&&n>=6.5&&n<11&&person.y<3.34)closest=9;
 if(person.y<1&&n>7.6&&n<11&&person.x>3.3&&person.x<11.1)closest=person.x<7.8?1:3;
 const c=circuits[closest];
 $('lamp').textContent=(c.lamp.intensity?'Apagar · ':'Prender · ')+c.name;
 $('lamp').setAttribute('aria-pressed',c.lamp.intensity>0);
}
$('lamp').onclick=()=>toggleLight(closest);
$('use').onclick=()=>{if(action)setDoor(action)};
function pose(smooth=0){
 motionResolution();const previous=cam.position.y;
 cam.position.set(person.x,person.y+1.58,person.z);
 if(smooth)cam.position.y=THREE.MathUtils.damp(previous,cam.position.y,16,smooth);
 cam.rotation.set(pitch,yaw,0);hint();drawPlan();draw();
}
function jump(id){
 finishTour();
 const [,x,n,y,angle]=stops[id];
 const level=support(x,-n,y);
 if(level===null){
  // Si una hoja quedó a mitad de recorrido, buscar un lugar libre cercano.
  for(const dx of [.27,-.27,.55,-.55]){
   const ground=support(x+dx,-n,y);
   if(ground!==null){Object.assign(person,{x:x+dx,y:ground,z:-n});break}
  }
 }else Object.assign(person,{x,y:level,z:-n});
 yaw=angle;pitch=-.075;$('dest').value=id;pose();
}
stops.forEach(([name],i)=>$('dest').add(new Option(name,i)));
$('dest').onchange=e=>{jump(+e.target.value);e.target.blur()};
$('walk').onclick=()=>{
 pause();orbit.enabled=false;walking=true;
 document.body.classList.add('walking');$('hud').hidden=false;
 R.clippingPlanes=[];caps[1].visible=caps[2].visible=roofStudy.visible=false;
 cam.near=.035;fit();lighting();
 jump(({2:5,3:1,4:8,5:1,6:12,7:4,8:6,9:2,10:5,11:13,12:15,13:16,14:12})[index]??0);
};
$('leave').onclick=()=>{
 stopInput();walking=false;orbit.enabled=true;cam.near=.1;
 document.body.classList.remove('walking');$('hud').hidden=true;choose(index);
};
function schedule(){
 if(!frameId){last=performance.now();frameId=requestAnimationFrame(step)}
}
function step(now){
 const elapsed=Math.max(.001,(now-last)/1000),dt=Math.min(.095,elapsed);last=now;
 let changing=false;
 for(const d of doors){
  if(d.target===d.value)continue;
  changing=true;
  if(!advanceDoor(d,elapsed)){
   noticeUntil=performance.now()+1350;refreshPanel();
   setTimeout(()=>{if(walking)hint()},1400);
  }
 }
 if(changing){
  motionBatches.forEach(sync=>sync());
  for(const {b,o,moving} of blockers)if(moving)b.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld);
  if(!doors.some(d=>d.value!==d.target))R.shadowMap.needsUpdate=true;draw();
 }
 const key=k=>Number(held.has(k));
 const f=key('KeyW')+key('ArrowUp')-key('KeyS')-key('ArrowDown')-stick.y;
 const side=key('KeyD')-key('KeyA')+stick.x,turn=key('ArrowLeft')-key('ArrowRight');
 const moving=walking&&(f||side||turn);
 if(moving)finishTour();
 if(moving){
  yaw+=turn*dt*1.9;
  const amount=dt*(held.has('ShiftLeft')?2.85:1.56)/Math.max(1,Math.hypot(f,side));
  stride((side*Math.cos(yaw)-f*Math.sin(yaw))*amount,(-f*Math.cos(yaw)-side*Math.sin(yaw))*amount);
  pose(dt);
 }else if(tour){guideStep(dt);pose(dt)
 }else if(walking&&Math.abs(cam.position.y-person.y-1.58)>.002){pose(dt)
 }else if(walking&&changing)hint();
 const active=doors.some(d=>d.target!==d.value);
 if(!active&&changing&&study)lighting();
 frameId=active||moving||tour||(walking&&Math.abs(cam.position.y-person.y-1.58)>.002)?requestAnimationFrame(step):0;
}
function stopInput(){
 finishTour();held.clear();drag=null;padId=null;stick.x=stick.y=0;$('pad').firstChild.style.transform='';
}
addEventListener('blur',stopInput);
addEventListener('keydown',e=>{
 if(gallery.open&&e.key.startsWith('Arrow'))showPhoto(photo+(e.key==='ArrowLeft'?-1:1));
 if(!walking||remote.open||e.metaKey||e.ctrlKey||e.altKey)return;
 if(e.key==='Escape')return $('leave').click();
 if((e.target===$('dest')||e.target.type==='range')&&e.key.startsWith('Arrow'))return;
 if(!e.repeat&&e.code==='KeyE')$('use').click();
 if(!e.repeat&&e.code==='KeyL')$('lamp').click();
 if(/^(Arrow|Key[WASD]|Shift)/.test(e.code)){e.preventDefault();held.add(e.code);schedule()}
});
addEventListener('keyup',e=>held.delete(e.code));
cv.addEventListener('pointerdown',e=>{
 if(e.button!==0||study||drag)return;
 drag={x:e.clientX,y:e.clientY,yaw,pitch,id:e.pointerId,moved:false};
 if(walking)cv.setPointerCapture(e.pointerId);
});
cv.addEventListener('pointermove',e=>{
 if(drag?.id!==e.pointerId)return;
 const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
 if(Math.hypot(dx,dy)>5)drag.moved=true;
 if(walking&&drag.moved){
  finishTour();yaw=drag.yaw-dx*.005;pitch=clamp(drag.pitch-dy*.005,-1.45,1.45);pose();
 }
});
cv.addEventListener('pointerup',e=>{
 if(drag?.id!==e.pointerId)return;
 if(!drag.moved)aimAt(e.clientX,e.clientY)?.();
 drag=null;
});
cv.addEventListener('pointercancel',()=>drag=null);
function joystick(e){
 if(e.pointerId!==padId)return;
 const r=$('pad').getBoundingClientRect(),x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2;
 const size=Math.max(40,Math.hypot(x,y));
 stick.x=x/size;stick.y=y/size;
 $('pad').firstChild.style.transform='translate('+stick.x*36+'px,'+stick.y*36+'px)';schedule();
}
$('pad').onpointerdown=e=>{padId=e.pointerId;$('pad').setPointerCapture(padId);joystick(e)};
$('pad').onpointermove=joystick;
$('pad').onlostpointercapture=()=>{padId=null;stick.x=stick.y=0;$('pad').firstChild.style.transform=''};
