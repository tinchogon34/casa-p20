// Usa la geometría y la matriz de muestreo del visor ya generado.
const assert=require('node:assert/strict'),vm=require('node:vm');
const src=require('node:fs').readFileSync(process.argv.includes('--c6b')?'c6b/escena.js':process.argv.includes('--opcion-c')?'opcion-c/escena.js':'escena.js','utf8');
const THREE=require('./lib/three.min.js');
const world={THREE,S:new THREE.Scene(),ctex:()=>new THREE.Texture(),std:(color,o)=>new THREE.MeshStandardMaterial({color,...o}),
 radius:.19,height:1.72,walking:true,person:{},document:{querySelectorAll:()=>[]},
 R:{shadowMap:{}},draw(){},study:false,window:{matchMedia:()=>({matches:true})},performance,cancelAnimationFrame(){}};
let variante='',compacta=false,west=process.argv.includes('--c6b')?5:4;
const take=(a,b)=>src.slice(src.indexOf(a),src.indexOf(b,src.indexOf(a)));
if(process.argv.includes('--c6b'))({kitchenWindow:world.kitchenWindow,southPA:world.southPA,officeDoor:world.officeDoor}=require('./modelo.cjs'));
// Constantes de cabecera (planta alternativa, fondo y bordes) que usan los fragmentos.
if(process.argv.includes('--c6b')){
 const m=require('./modelo.cjs');variante=m.variante;compacta=m.banderas.alignedPlan;
 Object.assign(world.window,m.banderas);if(m.banderas.arcoPlan)west=4;
}
vm.runInNewContext((src.includes('const alt=')?take('const alt=','const cv = document'):'')+(src.includes('const suiteDoor=')?take('const FL = ','\n')+';'+take('const eastWing=','slab(WX,11,eastWing')+take(src.includes('const centroSuite=')?'const centroSuite=':'const suiteDoor=','if(acc){\n // V1'):'')+take('const sampleGroups=','function probes(')+take('// Doble roller interior','for(const panel of shadePanels){\n const select=')+
 ';Object.assign(globalThis,{shades,sampleGroups,selectedShades,commandShade,shadeFactor,blocksShade,ambientShade,ray})',world);
const {shades,sampleGroups,selectedShades,commandShade,shadeFactor,blocksShade,ambientShade,ray}=world;
assert.deepEqual(Array.from({length:10},(_,i)=>selectedShades(i).length),process.argv.includes('--c6b')?(['living','altura4'].includes(variante)?[11,5,6,2,1,1,1,3,2,1]:compacta?[10,5,5,2,1,1,1,2,2,1]:[12,7,5,3,1,1,2,2,2,1]):[16,9,7,3,1,2,3,3,3,1]);
for(const [mode,k] of [[0,1],[1,.32],[2,0],[0,1]]){
 commandShade(shades,mode);
 for(const l of ambientShade.value)assert(Math.abs(l-(.025+.975*k))<1e-6);
 sampleGroups.forEach(({points,name},i)=>{
  if(i===4||i===6&&process.argv.includes('--c6b'))return;
  // En las variantes compactas la cara norte de la suite es ciega.
  if(name==='Suite norte'&&(compacta||variante==='living'))return;
  for(const p of points)assert.equal(shadeFactor(i,p),k,name);
 });
 for(const s of shades.filter(s=>s.pass)){
  const m=(s.a+s.b)/2,e=s.face==='E';
  assert.equal(blocksShade(e?s.c-.11:m,s.bottom,e?-m:-s.c+.11),!!mode,s.label);
 }
}
// En Acceso el ventanal avanza 30 cm.
const north=['acceso','altura','nivel','altura3','nivel3','altura4'].includes(variante)?11.3:11;
const pass=shades.find(s=>s.room===west&&s.label.endsWith('paso'));
Object.assign(world.person,{x:7.8,y:.15,z:.1-north});
commandShade([pass],2);
assert.equal(pass.mode,0);
world.person.z=-8;
commandShade([pass],2);
assert(blocksShade(7.8,.15,.1-north));
assert(!blocksShade(6,.15,.1-north));
ray.origin.set(7.8,1,-8);ray.direction.set(0,0,-1);
assert.equal(shadeFactor(4),0);
ray.origin.x=6;
assert.equal(shadeFactor(4),1);
console.log(shades.length+' paños, 7 ambientes, rayos de TV y pasos independientes verificados.');
