// PAISAJE · Entorno ilustrativo de Maipú, Mendoza: cordillera nevada al oeste, llanura con
// álamos y arboledas, la calle del frente con alumbrado y un bulevar de palmeras al sur.
// Se orienta con el norte real (input "north"). No proyecta sombras, no bloquea el recorrido,
// no intercepta clics y no entra en la exportación a Cycles (queda fuera de modelo.cjs).
{
let landscape=true;
try{landscape=localStorage.getItem('p20paisaje')!=='0'}catch{/* Visor sin almacenamiento local. */}
const env=new THREE.Group();env.visible=false;S.add(env);
const trueNorth=new THREE.Group();env.add(trueNorth);
const quiet=o=>{o.traverse(c=>{c.raycast=()=>{};c.castShadow=false});return o};
const hash2=(x,y)=>{const s=Math.sin(x*127.1+y*311.7)*43758.5453;return s-Math.floor(s)};
const vnoise=(x,y)=>{
 const i=Math.floor(x),j=Math.floor(y),u=x-i,v=y-j,U=u*u*(3-2*u),V=v*v*(3-2*v);
 const a=hash2(i,j),b=hash2(i+1,j),c=hash2(i,j+1),d=hash2(i+1,j+1);
 return a+(b-a)*U+(c-a)*V+(a-b-c+d)*U*V;
};
const ridged=(x,y,oct)=>{
 let s=0,amp=.55,f=1,w=1;
 for(let k=0;k<oct;k++){let n=1-Math.abs(vnoise(x*f+k*17.3,y*f-k*9.1)*2-1);n*=n*w;w=Math.min(1,n*1.8);s+=n*amp;amp*=.5;f*=2.13}
 return s;
};
let pseed=11;const rnd=(a=0,b=1)=>{pseed=(pseed*16807)%2147483647;return a+(b-a)*(pseed-1)/2147483646};
const smooth=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t)};

// Cielo: degradé del horizonte al cenit con halo alrededor del sol.
const skyU={skyColor:{value:new THREE.Color()},sunColor:{value:new THREE.Color()},sunDir:{value:new THREE.Vector3(0,1,0)},day:{value:1}};
const skyDome=new THREE.Mesh(new THREE.SphereGeometry(4200,48,24),new THREE.ShaderMaterial({
 side:THREE.BackSide,depthWrite:false,fog:false,toneMapped:false,uniforms:skyU,
 vertexShader:'varying vec3 vW;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
 fragmentShader:`uniform vec3 skyColor,sunColor,sunDir;uniform float day;varying vec3 vW;
 void main(){
  vec3 dir=normalize(vW-cameraPosition);float up=max(dir.y,0.);
  // Sin tone mapping: el horizonte coincide con el color crudo de la niebla del suelo.
  vec3 zenith=mix(skyColor*vec3(.55,.68,.95),vec3(.33,.58,.9),day);
  vec3 col=mix(skyColor,zenith,smoothstep(0.,.75,pow(up,.6)));
  float s=max(dot(dir,sunDir),0.);
  col+=sunColor*(pow(s,600.)*2.+pow(s,24.)*.1)*step(-.02,sunDir.y);
  gl_FragColor=vec4(col,1.);
 }`}));
skyDome.renderOrder=-2;env.add(quiet(skyDome));

// Cordillera: relieve en anillo entre 2,1 y 3,4 km (escala comprimida), más alta al oeste-suroeste
// (Cordón del Plata), con precordillera delante, nieve por altura y pendiente, y bruma por distancia.
{
 const A0=170*D,A1=372*D,NA=460,R0=2050,R1=3450,NR=52,pos=[],idx=[];
 for(let i=0;i<=NA;i++){
  const a=A0+(A1-A0)*i/NA,deg=a/D,sx=Math.sin(a),sz=-Math.cos(a);
  const k=Math.max(0,Math.cos(a-262*D)),fade=smooth(170,196,deg)*(1-smooth(346,372,deg));
  const amp=(118+92*Math.pow(k,1.4))*fade,front=(42+22*k)*fade;
  const rm=3000+130*Math.sin(a*3.1),rf=2330+70*Math.sin(a*5.3+1);
  for(let j=0;j<=NR;j++){
   const r=R0+(R1-R0)*j/NR,u=a*2900/420,v=r/420;
   const main=amp*Math.exp(-(((r-rm)/390)**2))*(.3+.95*ridged(u,v,5));
   const fr=front*Math.exp(-(((r-rf)/170)**2))*(.35+.85*ridged(u*1.8+9,v*1.8,4));
   pos.push(sx*r,Math.max(main,fr)-8,sz*r);
   if(i&&j)idx.push((i-1)*(NR+1)+j-1,i*(NR+1)+j-1,(i-1)*(NR+1)+j,(i-1)*(NR+1)+j,i*(NR+1)+j-1,i*(NR+1)+j);
  }
 }
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();
 const m=new THREE.Mesh(g,new THREE.ShaderMaterial({uniforms:skyU,fog:false,
  vertexShader:'varying vec3 vW,vN;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vN=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*w;}',
  fragmentShader:`uniform vec3 skyColor,sunColor,sunDir;uniform float day;varying vec3 vW,vN;
  float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
  float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
  void main(){
   vec3 nn=normalize(vN);float d=length(vW.xz-cameraPosition.xz);
   float line=112.+22.*n(vW.xz*.011)+10.*n(vW.xz*.047)-12.*nn.y;
   float snow=smoothstep(line-5.,line+12.,vW.y)*smoothstep(.28,.62,nn.y+.18*n(vW.xz*.09));
   vec3 rock=mix(vec3(.075,.07,.07),vec3(.16,.13,.1),n(vW.xz*.025))*mix(.8,1.15,n(vW.xz*.2));
   vec3 base=mix(rock,vec3(.9,.92,.97),snow);
   float lit=max(dot(nn,sunDir),0.);
   vec3 col=base*(sunColor*lit*1.7+skyColor*(.5+.25*nn.y)+.015);
   float haze=(1.-exp(-d/2300.))*mix(1.,.8,smoothstep(50.,190.,vW.y));
   haze=max(haze,1.-smoothstep(0.,35.,vW.y));
   col=mix(col,skyColor*mix(.95,1.06,day),haze);
   gl_FragColor=vec4(col,1.);
   #include <tonemapping_fragment>
   #include <encodings_fragment>
  }`}));
 m.renderOrder=-1;trueNorth.add(quiet(m));
}

// Suelo: tierra del barrio en obra con manchones de pasto. Se funde con la niebla en el horizonte.
const dirt=ctex(512,512,(c,w,h)=>{
 c.fillStyle='#8c7e68';c.fillRect(0,0,w,h);
 for(let i=0;i<9000;i++){const v=rnd(-26,22);c.fillStyle=`rgb(${140+v},${126+v},${104+v})`;c.fillRect(rnd(0,w),rnd(0,h),rnd(1,4),rnd(1,3))}
 for(let i=0;i<70;i++){
  const x=rnd(0,w),y=rnd(0,h),r=rnd(8,40);
  for(let k=0;k<r*6;k++){const a=rnd(0,6.3),q=rnd(0,r);c.fillStyle=`rgba(${rnd(95,125)|0},${rnd(118,140)|0},${rnd(62,80)|0},.55)`;c.fillRect(x+Math.cos(a)*q,y+Math.sin(a)*q,2,3)}
 }
},1);
dirt.repeat.setScalar(5000/14);
const ground=new THREE.Mesh(new THREE.CircleGeometry(2500,120),std('#ffffff',{map:dirt,roughness:1}));
ground.rotation.x=-Math.PI/2;ground.position.y=-.03;ground.receiveShadow=true;env.add(quiet(ground));

// Calle del frente, cordones, veredas y bulevar de palmeras (coordenadas del lote: y hacia el norte).
const asphalt=std('#5b5e60',{roughness:.95}),concrete=std('#cbc6bb',{roughness:.9}),curbM=std('#dcd8ce',{roughness:.85}),verge=std('#8f9a62',{roughness:1});
const slab=(x0,y0,x1,y1,z0,z1,m)=>{
 const o=new THREE.Mesh(new THREE.BoxGeometry(x1-x0,z1-z0,y1-y0),m);
 o.position.set((x0+x1)/2,(z0+z1)/2,-(y0+y1)/2);o.receiveShadow=true;env.add(quiet(o));
};
const L=1400;
slab(-L,-11.4,L,-4.15,-.03,.005,asphalt);
slab(-L,-4.15,9.1,-4,-.03,.13,curbM);slab(14.1,-4.15,L,-4,-.03,.13,curbM);slab(9.1,-4.15,14.1,-4,-.03,.03,curbM);
slab(-L,-11.55,L,-11.4,-.03,.13,curbM);slab(-L,-13.4,L,-11.55,-.03,.1,concrete);
for(const [a,b] of [[-L,0],[17.21,L]]){slab(a,-2,b,0,-.03,.035,concrete);slab(a,-4,b,-2,-.03,.02,verge)}
// Bulevar al sur: dos manos, cantero central con vereda y palmeras.
slab(-L,-55,L,-48,-.03,.005,asphalt);slab(-L,-68,L,-61,-.03,.005,asphalt);
slab(-L,-61,L,-55,-.03,.1,verge);slab(-L,-58.9,L,-57.1,-.03,.11,concrete);
for(const y of [-48,-55,-61,-68])slab(-L,y-.15,L,y+.15,-.03,.13,curbM);

const instanced=(geo,mat,list,color)=>{
 const m=new THREE.InstancedMesh(geo,mat,list.length),o=new THREE.Object3D();o.rotation.order='YXZ';
 list.forEach((t,i)=>{o.position.set(t.x,t.y??0,t.z);o.rotation.set(t.rx??0,t.ry??0,t.rz??0);o.scale.set(t.sx??1,t.sy??1,t.sz??t.sx??1);o.updateMatrix();m.setMatrixAt(i,o.matrix);if(color)m.setColorAt(i,new THREE.Color(color(t,i)))});
 env.add(quiet(m));return m;
};
// Columnas de alumbrado negras con brazo, como las del barrio.
const lamps=[];
for(let x=-298.5;x<=300;x+=30)lamps.push({x,z:12.1,ry:0},{x:x+15,z:58,ry:Math.PI});
const pole=std('#222426',{metalness:.5,roughness:.45});
const lampHead=new THREE.MeshStandardMaterial({color:'#2a2c2e',emissive:'#ffd9a0',emissiveIntensity:0,roughness:.5});
instanced(new THREE.CylinderGeometry(.055,.075,7.2,8).translate(0,3.6,0),pole,lamps);
instanced(new THREE.BoxGeometry(.07,.07,1.5).translate(0,7.15,-.72),pole,lamps);
instanced(new THREE.BoxGeometry(.24,.07,.55).translate(0,7.1,-1.45),lampHead,lamps);

// Palmeras del bulevar: tronco con anillos y corona de hojas pinnadas arqueadas.
const frondTex=ctex(64,256,(c,w,h)=>{
 c.clearRect(0,0,w,h);c.strokeStyle='#fff';c.lineCap='round';
 c.lineWidth=3;c.beginPath();c.moveTo(w/2,0);c.lineTo(w/2,h);c.stroke();c.lineWidth=2;
 for(let y=6;y<h-4;y+=5){const s=(1-y/h)*.6+.4;c.beginPath();c.moveTo(w/2,y);c.lineTo(w/2-w*.48*s,y+14);c.moveTo(w/2,y);c.lineTo(w/2+w*.48*s,y+14);c.stroke()}
},1);
const frondGeo=new THREE.PlaneGeometry(1.1,3.4,1,8);
{const p=frondGeo.attributes.position;for(let i=0;i<p.count;i++){const t=(p.getY(i)+1.7)/3.4,x=p.getX(i);p.setXYZ(i,x*(1-.55*t),.95*t-1.75*t*t-.12*Math.abs(x),-t*3.3)}frondGeo.computeVertexNormals()}
const frondM=new THREE.MeshStandardMaterial({color:'#6f8a45',alphaMap:frondTex,alphaTest:.45,side:THREE.DoubleSide,roughness:.85});
const palms=[],fronds=[];
for(let x=-404;x<=404;x+=9.2){
 const h=rnd(5.2,7.4),z=58+rnd(-.25,.25),lean=rnd(-.06,.06);
 palms.push({x,z,sy:h,rz:lean,sx:rnd(.9,1.15)});
 const n=13;for(let k=0;k<n;k++)fronds.push({x:x-Math.sin(lean)*h,y:h,z,ry:k/n*6.283+rnd(0,.4),rx:rnd(-.5,.35),sx:rnd(.85,1.1)});
}
const trunkTex=ctex(32,128,(c,w,h)=>{c.fillStyle='#8a7a66';c.fillRect(0,0,w,h);for(let y=0;y<h;y+=5){c.fillStyle='#6a5b4b';c.fillRect(0,y,w,2)}},1);
trunkTex.repeat.set(1,4);
instanced(new THREE.CylinderGeometry(.17,.26,1,9).translate(0,.5,0),std('#ffffff',{map:trunkTex,roughness:1}),palms);
instanced(frondGeo,frondM,fronds,()=>['#6f8a45','#7c9150','#5f7c3c','#8d8f4f'][rnd(0,4)|0]);

// Álamos en hileras (cortinas rompevientos) y arboledas en la llanura; algunas casas del barrio.
const poplars=[],crowns=[],trunks=[],houses=[],roofs=[];
// Se despeja el oeste cercano para no tapar la cordillera desde el lote.
const clear=(x,z)=>{
 const d=Math.hypot(x-8,z+14),az=(Math.atan2(x-8,-(z+14))/D+13+720)%360;
 return d>140&&Math.abs(z-58)>14&&Math.abs(z-8)>12&&!(az>195&&az<335&&d<750);
};
for(let r=0;r<70;r++){
 const d=rnd(170,2100),a=rnd(0,6.283),len=rnd(60,340),dir=rnd(0,1)<.5?0:Math.PI/2,step=d<600?4.2:6;
 const cx=Math.sin(a)*d+8,cz=-Math.cos(a)*d-14,h=rnd(12,19);
 for(let s=-len/2;s<len/2;s+=step){
  const x=cx+Math.cos(dir)*s,z=cz+Math.sin(dir)*s;if(!clear(x,z))continue;
  poplars.push({x,z,y:0,sx:rnd(2.8,3.8),sy:h*rnd(.88,1.08),ry:rnd(0,6)});
 }
}
for(let i=0;i<900;i++){
 const d=rnd(150,2200),a=rnd(0,6.283),x=Math.sin(a)*d+8,z=-Math.cos(a)*d-14;if(!clear(x,z))continue;
 const n=rnd(0,1)<.4?rnd(3,8)|0:1;
 for(let k=0;k<n;k++){const s=rnd(3,6.5);const tx=x+rnd(-9,9),tz=z+rnd(-9,9);crowns.push({x:tx,z:tz,y:s*.75,sx:s,sy:s*rnd(.75,.95),ry:rnd(0,6)});trunks.push({x:tx,z:tz,sx:s*.05,sy:s*.6})}
}
for(let i=0;i<26;i++){
 const d=rnd(70,520),a=rnd(0,6.283),x=Math.sin(a)*d+8,z=-Math.cos(a)*d-14;
 if(Math.hypot(x-8,z+14)<60||Math.abs(z-58)<16||Math.abs(z-8)<14)continue;
 const w=rnd(9,15),dpt=rnd(8,12),h=rnd(0,1)<.6?rnd(5.6,6.6):rnd(3,3.6),ry=rnd(-.08,.08);
 houses.push({x,z,y:h/2,sx:w,sy:h,sz:dpt,ry});roofs.push({x,z,y:h+.12,sx:w+.5,sy:.24,sz:dpt+.5,ry});
}
instanced(new THREE.IcosahedronGeometry(.5,1).translate(0,.5,0),std('#ffffff',{roughness:1,flatShading:true}),poplars,()=>['#46632f','#4f6d33','#3d5a2b','#5a7536'][rnd(0,4)|0]);
instanced(new THREE.IcosahedronGeometry(.5,0),std('#ffffff',{roughness:1,flatShading:true}),crowns,()=>['#5a7a3b','#6a8644','#4c6a34','#7a8a4a'][rnd(0,4)|0]);
instanced(new THREE.CylinderGeometry(1,1,1,5).translate(0,.5,0),std('#5d4c3c',{roughness:1}),trunks);
instanced(new THREE.BoxGeometry(1,1,1),std('#ffffff',{roughness:.9}),houses,()=>['#efede6','#e6e2d8','#d9d4c9','#f2efe9'][rnd(0,4)|0]);
instanced(new THREE.BoxGeometry(1,1,1),std('#3b3d3f',{roughness:.8}),roofs);

window.paisajeLuz=(nt,sky)=>{
 const on=walking||landscape;env.visible=on;document.body.classList.toggle('paisaje',landscape);
 S.fog.near=on?380:250;S.fog.far=on?2450:5200;
 trueNorth.rotation.y=rotation*D;
 skyU.skyColor.value.copy(sky);
 skyU.sunDir.value.copy(sun.position).sub(tgt.position).normalize();
 skyU.sunColor.value.copy(sun.color).multiplyScalar(sun.intensity/2.1);
 skyU.day.value=Math.min(1,sun.intensity/1.6);
 lampHead.emissiveIntensity=nt?2.2:0;
};
const landBtn=document.createElement('button');
landBtn.id='landscape';landBtn.title='Paisaje';landBtn.className='control-like';
landBtn.innerHTML='<svg viewBox="0 0 24 24"><path d="m2 19 6-9 4 5 3-4 7 8z"/><path d="m6.6 12.1 1.4.9 1.3-1.1"/></svg>Paisaje';
const syncLand=()=>{landBtn.setAttribute('aria-pressed',landscape);landBtn.classList.toggle('on',landscape)};
// La vista general baja a la altura de la vereda para mostrar la cordillera detrás de la casa.
const general={maqueta:[views[0][2],views[0][3],views[0][4]],paisaje:[[45.7,6.9,-36],[6.5,3.6,-14],36]};
const applyGeneral=()=>{[views[0][2],views[0][3],views[0][4]]=general[landscape?'paisaje':'maqueta'];window.p20Paisaje=landscape;if(index===0&&!walking)select(0);else lighting()};
landBtn.onclick=()=>{landscape=!landscape;try{localStorage.setItem('p20paisaje',landscape?'1':'0')}catch{/* Sólo durante esta visita. */}syncLand();applyGeneral()};
$('photos').after(landBtn);syncLand();
applyGeneral();
}
