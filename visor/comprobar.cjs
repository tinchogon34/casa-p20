const assert=require('node:assert/strict');
// Este archivo fija las cotas de C6b, opción C y el visor anterior. Las variantes se prueban aparte.
if(['living','estudio','frente','arco','acceso','altura','nivel','altura3','nivel3','altura4','descanso'].some(v=>process.argv.includes('--'+v)))throw Error('Usá node c6b/probar-variantes.cjs');
const {GEO,support,doors,arrange,person,stride,stops,advanceDoor,start}=require('./modelo.cjs');
assert.equal(GEO.box.filter(b=>b[8]==="cama").length,3);
assert(GEO.box.some(b=>b[8]==="escritorio" && b[4]>3.35));
const hallL=process.argv.includes('--c6b')&&!process.argv.includes('--libre');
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
function verifyGallery(){
 assert.equal(support(13.68,-13.53,.15),null,'Churrasquera exterior');
 const flue=GEO.box.find(b=>b[6]==='metal'&&b[0]===13.5&&b[1]===13.33);
 assert(flue && flue[0]>12.85 && flue[4]<2.95 && flue[5]>6.6,'Conducto exterior sobre cubierta');
 assert(Math.abs(support(12.95,-13.53,.15)-.15)<.01,'Solado de la churrasquera');
 const deck=GEO.box.find(b=>b[6]==='deck'&&b[0]===9.1&&b[3]===11);
 assert(deck && deck[1]===8.6 && deck[2]===11.9,'Alineación con cochera');
 assert.equal(support(10.55,-8.61,3.4),null,'Baranda frente a la cochera');
 for(let i=90;i<=117;i++)
  assert(Math.abs(support(10.55,-i/10,3.4)-3.4)<.01,'Balcón continuo junto al estudio');
 assert.equal(support(11.81,-9,3.4),null,'Baranda del retorno');
 for(const n of [12.3,12.9,13.5])
  assert(Math.abs(support(11.18,-n,.15)-.15)<.01,'Paso entre mesa y churrasquera');
 for(const [x,n] of [[8.9,15.1],[8.87,16.48],[11.4,15.6],[12.3,16.24]])
  assert(Math.abs(support(x,-n,.15)-.03)<.01,'Jardín a nivel del césped');
}
if(process.argv.includes('--c6b'))verifyGallery();
verifyStops();
start();
if(process.argv.includes('--c6b')){
 const partitions=GEO.wall.filter(w=>w.g==='pa'&&w.dir==='x'&&w.c===7);
 assert.deepEqual(Array.from(partitions,w=>[w.a,w.b,w.t]),[[1.12,2.78,.12],[2.78,9,.12]],'Baño y dormitorios a ras del distribuidor');
 const niches=GEO.box.filter(b=>b[8]==='placard_c' && b[4]===3.35);
 assert.deepEqual(Array.from(niches,b=>Array.from(b.slice(0,4))),[[2.84,6.34,4.64,6.94],[7.1,6.34,8.9,6.94]]);
 for(const x of [4.69,7.05])
  assert(GEO.wall.some(w=>w.g==='pa'&&w.dir==='y'&&w.c===x&&w.t===.10&&w.a===6.34&&w.b===6.94),'Retorno de placard');
 for(const b of niches){
  for(let x=b[0]+.3;x<b[2]-.25;x+=.15){
   assert.notEqual(support(x,-5.93,3.35),null,'Paso frente al placard');
   assert.equal(support(x,-6.6,3.35),null,'Interior del placard');
  }
 }
 for(const x of [2.78,5.87])assert(GEO.wall.some(w=>w.g==='pa'&&w.dir==='y'&&w.c===x&&w.t===.12&&w.a===3.5));
 for(const label of ['Baño PA','Dormitorio 2','Dormitorio 3']){
  const door=doors.find(d=>d.label===label);
  assert.equal(door.base.position.z,-7,label);
  arrange(door,1);
  assert.notEqual(support(door.base.position.x+.45,-7,3.35),null,label);
  arrange(door,0);
 }
 const office=GEO.wall.find(w=>w.g==='pa'&&w.dir==='x'&&w.c===11);
 assert.deepEqual(Array.from(office.ops,o=>Array.from(o.slice(0,2))),[[6.575,8.375]],"La única abertura norte en PA es la salida del estudio");
 const openingNorth=office.ops.find(o=>o[4]==='p');
 assert.deepEqual(Array.from(openingNorth.slice(0,4)),[6.575,8.375,3.37,5.47]);
 const east=GEO.wall.find(w=>w.g==='pa'&&w.dir==='y'&&w.c===9);
 assert(east&&east.a===3.5&&east.b===11&&east.ops.length===0,'Lateral cerrado en dormitorio 3 y estudio');
 const storage=GEO.box.find(b=>b[8]==='archivo');
 assert.deepEqual(Array.from(storage.slice(0,4)),[6.05,8.21,6.37,10.90],'Guardado de pared a pared');
 const terrace=doors.find(d=>d.label==='Terraza');
 arrange(terrace,1);
 assert.notEqual(support(7.025,-11,3.35),null,'Paso al balcón');
 arrange(terrace,0);
 const front=GEO.wall.filter(w=>w.g==='pa'&&w.dir==='x'&&w.c<=3.5);
 assert.equal(front.length,1,'Un solo plano de fachada sur en PA');
 assert.equal(front[0].c,3.5);
 assert.equal(front[0].t,.2);
 const sizes=front[0].ops.map(([l,r,lo,hi])=>[r-l,hi-lo,lo-3.35].map(v=>Math.round(v*100)));
 assert.deepEqual(Array.from(sizes),[[200,140,100],[200,140,100]]);
 assert(!GEO.wall.some(w=>w.dir==='x'&&w.c===4&&w.a<2&&w.ops.length),'Toilette sin vano al frente');
 assert(!GEO.box.some(b=>b[8]==='proteccionPA'));
 const west=GEO.wall.filter(w=>w.dir==='y'&&w.c===1.12).flatMap(w=>Array.from(w.ops)).filter(o=>o[5]==='baño oeste');
 assert.equal(west.length,2);
 for(const [i,op] of west.entries()){
  const floor=i?3.35:.15;
  assert.deepEqual(Array.from(op.slice(0,4),v=>Math.round(v*100)),[475,515,Math.round((floor+1.25)*100),Math.round((floor+2.25)*100)]);
  const sash=doors.find(d=>d.label===(i?'Baño PA':'Toilette')+' · ventana oeste');
  assert(sash&&sash.parts.length===1);
  arrange(sash,1);
  const angle=sash.parts[0].pivot.rotation.x;
  assert(Math.abs(Math.sin(angle)*.934-.05)<1e-6,'Inclinación hacia el interior');
  arrange(sash,0);
 }
 for(const n of [2,3]){
  const pane=doors.find(d=>d.label==='Dormitorio '+n+' · sur');
  assert(pane&&pane.parts.length===1);
  arrange(pane,1);
  assert(pane.parts[0].pivot.rotation.x<0,'Apertura hacia el dormitorio');
  arrange(pane,0);
 }
 const walls=GEO.wall.filter(w=>w.g==='pb'&&w.dir==='y'&&w.c>=4.7&&w.c<=5.12&&w.a<5.2);
 assert.equal(walls.length,1,'Un solo muro en el acceso');
 if(hallL){
  assert.equal(walls[0].b,6.88);
  assert.equal(support(4.8,-6.37,.15),null,'Cierre de la L');
  assert.equal(support(4.2,-6.9,.15),null,'Frente del hall');
  for(const [x,n] of [[3.81,6.12],[3,6.45],[3,7.63],[4.2,7.63],[5.4,7.63]])
   assert.notEqual(support(x,-n,.15),null,'Giro por la izquierda');
  const laundry=doors.find(d=>d.label==='Lavandería');
  arrange(laundry,1);
  assert(laundry.parts[0].pivot.rotation.y<Math.PI,'Lavadero hacia adentro');
  assert.notEqual(support(2.7,-8.85,.15),null,'Espacio de lavado');
  arrange(laundry,0);
 }else{
 assert.equal(walls[0].b,5.82);
 const screen=GEO.wall.find(w=>w.dir==='x'&&w.c===7.24);
 assert(screen && screen.z2===3.15);
 for(const [x,n] of [[4.12,11],[5.77,9.24]]){
  const sight=3.81+(x-3.81)*(screen.c-5.2)/(n-5.2);
  assert(sight>screen.a&&sight<screen.b,'Privacidad desde el eje de entrada');
 }
 assert.equal(support(4.2,-7.23,.15),null,'Pantalla sólida');
 for(const x of [3.88,4.4,4.9,5.4])assert.notEqual(support(x,-6.38,.15),null,'Giro a cocina');
 }
 const edge=walls[0].c+walls[0].t/2;
 const tower=GEO.box.find(b=>b[8]==='mueble'&&Math.abs(b[0]-edge)<1e-6&&b[1]===4.1);
 assert(tower && tower[2]===5.55,'Torre contra el hall');
 assert(GEO.box.some(b=>b[0]===tower[2]&&b[2]===7.9&&b[8]==='mesada'),'Mesada de 235 cm');
 assert.equal(GEO.box.filter(b=>b[8]==='celosia').length,18);
 const opening=GEO.wall.flatMap(w=>w.ops).find(o=>o[5]==='proyectante');
 assert.deepEqual(Array.from(opening.slice(0,4),v=>+v.toFixed(3)),[6.36,7.86,1.35,2.15]);
 const sash=doors.find(d=>d.label==='Cocina · proyectante');
 arrange(sash,1);
 assert(sash.parts[0].pivot.rotation.x<0,'Apertura al exterior');
 arrange(sash,0);
 assert(GEO.box.some(b=>b[8]==='isla'&&Math.abs(b[0]-edge-1.28)<.001),'Paso junto a la isla');
 for(let i=52;i<=72;i++)
  assert.notEqual(support(5.54,-i/10,.15),null,'Paso de cocina');
 assert((hallL?6.64-5.2:Math.hypot(3.72-3.235,6.94-5.2))>entrada.parts[0].width+.08,'Consola fuera del barrido');
 const door=doors.find(d=>d.label==='Tendedero');
 assert(door && door.parts.length===1);
 assert.equal(support(13.45,-10.975,.15),null,'Hoja cerrada');
 Object.assign(person,{x:13.45,z:-11.55,y:.15});
 door.target=1;assert(advanceDoor(door,1));
 stride(0,.61);
 assert(Math.abs(person.z+10.94)<.01,'Paso desde galería');
 door.target=0;assert(!advanceDoor(door,1),'La corrediza se detiene ante la persona');
 arrange(door,1);
 stride(0,.75);
 assert(Math.abs(person.z+10.19)<.01,'Acceso al patio');
 assert(Math.abs(support(2.12,-22.50,.03)-.03)<.01,'Jardín liberado');
 door.target=0;assert(advanceDoor(door,1));
}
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
stride(0,-1.4);
if(hallL)assert(person.z< -6.35 && person.z> -6.47,'La consola detiene el avance recto');
else assert(Math.abs(person.z+6.6)<.01);
assert.equal(support(10,-22,0),null,'Borde de pileta');
for(const d of doors)arrange(d,1);
if(process.argv.includes('--c6b'))verifyGallery();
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
// Las visitas usan las constantes de cabecera de la escena (variantes de planta y bordes).
const header=source.includes('const alt=')?source.slice(source.indexOf('const alt='),source.indexOf('const cv = document')):'';
const visits=require('node:vm').runInNewContext(header+source.slice(source.indexOf('const tours=' )).split('let tour=')[0]+';tours',
 {hallL,THREE:require('./lib/three.min.js'),window:{hallL,livingPlan:process.argv.includes('--living')}});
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
