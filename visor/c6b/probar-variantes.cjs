// Invariantes comunes a las variantes y sus opciones. Desde visor:
//   node c6b/probar-variantes.cjs            corre todas en paralelo
//   node c6b/probar-variantes.cjs --acceso   corre una
const path=require('node:path'),{spawn}=require('node:child_process');
process.chdir(path.resolve(__dirname,'..'));
const names=['c6b','living','estudio','frente','arco','acceso','altura','nivel','altura3','nivel3','altura4','descanso'],options=['plegables','cochera','abierto','base'];
const runs=[...names.map(n=>[n]),['descanso','libre'],['altura','plegables','cochera'],['nivel','plegables','cochera'],['altura3','plegables','cochera'],['nivel3','plegables','cochera'],['altura4','plegables','cochera'],['altura3','abierto'],['nivel3','abierto'],['altura3','base'],['nivel3','base'],['acceso','plegables'],['acceso','cochera']];
const one=names.find(n=>process.argv.includes('--'+n));
if(!one){
 for(const run of runs)spawn(process.execPath,[__filename,...run.map(n=>'--'+n)],{stdio:'inherit'}).on('exit',c=>{if(c)process.exitCode=1});
}else{
 if(one!=='c6b')process.argv.push('--c6b');
 const assert=require('node:assert/strict'),vm=require('node:vm'),THREE=require('../lib/three.min.js');
 const {GEO,S,support,doors,stops,person,stride,arrange,start,banderas,scene,variante}=require('../modelo.cjs');
 assert.equal(variante,one);
 assert.equal(new Set(doors.filter(d=>!/ventana|Ventana/.test(d.label)).map(d=>d.label)).size,doors.filter(d=>!/ventana|Ventana/.test(d.label)).length,'Aberturas con nombre repetido');
 const errors=[];
 for(const [name,x,n,y] of stops)if(support(x,-n,y)===null)errors.push('Parada bloqueada: '+name);
 // Teclas, plafones y equipos de aire apoyados en una superficie y no embutidos.
 S.updateMatrixWorld(true);
 const check=(name,o,limit)=>{
  const {min,max}=new THREE.Box3().setFromObject(o),a=[min.x,-max.z,max.x,-min.z,min.y,max.y];
  let gap=9,inside=false;
  for(const b of GEO.box){
   gap=Math.min(gap,Math.hypot(Math.max(b[0]-a[2],a[0]-b[2],0),Math.max(b[1]-a[3],a[1]-b[3],0),Math.max(b[4]-a[5],a[4]-b[5],0)));
   inside||=a[0]>=b[0]-.002&&a[2]<=b[2]+.002&&a[1]>=b[1]-.002&&a[3]<=b[3]+.002&&a[4]>=b[4]&&a[5]<=b[5];
  }
  if(gap>limit||inside)errors.push(name+' '+a.map(v=>v.toFixed(2))+(inside?' embutido':' a '+gap.toFixed(2)+' m'));
 };
 let fixed=0;
 S.children.forEach(o=>{
  if(o.name==='aire'){check('Aire',o,.03);fixed++}
  else if(o.isMesh&&o.userData.circuit!=null){check('Luz '+o.userData.circuit,o,.05);fixed++}
 });
 assert(fixed>=30,'Faltan teclas, plafones o aires: '+fixed);
 // Visitas a 30 Hz, sólo con las puertas que abre startTour.
 const header=scene.slice(scene.indexOf('const alt='),scene.indexOf('const cv = document'));
 const tours=vm.runInNewContext(header+scene.slice(scene.indexOf('const tours=')).split('let tour=')[0]+';tours',{THREE,window:{...banderas}});
 const open=[[banderas.arcoPlan?'Living':'Comedor'],['Vestidor'],banderas.livingPlan?['Terraza']:banderas.alignedPlan?['Estudio']:['Estudio','Terraza']];
 start();
 for(const [i,[name,first,...route]] of tours.entries()){
  for(const d of doors)arrange(d,d.label==='Entrada'||open[i].includes(d.label)?1:0);
  Object.assign(person,{x:first[0],y:.05,z:-first[1]});
  for(const [x,n] of route){
   for(let j=0;j<500;j++){
    const vx=x-person.x,vz=-n-person.z,len=Math.hypot(vx,vz);
    if(len<.006)break;
    const k=Math.min(1,1.38/30/len);stride(vx*k,vz*k);
   }
   if(Math.hypot(x-person.x,n+person.z)>.006){errors.push('Visita '+name+' bloqueada en '+x+', '+n);break}
  }
  if(name==='Planta alta'&&person.y<3.3)errors.push('La visita no llega a planta alta');
 }
 // Antebaño: corrediza de 75 cm, V1 y V2 enfrentadas y paso hasta la ducha con las hojas abiertas.
 if(one!=='c6b'&&one!=='descanso'){
  const bath=doors.find(d=>d.label==='Baño suite'),screen=doors.find(d=>d.label==='Ducha suite');
  assert(bath.parts.length===1&&Math.abs(bath.parts[0].width-.75)<1e-6,'Corrediza del baño');
  const nueva=['altura4','nivel3'].includes(one);
  const [v1,v2]=nueva?[11.48,12.08]:[11.59,11.99];
  assert.equal(GEO.wall.filter(w=>w.dir==='y'&&w.ops.some(o=>o[0]===v1&&o[1]===v2)).length,2,'V1 y V2');
  if(nueva){
   const garden=doors.find(d=>d.label==='Pasillo PA · ventana');
   assert.equal(garden.parts.length,1);
   assert(Math.abs(garden.w-.50)<1e-6&&garden.H===2&&garden.base.position.x===4.09&&garden.base.position.y===3.75,'Ventana centrada en el pasillo');
   const leaf=garden.parts[0];
   arrange(garden,1);
   assert(Math.abs(Math.sin(leaf.pivot.rotation.x)*1.934-.09)<1e-6,'Apertura superior');
   assert.notEqual(support(4.34,-10.4,3.35),null,'Ventilación sin bloquear el paso');
   arrange(garden,0);
   garden.mode='left';arrange(garden,1);
   assert.equal(leaf.pivot.rotation.y,-Math.PI/2);
   assert.equal(support(4.13,-10.56,3.35),null,'Colisión con hoja en limpieza');
   arrange(garden,0);garden.mode='tilt';
   assert.notEqual(support(4.13,-10.56,3.35),null,'Paso libre al cerrar');
   const suite=GEO.wall.find(w=>w.dir==='y'&&w.c===5.26&&w.b===18.21).ops.find(o=>o[4]==='p');
   assert(Math.abs(suite[0]-14.84-.535)<1e-6&&Math.abs(18.11-suite[1]-.535)<1e-6,'Suite centrada');
   for(const room of ['Dormitorio 2','Dormitorio 3']){
    const windows=GEO.wall.flatMap(w=>w.ops).filter(o=>o[4]==='v'&&String(o[5]).startsWith(room+' ·'));
    assert.equal(windows.length,1,room);
    const [a,b,sill,head]=windows[0];
    const [left,right]=one==='altura4'&&room==='Dormitorio 3'?[1.22,4.84]:[4.96,7.96];
    assert(Math.abs((a-left)-(right-b))<1e-6,room+' centrado');
    assert(Math.abs(b-a-1.80)<1e-6&&sill===4.55&&head===5.75,room+' · ventana 180 × 120');
   }
   assert(GEO.wall.some(w=>w.dir==='x'&&w.c===7.6&&w.a===9&&w.b===11.8&&w.ops.length===0),'Muro ciego del comedor hacia la cochera');
   for(const [dir,c,a,b,vidrio] of [['y',1.12,6.02,6.52,'difuso'],['y',9,5.4,7.2,'fijo']])
    assert(GEO.wall.some(w=>w.dir===dir&&w.c===c&&w.ops.some(o=>o[0]===a&&o[1]===b&&o[5]===vidrio)),vidrio+' '+c);
   const hall=GEO.wall.find(w=>w.dir==='y'&&w.c===1.12&&w.ops.some(o=>o[0]===6.02));
   assert(hall.ops.some(o=>o[0]===6.02&&Math.abs(o[2]-.55)<1e-6&&Math.abs(o[3]-2.85)<1e-6),'Altura de la ventana del hall');
   assert(!hall.ops.some(o=>o[0]<7.82&&o[1]>6.985),'Sin ventana sobre los peldaños');
   assert(GEO.box.some(b=>b[0]===13.5&&b[1]===13.33&&b[5]===4.65),'Remate');
   assert(GEO.box.some(b=>b[0]===11.8&&b[1]===7.5&&b[2]===14.1&&b[3]===7.7&&b[5]===2),'Cierre de tendedero a 2 m');
   assert(GEO.box.some(b=>b[0]<=11.8&&b[2]>=14.1&&b[1]>=7.4&&b[3]<7.5&&b[4]<2&&b[5]===2.85&&b[6]==='greige'),'Faldón independiente sin hueco visible');
   for(const x of [1,8.24])assert(GEO.box.some(b=>b[0]===x&&b[4]===2.75&&b[5]===3.37&&b[6]==='anth'),'Franja de fachada a nivel');
   const acceso=GEO.wall.find(w=>w.dir==='x'&&w.c===5.62);
   assert.deepEqual(JSON.parse(JSON.stringify(acceso.ops)),[[3.31,3.61,.15,2.95,'v','difuso'],[3.61,4.76,.15,2.95,'D']]);
   const entrada=doors.find(d=>d.label==='Entrada');
   arrange(entrada,0);
   assert(support(4.17,-5.62,.15)===null,'La puerta cerrada bloquea el paso');
   arrange(entrada,1);
   assert(support(3.65,-5.62,.15)===null,'El fijo de entrada bloquea el paso');
   for(let n=5.20;n<6.10;n+=.04)assert(support(4.17,-n,.15)!==null,'Paso con puerta abierta');
   arrange(entrada,0);
   const torre=GEO.box.filter(b=>b[8]==='torreHornos');
   assert(torre.length===2&&torre.every(b=>b[0]>=5.30&&b[2]<=5.90&&b[1]===5.08&&b[3]===5.73),'Torre dentro de la cocina');
   assert(!GEO.box.some(b=>b[7]==='furn'&&b[0]<5.30&&b[2]>4.76&&b[1]<5.5&&b[3]>4.1&&b[4]<3),'Muebles fuera del acceso y su muro');
   assert(!GEO.box.some(b=>b[8]==='mesada'&&b[3]>5.08&&b[0]<5.90),'Mesada libre de la torre');
   const marco=GEO.box.filter(b=>b[8]==='marcoPA');
   assert(marco.length===3&&marco.every(b=>b[1]===3.73&&b[3]===3.88)&&marco[0][0]===(one==='altura4'?1.02:4.76),'Marco de 15 cm, balcón libre');
   const lamas=GEO.box.filter(b=>b[8]==='celosia'&&b[6]==='slat');
   assert(lamas.length===16&&Math.abs(lamas[0][0]-6.0425)<.001&&Math.abs(lamas[15][2]-8.1775)<.001,'Listones frente a cocina');
   assert(!GEO.box.some(b=>b[6]==='piedra'&&b[0]>=9&&b[1]<7.71),'Cochera sin piedra');
   assert(GEO.box.some(b=>b[0]===11.9&&b[1]===7.7&&b[3]===11.4),'Patio de servicio');
  }
  for(const d of doors)arrange(d,0);
  if(support(2.44,-12.31,.15)!==null||support(2.44,-13.87,.15)!==null)errors.push('Baño o ducha sin cerrar');
  arrange(bath,1);arrange(screen,1);
  for(let i=0;i<=100;i++)for(const [x,n] of [[4.08-i*.0164,11.81],[2.44,11.81+i*.025]])
   if(support(x,-n,.15)===null){errors.push('Antebaño bloqueado en '+x.toFixed(2)+', '+n.toFixed(2));i=101;break}
 }
 // Plegables: cuatro hojas por vano, paquete de 36 cm, sin invadir el interior y con el paso libre.
 if(banderas.plegables)for(const [label,from,to,pack] of [['Living',5.48,8.8,1],['Comedor',9.15,11.65,-1]]){
  const d=doors.find(q=>q.label===label);assert.equal(d.parts.length,4,label);
  for(const v of [0,.25,.5,.75,1]){
   arrange(d,v);
   const ends=d.parts.flatMap(p=>[0,p.width].map(x=>p.pivot.localToWorld(new THREE.Vector3(x,0,0))));
   assert(ends.every(q=>q.x>from+.03&&q.x<to-.03&&-q.z>11.3-1e-6),label+' fuera del vano');
   for(let i=1;i<4;i++)assert(ends[2*i].distanceTo(ends[2*i-1])<1e-6,label+' hojas separadas');
   if(v===1)assert(ends.every(q=>pack>0?q.x<from+.035+.361:q.x>to-.035-.361),label+' paquete');
  }
  for(let x=(pack>0?from+.66:from+.25);x<(pack>0?to-.25:to-.66);x+=.1)
   if(support(x,-11.3,.15)===null)errors.push(label+' plegable bloqueado en '+x.toFixed(2));
  arrange(d,0);
  if(support((from+to)/2,-11.3,.15)!==null)errors.push(label+' plegable sin cerrar');
 }
 // Cochera larga: frente del terreno 90 cm más lejos y pileta 90 cm más cerca de la casa.
 if(banderas.cocheraLarga){
  const paving=GEO.box.find(b=>b[6]==='walk'&&b[0]===9&&b[3]===7.6);
  assert.deepEqual([paving[1],paving[2]],[2.1,14.1],'Estacionamiento de 5,10 × 5,40 m');
  assert(GEO.box.some(b=>b[6]==='water'&&Math.abs(b[1]-20.1)<1e-9),'Pileta');
  assert.equal(support(10.5,-20.5,.05),null,'Borde de la pileta');
 }
 if(one==='descanso'){
  const d=doors.find(q=>q.label==='Descanso · ventana');assert.equal(d.parts.length,2);
  arrange(d,1);for(const p of d.parts)assert(Math.abs(Math.sin(p.pivot.rotation.x)*.734-.09)<1e-6,'Ventilación de 9 cm');
  arrange(d,0);
  for(const [i,mode] of ['left','right'].entries()){
   d.mode=mode;arrange(d,1);
   assert.equal(d.parts[1-i].pivot.rotation.y,0);
   assert.equal(support(i?2.662:1.538,-10.55,2.106),null,'Barrido de limpieza');
   assert.notEqual(support(2.10,-10.14,2.106),null,'Centro del descanso');
   arrange(d,0);
  }
  d.mode='tilt';
 }
 // Pasillo de planta alta: 1,00 m libre entre caras, y guardado cerrado que se abre con su puerta.
 if(banderas.opcionTres){
  const inside=GEO.box.filter(b=>b[0]<4.838&&b[2]>3.842&&b[1]<10.89&&b[3]>6.16&&b[4]<5.95&&b[5]>3.45&&b[6]!=='glass');
  if(inside.length)errors.push('Pasillo invadido: '+JSON.stringify(inside.slice(0,3)));
  if(['visera','abierto'].includes(banderas.frenteEstudio)){
   const d=doors.find(q=>q.label==='Balcón del estudio');arrange(d,0);
   if(support(3.6,-4.8,3.4)!==null||support(2.4,-4.8,3.4)!==null)errors.push('Corrediza del balcón sin cerrar');
   arrange(d,1);
   if(![2.45,3.6].some(x=>{for(let n=5.3;n>4.3;n-=.02)if(support(x,-n,3.4)===null)return false;return true}))errors.push('Salida al balcón bloqueada');
   for(let x=1.45;x<4.5;x+=.05)if(support(x,-4.31,3.4)===null){errors.push('Balcón bloqueado en '+x.toFixed(2));break}
   if(support(3,-3.95,3.4)!==null||support(1.1,-4.3,3.4)!==null)errors.push('Balcón sin baranda o pared');
   arrange(d,0);
  }
  if(banderas.dobleAmplia){
   // Vacío de 3,12 × 1,52 + 2,80 × 0,30 = 5,58 m², con baranda del lado del pasillo.
   let open=0;const solid=GEO.box.filter(b=>b[4]<3.349&&b[5]>3.1&&b[5]<3.45);
   for(let x=4.845;x<7.96;x+=.01)for(let n=9.385;n<11.2;n+=.01)if((n<10.9||x>5.16)&&!solid.some(b=>b[0]<x&&b[2]>x&&b[1]<n&&b[3]>n))open+=1e-4;
   if(open<5.15||open>5.65)errors.push('Doble altura de '+open.toFixed(2)+' m²');
   for(let n=9.45;n<10.9;n+=.1)if(support(4.87,-n,3.4)!==null)errors.push('Vacío sin baranda en '+n.toFixed(2));
   for(const [name,cells] of [['Dormitorio 3',[[4.4,5.7],[3.4,5.3],[1.9,5.4]]],['Estudio',[[5.3,7.68],[5.6,8.4],[6.5,8.4]]]]){
    const d=doors.find(q=>q.label===name);arrange(d,1);
    for(const [x,n] of cells)if(support(x,-n,3.4)===null)errors.push(name+' bloqueado en '+[x,n]);
    arrange(d,0);
   }
  }
  const bath=doors.find(q=>q.label==='Baño PA'),shower=doors.find(q=>q.label==='Ducha PA');
  arrange(bath,0);arrange(shower,0);
  if(support(3.78,-7.42,3.4)!==null||support(2.32,-7.3,3.4)!==null)errors.push('Baño o ducha de planta alta sin cerrar');
  arrange(bath,1);arrange(shower,1);
  for(let x=4.3;x>1.6;x-=.02)if(support(x,-7.28,3.4)===null){errors.push('Baño en L bloqueado en '+x.toFixed(2));break}
  for(let n=7.28;n<9.08;n+=.02)if(support(3.36,-n,3.4)===null){errors.push('Mesada bloqueado en '+n.toFixed(2));break}
  arrange(bath,0);arrange(shower,0);
  // El baño llega hasta el segundo tramo: losa continua y cierre completo contra la escalera y el pasillo.
  const covers=(x,n,z)=>GEO.box.some(b=>b[0]<=x&&b[2]>=x&&b[1]<=n&&b[3]>=n&&b[4]<=z&&b[5]>=z);
  for(const n of [9.45,9.7])if(!covers(3,n,3.3))errors.push('Falta losa del baño en '+n);
  for(const z of [3.6,4.6,5.7])for(const [x,n] of [[3,9.85],[2.27,9.65],[3.78,9.65]])if(!covers(x,n,z))errors.push('Baño abierto en '+[x,n,z]);
 }else if(banderas.paPlan){
  const inside=GEO.box.filter(b=>b[0]<5.038&&b[2]>4.042&&b[1]<10.89&&b[3]>5.50&&b[4]<5.95&&b[5]>3.45&&b[6]!=='glass');
  if(inside.length)errors.push('Pasillo invadido: '+JSON.stringify(inside.slice(0,3)));
  for(const x of [4.02,5.06])if(!GEO.box.some(b=>b[0]<=x&&b[2]>=x&&b[1]<8&&b[3]>7.5&&b[5]>5.5&&b[4]<3.5))errors.push('Falta la cara del pasillo en '+x);
  const d=doors.find(q=>q.label==='Guardado');
  arrange(d,0);if(support(3.99,-8.64,3.4)!==null)errors.push('Guardado sin cerrar');
  arrange(d,1);
  for(let x=4.5;x>3.35;x-=.02)if(support(x,-8.72,3.4)===null){errors.push('Guardado bloqueado en '+x.toFixed(2));break}
  arrange(d,0);
 }
 // Superficie de losa de planta alta: detecta huecos o rellanos que cambian el cómputo.
 const slabPA=GEO.box.filter(b=>b[7]==='pa'&&b[6]==='pisoInt'&&b[4]===3.15).reduce((s,b)=>s+(b[2]-b[0])*(b[3]-b[1]),0);
 assert.deepEqual(errors,[],one);
 console.log('OK ·',[one,...['libre',...options].filter(o=>process.argv.includes('--'+o))].join(' + '),'·',stops.length,'paradas, 3 visitas,',fixed,'luces y equipos, losa PA',slabPA.toFixed(2),'m²');
}
