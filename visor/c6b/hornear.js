// Herramienta: calcula la luz de toda la casa y la exporta para el modo Realista.
// No la carga el visor. La usa hornear.mjs con Chrome; el resultado queda en c6b/luz/.
// Cada celda guarda la luz que llega desde todas las direcciones (armónicos de orden 1):
// cielo, rebotes del sol y lámparas, con las sombras de muros y muebles.
// Usa three-mesh-bvh (MIT, lib/realista/LICENSE).
window.p20Hornear=async function({R,S,cam,sun,hemi,amb,lamps,skip,state,redraw,status}){
 const gl=R.getContext();
 if(!gl.getExtension('EXT_color_buffer_float'))throw Error('Sin texturas flotantes');
 const full=!!gl.getExtension('EXT_float_blend');gl.getExtension('OES_texture_float_linear');
 if(!window.MeshBVHLib)await new Promise((ok,no)=>{const s=document.createElement('script');s.src='lib/realista/bvh.js';s.onload=ok;s.onerror=()=>no(Error(s.src));document.head.append(s)});
 const small=false,cell=.18,per=small?4:8,
  // Rayos por celda en cada vuelta. Cada vuelta suma un rebote más sobre la anterior.
  laps=small?[64,96,320]:[128,256,1536];
 // Casa, galería y cochera con margen. El corrimiento evita celdas apoyadas justo sobre una cara.
 const low=new THREE.Vector3(-.013,-.071,-20.017),dim=new THREE.Vector3(14.4,7,18.6).divideScalar(cell).ceil();
 const nx=dim.x,ny=dim.y,nz=dim.z,cols=Math.floor(4096/nx),W=cols*nx,H=Math.ceil(ny/cols)*nz;
 const grid={low:{value:low},dim:{value:dim},cell:{value:cell},cols:{value:cols},
  // Vale 1. Los límites de los bucles dependen de él para que el compilador no los despliegue:
  // desplegados repiten el trazado decenas de veces y en Vulkan y celulares tardan mucho o no compilan.
  one:{value:1}};
 const quad=new THREE.Mesh(new THREE.PlaneGeometry(2,2)),flat=new THREE.OrthographicCamera(-1,1,1,-1,0,1),pass=new THREE.Scene();
 quad.frustumCulled=false;pass.add(quad);
 const vertex='void main(){gl_Position=vec4(position.xy,0.,1.);}';
 const material=(uniforms,fragmentShader,extra)=>new THREE.ShaderMaterial({glslVersion:THREE.GLSL3,depthTest:false,depthWrite:false,toneMapped:false,uniforms,vertexShader:vertex,fragmentShader,...extra});
 const plain=t=>Object.assign(t,{minFilter:THREE.NearestFilter,magFilter:THREE.NearestFilter,generateMipmaps:false});
 // Muchas GPU de celular no admiten cuatro salidas flotantes juntas, y algunas fallan sin avisar.
 // Se prueba de la más rápida a la más compatible; «suelto» dibuja una salida por vez.
 const modes=[...(full&&!small?['flotante']:[]),'medio','suelto'];let mode=0;
 const atlas=()=>{
  const type=modes[mode]==='flotante'?THREE.FloatType:THREE.HalfFloatType,single=modes[mode]==='suelto',options={depthBuffer:false,type,format:THREE.RGBAFormat};
  const targets=single?[0,1,2,3].map(()=>new THREE.WebGLRenderTarget(W,H,options)):[new THREE.WebGLMultipleRenderTargets(W,H,4,options)];
  const texture=single?targets.map(t=>t.texture):targets[0].texture;
  texture.forEach(x=>{plain(x);x.type=type;x.format=THREE.RGBAFormat});
  targets.forEach(t=>{t.scissorTest=true;t.viewport.set(0,0,W,H)});
  return {targets,texture,area:(y,h)=>targets.forEach(t=>t.scissor.set(0,y,W,h)),dispose:()=>targets.forEach(t=>t.dispose())};
 };
 let sum,swap;
 const prepare=()=>{
  sum?.dispose();swap?.dispose();sum=atlas();swap=atlas();
  for(const m of [trace,blur]){m.defines.SUELTO=+(modes[mode]==='suelto');m.needsUpdate=true}
  R.setRenderTarget(sum.targets[0]);const ok=gl.checkFramebufferStatus(gl.FRAMEBUFFER)===gl.FRAMEBUFFER_COMPLETE;R.setRenderTarget(null);return ok;
 };
 const volume=()=>[0,1,2,3].map(()=>{
  const t=new THREE.WebGL3DRenderTarget(nx,ny,nz);t.depthBuffer=false;
  Object.assign(t.texture,{type:THREE.HalfFloatType,format:THREE.RGBAFormat,minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,generateMipmaps:false});
  return t;
 });
 let vol=volume(),work=volume();
 const shared={giOn:{value:0},giLow:{value:low},giSize:{value:dim.clone().multiplyScalar(cell)},giCell:{value:cell},giWhite:{value:new THREE.Color(1,1,1)}};
 vol.forEach((t,i)=>shared['gi'+i]={value:t.texture});
 const bvhData=new MeshBVHLib.MeshBVHUniformStruct(),paintData=new MeshBVHLib.FloatVertexAttributeTexture();
 const MAX=18,bulbs=Array.from({length:MAX},()=>new THREE.Vector4()),glow=Array.from({length:MAX},()=>new THREE.Vector3());
 const common=`precision highp float;precision highp int;precision highp sampler2D;precision highp isampler2D;precision highp usampler2D;precision highp sampler3D;
  uniform vec3 low,dim;uniform float cell;uniform int cols,one;
 `,rays4=`${MeshBVHLib.shaderStructs}${MeshBVHLib.shaderIntersectFunction.replace(/bool intersectTriangles\([\s\S]*?\) \{/,m=>m.replace(/\bout /g,'inout '))}

  #if SUELTO
   layout(location=0) out vec4 only;uniform int which;vec4 o0,o1,o2,o3;
  #else
   layout(location=0) out vec4 o0;layout(location=1) out vec4 o1;layout(location=2) out vec4 o2;layout(location=3) out vec4 o3;
  #endif
  void body();
  // Un valor inválido se contagiaría a toda la casa en el suavizado y en las vueltas siguientes.
  vec4 sane(vec4 v){return any(isnan(v))||any(isinf(v))?vec4(0.,0.,0.,isnan(v.a)||isinf(v.a)?0.:v.a):v;}
  void main(){
   body();
   #if SUELTO
    only=sane(which==0?o0:which==1?o1:which==2?o2:o3);
   #else
    o0=sane(o0);o1=sane(o1);o2=sane(o2);o3=sane(o3);
   #endif
  }
  uniform BVH bvh;`;
 const trace=material({...grid,bvh:{value:bvhData},paint:{value:paintData},seed:{value:0},which:{value:0},ready:{value:0},v0:{value:null},v1:{value:null},v2:{value:null},v3:{value:null},
   sunDir:{value:new THREE.Vector3()},sunLight:{value:new THREE.Color()},sky:{value:new THREE.Color()},soil:{value:new THREE.Color()},
   bulbs:{value:bulbs},glow:{value:glow},many:{value:0}},common+`
  ${rays4}uniform sampler2D paint;uniform int seed,many;uniform float ready;uniform sampler3D v0,v1,v2,v3;
  uniform vec3 sunDir,sunLight,sky,soil;uniform vec4 bulbs[${MAX}];uniform vec3 glow[${MAX}];
  uvec4 st;
  float rnd(){st=st*1664525u+1013904223u;st.x+=st.y*st.w;st.y+=st.z*st.x;st.z+=st.x*st.y;st.w+=st.y*st.z;st^=st>>16u;st.x+=st.y*st.w;return float(st.x>>8u)/16777216.;}
  // Rayo contra la casa. «alpha» del color es la parte que deja pasar luz (follaje, cortina fina).
  bool hit(vec3 o,vec3 d,out vec3 p,out vec3 n,out vec4 c,out float side,out float far){
   far=0.;
   for(int i=0;i<4*one;i++){
    uvec4 f=uvec4(0u);vec3 b=vec3(0.);float t=0.;n=vec3(0.);side=1.;
    if(!bvhIntersectFirstHit(bvh,o,d,f,n,b,side,t))return false;
    far+=t;p=o+d*t;c=texelFetch1D(paint,f.x);
    if(c.a<=0.||rnd()>c.a)return true;
    o=p+d*.002;far+=.002;
   }
   return false;
  }
  bool dark(vec3 o,vec3 d,float reach){vec3 p,n;vec4 c;float s,t;return hit(o,d,p,n,c,s,t)&&t<reach;}
  vec3 bulb(int i,vec3 p,out vec3 d,out float len){
   d=bulbs[i].xyz-p;len=length(d);d/=len;float a=clamp(1.-len/bulbs[i].w,0.,1.);return glow[i]*a*a;
  }
  // Luz sobre una superficie: sol directo más lo que juntó la vuelta anterior (cielo, rebotes y lámparas).
  vec3 lit(vec3 p,vec3 n){
   vec3 e=vec3(0.);float k=dot(n,sunDir);
   if(sunLight.r>0.&&k>0.&&!dark(p,sunDir,1e6))e=sunLight*k;
   vec3 q=(p+n*cell*.56-low)/(dim*cell);
   if(any(lessThan(q,vec3(0.)))||any(greaterThan(q,vec3(1.))))return e+mix(soil,sky,n.y*.5+.5)*.8;
   if(ready>0.){vec4 g=texture(v0,q);if(g.a>1e-5)e+=max(vec3(0.),g.rgb+2.*(texture(v1,q).rgb*n.x+texture(v2,q).rgb*n.y+texture(v3,q).rgb*n.z))/g.a;}
   return e;
  }
  void body(){
   ivec2 at=ivec2(gl_FragCoord.xy),size=ivec2(dim.x,dim.z);
   ivec3 id=ivec3(at.x%size.x,(at.y/size.y)*cols+at.x/size.x,at.y%size.y);
   o0=o1=o2=o3=vec4(0.);if(id.y>=int(dim.y))return;
   vec3 origin=low+(vec3(id)+.5)*cell;
   st=uvec4(at,7,11);for(int i=0;i<3;i++)rnd();float turn=rnd();
   st=uvec4(at,seed,seed*31+5);for(int i=0;i<3;i++)rnd();
   vec3 mean=vec3(0.),mx=vec3(0.),my=vec3(0.),mz=vec3(0.);float back=0.;
   for(int s=0;s<${per}*one;s++){
    // Secuencia R2 corrida en cada celda: reparte las direcciones y baja el ruido.
    float q=fract(float(seed*${per}+s)*.5698402910+turn);
    float y=1.-2.*q,a=6.2831853*fract(float(seed*${per}+s)*.7548776662+turn*7.),r=sqrt(max(0.,1.-y*y));
    vec3 w=vec3(cos(a)*r,y,sin(a)*r),light,p,n;vec4 c;float side,t;
    if(!hit(origin,w,p,n,c,side,t))light=w.y>0.?sky:soil;
    else{if(side<0.)back+=1.;light=c.rgb*lit(p+n*.004,n);}
    light=min(light,vec3(12.));
    mean+=light;mx+=light*w.x;my+=light*w.y;mz+=light*w.z;
   }
   // Lámparas vistas desde la celda, con un leve temblor para ablandar la sombra.
   vec3 j=(vec3(rnd(),rnd(),rnd())-.5)*.14;
   for(int i=0;i<many;i++){
    vec3 d;float len;vec3 l=bulb(i,origin+j,d,len);
    if(l.r<=0.||dark(origin,normalize(d*len+j),len-.16))continue;
    l*=.25*${per}.;mean+=l;mx+=l*d.x;my+=l*d.y;mz+=l*d.z;
   }
   o0=vec4(mean,back);o1=vec4(mx,0.);o2=vec4(my,0.);o3=vec4(mz,0.);
  }`,{transparent:true,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneFactor,blendSrcAlpha:THREE.OneFactor,blendDstAlpha:THREE.OneFactor});
 // Suavizado: cada celda promedia con las vecinas que ve sin nada en el medio. No cruza muros ni muebles.
 const blur=material({...grid,bvh:{value:bvhData},which:{value:0},gap:{value:1},total:{value:1},t0:{value:null},t1:{value:null},t2:{value:null},t3:{value:null}},common+`
  ${rays4}uniform int gap;uniform float total;uniform sampler2D t0,t1,t2,t3;
  void body(){
   ivec2 at=ivec2(gl_FragCoord.xy),size=ivec2(dim.x,dim.z);
   ivec3 id=ivec3(at.x%size.x,(at.y/size.y)*cols+at.x/size.x,at.y%size.y);
   o0=texelFetch(t0,at,0);o1=texelFetch(t1,at,0);o2=texelFetch(t2,at,0);o3=texelFetch(t3,at,0);
   if(id.y>=int(dim.y)||o0.a/total>=.3)return;
   vec3 from=low+(vec3(id)+.5)*cell;float w=1.,keep=o0.a;
   for(int i=-one;i<=one;i++)for(int j=-one;j<=one;j++)for(int k=-one;k<=one;k++){
    int r=i*i+j*j+k*k;if(r==0||r==3)continue;
    ivec3 q=id+ivec3(i,j,k)*gap;
    if(any(lessThan(q,ivec3(0)))||any(greaterThanEqual(q,ivec3(dim))))continue;
    ivec2 a=ivec2(q.x+(q.y%cols)*size.x,q.z+(q.y/cols)*size.y);vec4 c=texelFetch(t0,a,0);
    if(c.a/total>=.3)continue;
    vec3 d=vec3(i,j,k)*float(gap)*cell;float len=length(d),side,t=1e9;uvec4 f;vec3 n,b;
    if(bvhIntersectFirstHit(bvh,from,d/len,f,n,b,side,t)&&t<len)continue;
    float g=r==1?.6:.36;w+=g;o0+=c*g;o1+=texelFetch(t1,a,0)*g;o2+=texelFetch(t2,a,0)*g;o3+=texelFetch(t3,a,0)*g;
   }
   o0/=w;o1/=w;o2/=w;o3/=w;o0.a=keep;
  }`);
 // Paso del atlas al volumen. El peso va premultiplicado: las celdas dentro de un muro no aportan,
 // y sólo prestan el promedio de sus vecinas cuando no queda otra.
 const copy=material({...grid,img:{value:null},base:{value:null},layer:{value:0},total:{value:1}},common+`
  uniform sampler2D img,base;uniform int layer;uniform float total;out vec4 o;
  vec4 get(ivec3 p){
   if(any(lessThan(p,ivec3(0)))||any(greaterThanEqual(p,ivec3(dim))))return vec4(0.);
   ivec2 q=ivec2(p.x+(p.y%cols)*int(dim.x),p.z+(p.y/cols)*int(dim.z));
   float ok=texelFetch(base,q,0).a/total<.3?1.:0.;
   return vec4(texelFetch(img,q,0).rgb/total,1.)*ok;
  }
  void main(){
   ivec3 p=ivec3(gl_FragCoord.xy,layer);o=get(p);
   if(o.a>0.)return;
   for(int i=-2*one;i<=2*one;i++)for(int j=-2*one;j<=2*one;j++)for(int k=-2*one;k<=2*one;k++)o+=get(p+ivec3(i,j,k))/float(1+i*i+j*j+k*k);
   if(o.a>0.)o*=.002/o.a;
  }`);
 // Lectura gruesa para adaptar la exposición como el ojo: brillo medio cada 0,6 m.
 const gx=24,gy=12,gz=31,meter=new THREE.WebGLRenderTarget(gx,gy*gz,{type:THREE.FloatType,depthBuffer:false}),levels=new Float32Array(gx*gy*gz*4);
 const measure=material({vol:{value:null}},`precision highp float;precision highp sampler3D;uniform sampler3D vol;out vec4 o;
  void main(){
   ivec2 p=ivec2(gl_FragCoord.xy);vec3 at=vec3(p.x,p.y%${gy},p.y/${gy}),n=vec3(${gx}.,${gy}.,${gz}.);vec4 s=vec4(0.);
   for(int i=0;i<4;i++)for(int j=0;j<4;j++)for(int k=0;k<4;k++){vec4 c=texture(vol,(at+(vec3(i,j,k)+.5)/4.)/n);s+=c;}
   o=vec4(s.rgb/max(s.a,1e-4),s.a);
  }`);
 const draw=(m,target,layer=0)=>{
  const clip=R.clippingPlanes,auto=R.autoClear,old=R.shadowMap.needsUpdate;R.clippingPlanes=[];R.autoClear=false;R.shadowMap.needsUpdate=false;
  quad.material=m;R.setRenderTarget(target,layer);R.render(pass,flat);R.setRenderTarget(null);
  R.clippingPlanes=clip;R.autoClear=auto;R.shadowMap.needsUpdate=old;
 };
 const drawAll=(m,atlas)=>atlas.targets.forEach((t,i)=>{m.uniforms.which.value=i;draw(m,t)});
 // Color medio de cada textura, en espacio lineal.
 const averages=new Map(),canvas=document.createElement('canvas');canvas.width=canvas.height=8;
 const average=t=>{
  if(averages.has(t))return averages.get(t);
  const c=new THREE.Color(1,1,1);
  try{const x=canvas.getContext('2d',{willReadFrequently:true});x.clearRect(0,0,8,8);x.drawImage(t.image,0,0,8,8);const d=x.getImageData(0,0,8,8).data,s=[0,0,0];for(let i=0;i<256;i++)if(i%4<3)s[i%4]+=d[i]/255/64;c.fromArray(s);if(t.encoding===THREE.sRGBEncoding)c.convertSRGBToLinear()}catch{}
  averages.set(t,c);return c;
 };
 const rest=ms=>new Promise(ok=>setTimeout(ok,ms));
 async function build(alive){
  S.updateMatrixWorld();
  const parts=[],matrix=new THREE.Matrix4(),box=new THREE.Box3(),near=new THREE.Box3(low.clone(),low.clone().add(shared.giSize.value)).expandByScalar(3);let total=0;
  const visit=o=>{
   if(!o.visible||skip(o))return;
   for(const c of o.children)visit(c);
   if(!o.isMesh||!o.geometry.attributes.position)return;
   const g=o.geometry,count=g.index?.count??g.attributes.position.count,many=Array.isArray(o.material);
   if(!g.boundingBox)g.computeBoundingBox();
   for(let i=0;i<(o.isInstancedMesh?o.count:1);i++){
    if(o.isInstancedMesh){o.getMatrixAt(i,matrix);matrix.premultiply(o.matrixWorld)}else matrix.copy(o.matrixWorld);
    if(!box.copy(g.boundingBox).applyMatrix4(matrix).intersectsBox(near))continue;
    for(const span of many?g.groups:[{start:0,count}]){
     const m=many?o.material[span.materialIndex]:o.material;
     if(!m||m.visible===false||m.isShaderMaterial||m.colorWrite===false||m.isMeshBasicMaterial&&m.transparent)continue;
     // El vidrio deja pasar todo; la cortina fina y el follaje, una parte.
     let pass=m.alphaTest||g.type==='IcosahedronGeometry'?.4:0;
     if(m.transparent&&m.opacity<.95){if(m.opacity<.55)continue;pass=.5}
     const n=Math.min(span.count,count-span.start);if(n<=0)continue;
     const c=m.color.clone();if(m.map)c.multiply(average(m.map));
     // El rebote real de estos colores es menos saturado que su valor en pantalla.
     c.lerp(new THREE.Color().setScalar(c.r*.2126+c.g*.7152+c.b*.0722),.3);
     if(o.instanceColor)c.multiply(new THREE.Color().fromArray(o.instanceColor.array,i*3));
     parts.push({g,m:matrix.clone(),start:span.start,n,c:[Math.min(c.r,.86),Math.min(c.g,.86),Math.min(c.b,.86),pass]});total+=n;
    }
   }
  };
  visit(S);
  const position=new Float32Array(total*3),color=new Float32Array(total*4),nm=new THREE.Matrix3();
  const v=[0,1,2].map(()=>new THREE.Vector3()),e=new THREE.Vector3(),f=new THREE.Vector3(),q=new THREE.Vector3();let k=0,t=performance.now();
  for(const {g,m,start,n,c} of parts){
   const p=g.attributes.position,s=g.attributes.normal,ix=g.index;nm.getNormalMatrix(m);
   for(let j=start;j+2<start+n;j+=3){
    const id=[0,1,2].map(i=>ix?ix.getX(j+i):j+i);
    id.forEach((x,i)=>v[i].fromBufferAttribute(p,x).applyMatrix4(m));
    e.subVectors(v[1],v[0]);f.subVectors(v[2],v[0]);e.cross(f);
    if(e.lengthSq()<1e-14)continue;
    // La normal manda sobre el orden de los vértices: así se reconoce el interior de un sólido.
    const flip=s&&e.dot(q.fromBufferAttribute(s,id[0]).applyMatrix3(nm))<0;
    for(const i of flip?[0,2,1]:[0,1,2]){v[i].toArray(position,k*3);color.set(c,k*4);k++}
   }
   if(performance.now()-t>14){await rest(4);if(!alive())return;t=performance.now()}
  }
  const geo=new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.BufferAttribute(position.subarray(0,k*3),3));
  await rest(4);if(!alive())return;
  const tree=new MeshBVHLib.MeshBVH(geo,{strategy:MeshBVHLib.CENTER,maxLeafTris:3,maxDepth:50});
  bvhData.updateFrom(tree);paintData.updateFrom(new THREE.BufferAttribute(color.subarray(0,k*4),4));
  api.triangles=k/3;return true;
 }
 function light(){
  const u=trace.uniforms;
  u.sunDir.value.copy(sun.position).sub(sun.target.position).normalize();u.sunLight.value.copy(sun.color).multiplyScalar(sun.intensity);
  u.sky.value.copy(hemi.color).multiplyScalar(hemi.intensity).add(new THREE.Color(amb.color).multiplyScalar(amb.intensity));
  // Terreno lejano, con la luz que recibe del cielo y del sol.
  u.soil.value.copy(u.sky.value).add(new THREE.Color(sun.color).multiplyScalar(sun.intensity*Math.max(0,u.sunDir.value.y))).multiply(new THREE.Color(.25,.24,.2));
  let n=0;for(const l of lamps){if(l.intensity<=0)continue;bulbs[n].set(...l.getWorldPosition(new THREE.Vector3()).toArray(),l.distance);glow[n].set(l.color.r,l.color.g,l.color.b).multiplyScalar(l.intensity);n++}
  u.many.value=n;
 }
 // Espera a que la GPU termine: sin esto se acumula trabajo y se traba todo el escritorio.
 const finished=()=>new Promise(ok=>{
  const f=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0);gl.flush();
  const look=()=>{if(gl.clientWaitSync(f,0,0)===gl.TIMEOUT_EXPIRED)setTimeout(look,1);else{gl.deleteSync(f);ok()}};
  setTimeout(look,1);
 });
 let run=0,timer=0,done='',wanted='',shape='',rows=small?4:16;
 // La luz del aire libre nunca es cero: si falta en buena parte de las celdas, el cálculo falló.
 const valid=v=>{
  measure.uniforms.vol.value=v[0].texture;draw(measure,meter);R.readRenderTargetPixels(meter,0,0,gx,gy*gz,levels);
  const c=trace.uniforms.sky.value,sky=c.r+c.g+c.b;let open=0,lit=0,dim=0,top=0,above=0;
  for(let i=0;i<levels.length;i+=4){
   if(!(levels[i+3]>.5))continue;
   const l=levels[i]+levels[i+1]+levels[i+2];open++;if(l>1e-3)lit++;if(l<sky*.5)dim++;
   if(Math.floor(i/4/gx)%gy===gy-1){top+=l;above++}
  }
  // Sobre el techo la luz debe parecerse a la del cielo, y adentro tiene que haber sombra.
  const roof=top/above/sky;api.control=[open/levels.length*4,lit/open,dim/open,roof].map(v=>+v.toFixed(2));
  return open>levels.length/4*.3&&lit>open*.4&&roof>.4&&roof<4&&dim>open*.05;
 };
 async function bake(key){
  const mine=++run,alive=()=>mine===run&&api.on,first=!api.ready,begin=performance.now();
  const [form]=key.split('|');
  if(first)status('Preparando casa…');
  await rest(30);
  if(form!==shape){if(!alive()||!await build(alive))return;shape=form;api.ms=Math.round(performance.now()-begin)}
  light();
  while(!sum&&!prepare()){sum.dispose();swap.dispose();sum=swap=null;if(++mode>=modes.length){mode=0;throw Error('Sin formato compatible')}}
  const goal=laps.reduce((a,b)=>a+b);let cast=0,seed=0;trace.uniforms.ready.value=0;
  for(const rays of laps){
   sum.area(0,H);
   {const c=R.getClearColor(new THREE.Color()),a=R.getClearAlpha();R.setClearColor(0,0);for(const t of sum.targets){R.setRenderTarget(t);R.clear(true,false,false)}R.setClearColor(c,a);R.setRenderTarget(null)}
   for(let i=0;i<rays/per;i++){
    trace.uniforms.seed.value=seed++;
    for(let y=0;y<H;){
     while(document.hidden&&alive())await rest(400);
     const h=Math.min(rows,H-y);sum.area(y,h);y+=h;
     const t=performance.now();drawAll(trace,sum);await finished();if(!alive())return;
     const ms=performance.now()-t;
     rows=Math.max(2,Math.min(H,Math.round(rows*Math.min(2,Math.max(.4,(first?22:12)/ms)))));
     // Parte del tiempo queda libre para el resto del equipo.
     await rest(Math.min(30,ms*(first?.35:.6)));if(!alive())return;
    }
    cast+=per;if(first)status('Preparando casa '+Math.round(cast/goal*100)+' %');
   }
   blur.uniforms.total.value=rays;
   for(const gap of [1,2,1]){
    blur.uniforms.gap.value=gap;sum.texture.forEach((t,i)=>blur.uniforms['t'+i].value=t);
    for(let y=0;y<H;y+=64){swap.area(y,Math.min(64,H-y));drawAll(blur,swap);await finished();if(!alive())return}
    [sum,swap]=[swap,sum];
   }
   copy.uniforms.base.value=sum.texture[0];copy.uniforms.total.value=rays;
   for(let i=0;i<4;i++){copy.uniforms.img.value=sum.texture[i];for(let z=0;z<nz;z++){copy.uniforms.layer.value=z;draw(copy,work[i],z)}await finished();if(!alive())return}
   // «sum» no lee «work» mientras se copia: recién ahora alimenta la vuelta siguiente.
   work.forEach((t,i)=>trace.uniforms['v'+i].value=t.texture);trace.uniforms.ready.value=1;
   if(rays===laps[0]&&!valid(work)){
    console.warn('Luz inválida en modo '+modes[mode]);sum.dispose();swap.dispose();sum=swap=null;
    if(++mode>=modes.length){mode=0;throw Error('Luz inválida')}
    return bake(key);
   }
  }
  // Nunca reemplazar la luz normal por un resultado que no pasó el control.
  if(!valid(work))throw Error('Luz inválida');
  [vol,work]=[work,vol];vol.forEach((t,i)=>shared['gi'+i].value=t.texture);
  api.ready=true;api.mode=modes[mode];done=key;api.total=Math.round(performance.now()-begin);status('');redraw();
 }
 const api={on:true,ready:false,triangles:0,exposure:()=>null,
  // Se llama en cada cuadro: sólo recalcula si cambió la luz (hora, lámparas, cortinas), nunca por moverse.
  check(show){
   shared.giOn.value=api.on&&api.ready&&show?1:0;
   if(!api.on)return;
   const key=state();if(key===wanted)return;
   wanted=key;run++;clearTimeout(timer);
   if(key!==done)timer=setTimeout(()=>bake(key).catch(e=>{console.error(e);api.on=false;api.ready=false;status('No disponible');redraw()}),api.ready?700:0);
  },
  toggle(){api.on=!api.on;run++;clearTimeout(timer);wanted='';status('');redraw()},
  // Celdas en crudo: cuatro texturas RGBA, con el peso en el alfa de la primera.
  dump(){
   const out=[],flatRT=new THREE.WebGLRenderTarget(W,H,{type:THREE.FloatType,depthBuffer:false});
   const m=material({...grid,v:{value:null}},common+'uniform sampler3D v;out vec4 o;void main(){ivec2 a=ivec2(gl_FragCoord.xy),s=ivec2(dim.x,dim.z);ivec3 id=ivec3(a.x%s.x,(a.y/s.y)*cols+a.x/s.x,a.y%s.y);o=id.y<int(dim.y)?texelFetch(v,id,0):vec4(0.);}');
   for(const t of vol){m.uniforms.v.value=t.texture;draw(m,flatRT);const a=new Float32Array(W*H*4);R.readRenderTargetPixels(flatRT,0,0,W,H,a);out.push(a)}
   return {nx,ny,nz,cols,W,cell,low:low.toArray(),data:out,sky:trace.uniforms.sky.value.toArray()};
  }};
 // Si el equipo corta la GPU, volver a la imagen normal en lugar de dejar una luz perdida.
 R.domElement.addEventListener('webglcontextlost',()=>{run++;clearTimeout(timer);api.on=api.ready=false;shared.giOn.value=0;sum=swap=null;shape=done=wanted='';status('No disponible')});
 return api;
};
