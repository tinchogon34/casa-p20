'use strict';
// Coordenadas de las láminas en metros. Norte del dibujo hacia -Z.
const $=s=>document.querySelector(s), T=THREE, canvas=$('canvas');
let facade=false;
const imageUrl=key=>key+'.png';
const baseViews=[
 ['Planta alta','Girá la maqueta o elegí un ambiente para entrar.'],
 ['Desde arriba','Jardín arriba · Calle abajo'],
 ['Estudio','6,22 m² · Biblioteca de 2,50 m y ventanal de 2,20 m',4.48,5.46,1.52,1.7,5.97,1.18],
 ['Baño en L',plantas.bath.area+' m² · Mesada de 1,40 m, cajones y estantes para toallas',3.31,7.14,1.54,3.02,9.15,1.03],
 ['Ducha','1,10 × 0,82 m · Ventana lateral alta',3.55,7.4,1.48,1.53,7.4,1.24],
 ['Dormitorio bebé','3 × 3 m · Placard incluido',5.43,6.89,1.55,6.52,5.03,1.0],
 ['Dormitorio flexible','3 × 3 m · Placard incluido',5.23,7.42,1.5,6.54,9.42,1],
 ['Pasillo','Paso de 1 m · Estudio al fondo',4.32,10.51,1.55,4.32,6.2,1.3],
 ['Descanso','Ventana al jardín junto a la escalera',4.3,8.35,1.6,3.33,10.65,.95],
 ['Balcón','3,56 m entre paredes · 80 cm de fondo bruto',4.50,4.32,1.54,1.45,4.21,.96]
];
if(completa)baseViews.splice(-1,0,['Casa completa','Vista del lote'],['Planta baja','Vista sin cubierta'],...puntos);
const views=baseViews.slice();
views.forEach(([v],i)=>$('#view').add(new Option(v,i)));
let version=params.get('casa')==='b'?'b':'a', view=0, opened=false, lights=false, flat=true;
let renderer,scene,camera,orbit,roof,sun,ambient,drag,angle,pitch;
const cream=0xede4d6,oak=0xb88660,walnut=0x855639,iron=0x263633,linen=0xfffaf0,sage=0x849f91;
function box(x,y,w,d,h,z=0,color=cream,r=0,alpha=1){
 const geo=r?new RoundedBoxGeometry(w,h,d,2,r):new T.BoxGeometry(w,h,d);
 const mat=new T.MeshStandardMaterial({color,roughness:.83,transparent:alpha<1,opacity:alpha,depthWrite:alpha===1});
 const m=new T.Mesh(geo,mat);
 m.position.set(x+w/2,z+h/2,-y-d/2);scene.add(m);
 m.castShadow=alpha===1;m.receiveShadow=true;return m;
}
function rail(x,y,len){
 box(x,y,.025,len,1.1,0,0x91c7cb,0,.46);
 box(x,y,.035,len,.045,1.1,iron);
}
// La cubierta del acceso se conserva en ambas alternativas.
function studioFront(){
 const {x,y,width,depth,wall,top,fascia}=plantas.balcony;
 box(x,y,width,depth,.19,-.21,0xb1ada1);
 box(x,y,width,depth,fascia,top-fascia,0x323337).name='visera';
 box(x,y,wall,depth,top+.02-fascia,-.02,cream).name='muro lateral';
 for(let i=0;i<8;i++)box(x+wall,y+i*depth/8,width-wall,depth/8-.004,.02,-.02,oak);
 box(x+wall,y+.02,width-wall,.018,1.09,0,0x90bcca,0,.38).name='baranda';
 for(const z of [0,1.09])box(x+wall,y+.01,width-wall,.035,z?.026:.046,z,iron);
 for(const n of [1,2])box(x+wall+(width-wall)*n/3,y+.019,.008,.02,1.09,0,0x849fa4);
}
function slider(x,y,w){
 const h=2.45;
 for(const z of [0,h-.04])box(x,y-.065,w,.13,.04,z,iron);
 for(const pos of [x,x+w-.04])box(pos,y-.065,.04,.13,h,0,iron);
 for(let i=0;i<2;i++){
  const start=x+(i&&!opened?w/2:0),track=y-.046+i*.06;
  box(start,track,w/2,.022,h-.08,.04,0xa8d5e0,0,.34).name='hoja corrediza';
  for(const edge of [start,start+w/2-.04])box(edge,track-.009,.04,.04,h-.08,.04,iron);
  if(i)box(start+.045,track,.025,.07,.28,.9,iron);
 }
}
function architecture(data,A){
 if(!A)studioFront();
 // Paños de losa sin cubrir el hueco de escalera ni el vacío del living.
 for(const [x,y,w,d] of [[1.02,A?3.9:4.7,3.74,A?4.04:3.24],[4.76,3.9,3.4,A?5.48:6.52],
 [1.02,7.94,.2,3.16],plantas.bath.slab,[3.84,7.94,.92,3.16],
 [3.545,9.90,.295,1],[1.22,10.9,2.62,.2],[4.76,A?9.38:10.42,A?.08:.28,A?1.72:.68]])
  box(x,y,w,d,.2,-.2,0xd7c7b2);
 if(!A)box(5.04,10.42,3.12,.68,.15,-.22,0xaca89e);
 else rail(4.84,9.38,1.52);

 if(!completa){
 for(let i=0;i<7;i++)box(1.22,8.045+i*.265,1,.264,.17,(i-13)*.17,oak);
 box(1.22,9.90,1,1,.17,-7*.17,oak);
 for(let i=0;i<5;i++)box(2.22+i*.265,9.9,.264,1,.17,(i-6)*.17,oak);
 }
 for(const [x,y,w,d] of [[1.22,A?4.1:4.9,3.62,A?1.93:1.13],[1.22,6.03,2.5,.85],[4.96,4.1,3,A?5.16:6.12]])
  box(x,y,w,d,.008,0,0xe1c3a0);
 box(1.22,7,2.5,.82,.012,0,0xc0d1cd);box(2.32,7.82,1.4,1.98,.012,0,0xc0d1cd);
 const holes=[];
 for(const [x,y,u,v] of data.windows){
  if(!A && y===4.80 && v===y){
   holes.push([x,y,u,v,0,2.45]);slider(x,y,u-x);continue;
  }
  const side=x===u,low=side&&x<2?1.55:1,high=side&&x<2?2.22:2.45;
  holes.push([x,y,u,v,low,high]);
  const pane=(a,b,z,h,c=iron,opacity=1)=>box(x+(side?-.025:a),y+(side?a:-.025),side?.05:b,side?b:.05,h,z,c,0,opacity);
  const length=u-x+v-y;
  pane(0,length,low,high-low,0xa9d5e0,.48);
  for(const p of [0,length-.045,...(length>1?[length/2]:[])])pane(p,.045,low,high-low+.01).scale.set(side?1.12:1,1,side?1:1.12);
  for(const p of [low,high-.04])pane(0,length,p,.04).scale.set(side?1.12:1,1,side?1:1.12);
 }
 for(const [x,y,a,b,sign] of data.doors){
  holes.push([x,y,x+a,y+b,0,2.16]);
  const dx=opened?-b*sign:a,dy=opened?a*sign:b;
  const x0=x+Math.min(0,dx),y0=y+Math.min(0,dy);
  box(x0-(dx?0:.022),y0-(dy?0:.022),Math.abs(dx)||.044,Math.abs(dy)||.044,2.15,0,oak);
  box(x+dx*.88-.06,y+dy*.88-.06,.12,.12,.035,1,iron);
 }
 const [sx,sy,ex,ey]=data.slide;
 holes.push([sx,sy,ex,ey,0,2.16]);box(sx-.02,sy+(opened?.82:0),.04,.80,2.15,0,oak);
 // Cortar cada muro en los vanos dibujados por plantas.py.
 for(const [x,y,w,d] of data.walls){
  const side=d>w, from=side?y:x,end=from+(side?d:w);
  const segment=(a,b,z,h)=>{if(b-a>.0001)box(side?x:a,side?a:y,side?w:b-a,side?b-a:d,h,z)};
  let cursor=from;
  const cuts=holes.filter(([p,q,u,v])=>side?p===u&&p>=x&&p<=x+w:q===v&&q>=y&&q<=y+d)
    .map(([p,q,u,v,l,h])=>[side?Math.min(q,v):Math.min(p,u),side?Math.max(q,v):Math.max(p,u),l,h]).sort((a,b)=>a[0]-b[0]);
  for(const [start,stop,lo,hi] of cuts){
   const a=Math.max(cursor,start),b=Math.min(end,stop);
   if(b<=a)continue;
   segment(cursor,a,0,2.8);if(lo)segment(a,b,0,lo);segment(a,b,hi,2.8-hi);cursor=b;
  }
  segment(cursor,end,0,2.8);
 }
 roof=new T.Group();scene.add(roof);
 for(const [x,y,w,d] of [[1.02,A?3.9:4.7,3.74,A?7.2:6.4],[4.76,3.9,3.4,A?7.5:6.52], ...(A?[]:[[4.76,10.42,.28,.68]])]){
  const panel=box(x,y,w,d,.14,2.8,linen);panel.castShadow=false;roof.add(panel);
 }
}
function oval(x,y,w,d,h,z,c){
 const m=new T.Mesh(new T.CylinderGeometry(1,.9,h,32),new T.MeshStandardMaterial({color:c}));
 m.position.set(x,z+h/2,-y);m.scale.set(w/2,1,d/2);
 m.receiveShadow=true;m.castShadow=true;scene.add(m);
}
function chair(x,y,c){
 box(x-.215,y-.21,.43,.42,.1,.42,c,.044);
 box(x-.055,y-.055,.11,.11,.42,0,iron);
 box(x-.2,y-.2,.4,.4,.04,0,iron);
}
function furniture(A){
 if(A){
  box(4.24,4.1,.60,1.10,2.65,0,walnut);
  for(const y of [4.10,4.65])box(4.23,y,.025,.54,2.6,.035,oak);
  box(6.27,7.22,1.6,.70,.052,.735,oak,.014).name='escritorio';
  for(const x of [6.30,7.80])box(x,7.25,.04,.64,.735,0,iron);
  box(6.70,7.33,.74,.05,.41,.96,iron,.02);box(7.05,7.34,.045,.04,.23,.78,iron);
  box(6.84,7.66,.46,.16,.018,.79,iron);chair(7.07,8.24,iron);
  box(6.86,8.40,.42,.08,.54,.5,iron,.035);
  box(4.96,8.96,3,.30,.74,0,oak).name='biblioteca';
  for(let i=0;i<=5;i++){
   box(4.96,8.96,3,.30,.035,.74+i*.40,oak);
   box(4.96+i*.593,8.96,.035,.30,2,.74,oak);
  }
  for(let i=0;i<25;i++)for(let j=0;j<5;j++)
   box(5.01+(i%5)*.593+j*.07,8.99,.065,.21,.19+(i+j)%4*.026,.775+Math.floor(i/5)*.4,[linen,sage,walnut,iron][(2*i+j)%4]);
 }else{
 box(1.22,5.11,.65,1.4,.052,.735,oak,.014);
 for(const y of [5.14,6.44])box(1.25,y,.56,.04,.735,0,iron);
 box(1.32,5.50,.045,.6,.36,.96,iron,.02);box(1.34,5.78,.04,.045,.23,.78,iron);
 box(1.62,5.60,.15,.42,.018,.79,iron);chair(2.21,5.81,iron);
 box(2.37,5.60,.08,.42,.54,.5,iron,.035);
 box(1.22,6.58,2.5,.30,.74,0,oak);
 for(let i=0;i<=5;i++)box(1.22,6.58,2.5,.30,.035,.74+i*.40,oak);
 for(let i=0;i<5;i++)box(1.22+i*.615,6.58,.036,.30,2,.74,oak);
 for(let i=0;i<16;i++)for(let j=0;j<5;j++)
  box(1.27+(i%4)*.615+j*.07,6.61,.065,.21,.19+(i+j)%4*.026,.775+Math.floor(i/4)*.4,[linen,sage,walnut,iron][(2*i+j)%4]);
 }
 // Baño.
 box(1.22,7,1.1,.82,.03,.012,linen);
 box(2.31,7.5,.02,.32,2.10,.04,0x86c6cd,0,.32);
 box(1.41,7.76,.025,.05,1.5,.75,iron);box(1.33,7.5,.19,.31,.028,2.23,iron);
 for(const y of plantas.bath.fixtures){
  box(2.32,y-.15,.44,.30,.29,.01,linen,.08);
  oval(2.645,y,.65,.36,.16,.28,linen);
  oval(2.70,y,.42,.255,.014,.44,0xb8d3cf);
  if(y>8.5)box(2.32,y-.17,.16,.34,.37,.44,linen,.05);
  else box(2.43,y-.018,.075,.035,.11,.44,iron);
 }
 // Mesada al fondo. La bacha se alinea con la zona libre junto al inodoro.
 const [cx,cy,cw,cd]=plantas.bath.counter;
 box(cx,cy+.035,cw,cd-.035,.53,.31,walnut);
 for(const z of [.32,.58]){
  box(2.99,cy+.01,.72,.03,.245,z,oak,.008);
  box(3.25,cy,.2,.02,.018,z+.19,iron);
 }
 box(cx,cy,cw,cd,.06,.84,linen,.014).name='mesada';
 box(...plantas.bath.sink,.01,.90,0xa4bdbe);
 box(3.32,9.74,.025,.035,.14,.9,iron);
 box(3.32,9.63,.025,.135,.025,1.04,iron);
 box(2.36,9.77,1.32,.025,.91,1.05,0xa1babb);
 for(const z of [.32,.58]){
  box(2.34,cy+.005,.63,.025,.245,z,walnut);
  box(2.35,cy,.61,.016,.22,z+.01,iron);
  for(let i=0;i<3;i++)box(2.43,cy-.008,.44,.06,.06,z+.015+i*.064,i===1?sage:linen,.02);
 }
 // Dormitorios.
 for(const y of (A?[6.5]:[6.5,7.22])){
  box(6.31,y,1.5,.6,2.65,0,walnut);
  for(let i=0;i<3;i++)box(6.32+i*.5,y+(y<7?-.01:.58),.486,.03,2.6,.035,oak);
 }
 box(5,4.89,.69,1.28,.18,.24,linen,.04);
 for(const x of [5,5.66]){
  for(let i=0;i<17;i++)box(x,4.89+i*.078,.03,.028,.85,0,oak);
  box(x,4.89,.03,1.28,.044,.85,oak);
 }
 for(const y of [4.89,6.14])box(5,y,.69,.03,.89,0,oak);
 box(7.43,5.27,.53,.94,.84,0,oak);box(7.46,5.30,.47,.88,.09,.84,linen,.04);
 for(let i=0;i<3;i++)box(7.42,5.28,.02,.92,.26,.025+.27*i,cream);
 box(7.04,4.28,.72,.72,.43,0,sage,.14);box(7.04,4.28,.72,.18,.78,0,sage,.09);
 const [x,y,w,d]=A?[1.28,5.90,1.96,.93]:[7,8.16,.93,1.96];
 box(x,y,w,d,.33,0,oak,.05);box(x,y,w,d,.18,.33,linen,.07);
 box(x+.03,y+.03,A?1.31:.87,A?.87:1.31,.12,.46,sage,.05);
 box(x+(A?1.52:.12),y+(A?.13:1.52),A?.35:.69,A?.67:.35,.14,.5,linen,.06);
 const dx=A?1.40:5.08,dy=A?4.10:9.58;
 box(dx,dy,.93,.47,.05,.72,oak);
 for(const t of [0,.88])box(dx+t,dy,.05,.47,.72,0,oak);
 chair(dx+.47,A?4.82:dy-.22,walnut);
}
function dispose(){
 scene?.traverse(o=>{if(o.isInstancedMesh)o.dispose();o.geometry?.dispose();o.material?.dispose();o.shadow?.dispose()});
}
function render(){
 if(!flat)renderer.render(scene,camera);
}
function build(){
 renderer.shadowMap.needsUpdate=true;
 dispose();scene=new T.Scene();scene.background=new T.Color(0xedeae0);
 ambient=new T.HemisphereLight(0xfff9ef,0xd4ccbf,lights?.66:.60);scene.add(ambient);
 sun=new T.DirectionalLight(0xfff1d6,.44);sun.position.set(1,10,-13);
 sun.target.position.set(4,0,-7);scene.add(sun,sun.target);
 Object.assign(sun.shadow.camera,{left:-6,right:6,top:6,bottom:-6,near:.1,far:30});
 sun.shadow.mapSize.set(1024,1024);sun.castShadow=true;sun.shadow.normalBias=.012;
 architecture(plantas[version],version==='a');furniture(version==='a');
 roof.visible=view>1;
 if(lights)for(const [x,y] of [[2.8,5.6],[3,8],[6.4,5.5],[6.4,8.7],[4.33,9.1]]){
  const bulb=new T.PointLight(0xffdfac,.40,4);bulb.position.set(x,2.58,-y);scene.add(bulb);
 }
 if(completa){buildHouse(version==='a');section()}
 render();
}
function look(){
 camera.lookAt(camera.position.x+Math.sin(angle)*Math.cos(pitch),camera.position.y+Math.sin(pitch),camera.position.z-Math.cos(angle)*Math.cos(pitch));render();
}
function center(){
 renderer.shadowMap.needsUpdate=true;
 const [, ,x,y,z,u,v,h]=views[view];
 orbit.enabled=view<2||completa&&[9,10].includes(view);roof.visible=view>1;
 if(completa){section();if(orbitHouse()){render();return}}
 if(view<2){
  camera.fov=40;camera.updateProjectionMatrix();
  const r=(view===1?4.95:5.45)/Math.tan(Math.PI/9)/Math.min(1,camera.aspect);
  const ref=completa?3.8:.6;
  orbit.target.set(4.59,ref,-7.65);
  camera.position.set(4.59+(view?0:r*.24),r+ref,-7.65+(view?.001:r*.42));
  orbit.update();
 }else{
  camera.fov=82;camera.updateProjectionMatrix();camera.position.set(x,completa?(view<=8||view===views.length-1?4.75:1.55):z,-y);
  angle=Math.atan2(u-x,v-y);pitch=Math.atan2(h-z,Math.hypot(u-x,v-y));look();
 }
 render();
}
function resize(){
 if(flat)return;
 const w=canvas.clientWidth,h=canvas.clientHeight;
 renderer.setSize(w,h,false);camera.aspect=w/h;center();
}
function init(){
 renderer=new T.WebGLRenderer({canvas,antialias:true});renderer.setPixelRatio(Math.min(completa?1.5:2,devicePixelRatio));
 renderer.shadowMap.enabled=true;renderer.shadowMap.autoUpdate=false;renderer.shadowMap.type=T.PCFSoftShadowMap;
 camera=new T.PerspectiveCamera(40,1,.03,90);
 orbit=new T.OrbitControls(camera,canvas);orbit.maxPolarAngle=Math.PI*.49;
 orbit.addEventListener('change',render);
 canvas.onpointerdown=e=>{if(!orbit.enabled){canvas.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY,angle,pitch]}};
 canvas.onpointermove=e=>{
  if(!drag)return;
  angle=drag[2]-(e.clientX-drag[0])*.006;
  pitch=Math.max(-1.48,Math.min(1.48,drag[3]+(e.clientY-drag[1])*.006));look();
 };
 canvas.onlostpointercapture=()=>drag=null;
 window.addEventListener('resize',resize);
}
function update(){
 const data=plantas[version];
 const balcony=version==='b';
 views[2]=balcony?baseViews[2]:['Estudio','6,12 m² · Biblioteca de 3 m y escritorio de 1,60 × 0,70 m',5.16,8.02,1.55,7.55,8.19,1.10];
 views[6]=balcony?baseViews[6]:['Dormitorio flexible','9,11 m² en L · Placard de 1,10 m',4.50,5.77,1.5,1.50,5.44,1];
 views[7]=balcony?baseViews[7]:['Pasillo','Paso de 1 m · Dormitorios al frente',4.32,10.51,1.55,4.32,6.2,1.3];
 $('#sol').hidden=flat||!completa;
 $('#pb').setAttribute('aria-pressed',flat&&planoPB);
 const key=flat&&planoPB?'pb':facade?(balcony?'frente-techo':'frente-a'):version;
 $('#drawing').src=imageUrl(key);
 $('#drawing').alt=planoPB?'Planta baja común':(facade?'Fachada de calle':views[0][0]+(version==='a'?' con doble altura':' sin doble altura'))+(balcony?' con balcón y visera grafito':' sin balcón');
 $('#metric').textContent='PA '+data.area+' m² · Casa '+data.total+' m²'+(balcony?' sin computar balcón':'');
 $('#notice').textContent='Supera los 140 m² en '+data.excess+' m² sin contar el balcón. '+(balcony?'En consulta · Balcón de 2,99 m². Lindero a 1,20 m del piso transitable. Regla general de 3 m.':'');
 $('#view').options[views.length-1].disabled=!balcony;
 $('#front').setAttribute('aria-pressed',facade);
 $('#drawing').hidden=!flat;canvas.hidden=flat;$('#tools').hidden=flat;
 for(const b of document.querySelectorAll('[data-id]'))b.setAttribute('aria-pressed',b.dataset.id===version);
 $('#plan').setAttribute('aria-pressed',flat&&!facade&&!planoPB);$('#model').setAttribute('aria-pressed',!flat);
 $('#doors').textContent=opened?'Cerrar puertas':'Abrir puertas';
 $('#light').textContent=lights?'Apagar luces':'Encender luces';
 $('#hint').textContent=flat?'':view<2||completa&&[9,10].includes(view)?'Arrastrá para girar · Pellizcá para acercar':'Arrastrá para mirar alrededor';
 $('#info').textContent=facade?'Fachada de la opción seleccionada. Materiales y paisaje ilustrativos.':(flat?'':views[view][1]+' · ')+(version==='a'?'Vacío de 5,58 m² sobre el living. Dos dormitorios al frente y estudio con ventana lateral.':'Sin doble altura. El dormitorio flexible abre al jardín.');
 if(balcony)$('#info').textContent+=' Visera grafito de 3,74 × 0,80 m y canto de 20 cm.';
 if(balcony)$('#info').textContent+=' Si el IPV computa el balcón completo, el total sería de '+plantas[version].full+' m².';
}
for(const b of document.querySelectorAll('[data-id]'))b.onclick=()=>{
 version=b.dataset.id;
 if(version==='a' && view===views.length-1){view=2;$('#view').value=view}
 update();
 if(!flat){build();center()}
};
$('#front').onclick=()=>{flat=facade=true;update()};
$('#plan').onclick=()=>{flat=true;facade=false;update()};
$('#model').onclick=()=>{
 try{if(!renderer)init();planoPB=flat=facade=false;update();build();resize()}
 catch(err){flat=true;update();$('#hint').textContent='No se pudo iniciar el 3D. Podés ver las dos plantas o descargar el PDF.';console.error(err)}
};
$('#doors').onclick=()=>{opened=!opened;update();build()};
$('#light').onclick=()=>{lights=!lights;update();build()};
$('#view').onchange=e=>{view=Number(e.target.value);update();center()};
$('#reset').onclick=center;
update();
if(completa)houseControls();
