// Piezas en coordenadas de planta. La altura siempre es el tercer argumento.
const satin=std('#bdbcb6',{metalness:.35,roughness:.27}),ceramic=std('#fffdf6',{roughness:.2});
const oak=std('#ad784d',{map:T.planks}), screen=std('#1c2327',{roughness:.88});
const linen=std('#e4d7c1',{map:T.plaster}), clove=std('#995d3e'),sage=std('#768074');
function part(geometry,x,y,z,m,grp=G.furn){
 const obj=new THREE.Mesh(geometry,m);obj.position.set(x,z,-y);obj.castShadow=obj.receiveShadow=true;grp.add(obj);return obj;
}
function soft(x,y,z,w,d,h,m,radius=.04,grp){
 return part(new RoundedBoxGeometry(w,h,d,2,radius),x,y,z,m,grp);
}
function disk(x,y,z,r,h,m){
 return part(new THREE.CylinderGeometry(r,r,h,24),x,y,z,m);
}
function oval(x,y,z,w,d,h,m){
 const o=part(new THREE.SphereGeometry(1,20,12),x,y,z,m);o.scale.set(w/2,h/2,d/2);return o;
}
function tap(x,y,z,dir=1){
 disk(x,y,z+.085,.016,.17,satin);soft(x+.06*dir,y,z+.165,.15,.025,.025,satin,.006);
}
function basin(x,y,z,w,d){
 soft(x,y,z+.01,w,d,.06,ceramic,.025);
 soft(x,y,z+.041,w-.065,d-.07,.008,std('#b0b6b1'),.003);disk(x,y,z+.048,.025,.006,satin);
}
function bathroom(level,centers,showerY,sinkX,sinkY){
 for(const [i,y] of centers.entries()){
  const bidet=i===1,x=bidet?1.53:1.58;
  oval(x-.03,y,level+.19,.43,.3,.36,ceramic);
  oval(x,y,level+.34,bidet?.53:.58,.38,.2,ceramic);
  oval(x+.035,y,level+.42,.39,.277,.054,bidet?satin:ceramic);
  if(bidet){tap(1.31,y,level+.418);disk(1.61,y,level+.45,.02,.012,satin)}
  else{
    soft(1.31,y,level+.57,.175,.385,.46,ceramic,.028);
    disk(1.31,y,level+.805,.029,.012,satin);
    oval(x+.035,y,level+.444,.427,.335,.032,ceramic);
  }
 }
 soft(sinkX,sinkY,level+.57,.36,.61,.47,oak);
 basin(sinkX,sinkY,level+.81,.375,.62);
 const sign=sinkX>2?-1:1;
 tap(sinkX-sign*.14,sinkY,level+.85,sign);
 soft(sinkX-sign*.18,sinkY,level+1.44,.02,.6,.87,std('#a5b8b8',{metalness:.22}),.009);
 if(!showerY)return;
 const dir=level===FL?1:-1;
 box(1.22,showerY,2.84,showerY+dir*.92,level,level+.034,M.pisoExt,G.furn);
 box(1.22,showerY,2.07,showerY+.015,level+.035,level+2.04,M.rail,G.furn,false);
 box(1.22,showerY,2.84,showerY+.02,level+2.04,level+2.07,M.metal,G.furn);
 box(1.23,showerY,1.25,showerY+.02,level,level+2.05,M.metal,G.furn);
 const y=showerY+dir*.5;
 disk(1.28,y,level+1.48,.015,1.27,M.metal);
 soft(1.45,y,level+2.11,.38,.03,.035,M.metal);
 disk(1.63,y,level+2.07,.123,.04,M.metal);
 disk(1.55,y,level+.036,.052,.006,satin);
}
function sliding(dir,c,a,b,z,pocket){
 // Dos hojas telescópicas alojadas en el tabique, sin invadir el baño.
 const len=(b-a)/2+.018,center=pocket>0?b+len/2:a-len/2;
 for(const j of [-1,1]){
  const h=dir==='x';
  soft(h?center:c+j*.019,h?c+j*.019:center,z+1.11,h?len:.034,h?.034:len,2.22,oak,.008);
 }
 if(dir==='x')box(a,c-.035,b,c+.035,z+2.2,z+2.25,M.aber,G.furn);
 else box(c-.035,a,c+.035,b,z+2.2,z+2.25,M.aber,G.furn);
}
function car(x0,y0,k){
 const paint=std(k?'#edece6':'#577080',{metalness:.25,roughness:.22});
 const x=x0+.9,y=y0+2.15,h=k?1.54:1.41;
 const tire=std('#191d20'),windowMat=std('#23333e',{metalness:.25,roughness:.15});
 soft(x,y,.59,1.77,4.26,.58,paint,.21);
 soft(x,y,.835,1.748,4.15,.32,paint,.155);
 soft(x,y,.305,1.72,4.09,.14,tire,.056);
 // Carrocería trapezoidal y parabrisas inclinado
 const g=new THREE.BoxGeometry(1,1,1),p=g.attributes.position;
 for(let i=0;i<p.count;i++){
 const top=p.getY(i)>0;
 p.setXYZ(i,p.getX(i)*(top?1.39:1.68),top?h:.94,p.getZ(i)*(top?1.76:3.01)-(top?.46:.29));
 }
 g.computeVertexNormals();part(g,x,y,0,windowMat);
 soft(x,y+.46,h,1.42,1.81,.086,paint,.042);
 for(const sign of [-1,1]){
  for(const t of [-1.38,1.38]){
   const w=x+sign*.81;
   for(const [off,radius,depth,m] of [[0,.333,.215,tire],[.11,.22,.018,satin],[.122,.175,.014,tire],[.136,.054,.016,satin]])
     disk(w+sign*off,y+t,.39,radius,depth,m).rotation.z=Math.PI/2;
   for(let j=0;j<5;j++)soft(w+sign*.135,y+t,.39,.015,.029,.36,satin,.006).rotation.x=j*Math.PI/5;
  }
  soft(x+sign*.79,y+.32,(.94+h)/2,.049,.087,h-.92,tire).rotation.z=sign*.22;
  for(const oy of [.01,1.04])soft(x+sign*.886,y+oy,.842,.02,.19,.033,satin);
  soft(x+sign*.91,y-.68,1.054,.21,.16,.115,paint);
  soft(x+sign*.601,y-2.085,.787,.426,.088,.113,ceramic);
  soft(x+sign*.59,y+2.084,.797,.45,.07,.118,clove);
 }
 soft(x,y-2.127,.572,.947,.067,.303,tire);
 for(let j=0;j<4;j++)soft(x,y-2.164,.46+j*.069,.87,.016,.013,satin);
 soft(x,y-2.177,.512,.392,.024,.096,ceramic);
}
function chair(x,y,z,angle){
 const c=Math.cos(angle),s=Math.sin(angle);
 soft(x,y,z+.44,.46,.45,.11,sage);
 soft(x+.2*c,y+.2*s,z+.68,.069,.45,.412,sage).rotation.y=angle;
 for(const dx of [-.17,.17])for(const dy of [-.17,.17])disk(x+dx,y+dy,z+.203,.019,.405,oak);
}
function living(){
 // TV lateral separada de la puerta y sin volumen saliente en la circulación.
 soft(3.578,9.12,1.27,.056,1.35,.773,M.metal,.019);
 soft(3.61,9.12,1.27,.014,1.314,.735,screen,.006);
 box(4.04,7.94,6.62,9.89,FL,FL+.018,M.rug,G.furn);
 soft(6.22,8.94,.365,.925,1.99,.31,sage,.082);
 soft(6.593,8.94,.71,.185,1.96,.71,sage,.085);
 for(const y of [8.48,9.4]){
  soft(6.13,y,.56,.79,.89,.187,linen,.078);
  soft(6.451,y,.858,.225,.88,.497,linen,.107).rotation.z=.16;
 }
 for(const y of [8.01,9.87])soft(6.23,y,.63,.91,.125,.43,sage,.05);
 for(const y of [8.27,9.63])soft(6.17,y,.824,.204,.406,.413,y>9?clove:sage,.082).rotation.z=.34;
 disk(5.01,8.96,.494,.39,.077,oak);disk(5.01,8.96,.331,.154,.34,M.anth);
 disk(5.16,9,.61,.058,.16,ceramic);
 soft(4.94,8.85,.55,.21,.29,.035,sage);
}
function dining(){
 for(const y of [8.7,9.3,9.9])for(const i of [-1,1]){
  chair(8.95+i*.786,y,FL,i<0?Math.PI:0);
  disk(8.95+i*.294,y,.94,.122,.012,ceramic);
  disk(8.95+i*.158,y+.14,.992,.034,.124,M.rail);
 }
 for(const x of [8.7,9.4,10.1])for(const i of [-1,1]){
  chair(x,12.7+i*.754,FL,i*Math.PI/2);
  disk(x,12.7+i*.284,.89,.114,.018,ceramic);
 }
 for(const y of [8.7,9.3,9.9]){
  disk(8.96,y,2.64,.009,.926,M.metal);
  part(new THREE.CylinderGeometry(.065,.167,.186,24),8.96,y,2.16,oak);
  disk(8.96,y,2.07,.14,.01,M.led);
 }
}
