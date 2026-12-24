// Modo realista: trazado de caminos en la GPU mientras la cámara está quieta.
// Se descarga sólo al activarlo. Trabaja por mosaicos y deja pausas para no acaparar el equipo.
// Usa three-gpu-pathtracer y three-mesh-bvh (MIT, lib/realista/LICENSE).
window.p20Realista=async function({R,S,cam,sun,hemi,background,redraw,status}){
 THREE.FullScreenQuad??=class{
  constructor(m){this.mesh=new THREE.Mesh(new THREE.PlaneGeometry(2,2),m);this.mesh.frustumCulled=false;this.camera=new THREE.OrthographicCamera(-1,1,1,-1,0,1)}
  get material(){return this.mesh.material}
  set material(m){this.mesh.material=m}
  render(r){r.render(this.mesh,this.camera)}
  dispose(){this.mesh.geometry.dispose()}
 };
 const load=src=>new Promise((ok,no)=>{const s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=()=>no(Error(src));document.head.append(s)});
 if(!window.MeshBVHLib)await load('lib/realista/bvh.js');
 if(!window.ThreePathTracer)await load('lib/realista/pathtracer.js');
 const PT=ThreePathTracer,material=new PT.PhysicalPathTracingMaterial(),tracer=new PT.PathTracingRenderer(R);
 tracer.material=material;tracer.camera=cam;tracer.tiles.set(4,4);
 // La secuencia Sobol de la librería no varía entre muestras con Three r147 (medido: el promedio no converge).
 // Se usa su generador pcg4d, que sí converge.
 material.fragmentShader=material.fragmentShader.replace(/\bsobol([234]?)\( (\d+) \)/g,'rand$1()').replace(/(precision highp isampler2D;)/,'$1\nfloat rand();vec2 rand2();vec3 rand3();vec4 rand4();\n');
 // La librería devuelve el impacto por parámetros «out»: una hoja posterior sin impacto los deja indefinidos
 // y algunos controladores los ponen en cero (caras negras). Con «inout» se conserva el impacto hallado.
 material.fragmentShader=material.fragmentShader.replace(/bool intersectTriangles\([\s\S]*?\) \{/,m=>m.replace(/\bout /g,'inout '));
 // Dos rebotes reales; el resto de la luz indirecta se aproxima con un ambiente constante. Menos ruido y más rápido.
 {const f=material.fragmentShader,q='gl_FragColor.rgb += directLightContribution( - ray.direction, surf, state, hitPoint );';
 if(!f.includes(q))throw Error('Versión de pathtracer inesperada');
 material.uniforms.ambient={value:new THREE.Color()};material.uniforms.limit={value:30};
 material.fragmentShader=f.replace(q,q+'if(i>=2){gl_FragColor.rgb+=surf.color*state.throughputColor*ambient;break;}').replace(/(precision highp isampler2D;)/,'$1\nuniform vec3 ambient;uniform float limit;\n');}
 // Una muestra inválida quedaría para siempre en el promedio: se descarta.
 const main=material.fragmentShader.lastIndexOf('gl_FragColor.a *= opacity;');
 if(main<0)throw Error('Versión de pathtracer inesperada');
 material.fragmentShader=material.fragmentShader.slice(0,main)+'if(any(isnan(gl_FragColor))||any(isinf(gl_FragColor)))gl_FragColor=vec4(0.,0.,0.,1.);gl_FragColor.rgb=min(gl_FragColor.rgb,vec3(CLAMP));'.replace('vec3(CLAMP)','vec3(limit)')+material.fragmentShader.slice(main);
 material.bounces=5;material.filterGlossyFactor=.5;material.backgroundBlur=0;
 R.getContext().getExtension('EXT_float_blend');
 const env=new PT.GradientEquirectTexture(64),size=new THREE.Vector2();
 const vertex='varying vec2 q;void main(){q=uv;gl_Position=vec4(position.xy,0.,1.);}';
 const show=new THREE.FullScreenQuad(new THREE.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:{img:{value:null}},vertexShader:vertex,
  fragmentShader:`uniform sampler2D img;varying vec2 q;
   void main(){gl_FragColor=vec4((exp(texture2D(img,q).rgb)-1.)/4.,1.);
   #include <tonemapping_fragment>
   #include <encodings_fragment>
   }`}));
 // Filtro à-trous en escala logarítmica: respeta bordes y pierde fuerza a medida que hay más muestras.
 const filter=new THREE.FullScreenQuad(new THREE.ShaderMaterial({depthTest:false,depthWrite:false,toneMapped:false,
  uniforms:{img:{value:null},gain:{value:1},px:{value:new THREE.Vector2()},s:{value:1},first:{value:true}},vertexShader:vertex,
  fragmentShader:`uniform sampler2D img;uniform float gain,s;uniform vec2 px;uniform bool first;varying vec2 q;
   vec3 at(vec2 o){vec3 c=texture2D(img,q+o*px).rgb;return first?log(1.+max(c,0.)*gain*4.):c;}
   void main(){
    vec3 mid=at(vec2(0.));
    if(first){vec3 lo=vec3(1e6),hi=vec3(0.);for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++)if(i!=0||j!=0){vec3 c=at(vec2(i,j));lo=min(lo,c);hi=max(hi,c);}mid=clamp(mid,lo,hi);}
    vec3 sum=mid*.14;float w=.14;
    for(int i=-2;i<=2;i++)for(int j=-2;j<=2;j++){
     if(i==0&&j==0)continue;
     vec3 c=at(vec2(i,j)),d=c-mid;float k=exp(-float(i*i+j*j)/3.)*.14*exp(-dot(d,d)/(2.*s*s+1e-6));sum+=c*k;w+=k;
    }
    gl_FragColor=vec4(sum/w,1.);
   }`}));
 const pair=[0,1].map(()=>new THREE.WebGLRenderTarget(4,4,{type:THREE.HalfFloatType,depthBuffer:false}));
 const meter=new THREE.WebGLRenderTarget(32,32,{type:THREE.FloatType}),pixels=new Float32Array(32*32*4);
 const metering=new THREE.FullScreenQuad(new THREE.ShaderMaterial({toneMapped:false,uniforms:{img:{value:null}},vertexShader:'varying vec2 q;void main(){q=uv;gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader:'uniform sampler2D img;varying vec2 q;void main(){vec3 s=vec3(0.);for(int i=0;i<8;i++)for(int j=0;j<8;j++)s+=min(texture2D(img,q+(vec2(i,j)-3.5)/256.).rgb,vec3(20.));gl_FragColor=vec4(s/64.,1.);}'}));
 let key='',timer=0,frame=0;
 const signature=()=>{let h=0,n=0;S.traverseVisible(o=>{if(!o.isMesh)return;n++;const e=o.matrixWorld.elements;for(let i=0;i<15;i++)h=(h*31+Math.round(e[i]*1000))|0});return n+':'+h};
 function build(){
  S.updateMatrixWorld();
  const parts=[],materials=[],ids=new Map();let total=0;
  const matrix=new THREE.Matrix4();
  S.traverseVisible(o=>{
   if(!o.isMesh)return;
   const g=o.geometry,count=g.index?.count??g.attributes.position.count,many=Array.isArray(o.material);
   for(let i=0;i<(o.isInstancedMesh?o.count:1);i++){
    if(o.isInstancedMesh){o.getMatrixAt(i,matrix);matrix.premultiply(o.matrixWorld)}else matrix.copy(o.matrixWorld);
    for(const span of many?g.groups:[{start:0,count}]){
     const m=many?o.material[span.materialIndex]:o.material;
     if(!m||m.visible===false||m.isShaderMaterial||m.colorWrite===false||m.isMeshBasicMaterial&&m.transparent)continue;
     const n=Math.min(span.count,count-span.start);if(n<=0)continue;
     if(!ids.has(m)){ids.set(m,materials.length);materials.push(m)}
     parts.push({tint:o.instanceColor?new THREE.Color().fromArray(o.instanceColor.array,i*3):null,paint:m.vertexColors&&g.attributes.color,flat:m.flatShading||!g.attributes.normal,g,matrix:matrix.clone(),start:span.start,n,id:ids.get(m)});total+=n;
    }
   }
  });
  const position=new Float32Array(total*3),normal=new Float32Array(total*3),uv=new Float32Array(total*2),color=new Float32Array(total*4).fill(1),which=new Uint16Array(total);
  const tangent=new Float32Array(total*4),v=new THREE.Vector3(),nm=new THREE.Matrix3();let k=0;
  for(const {tint,paint,flat,g,matrix:m,start,n,id} of parts){
   const first=k;
   const {position:p,normal:q,uv:t}=g.attributes,ix=g.index;nm.getNormalMatrix(m);
   for(let j=start;j<start+n;j++,k++){
    const i=ix?ix.getX(j):j;
    v.fromBufferAttribute(p,i).applyMatrix4(m).toArray(position,k*3);
    if(q)v.fromBufferAttribute(q,i).applyMatrix3(nm).normalize().toArray(normal,k*3);
    if(t){uv[k*2]=t.getX(i);uv[k*2+1]=t.getY(i)}
    if(paint){color[k*4]=paint.getX(i);color[k*4+1]=paint.getY(i);color[k*4+2]=paint.getZ(i)}
    if(tint){color[k*4]*=tint.r;color[k*4+1]*=tint.g;color[k*4+2]*=tint.b}
    which[k]=id;
   }
   // Quitar los triángulos sin área.
   {let to=first;for(let i=first;i<k;i+=3){
    const P=j=>new THREE.Vector3().fromArray(position,(i+j)*3),o=P(0);
    if(v.crossVectors(P(1).sub(o),P(2).sub(o)).lengthSq()<1e-16)continue;
    if(to!==i)for(const [x,w] of [[position,3],[normal,3],[uv,2],[color,4],[which,1]])x.copyWithin(to*w,i*w,(i+3)*w);
    to+=3;
   }k=to}
   // El trazador deduce el lado por el orden de los vértices: alinearlo con la normal.
   if(!flat)for(let i=first;i<k;i+=3){
    const P=(j,x=position)=>new THREE.Vector3().fromArray(x,(i+j)*3),o=P(0);
    v.crossVectors(P(1).sub(o),P(2).sub(o));
    if(v.dot(P(0,normal).add(P(1,normal)).add(P(2,normal)))<0)for(const [x,w] of [[position,3],[normal,3],[uv,2],[color,4]])
     for(let q=0;q<w;q++){const h=x[(i+1)*w+q];x[(i+1)*w+q]=x[(i+2)*w+q];x[(i+2)*w+q]=h}
   }
   if(flat)for(let i=first;i<k;i+=3){
    const P=j=>new THREE.Vector3().fromArray(position,(i+j)*3),o=P(0);
    v.crossVectors(P(1).sub(o),P(2).sub(o)).normalize();
    for(let j=0;j<3;j++)v.toArray(normal,(i+j)*3);
   }
  }
  total=k;
  // Tangente por triángulo para los mapas de relieve.
  const a=new THREE.Vector3(),b=new THREE.Vector3();
  for(let i=0;i<total;i+=3){
   for(const [w,j] of [[a,1],[b,2]])w.set(position[(i+j)*3]-position[i*3],position[(i+j)*3+1]-position[i*3+1],position[(i+j)*3+2]-position[i*3+2]);
   const u1=uv[(i+1)*2]-uv[i*2],v1=uv[(i+1)*2+1]-uv[i*2+1],u2=uv[(i+2)*2]-uv[i*2],v2=uv[(i+2)*2+1]-uv[i*2+1],det=u1*v2-u2*v1;
   if(Math.abs(det)<1e-10)a.set(0,0,0);
   else a.multiplyScalar(v2).addScaledVector(b,-v1).multiplyScalar(Math.sign(det)).normalize();
   for(let j=0;j<3;j++){
    // Siempre perpendicular a la normal: una tangente paralela deja la cara negra.
    v.fromArray(normal,(i+j)*3);b.copy(a).addScaledVector(v,-a.dot(v));
    if(b.lengthSq()<1e-4)b.set(Math.abs(v.x)<.8?1:0,Math.abs(v.x)<.8?0:1,0).addScaledVector(v,-(Math.abs(v.x)<.8?v.x:v.y));
    b.normalize().toArray(tangent,(i+j)*4);tangent[(i+j)*4+3]=Math.sign(det)||1;
   }
  }
  const geo=new THREE.BufferGeometry(),set=(n,x,s)=>geo.setAttribute(n,new THREE.BufferAttribute(x.subarray(0,total*s),s));
  set('position',position,3);set('normal',normal,3);set('uv',uv,2);set('color',color,4);set('tangent',tangent,4);set('materialIndex',which,1);
  const bvh=new MeshBVHLib.MeshBVH(geo,{strategy:MeshBVHLib.SAH,maxLeafTris:1,maxDepth:60});
  const plain=materials.map(m=>{
   const o=new THREE.MeshPhysicalMaterial({vertexColors:true,color:m.color,side:THREE.DoubleSide,roughness:m.roughness??.9,metalness:m.metalness??0,map:m.map||null,normalMap:m.normalMap||null});
   if(m.normalScale)o.normalScale.copy(m.normalScale);
   if(m.emissive){o.emissive.copy(m.emissive);o.emissiveIntensity=(m.emissiveIntensity??1)*2}
   if(m.emissiveMap)o.emissiveMap=m.emissiveMap;
   if(m.isMeshBasicMaterial&&m.map){o.emissive.copy(m.color);o.emissiveMap=m.map;o.emissiveIntensity=.8}
   if(m.transparent&&m.opacity<1){o.transparent=true;o.opacity=Math.min(m.opacity,.16);o.roughness=.02;o.metalness=0;o.map=null}
   if(m.alphaTest){o.alphaTest=m.alphaTest;o.alphaMap=m.alphaMap}
   return o;
  });
  const textures=[...new Set(plain.flatMap(m=>[m.map,m.normalMap,m.alphaMap,m.emissiveMap]).filter(Boolean))];
  material.bvh.updateFrom(bvh);
  material.attributesArray.updateFrom(geo.attributes.normal,geo.attributes.tangent,geo.attributes.uv,geo.attributes.color);
  material.materialIndexAttribute.updateFrom(geo.attributes.materialIndex);
  material.textures.setTextures(R,1024,1024,textures);
  material.materials.updateFrom(plain,textures);
  api.triangles=total/3;
 }
 function light(){
  const lights=[];
  if(sun.intensity>.01){
   const d=new THREE.DirectionalLight(sun.color,sun.intensity*Math.PI);
   d.position.copy(sun.position);d.target.position.copy(sun.target.position);d.updateMatrixWorld();d.target.updateMatrixWorld();lights.push(d);
  }
  S.traverseVisible(o=>{
   if(!o.isPointLight||o.intensity<=0)return;
   const p=new THREE.PointLight(o.color,o.intensity*Math.PI,o.distance,2);o.getWorldPosition(p.position);p.updateMatrixWorld();lights.push(p);
  });
  // El trazador elige una luz al azar por rebote: se conservan las cuatro lámparas que más pesan desde la cámara.
  const weight=l=>l.isPointLight?l.intensity/(1+l.position.distanceToSquared(cam.position)*(Math.abs(l.position.y-cam.position.y)>2?4:1)):1e9;
  lights.sort((a,b)=>weight(b)-weight(a));lights.length=Math.min(lights.length,4);
  material.lights.updateFrom(lights);
  env.topColor.copy(hemi.color).lerp(new THREE.Color('#5f9be0'),.55);env.bottomColor.copy(hemi.color).lerp(new THREE.Color('#ffffff'),.4);env.exponent=1.4;env.update();
  material.envMapInfo.updateFrom(env);material.environmentIntensity=Math.max(.004,hemi.intensity*2.6);
  material.uniforms.ambient.value.set('#fffaf4').multiplyScalar(material.environmentIntensity*.16+(lights.some(l=>l.isPointLight)?.05:0));
  const bad=['FEATURE_FOG'].find(f=>f in material.defines);if(bad)material.setDefine(bad,0);
 }
 const paint=()=>{
  const clip=R.clippingPlanes,{width:w,height:h}=tracer.target,u=filter.material.uniforms;R.clippingPlanes=[];
  let src=tracer.target.texture;const strength=Math.min(.6,1.5/Math.sqrt(api.n+1));
  for(const [i,gap] of [1,2,4,1].entries()){
   const out=pair[i&1];if(out.width!==w||out.height!==h)out.setSize(w,h);
   u.img.value=src;u.first.value=!i;u.px.value.set(gap/w,gap/h);u.s.value=strength/(1+i*.6);
   filter.material.uniformsNeedUpdate=true;R.setRenderTarget(out);filter.render(R);src=out.texture;
  }
  show.material.uniforms.img.value=src;R.setRenderTarget(null);show.render(R);R.clippingPlanes=clip;
 };
 function expose(){
  metering.material.uniforms.img.value=tracer.target.texture;R.setRenderTarget(meter);metering.render(R);R.setRenderTarget(null);
  R.readRenderTargetPixels(meter,0,0,32,32,pixels);
  let sum=0,n=0;for(let i=0;i<pixels.length;i+=4){const l=.2126*pixels[i]+.7152*pixels[i+1]+.0722*pixels[i+2];if(l>=0){sum+=Math.log(l+.002);n++}}
  const night=hemi.intensity<.2;
  filter.material.uniforms.gain.value=Math.min(night?6:14,Math.max(.25,(night?.14:.22)/Math.exp(sum/n)))/R.toneMappingExposure;
 }
 const api={on:true,n:0,total:400,triangles:0,
  stop(){run++;clearTimeout(timer);cancelAnimationFrame(frame);frame=0;api.n=0;status('')},
  start(){
   api.stop();
   timer=setTimeout(()=>{
    const now=signature();
    status('Preparando…');
    // Ceder un cuadro para que el aviso se vea antes del armado.
    frame=requestAnimationFrame(()=>{timer=setTimeout(()=>{
     try{
      if(now!==key){const t=performance.now();build();key=now;api.ms=performance.now()-t}
      light();
      R.getDrawingBufferSize(size);const q=Math.min(1,1200/Math.max(size.x,size.y));
      tracer.setSize(Math.round(size.x*q),Math.round(size.y*q));cam.updateMatrixWorld();material.uniforms.limit.value=30;tracer.reset();
      step();
     }catch(e){console.error(e);status('');api.on=false;redraw()}
    },0)});
   },450);
  }};
 const gl=R.getContext();let run=0,grid=4;
 // Espera a que la GPU termine: sin esto se acumula trabajo y se traba todo el escritorio.
 const finished=()=>new Promise(ok=>{
  const f=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0);gl.flush();
  const look=()=>{const r=gl.clientWaitSync(f,0,0);if(r===gl.TIMEOUT_EXPIRED)setTimeout(look,2);else{gl.deleteSync(f);ok()}};
  setTimeout(look,1);
 });
 const rest=ms=>new Promise(ok=>setTimeout(ok,ms));
 async function step(){
  const mine=++run;let left=grid*grid,cost=0,shown=0;
  tracer.tiles.set(grid,grid);
  while(mine===run&&api.n<api.total){
   if(document.hidden){await rest(500);continue}
   const clip=R.clippingPlanes,t=performance.now();R.clippingPlanes=[];
   material.uniformsNeedUpdate=true;tracer.update();
   R.clippingPlanes=clip;
   await finished();if(mine!==run)return;
   const ms=performance.now()-t;cost+=ms;api.tile=Math.round(ms);
   // Un tercio del tiempo queda libre para el resto del equipo.
   await rest(Math.min(60,ms*.5));if(mine!==run)return;
   if(--left)continue;
   api.n++;
   const mean=cost/(grid*grid);cost=0;
   if(mean>26&&grid<12)grid++;else if(mean<9&&grid>1)grid--;
   tracer.tiles.set(grid,grid);tracer._task=null;tracer._currentTile=0;left=grid*grid;
   if([1,3,8,20,60].includes(api.n))expose();
   // Con la exposición ya medida se recortan los destellos aislados y se empieza el promedio de cero.
   if(api.n===1){material.uniforms.limit.value=5/(filter.material.uniforms.gain.value*R.toneMappingExposure);tracer.reset()}
   if(api.n<12||performance.now()-shown>250||api.n===api.total){paint();shown=performance.now()}
   status(api.n<api.total?'Realista '+Math.round(api.n/api.total*100)+' %':'Realista');
  }
 }
return api;
};
