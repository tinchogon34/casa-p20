// Acabados en escala métrica. Se conserva la textura procedural hasta que termine la carga.
function surface(name,materials,size,scale){
 const t=new THREE.TextureLoader().load('materiales/'+name+'.jpg',()=>{
  t.encoding=THREE.sRGBEncoding;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.setScalar(1/size);
  t.anisotropy=Math.min(4,R.capabilities.getMaxAnisotropy());
  for(const [m,color,exposure] of materials){
   m.color.set(color).multiplyScalar(exposure);m.map=t;
   if(name.startsWith('wood')){const prev=m.onBeforeCompile,key=m.customProgramCacheKey();m.onBeforeCompile=function(shader,renderer){prev.call(this,shader,renderer);shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\n diffuseColor.rgb=mix(vec3(1.23,1.,.79)*dot(diffuseColor.rgb,vec3(.30,.58,.12)),diffuseColor.rgb,.26);')};m.customProgramCacheKey=()=>key+'-wood'}
   if(scale){m.bumpMap=t;m.bumpScale=scale}
   m.needsUpdate=true;
  }
  draw();
 });
}
surface('wood_table_001',[[M.door,'#ffe8cb',5.4],[M.extDoor,'#ead5bf',3.2],[M.wood,'#ffeacd',5],[oak,'#ffeedb',5],[M.slat,'#f4dcb7',4.5]],1.9,.003);
surface('wood_floor_deck',[[M.deck,'#eddaca',1.18],[M.tread,'#d9ccbf',1.2]],2.15,.009);
surface('plastered_wall_02',[[M.rev,'#fffdfa',1.66],[M.int,'#f6fcff',1.74]],3,.008);
surface('stone_wall_02',[[M.piedra,'#ffead5',2.75]],2.4,.052);
M.glass.opacity=.235;M.glass.roughness=.095;
M.pisoInt.roughness=.39;
for(const m of [sage,linen,M.bed,M.sofa,M.rug]){m.bumpMap=T.plaster;m.bumpScale=.004;m.roughness=.93}
// Contacto difuso en rincones y debajo de muebles. Mapas estáticos por planta.
function contact(level,x,n,width,depth){
 const tex=document.createElement('canvas'),density=60;
 tex.width=width*density;tex.height=depth*density;
 const pen=tex.getContext('2d');
 pen.scale(density,density);
 for(const {b:{min:a,max:b},o} of solids){
  if(a.y>level+.46||b.y<level+.12||a.y<level-.5||o.material===M.rail)continue;
  if(b.x-a.x>6&&b.z-a.z>5)continue;
  const fade=a.y-level>.18?.12:.26;
  pen.fillStyle='rgba(30,18,11,'+fade+')';
  pen.fillRect(a.x-x,n+depth+a.z,b.x-a.x,b.z-a.z);
 }
 const softMap=document.createElement('canvas');softMap.width=tex.width;softMap.height=tex.height;
 const ctx=softMap.getContext('2d');
 ctx.filter='blur(7px)';ctx.drawImage(tex,0,0);ctx.filter='blur(2px)';ctx.drawImage(tex,0,0);
 const shadow=new THREE.Mesh(new THREE.PlaneGeometry(width,depth),new THREE.MeshBasicMaterial({
  map:new THREE.CanvasTexture(softMap),transparent:true,depthWrite:false,opacity:.84,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1
 }));
 shadow.rotation.x=-Math.PI/2;shadow.position.set(x+width/2,level+.002,-n-depth/2);
 shadow.raycast=()=>{};S.add(shadow);
}
contact(FL,1,4,8,7);contact(FL,3.1,11,1.9,2.9);contact(FL,1,13.9,4,6.2);
contact(FL,9,7.6,2.1,3.4);contact(FL,5,11,7.8,3.4);
contact(S1,1.12,3.5,7.88,4.8);contact(S1,5.99,8.3,3.01,2.7);
// Bajamos el costo mientras se mueve la cámara y recuperamos nitidez al parar.
const nativeRatio=Math.min(devicePixelRatio,1.5);
let resumeDetail;
function motionResolution(){
 const pixels=innerWidth*innerHeight;
 const limit=R.capabilities.isWebGL2?950000:540000;
 const ratio=Math.min(nativeRatio,Math.sqrt(limit/pixels));
 if(ratio===nativeRatio)return;
 if(R.getPixelRatio()!==ratio)R.setPixelRatio(ratio);
 clearTimeout(resumeDetail);
 resumeDetail=setTimeout(()=>{R.setPixelRatio(nativeRatio);draw()},260);
}
// Lotes móviles por geometría y material. Cada instancia conserva la referencia
// al vano original para selección y el cálculo solar sigue usando sus matrices.
const partsByMat=new Map();
doorRoot.updateMatrixWorld(true);
doorRoot.traverse(o=>{
 if(!o.isMesh||o.material.transparent||o.geometry.type!=='BoxGeometry')return;
 if(!partsByMat.has(o.material))partsByMat.set(o.material,[]);
 partsByMat.get(o.material).push(o);
});
const motionBatches=[];
for(const [mat,objects] of partsByMat){
 if(objects.length<5)continue;
 const batch=new THREE.InstancedMesh(new THREE.BoxGeometry(),mat,objects.length);
 batch.castShadow=batch.receiveShadow=true;
 batch.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
 batch.userData.owners=objects.map(o=>o.parent.userData.door||o.parent.parent.userData.door);
 const scales=objects.map(o=>{
  const {width,height,depth}=o.geometry.parameters;
  // La malla sigue en su grupo para actualizar posición y sombras analíticas.
  o.layers.set(3);o.raycast=()=>{};
  return new THREE.Matrix4().makeScale(width,height,depth);
 });
 S.add(batch);
 motionBatches.push(()=>{
  objects.forEach((o,i)=>batch.setMatrixAt(i,probeMatrix.multiplyMatrices(o.matrixWorld,scales[i])));
  batch.instanceMatrix.needsUpdate=true;
 });
}
const probeMatrix=new THREE.Matrix4();
motionBatches.forEach(sync=>sync());
