// Controles de anteproyecto independientes del verificador histórico de v11.
// Las cotas de los artefactos son envolventes conservadoras, en metros.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const solar=vm.runInNewContext(readFileSync(new URL('./solar.js',import.meta.url),'utf8')+';solar');
for (let d=1;d<=365;d++)for(let h=0;h<24;h+=.25){
 const p=solar(d,h,13);
 assert(Math.abs(Math.hypot(p.x,p.y,p.z)-1)<1e-9);
 assert(p.rise<p.noon&&p.noon<p.set);
}
for(const [day,angle] of [[80,57],[172,33.55],[266,56.77],[355,80.42]]){
 const p=solar(day,solar(day,12,13).noon,13);
 assert(Math.abs(p.alt*180/Math.PI-angle)<.1);
 if(day===172)assert(Math.abs(-2.8*p.z/p.y-3.45-.665)<.01);
}
const rooms=[
 {name:'Suite',bounds:[1.22,14,2.84,16.64],objects:[
 [1.22,14.26,1.88,14.68],[1.22,15.06,1.81,15.47],[2.45,15.01,2.84,15.635],[1.22,15.72,2.84,16.64]],door:[2.15,14.1,2.84,14.94]},
 {name:'PA',bounds:[1.22,3.6,2.84,6.94],objects:[
 [1.22,4.79,1.88,5.21],[1.22,5.6,1.81,6.02],[1.22,6.25,1.62,6.88],[1.22,3.6,2.84,4.52]],door:[1.85,6.24,2.72,6.94]},
 {name:'Toilette',bounds:[1.22,4.1,2.94,5.3],objects:[[1.22,4.44,1.88,4.86],[2.46,4.12,2.84,4.75]],door:[1.95,4.76,2.8,5.3]}
];
function separate(a,b){return a[2]<=b[0]||a[0]>=b[2]||a[3]<=b[1]||a[1]>=b[3]}
for(const {name,bounds:b,objects,door} of rooms){
 objects.forEach((a,i)=>{
 assert(a[0]>=b[0]&&a[1]>=b[1]&&a[2]<=b[2]&&a[3]<=b[3],name);
 assert(separate(a,door),name);
 for(const other of objects.slice(i+1))assert(separate(a,other),name);
 });
}
assert(10.88-(8.94+1.99/2)>.9);
assert(7.95-(6.593+.185/2)>1.2);
assert(15.51>30.39/2);
assert(1.76*2.68>4.5);
console.log('OK · 35.040 posiciones solares, tres baños, pasos del living y cotas de parrilla y patio');
