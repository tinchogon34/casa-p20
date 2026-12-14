let tour=null;
const routeSelector=$('guide'),mapCanvas=$('navigator'),plan=mapCanvas.getContext('2d');
tours.forEach(([name],i)=>routeSelector.add(new Option('Visita · '+name,i)));
function finishTour(){
 tour=null;routeSelector.value='';$('cancelTour').hidden=true;routeSelector.hidden=false;
}
function startTour(i){
 if(!walking)return;
 stopInput();
 // Las puertas del trayecto se abren antes de cruzarlas.
 jump(0);
 const names=[['Living'],['Pasillo privado','Vestidor'],['Estudio','Terraza']][i];
 if(i!==1)commandShade(shades.filter(s=>s.room===(i===0?4:3)&&s.label.endsWith('paso')),0);
 for(const d of doors)if(d.label==='Entrada'||names.includes(d.label))setDoor(d,1);
 tour={route:i,points:tours[i].slice(1),idx:0,pause:0};
 routeSelector.hidden=true;$('cancelTour').hidden=false;schedule();
}
routeSelector.onchange=e=>{const i=e.target.value;e.target.blur();if(i!=='')startTour(+i)};
$('cancelTour').onclick=finishTour;
function guideStep(dt){
 const [x,n,angle,wait,look=-.115]=tour.points[tour.idx],vx=x-person.x,vz=-n-person.z,len=Math.hypot(vx,vz);
 const arrived=len<.006;
 const target=arrived?angle:Math.atan2(-vx,-vz);
 const turn=Math.atan2(Math.sin(target-yaw),Math.cos(target-yaw));
 yaw+=turn*(1-Math.exp(-4.35*dt));
 pitch=THREE.MathUtils.damp(pitch,arrived?look:-.115,4,dt);
 if(Math.abs(turn)>.62)return;
 if(arrived){
  tour.pause+=dt;
  if(tour.pause>=wait){
   tour.pause=0;
   if(++tour.idx===tour.points.length){
    $('dest').value=[5,6,12][tour.route];finishTour();
   }
  }
  return;
 }
 const speed=Math.min(len,dt*1.38),before=person.x,oldZ=person.z;
 stride(speed*vx/len,speed*vz/len);
 if(Math.hypot(person.x-before,person.z-oldZ)<.0001)finishTour();
}
function drawPlan(){
 if(!$('localMap').open)return;
 const high=person.y>2.5;
 const scale=high?9.6:7;
 plan.setTransform(1,0,0,1,0,0);plan.clearRect(0,0,300,460);
 plan.setTransform(2*scale,0,0,-2*scale,22,high?350:440);
 plan.fillStyle='#eff0e8';
 plan.fillRect(0,0,high?13.3:17.21,high?16:30.38);
 if(!high){plan.fillStyle='#80bdc6';plan.fillRect(8.2,21,4.6,4)}
 plan.fillStyle='#405447';
 for(const {b:{min:a,max:b},o} of solids){
  if(!o.visible||a.y>(high?4.4:1.12)||b.y<(high?4.4:1.12))continue;
  plan.fillRect(a.x,-b.z,b.x-a.x,b.z-a.z);
 }
 if(tour){
  plan.strokeStyle='#c27027';plan.lineWidth=.15;plan.beginPath();plan.moveTo(person.x,-person.z);
  for(const [x,n] of tour.points.slice(tour.idx))plan.lineTo(x,n);
  plan.stroke();
 }
 plan.translate(person.x,-person.z);plan.rotate(yaw);
 plan.fillStyle='#cf5922';plan.strokeStyle='white';plan.lineWidth=.12;
 plan.beginPath();plan.moveTo(0,1);plan.lineTo(.62,-.59);plan.lineTo(0,-.34);plan.lineTo(-.62,-.59);plan.closePath();plan.fill();plan.stroke();
}
$('localMap').ontoggle=drawPlan;
