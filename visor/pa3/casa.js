// Planta baja en las mismas coordenadas métricas que la maqueta de PA.
// Las instancias agrupan piezas por forma y acabado, sin cargar Blender en el navegador.
const params=new URLSearchParams(location.search);
const completa=params.has('casa') || document.documentElement.hasAttribute('data-completa');
const puntos=[
 ['Frente','Acceso desde la calle',7,-6,1.72,7.1,5,2.57],
 ['Hall','Acceso retranqueado',4.1,6.07,1.55,5.98,8.05,1.36],
 ['Living','Vista hacia el jardín',6.29,8.32,1.45,6.58,11.32,2.45],
 ['TV y muro','Piedra y paso privado',8.79,9.79,1.5,4.7,9.24,1.46],
 ['Comedor','Conexión con la galería',11.35,8.01,1.55,9.31,10.18,1.4],
 ['Cocina','Isla desayunadora',8.49,7.4,1.5,6.64,4.54,1.26],
 ['Toilette','Baño de visitas',2.23,5.35,1.5,1.79,4.19,1.1],
 ['Lavandería','Lavarropas y guardado',4.26,9.4,1.46,2.62,8.78,1.15],
 ['Paso privado','Lavandería y suite',5.67,10.37,1.55,3.54,10.35,1.36],
 ['Vestidor','Paso central y dos frentes',4.04,11.56,1.52,4.05,14.64,1.36],
 ['Antebaño','Lavamanos independiente',2.75,11.99,1.47,1.71,11.28,1.28],
 ['Baño suite','Ducha, inodoro y bidet',2.54,12.59,1.5,1.89,14.08,1.22],
 ['Suite','Salida lateral al jardín',4.66,15.26,1.51,2.83,17.35,1.21],
 ['Escalera','Subida al distribuidor',1.73,6.49,1.56,1.73,9.27,2.41],
 ['Galería','Mesa y churrasquera',5.96,13.57,1.5,11.7,12.47,1.28],
 ['Tendedero','Entre cochera y parrilla',12.36,11.12,1.5,12.32,8.32,1.18],
 ['Cochera','Acceso vehicular',11.45,.34,1.56,11.65,5.68,1.18],
 ['Jardín','Contrafrente de la casa',10.79,20.02,1.65,7.01,11,2.54],
 ['Pileta','Vista hacia la casa',14.94,26.95,1.62,8.8,16.5,1.33]
];
let superior,techos,obstaculos=[],planoPB=false;
function pbInstancias(){
 const batches=new Map(),temp=new T.Object3D();
 for(const pieza of plantaBaja.parts){
  const [kind,color,x,y,z,w,d,h]=pieza;
  const tapa=z>=2.72 && x>0 && x<14.3 && y>3 && y<18.31;
  const key=kind+color+Number(tapa);
  if(!batches.has(key))batches.set(key,[]);
  batches.get(key).push(pieza);
  if(kind==='b' && z+h/2>.35 && z-h/2<1.77 && w>.003 && d>.003 && w+d>.2)
   obstaculos.push([x-w/2,y-d/2,w,d,0]);
 }
 for(const [key,items] of batches){
  const [kind,color]=items[0],glass=color==='e4f1f3';
  const geo=kind==='b'?new T.BoxGeometry():kind==='s'?new T.SphereGeometry(1,10,7):new T.CylinderGeometry(1,1,1,16);
  const mat=new T.MeshStandardMaterial({color:parseInt(color,16),roughness:.79,transparent:glass,opacity:glass?.23:1,depthWrite:!glass});
  const mesh=new T.InstancedMesh(geo,mat,items.length);
  items.forEach(([, ,x,y,z,w,d,h,q,a,b,c],i)=>{
   temp.position.set(x,z,-y);temp.scale.set(w,h,d);
   temp.quaternion.set(a||0,c||0,-(b||0),q??1);
   temp.updateMatrix();mesh.setMatrixAt(i,temp.matrix);
  });
  mesh.castShadow=!glass;mesh.receiveShadow=true;
  (key.endsWith('1')?techos:scene).add(mesh);
 }
}
function buildHouse(A){
 superior=new T.Group();techos=new T.Group();
 for(const o of [...scene.children])if(o.isMesh||o===roof||o.isPointLight)superior.add(o);
 superior.position.y=3.20;scene.add(superior,techos);
 roof.children.forEach(o=>o.castShadow=true);
 obstaculos=[];
 pbInstancias();
 // Continuidad del cielorraso sin cerrar la doble altura ni la escalera.
 const panel=(x,y,w,d,h=.20)=>techos.add(box(x,y,w,d,h,2.80));
 panel(1.02,6.98,1.20,.96);
 panel(4.84,3.9,3.32,A?5.48:6.52);
 panel(8.16,3.9,.94,3.60,.36);
 panel(8.16,7.5,3.74,3.9,.36);
 if(!A)panel(4.84,10.42,3.32,.98,.36);
 else{
  panel(4.84,9.38,.09,1.52,.40);
  panel(4.84,10.9,.32,.2,.40);
  panel(5.16,11.2,3,.2,.40);
  panel(7.96,9.38,.2,1.82,.40);
 }
 // Puertas interiores corredizas y puerta de calle.
 for(const [x,y,w] of plantaBaja.doors){
  const entrada=y===5.62,ancho=y===5.66?.78:w;
  const left=opened&&!entrada?x-ancho:x;
  const pos=y+(entrada?0:y===5.66?.09:-.09);
  const u=opened&&entrada?.055:ancho,v=opened&&entrada?ancho:.055;
  box(left,pos-.026,u,v,2.3,0,oak);
  box(left+u-.07,pos-.05,.045,.10,.22,.92,iron);
  obstaculos.push([left,pos-.026,u,v,0]);
 }
 for(const [x,y,w,side] of [[5.48,11.3,3.32,false],[9.15,11.3,2.5,false],[5.26,15.375,2.2,true]]){
  const frame=(a,b,z,h,col=iron,alpha=1)=>{
   box(x+(side?-.025:a),y+(side?a:-.025),side?.05:b,side?b:.05,h,z,col,0,alpha);
  };
  frame(0,w,2.35,.05);
  const start=opened?(side?w/2:w-.18):0;
  frame(start,w-start,.02,2.33,0x9acbd1,.23);
  for(const a of [0,w-.045,...(opened?[start]:[w/2])])frame(a,.045,0,2.36);
  obstaculos.push([x+(side?0:start),y+(side?start:0),side?.04:w-start,side?w-start:.04,0]);
 }
 for(const o of superior.children){
  if(!o.isMesh)continue;
  const {min,max}=new T.Box3().setFromObject(o);
  if(max.y>.33 && min.y<1.76)obstaculos.push([min.x,-max.z,max.x-min.x,max.z-min.z,1]);
 }
 if(lights)for(const [x,y] of [[6.4,9],[7,5.65],[3.6,7],[3,15.5],[9,12.8]]){
  const light=new T.PointLight(0xffdfae,1.2,6);light.position.set(x,2.55,-y);scene.add(light);
 }
 scene.background=new T.Color(0xcddfe3);
 sun.target.position.set(7,0,-12);
 Object.assign(sun.shadow.camera,{left:-18,right:18,top:18,bottom:-18,far:90});
 sun.shadow.camera.updateProjectionMatrix();
 updateSun();
}
function updateSun(){
 const day=+$('#day').value,h=+$('#time').value,p=solar(day,h,13);
 const date=new Date(Date.UTC(2026,0,day)).toLocaleDateString('es-AR',{day:'numeric',month:'short',timeZone:'UTC'});
 $('#sunText').textContent=date+' · '+String(Math.floor(h)).padStart(2,'0')+':'+String(Math.round(h%1*60)).padStart(2,'0')+' · Elevación '+Math.round(p.alt*180/Math.PI)+'°';
 if(!sun||flat)return;
 renderer.shadowMap.needsUpdate=true;
 sun.position.set(7+36*p.x,36*p.y,-12+36*p.z);
 sun.intensity=p.y>0?.88:0;
 ambient.intensity=.13+.67*Math.sqrt(Math.max(0,p.y))+(lights?.22:0);
 scene.background.set(p.y>0?0xcddfe3:0x1b2839);
}
function section(){
 const planta=views[view][0];
 superior.visible=planta!=='Planta baja';
 techos.visible=superior.visible;
 roof.visible=!['Planta alta','Desde arriba','Planta baja'].includes(planta);
 $('#move').hidden=flat||view<2||['Casa completa','Planta baja','Frente'].includes(planta);
}
function orbitHouse(){
 const name=views[view][0],all=name==='Casa completa',pb=name==='Planta baja';
 if(!all&&!pb)return false;
 camera.fov=40;camera.updateProjectionMatrix();
 const radius=Math.max(all?18:9,10/camera.aspect)/Math.tan(Math.PI/9);
 orbit.target.set(8.4,1,-(all?14:10.9));
 camera.position.set(8.4+(all?radius*.24:0),1+radius*(all?.72:1),orbit.target.z+(all?radius*.72:.001));
 orbit.update();return true;
}
// Perfil de 11 huellas, descanso, 5 huellas y llegada. Ejes del modelo PB.
function levelAt(x,y,prev){
 const step=3.2/17;
 if(x>=1.22 && x<2.22 && y>=6.985 && y<9.90)
  return Math.min(11,1+Math.floor((y-6.985)/.265))*step;
 if(y>=9.90&&y<10.90&&x>=1.22&&x<3.545&&prev>1.7)
  return x<2.22?11*step:Math.min(16,12+Math.floor((x-2.22)/.265))*step;
 if(prev<1.99)return 0;
 const a=version==='a';
 if(x<1.22||x>7.96||y<4.1||y>10.90)return null;
 if(x>4.70 && y>(a?9.24:10.22))return null;
 if(!a&&y<4.9&&x<4.96&&(x<1.38||x>4.68))return null;
 return 3.20;
}
function caminar(forward,right){
 const pos=camera.position;
 for(const [dx,dy] of [[forward*Math.sin(angle)+right*Math.cos(angle),0],[0,forward*Math.cos(angle)-right*Math.sin(angle)]]){
  const x=pos.x+dx,y=-pos.z+dy,z=pos.y-1.55,next=levelAt(x,y,z);
  if(next===null||Math.abs(next-z)>.21||x<.24||x>16.98||y< -8||y>30||(x>8&&x<13&&y>20.8&&y<25.2))continue;
  if(obstaculos.some(([u,v,w,d,f])=>{
   if(f!==(next>2.1?1:0))return false;
   if(next>0&&next<3.2&&((x>=1.37&&x<=2.07&&y>=6.985)||(x>=1.37&&x<3.545&&y>=10.05&&y<=10.75)))return false;
   return Math.hypot(Math.max(0,u-x,x-u-w),Math.max(0,v-y,y-v-d))<.145;
  }))continue;
  pos.set(x,next+1.55,-y);
 }
}
function houseControls(){
 let key='',last=0;
 function tick(t){
  if(!key||flat||$('#move').hidden){key='';return}
  const d=Math.min(.05,(t-last)/1000)*1.55;last=t;
  const [f,r]={w:[1,0],s:[-1,0],a:[0,-1],d:[0,1]}[key];
  caminar(f*d,r*d);render();requestAnimationFrame(tick);
 }
 function start(k){if(!key){last=performance.now();requestAnimationFrame(tick)}key=k}
 const stop=()=>key='';
 for(const b of document.querySelectorAll('[data-move]')){
  b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);start(b.dataset.move)};
  b.onlostpointercapture=stop;
 }
 window.addEventListener('keydown',e=>{if(!e.repeat&&!e.ctrlKey&&!e.metaKey&&/^[wasd]$/i.test(e.key))start(e.key.toLowerCase())});
 window.addEventListener('keyup',stop);window.addEventListener('blur',stop);
 for(const id of ['#time','#day'])$(id).oninput=()=>{updateSun();render()};
 $('#pb').onclick=()=>{flat=planoPB=true;facade=false;update()};
 $('#plan').onclick=()=>{flat=true;facade=planoPB=false;update()};
 $('#front').onclick=()=>{flat=facade=true;planoPB=false;update()};
 document.title=$('h1').textContent='Casa P20 · Recorrido';
 $('canvas').setAttribute('aria-label','Recorrido de las dos plantas');
 $('#plan').textContent='Plano PA';$('#pb').hidden=false;
 $('#model').textContent='Recorrer';
 $('#scene').before($('#tools'));
 $('#view').setAttribute('aria-label','Ir a un ambiente');
 $('#tools').style.marginTop='10px';
 view=views.findIndex(v=>v[0]==='Casa completa');$('#view').value=view;
 updateSun();$('#model').click();
}
