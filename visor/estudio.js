// Intersecciones de rayos contra sólidos opacos. Los vidrios claros dejan pasar el rayo.
const curtain=std('#bba98b',{map:T.plaster});
const blinds=[
 box(3.61,11.14,6.05,11.174,3.62,5.88,curtain,G.pa),
 box(5.16,11.14,8.85,11.174,.165,2.94,curtain,G.pb),
 box(9.12,11.14,11.05,11.174,.165,2.8,curtain,G.pb),
 box(11.24,8.55,11.274,10.45,1.46,2.54,curtain,G.pb)
];
blinds.forEach(m=>m.visible=false);
$('blinds').onchange=e=>{
 const mask=+e.target.value;
 blinds.forEach((o,i)=>o.visible=!!(mask&(i?2:1)));lighting();
};
S.updateMatrixWorld(true);
// FISICA
const blockers=[];
S.traverse(o=>{
 if(!o.isMesh||!o.castShadow||[M.rail,M.glass,M.led].includes(o.material))return;
 const geo=o.geometry;if(!geo.boundingBox)geo.computeBoundingBox();
 const matrix=new THREE.Matrix4();
 for(let j=0;j<(o.count??1);j++){
  if(o.isInstancedMesh){o.getMatrixAt(j,matrix);matrix.premultiply(o.matrixWorld)}
  else matrix.copy(o.matrixWorld);
  const b=geo.boundingBox.clone().applyMatrix4(matrix);
  if(b.max.y<.26)continue;
  blockers.push({b,o,moving:o.parent?.parent?.parent===doorRoot});
 }
});
const sampleGroups=[
 ['Ventanal del estar',5.2,8.8,.15,2.95,11.021],
 ['Vidrio alto',3.65,6,3.65,5.85,11.021],
 ['Suite norte',1.7,4.6,.6,2.7,20.121],
 ['Dormitorio 3 · este',4.2,6.4,4.7,5.73,9.021,true],
 ['Pantalla de TV',8.46,9.78,.91,1.63,3.626,true],
 ['Comedor norte',9.15,10.95,.15,2.75,11.021],
 ['Comedor este',8.6,10.4,1.5,2.5,11.121,true],
 ['Suite este',17.6,19.8,.15,2.7,5.121,true],
 ['Dormitorio 2 sur',3.2,4.6,3.75,5.75,3.48,false,true],
 ['Dormitorio 3 sur',6.4,8.6,3.9,5.8,3.48,false,true],
 ['Dormitorio 4 norte',6.75,8.8,3.37,5.8,11.021],
 ['Dormitorio 4 este',9.2,10.7,3.65,5.8,9.021,true]
].map(([name,lo,hi,z1,z2,offset,east,south])=>{
 const points=[];
 for(let i=0;i<5;i++)for(let j=0;j<5;j++){
 const a=lo+(hi-lo)*(i+.5)/5,b=z1+(z2-z1)*(j+.5)/5;
 points.push(new THREE.Vector3(east?offset:a,b,east?-a:-offset));
 }
 return {name,points,east,south};
});
const ray=new THREE.Ray(),hit=new THREE.Vector3();
function probes(p){
 ray.direction.set(p.x,p.y,p.z);
 const relevant=blockers.filter(({o,b})=>o.visible&&b.max.y>.55&&(p.x>0?b.max.x>1.7:b.min.x<9.03));
 $('probes').innerHTML=sampleGroups.slice(0,5).map(({name,points,east})=>{
 let count=0;
 if(p.y>0&&(east?p.x>0:p.z<0)){
 for(const point of points){
 ray.origin.copy(point);
 if(!relevant.some(({b})=>ray.intersectBox(b,hit)!==null))count++;
 }
 }
 return '<div><span>'+name+'</span><meter min="0" max="25" value="'+count+'"></meter><b>'+count*4+' %</b></div>';
 }).join('');
}
// Tapas de los muros cortados. No aportan sombra a la escena.
const caps=[null,new THREE.Group(),new THREE.Group()];
for(let level of [1,2]){
 const z=level===1?4.91:1.7;
 const mat=new THREE.MeshBasicMaterial({color:0x353c38});
 for(const w of GEO.wall){
  if(w.z1>=z||w.z2<=z)continue;
  const piece=(a,b)=>{
   if(b<=a)return;
   const x=w.dir==='x',mid=(a+b)/2;
   part(new THREE.BoxGeometry(x?b-a:w.t,.012,x?w.t:b-a),x?mid:w.c,x?w.c:mid,z-.007,mat,caps[level]).castShadow=false;
  };
  let start=w.a;
  for(const [a,b,s,h] of w.ops)if(s<z&&h>z){piece(start,a);start=b}
  piece(start,w.b);
 }
 S.add(caps[level]);
}
// Fusionar geometría estática por material para reducir las llamadas de dibujo.
function batch(){
 const groups=new Map();
 S.updateMatrixWorld(true);
 for(const g of Object.values(G)){
 for(const o of g.children){
  if(!o.isMesh||o.isInstancedMesh||Array.isArray(o.material)||o.material.transparent||blinds.includes(o)||o===awning||fins.includes(o))continue;
  const k=o.material.id+"-"+o.castShadow+"-"+Math.floor(o.position.z/9)+"-"+Math.floor(o.position.y/3.35);
  if(!groups.has(k))groups.set(k,[]);
  groups.get(k).push(o);
 }
 }
 for(const list of groups.values()){
  if(list.length<2)continue;
  const parts=list.map(o=>o.geometry.clone().applyMatrix4(o.matrixWorld));
  const m=new THREE.BufferGeometry();
  for(const attr of ['position','normal','uv']){
   const size=attr==='uv'?2:3;
   const data=new Float32Array(parts.reduce((s,g)=>s+g.attributes.position.count*size,0));
   let start=0;
   for(const g of parts){
    if(g.attributes[attr])data.set(g.attributes[attr].array,start);
    start+=g.attributes.position.count*size;
   }
   m.setAttribute(attr,new THREE.BufferAttribute(data,size));
  }
  const indices=[];let base=0;
  for(const g of parts){
   const n=g.attributes.position.count;
   if(g.index)for(const i of g.index.array)indices.push(base+i);
   else for(let i=0;i<n;i++)indices.push(base+i);
   base+=n;
  }
  m.setIndex(indices);
  const mesh=new THREE.Mesh(m,list[0].material);
  mesh.castShadow=list[0].castShadow;mesh.receiveShadow=true;
  S.add(mesh);
  list.forEach(o=>o.removeFromParent());
 }
}
batch();
