// Follaje y sombras de contacto de la maqueta
const leaves=[], twig = new THREE.Object3D();
function crown(x,y,z,w,h,n,tone){
  for(let i=0;i<n;i++){
    const a=r(0,Math.PI*2), b=r(-1,1), d=Math.sqrt(1-b*b)*r(.38,1);
    const size=r(.14,.4)*w;
    twig.position.set(x+Math.sin(a)*d*w,z+b*h*.84,-y+Math.cos(a)*d*w);
    twig.scale.set(size,size*r(.65,1.45),size);
    twig.rotation.set(a,b,d); twig.updateMatrix();
    leaves.push([twig.matrix.clone(),new THREE.Color(tone).offsetHSL(r(-.025,.025),r(-.04,.04),r(-.065,.06)+b*.06)]);
  }
}
function tree(x,y,h,w,c){
 const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.06,.14,h*.75,8),M.trunk);
 trunk.position.set(x,h*.375,-y);G.ext.add(trunk);
 crown(x,y,h*.67,w,h*.36,175,c);
}
tree(3.2,26.7,6,2.24,'#687a39');
tree(13.87,27.04,4.5,1.58,'#929858');
for(let i=0;i<42;i++){
 const x=i<21?r(.58,2.85):r(14.52,16.62),y=r(.55,2.83);
 crown(x,y,.36,r(.19,.397),r(.19,.4),14,i%3?'#889964':'#aaa6bd');
}
for(let y=4;y<12;y+=.58)crown(15.96,y,.53,.43,.48,18,'#7c8b5a');
for(let y=5.1;y<12;y+=1.14)crown(15.36,y,.37,.35,.34,16,'#a399ba');
for(let y=3.4;y<30;y+=.5)for(let x of [.32,16.9])crown(x,y,1.85,.27,.22,13,'#667b40');
for(let x=.6;x<17;x+=.5)crown(x,30,1.85,.29,.22,14,'#677e42');
for(let y=14;y<29;y+=.47)crown(r(15.65,16.34),y,.45,r(.28,.53),r(.3,.65),20,rand()<.5?'#899456':'#56682c');
for(let x=1;x<15;x+=.61)crown(x,r(28.6,29.4),.42,.47,.46,20,'#909957');
function foliage(group){
 const o=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1,0),new THREE.MeshStandardMaterial({flatShading:true}),group.length);
 group.forEach(([m,c],i)=>{o.setMatrixAt(i,m);o.setColorAt(i,c)});
 o.receiveShadow=o.castShadow=true;G.ext.add(o);return o;
}
const canopy=foliage(leaves.slice(0,175));
foliage(leaves.slice(175));
for(let i=0;i<7;i++){
 const a=i*2.4;
 const branch=new THREE.Mesh(new THREE.CylinderGeometry(.025,.094,2.3,7),M.trunk);
 branch.position.set(3.2+.68*Math.sin(a),3.46,-26.7+.68*Math.cos(a));
 branch.rotation.order='YXZ';branch.rotation.set(.66,a,0);
 branch.castShadow=true;G.ext.add(branch);
}
const shade=document.createElement('canvas');shade.width=shade.height=768;
const pen=shade.getContext('2d');
pen.filter='blur(16px)';pen.fillStyle='#000';pen.fillRect(107,88,554,592);
const drop=new THREE.Mesh(new THREE.PlaneGeometry(24,44.6),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(shade),transparent:true,opacity:.34,depthWrite:false}));
drop.rotation.x=-Math.PI/2;drop.position.set(8.9,-.55,-13);S.add(drop);
