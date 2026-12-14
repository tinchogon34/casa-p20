// Doble roller interior. Ejes en metros del modelo. Las hojas de paso van por separado.
const shades=[],shadeRoot=new THREE.Group();
S.add(shadeRoot);
const linenMap=ctex(256,256,(ctx,w,h)=>{
 ctx.fillStyle='#fffaf3';ctx.fillRect(0,0,w,h);
 for(let i=0;i<w;i+=2){
  ctx.fillStyle=i%8?'#eee9e1':'#dcd5c8';ctx.fillRect(i,0,1,h);
  ctx.fillStyle='rgba(160,143,126,.17)';ctx.fillRect(0,i,w,1);
 }
},.55);
const cassette=std('#dfd7ca',{roughness:.52}),hem=std('#b8ad9c',{metalness:.18,roughness:.44});
const voile=std('#e0d3b9',{map:linenMap,transparent:true,opacity:.68,depthWrite:false,side:THREE.FrontSide});
const opaque=std('#dccfb9',{map:linenMap,bumpMap:linenMap,bumpScale:.0018});
const roomsShade=['Suite','Dormitorio 2','Dormitorio 3','Dormitorio 4 · Estudio','Living','Comedor','Cocina'];
const shadeGroups=['Toda la casa','Dormitorios y estudio','Área social',...roomsShade];
const shadeModes=['Abierta','Filtro solar','Blackout'];
const ambientShade={value:new Float32Array(7).fill(1)};
function roller(room,label,probeID,face,c,a,b,bottom,top,pass=false){
 const east=face==='E',sign=face==='S'?1:-1;
 const group=new THREE.Group(),span=b-a,H=top-bottom;
 group.position.set(east?c:(a+b)/2,top,east?-(a+b)/2:-c);
 group.rotation.y=east?Math.PI/2:0;shadeRoot.add(group);
 const sheet={room,label,probeID,face,c,a,b,bottom,top,pass,mode:0,group};
 shades.push(sheet);
 function partShade(x,y,d,w,h,t,mat){
  const mesh=new THREE.Mesh(new THREE.BoxGeometry(w,h,t),mat);
  mesh.position.set(x,y,east?-d:-sign*d);
  mesh.userData.roller=sheet;mesh.receiveShadow=true;
  group.add(mesh);return mesh;
 }
 partShade(0,.004,.119,span+.014,.094,.127,cassette);
 for(const end of [-1,1]){
  partShade(end*(span/2-.011),-H/2,.112,.022,H,.084,hem);
  partShade(end*(span/2-.011),-H/2,.158,.019,H,.01,cassette);
 }
 sheet.layers=[voile,opaque].map((mat,i)=>{
  const d=.086+i*.049;
  const fabric=partShade(0,-H/2,d,span-.012,H,.006,mat);
  const bar=partShade(0,-H,d,span-.018,.031,.022,hem);
  fabric.castShadow=true;
  const uv=fabric.geometry.attributes.uv;
  for(let j=0;j<uv.count;j++)uv.setXY(j,uv.getX(j)*span,uv.getY(j)*H);
  return {fabric,bar};
 });
 // Un filtro corta el haz directo. La transmisión difusa se aproxima por ambiente.
 sheet.bounds=new THREE.Box3();
 layoutShade(sheet,0,0);
}
function layoutShade(s,f,b){
 const H=s.top-s.bottom;
 s.filter=f;s.dark=b;
 s.layers.forEach(({fabric,bar},i)=>{
  const v=i?b:f;
  fabric.visible=bar.visible=v>.001;
  fabric.scale.y=Math.max(.001,v);fabric.position.y=-H*v/2;
  bar.position.y=-H*v+.015;
 });
 const cloth=s.layers[f>=b?0:1].fabric;
 cloth.updateWorldMatrix(true,false);
 s.bounds.setFromObject(cloth);
}
roller(0,'Norte',2,'N',20.1,1.7,4.6,.60,2.70);
roller(0,'Este · fijo',7,'E',5,17.6,18.7,.15,2.70,true);
roller(0,'Este · paso',7,'E',5,18.7,19.8,.15,2.70,true);
roller(1,'Sur',8,'S',3.5,3.2,4.6,3.75,5.75);
roller(2,'Sur',9,'S',3.5,6.4,8.6,3.9,5.8);
roller(2,'Este',3,'E',9,4.2,6.4,4.7,5.73);
roller(3,'Terraza · paso',10,'N',11,6.75,7.775,3.37,5.8,true);
roller(3,'Terraza · fijo',10,'N',11,7.775,8.8,3.37,5.8,true);
roller(3,'Este',11,'E',9,9.2,10.7,3.65,5.8);
roller(4,'Galería · fijo',0,'N',11,5.2,7,.15,3,true);
roller(4,'Galería · paso',0,'N',11,7,8.8,.15,3,true);
roller(4,'Doble altura',1,'N',11,3.65,5.79,3.65,5.85);
roller(5,'Galería · fijo',5,'N',11,9.15,10.05,.15,2.75,true);
roller(5,'Galería · paso',5,'N',11,10.05,10.95,.15,2.75,true);
roller(5,'Este',6,'E',11.1,8.6,10.4,1.5,2.5);
roller(6,'Sur · mesada',12,'S',4,6.8,8.6,1.15,2.25);
function shadeHit(s,x,y,z){
 if(!s.pass||y>=s.top||y+height<=s.bottom)return false;
 const u=s.face==='E'?-z:x,v=s.face==='E'?x:-z;
 return Math.abs(v-s.c+.11)<radius+.036&&u>s.a-radius&&u<s.b+radius;
}
function blocksShade(x,y,z){
 return shades.some(s=>(s.mode||s.top-(s.top-s.bottom)*s.filter<y+height)&&shadeHit(s,x,y,z));
}
function shadeFactor(id,point){
 if(id===4){
  let k=1;
  for(const s of shades)if((s.filter||s.dark)&&ray.intersectsBox(s.bounds))k*=s.dark?0:.32;
  return k;
 }
 const s=shades.find(q=>q.probeID===id&&(q.face==='E'?-point.z:point.x)<=q.b+.0001);
 if(!s)return 1;
 const v=(s.top-point.y)/(s.top-s.bottom);
 return s.dark && v<=s.dark ? 0 : s.filter && v<=s.filter ? .32 : 1;
}
function shadeLight(){
 roomsShade.forEach((_,i)=>{
  let area=0,sum=0;
  for(const s of shades)if(s.room===i){
   const a=(s.b-s.a)*(s.top-s.bottom);
   area+=a;sum+=a*(1-s.filter*.68-s.dark*.32);
  }
  ambientShade.value[i]=.025+.975*sum/area;
 });
}
// Atenuar sólo el aporte ambiental de cada recinto, conservando las luces manuales.
const treated=new Set();
S.traverse(o=>{
 if(!o.isMesh)return;
 for(const mat of [].concat(o.material)){
  if(!mat.isMeshStandardMaterial||treated.has(mat))continue;
  treated.add(mat);
  const previous=mat.onBeforeCompile,key=mat.customProgramCacheKey();
  mat.customProgramCacheKey=()=>key+'-roller';
  mat.onBeforeCompile=function(shader,renderer){
   previous.call(this,shader,renderer);
   shader.uniforms.roomDay=ambientShade;
   shader.fragmentShader='uniform float roomDay[7];\n'+shader.fragmentShader.replace('#include <lights_fragment_end>',`
    #include <lights_fragment_end>
    vec3 loc=cameraPosition+(vec4(-vViewPosition,0.)*viewMatrix).xyz;
    float north=-loc.z;
    float indirect=1.;
    if(loc.y<3.16){
      if(north>16.7&&north<20.1&&loc.x>1.12&&loc.x<5.) indirect=roomDay[0];
      if(north>4.&&north<7.6&&loc.x>6.4&&loc.x<9.) indirect=roomDay[6];
      if(north>7.6&&north<11.&&loc.x>3.27&&loc.x<11.1) indirect=mix(roomDay[4],roomDay[5],smoothstep(7.,9.,loc.x));
    }else if(loc.y>=3.35&&loc.y<6.01&&loc.x>1.12&&loc.x<9.&&north>3.5&&north<11.){
      if(north<6.65&&loc.x>2.9) indirect=loc.x<5.88?roomDay[1]:roomDay[2];
      if(north>=6.65&&loc.x>5.99&&(north>8.||loc.x>7.13)) indirect=roomDay[3];
      if(north>8.3&&loc.x>3.55&&loc.x<5.99) indirect=roomDay[4];
    }
    reflectedLight.indirectDiffuse*=indirect;
    reflectedLight.indirectSpecular*=indirect;
   `);
  };
 }
});
let shadeFrame,shadeStart;
function animateShades(now){
 const t=Math.min(1,Math.max(0,(now-shadeStart)/720)),v=t*t*(3-2*t);
 for(const s of shades){
  layoutShade(s,s.startF+((s.mode>0?1:0)-s.startF)*v,s.startB+((s.mode===2?1:0)-s.startB)*v);
 }
 shadeLight();R.shadowMap.needsUpdate=true;draw();
 if(t<1)shadeFrame=requestAnimationFrame(animateShades);
 else{shadeFrame=null;if(study)probes(solar(dayOfYear,hour,rotation))}
}
function commandShade(set,mode){
 const denied=mode&&walking&&set.some(s=>shadeHit(s,person.x,person.y,person.z));
 document.querySelectorAll('.shadeStatus').forEach(o=>o.textContent=denied?'Alejate del ventanal para bajar la tela.':'');
 if(denied)return;
 for(const s of shades){s.startF=s.filter;s.startB=s.dark}
 set.forEach(s=>s.mode=mode);
 refreshShades();
 cancelAnimationFrame(shadeFrame);
 shadeStart=performance.now();
 if(window.matchMedia('(prefers-reduced-motion: reduce)').matches)shadeStart-=750;
 animateShades(performance.now());
}
function selectedShades(id){
 if(id>=10)return [shades[id-10]];
 return shades.filter(s=>id===0||(id===1&&s.room<4)||(id===2&&s.room>=4)||s.room===id-3);
}
const shadePanels=[...document.querySelectorAll('.shadeControls')];
function refreshShades(){
 for(const panel of shadePanels){
  const set=selectedShades(+panel.querySelector('select').value);
  panel.querySelectorAll('button').forEach((b,i)=>b.setAttribute('aria-pressed',set.every(s=>s.mode===i)));
  panel.querySelector('small').textContent=set.every(s=>s.mode===set[0].mode)?'Posición · '+shadeModes[set[0].mode]:'Posiciones distintas';
 }
}
for(const panel of shadePanels){
 const select=document.createElement('select');
 select.setAttribute('aria-label','Ambiente o paño de cortina');
 shadeGroups.forEach((name,i)=>select.add(new Option(name,i)));
 shades.forEach((s,i)=>select.add(new Option(roomsShade[s.room]+' / '+s.label,10+i)));
 select.onchange=refreshShades;
 const choices=document.createElement('div');
 shadeModes.forEach((name,i)=>{
  const b=document.createElement('button');b.textContent=name;
  b.onclick=()=>commandShade(selectedShades(+select.value),i);choices.append(b);
 });
 panel.append(select,choices,document.createElement('small'));
 panel.insertAdjacentHTML('beforeend','<span class="shadeStatus" role="status"></span>');
}
function focusShades(){
 const n=-person.z,x=person.x;
 let room=person.y>=3.3?(n<6.65&&x>2.9?(x<5.88?1:2):x>5.99&&n<11?3:-3):
  n>16.7&&x<5?0:n>=7.6&&n<11&&x>3.3?(x<8?4:5):n>=4&&n<7.6&&x>6.4&&x<9?6:-3;
 $('remote').querySelector('.shadeControls select').value=walking?room+3:({5:7,7:7,8:3,9:9})[index]??0;
 refreshShades();
}
refreshShades();
