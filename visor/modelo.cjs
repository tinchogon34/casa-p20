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
const world={THREE,document,innerWidth:1280,window:{hallL:!process.argv.includes('--libre'),livingPlan:process.argv.includes('--living'),accesoPlan:process.argv.includes('--acceso'),arcoPlan:process.argv.includes('--arco')||process.argv.includes('--acceso'),alignedPlan:process.argv.includes('--arco')||process.argv.includes('--acceso')||process.argv.includes('--estudio')}};
vm.runInNewContext(fs.readFileSync('lib/rounded.js','utf8')+'\n'+src+'const awning='+view+fs.readFileSync('cubierta.js','utf8')+';roofStudy.visible=false;S.updateMatrixWorld(true);'+physics+';Object.assign(window,{GEO,S,M,officeDoor:typeof officeDoor==="undefined"?null:officeDoor,southPA:typeof southPA==="undefined"?null:southPA,kitchenWindow:typeof kitchenWindow==="undefined"?null:kitchenWindow,oak,sage,linen,screen,satin,ceramic,drop,support,doors,arrange,person,stride,stops,solids,advanceDoor,start:()=>walking=true});})();',world);
module.exports=world.window;
