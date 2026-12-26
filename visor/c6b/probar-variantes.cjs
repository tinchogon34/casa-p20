// Invariantes comunes a las ocho variantes. Desde visor:
//   node c6b/probar-variantes.cjs            corre todas en paralelo
//   node c6b/probar-variantes.cjs --acceso   corre una
const path=require('node:path'),{spawn}=require('node:child_process');
process.chdir(path.resolve(__dirname,'..'));
const names=['c6b','living','estudio','frente','arco','acceso','altura','nivel'];
const one=names.find(n=>process.argv.includes('--'+n));
if(!one){
 for(const n of names)spawn(process.execPath,[__filename,'--'+n],{stdio:'inherit'}).on('exit',c=>{if(c)process.exitCode=1});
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
 if(one!=='c6b'){
  const bath=doors.find(d=>d.label==='Baño suite'),screen=doors.find(d=>d.label==='Ducha suite');
  assert(bath.parts.length===1&&Math.abs(bath.parts[0].width-.75)<1e-6,'Corrediza del baño');
  assert.equal(GEO.wall.filter(w=>w.dir==='y'&&w.ops.some(o=>o[0]===11.59&&o[1]===11.99)).length,2,'V1 y V2');
  for(const d of doors)arrange(d,0);
  if(support(2.44,-12.31,.15)!==null||support(2.44,-13.87,.15)!==null)errors.push('Baño o ducha sin cerrar');
  arrange(bath,1);arrange(screen,1);
  for(let i=0;i<=100;i++)for(const [x,n] of [[4.08-i*.0164,11.81],[2.44,11.81+i*.025]])
   if(support(x,-n,.15)===null){errors.push('Antebaño bloqueado en '+x.toFixed(2)+', '+n.toFixed(2));i=101;break}
 }
 // Superficie de losa de planta alta: detecta huecos o rellanos que cambian el cómputo.
 const slabPA=GEO.box.filter(b=>b[7]==='pa'&&b[6]==='pisoInt'&&b[4]===3.15).reduce((s,b)=>s+(b[2]-b[0])*(b[3]-b[1]),0);
 assert.deepEqual(errors,[],one);
 console.log('OK ·',one,'·',stops.length,'paradas, 3 visitas,',fixed,'luces y equipos, losa PA',slabPA.toFixed(2),'m²');
}
