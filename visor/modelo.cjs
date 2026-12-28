// Carga la misma escena sin navegador para comprobar medidas y exportar geometría.
const fs=require('node:fs'),vm=require('node:vm');
const THREE=require('./lib/three.min.js');
const ctx=new Proxy({createImageData:(w,h)=>({data:new Uint8Array(w*h*4)})},{get:(o,k)=>o[k]||(()=>{})});
const document={createElement:()=>({getContext:()=>ctx}),getElementById:()=>({})};
const c6b=process.argv.includes('--c6b'); const varianteC=c6b||process.argv.includes('--opcion-c');
const scene=fs.readFileSync(c6b?'c6b/escena.js':varianteC?'opcion-c/escena.js':'escena.js','utf8');
const src=scene.split('const orbit=')[0].replace(/const R = new THREE.WebGLRenderer[\s\S]*?const S =/,'const S =');
const view=varianteC?scene.split('const awning=')[1].split('// Superficie superior libre')[0]:fs.readFileSync('visor.js','utf8').split('const awning=')[1].split('// ESTUDIO')[0];
const physics=varianteC?scene.slice(scene.indexOf('// Coordenadas Three'),scene.indexOf('const blockers=[]')):fs.readFileSync('fisica.js','utf8');
// Mismas banderas que index.html. Las variantes son excluyentes.
const variantes=['living','estudio','frente','arco','acceso','altura','nivel','altura3','nivel3','altura4','descanso'];
const variante=variantes.find(v=>process.argv.includes('--'+v))||'c6b';
const dobleAmplia=variante==='altura4',opcionTres=/3$/.test(variante)||dobleAmplia,paPlan=/^(altura|nivel)/.test(variante)?variante.replace(/\d/,''):'',accesoPlan=variante==='acceso'||!!paPlan,arcoPlan=variante==='arco'||accesoPlan;
const banderas={hallL:arcoPlan||!process.argv.includes('--libre'),livingPlan:variante==='living',flushPlan:variante==='frente',
 accesoPlan,paPlan,opcionTres,dobleAmplia,frenteEstudio:opcionTres&&!dobleAmplia?process.argv.includes('--base')?'base':process.argv.includes('--abierto')?'abierto':'visera':'',arcoPlan,alignedPlan:arcoPlan||variante==='estudio'||variante==='frente',
 landingPlan:variante==='descanso',plegables:process.argv.includes('--plegables'),cocheraLarga:process.argv.includes('--cochera')};
const world={THREE,document,ImageData:class{},innerWidth:1280,window:{...banderas}};
vm.runInNewContext(fs.readFileSync('lib/rounded.js','utf8')+'\n'+src+'const awning='+view+fs.readFileSync('cubierta.js','utf8')+';roofStudy.visible=false;S.updateMatrixWorld(true);'+physics+';Object.assign(window,{GEO,S,M,officeDoor:typeof officeDoor==="undefined"?null:officeDoor,southPA:typeof southPA==="undefined"?null:southPA,kitchenWindow:typeof kitchenWindow==="undefined"?null:kitchenWindow,oak,sage,linen,screen,satin,ceramic,drop,support,doors,arrange,person,stride,stops,solids,advanceDoor,start:()=>walking=true});})();',world);
module.exports=Object.assign(world.window,{variante,banderas,scene});
