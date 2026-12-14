// LED por circuito. El horario automático se puede reemplazar por ambiente.
const circuits=[
 ['Hall',4.15,6.4,3.14,3.8],['Living',5.1,9.37,4.14,4.8],['Cocina',7.63,5.65,3.14,3.4],
 ['Comedor',9.41,9.28,3.14,4.2],['Toilette',2,4.69,3.14,2.3],['Lavandería',4.28,12.65,3.14,2.7],
 ['Vestidor',4.12,15.37,3.14,2.8],['Baño suite',2.04,15.44,3.14,2.7],['Suite',3.5,18.42,3.14,3.9],
 ['Escalera',2.45,8.66,5.99,4],['Baño PA',2,5.35,5.99,2.6],['Dormitorio 2',4.31,5.1,5.99,3.3],
 ['Dormitorio 3',7.41,5.28,5.99,3.35],['Dormitorio 4',7.74,9.04,5.99,3.5],
 ['Galería',8.2,12.53,3.12,4.6],['Cochera',11.04,4.82,2.79,4.9],['Acceso',3.84,3.86,2.98,3.4],
 ['Pileta',10.5,23,.21,3.35]
].map(([name,x,n,h,range],i)=>{
 const lamp=new THREE.PointLight(i===17?'#60e7ff':'#ffd298',0,range,2);
 lamp.position.set(x,i===17?h:h-.53,-n);S.add(lamp);
 const face=new THREE.MeshBasicMaterial({color:'#faf1e2'});
 if(i!==1&&i!==17){
  const disk=new THREE.Mesh(new THREE.CylinderGeometry(.104,.104,.026,24),face);
  disk.position.set(x,h-.018,-n);disk.userData.circuit=i;S.add(disk);
 }
 return {lamp,face,name,override:null};
});
// La luz de planta baja no atraviesa la losa. Excepciones de doble altura.
const chunk=THREE.ShaderChunk.lights_fragment_begin;
// Evitar que el compilador repita el BRDF completo 18 veces en cada material.
// No hay mapas de sombra de las luces puntuales. Se conserva la sombra del sol.
const begin=chunk.indexOf('#if ( NUM_POINT_LIGHTS');
const end=chunk.indexOf('#if ( NUM_SPOT_LIGHTS');
THREE.ShaderChunk.lights_fragment_begin=chunk.slice(0,begin)+`
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
 float floorY = cameraPosition.y + (vec4(geometry.position,0.0)*viewMatrix).y;
 for(int j=0;j<NUM_POINT_LIGHTS;j++){
  PointLight bulb=pointLights[j];
  vec3 delta=bulb.position-geometry.position;
  if(dot(delta,delta)>bulb.distance*bulb.distance || bulb.color.r==0.0)continue;
  float sourceY=cameraPosition.y+(vec4(bulb.position,0.0)*viewMatrix).y;
  if ((sourceY<3.15 && floorY>3.32)||(sourceY>5.0 && floorY<3.12 && j!=9))continue;
  getPointLightInfo(bulb,geometry,directLight);
  RE_Direct(directLight,geometry,material,reflectedLight);
 }
#endif
`+chunk.slice(end);
const beyond=new THREE.Mesh(new THREE.CircleGeometry(220,80),std('#869168'));
beyond.rotation.x=-Math.PI/2;beyond.position.y=-.32;beyond.visible=false;S.add(beyond);
let tvOn=false;
function power(nt,sky){
 beyond.visible=walking;S.background=walking?sky:null;
 scenery.visible=walking;horizon.material.uniforms.skyColor.value.copy(sky);
 circuits.forEach(({lamp,face,override},i)=>{
  const on=override??!!nt;
  lamp.intensity=on?(i===1?9:i===17?1.6:4.4):0;
  face.color.set(on?'#ffe2ad':'#aaa69f').multiplyScalar(on?4:1);
 });
 M.led.emissiveIntensity=circuits[15].lamp.intensity?.95:0;
 M.glass.emissiveIntensity=0;
 tvMaterial.emissive.set(tvOn?'#ffffff':'#000000');
 tvMaterial.emissiveIntensity=tvOn?1.25:0;
}
// Teclas sobre caras libres de muros. La luz de ubicación identifica el circuito.
for(const [i,x,n,y,rot] of [
 [0,6.33,5.88,1.27,1],[1,3.57,10.36,1.27,1],[2,6.47,7.15,1.27,1],
 [4,2.96,5.28,1.27,0],[5,4.88,12.46,1.27,1],[6,4.88,14.77,1.27,1],
 [8,4.89,17.28,1.27,1],
 [11,5.56,6.58,4.45,0],[12,7.15,6.58,4.45,0],[13,7.21,7.91,4.45,1],
 [14,5.12,11.54,1.27,1],[16,4.69,4.86,1.27,1]
]){
 const plate=new THREE.Mesh(new THREE.BoxGeometry(.098,.135,.026),M.aber);
 plate.position.set(x,y,-n);plate.rotation.y=rot*Math.PI/2;
 const rocker=new THREE.Mesh(new THREE.BoxGeometry(.068,.086,.032),circuits[i].face);
 rocker.position.z=i===0||i===5||i===6||i===8||i===16?-.012:.012;
 plate.userData.circuit=rocker.userData.circuit=i;
 plate.add(rocker);S.add(plate);
}
// Fondo de cordillera ambiental. No proyecta sombras ni altera las sondas solares.
const scenery=new THREE.Group();S.add(scenery);
function ridge(distance,tint,phase){
 const vertices=[],indices=[];
 for(let i=0;i<=192;i++){
  const a=i*Math.PI/96,x=Math.sin(a),z=Math.cos(a);
  const west=Math.max(0,-x*.96+z*.22);
  const noise=Math.sin(12*a+phase)*.022+Math.cos(27*a)*.013+Math.sin(73*a+phase)*.008;
  const h=distance*(.036+noise*.4+west*(.085+noise));
  vertices.push(x*distance,-1,z*distance,x*distance,h,z*distance);
  const j=2*i;if(i>0)indices.push(j-2,j-1,j,j-1,j+1,j);
 }
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));
 g.setIndex(indices);g.computeVertexNormals();
 const m=new THREE.Mesh(g,std(tint,{side:THREE.DoubleSide,flatShading:true}));scenery.add(m);
}
ridge(162,'#909ba8',.2);ridge(115,'#697680',2.4);
const horizon=new THREE.Mesh(new THREE.SphereGeometry(216,32,20),new THREE.ShaderMaterial({
 side:THREE.BackSide,depthWrite:false,uniforms:{skyColor:{value:new THREE.Color()}},
 vertexShader:'varying float level; void main(){level=position.y/216.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`varying float level;uniform vec3 skyColor;
 void main(){
  vec3 haze=mix(skyColor,vec3(1.,.94,.83),.42*min(1.,length(skyColor)*2.));
  gl_FragColor=vec4(mix(haze,skyColor*vec3(.46,.68,.96),smoothstep(.0,.58,level)),1.);
  #include <tonemapping_fragment>
  #include <encodings_fragment>
 }`}));
scenery.add(horizon);scenery.visible=false;
