// Línea de vista a la silueta. Geometría del lote sin el paisaje de ambientación.
// Uso desde visor: node relieve/visibilidad.cjs [--c6b [--living|--estudio|--frente|--arco|--acceso]]
// Con --c6b escribe relieve/visuales-<variante>.json. la tabla visuales de c6b/escena.js los inserta en la escena.
const {S,M,support,variante}=require('../modelo.cjs'),T=require('../lib/three.min.js'),fs=require('fs'),vm=require('vm');
const data=vm.runInNewContext(fs.readFileSync(__dirname+'/../horizonte.js','utf8')+';horizonteP20');
const ray=new T.Raycaster(),objs=[],D=Math.PI/180;
S.traverseVisible(o=>{if(o.isMesh&&![M.glass,M.rail,M.water,M.led].includes(o.material))objs.push(o)});
const sites=[['Terraza',7.38,11.79,3.4],['Mirador',3.75,13.3,3.4],['Terraza centro',6.7,13.65,3.4],['Terraza este',11.8,13.8,3.4],['Estudio',6.72,9.96,3.35],['Galería',7.36,12,.15],['Jardín',7.34,26.8,0],['Pileta norte',11,25.8,0],['Pileta sur',10,19.7,0],['Frente',3.81,3.3,0]];
const report=[];
for(const [name,x,n,z] of sites){
 const floor=support(x,-n,z);if(floor==null){console.log(name,'inaccesible');continue}
 ray.ray.origin.set(x,floor+1.58,-n);ray.far=38;
 const visible=[];let occluder;
 for(let i=0;i<720;i++){
  const deg=i*.5,angle=(deg-13)*D;
  const alt=Math.max(...data.profile.map(b=>b[2*i][0]))*.001;
  if(alt<.5)continue;
  ray.ray.direction.set(Math.sin(angle),Math.tan(alt*D),-Math.cos(angle)).normalize();
  const hit=ray.intersectObjects(objs,false)[0];
  if(deg===269.5)occluder=hit?[Object.keys(M).find(k=>M[k]===hit.object.material)||'otro',+hit.distance.toFixed(2)]:null;
  if(!hit)visible.push(deg);
 }
 const spans=[];
 for(const a of visible){
  if(!spans.length||a-spans.at(-1)[1]>.51)spans.push([a,a]);else spans.at(-1)[1]=a;
 }
 console.log(name,floor,JSON.stringify(spans.filter(([a,b])=>b-a>=2)),occluder);
 report.push({name,x,n,floor,spans,occluder});
}
fs.writeFileSync(__dirname+(process.argv.includes('--c6b')?'/visuales-'+variante+'.json':'/visibilidad.json'),JSON.stringify(report)+'\n');
