bathroom(FL,[14.466,15.266],15.72,2.644,15.321);
bathroom(S1,[5.0,5.81],4.52,1.42,6.564);
bathroom(FL,[4.65],null,2.65,4.434);
living();dining();
// Dormitorios, ropa de cama y apliques
for(const [x,y,z,w,d,axis] of [[2.75,17.76,.6,1.6,2,0],[3.5,5.95,3.9,1,1.9,0],[7.9,5.25,3.9,1.6,2,1],[8.4,8.06,3.9,1,2,0]]){
 const place=(a,b,h,W,D,H,mat)=>soft(x+(axis?-b:a),y+(axis?a:b),z+h,axis?D:W,axis?W:D,H,mat,.066);
 place(0,0,.067,w,d,.158,ceramic);
 place(0,.238,.171,w+.036,d-.49,.129,linen);
 place(0,.589,.245,w+.047,.44,.062,sage);
 for(const i of w>1?[-.37,.37]:[0])place(i,-.7,.189,.66,.395,.16,ceramic);
}
for(const x of [1.66,3.828]){
 disk(x,16.96,.72,.024,.234,satin);disk(x,16.96,.912,.118,.185,linen);
}
for(let i=0;i<30;i++)box(1.36+i*.092,16.76,1.415+i*.092,16.8,.58,1.56,oak,F);
// Cocina y lavado
basin(7.31,4.43,1.071,.7,.399);tap(6.99,4.38,1.092);
basin(3.52,12.215,.944,.427,.575);tap(3.309,12.204,.981);
for(const h of [.564,1.419]){
 disk(3.8,11.477,h,.229,.04,satin).rotation.z=Math.PI/2;
 disk(3.827,11.477,h,.181,.028,screen).rotation.z=Math.PI/2;
}
for(let i=0;i<4;i++)soft(6.7+i*.454,4.712,.604,.445,.023,.803,oak,.008);
soft(7.18,6.239,1.082,.655,.507,.018,screen);
for(const x of [7.03,7.33])for(const y of [6.11,6.358])disk(x,y,1.096,.099,.007,M.anth);
for(let i=0;i<20;i++)box(6.5+i*.07,6.6,6.54+i*.07,6.623,.18,1.027,oak,F);
soft(8.37,4.87,1.494,.023,.049,.877,M.aber);
soft(8.601,4.83,.829,.596,.037,.023,M.aber);
// Parrilla en la mitad posterior, fuera de retiros. Boca orientada a la pérgola.
box(10.14,15.46,12.25,17.05,.031,.144,M.pisoExt,G.ext);
box(11.4,15.51,12.24,17.01,.144,.967,M.piedra,G.ext);
box(11.4,15.51,12.24,17.01,.967,1.02,M.top,G.ext);
box(12.13,15.51,12.24,17.01,1,2.22,M.piedra,G.ext);
for(const y of [15.51,16.91])box(11.4,y,12.24,y+.1,1,2.22,M.piedra,G.ext);
box(11.4,15.51,12.24,17.01,1.91,2.35,M.piedra,G.ext);
box(11.69,16.04,12.1,16.47,2.35,3.92,M.metal,G.ext);
for(let i=0;i<20;i++)box(11.475,15.636+i*.062,12.13,15.654+i*.062,1.204,1.222,M.metal,G.ext);
// Solárium y agua con mosaico y reflejos ondulados
const waterTex=ctex(512,512,(g,w,h)=>{
 const data=g.createImageData(w,h);
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){
  const x=i*2*Math.PI/w,y=j*2*Math.PI/h;
  const ripple=Math.sin(7*x+2*Math.sin(5*y+x))+Math.cos(8*y+2*Math.sin(3*x-y));
  const k=42*Math.exp(-7*ripple*ripple)+r(-6,6)+(i%16===0||j%16===0?15:0);
  data.data.set([39+k,162+k,174+k,255],4*(i+w*j));
 }
 g.putImageData(data,0,0);
},2.4);
Object.assign(M.water,{map:waterTex,bumpMap:waterTex,bumpScale:.028,transparent:false});
M.water.color.set('#ffffff');
for(let x of [8.47,9.27]) {
 for(const y of [24.72,25.29])disk(x,y,.315,.027,.57,satin);
 soft(x,25,.604,.055,.627,.061,satin);
}
for(let x of [8.46,9.58]){
 for(let q of [-.26,.26])soft(x+q,27.2,.188,.033,1.96,.061,M.wood);
 for(let y of [26.5,27.85])soft(x,y,.123,.65,.044,.18,M.wood);
 soft(x,26.91,.26,.726,1.39,.117,linen);
 soft(x,27.882,.398,.726,.69,.12,linen).rotation.x=.428;
}
// Materiales de fachada
M.piedra.bumpMap=T.stoneC;M.piedra.bumpScale=.026;M.piedra.color.set('#b5b2a9');
M.rev.bumpMap=T.plaster;M.rev.bumpScale=.003;M.slat.map=T.planks;
M.perg.map=T.planks;M.wood.roughness=.64;M.glass.opacity=.385;
M.rail.opacity=.234;
for(const m of [M.glass,M.rail]){
 m.onBeforeCompile=shader=>{
 shader.fragmentShader=shader.fragmentShader.replace('#include <output_fragment>',`
 vec3 vista=normalize(vViewPosition);
 float borde=pow(1.0-abs(dot(normal,vista)),3.0);
 vec3 reflejo=inverseTransformDirection(reflect(-vista,normal),viewMatrix);
 vec3 tono=mix(vec3(.03,.055,.045),vec3(.58,.74,.84),smoothstep(-.03,.18,reflejo.y));
 outgoingLight=mix(outgoingLight,tono,.28+.5*borde);
 diffuseColor.a+=borde*.45;
 #include <output_fragment>`);
 };
}
// Dos reservas de recarga laterales, con manguera recogida y frente hacia el vehículo.
for(const [x,n,sign] of [[9.14,6.45,1],[13.94,7.97,-1]]){
 if(sign<0)soft(x,n,.71,.09,.13,1.38,M.anth,.018);
 soft(x,n,1.32,.139,.31,.47,M.aber,.053);
 soft(x+.069*sign,n,1.32,.025,.26,.413,ceramic,.011);
 soft(x+.084*sign,n,1.395,.017,.158,.095,screen,.007);
 soft(x+.094*sign,n,1.395,.004,.106,.009,std('#37b5ab',{emissive:'#14534d'}),.002);
 for(let i=0;i<3;i++){
  const cable=part(new THREE.TorusGeometry(.171,.012,8,40),x+sign*(.063+i*.022),n,.88,M.aber);
  cable.scale.set(.97,1.42,1);cable.rotation.y=Math.PI/2;
 }
 soft(x+sign*.12,n-.115,1.14,.094,.058,.17,M.aber,.027).rotation.x=-.36;
}
// Equipamiento interior y terminaciones de uso diario.
const graphite=std('#383f42',{roughness:.56}),pottery=std('#b46e4c'),leafGreen=std('#47634d');
function herb(x,y,z){
 disk(x,y,z+.078,.088,.156,pottery);
 disk(x,y,z+.156,.078,.008,graphite);
 for(let i=0;i<9;i++){
  const a=i*2.4;
  const leaf=oval(x+.048*Math.cos(a),y+.048*Math.sin(a),z+.226+.04*Math.cos(a),.046,.021,.176,leafGreen);
  leaf.rotation.set(.53*Math.sin(a),0,-.53*Math.cos(a));
 }
}
herb(7.96,4.36,1.069);herb(3.53,12.44,.945);
for(const [x,z] of [[6.68,.21],[6.92,.177],[7.1,.124]]){
 disk(x,4.4,1.074+z/2,.074,z,linen);disk(x,4.4,1.083+z,.077,.017,oak);
}
soft(8.28,4.49,1.087,.22,.298,.024,oak,.012);
for(let j=0;j<4;j++)disk(8.26+.04*Math.cos(j*1.6),4.49+.058*Math.sin(j*1.6),1.136,.047,.074,std(j%2?'#be7626':'#ab4835'));
for(const [x,n,z,rot] of [[3.638,8.83,2.61,1],[3.64,16.846,2.52,2],[3.84,6.49,5.54,0],[7.79,6.48,5.54,0],[7.74,6.80,5.54,2]]){
 const unit=new THREE.Group();unit.position.set(x,z,-n);unit.rotation.y=rot*Math.PI/2;
 const panel=(w,h,d,y,u,m)=>{
  const p=new THREE.Mesh(new RoundedBoxGeometry(w,h,d,2,.014),m);
  p.position.set(0,y,u);unit.add(p);
 };
 panel(.79,.272,.176,0,0,ceramic);panel(.72,.046,.018,-.084,.087,graphite);
 panel(.72,.019,.04,-.089,.096,satin);S.add(unit);
}
