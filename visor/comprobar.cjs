const assert=require('node:assert/strict');
const {GEO,support,doors,arrange,person,stride,stops,advanceDoor,start}=require('./modelo.cjs');
assert.equal(GEO.box.filter(b=>b[8]==="cama").length,3);
assert(GEO.box.some(b=>b[8]==="escritorio" && b[4]>3.35));
const entrada=doors.find(d=>d.label==='Entrada');
function verifyStops(){
 for(const [name,x,n,y] of stops)assert.notEqual(support(x,-n,y),null,name);
}
if(process.argv.includes('--opcion-c')){
 assert.equal(stops.length,22);
 assert.equal(doors.length,20);
 assert(!doors.some(d=>d.label==='Cocina'));
 for(const x of [5.67,8.39])for(let n=530;n<=760;n+=5)
  assert.notEqual(support(x,-n/100,.15),null,'Paso junto a la isla');
}
if(process.argv.includes('--c6b')){
 assert.equal(support(12.3,-16.24,.15),null,'Churrasquera sólida');
 assert(Math.abs(support(12.3,-12.7,.15)-.15)<.01,'Galería libre');
 const base=GEO.box.find(b=>b[0]===11.96&&b[4]===.15&&b[6]==='piedra');
 assert(base && base[1]>=30.38/2 && base[3]<=16.99,'Churrasquera en la mitad posterior');
 for(const n of [12.3,12.9,13.5,14.4,15.2,15.6,16.24,16.7])
  assert(Math.abs(support(11.18,-n,.15)-.15)<.01,'Paso entre mesa y churrasquera');
 for(const [x,n] of [[8.9,15.1],[8.87,16.48],[10.1,16.26]])
  assert(Math.abs(support(x,-n,.15)-.03)<.01,'Jardín a nivel del césped');
}
verifyStops();
start();
Object.assign(person,{x:1.73,z:-6.48,y:.15});
for(const [x,n,h] of [[1.73,10.45,2.106],[2.78,10.45,2.106],[2.78,7.62,3.35],
 [2.78,10.45,2.106],[1.73,10.45,2.106],[1.73,6.5,.15]]){
 stride(x-person.x,-n-person.z);
 assert(Math.hypot(person.x-x,person.z+n,person.y-h)<.01,'Escalera');
}
Object.assign(person,{x:3.82,z:-3.3,y:.05});
stride(0,-3.3);assert(person.z> -5.2);
entrada.target=1;assert(advanceDoor(entrada,1));
stride(0,-5.2-person.z);assert(Math.abs(person.z+5.2)<.01);
entrada.target=0;assert(!advanceDoor(entrada,1),'Detención ante una persona');
assert.equal(entrada.target,1);advanceDoor(entrada,1);
stride(0,-1.4);assert(Math.abs(person.z+6.6)<.01);
assert.equal(support(10,-22,0),null,'Borde de pileta');
for(const d of doors)arrange(d,1);
if(process.argv.includes('--c6b')){
 assert.equal(support(12.3,-16.24,.15),null,'Churrasquera sólida');
 assert(Math.abs(support(12.3,-12.7,.15)-.15)<.01,'Galería libre');
 const base=GEO.box.find(b=>b[0]===11.96&&b[4]===.15&&b[6]==='piedra');
 assert(base && base[1]>=30.38/2 && base[3]<=16.99,'Churrasquera en la mitad posterior');
 for(const n of [12.3,12.9,13.5,14.4,15.2,15.6,16.24,16.7])
  assert(Math.abs(support(11.18,-n,.15)-.15)<.01,'Paso entre mesa y churrasquera');
 for(const [x,n] of [[8.9,15.1],[8.87,16.48],[10.1,16.26]])
  assert(Math.abs(support(x,-n,.15)-.03)<.01,'Jardín a nivel del césped');
}
verifyStops();
// Alcanzabilidad por pasos de diez centímetros desde el frente, con las puertas abiertas.
const queue=[[38,-33,.05]],seen=new Set();
const id=(x,z,y)=>x+':'+z+':'+Math.round(y*4);
for(let idx=0;idx<queue.length;idx++){
 const [x,z,h]=queue[idx];
 for(const [nx,nz] of [[x+1,z],[x-1,z],[x,z+1],[x,z-1]]){
  const floor=support(nx/10,nz/10,h);
  if(floor===null)continue;
  const key=id(nx,nz,floor);
  if(!seen.has(key)){seen.add(key);queue.push([nx,nz,floor])}
 }
}
for(const [name,x,n,y] of [...stops,["Ducha suite",2,process.argv.includes('--c6b')?14.18:16.25,.18],["Ducha PA",2,4,3.38]]){
 const near=queue.some(([a,b,h])=>Math.hypot(x-a/10,n+b/10,y-h)<.27);
 assert(near,name+' inaccesible desde el frente');
}
console.log('OK ·',stops.length,'destinos,',doors.length,'aberturas, escalera, obstrucción y acceso a ambas duchas');
// Probar sólo las puertas que usa cada visita y desplazamiento a 30 Hz.
const source=require('node:fs').readFileSync(process.argv.includes('--c6b')?'c6b/escena.js':process.argv.includes('--opcion-c')?'opcion-c/escena.js':'ruta.js','utf8');
const visits=require('node:vm').runInNewContext(source.slice(source.indexOf('const tours=' )).split('let tour=')[0]+';tours');
for(const [i,[name,...route]] of visits.entries()){
 const labels=['Entrada',...[[process.argv.includes('--c6b')?'Comedor':'Living'],['Pasillo privado','Vestidor'],['Estudio','Terraza']][i]];
 for(const d of doors)arrange(d,labels.includes(d.label)?1:0);
 Object.assign(person,{x:3.81,y:.05,z:-3.3});
 for(const [x,n] of route){
  for(let j=0;j<500;j++){
   const vx=x-person.x,vz=-n-person.z,len=Math.hypot(vx,vz);
   if(len<.006)break;
   const scale=Math.min(1,1.38/30/len);stride(vx*scale,vz*scale);
  }
  assert(Math.hypot(x-person.x,n+person.z)<.006,name+' bloqueado en '+x+', '+n);
 }
}
console.log('OK · tres recorridos completos a 30 Hz');
