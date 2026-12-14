const $=id=>document.getElementById(id);
// LUCES
const orbit=new THREE.OrbitControls(cam,cv);
orbit.maxPolarAngle=1.545;orbit.minDistance=1.2;orbit.maxDistance=165;
const views=[
 ['Vista general','General',[61,43,-45],[8.6,1.65,-13],26.4],
 ['Fachada sur','Frente',[12,3.3,17],[7.4,3,-4],31],
 ['Jardín norte','Jardín',[10.7,3.8,-33],[7,2.3,-12],34],
 ['Planta baja','Planta baja',[8.5,27,1],[7,.4,-11.6],43,2],
 ['Planta alta','Planta alta',[9,24,1],[6,3.4,-9],37,1],
 ['Living comedor','Living',[7.43,1.62,-10.67],[4.51,1.54,-8.95],68],
 ['Terraza','Terraza',[12.1,5.05,-12.6],[4.4,4.55,-15.6],60],
 ['Galería','Galería',[11.3,1.77,-14.27],[6.9,1.3,-12.62],68],
 ['Suite','Suite',[4.55,1.65,-19.8],[2.45,1.2,-17.6],68],
 ['Cocina','Cocina',[6.55,1.7,-7.34],[7.58,1.24,-4.85],68],
 ['Pileta','Pileta',[14.2,2.05,-26.5],[8.4,.65,-21],60],
 ['Cochera','Cochera',[12.85,1.5,.75],[11.1,1.05,-5.6],57],
 ['Baño de la suite','Baño suite',[2.04,6.9,-15.31],[2.04,.1,-15.32],36,2],
 ['Baño de planta alta','Baño PA',[2.04,11.65,-5.25],[2.04,3,-5.26],36,1],
 ['Cubierta técnica','Cubierta',[11,19,-14],[5,6.35,-7.4],43]
];
let index=0,study=false,dirty=false;
const awning=box(1.36,20.2,4.94,21.04,2.91,3.04,M.anth,G.roof);
const fins=[];
for(let y=4.12;y<6.6;y+=.47)fins.push(box(9.13,y,9.25,y+.04,4.63,5.85,M.slat,G.pa));
for(let i=0;i<3;i++){
 const ring=new THREE.Mesh(new THREE.TorusGeometry(.44+i*.07,.019,6,48),circuits[1].face);
 ring.position.set(4.97,4.15+i*.48,-9.65);ring.rotation.x=1.2+i*.38;G.pa.add(ring)
}
// ESTUDIO
R.shadowMap.autoUpdate=false;
function draw(){
 if(dirty)return;dirty=true;
 requestAnimationFrame(()=>{
 dirty=false;
 window.p20Horizonte?.();
 R.render(S,cam);
 if(trazado){
  const saved=R.clippingPlanes,auto=R.autoClear;
  R.clippingPlanes=[];R.autoClear=false;
  R.render(serviceOverlay,cam);
  R.autoClear=auto;R.clippingPlanes=saved;
 }
 const arrow=$('needle');
 if(arrow){
 const angle=orbit.getAzimuthalAngle()/D-rotation;
 arrow.style.transform='rotate('+angle+'deg)';
 arrow.firstChild.style.transform='rotate('+(-angle)+'deg)';
 }
 });
}
function lighting(){
 fins.forEach(o=>o.visible=$('shade').checked&&(dayOfYear<121||dayOfYear>243));
 canopy.visible=!($('deciduous').checked&&dayOfYear>=152&&dayOfYear<=243);
 setSun();if(study)probes(solar(dayOfYear,hour,rotation));R.shadowMap.needsUpdate=true;draw();
}
function fit(){
 const w=innerWidth,h=innerHeight;
 cam.aspect=w/h;
 if(walking){cam.clearViewOffset();cam.fov=w<h?85:68;cam.updateProjectionMatrix();R.setSize(w,h,false);draw();return}
 const base=views[index][4],portrait=w<h,free=w-(study&&w>800?350:0);
 cam.fov=Math.min(106,2*Math.atan(Math.tan(base*D/2)*Math.max(1,(index===0?1.45:1.22)*h/free))/D);
 if(w<=800&&index>=12&&index<=13)cam.fov=study?61:44;if(w<=800&&index===0)cam.fov=2*Math.atan(.28*h/w)/D;const offset=study&&w<=800?h*.155:w<=800?0:36;
 if(index===0&&w>800)cam.fov=Math.max(cam.fov,2*Math.atan(.169*h/Math.max(200,h-260))/D);
 if(study&&w<=800&&index>0&&index<12)cam.fov=Math.max(cam.fov,75);
 if(index===3||index===4)cam.fov=Math.max(cam.fov,2*Math.atan((index===3?.31:.25)*h/Math.max(210,h-246))/D);
 cam.setViewOffset(w,h,study&&w>800?-165:0,offset,w,h);
 cam.updateProjectionMatrix();R.setSize(w,h,false);draw();
}
function select(n){
 index=n;roofStudy.visible=n===14;$('roof').hidden=n!==14;
 const [title,label,p,t,f,cut]=views[n];
 cam.position.set(...p);if(n===0&&innerWidth<=800)cam.position.set(...(window.p20Paisaje?[30,5.4,-30]:[50,49,-61]));orbit.target.set(...t);
 orbit.minDistance=n>=5?.45:2;
 $('scene').value=n;
 caps[1].visible=cut===1;caps[2].visible=cut===2;
 R.clippingPlanes=cut?[new THREE.Plane(new THREE.Vector3(0,-1,0),cut===2?1.7:4.91)]:[];
 orbit.update();fit();lighting();
 if($('name')){$('name').textContent=title;$('num').textContent=String(n+1).padStart(2,'0');document.querySelectorAll('#views button').forEach((b,i)=>b.setAttribute('aria-pressed',i===n))}
}
orbit.addEventListener('change',draw);addEventListener('resize',fit);

const fmt=x=>x.toFixed(1).replace('.',',');
const clock=h=>[Math.floor(Math.round(h*60)/60),Math.round(h*60)%60].map(x=>String(x).padStart(2,'0')).join(':');
function update(){
 const p=solar(dayOfYear,hour,rotation);
 const d=new Date(Date.UTC(2026,0,dayOfYear));
 $('dateText').textContent=d.toLocaleDateString('es-AR',{day:'numeric',month:'long',timeZone:'UTC'});
 $('date').value=d.toISOString().slice(0,10);
 document.querySelectorAll('[data-day]').forEach(b=>b.classList.toggle('on',+b.dataset.day===dayOfYear));
 $('time').textContent=clock(hour);
 $('hl').textContent=clock(hour)+' h';
 $('rise').textContent='Sale '+clock(p.rise);
 $('set').textContent='Puesta '+clock(p.set);
 $('noon').textContent='Mediodía '+clock(p.noon);
 $('alt').textContent=fmt(p.alt/D)+'°';
 $('az').textContent=fmt(p.az/D)+'° '+['N','NE','E','SE','S','SO','O','NO'][Math.round(p.az/D/45)%8];
 $('year').value=dayOfYear;
 $('walkDay').value=dayOfYear;$('walkHour').value=hour*60;
 $('walkSun').querySelector('summary').textContent=$('dateText').textContent+' · '+clock(hour)+' h';
 $('angles').textContent=p.alt<0?'Sol bajo el horizonte':'Altura '+$('alt').textContent+' · Azimut '+$('az').textContent;
 const x=h=>h*300/24,y=h=>68-Math.max(0,solar(dayOfYear,h,rotation).alt/D)*.69;
 const arc=Array.from({length:193},(_,i)=>x(i/8)+','+y(i/8)).join(' ');
 $('curve').innerHTML='<polyline points="'+arc+'" fill="#fbefd6" stroke="#d49939"/><circle cx="'+x(hour)+'" cy="'+y(hour)+'" r="5" fill="#d78611"/>';
 const slope=p.y/-p.z;
 const length=+$('depth').value;
 const depth=2.8/slope-length;
 $('length').textContent=length.toFixed(2).replace('.',',')+' m';
 const edge=126+length*34, end=Math.max(-400,Math.min(400,126-depth*34));
 $('section').innerHTML='<path fill="#deded4" d="M0 108H300v7H0Z M0 7H'+edge+'v6H0Z"/><path stroke="#467877" stroke-width="3" d="M126 13v95"/>'+
 (p.y>0&&p.z<0?'<path fill="#ffc75877" d="M'+edge+' 13L'+end+' 108H300V13Z"/><path stroke="#dc8d21" d="M'+edge+' 13L'+end+' 108"/>':'')+
 '<g fill="#263a31" font-size="11"><text x="25" y="84">Living</text><text x="143" y="84">Galería</text></g>';
 const text=p.y<=0?'Sol bajo el horizonte.':p.z>=0?'El sol está detrás de la fachada del jardín.':depth>6?'Sol rasante. El alcance depende de los obstáculos frente al ventanal.':depth<=0?'La galería cubre el paño bajo en la sección central.':'El sol podría llegar hasta <b>'+fmt(depth)+' m</b> desde el vidrio sobre el piso, limitado por muros y mobiliario.';
 $('read').innerHTML=text+' <span class="small">Sección ideal sin obstrucciones laterales. Excluye el paño alto.</span>';
 lighting();
}
function toggle(on){
 study=on;if(on)probes(solar(dayOfYear,hour,rotation));$('panel').hidden=!on;
 document.body.classList.toggle('study',on);
 $('model').classList.toggle('active',!on);$('solar').classList.toggle('active',on);
 if(!on)pause();else $('panel').scrollTop=0;
 fit();
}
function choose(i){
 select(i);document.body.classList.toggle('detail',i!==0);
 const button=$('views').children[i];
 if(button)$('views').scrollLeft=button.offsetLeft-($('views').clientWidth-button.offsetWidth)/2;
}
views.forEach(([title,label],i)=>{
 $('scene').add(new Option(title,i));let b=document.createElement('button');b.title=title;
 b.innerHTML='<img src="vistas/'+i+'.webp" alt="">'+label;
 b.onclick=()=>choose(i);$('views').append(b);
});
$('scene').onchange=e=>choose(+e.target.value);
$('year').oninput=e=>{dayOfYear=+e.target.value;update()};
let timer,playing;
function pause(){
 clearInterval(timer);playing=null;
 $('playDay').textContent='▷ Recorrer día';$('playYear').textContent='▷ Recorrer año';
}
function play(id){
 const stop=playing===id;pause();if(stop)return;
 playing=id;$(id).textContent='Ⅱ Pausar';
 timer=setInterval(()=>{
 if(id==='playYear')dayOfYear=dayOfYear%365+1;
 else hour=(Math.round(hour*60)+10)%1440/60;
 update();
 },125);
}
$('playDay').onclick=()=>play('playDay');$('playYear').onclick=()=>play('playYear');
$('panel').addEventListener('pointerdown',e=>{if(!e.target.closest('#play'))pause()});
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
function zoom(f){
 const v=cam.position.clone().sub(orbit.target);
 cam.position.copy(orbit.target).addScaledVector(v,f);orbit.update();
}
$('prev').onclick=()=>choose((index+views.length-1)%views.length);
$('next').onclick=()=>choose((index+1)%views.length);
$('views').addEventListener('wheel',e=>{
 if(Math.abs(e.deltaY)>Math.abs(e.deltaX)){e.preventDefault();$('views').scrollLeft+=e.deltaY;}
},{passive:false});
$('plus').onclick=()=>zoom(.8);$('minus').onclick=()=>zoom(1.25);
$('reset').onclick=()=>choose(index);
$('quick').onclick=$('solar').onclick=()=>toggle(true);
$('close').onclick=$('model').onclick=()=>toggle(false);
$('depth').oninput=()=>update();
$('hr').oninput=e=>{hour=+e.target.value/60;update()};
$('noon').onclick=()=>{hour=solar(dayOfYear,12,rotation).noon;update()};
$('north').onchange=e=>{rotation=Math.min(180,Math.max(-180,+e.target.value));e.target.value=rotation;update()};
$('seasons').onclick=e=>{if(e.target.dataset.day){dayOfYear=+e.target.dataset.day;update()}};
$('date').onchange=e=>{if(e.target.value&&e.target.validity.valid)dayOfYear=(e.target.valueAsNumber-Date.UTC(2026,0,1))/86400000+1;update()};
$('deciduous').onchange=lighting;
$('shade').onchange=e=>{[awning,...fins].forEach(m=>m.visible=e.target.checked);lighting()};
$('full').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{document.body.classList.toggle('detail')}};
if(!document.fullscreenEnabled)$('full').style.display='none';
// AMBIENTE
// ROLLERS
// PASEO
// La superposición usa los mismos ejes que el explorador y no participa en sombras ni colisiones.
const serviceOverlay=new THREE.Scene();
let trazado;
window.overlayP20=(group,level)=>{
 if(trazado)serviceOverlay.remove(trazado);
 trazado=group;
 if(group){
  toggle(false);choose(level===2?4:level===3?14:3);
  serviceOverlay.add(group);
 }
 draw();
};
choose(0);update();
$('loading').remove();
