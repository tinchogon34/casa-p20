// Coordenadas Three en metros. Capturar las cajas antes de agrupar los materiales.
const solids=[], radius=.19, height=1.72, person={x:0,y:0,z:0}, probe=new THREE.Vector3();
const clamp=THREE.MathUtils.clamp;
let walking=false;
for(const group of Object.values(G))group.traverse(o=>{
 if(!o.isMesh||o.isInstancedMesh||[M.zanca,M.led,M.leafA,M.leafB,M.vine,M.olive,M.water].includes(o.material))return;
 const b=new THREE.Box3().setFromObject(o);
 if(b.max.y<-.1||b.min.y>5.2||b.max.y-b.min.y<.01)return;
 solids.push({b,o});
});
// Índice de celdas de 1 m para evitar recorrer el mobiliario completo en cada paso.
const nearCell=new Map();
for(const item of solids){
 const {min,max}=item.b;
 for(let x=Math.max(0,Math.floor(min.x-radius));x<=Math.min(17,max.x+radius);x++){
  for(let z=Math.max(-30,Math.floor(min.z-radius));z<=Math.min(4,max.z+radius);z++){
   const key=x*40+z;
   if(!nearCell.has(key))nearCell.set(key,[]);
   nearCell.get(key).push(item);
  }
 }
}
function arrange(d,v){
 d.value=v;
 for(const p of d.parts){
  p.move(v);p.pivot.updateWorldMatrix(true,true);p.inv.copy(p.pivot.matrixWorld).invert();
 }
}
doors.forEach(d=>arrange(d,0));
function obstructs(d,{x,y,z}){
 if(y>=d.base.position.y+d.H||y+height<=d.base.position.y)return false;
 return d.parts.some(p=>{
  probe.set(x,y,z).applyMatrix4(p.inv);
  return (probe.x-clamp(probe.x,0,p.width))**2+Math.max(0,Math.abs(probe.z)-p.depth/2)**2<radius**2;
 });
}
function advanceDoor(d,dt){
 const old=d.value,end=old+clamp(d.target-old,-dt*1.55,dt*1.55);
 const steps=Math.ceil(Math.abs(end-old)/.035);
 for(let j=1;j<=steps;j++){
  const prev=d.value;
  arrange(d,j===steps?end:old+(end-old)*j/steps);
  if(walking&&obstructs(d,person)){
   arrange(d,prev);d.target=old<end?0:1;
   return false;
  }
 }
 return true;
}
// El cilindro puede salvar un peldaño. Se comprueba también la altura libre.
function support(x,z,y){
 if(x<.25||x>17||z>4||z< -29.7||x>8&&x<13&&z< -20.8&&z> -25.2)return null;
 let floor=0,ceil=Infinity;
 for(const {b:{min,max},o} of nearCell.get(Math.floor(x)*40+Math.floor(z))||[]){
  if(!o.visible||x<min.x-radius||x>max.x+radius||z<min.z-radius||z>max.z+radius)continue;
  if((x-clamp(x,min.x,max.x))**2+(z-clamp(z,min.z,max.z))**2>=radius**2)continue;
  if(max.y<=y+.207)floor=Math.max(floor,max.y);
  else ceil=Math.min(ceil,min.y);
 }
 if((typeof blocksShade==="function"&&blocksShade(x,floor,z))||ceil<floor+height||floor<y-.35||doors.some(d=>obstructs(d,{x,y:floor,z})))return null;
 return floor;
}
function stride(dx,dz){
 const steps=Math.ceil(Math.hypot(dx,dz)/.035);
 for(let i=0;i<steps;i++){
  for(const axis of ['x','z']){
   const next={...person};next[axis]+=(axis==='x'?dx:dz)/steps;
   const y=support(next.x,next.z,next.y);
   if(y!==null){person[axis]=next[axis];person.y=y}
  }
 }
}
const stops=[
 ['Entrada',3.81,3.3,0,0],['Living',7.35,10.36,0,1.91],['Cocina',7.87,6.88,0,3.14],
 ['Comedor',10.55,10.47,0,2.35],['Galería',7.36,12,0,0],['Jardín',7.34,26.8,0,3.14],
 ['Suite',4.53,19.46,0,2.32],['Escalera',1.73,6.56,0,0],['Distribuidor PA',3.18,7.64,S1,-1.57],
 ['Dormitorio 2',4.96,6.14,S1,2.42],['Dormitorio 3',6.51,6.13,S1,-2.42],
 ['Estudio',6.72,9.96,S1,-2.40,-.32],['Terraza',7.38,11.79,S1,-1.52],['Cochera',10.65,1.35,0,0],
 ['Toilette',2.24,4.94,0,2.1],['Baño suite',2.18,14.55,0,.48],
 ['Baño PA',2.36,6.4,S1,2.9],['Lavandería',4.42,12.78,0,2.02],
 ['Vestidor',4.24,15.75,0,1.86],['Patio de servicio',1.92,12.2,0,-.6],
 ['Mirador Andes',3.75,13.3,S1,103.5*Math.PI/180,.035]
];
