// Carga la misma escena sin navegador para comprobar medidas y exportar geometría.
const fs=require('node:fs'),vm=require('node:vm');
const THREE=require('./lib/three.min.js');
const ctx=new Proxy({createImageData:(w,h)=>({data:new Uint8Array(w*h*4)})},{get:(o,k)=>o[k]||(()=>{})});
const document={createElement:()=>({getContext:()=>ctx}),getElementById:()=>({})};
const src=fs.readFileSync('escena.js','utf8').split('const orbit=')[0].replace(/const R = new THREE.WebGLRenderer[\s\S]*?const S =/,'const S =');
const view=fs.readFileSync('visor.js','utf8').split('const awning=')[1].split('// ESTUDIO')[0];
const world={THREE,document,window:{}};
vm.runInNewContext(fs.readFileSync('lib/rounded.js','utf8')+'\n'+src+'const awning='+view+fs.readFileSync('cubierta.js','utf8')+';roofStudy.visible=false;S.updateMatrixWorld(true);'+fs.readFileSync('fisica.js','utf8')+';Object.assign(window,{GEO,S,M,oak,sage,linen,screen,satin,ceramic,drop,support,doors,arrange,person,stride,stops,solids,advanceDoor,start:()=>walking=true});})();',world);
module.exports=world.window;
