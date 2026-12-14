// Exporta la geometría de la escena Three sin depender de WebGL.
const fs=require("node:fs"),THREE=require("./lib/three.min.js");
const {S,M,drop,oak,sage,linen,screen,satin,ceramic}=require("./modelo.cjs");
const mats={oak,sage,linen,screen,satin,ceramic};
const groups={};
const names=new Map(Object.entries({...M,...mats}).map(([k,v])=>[v,k]));
S.updateMatrixWorld(true);
S.traverseVisible(o=>{
 if(!o.isMesh||o===drop)return;
 const g=o.geometry,v=g.attributes.position,idx=g.index?.array;
 const arr=Array.isArray(o.material);
 const mat=new THREE.Matrix4(),pt=new THREE.Vector3();
 for(let i=0;i<(o.count??1);i++){
  if(o.isInstancedMesh){o.getMatrixAt(i,mat);mat.premultiply(o.matrixWorld)}else mat.copy(o.matrixWorld);
  for(const span of arr?g.groups:[{start:0,count:idx?.length||v.count}]){
   const m=arr?o.material[span.materialIndex]:o.material;
   const name=names.get(m)||('mat'+m.color.getHexString());
   if(o.count>150&&i%3)continue;
   const bucket=groups[name]??={v:[],f:[],color:m.color.toArray()};
   const offsets=new Map();
   for(let k=span.start;k<span.start+span.count;k++){
    const n=idx?idx[k]:k;
    if(!offsets.has(n)){
     pt.fromBufferAttribute(v,n).applyMatrix4(mat);
     offsets.set(n,bucket.v.length);bucket.v.push([pt.x,-pt.z,pt.y].map(x=>+x.toFixed(5)));
    }
    if(k%3===0)bucket.f.push([]);
    bucket.f.at(-1).push(offsets.get(n));
   }
  }
 }
});
fs.writeFileSync(process.argv[2]||'/tmp/casa.json',JSON.stringify(groups));
