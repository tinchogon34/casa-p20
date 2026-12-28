// Modo realista: la luz de toda la casa ya viene calculada (c6b/luz/, ver hornear.mjs).
// El navegador sólo la descarga y cada material la lee de una textura 3D: no calcula nada
// y recorrer no vuelve a cargar. Hay dos archivos por diseño: de día, y de noche con las lámparas.
window.p20Realista=async function({R,S,cam,sun,hemi,amb,lamps,casa,redraw,status}){
 if(!R.capabilities.isWebGL2||!window.DecompressionStream)throw Error('Navegador sin soporte');
 let size=0,got=0;
 const fetchLight=async name=>{
  const r=await fetch('c6b/luz/'+casa+'-'+name+'.bin');if(!r.ok)throw Error('Falta la luz de '+casa);
  size+=+r.headers.get('content-length')||0;
  const reader=r.body.getReader(),parts=[];
  for(let x;!(x=await reader.read()).done;){parts.push(x.value);got+=x.value.length;if(size)status('Cargando '+Math.min(99,Math.round(got/size*100))+' %')}
  return decode(await new Response(new Blob(parts).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());
 };
 // Archivo: largo y cabecera JSON; después, por planos y con diferencias entre celdas vecinas,
 // estado (0 dentro de un muro, 1 libre, 2 prestada), luz media en logaritmo de 16 bits y direcciones de 8 bits.
 function decode(buffer){
  const length=new DataView(buffer).getUint32(0,true),head=JSON.parse(new TextDecoder().decode(new Uint8Array(buffer,4,length))),raw=new Uint8Array(buffer,4+length);
  const {nx,ny,nz}=head,n=nx*ny*nz;if(raw.length!==n*16)throw Error('Archivo de luz incompleto');
  const plane=k=>{const p=raw.subarray(k*n,(k+1)*n);for(let i=1;i<n;i++)p[i]=p[i]+p[i-1];return p};
  const state=plane(0),hi=[1,2,3].map(plane),lo=[4,5,6].map(plane),dir=[7,8,9,10,11,12,13,14,15].map(plane);
  const half=THREE.DataUtils.toHalfFloat,data=[0,1,2,3].map(()=>new Uint16Array(n*4)),one=half(1),little=half(.002);
  const g=[Math.ceil(nx*head.cell/.6),Math.ceil(ny*head.cell/.6),Math.ceil(nz*head.cell/.6)],levels=new Float32Array(g[0]*g[1]*g[2]*4);
  for(let z=0,i=0;z<nz;z++)for(let y=0;y<ny;y++)for(let x=0;x<nx;x++,i++){
   if(!state[i])continue;
   // El peso va premultiplicado: así la interpolación ignora las celdas que quedan dentro de un muro.
   const w=state[i]===1?1:.002,c=(Math.floor(x*g[0]/nx)+g[0]*(Math.floor(y*g[1]/ny)+g[1]*Math.floor(z*g[2]/nz)))*4;
   data[0][i*4+3]=w===1?one:little;
   for(let k=0;k<3;k++){
    const l=(Math.pow(2,(hi[k][i]*256+lo[k][i])/65535*13)-1)/256;data[0][i*4+k]=half(l*w);
    for(let a=0;a<3;a++)data[a+1][i*4+k]=half(l*w*(dir[a*3+k][i]-128)/127);
    if(w===1)levels[c+k]+=l;
   }
   if(w===1)levels[c+3]++;
  }
  for(let i=0;i<levels.length;i+=4)if(levels[i+3])for(let k=0;k<3;k++)levels[i+k]/=levels[i+3];
  const textures=data.map(d=>{
   const t=new THREE.Data3DTexture(d,nx,ny,nz);t.format=THREE.RGBAFormat;t.type=THREE.HalfFloatType;
   t.minFilter=t.magFilter=THREE.LinearFilter;t.unpackAlignment=1;t.needsUpdate=true;return t;
  });
  return {...head,textures,levels,g};
 }
 const [day,night]=await Promise.all([fetchLight('dia'),fetchLight('noche')]);
 const low=new THREE.Vector3(...day.low),extent=new THREE.Vector3(day.nx,day.ny,day.nz).multiplyScalar(day.cell);
 const shared={giOn:{value:0},giLow:{value:low},giSize:{value:extent},giCell:{value:day.cell},giLamp:{value:0},giSky:{value:new THREE.Color(1,1,1)},giWhite:{value:new THREE.Color(1,1,1)}};
 for(let i=0;i<4;i++)shared['gi'+i]={value:day.textures[i]};
 let now=day;
 // Comprobar en este equipo que la textura se lee bien antes de usarla: una lectura en cero dejaría la casa negra.
 for(const light of [day,night]){
  const spots=[];for(let i=0;i<light.levels.length&&spots.length<8;i+=4*97)if(light.levels[i+3]>40&&light.levels[i+1]>.05)spots.push(i/4);
  const target=new THREE.WebGLRenderTarget(8,1,{depthBuffer:false}),scene=new THREE.Scene(),pixels=new Uint8Array(32),[gx,gy,gz]=light.g;
  const m=new THREE.ShaderMaterial({glslVersion:THREE.GLSL3,depthTest:false,toneMapped:false,uniforms:{v:{value:light.textures[0]},at:{value:Array.from({length:8},(_,k)=>{const i=spots[k%spots.length];return new THREE.Vector3((i%gx+.5)/gx,(Math.floor(i/gx)%gy+.5)/gy,(Math.floor(i/gx/gy)+.5)/gz)})}},
   vertexShader:'void main(){gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'precision highp sampler3D;uniform sampler3D v;uniform vec3 at[8];out vec4 o;void main(){vec4 c=texture(v,at[int(gl_FragCoord.x)]);o=vec4(c.g>.01?1.:0.,c.a>.001?1.:0.,0.,1.);}'});
  const quad=new THREE.Mesh(new THREE.PlaneGeometry(2,2),m),clip=R.clippingPlanes;quad.frustumCulled=false;scene.add(quad);
  R.clippingPlanes=[];R.setRenderTarget(target);R.render(scene,new THREE.Camera());R.readRenderTargetPixels(target,0,0,8,1,pixels);R.setRenderTarget(null);R.clippingPlanes=clip;
  target.dispose();m.dispose();quad.geometry.dispose();
  let good=0;for(let i=0;i<8;i++)if(pixels[i*4]>200&&pixels[i*4+1]>200)good++;
  if(good<6)throw Error('Este equipo no lee la luz ('+good+'/8)');
 }
 const patched=new Map();
 // Reemplaza la luz ambiente uniforme por la calculada en todos los materiales.
 function patch(){
  const begin=THREE.ShaderChunk.lights_fragment_begin.replace('#if ( NUM_POINT_LIGHTS',`
   float giK=0.;vec3 giE=vec3(0.);
   if(giOn>0.){
    vec3 giP=cameraPosition+(vec4(geometry.position,0.)*viewMatrix).xyz,giN=normalize((vec4(geometry.normal,0.)*viewMatrix).xyz),giF=normalize((vec4(geometryNormal,0.)*viewMatrix).xyz);
    vec3 giQ=(giP+giF*giCell*.56-giLow)/giSize,giB=min(giQ,1.-giQ)*giSize;
    giK=giOn*smoothstep(0.,.8,min(giB.x,min(giB.y+.6,giB.z)));
    if(giK>0.){
     vec4 g0=texture(gi0,giQ);
     if(g0.a<1e-5)giK=0.;
     else{
      // De espaldas a una lámpara el rojo se anula antes que el azul: ahí vale el brillo con el tono medio, sin halos.
      vec3 giM=max(g0.rgb,vec3(1e-6)),giD=giM+2.*(texture(gi1,giQ).rgb*giN.x+texture(gi2,giQ).rgb*giN.y+texture(gi3,giQ).rgb*giN.z),giR=giD/giM;
      const vec3 giL=vec3(.2126,.7152,.0722);
      giE=mix(giM*max(.04,dot(giD,giL)/dot(giM,giL)),max(vec3(0.),giD),smoothstep(0.,.5,min(giR.r,min(giR.g,giR.b))))/g0.a;
     }
     // Como en una foto de interiores: levanta los ambientes en penumbra sin quemar lo que se ve afuera.
     giE*=giSky;
     giE*=giWhite*pow(max(1.,.5/max(dot(giE,vec3(.2126,.7152,.0722)),.004)),.35);
    }
   }
   #if ( NUM_POINT_LIGHTS`).replace(/RE_Direct\(directLight,geometry,material,reflectedLight\);/,'{vec3 giD=reflectedLight.directDiffuse;RE_Direct(directLight,geometry,material,reflectedLight);reflectedLight.directDiffuse=mix(reflectedLight.directDiffuse,giD,giK*giLamp);}');
  S.traverse(o=>{for(const m of [].concat(o.material||[])){
   if(!m.isMeshStandardMaterial||patched.has(m))continue;
   const before=m.onBeforeCompile,previous=m.customProgramCacheKey,key=m.customProgramCacheKey();patched.set(m,[before,previous]);
   m.customProgramCacheKey=()=>key+'-casa';
   m.onBeforeCompile=function(s,r){
    before.call(this,s,r);Object.assign(s.uniforms,shared);
    s.fragmentShader='precision highp sampler3D;uniform sampler3D gi0,gi1,gi2,gi3;uniform float giOn,giCell,giLamp;uniform vec3 giLow,giSize,giWhite,giSky;\n'+s.fragmentShader
     .replace('#include <lights_fragment_begin>',begin)
     .replace('#include <lights_fragment_maps>',`#include <lights_fragment_maps>
      #if defined( RE_IndirectDiffuse )
       irradiance=mix(irradiance,giE*PI,giK);iblIrradiance*=1.-giK;
      #endif
      #if defined( RE_IndirectSpecular )
       radiance*=mix(1.,clamp(dot(giE,vec3(.5,.9,.3)),0.,1.),giK);
      #endif`)
     .replace(/(indirect(?:Diffuse|Specular)\*=)indirect;/g,'$1mix(indirect,1.,giK*giLamp);');
   };
   m.dithering=true;m.needsUpdate=true;
  }});
 }
 // Aporte de las lámparas prendidas cuando no están incluidas en la luz calculada.
 const lampLevel=p=>{
  let l=0;if(!shared.giLamp.value)for(const b of lamps){
   if(b.intensity<=0||b.position.y>3.3!==p.y>3.3)continue;
   const a=Math.max(0,1-b.position.distanceTo(p)/b.distance);l+=b.intensity*a*a*.5;
  }return l;
 };
 const at=(x,y,z,extra)=>{
  const [gx,gy,gz]=now.g,v=now.levels,i=(Math.min(gx-1,Math.max(0,x))+gx*(Math.min(gy-1,Math.max(0,y))+gy*Math.min(gz-1,Math.max(0,z))))*4;
  if(!v[i+3])return [0,0,0,0,0];
  const s=shared.giSky.value,r=v[i]*s.r+extra,g=v[i+1]*s.g+extra,b=v[i+2]*s.b+extra;
  return [Math.log(.004+r*.2126+g*.7152+b*.0722),1,r,g,b];
 };
 const api={on:true,ready:true,
  // Se llama en cada cuadro. Sólo elige cuál de las dos luces corresponde y la ajusta al cielo de la hora.
  check(show){
   shared.giOn.value=api.on&&show?1:0;if(!api.on)return;
   const lit=sun.intensity<.3&&lamps.every(l=>l.intensity>0);now=lit?night:day;
   shared.giLamp.value=+lit;for(let i=0;i<4;i++)shared['gi'+i].value=now.textures[i];
   const s=shared.giSky.value;
   if(lit)s.setRGB(1,1,1);
   else{
    const sky=k=>hemi.color[k]*hemi.intensity+amb.color[k]*amb.intensity;
    s.setRGB(...['r','g','b'].map((k,i)=>sky(k)/day.sky[i]));
   }
  },
  toggle(){api.on=!api.on;status('');redraw()},
  // Exposición continua según la luz del lugar, sin saltos al caminar.
  exposure(base){
   shared.giWhite.value.setRGB(1,1,1);if(!shared.giOn.value)return null;
   const p=cam.position.clone().sub(low).divide(extent),edge=Math.min(p.x,1-p.x,p.y+.1,1-p.y,p.z,1-p.z);
   if(edge<=0)return null;
   const c=[p.x*now.g[0]-.5,p.y*now.g[1]-.5,p.z*now.g[2]-.5],b=c.map(Math.floor),tone=[0,0,0],extra=lampLevel(cam.position);let sum=0,w=0;
   for(let i=-2;i<=3;i++)for(let j=-1;j<=2;j++)for(let k=-2;k<=3;k++){
    const d=[b[0]+i-c[0],(b[1]+j-c[1])*1.4,b[2]+k-c[2]],r=1-(d[0]*d[0]+d[1]*d[1]+d[2]*d[2])/6.3;if(r<=0)continue;
    const [l,ok,...rgb]=at(b[0]+i,b[1]+j,b[2]+k,extra);sum+=(l+Math.max(0,Math.log(.5)-l)*.35)*ok*r*r;w+=ok*r*r;rgb.forEach((x,i)=>tone[i]+=x*r*r/Math.exp(l));
   }
   if(!w)return null;
   // Balance de blancos parcial: conserva la calidez de las lámparas sin teñir todo.
   const mid=tone[0]*.2126+tone[1]*.7152+tone[2]*.0722,k=Math.min(1,edge/.06)*.6;
   shared.giWhite.value.fromArray(tone.map(x=>Math.pow(mid/Math.max(x,mid*.1),k)));
   const gain=Math.min(14,Math.max(.6,Math.pow((sun.intensity>0?.95:.5)/Math.exp(sum/w),.9)));
   return base*(1+(gain-1)*Math.min(1,edge/.06));
  }};
 patch();
 // Si algún material no compila en este equipo, devolver todos a su versión normal.
 let frames=0;const watch=()=>{
  if(R.info.programs.some(p=>p.diagnostics&&!p.diagnostics.runnable)){
   for(const [m,[before,previous]] of patched){m.onBeforeCompile=before;m.customProgramCacheKey=previous;m.needsUpdate=true}
   api.on=api.ready=false;api.check=()=>{};api.exposure=()=>null;api.toggle=()=>{};status('No disponible');redraw();return;
  }
  if(++frames<120)requestAnimationFrame(watch);
 };
 requestAnimationFrame(watch);
 return api;
};
