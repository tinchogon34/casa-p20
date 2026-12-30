(()=>{
// La planta alternativa se genera antes de crear las colisiones y el estudio solar.
const alt=window.livingPlan;
const aligned=window.alignedPlan;
// Planta baja con arco: ingreso corrido 40 cm, escalera en L, toilette y lavadero ampliados.
const arco=!!window.arcoPlan;
// Acceso retranqueado: reutiliza la planta con arco, sin tabique del hall y con el lavadero girado.
const acc=!!window.accesoPlan;
const compact=alt||aligned;
// Opciones de Acceso y de sus dos plantas altas: hojas plegables a la galería y casa corrida 90 cm hacia el fondo.
// lotDY desplaza lo propio del terreno: la casa conserva sus coordenadas.
const plegables=acc&&!!window.plegables, lotDY=acc&&window.cocheraLarga?.9:0;
// Con la escalera en L el living queda al oeste y el comedor al este. En el resto es al revés.
// socialWest y socialEast son los índices de cortinas y luz ambiente de cada paño norte.
const socialWest=arco?4:5, socialEast=arco?5:4, socialMid=arco?8.8:7.1;
// Plantas altas de planos/hall-arco/dos-opciones sobre la planta baja de Acceso:
// 'altura' deja un vacío sobre el living, 'nivel' lo cubre con una losa baja.
const up=window.paPlan, conAltura=up==='altura';
// Opción 3 de planta alta: baño en L sobre el lavadero, estudio al frente y sin balcón. Con y sin altura.
const tres=!!up&&!!window.opcionTres;
// Alternativa A: doble altura de 5,58 m², dos dormitorios al frente y estudio lateral, sin balcón.
const amplia=tres&&conAltura&&!!window.dobleAmplia;
// Revisión de PB exclusiva de A y B. Conservar las opciones históricas.
const revisionPB=amplia||(tres&&!conAltura);
// Frente del estudio en la opción 3: balcón con visera grafito, balcón abierto o ventana sin balcón.
const visera=tres&&window.frenteEstudio==='visera',balcon=visera||tres&&window.frenteEstudio==='abierto';
// Límites de planta alta para luz y cortinas: cara de dormitorios, tabique entre ellos, fondo, y baño, paso y puerta del estudio.
const zonesPA=tres?[4.96,7.16,amplia?9.32:10.28,6.94,3.78,6.09]:[5.10,6.36,9.48,6.26,3.98,5.43];
const frontPA=tres?4:up?3.20:aligned?3.62:3.5, distribution=up?99:aligned?7.12:7;
// Vanos de planta alta: desde, hasta, antepecho y dintel absolutos.
const officeDoor=amplia?[7.63,8.95,4.35,5.75]:balcon?[1.94,4.14,3.35,5.80]:tres?[1.94,4.14,4.35,5.75]:up?[3.24,4.74,3.35,5.65]:aligned?[6.645,8.445,4.25,5.65]:alt?[4.05,5.85,4.25,5.65]:[6.575,8.375,3.37,5.47];
const dormitorioPA=(a,b)=>[a,b,revisionPB?4.55:4.35,5.75];
const southPA=amplia?[dormitorioPA(5.56,7.36),dormitorioPA(2.13,3.93)]:tres?[dormitorioPA(5.56,7.36)]:up?[[5.76,7.56,4.35,5.75]]:aligned?[[3.33,5.33,4.35,5.75],[6.42,8.42,4.35,5.75]]:[[3.09,5.09,4.35,5.75],[6.45,8.45,4.35,5.75]];
const dorm3=amplia?{face:'S',c:4,dims:southPA[1]}:tres?conAltura?{face:'E',c:8.06,dims:[8.12,9.92,4.35,5.75]}:{face:'N',c:10.32,dims:dormitorioPA(5.56,7.36)}:conAltura?{face:'E',c:8.26,dims:[7.33,9.13,4.35,5.75]}:up?{face:'N',c:9.52,dims:[5.76,7.56,4.35,5.75]}:{face:'S',c:frontPA,dims:southPA[1]};
const frontPB=window.flushPlan?frontPA:4, shift=frontPB-4;
// Reservar un paño hasta x=6,30 bajo el eje de biblioteca x=6,13.
// Acceso: los ventanales del sector social avanzan 30 cm hacia la galería y el del living crece a 3,32 m.
const socialN=acc?11.3:11;
const diningStart=aligned&&!acc?6.30:5.48, diningMid=(diningStart+8.8)/2;
const diningX=window.arcoPlan?10.08:aligned?5.50:5.77,diningN=acc?9.45:window.arcoPlan?9.32:aligned?9.38:9.24;

const gardenEdge=compact?14:14.45;
const voidEdge=alt?9.65:9;
const hallL=window.hallL!==false;
THREE.ColorManagement.legacyMode = false;
const D = Math.PI / 180;
// opciones (si no vienen en la URL, lo último elegido): ?com=comp|full &coc=este|tandem|bahia &lav=ext|placard|frente &sui=actual|amplia|grande
// &pat=desc|medio|perg &bal=base|escritorio &esc=no|si &esc2=u|abierta|balcon
const pickOpc=(k,ok,def)=>def;
const COM = pickOpc('com', ['comp', 'full'], 'full'), COCr = pickOpc('coc', ['este', 'tandem', 'bahia'], 'bahia');
const LAV = pickOpc('lav', ['ext', 'placard', 'frente'], 'placard'), PAT = pickOpc('pat', ['desc', 'medio', 'perg'], 'desc');
const SY=compact?18.21:18.56; // C6b: fondo por eje
const BALr = pickOpc('bal', ['base', 'escritorio'], 'base'), ESCr = pickOpc('esc', ['no', 'si'], 'no');
// escalera interior: u = U cerrada (la de siempre); abierta = U con zanca central y escalones volados de 1 m, despensa abajo;
// balcon = recta junto al balcón, arranca entre living y comedor. (La recta contra la piedra salió: no deja pasillo de 1,20 en PA.)
const ESC2 = pickOpc('esc2', ['u', 'abierta'], 'abierta');
const BAL = ESC2 === 'balcon' ? 'base' : BALr;       // el balcón-escritorio choca con la escalera recta
const WX = 1.12;                                     // eje del muro oeste: cara exterior a 1,00 del lindero
const XL = ESC2 === 'balcon' ? 3.0 : compact?3.13:3.27;           // borde oeste del living (muro de piedra)
// incompatibles: la lavandería adelante necesita la cochera 1 o 2; la escalera exterior choca con la cochera en tándem
const COC = LAV === 'frente' && COCr === 'bahia' ? 'este' : COCr, ESC = COC === 'tandem' ? 'no' : ESCr;

const XC = COM === 'full' ? (alt?11.25:11.8) : 11.1;           // borde este del comedor
const garageEdge = revisionPB?7.6:8.6; // línea común de la cubierta, el deck y la baranda
const GX = COC === 'tandem' ? 11.85 : 12.85;       // borde este de galería y terraza
const cv = document.getElementById('c');
const R = new THREE.WebGLRenderer({ canvas: cv, antialias: innerWidth > 900, alpha:true });
R.setPixelRatio(Math.min(devicePixelRatio, innerWidth < 900 ? 1 : 1.5));
R.outputEncoding = THREE.sRGBEncoding;
R.toneMapping = THREE.ACESFilmicToneMapping;
R.toneMappingExposure = 1.05;
R.shadowMap.enabled = true;
R.shadowMap.type = THREE.PCFSoftShadowMap;
const S = new THREE.Scene();
const cam = new THREE.PerspectiveCamera(55, 1, 0.1, 9000);
cam.rotation.order = 'YXZ';

// ---------- texturas procedurales ----------
function ctex(w, h, draw, tile) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.encoding = THREE.sRGBEncoding; t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(1 / tile, 1 / tile); t.anisotropy = 2; return t;
}
let seed = 7; const rand = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
const r = (a, b) => a + rand() * (b - a);
const speck = (g, w, h, n, lo, hi, s) => { for (let i = 0; i < n; i++) { const v = r(lo, hi) | 0; g.fillStyle = `rgb(${v},${v},${v})`; g.fillRect(r(0, w), r(0, h), s, s); } };
const T = {
  plaster: ctex(256, 256, (g, w, h) => { g.fillStyle = '#f4f4f4'; g.fillRect(0, 0, w, h); speck(g, w, h, 5000, 225, 255, 2); }, 2),
  stone: ctex(512, 512, (g, w, h) => {
    g.fillStyle = '#6e6e6e'; g.fillRect(0, 0, w, h);
    let y = 0; while (y < h) { const rh = r(30, 70); let x = -r(0, 60); while (x < w) { const rw = r(60, 150), v = r(170, 245) | 0; g.fillStyle = `rgb(${v},${v},${v})`; g.fillRect(x + 3, y + 3, rw - 6, rh - 6); x += rw; } y += rh; }
    speck(g, w, h, 4000, 120, 255, 2);
  }, 1.6),
  stoneC: ctex(512, 512, (g, w, h) => {
    g.fillStyle = '#5a5248'; g.fillRect(0, 0, w, h);
    let y = 0; while (y < h) { const rh = r(15, 38); let x = -r(0, 120); while (x < w) { const rw = r(50, 137), q = rand();
      g.fillStyle = q < .5 ? `hsl(${r(28, 40)},${r(9, 16)}%,${r(52, 66)}%)` : q < .75 ? `hsl(${r(18, 28)},${r(10, 18)}%,${r(42, 54)}%)` : `hsl(${r(40, 70)},${r(4, 10)}%,${r(50, 64)}%)`;
      g.fillRect(x + 2, y + 2, rw - 4, rh - 4); x += rw; } y += rh; }
    for (let i = 0; i < 9000; i++) { g.fillStyle = `rgba(${rand() < .5 ? '255,245,230' : '40,30,20'},${r(.04, .14)})`; g.fillRect(r(0, w), r(0, h), r(1, 4), r(1, 3)); }
  }, 2.2),
  tiles: ctex(256, 256, (g, w, h) => { g.fillStyle = '#f0f0f0'; g.fillRect(0, 0, w, h); speck(g, w, h, 1500, 215, 250, 2); g.fillStyle = '#9a9a9a'; g.fillRect(0, 0, w, 2); g.fillRect(0, 0, 2, h); }, 0.8),
  planks: ctex(512, 512, (g, w, h) => {
    for (let i = 0; i < 8; i++) { const v = r(190, 245) | 0; g.fillStyle = `rgb(${v},${v - 6},${v - 12})`; g.fillRect(0, i * 64, w, 62); g.fillStyle = '#6a6a6a'; g.fillRect(0, i * 64 + 62, w, 2); g.fillRect(r(0, w), i * 64, 2, 62); }
    for (let i = 0; i < 300; i++) { g.strokeStyle = 'rgba(80,60,40,.12)'; g.beginPath(); const y = r(0, h); g.moveTo(0, y); g.bezierCurveTo(w / 3, y + r(-6, 6), 2 * w / 3, y + r(-6, 6), w, y); g.stroke(); }
  }, 2.4),
  grass: ctex(256, 256, (g, w, h) => { g.fillStyle = '#91a66c'; g.fillRect(0, 0, w, h); for (let i = 0; i < 9000; i++) { g.fillStyle = `hsl(${r(80, 105)},${r(20, 35)}%,${r(40, 59)}%)`; g.fillRect(r(0, w), r(0, h), 1.5, r(2, 5)); } }, 2),
  dry: ctex(256, 256, (g, w, h) => { g.fillStyle = '#b3a684'; g.fillRect(0, 0, w, h); for (let i = 0; i < 6000; i++) { g.fillStyle = `hsl(${r(35, 60)},${r(15, 30)}%,${r(48, 66)}%)`; g.fillRect(r(0, w), r(0, h), 2, 2); } }, 4),
  leaf: ctex(128, 128, (g, w, h) => { g.fillStyle = '#ccc'; g.fillRect(0, 0, w, h); speck(g, w, h, 3000, 90, 255, 3); }, 1),
  asph: ctex(256, 256, (g, w, h) => { g.fillStyle = '#d0d0d0'; g.fillRect(0, 0, w, h); speck(g, w, h, 8000, 120, 255, 1.5); }, 3),
};

// ---------- materiales ----------
const std = (c, o = {}) => new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.85 }, o));
const M = {
  greige: std('#b7a995',{map:T.plaster}),
  frenteCocina: std('#c8bfaf',{map:T.plaster}),
  marcoPA: std('#fbf8ef',{map:T.plaster}),
  rev: std(revisionPB?'#f8f5ed':'#efebe3', { map: T.plaster }),
  int: std('#f4f2ed', { map: T.plaster }),
  slat: std('#b07a4c', { roughness: 0.7 }),
  piedra: std('#ffffff', { map: T.stoneC }), trav: std('#cdbfa6', { map: T.plaster, roughness: .5 }),
  led: std('#fff6e6', { emissive: '#ffd39a', emissiveIntensity: 0, roughness: 0.4 }),
  aber: std('#1f1f1f', { roughness: 0.45, metalness: 0.4 }),
  zanca: std('#161616', { roughness: 0.5, metalness: 0.45 }),
  tread: std('#7b4a2b', { map: T.planks, roughness: 0.55 }),
  door: std('#c49a6c', { map: T.planks, roughness: 0.6 }),
  extDoor: std('#a57049', { map: T.planks, roughness: 0.6 }),
  difuso: std('#d7e6e4',{roughness:.95,transparent:true,opacity:.96,depthWrite:false}),
  opaco: std('#c2ccca'), glass: std('#648088', { roughness: 0.04, metalness: 0.3, transparent: true, opacity: 0.64, depthWrite: false, emissive: '#000000' }),
  rail: std('#cfe2ea', { roughness: 0.05, metalness: 0.2, transparent: true, opacity: 0.16, depthWrite: false }),
  pisoExt: std('#bdb8b0', { map: T.tiles }),
  pisoInt: std('#ddd7ce', { map: T.tiles, roughness: 0.5 }),
  perg: std('#8a5a35', { roughness: 0.7 }),
  deck: std('#a87a52', { map: T.planks, roughness: 0.75 }),
  anth: std('#34373a', { roughness: 0.55 }),
  metal: std('#232323', { roughness: 0.5, metalness: 0.5 }),
  roofTop: std('#b4b0a8', { map: T.asph }),
  grass: std('#ffffff', { map: T.grass }),
  dry: std('#ffffff', { map: T.dry }),
  hedge: std('#637747', { map: T.leaf }),
  asph: std('#3b3d40', { map: T.asph }),
  walk: std('#cbc5b9', { map: T.tiles }),
  water: std('#25b7bf', { roughness: 0.08, metalness: 0.2, transparent: true, opacity: 1 }),
  poolIn: std('#5fb9d4'),
  wood: std('#b48a5e', { map: T.planks, roughness: 0.6 }),
  top: std('#ecebe7', { roughness: 0.3 }),
  sofa: std('#d6cdbf'), rug: std('#bfae93'), bed: std('#f1eee8'), fab: std('#7f8f7d'),
  car: std('#6f7f8c', { roughness: 0.35, metalness: 0.6 }), dark: std('#2a2c2e', { roughness: 0.4 }),
  white: std('#f2f2ef', { roughness: 0.4 }), steel: std('#cfcfcf', { roughness: 0.3, metalness: 0.7 }),
  trunk: std('#5d4a3a'), snow: std('#f3f5f7', { flatShading: true }), mount: std('#7d7a78', { flatShading: true }),
  leafA: std('#4f6b35', { map: T.leaf, flatShading: true }), leafB: std('#647a3f', { map: T.leaf, flatShading: true }),
  olive: std('#7f8d63', { map: T.leaf, flatShading: true }), vine: std('#5d7d36', { map: T.leaf, flatShading: true }),
};

M.calido=std('#f1ebdf',{roughness:.92});
// Piedra clara irregular: junta fina entre piezas poligonales, repetida cada 3 m. Mapa de color y de relieve.
if(acc){
 const N=768,cells=6,random=(i,j,k)=>{const v=Math.sin(((i+cells)%cells)*127.1+((j+cells)%cells)*311.7+k*74.7)*43758.5453;return v-Math.floor(v)};
 const color=new Uint8ClampedArray(N*N*4),relief=new Uint8ClampedArray(N*N*4);
 // Ruido suave que cierra en los bordes de la textura.
 const table=Float32Array.from({length:65536},(_,i)=>{const v=Math.sin(i*12.9898+4.1)*43758.5453;return v-Math.floor(v)});
 const noise=(x,y,f)=>{
  const u=((x%N+N)%N)*f/N,v=((y%N+N)%N)*f/N,i=Math.floor(u),j=Math.floor(v),a=u-i,b=v-j,s=a*a*(3-2*a),t=b*b*(3-2*b),at=(p,q)=>table[(p%f)+(q%f)*256];
  return (at(i,j)*(1-s)+at(i+1,j)*s)*(1-t)+(at(i,j+1)*(1-s)+at(i+1,j+1)*s)*t;
 };
 const wave=(x,y)=>Math.sin(x*2*Math.PI*9/N+Math.sin(y*2*Math.PI*5/N)*2)*Math.sin(y*2*Math.PI*11/N+Math.sin(x*2*Math.PI*4/N)*2);
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){
  const u=(x+wave(x,y)*1.6)*cells/N,v=(y+wave(y,x)*1.6)*cells/N,a=Math.floor(u),b=Math.floor(v);
  let one=9,two=9,ox=0,oy=0,px=0,py=0,ki=0,kj=0;
  for(let j=b-1;j<=b+1;j++)for(let i=a-1;i<=a+1;i++){
   const cx=i+.08+.84*random(i,j,1),cy=j+.08+.84*random(i,j,2),d=(cx-u)**2+(cy-v)**2;
   if(d<one){two=one;px=ox;py=oy;one=d;ox=cx;oy=cy;ki=i;kj=j}else if(d<two){two=d;px=cx;py=cy}
  }
  // Distancia al borde común entre las dos piezas más próximas.
  const edge=(two-one)/(2*Math.hypot(px-ox,py-oy)),k=(y*N+x)*4;
  const joint=Math.min(1,Math.max(0,(edge-.007)/.016)),grain=noise(x,y,96)*.5+noise(x,y,192)*.5-.5,cloud=noise(x+ki*31,y+kj*47,24)*.6+noise(x,y,48)*.4-.5;
  const tone=.86+.13*random(ki,kj,3)+cloud*.14+grain*.10,warm=random(ki,kj,4);
  const shade=.60+.40*joint;
  color[k]=240*tone*shade;color[k+1]=(224-7*warm)*tone*shade;color[k+2]=(196-18*warm)*tone*shade;color[k+3]=255;
  relief[k]=relief[k+1]=relief[k+2]=joint*(150+30*random(ki,kj,5))+cloud*70+grain*46;relief[k+3]=255;
 }
 const put=data=>ctex(N,N,g=>g.putImageData(new ImageData(data,N,N),0,0),3);
 const relieve=put(relief);relieve.encoding=THREE.LinearEncoding;
 M.trav=std('#ffffff',{map:put(color),bumpMap:relieve,bumpScale:.012,roughness:.94});
}

// ---------- grupos ----------
const G = {}; ['pb', 'pa', 'roof', 'gal', 'ext', 'furn'].forEach(k => { G[k] = new THREE.Group(); S.add(G[k]); });

function uvScale(geo, w, h, d) {
  const uv = geo.attributes.uv, dims = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
  for (let f = 0; f < 6; f++) for (let i = 0; i < 4; i++) { const k = f * 4 + i; uv.setXY(k, uv.getX(k) * dims[f][0], uv.getY(k) * dims[f][1]); }
}
// caja en coordenadas de plano: x este, y norte, z altura
// geometría para los planos 2D (fuente/planos.py la lee con ?geo)
let TAG = null; const tag = (t, f) => { const o = TAG; TAG = t; try { f(); } finally { TAG = o; } };
const GEO = { box: [], wall: [] }, gName = g => Object.keys(G).find(k => G[k] === g) || 'x';
function box(x1, y1, x2, y2, z1, z2, mat, grp = G.pb, cast = true) {
  { const mm = Array.isArray(mat) ? mat[2] : mat; GEO.box.push([+Math.min(x1, x2).toFixed(3), +Math.min(y1, y2).toFixed(3), +Math.max(x1, x2).toFixed(3), +Math.max(y1, y2).toFixed(3), +Math.min(z1, z2).toFixed(3), +Math.max(z1, z2).toFixed(3), Object.keys(M).find(k => M[k] === mm) || '?', gName(grp), TAG]); }
  const w = Math.abs(x2 - x1), d = Math.abs(y2 - y1), h = Math.abs(z2 - z1);
  const geo = new THREE.BoxGeometry(w, h, d); uvScale(geo, w, h, d);
  const m = new THREE.Mesh(geo, mat);
  m.position.set((x1 + x2) / 2, (z1 + z2) / 2, -(y1 + y2) / 2);
  m.castShadow = cast; m.receiveShadow = true; grp.add(m); return m;
}
// losa: arriba / abajo / cantos
const slab = (x1, y1, x2, y2, z1, z2, top, bot, side, grp) => box(x1, y1, x2, y2, z1, z2, [side, side, top, bot, side, side], grp);
// muchas cajas iguales de un material: [cx,cy,cz,sx,sy,sz] en plano
function inst(list, mat, grp, cast = true) {
  const im = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), mat, list.length);
  const o = new THREE.Object3D();
  list.forEach((b, i) => { o.position.set(b[0], b[2], -b[1]); o.scale.set(b[3], b[5], b[4]); o.updateMatrix(); im.setMatrixAt(i, o.matrix); });
  im.castShadow = cast; im.receiveShadow = true; grp.add(im); return im;
}

// ---------- muros con aberturas ----------
// dir 'x': muro a lo largo de x en y=c ; 'y': a lo largo de y en x=c
// ops: [desde, hasta, antepecho, dintel, tipo]  tipo v=ventana p=paño vidrio d=puerta interior D=puerta exterior o=vano
function wall(dir, c, a, b, z1, z2, t, ops = [], o = {}) {
  const grp = o.g || G.pb, mat = o.m || M.int;
  GEO.wall.push({ dir, c, a, b, z1, z2, t, ops, g: gName(grp), open: o.open ?? null });
  const pieces = []; let cur = a;
  ops.slice().sort((p, q) => p[0] - q[0]).forEach(([oa, ob, s, h, k, vidrio]) => {
    if (oa > cur) pieces.push([cur, oa, z1, z2]);
    if (s > z1) pieces.push([oa, ob, z1, s]);
    if (h < z2) pieces.push([oa, ob, h, z2]);
    fill(dir, c, oa, ob, s, h, t, k, grp, o.open, vidrio);
    cur = ob;
  });
  if (b > cur) pieces.push([cur, b, z1, z2]);
  pieces.forEach(([pa, pb, za, zb]) => {
    seg(dir, c, pa, pb, za, zb, t, mat, grp);
    if (o.out) { const [ea, eb] = o.e || [0.03, 0.03], A = pa === a ? pa - ea : pa, B = pb === b ? pb + eb : pb; seg(dir, c + o.out * (t / 2 + 0.01), A, B, za, zb, 0.02, o.skin || M.rev, grp); }
  });
}
function seg(dir, c, a, b, z1, z2, t, mat, grp) {
  if (dir === 'x') box(a, c - t / 2, b, c + t / 2, z1, z2, mat, grp); else box(c - t / 2, a, c + t / 2, b, z1, z2, mat, grp);
}
// Cada abertura usa coordenadas locales. El eje X recorre el vano.
const doorRoot=new THREE.Group(), doors=[];
S.add(doorRoot);
// Cuatro hojas que se pliegan hacia la galería. side 1 junta el paquete contra la suite y -1 contra el asador.
function foldingLeaves(d,piece,side){
 const n=4,width=(d.w-.07)/n,height=d.H-.062,depth=.044,limit=Math.acos(.36/(n*width));
 for(let i=0;i<n;i++){
  const pivot=new THREE.Group();d.base.add(pivot);
  piece(pivot,width/2,d.H/2,0,width,height,.012,M.glass);
  for(const x of [.017,width-.017])piece(pivot,x,d.H/2,0,.034,d.H-.04,depth,M.aber);
  for(const y of [.044,d.H-.052])piece(pivot,width/2,y,0,width,.043,depth,M.aber);
  if(i===n-1)for(const z of [-1,1])piece(pivot,width-.05,1.02,z*(depth/2+.004),.028,.2,.016,M.aber);
  const move=v=>{
   const angle=v*limit,sign=i%2?-1:1;
   pivot.position.set((side>0?.035:d.w-.035)+side*i*width*Math.cos(angle),0,i%2?-width*Math.sin(angle):0);
   pivot.rotation.y=side>0?sign*angle:Math.PI-sign*angle;
  };
  move(0);d.parts.push({pivot,width,depth,move,inv:new THREE.Matrix4()});
 }
}
// Ventana del descanso: dos hojas que ventilan arriba o giran hacia adentro para la limpieza.
function landingLeaves(d,piece,frame,single=false){
 d.label='Descanso · ventana';d.mode='tilt';
 const width=single?d.w-.076:d.w/2-.052,height=d.H-.066,depth=.04;
 if(single){
  d.label='Pasillo PA · ventana';
  // Protección exterior independiente de la hoja. Anteproyecto, coronación a 1,10 m.
  piece(d.base,d.w/2,.35,-.135,d.w+.10,.70,.014,M.rail).castShadow=false;
  piece(d.base,d.w/2,.70,-.135,d.w+.10,.014,.024,M.metal);
  for(const x of [-.035,d.w+.035])piece(d.base,x,.35,-.135,.028,.70,.04,M.aber);
 }else frame(d.w/2,d.H/2,.028,d.H);
 for(const side of single?[1]:[1,-1]){
  const pivot=new THREE.Group();d.base.add(pivot);
  pivot.position.set(side===1?.038:d.w-.038,.028,.096);
  piece(pivot,side*width/2,height/2,0,width,height,.012,M.glass);
  for(const x of [.016,width-.016])piece(pivot,side*x,height/2,0,.032,height,depth,M.aber);
  for(const y of [.016,height-.016])piece(pivot,side*width/2,y,0,width,.032,depth,M.aber);
  let handle;
  if(single){
   handle=new THREE.Group();pivot.add(handle);handle.position.set(width-.018,.98,.052);
   piece(handle,0,0,-.012,.028,.035,.043,M.aber);
   piece(handle,0,-.052,.012,.018,.122,.018,M.aber);
   piece(pivot,width-.018,.93,.022,.013,.013,.008,M.metal);
  }else piece(pivot,side*(width-.018),.125,.038,.023,.12,.034,M.metal);
  const move=v=>{
   const cleaning=d.mode===(side===1?'left':'right');
   if(handle)handle.rotation.z=-v*(cleaning?Math.PI/2:Math.PI);
   pivot.rotation.set(d.mode==='tilt'?v*Math.asin(.09/height):0,cleaning?-side*v*Math.PI/2:0,0);
  };
  d.parts.push({pivot,width,depth,side,move,inv:new THREE.Matrix4()});
 }
}
function fill(dir,c,a,b,s,h,t,k,grp,openAng,vidrio){
 if(k==='o')return;
 // Hoja con nombre y giro explícitos: {label, reverse, sense}.
 const leaf0=vidrio&&typeof vidrio==='object'?vidrio:null;if(leaf0)vidrio=undefined;
 const w=b-a,H=h-s,hinge=/[dD]/.test(k),pocket=k==='c'&&c!==7.25;
 const shower=k==='mampara', patio=vidrio==='patio';
 const bedroom=/^(Dormitorio |Estudio ·)/.test(vidrio||'');
 const wet=vidrio==='baño oeste',landing=vidrio==='descanso'||vidrio==='pasillo PA',folding=plegables&&k==='p'&&c===socialN;
 const slide=shower||(k==='p'&&s<=3.38&&c!==3.5)||k==='c'||(k==='v'&&vidrio!=='op'&&w>=1.4&&s<2);
 const base=new THREE.Group();
 base.position.set(dir==='x'?a:c,s,dir==='x'?-c:-a);
 base.rotation.y=dir==='x'?0:Math.PI/2;
 doorRoot.add(base);
 function piece(parent,x,y,z,W,Y,Z,m){
  const o=new THREE.Mesh(new THREE.BoxGeometry(W,Y,Z),m);
  o.position.set(x,y,z);o.castShadow=m!==M.glass;o.receiveShadow=true;
  parent.add(o);return o;
 }
 const reverse=leaf0?leaf0.reverse:hinge&&((aligned&&c===8.24)||(c===distribution&&a<5)||c===11||c===8.30||(hallL&&c===5.2)||c===5.62);
 const flush=hallL&&hinge&&c===8.3;
 const frame=(x,y,W,Y)=>piece(base,x,y,0,W,Y,hinge?t+.01:landing?.19:.086,flush?M.door:M.aber);
 frame(.019,H/2,.038,H);frame(w-.019,H/2,.038,H);frame(w/2,H-.019,w,.038);
 if(!hinge&&!pocket)frame(w/2,.014,w,.028);
 // Paños fijos. El esmerilado deja pasar luz sin una vista directa al lindero.
 if(vidrio==='difuso'||vidrio==='fijo'){
  const mat=vidrio==='difuso'?M.difuso:M.glass;
  piece(base,w/2,H/2,0,w-.076,H-.062,.016,mat).castShadow=false;
  // El lateral de entrada llega al piso. Incluir el fijo en las colisiones de PB.
  if(s===FL){grp.add(base);base.updateWorldMatrix(true,true)}
  return;
 }
 const label=leaf0?leaf0.label:vidrio==='balcón'?'Balcón del estudio':bedroom?vidrio:patio?'Tendedero':shower?(s<3?'Ducha suite':'Ducha PA'):hinge?(compact&&c===8.24?'Estudio':alt&&c===11&&s>3?'Terraza':c===5.2||c===5.62?'Entrada':c===8.3||arco&&c===3.7||acc&&c===9.84?'Lavandería':c===11?'Vestidor':c===distribution?(a<5?'Dormitorio 2':'Dormitorio 3'):c===7.13?'Estudio':'Vestidor'):
 pocket?(c===9?'Despensa':c===distribution||c===3.78?'Baño PA':c===5.36||c===5.66?'Toilette':'Baño suite'):
 k==='v'?'Ventana · '+(s>3?'PA':'PB')+' '+(dir==='y'?'este':c<6?'sur':'norte'):
 c===7.25?'Cocina':dir==='y'?'Suite al jardín':s>3?'Terraza':(a>9)!==arco?'Living':'Comedor';
 const d={base,label,w,H,value:0,target:0,parts:[]};
 if(hinge||slide||wet||bedroom||landing){doors.push(d);base.userData.door=d}
 if(folding)return foldingLeaves(d,piece,a<9?1:-1);
 if(landing)return landingLeaves(d,piece,frame,vidrio==='pasillo PA');
 if(wet||bedroom){
  // Eje inferior. Sólo se representa el modo inclinado, hacia el ambiente.
  // El desplazamiento de 5 cm es ilustrativo, no certifica el 25 % del R02.
  const left=wet?.038:1.318, width=w-left-.038, depth=.036, height=H-.066;
  if(wet)d.label=(s<3?'Toilette':'Baño PA')+' · ventana oeste';
  else{
   frame(1.30,H/2,.036,H);
   piece(base,.66,H/2,0,1.244,H-.066,.012,M.glass);
  }
  const leaf=new THREE.Group();
  base.add(leaf);leaf.position.set(left,.028,0);
  piece(leaf,width/2,height/2,0,width,height,.012,wet?M.opaco:M.glass);
  for(const x of [.013,width-.013])piece(leaf,x,height/2,0,.026,height,depth,M.aber);
  for(const y of [.013,height-.013])piece(leaf,width/2,y,0,width,.026,depth,M.aber);
  const sign=wet||vidrio.endsWith('norte')?1:-1;
  piece(leaf,width-.016,height/2,sign*.029,.018,.125,.023,M.metal);
  if(wet){
   const net=new THREE.MeshBasicMaterial({color:0x393e42,transparent:true,opacity:.12,depthWrite:false});
   piece(base,w/2,H/2,-.052,width,height,.003,net).castShadow=false;
  }
  const move=v=>leaf.rotation.x=sign*v*Math.asin((wet?.05:.04)/height);
  d.parts.push({pivot:leaf,width,depth,move,inv:new THREE.Matrix4()});
  return;
 }
 if(vidrio==='vestidor'){
  // Paño inferior fijo de 1,35 m en A/B y paño superior con apertura limitada hacia adentro.
  d.label='Vestidor · V1';doors.push(d);base.userData.door=d;
  const split=revisionPB?1.35:.85,width=w-.076,height=H-split-.055,depth=.036,leaf=new THREE.Group();
  frame(w/2,split,w,.034);
  piece(base,w/2,(split+.011)/2,0,width,split-.045,.012,revisionPB?M.difuso:M.opaco).castShadow=!revisionPB;
  base.add(leaf);leaf.position.set(.038,split+.017,0);
  piece(leaf,width/2,height/2,0,width,height,.012,revisionPB?M.difuso:M.opaco).castShadow=!revisionPB;
  for(const x of [.013,width-.013])piece(leaf,x,height/2,0,.026,height,depth,M.aber);
  for(const y of [.013,height-.013])piece(leaf,width/2,y,0,width,.026,depth,M.aber);
  piece(leaf,width/2,height-.05,-.029,.09,.018,.023,M.metal);
  const move=v=>leaf.rotation.x=-v*Math.asin(.10/height);
  d.parts.push({pivot:leaf,width,depth,move,inv:new THREE.Matrix4()});
  return;
 }
 if(vidrio==='proyectante'){
  d.label='Cocina · proyectante';
  const split=.50, width=w-.076, depth=.034, leaf=H-split-.055;
  frame(w/2,split,w,.034);
  // Mosquitero interior desmontable, separado del roller.
  const mesh=new THREE.MeshBasicMaterial({color:0x32383a,transparent:true,opacity:.12,depthWrite:false});
  piece(base,w/2,split+.14,-.056,width,.245,.002,mesh).castShadow=false;
  piece(base,w/2,(split+.011)/2,0,width,split-.045,.012,M.glass);
  const pivot=new THREE.Group();
  base.add(pivot);
  pivot.position.set(.038,H-.038,.022);
  piece(pivot,width/2,-leaf/2,0,width,leaf,.012,M.glass);
  for(const x of [.014,width-.014])piece(pivot,x,-leaf/2,0,.028,leaf,depth,M.aber);
  for(const y of [-.014,.014-leaf])piece(pivot,width/2,y,0,width,.028,depth,M.aber);
  piece(pivot,width/2,.026-leaf,-.024,.14,.017,.018,M.aber);
  const move=v=>pivot.rotation.x=-v*Math.PI/5;
  d.parts.push({pivot,width,depth,move,inv:new THREE.Matrix4()});
  return;
 }
 const n=shower?4:hinge||patio||vidrio==='corrediza suite'?1:slide?2:Math.ceil(w/1.3),width=patio?.94:(w-.07)/n;
 const side=(compact&&label==='Suite al jardín')||shower||(s>3&&k==='p')||pocket&&dir==='y'?1:-1;
 for(let i=0;i<n;i++){
  const pivot=new THREE.Group();base.add(pivot);
  const glass=alt&&label==='Terraza'||!hinge&&!pocket, depth=shower?.016:glass?.044:pocket?.026:.046;
  const mat=patio?M.anth:glass?(vidrio==='op'?M.opaco:M.glass):k==='D'?M.extDoor:acc&&hinge&&s<3?M.calido:M.door;
  piece(pivot,width/2,H/2,0,width,H-.062,glass?.012:depth,shower?M.rail:mat);
  if(glass&&!shower){
   for(const x of [.017,width-.017])piece(pivot,x,H/2,0,.034,H-.04,depth,M.aber);
   for(const y of [.044,H-.052])piece(pivot,width/2,y,0,width,.043,depth,M.aber);
  }
  if(hinge||pocket||slide&&i===(side<0?1:0)){
   for(const sign of [-1,1]){
    const x=hinge||side<0?width-.074:.074,y=Math.min(1.02,H*.48);
    if(hinge)piece(pivot,x,y,sign*.04,.035,.035,.06,M.aber);
    piece(pivot,x-(k==='d'?.05:0),y,sign*(hinge?.067:depth/2+.004),k==='d'?.145:.028,k==='D'?.88:k==='d'?.027:.2,.016,M.aber);
   }
  }
  const move=v=>{
   // La hoja corre por la cara interior del cierre norte.
   if(patio){pivot.position.set(.018-.98*v,0,.058);return}
   if(reverse){
    pivot.position.set(w-.035,0,flush?.022:0);pivot.rotation.y=Math.PI+(leaf0?leaf0.sense:c===distribution||c===8.30&&!hallL?1:-1)*v*Math.PI/2;return;
   }
   pivot.position.set(.035+i*width+(shower?(compact&&label==="Ducha suite"?-i:n-1-i)*width:pocket?side*width*(side<0?i+1:2-i):slide&&i===(side<0?1:0)?side*width:0)*v,0,(i-(n-1)/2)*(depth+.005));
   if(hinge)pivot.rotation.y=(leaf0?leaf0.sense:compact&&c===8.24||c===distribution||c===7.13?-1:1)*v*Math.PI/2;
  };
  move(0);d.parts.push({pivot,width,depth,move,inv:new THREE.Matrix4()});
 }
}

// ---------- alturas ----------
const FL = 0.15, C1 = 3.15, S1 = 3.35, C2 = 6.0, S2 = 6.25, P2 = 6.6, PW = 3.6, te = 0.2, ti = 0.12;

// ================= PLANTA BAJA · cuerpo social (x WX→9.0, y 4→11) =================
// v11: el muro oeste va con su eje en WX = 1,12 para que la cara exterior (con revoque) quede a 1,00 del lindero (retiro B)
slab(WX, frontPB, 9.0, 11, 0, FL, M.pisoInt, M.int, M.rev, G.pb);
// frente sur: toilette con vano lateral, zaguán, cocina
wall('x', frontPB, WX, 3.0, 0, S1, te, [], { out: -1, skin: M.piedra });
// Antepecho a 1,20 m del piso. Una geometría para vano, roller y estudio solar.
const acabadoCochera=revisionPB?M.greige:M.piedra;
const kitchenWindow=[6.36,7.86,FL+1.20,FL+2.00];
wall('x', frontPB, arco?5.2:4.8, 9.0, 0, S1, te, [[...kitchenWindow,'v','proyectante']], { out: -1, skin: revisionPB?M.frenteCocina:M.piedra });
wall('y', 3.0, frontPB, arco?5.72:5.3, 0, C1, te, [], { out: 1, skin: M.piedra });
// Dos alternativas del hall. Las medidas se expresan en metros.
const screenN=hallL?6.86:7.16;
const screenX=arco?3.76:hallL?3.75:3.55;
const screenEnd=arco?5.20:hallL?4.90:4.85;
// Con el arco el ingreso y el muro del hall se corren 40 cm hacia la cochera.
const entry=arco?.4:0;
wall('y',4.8+entry,frontPB,acc?7.0:hallL?screenN+.02:5.82,0,C1,te);
box(4.68+entry,3.97+shift,4.70+entry,revisionPB?5.50:5.1,0,C1,M.anth,G.pb);
if(acc){
 // Puerta de 1,15 m retranqueada 42 cm y alineada con el toilette. Sin brazo transversal en el hall.
 const acceso=[[3.61,4.76,FL,2.95,'D']];
 // 21 cm de muro + 30 cm de fijo + 115 cm de puerta + 34 cm de muro.
 if(revisionPB)acceso.unshift([3.31,3.61,FL,2.95,'v','difuso']);
 wall('x', 5.62, 3.1, 4.7+entry, 0, C1, te, acceso, { out: -1, skin: M.slat, open: 1.2 });
}else{
wall('x',screenN+.08,screenX,screenEnd,FL,C1,.12);
box(screenX,screenN,arco?5.10:hallL?4.70:screenEnd,screenN+.02,FL,C1,arco?M.trav:M.piedra,G.pb);
wall('x', 5.2, 3.1, 4.7+entry, 0, C1, te, [[3.2+entry, 4.35+entry, FL, 2.95, 'D'], [4.42+entry, 4.62+entry, FL, 2.95, 'v']], { out: -1, skin: M.slat, open: 1.2 });
}
// Ambos baños comparten eje longitudinal a 4,95 m de la línea municipal.
const westBath=level=>[[4.75,5.15,level+1.25,level+2.25,'v','baño oeste']];
wall('y', WX, frontPB, 11.0, 0, S1, te, revisionPB?
 [...westBath(FL),[6.02,6.52,FL+.40,FL+2.70,'v','difuso']]:westBath(FL), { out: -1 });
wall('y', 9.0, frontPB, 7.6, 0, S1, te,
 revisionPB?[[5.40,7.20,FL+1.65,FL+2.45,'v','fijo']]:LAV === 'frente' ? [[4.95, 5.65, 1.15, 2.3, 'v'], [6.5, 7.35, FL, 2.3, 'd']] : COC !== 'bahia' && LAV === 'placard' ? [[5.2, 7.2, 1.15, 2.3, 'v']] : [], { out: 1, skin: acabadoCochera });
box(2.88, 3.97+shift, 3.12, frontPB, 0, C1 - 0.15, M.piedra, G.pb);
box(4.7+entry, 3.7+shift, 5.0+entry, 4.02+shift, 0, C1 - 0.15, M.anth, G.pb);
// Sector social y acceso directo al vestidor.
if(acc){
 wall('x',11,WX,5.36,0,S1,te,[[3.86,4.76,FL,2.3,'d']]);
 // Viga sobre la línea anterior: sostiene el muro del estudio sobre el sector ampliado.
 if(!up)box(5.36,10.9,9,11.1,C1,S1,M.int,G.pb);
 slab(5.36,11,XC,socialN,0,FL,M.pisoInt,M.int,M.rev,G.pb);
 wall('x',socialN,5.36,9,0,C1,te,[[diningStart,8.8,FL,3,'p']],{out:1});
 slab(conAltura?(tres?8.18:8.38):5.36,11,XC+.1,socialN+.1,C1,S1,M.roofTop,M.int,M.anth,G.gal);
}else{
 // El revoque exterior no recorre la cara interior del antebaño.
 if(compact)wall('x',11,WX,2.96,0,S1,te);
 wall('x',11,compact?2.96:WX,9,0,S1,te,[arco?[3.86,4.76,FL,2.3,'d']:[3.67,4.57,FL,2.3,'d'],[diningStart,8.8,FL,3,'p']],{out:1});
}

// toilette chico (2 m² libres) con puerta corrediza; delante queda el hall abierto al pie de la escalera
if(arco)wall('x',5.66,WX,3.0,FL,C1,ti,[[2.12,2.94,FL,2.25,'c']]);
else wall('x', 5.36, WX, 3.0, FL, C1, ti, [[1.95, 2.8, FL, 2.25, 'c']]);

// Paso abierto entre isla y comedor
// escalera: 18 alzadas de 17,8 cm (IPV ≤18), pedada 26,5 (2a+p = 62), escalones de 8 cm (hueco 9,8 cm sin contrahuella)
const st = 3.2 / 18, run = 0.265;
const tread = (x1, y1, x2, y2, z, t = TAG || 'escalon') => tag(t, () => box(x1, y1, x2, y2, z - 0.08, z, ESC2 === 'u' ? M.wood : M.tread, G.pb));
function zanca(xa, ya, za, xb, yb, zb, w = 0.14, h = 0.22) {
  const A = new THREE.Vector3(xa, za, -ya), B = new THREE.Vector3(xb, zb, -yb);
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, A.distanceTo(B)), M.zanca);
  m.position.copy(A).add(B).multiplyScalar(0.5); m.lookAt(B); m.castShadow = true; G.pb.add(m);
  const n = Math.max(2, Math.ceil(A.distanceTo(B) / 0.2));
  for (let i = 0; i < n; i++) { const t = (i + 0.5) / n, x = xa + (xb - xa) * t, y = ya + (yb - ya) * t, z = za + (zb - za) * t, hx = Math.abs(xb - xa) / n / 2 + (xa === xb ? w / 2 : 0), hy = Math.abs(yb - ya) / n / 2 + (ya === yb ? w / 2 : 0);
    GEO.box.push([+(x - hx).toFixed(3), +(y - hy).toFixed(3), +(x + hx).toFixed(3), +(y + hy).toFixed(3), +(z - h / 2).toFixed(3), +(z + h / 2).toFixed(3), 'zanca', 'pb', 'zanca']); }
}
// baranda de vidrio escalonada (o de madera llena en la U cerrada) sobre el borde de cada escalón
const barE = (x1, y1, x2, y2, z) => box(x1, y1, x2, y2, z, z + 0.95, ESC2 === 'u' ? M.wood : M.rail, G.pb, false);
const hogar=()=>{};
const LBS = [];
if (arco) {
  // L de 1 m: 12 alzadas al norte contra el muro oeste, descanso de 1 × 1 y 6 alzadas al este sobre el lavadero.
  const xa = WX + 0.1, xm = xa + 1, y0 = 6.985, yD = y0 + 11 * run, yT = yD + 1, xT = xm + 5 * run;
  for (let k = 1; k <= 11; k++) { const y = y0 + run * (k - 1); tread(xa, y, xm, y + run + 0.02, FL + st * k); if (y < 8.1) barE(xm - 0.03, y, xm, y + run, FL + st * k); }
  tread(xa, yD, xm, yT, FL + st * 12, 'descanso');
  for (let k = 13; k <= 17; k++) { const x = xm + run * (k - 13); tread(x, yD, x + run + 0.02, yT, FL + st * k); box(x, yD, x + run + 0.02, yT, FL + st * (k - 1) - 0.3, FL + st * k - 0.08, M.int, G.pb); }
  zanca((xa + xm) / 2, y0 - 0.05, FL - 0.18, (xa + xm) / 2, yD + 0.1, FL + st * 11 - 0.18);
  if (acc) {
  // Lavadero transversal de 2,47 × 1,66 entre la escalera y la TV. Travertino en L de 2,71 y 1,90 m.
  wall('x', 8.06, 2.22, 4.93, FL, C1, ti);
  box(2.22, 7.98, 4.95, 8.0, FL, C1, M.trav, G.pb);
  wall('y', 2.28, 8.0, yD, FL, C1, ti);
  wall('y', 2.28, yD, 10.9, FL, FL + 1.95, ti);
  wall('y', 4.87, 8.0, 9.9, FL, C1, ti);
  box(4.93, 8.0, 4.95, 9.9, FL, C1, M.trav, G.pb);
  // Puerta de 85 cm desde el paso privado. Armario de 1,00 × 1,00 bajo el giro.
  wall('x', 9.84, 2.34, 4.81, FL, C1, ti, [[3.66, 4.51, FL, 2.25, 'd']]);
  tag('mueble', () => box(2.34, 9.9, 3.32, 10.9, FL, FL + 1.8, M.wood, G.pb));
  for (const y of [9.915, 10.405]) box(3.32, y, 3.34, y + .48, FL + .02, FL + 1.78, M.wood, G.pb);
  for (const y of [10.355, 10.44]) box(3.34, y, 3.36, y + .012, FL + .85, FL + 1.05, M.metal, G.pb);
  // La piedra termina en el paso. Jambas y dintel en blanco cálido mate.
  box(4.81, 9.9, 4.93, 10.9, FL + 2.30, C1, M.calido, G.pb);
  box(4.93, 9.9, 4.96, 10.9, FL + 2.30, C1, M.calido, G.pb);
  box(4.81, 9.9, 4.96, 9.92, FL, FL + 2.30, M.calido, G.pb);
  box(4.81, 10.88, 4.96, 10.9, FL, FL + 2.30, M.calido, G.pb);
  // Guardado de 1,55 × 0,45 m con tres corredizas.
  tag('guardado', () => box(3.14, 8.12, 4.69, 8.53, FL, FL + 2.25, M.calido, G.pb));
  for (let i = 0; i < 3; i++) { const x = 3.14 + i * .5167; box(x - (i % 2) * .02, 8.53 + (i % 2) * .016, x + .5167 + (i % 2) * .02, 8.546 + (i % 2) * .016, FL + .05, FL + 2.22, M.wood, G.pb); box(x + .04, 8.546 + (i % 2) * .016, x + .055, 8.553 + (i % 2) * .016, FL + .95, FL + 1.25, M.metal, G.pb); }
  LBS.push(['Escalera', 1.72, 6.6, 1], ['Lavadero', 3.9, 8.9, 1], ['Paso', 4.1, 10.4, 1]);
  } else {
  // Lavadero de 1,30 × 2,68 bajo el segundo tramo. El tabique norte del hall gira con la escalera.
  wall('x', 8.16, 2.22, 3.76, FL, C1, ti);
  wall('y', 2.28, 8.22, yD, FL, C1, ti);
  wall('y', 2.28, yD, 10.9, FL, FL + 1.95, ti);
  wall('x', yD, 2.34, 3.64, FL + 1.95, C1, ti);
  // Puerta lateral de 85 cm desde el distribuidor hacia el lavadero.
  wall('y', 3.7, 8.22, 10.9, FL, C1, ti, [[8.38, 9.23, FL, 2.25, 'd']]);
  // Distribuidor de 1,05 m: arco de 2,40 al sur y tabique de la TV con vidrio alto.
  wall('y', 4.87, 8.10, 10.9, FL, C1, ti, [[8.74, 10.24, FL + 2.15, FL + 2.50, 'v']]);
  const arc = 0.525, spring = FL + 2.40 - arc;
  box(3.76, 8.10, 4.81, 8.22, FL + 2.40, C1, M.int, G.pb);
  for (let i = 0; i < 12; i++) {
    const a = (i + 0.5) / 12, w = 1.05 / 12, x = 3.76 + i * w, z = spring + Math.sqrt(Math.max(0, arc * arc - (x + w / 2 - 4.285) ** 2));
    box(x, 8.10, x + w, 8.22, z, FL + 2.40, M.int, G.pb);
  }
  LBS.push(['Escalera', 1.72, 6.6, 1], ['Arco', 4.28, 8.6, 1]);
  }
} else if (ESC2 === 'u' || ESC2 === 'abierta') {
  // U de 1 m por tramo: arranca en el hall abierto (pie libre 1 × 1,2), 10 escalones al norte, descanso de 1,01, 6 al sur;
  // llega al pasillo de PA (y 8,3), que hace de rellano de 1,2. Muro de piedra con hogar en x 3,27→3,55.
  const xa = WX + 0.1, xm = xa + (compact?.93:1), xb = XL, y0 = 7.24, yD = y0 + 10 * run;
  for (let k = 1; k <= 10; k++) { const y = y0 + run * (k - 1); tread(xa, y, xm, y + run + 0.02, FL + st * k); barE(xm - 0.03, y, xm, y + run, FL + st * k); }
  tread(xa, yD, xb, 10.9, FL + st * 11, 'descanso');
  for (let k = 12; k <= 17; k++) { const y = yD - run * (k - 11); tread(xm + 0.05, y, xb, y + run + 0.02, FL + st * k); barE(xm + 0.05, y, xm + 0.08, y + run, FL + st * k); }
  if (ESC2 === 'u') for (let k = 1; k <= 17; k++) { if (k === 11) continue; const y = k <= 10 ? y0 + run * (k - 1) : yD - run * (k - 11) + run; tag('contrahuella', () => box(k <= 10 ? xa : xm + 0.05, y - 0.01, k <= 10 ? xm : xb, y + 0.01, FL + st * (k - 1), FL + st * k - 0.08, M.wood, G.pb)); }
  zanca((xa + xm) / 2, y0 - 0.05, FL - 0.18, (xa + xm) / 2, yD + 0.1, FL + st * 10 - 0.18); zanca((xm + xb) / 2 + 0.025, yD + 0.1, FL + st * 11 - 0.18, (xm + xb) / 2 + 0.025, 8.3, S1 - 0.18);
  // Con la L la hoja abre hacia la lavandería para no invadir el giro.
  if(compact){
    wall('x',8.30,2.14,xb,FL,2.38,.09,[[2.205,3.065,FL,2.25,'d']]);
    box(1.22,8.28,2.14,8.33,FL,.76,M.int,G.pb);
    for(let j=0;j<6;j++)box(2.115,7.24+j*run,2.15,7.24+(j+1)*run,FL,FL+st*(j+1)-.08,M.wood,G.pb);
  }else{
  if(hallL){
    for(const x of [2.24,3.195])box(x,8.247,x+.075,8.255,FL,2.25,M.door,G.pb);
    box(2.24,8.247,3.27,8.255,2.25,2.38,M.door,G.pb);
  }
  wall('x',8.30,2.24,xb,FL,2.38,.09,[[2.315,3.195,FL,2.25,'d']]);
  box(1.22,8.28,2.24,8.33,FL,.76,M.int,G.pb);
  for(let j=0;j<6;j++) box(2.205,7.24+j*run,2.24,7.24+(j+1)*run,FL,FL+st*(j+1)-.08,M.wood,G.pb);
  }
  box(1.28,9.6,2.11,10.82,FL,1.43,M.wood,G.pb);

  box(XL, 8.3, XL + 0.28, 10.95, FL, C2, M.piedra, G.pb); hogar(XL + 0.28, 9.4, 10.6);
  LBS.push(['Escalera', 1.7, 6.6, 1], ['Guardado', 2.2, 10.1, 1]);
} else {
  // recta junto al balcón: arranca entre living y comedor (x 6,6) y sube al oeste por y 8,3→9,3 hasta el rellano de PA (x WX→2,1)
  for (let k = 1; k <= 17; k++) { const x = 6.6 - run * k; tread(x - 0.02, 8.33, x + run, 9.3, FL + st * k); barE(x, 8.33, x + run, 8.36, FL + st * k); barE(x, 9.27, x + run, 9.3, FL + st * k); }
  zanca(6.65, 8.815, FL - 0.18, 2.1, 8.815, S1 - 0.18);
  tag('mueble', () => box(2.9, 8.36, 5.5, 9.27, FL, 0.8, M.wood, G.pb));        // aparador bajo la parte baja de la escalera
  box(2.97, 9.4, 3.25, 10.95, FL, C2, M.piedra, G.pb); hogar(3.25, 9.55, 10.75);
  tag('mueble', () => { box(WX + 0.1, 9.5, 1.82, 10.85, 0.72, 0.76, M.wood, G.pb); box(WX + 0.1, 9.5, WX + 0.14, 10.85, FL, 0.72, M.wood, G.pb); });
  LBS.push(['Escalera', 5.0, 8.8, 1], ['Escritorio', 1.9, 10.2, 1]);
}

// Suite de pared continua. Las cotas están en metros desde los ejes del lote.
const eastWing=5.26, YD=14.78;
slab(WX,11,eastWing,SY,0,FL,M.pisoInt,M.int,M.rev,G.pb);
// V1 queda entre la galería y el placard. V2 es fija sobre el retiro oeste.
const lateralSuite=revisionPB?[11.48,12.08,FL+.50,FL+2.30,'v']:[11.59,11.99,FL+.70,FL+2.10,'v'];
wall('y',WX,11,SY,0,C1,te,[...(compact?[[...lateralSuite,revisionPB?'difuso':'op']]:[]),[13.51,14.5,1.90,2.53,'v','op']],{out:-1});
// Salida este. La hoja del lado del vestidor corre hacia la cabecera.
// Centro entre la cara del tabique del vestidor y el muro del fondo.
const centroSuite=(YD+ti/2+SY-te/2)/2;
const suiteDoor=revisionPB?[centroSuite-1.10,centroSuite+1.10,FL,FL+2.40]:compact?[15.06,17.26,FL,FL+2.40]:[16.22,18.05,FL,2.75];
const [suiteStart,suiteEnd,suiteSill,suiteTop]=suiteDoor, suiteMid=(suiteStart+suiteEnd)/2;
if(acc){
 // V1 del vestidor hacia la galería: 0,60 × 1,80 m en A/B y 0,40 × 1,40 m en versiones anteriores.
 wall('y',eastWing,11,socialN-.1,0,C1,te);
 wall('y',eastWing,socialN-.1,SY,0,C1,te,[[...lateralSuite,'vestidor'],[...suiteDoor,'p']],{out:1});
}else wall('y',eastWing,11,SY,0,C1,te,[...(compact?[[...lateralSuite,'vestidor']]:[]),[...suiteDoor,'p']],{out:1});
wall('x',SY,WX,eastWing,0,C1,te,compact?[]:[[2.48,4.64,.60,2.70,'v']],{out:1});
if(compact){
 // 11,10 → 12,25 antebaño. Tabique de 12 cm y vano de 82 cm para 75 cm nominales.
 wall('y',2.90,12.18,YD,FL,C1,ti);
 wall('x',12.31,WX,2.84,FL,C1,ti,[[2.02,2.84,FL,2.40,'c','corrediza suite']]);
}else wall('y',2.90,11,YD,FL,C1,ti,[[11.25,12.15,FL,2.4,'c']]);
wall('x',YD,WX,eastWing,FL,C1,ti,[[3.62,4.56,FL,2.4,'o']]);
slab(1,11,5.36,SY+.10,C1,S1,M.roofTop,M.int,M.rev,G.roof);
for(const q of [[1,10.9,1.2,SY+.1],[5.16,gardenEdge,5.36,SY+.1],[1,SY-.1,5.36,SY+.1]])
 box(...q,S1,PW,M.rev,G.roof);

// ================= PLANTA ALTA (x WX→9.0, y 3.5→8.3 + estudio hasta y 11; vacío sobre living y escalera) =================
if(tres){
 // Cotas de planos/hall-arco/dos-opciones/plantas.py. Muros exteriores de 20 cm y tabiques de 12 y 10 cm.
 const pa=G.pa,T=S1+.004,floor=(a,b,c,d)=>slab(a,b,c,d,C1,T,M.pisoInt,M.int,M.rev,pa);
 const back=amplia?9.38:conAltura?10.34:10.42,low=(a,b,c,d)=>slab(a,b,c,d,C1,S1+.02,M.roofTop,M.int,M.rev,G.roof);
 floor(1,amplia?3.88:4.68,4.74,7.94);floor(4.74,3.88,8.18,back);
 floor(1,7.94,1.22,11);floor(1.22,10.9,3.545,11);floor(2.22,7.94,3.84,9.9);
 floor(3.84,7.94,4.74,11);floor(3.545,9.9,3.84,11);floor(4.74,back,conAltura?4.96:4.87,11);
 // Cubierta de planta baja al frente, al este y, sin altura, sobre el living.
 box(3.12,amplia?4.02:3.9,4.90,5.52,C1-.15,C1,M.rev,pa);
 if(balcon){
  // Balcón de 3,74 × 0,80 m con pared lateral de 18 cm. La visera se alinea con el parapeto del dormitorio.
  const top=visera?P2-.2:P2;
  slab(1,3.88,4.74,4.68,C1,T,M.deck,M.rev,M.rev,pa);box(1,3.88,1.2,4.68,T,top,M.rev,pa);
  if(visera)box(1,3.88,4.74,4.68,top,P2,M.anth,G.roof);
  box(1.2,3.92,4.74,3.94,S1+.05,S1+1.09,M.rail,pa,false);box(1.2,3.91,4.74,3.95,S1+1.09,S1+1.13,M.metal,pa);box(1.2,3.91,4.74,3.95,S1,S1+.05,M.metal,pa);
 }else if(!amplia)low(1,3.88,4.74,4.68);
 low(8.18,3.88,9,conAltura?11:10.42);
 if(conAltura){floor(7.96,back,8.18,11.42);floor(5.36,11.2,7.96,11.42);box(4.96,10.9,5.36,11,C1,S1,M.int,pa)}
 else low(4.87,10.42,9,11);
 const ext=(dir,c,a,b,ops,out,e)=>wall(dir,c,a,b,S1,C2,te,ops,{g:pa,out,e});
 const inner=(dir,c,a,b,ops=[],t=ti)=>wall(dir,c,a,b,S1,C2,t,ops,{g:pa});
 const leaf=(a,b,label,reverse,sense)=>[a,b,S1,S1+2.25,'d',{label,reverse,sense}];
 ext('y',WX,amplia?3.90:4.70,11.1,[[7.18,7.58,S1+1.55,S1+2.22,'v','baño oeste']],-1,[.02,.02]);
 if(!amplia){
 ext('x',4.80,1.02,4.76,[[...officeDoor,...(balcon?['p','balcón']:['v','Estudio · sur'])]],-1,[.02,0]);
 ext('y',4.86,3.90,4.70,[],-1,[.02,0]);inner('y',4.86,4.70,4.90,[],te);
 }
 ext('x',4,amplia?1.02:4.76,8.16,[[...southPA[0],'v','Dormitorio 2 · sur'],...(amplia?[[...southPA[1],'v','Dormitorio 3 · sur']]:[])],-1,[.02,.02]);
 ext('y',8.06,3.90,conAltura?11.4:10.42,amplia?[[...officeDoor,'v','Estudio · este']]:conAltura?[[...dorm3.dims,'v','Dormitorio 3 · este']]:[],1,[.02,.02]);
 const landing=revisionPB?[[4.09,4.59,S1+.40,S1+2.40,'v','pasillo PA']]:[[3.88,4.72,S1+1,5.75,'v']];
 if(conAltura){
  ext('x',11.30,4.96,8.16,[[5.33,7.80,4.05,5.75,'v']],1,[.02,.02]);
  ext('y',5.06,11.1,11.4,[],-1,[0,.02]);inner('y',5.06,10.9,11.1,[],te);
  ext('x',11,1.02,4.96,landing,1,[.02,0]);inner('x',zonesPA[2],4.84,7.96);
 }else{
  ext('x',10.32,5.04,8.16,[[...dorm3.dims,'v','Dormitorio 3 · norte']],1,[0,.02]);inner('x',10.32,4.84,5.04,[],te);
  ext('y',4.94,10.42,11.1,[],1,[0,.02]);ext('x',11,1.02,5.04,landing,1,[.02,.02]);
 }
 inner('y',4.90,amplia?4.10:4.90,amplia?9.26:10.22,[leaf(6.24,7.04,'Dormitorio 2',true,1),leaf(7.28,8.08,amplia?'Estudio':'Dormitorio 3',false,-1)]);
 inner('x',7.16,4.96,7.96);inner('x',6.94,1.22,3.72);
 inner('y',3.78,6.03,9.90,[[7.02,7.82,S1,S1+2.25,'c']]);
 inner('x',6.09,3.84,4.84,[leaf(3.98,4.80,amplia?'Dormitorio 3':'Estudio',true,1)]);
 inner('x',7.88,1.22,2.22);inner('y',2.27,7.82,9.90,[],.10);inner('x',9.85,2.32,3.72,[],.10);
 const guard=(a,b,c,d,z=S1)=>{box(a,b,c,d,z,S1+1,M.rail,pa,false);box(a-.01,b-.01,c+.01,d+.01,S1+1,S1+1.04,M.metal,pa)};
 if(conAltura)guard(4.85,back,4.89,10.9);
 const top=(a,b,c,d)=>slab(a,b,c,d,C2,S2,M.roofTop,M.int,M.rev,G.roof),edge=(a,b,c,d)=>box(a,b,c,d,S2,P2,M.rev,G.roof);
 top(1,amplia?3.88:4.68,4.74,11.12);top(4.74,3.88,8.18,conAltura?11.12:10.44);
 if(amplia){edge(1,4.08,1.2,10.92);edge(1,3.88,8.18,4.08)}
 else{edge(1,4.88,1.2,10.92);edge(1,4.68,4.74,4.88);edge(4.74,4.08,4.94,4.88);edge(4.74,3.88,8.18,4.08)}
 if(conAltura){top(4.94,11.12,8.18,11.42);edge(7.98,4.08,8.18,11.22);edge(4.94,11.22,8.18,11.42);edge(4.94,10.92,5.14,11.22);edge(1,10.92,4.94,11.12)}
 else{top(4.74,10.44,5.06,11.12);edge(7.98,4.08,8.18,10.24);edge(5.06,10.24,8.18,10.44);edge(4.86,10.24,5.06,10.92);edge(1,10.92,5.06,11.12)}
}else if(up){
 // Cotas de planos/hall-arco/pa-anterior/plantas.py. Muros exteriores de 20 cm y tabiques de 12 cm.
 const pa=G.pa,T=S1+.004,floor=(a,b,c,d,side=M.rev,bot=M.int)=>slab(a,b,c,d,C1,T,M.pisoInt,bot,side,pa);
 floor(1,3.75,2.86,4.23);floor(1,4.23,4.94,7.94);floor(4.94,3.08,8.38,conAltura?9.54:9.62);
 floor(1,7.94,1.22,11);floor(1.22,10.9,3.545,11,M.int);
 // Losa sobre el lavadero para el guardado y rellano de llegada hasta el borde del vacío.
 const landing=conAltura?5.04:5.07;floor(2.22,7.94,3.545,9.9,M.int);floor(3.545,7.94,landing,11,M.int);
 box(2.86,3.88,3.10,4.23,C1,S1,M.rev,pa);
 // Cubierta de planta baja al este del volumen alto y, sin altura, sobre el living.
 const low=(a,b,c,d)=>slab(a,b,c,d,C1,S1+.02,M.roofTop,M.int,M.rev,G.roof);
 low(8.38,3.88,9,conAltura?11:9.62);
 if(conAltura){
  floor(8.16,9.54,8.38,11.42);floor(5.36,11.2,8.16,11.42);
  box(5.04,10.9,5.36,11,C1,S1,M.int,pa);
 }else low(5.07,9.62,9,11);
 const ext=(dir,c,a,b,ops,out,e)=>wall(dir,c,a,b,S1,C2,te,ops,{g:pa,out,e});
 const inner=(dir,c,a,b,ops=[])=>wall(dir,c,a,b,S1,C2,ti,ops,{g:pa});
 const north=conAltura?11.4:9.62;
 ext('y',WX,3.77,11.1,[[6.93,7.33,S1+1.25,S1+2.25,'v','baño oeste']],-1,[.02,.02]);
 ext('x',3.87,1.02,2.84,[],-1,[.02,.02]);
 ext('y',2.74,3.77,4.25,[],1,[.02,0]);wall('x',4.35,2.64,2.84,S1,C2,te,[],{g:pa});
 ext('x',4.35,2.84,4.96,[[...officeDoor,'p','balcón']],-1,[0,0]);
 ext('y',5.06,3.10,4.25,[],-1,[.02,0]);wall('y',5.06,4.25,4.45,S1,C2,te,[],{g:pa});
 ext('x',3.20,4.96,8.36,[[...southPA[0],'v','Dormitorio 2 · sur']],-1,[.02,.02]);
 ext('y',8.26,3.10,north,conAltura?[[...dorm3.dims,'v','Dormitorio 3 · este']]:[],1,[.02,.02]);
 if(conAltura){
  // Paño alto fijo hacia el jardín. Altura del vidrio supuesta: la lámina no la acota.
  ext('x',11.30,5.16,8.36,[[5.53,8,4.05,5.75,'v']],1,[.02,.02]);
  ext('y',5.26,11.1,11.4,[],-1,[0,.02]);wall('y',5.26,10.9,11.1,S1,C2,te,[],{g:pa});
  ext('x',11,1.02,5.16,[],1,[.02,0]);
  inner('x',9.48,5.04,8.16);
 }else{
  ext('x',9.52,5.24,8.36,[[...dorm3.dims,'v','Dormitorio 3 · norte']],1,[0,.02]);wall('x',9.52,5.04,5.24,S1,C2,te,[],{g:pa});
  ext('y',5.14,9.62,11.1,[],1,[0,.02]);
  ext('x',11,1.02,5.24,[],1,[.02,.02]);
 }
 const leaf=(a,b,label,reverse,sense)=>[a,b,S1,S1+2.25,'d',{label,reverse,sense}];
 inner('y',5.10,4.45,9.54,[leaf(5.46,6.26,'Dormitorio 2',true,1),leaf(6.46,7.26,'Dormitorio 3',false,-1)]);
 inner('x',6.36,5.16,8.16);
 inner('x',6.26,1.22,4.04);
 inner('y',3.98,5.37,7.94,[leaf(6.36,7.16,'Baño PA',false,1)]);
 inner('x',5.43,3.92,5.04,[leaf(4.19,4.99,'Estudio',true,1)]);
 inner('x',7.88,1.22,3.92);
 // Guardado sobre el lavadero: Durlock de 10 cm de piso a techo, a filo con el baño. Pasillo recto de 1,00 m.
 const durlock=(dir,c,a,b,ops=[])=>wall(dir,c,a,b,S1,C2,.10,ops,{g:pa});
 durlock('y',2.27,7.94,9.9);durlock('x',9.85,2.32,4.04);
 durlock('y',3.99,7.94,9.8,[leaf(8.24,9.04,'Guardado',false,1)]);
 // Balcón de 1,85 × 1,05 m sobre el ingreso.
 slab(3.10,3.20,4.94,4.23,C1,T,M.deck,M.rev,M.rev,pa);
 box(3.12,3.3,4.92,4.0,C1-.15,C1,M.rev,pa);
 const guard=(a,b,c,d,z=S1)=>{box(a,b,c,d,z,S1+1,M.rail,pa,false);box(a-.01,b-.01,c+.01,d+.01,S1+1,S1+1.04,M.metal,pa)};
 guard(3.10,3.20,3.14,4.23);guard(3.14,3.20,4.94,3.24);
 // Baranda del vacío fijada al canto de la losa, fuera del paso.
 if(conAltura)guard(5.05,9.54,5.09,10.9);
 // Cubierta y parapetos siguen el contorno de la planta.
 const top=(a,b,c,d)=>slab(a,b,c,d,C2,S2,M.roofTop,M.int,M.rev,G.roof),edge=(a,b,c,d)=>box(a,b,c,d,S2,P2,M.rev,G.roof);
 top(1,3.75,2.86,4.23);top(1,4.23,4.94,11.12);top(4.94,3.08,8.38,conAltura?11.12:9.64);
 edge(1,3.95,1.2,10.92);edge(1,3.75,2.86,3.95);edge(2.66,3.95,2.86,4.43);edge(2.86,4.23,4.94,4.43);edge(4.94,3.28,5.14,4.43);edge(4.94,3.08,8.38,3.28);
 if(conAltura){top(5.14,11.12,8.38,11.42);edge(8.18,3.28,8.38,11.22);edge(5.14,11.22,8.38,11.42);edge(5.14,10.92,5.34,11.22);edge(1,10.92,5.14,11.12)}
 else{top(4.94,9.64,5.26,11.12);edge(8.18,3.28,8.38,9.44);edge(5.26,9.44,8.38,9.64);edge(5.06,9.44,5.26,10.92);edge(1,10.92,5.26,11.12)}
}else{
if(alt){
 // Distribuidor y estudio. El paso termina en x 7,49 y la protección ocupa 6 cm.
 slab(WX,3.5,9,7.64,C1,S1,M.pisoInt,M.int,M.rev,G.pa);
 slab(WX,7.64,7.55,8.3,C1,S1,M.pisoInt,M.int,M.rev,G.pa);
 slab(3.41,8.3,7.55,11,C1,S1,M.pisoInt,M.int,M.int,G.pa);
}else slab(WX, frontPA, 9.0, 8.3, C1, S1, M.pisoInt, M.int, M.rev, G.pa);
if (ESC2 === 'balcon') slab(WX, 8.3, 2.1, 9.3, C1, S1, M.pisoInt, M.int, M.rev, G.pa);      // rellano de llegada
if (arco) { slab(2.22, 8.3, 4.93, 9.9, C1, S1, M.pisoInt, M.int, M.int, G.pa); slab(3.545, 9.9, 4.93, 10.9, C1, S1, M.pisoInt, M.int, M.int, G.pa); }
if (BAL === 'escritorio') slab(XL, 8.3, 6.3, 8.8, C1, S1, M.pisoInt, M.int, M.rev, G.pa);
// Baño y dormitorios alineados a 7 m por eje hacia el distribuidor.
// Muro único a 3,50 m por eje. Alturas absolutas compartidas con rollers y sol.
// Estudio de 2,85 m entre caras terminadas. Dejar 52,5 cm en cada extremo.
wall('x',frontPA,WX,9,S1,C2,te,southPA.map((dims,i)=>[
 ...dims,'v','Dormitorio '+(i+2)+' · sur'
]),{g:G.pa,out:-1});
wall('y', WX, frontPA, 11.0, S1, C2, te, westBath(S1), { g: G.pa, out: -1 });
if(alt){
 const exterior={g:G.pa,out:1};
 wall('y',9,3.5,7.6,S1,C2,te,[],exterior);
 wall('x',7.6,9,voidEdge,S1,C2,te,[],{g:G.pa,out:-1});
 wall('y',voidEdge,7.6,11,S1,C2,te,[],exterior);
 wall('x',11,WX,voidEdge,S1,C2,te,[
   [...officeDoor,'v'],[6.54,7.44,S1,5.55,'d'],[7.95,9.15,4.85,5.5,'v']
 ],exterior);
 // Cierre de los cantos exteriores junto al vacío, sin losa sobre el sofá.
 box(7.55,10.9,9.65,11.1,C1,S1,M.rev,G.pa);
 box(9,7.5,9.65,7.7,C1,S1,M.rev,G.pa);
}else{
wall('y', 9.0, frontPA, 11.0, S1, C2, te, [], { g: G.pa, out: 1 });
wall('x', 11.0, WX, 9.0, S1, C2, te, [...(window.landingPlan?[[1.5,2.7,S1+.31,S1+1.11,'v','descanso']]:[]),[...officeDoor, aligned?'v':'p']], { g: G.pa, out: 1 });

}
wall('x',distribution,WX,2.78,S1,C2,ti,[[1.78,2.65,S1,S1+2.25,'c']],{g:G.pa});
wall('y',2.78,frontPA,distribution+.06,S1,C2,ti,[],{g:G.pa});
wall('x',distribution,2.78,9,S1,C2,ti,[[4.83,5.73,S1,S1+2.25,'d'],[6.00,6.90,S1,S1+2.25,'d']],{g:G.pa,open:-1.3});
wall('y',5.87,frontPA,distribution,S1,C2,ti,[],{g:G.pa});
if(aligned){
 slab(6.07,8.30,9,11,C1,S1,M.pisoInt,M.int,M.rev,G.pa);
 box(3.41,10.9,6.07,11.1,C1,S1,M.rev,G.pa);
 wall('y',6.13,8.18,11,S1,C2,ti,[],{g:G.pa});
 wall('x',8.24,6.19,7.59,S1,C2,ti,[[6.54,7.44,S1,5.6,'d']],{g:G.pa});
 wall('y',7.53,7.50,8.18,S1,C2,ti,[],{g:G.pa});
 wall('x',7.60,7.59,9,S1,C2,te,[],{g:G.pa});
 tag('archivo',()=>box(7.59,7.70,8.90,8.30,S1,C2,M.wood,G.furn));
 for(let j=0;j<3;j++)box(7.60+j*.433,8.30,8.02+j*.433,8.316,S1+.04,C2-.04,M.door,G.furn);
}else if(alt){
 wall('x',8.24,3.41,6.49,S1,C2,ti,[[3.96,4.86,S1,5.6,'d']],{g:G.pa});
 wall('y',6.43,8.30,11,S1,C2,ti,[],{g:G.pa});
}else{
slab(5.99,8.3,9,11,C1,S1,M.pisoInt,M.int,M.rev,G.pa);
wall('y',7.13,7,8.21,S1,C2,ti,[[7.13,8.03,S1,S1+2.25,'d']],{g:G.pa,open:-1.52});
wall('x',8.15,5.93,7.19,S1,C2,ti,[],{g:G.pa});
wall('y',5.99,8.15,11,S1,C2,ti,[],{g:G.pa});

}
const rail = (x1, y1, x2, y2) => { box(x1, y1, x2, y2, S1, S1 + 1.0, M.rail, G.pa, false); box(x1 - 0.01, y1 - 0.01, x2 + 0.01, y2 + 0.01, S1 + 1.0, S1 + 1.04, M.metal, G.pa); };
if (ESC2 === 'balcon') { rail(2.1, 8.29, 6.3, 8.33); rail(WX + 0.1, 9.27, 2.1, 9.33); }
else {
  rail(WX + 0.1, 8.29, compact?2.18:WX + 1.15, 8.33);                       // sobre el 1.er tramo
  const yb = BAL === 'escritorio' ? 8.8 : 8.3;
  if(alt){rail(7.49,7.64,7.55,10.9);rail(7.55,7.64,8.9,7.70)}
  else if(arco){rail(4.93,8.29,6.07,8.33);rail(4.89,8.33,4.93,10.9);rail(2.22,8.33,2.26,9.9);rail(2.26,9.86,3.545,9.9)}
  else rail(XL + 0.28, yb - 0.01, aligned?6.07:5.99, yb + 0.03);
  if (BAL === 'escritorio') tag('mueble', () => box(XL + 0.3, 8.3, 6.28, 8.75, S1 + 0.72, S1 + 0.76, M.wood, G.furn));
}
// Cerrar jambas de esquina y canto de cubierta hasta la cara exterior.
for(const [a,b] of [[1,WX-.03],[9.03,9.12]])box(a,frontPA-.12,b,frontPA,S1,C2,M.rev,G.pa);
box(1,frontPA-.12,9.12,frontPA,C2,S2,M.rev,G.roof);
slab(1.0, frontPA, 9.0, 11.0, C2, S2, M.roofTop, M.int, M.rev, G.roof);
if(alt){
 slab(9,7.5,9.75,11.1,C2,S2,M.roofTop,M.int,M.rev,G.roof);
 box(8.9,7.5,9.75,7.7,S2,P2,M.rev,G.roof);
 box(9.55,7.7,9.75,11.1,S2,P2,M.rev,G.roof);
}
[[1.0, frontPA-.1, 1.2, 11.1], [8.9, frontPA-.1, 9.1, alt?7.5:11.1], [1.0, frontPA-.12, 9.12, frontPA+.1], [1.0, 10.9, voidEdge+.1, 11.1]].forEach(q => box(q[0], q[1], q[2], q[3], S2, P2, M.rev, G.roof));
slab(1.0, 10.87, alt?9.95:9.3, 12.0, S2 - 0.05, S2 + 0.4, M.roofTop, M.anth, M.anth, G.roof);
}
// Canto de losa y cielorraso del acceso hasta la misma cara de fachada.
// En el frente alineado sobresale 1 cm de la piedra, y el cielorraso queda sólo sobre el ingreso.
const flush=!!window.flushPlan;
if(!up){
box(1.0,frontPA-(flush?.13:.12),9.12,frontPA,C1,S1,M.rev,G.pa);
box(flush?3.13:1.0,frontPA-(flush?.10:.12),flush?4.68:6.2,4.0,C1-.15,C1,M.rev,G.pa);
box(flush?3.2:1.05,frontPA-.02,flush?4.6:6.15,frontPA+.06,C1-.17,C1-.15,M.led,G.pa,false);
}
// Fachada 2. Marco en U sobre la cara exterior de los dormitorios.
if(revisionPB)tag('marcoPA',()=>{
 const a=amplia?1.02:4.76,b=8.16;
 for(const x of [a,b-.14])box(x,3.73,x+.14,3.88,S1+.02,P2,M.marcoPA,G.pa);
 box(a+.14,3.73,b-.14,3.88,P2-.14,P2,M.marcoPA,G.pa);
});
// Retorno del revestimiento en la esquina de la cochera.
box(9.03,frontPB-.12,9.12,frontPB-.03,0,2.85,acabadoCochera,G.pb);
// tanque escondido tras el parapeto
// Reserva de agua pendiente de proyecto sanitario

// ================= GALERÍA =================
box(5.36, socialN, GX - 0.05, gardenEdge-.05, 0, FL, M.pisoExt, G.gal);
if(acc)box(XC+.1,11,GX-.05,socialN,0,FL,M.pisoExt,G.gal);

slab(5.36, acc?socialN+.1:11, GX, gardenEdge, C1 - 0.2, S1, M.roofTop, M.int, M.anth, G.gal);
if(acc)slab(XC+.1,11,GX,socialN+.1,C1-.2,S1,M.roofTop,M.int,M.anth,G.gal);
[[8.95, gardenEdge-.1], [GX - 0.1, gardenEdge-.1], [GX - 0.1, 11.15]].forEach(([x, y]) => box(x - 0.06, y - 0.06, x + 0.06, y + 0.06, 0.12, C1 - 0.2, M.metal, G.gal));
// ================= TERRAZA MIRADOR (nivel planta alta, borde oeste a 3 m del lindero) =================
if(!aligned){
box(3.1, 11.0, GX, gardenEdge, S1, S1 + 0.05, M.deck, G.gal);
{ const RL = [[3.02, 11.0, 3.06, gardenEdge], [3.02, gardenEdge-.06, GX, gardenEdge], ...(ESC === 'si' ? [] : [[GX - 0.06, 11.0, GX, gardenEdge]]), [XC+.04,11,GX,11.06], [XC+.04,garageEdge,XC+.10,11], [voidEdge+.1,garageEdge,XC+.10,garageEdge+.06]];
  RL.forEach(q => { box(q[0], q[1], q[2], q[3], S1 + 0.05, S1 + 1.05, M.rail, G.gal, false); box(q[0] - 0.01, q[1] - 0.01, q[2] + 0.01, q[3] + 0.01, S1 + 1.05, S1 + 1.09, M.metal, G.gal); }); }
// opción: escalera exterior desde el jardín a la terraza, al este de la galería
if (ESC === 'si') {
  const R2 = (S1 + 0.05) / 19, x0 = GX + 0.12, rt = q => { box(q[0], q[1], q[2], q[3], S1 + 0.05, S1 + 1.05, M.rail, G.gal, false); box(q[0] - 0.01, q[1] - 0.01, q[2] + 0.01, q[3] + 0.01, S1 + 1.05, S1 + 1.09, M.metal, G.gal); };
  box(GX, 11.0, GX + 1.1, 14.45, S1 - 0.15, S1 + 0.05, M.deck, G.gal);
  for (let i = 1; i < 19; i++) { const y = 14.45 + (18 - i) * 0.27;   // 19 alzadas de 17,9 cm; el 18 pega al deck de la terraza
    tag('escalon_ext', () => box(x0, y, x0 + 0.96, y + 0.28, R2 * i - 0.05, R2 * i, M.deck, G.ext));
    [x0 - 0.02, x0 + 0.96].forEach(x => box(x, y, x + 0.04, y + 0.28, R2 * i - 0.3, R2 * i - 0.05, M.metal, G.ext));
    box(x0 + 0.96, y, x0 + 0.99, y + 0.28, R2 * i, R2 * i + 0.9, M.rail, G.ext, false); }
  [[GX + 1.0, 11.05], [GX + 1.0, 14.3], [GX + 0.05, 11.05]].forEach(([x, y]) => box(x, y, x + 0.1, y + 0.1, 0, S1 - 0.15, M.metal, G.ext));
  rt([GX + 1.04, 11.0, GX + 1.1, 14.45]); rt([GX, 11.0, GX + 1.1, 11.06]); rt([GX, 14.39, x0, 14.45]);
  // cantero bajo la parte de la escalera que queda a menos de 2,10: nadie pasa por abajo
  box(x0, 15.5, x0 + 0.96, 19.31, 0.06, 0.5, M.anth, G.ext);
  for (let y = 15.7; y < 19.2; y += 0.45) { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(r(0.25, 0.35), 0), M.leafA); m.position.set(x0 + 0.48, 0.7, -y); m.scale.y = 1.4; G.ext.add(m); }
}
// reposeras y maceteros mirando a la cordillera
[[4.0, 12.2], [4.0, alt?13.04:13.3]].forEach(([x, y]) => { box(x, y, x + 1.8, y + 0.65, S1 + 0.05, S1 + 0.35, M.wood, G.gal); box(x, y + 0.05, x + 0.5, y + 0.6, S1 + 0.35, S1 + 0.75, M.sofa, G.gal); });
box(7.5, 12.3, 9.3, 13.3, S1 + 0.05, S1 + 0.45, M.sofa, G.gal); box(9.6, 12.5, 10.4, 13.1, S1 + 0.05, S1 + 0.42, M.wood, G.gal);
[[alt?6.25:5.3, gardenEdge-.45], [10.9, gardenEdge-.45], [GX - 0.55, 13.0]].forEach(([x, y]) => { box(x - 0.25, y - 0.25, x + 0.25, y + 0.25, S1 + 0.05, S1 + 0.5, M.anth, G.gal); const m = new THREE.Mesh(new THREE.IcosahedronGeometry(0.35, 0), M.olive); m.position.set(x, S1 + 0.85, -y); m.scale.y = 1.4; G.gal.add(m); });
}

// Mantener la semilla del paisaje al retirar la vegetación de la pérgola.
for(let i=0;i<48;i++)rand();
// mesa de galería
TAG = 'mesa'; box(8.4, 12.2, 10.4, 13.2, 0.84, 0.88, M.wood, G.furn); TAG = 'mueble'; box(8.6, 12.5, 8.7, 12.9, 0.12, 0.84, M.wood, G.furn); box(10.1, 12.5, 10.2, 12.9, 0.12, 0.84, M.wood, G.furn);
TAG=null;
// ================= COCHERA (3 opciones), COMEDOR ESTE (2 opciones), TENDEDERO =================
// franja antracita al frente: alero sobre la entrada que sigue hacia la cochera
// A/B: mismo nivel visual en el canto de la casa y la cubierta de cochera.
const remateCochera=revisionPB?S1+.02:3.85;
if(revisionPB){
 // Revestimiento sobre el frente existente, sin prolongar la cubierta.
 box(1,3.82,8.24,3.88,2.75,remateCochera,M.anth,G.gal);
 box(2.98,3.84,5.05,3.87,2.735,2.75,M.led,G.gal,false);
}
box(tres?8.24:up?8.42:6.2, 3.0, 14.2, 3.5, 2.75, remateCochera, M.anth, G.gal);
if(up)box(tres?8.24:8.42,3.5,9.0,3.88,2.75,remateCochera,M.anth,G.gal);
else if(!window.flushPlan)box(6.2, 3.5, 9.0, 4.0, 2.75, 3.15, M.anth, G.gal);
box(up?8.5:6.25, 3.02, 13.65, 3.1, 2.73, 2.75, M.led, G.gal, false);
// Piezas en coordenadas de planta. La altura siempre es el tercer argumento.
const satin=std('#bdbcb6',{metalness:.35,roughness:.27}),ceramic=std('#fffdf6',{roughness:.2});
const oak=std('#d6ad80',{map:T.planks}), screen=std('#1c2327',{roughness:.88});
const linen=std('#efe4d3',{map:T.plaster}), clove=std('#995d3e'),sage=std('#877c6c');
function part(geometry,x,y,z,m,grp=G.furn){
 const obj=new THREE.Mesh(geometry,m);obj.position.set(x,z,-y);obj.castShadow=obj.receiveShadow=true;grp.add(obj);return obj;
}
function soft(x,y,z,w,d,h,m,radius=.04,grp){
 const geo=new RoundedBoxGeometry(w,h,d,radius>.03?4:2,Math.min(radius,w/2,h/2,d/2)),p=geo.attributes.position,q=geo.attributes.normal,uv=geo.attributes.uv;
 // Coordenadas de textura en metros según la cara dominante, con la veta a lo largo de la pieza.
 for(let i=0;i<p.count;i++){
  const a=Math.abs(q.getX(i)),b=Math.abs(q.getY(i)),c=Math.abs(q.getZ(i));
  let u=a>=b&&a>=c?p.getZ(i):p.getX(i),v=b>a&&b>c?p.getZ(i):p.getY(i);
  if(w>h&&w>d&&a<Math.max(b,c))[u,v]=[v,u];
  uv.setXY(i,u+x*.37+y*.61,v+z*.43);
 }
 return part(geo,x,y,z,m,grp);
}
function disk(x,y,z,r,h,m){
 return part(new THREE.CylinderGeometry(r,r,h,r>.05?40:16),x,y,z,m);
}
function oval(x,y,z,w,d,h,m){
 const o=part(new THREE.SphereGeometry(1,32,20),x,y,z,m);o.scale.set(w/2,h/2,d/2);return o;
}
function tap(x,y,z,dir=1){
 disk(x,y,z+.085,.016,.17,satin);soft(x+.06*dir,y,z+.165,.15,.025,.025,satin,.006);
}
function basin(x,y,z,w,d){
 soft(x,y,z+.01,w,d,.06,ceramic,.025);
 soft(x,y,z+.041,w-.065,d-.07,.008,std('#b0b6b1'),.003);disk(x,y,z+.048,.025,.006,satin);
}
function bathroom(level,centers,showerY,sinkX,sinkY){
 const separate=compact&&level===FL;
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
 if(separate){
  // Mesada al sur, grifería de pared y espejo con borde iluminado.
  tag('vanitory',()=>box(1.27,11.10,2.27,11.45,level+.80,level+.85,ceramic,F));
  for(const h of [.445,.685])soft(1.77,11.27,level+h,.98,.34,.226,oak,.009);
  basin(1.77,11.29,level+.87,.56,.255);
  soft(1.77,11.21,level+1.055,.027,.22,.027,satin,.007);
  disk(1.77,11.31,level+1.03,.014,.065,satin);
  soft(1.77,11.136,level+1.67,.974,.017,1.074,std('#acbdbc',{metalness:.34,roughness:.12}),.008);
 }else{
 soft(sinkX,sinkY,level+.57,.36,.61,.47,oak);
 basin(sinkX,sinkY,level+.81,.375,.62);
 const sign=sinkX>2?-1:1;
 tap(sinkX-sign*.14,sinkY,level+.85,sign);
 soft(sinkX-sign*.18,sinkY,level+1.44,.02,.6,.87,std('#a5b8b8',{metalness:.22}),.009);
 }
 if(!showerY)return;
 const dir=level===FL?1:-1;
 const end=level===S1?2.72:2.84;
 box(1.22,showerY,end,showerY+dir*(separate?.85:.92),level,level+.034,M.pisoExt,G.furn);
 fill('x',showerY,1.22,end,level+.034,level+2.04,.06,'mampara',G.furn);
 box(1.22,showerY,end,showerY+.02,level+2.04,level+2.07,M.metal,G.furn);
 box(1.23,showerY,1.25,showerY+.02,level,level+2.05,M.metal,G.furn);
 if(separate){
  // Grifería en el testero para dejar libre la ventana alta lateral.
  disk(1.74,14.66,level+1.48,.015,1.27,M.metal);
  soft(1.74,14.49,level+2.11,.03,.38,.035,M.metal);
  disk(1.74,14.32,level+2.07,.123,.04,M.metal);
  disk(1.55,14.31,level+.036,.052,.006,satin);
  return;
 }
 const y=showerY+dir*.5;
 disk(1.28,y,level+1.48,.015,1.27,M.metal);
 soft(1.45,y,level+2.11,.38,.03,.035,M.metal);
 disk(1.63,y,level+2.07,.123,.04,M.metal);
 disk(1.55,y,level+.036,.052,.006,satin);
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
const tvMaterial=screen.clone();
function placedFurniture(dx,dn){
 const at=fn=>(x,n,...args)=>fn(x+dx,n+dn,...args);
 return {soft:at(soft),oval:at(oval),disk:at(disk),
   box:(x,n,u,v,...args)=>box(x+dx,n+dn,u+dx,v+dn,...args),
   part:(g,x,n,...args)=>part(g,x+dx,n+dn,...args)};
}
function living(){
 // Con el arco la TV va en el tabique del distribuidor y el living mira al oeste.
 // En Acceso el sofá mide 2,30 m y queda a 1,17 m del ventanal.
 const X=arco?x=>(acc?15.795:15.755)-x:x=>x,turn=arco?-1:1,long=acc?2.30/2.12:1,Y=acc?y=>8.89+(y-9.2)*long:y=>y;
 if(arco){
 // Con el acceso retranqueado la TV ocupa el muro de 1,85 y deja libre el paso privado.
 // Ahí apoya directamente sobre la piedra.
 const px=acc?-.205:0,ty=acc?-.56:0;
 if(!acc){
 box(4.93,8.40,5.11,10.15,.15,2.15,M.wood,G.furn);
 for(let j=0;j<24;j++)soft(5.133,8.44+.073*j,1.14,.04,.054,1.98,oak,.005);
 }
 soft(5.205+px,9.49+ty,1.34,.075,1.56,.90,M.metal,.019);
 soft(5.248+px,9.49+ty,1.34,.014,1.51,.856,tvMaterial,.006);
 if(!acc)soft(5.15,9.49,.48,.38,2.09,.25,oak,.02);
 }else{
 const {soft,box}=placedFurniture(alt?-.55:0,0);
 // Sofá frente al muro este. El respaldo deja 1,02 m hasta las sillas.
 box(11.52,8.16,11.70,10.4,.15,2.93,M.wood,G.furn);
 for(let j=0;j<30;j++)soft(11.497,8.20+.073*j,1.54,.04,.054,2.77,oak,.005);
 soft(11.425,9.26,1.34,.075,1.56,.90,M.metal,.019);
 soft(11.382,9.26,1.34,.014,1.51,.856,tvMaterial,.006);
 soft(11.48,9.26,.48,.38,2.09,.25,oak,.02);
 }
 if(arco)box(5.35,acc?7.95:8.40,8.0,acc?9.85:10.20,FL,FL+.018,M.rug,G.furn);
 else box(7.75,8.16,10.94,10.24,FL,FL+.018,M.rug,G.furn);
 soft(X(8.165),Y(9.2),.365,.95,2.12*long,.31,sage,.082);
 soft(X(7.79),Y(9.2),.71,.19,2.1*long,.71,sage,.085);
 for(const y of [8.56,9.2,9.84]){
  soft(X(8.26),Y(y),.56,.75,.62*long,.187,linen,.078);
  soft(X(7.96),Y(y),.858,.225,.61*long,.497,linen,.09).rotation.z=-.16*turn;
 }
 for(const y of [8.21,10.19])soft(X(8.16),Y(y),.63,.92,.125,.43,sage,.05);
 for(const y of [8.48,9.95])soft(X(8.23),Y(y),.824,.204,.406,.413,y>9?clove:sage,.082).rotation.z=-.34*turn;
 disk(X(9.54),acc?9.07:9.17,.494,.43,.077,oak);disk(X(9.54),acc?9.07:9.17,.331,.154,.34,M.anth);
 disk(X(9.62),acc?9.19:9.29,.61,.058,.16,ceramic);
 soft(acc?X(9.40):9.45,acc?8.95:9.06,.55,.21,.29,.035,sage);

}
function dining(){
 for(const y of [diningN-.56,diningN,diningN+.56])for(const i of [-1,1]){
  chair(diningX+i*.685,y,FL,i<0?Math.PI:0);
  disk(diningX+i*.247,y,.94,.122,.012,ceramic);
  disk(diningX+i*.158,y+.14,.992,.034,.124,M.rail);
 }
 for(const x of [8.7,9.4,10.1])for(const i of [-1,1]){
  chair(x,12.7+i*.754,FL,i*Math.PI/2);
  disk(x,12.7+i*.284,.89,.114,.018,ceramic);
 }
 // Sólo C6b lleva las tres campanas: cuelgan del cielorraso de la doble altura.
 if(!compact) for(const y of [8.68,9.24,9.80]){
  disk(5.77,y,(2.18+C2)/2,.009,C2-2.18,M.metal);
  part(new THREE.CylinderGeometry(.065,.167,.186,24),5.77,y,2.16,oak);
  disk(5.77,y,2.07,.14,.01,M.led);
 }
}

const post = (x, y, h = 2.85, m = M.anth, s = 0.15) => box(x - s, y - s, x + s, y + s, 0, h, m, G.gal);
// comedor ampliado hacia el este, alineado con la cocina en y7.6 (sin quiebre en L), con paño a la galería
slab(9.0, 7.6, XC, 11.0, 0, FL, M.pisoInt, M.int, M.rev, G.pb);
wall('x', 7.6, 9.0, XC, 0, C1, te,
 revisionPB || COC === 'bahia' || LAV !== 'placard' ? [] : [[9.15, Math.min(XC, 11.85) - 0.1, FL, 2.75, 'p']], { out: -1, skin: acabadoCochera });
wall('y',XC,7.6,socialN,0,C1,te,[],{out:1});
wall('x', socialN, 9.0, XC, 0, C1, te, [[9.15, XC - 0.15, FL, 2.75, 'p']], { out: 1 });
// Retorno transitable sobre el living, enrasado con el deck principal.
slab(alt?9.55:9,7.6,XC+.1,11,C1,S1,M.roofTop,M.int,alt?M.int:M.anth,G.gal);
if(!aligned)box(voidEdge+.1,garageEdge,XC+.1,11,S1,S1+.05,M.deck,G.gal);
// tendedero al aire libre: piso + listones en los lados dados ('s' sur, 'e' este)
function tend(x1, y1, x2, y2, sides) {
  box(x1, y1, x2, y2, 0, 0.06, M.walk, G.ext);
  const L = [];
  if (sides.includes('s')) for (let x = x1 + 0.1; x < x2; x += 0.12) L.push([x, y1 + 0.05, 1.0, 0.05, 0.05, 2.0]);
  if (sides.includes('e')) for (let y = y1 + 0.1; y < y2; y += 0.12) L.push([x2 - 0.05, y, 1.0, 0.05, 0.05, 2.0]);
  inst(L, M.slat, G.ext);
}
// patio-tendedero (reglamento 3.14: ≥4,5 m², lado ≥1,75 m, hasta 50% semicubierto): techo a medias, pérgola o descubierto, con sogas
function tendPatio(x1, y1, x2, y2, sides, half, zc) {
  tend(x1, y1, x2, y2, sides);
  const along = x2 - x1 >= y2 - y1;
  for (let i = 1; i <= 3; i++) { const t = i / 4; if (along) { const y = y1 + (y2 - y1) * t; box(x1 + 0.15, y, x2 - 0.15, y + 0.012, 2.12, 2.132, M.dark, G.ext, false); } else { const x = x1 + (x2 - x1) * t; box(x, y1 + 0.15, x + 0.012, y2 - 0.15, 2.12, 2.132, M.dark, G.ext, false); } }
  if (PAT === 'medio') { const xm = (x1 + x2) / 2, ym = (y1 + y2) / 2, c = { n: [x1, ym, x2, y2], s: [x1, y1, x2, ym], e: [xm, y1, x2, y2], w: [x1, y1, xm, y2] }[half]; box(c[0], c[1], c[2], c[3], zc, zc + 0.15, M.anth, G.gal); }
  if (PAT === 'perg') { const L = []; if (along) for (let x = x1 + 0.15; x < x2; x += 0.3) L.push([x, (y1 + y2) / 2, zc + 0.07, 0.06, y2 - y1, 0.14]); else for (let y = y1 + 0.15; y < y2; y += 0.3) L.push([(x1 + x2) / 2, y, zc + 0.07, x2 - x1, 0.06, 0.14]); inst(L, M.perg, G.gal); }
}
function plants(x1, y1, x2, y2) { box(x1, y1, x2, y2, 0.06, 0.5, M.anth, G.ext); const lx = x2 - x1 > y2 - y1; for (let u = 0.3; u < (lx ? x2 - x1 : y2 - y1) - 0.1; u += 0.5) { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(r(0.3, 0.42), 0), M.leafA); m.position.set(lx ? x1 + u : (x1 + x2) / 2, 0.85, -(lx ? (y1 + y2) / 2 : y1 + u)); m.scale.y = 1.8; m.castShadow = true; G.ext.add(m); } };
const LBX = [];   // etiquetas que dependen de la opción
LBX.push(['Lavandería',2.73,9.04,1]);
// lavandería adelante, junto a la cocina (opción frente): x9→11.85, y5.8→7.6, puerta desde la cocina y al patio-tendedero
if (LAV === 'frente') {
  slab(9.0, 5.8, 11.85, 7.6, 0, FL, M.pisoInt, M.int, M.rev, G.pb);
  wall('x', 5.8, 9.0, 11.85, 0, C1, te, [[9.3, 10.3, 1.2, 2.3, 'v'], [10.6, 11.45, FL, 2.3, 'D']], { out: -1 });
  if (XC < 11.75) wall('x', 7.6, XC, 11.85, 0, C1, te, [], { out: -1 });
  wall('y', 11.85, 5.8, 7.6, 0, C1, te, [[6.3, 7.2, 1.6, 2.3, 'v']], { out: 1 });
  slab(9.0, 5.7, 11.95, 7.6, C1, S1 + 0.1, M.roofTop, M.int, M.anth, G.roof);
  LBX.push(['Lavandería', 10.5, 6.7, 1]);
}
let luzCoch;
if (COC === 'bahia') {
  // A/B cierran ambas plazas en el eje 7,60. Las anteriores conservan el escalón de un metro.
  box(9.0, 3.5, 13.7, 7.6, 2.85, remateCochera, M.anth, G.gal);
  if(!revisionPB)box(XC+.1, 7.6, 13.7, garageEdge, 2.85, remateCochera, M.anth, G.gal);
  // Completar la franja superior sin bajar el cielorraso del living.
  if(!revisionPB)box(voidEdge+.1,7.6,XC+.1,garageEdge,S1,3.85,M.anth,G.gal);
  box(13.7, 3.0, 14.2, garageEdge, 2.85, remateCochera, M.anth, G.gal);
  [3.25, garageEdge-.20].forEach(y => post(13.95, y));
  box(9.1, -lotDY, 14.1, 3.0-lotDY, 0, 0.05, M.walk, G.ext);
  box(9.0, 3.0-lotDY, lotDY?14.1:13.7, 7.6, 0, 0.06, M.walk, G.ext);
  if(!revisionPB)box(XC, 7.6, 13.7, 8.6, 0, 0.06, M.walk, G.ext);
  // El fondo de la cochera llega al muro este del estar y cierra el tendedero.
  const patioW=XC+.1;
  const inicio=revisionPB?7.70:8.80, fondo=revisionPB?11.40:11;
  box(XC,inicio-.20,14.1,inicio,0,revisionPB?2:2.85,acabadoCochera,G.gal);
  if(revisionPB){
    // Faldón liviano suspendido del lado cochera, separado del cierre de 2 m (art. 3.14).
    // Solape vertical y retorno en el poste para cortar las visuales oblicuas.
    box(XC-.04,inicio-.26,14.10,inicio-.22,1.96,2.85,acabadoCochera,G.gal);
    box(14.06,inicio-.22,14.10,inicio-.20,1.96,2.85,acabadoCochera,G.gal);
    // Luz rasante sobre el revoque y dos líneas empotradas sobre las plazas.
    for(const x of [10.63,12.98]){
      box(x-.56,7.15,x+.56,7.19,2.842,2.85,M.led,G.gal,false);
      box(x-.02,4.05,x+.02,6.58,2.842,2.85,M.led,G.gal,false);
    }
  }else box(9.6, 4.0, 13.2, 7.3, 2.83, 2.85, M.led, G.gal, false);
  const carY=(revisionPB?3.04:3.15)-.6*lotDY;
  car(9.73,carY,0);car(12.08,carY,1);
  // Patio descubierto tras cochera. Dos cierres de 5 cm y dos muros existentes.
  box(patioW,inicio,14.10,fondo,0,.06,M.pisoExt,G.ext);
  box(12.80,fondo,14.12,12.38,0,FL,M.pisoExt,G.ext);
  const panel=(a,b,c,d)=>box(a,b,c,d,.06,2,M.anth,G.ext);
  panel(14.05,inicio,14.10,fondo);
  panel(patioW,fondo-.05,12.962,fondo);
  panel(13.938,fondo-.05,14.05,fondo);
  box(11.97,fondo-.11,13.98,fondo-.05,1.96,2,M.aber,G.ext);
  fill('x',fondo-.025,12.962,13.938,.06,2,.05,'c',G.ext,0,'patio');
  // Cuatro sogas y soportes hacia el fondo del patio.
  const cuerdas=revisionPB?9.60:8.95;
  for(const x of [patioW,14.00])box(x,cuerdas,x+.05,cuerdas+.61,1.75,1.82,M.aber,G.ext);
  for(let i=0;i<4;i++){
   const y=cuerdas+.07+.15*i;
   box(patioW+.05,y,14,y+.009,1.78,1.789,M.white,G.ext);
  }
  // Rejilla de piso.
  box(12.09,10.48,12.27,10.66,.06,.064,M.metal,G.ext);
  for(let i=0;i<6;i++)box(12.10,10.49+i*.028,12.26,10.50+i*.028,.064,.066,M.aber,G.ext);
  LBX.push(['Tendedero',12.98,(inicio+fondo)/2,1]);
  LBX.push(['Cochera', 11.6, 5.4, 1]); luzCoch = [11.4, 5.5, 2.5];
} else {
  // 1 y 2: el frente bajo la franja (x9→11.85, y3.5→7.6), cerrado con listones:
  // ext = tendedero; placard = patio de luz de cocina y comedor; frente = lavandería + patio-tendedero
  if (LAV === 'ext') { tendPatio(9.0, 3.5, 11.85, 7.6, 'se', 'n', 2.4); LBX.push(['Tendedero', 10.4, 5.6, 1]); }
  else if (LAV === 'frente') { tendPatio(9.0, 3.5, 11.85, 5.8, 'se', 'n', 2.4); LBX.push(['Patio-tendedero', 10.4, 4.6, 1]); }
  else { tend(9.0, 3.5, 11.85, 7.6, 'se'); plants(9.3, 4.6, 9.9, 7.2); LBX.push(['Patio de luz', 10.6, 5.6, 1]); }
  if (XC < 11.85) box(XC + 0.1, 7.6, 11.85, 11.0, 0, 0.05, M.walk, G.ext);
  if (COC === 'este') {
    // 1: dos autos lado a lado al fondo (y5.4→11): uno bajo techo (x11.9→14.2) y otro bajo pérgola metálica sin techo, h 2,5, en el retiro este
    box(11.9, 5.4, 14.2, 11.0, 2.85, 3.35, M.anth, G.gal);
    [[12.05, 5.55], [12.05, 10.85], [14.05, 5.55], [14.05, 10.85]].forEach(([x, y]) => post(x, y));
    box(11.9, 0, 17.0, 11.0, 0, 0.055, M.walk, G.ext);
    [[16.9, 5.5], [16.9, 10.9]].forEach(([x, y]) => post(x, y, 2.5, M.metal, 0.06));
    box(16.84, 5.4, 16.96, 11.0, 2.32, 2.5, M.metal, G.gal);
    { const L = []; for (let y = 5.6; y < 11.0; y += 0.4) L.push([15.55, y, 2.45, 2.7, 0.06, 0.1]); inst(L, M.metal, G.gal); }
    box(12.4, 5.6, 13.8, 10.8, 2.83, 2.85, M.led, G.gal, false);
    car(12.25, 6.45, 0); car(14.75, 6.45, 1);
    LBX.push(['Cochera', 14.4, 8.4, 1]); luzCoch = [13.0, 8.2, 2.6];
  } else {
    // 2: en tándem, franja de 2,3 m (x11.9→14.2) desde el frente hasta y12.6; muro de piedra al oeste
    box(11.9, 3.5, 14.2, 12.6, 2.85, 3.35, M.anth, G.gal);
    [3.25, 7.9, 12.45].forEach(y => post(14.05, y));
    box(11.85, 7.6, 12.05, 12.6, 0, 2.85, M.piedra, G.gal);
    box(11.9, 0, 14.2, 12.6, 0, 0.055, M.walk, G.ext);
    box(12.6, 4.0, 13.6, 12.2, 2.83, 2.85, M.led, G.gal, false);
    car(12.2, 3.15, 0); car(12.2, 7.95, 1);
    LBX.push(['Cochera en tándem', 13.05, 8.0, 1]); luzCoch = [13.05, 8.0, 2.6];
  }
}

// ================= PILETA, SENDEROS, TERRENO =================
const lotMeshes=[],lotBoxes=[];let lotMark=[G.ext.children.length,GEO.box.length];
const lotEnd=()=>{lotMeshes.push(...G.ext.children.slice(lotMark[0]));lotBoxes.push(...GEO.box.slice(lotMark[1]))};
box(7.6, 25.0, 13.4, 25.8, 0, 0.08, M.pisoExt, G.ext); box(7.6, 20.2, 13.4, 21.0, 0, 0.08, M.pisoExt, G.ext);
box(7.6, 21.0, 8.2, 25.0, 0, 0.08, M.pisoExt, G.ext); box(12.8, 21.0, 13.4, 25.0, 0, 0.08, M.pisoExt, G.ext);
box(8.2, 21.0, 12.8, 25.0, -1.4, -0.06, M.poolIn, G.ext, false);
box(8.2, 21.0, 12.8, 25.0, -0.06, 0.05, M.water, G.ext, false);
for (let y = 18.5; y < 20.2; y += 0.6) box(9.5, y, 10.5, y + 0.4, 0, 0.05, M.pisoExt, G.ext);
for (let y = 0.3; y < 4.0; y += 0.7) box(3.4, y, 4.4, y + 0.45, 0, 0.05, M.walk, G.ext);
box(0, 0, 17.21, 30.38, 0, 0.03, M.grass, G.ext, false);

// Maqueta. La vereda se representa en planta, sin perfil altimétrico.
box(0,-4,17.21,30.38,-.52,0,std('#ded6c7'),G.ext);
for(let i=0;i<18;i++) box(i,-2,Math.min(i+.99,17.21),0,0,.04,M.walk,G.ext);
for(let [a,b] of [[0,3.4],[4.4,9.1],[14.1,17.21]]) box(a,-4,b,-2,0,.03,M.grass,G.ext);
for(let [a,b] of [[3.4,4.4],[9.1,14.1]]) box(a,-4,b,-2,0,.04,M.walk,G.ext);
for (let x of [.3,16.91]){
 box(x-.14,3,x+.14,30.2,0,2,M.hedge,G.ext);
 box(x-.14,0,x+.14,3,0,.85,M.hedge,G.ext);
}
box(.3,29.93,16.91,30.21,0,2,M.hedge,G.ext);
lotEnd();
// Veredín en los laterales expuestos
for(let q of [[.5,4,1,19.18],[1,18.68,5.88,19.18],[5.38,14.4,5.88,18.68]])
 box(...q,.03,.075,M.walk,G.ext);

// canteros antracita al pie de la piedra, con plantas de hoja grande
[[1.0, 2.9], [5.0, 8.9]].forEach(([a, b]) => {
  const back=Math.min(3.95,frontPB-.12); // el cantero termina en la cara de la piedra
  box(a, 3.25, b, back, 0, 0.45, M.anth, G.ext); box(a + 0.05, 3.3, b - 0.05, back-.05, 0.45, 0.47, M.dry, G.ext);
  for (let x = a + 0.3; x < b - 0.1; x += 0.45) { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(r(0.28, 0.4), 0), rand() < .5 ? M.leafA : M.vine); m.position.set(x + r(-.1, .1), r(0.75, 1.0), -r(3.45, 3.75)+(back<3.9?.22:0)); m.scale.set(back<3.9?.7:1, r(1.6, 2.4), back<3.9?.45:.8); if(a===5){m.position.y=.61;m.scale.y=.85;if(revisionPB){m.position.z=-3.62;m.scale.set(.82,1.05,.45)}} m.rotation.y = r(0, 3); m.castShadow = true; G.ext.add(m); }
});

// ---------- árboles ----------
lotMark=[G.ext.children.length,GEO.box.length];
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
lotEnd();
const shade=document.createElement('canvas');shade.width=shade.height=768;
const pen=shade.getContext('2d');
pen.filter='blur(16px)';pen.fillStyle='#000';pen.fillRect(107,88,554,592);
const drop=new THREE.Mesh(new THREE.PlaneGeometry(24,44.6),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(shade),transparent:true,opacity:.34,depthWrite:false}));
drop.rotation.x=-Math.PI/2;drop.position.set(8.9,-.55,-13);S.add(drop);

// ---------- muebles ----------
const F = G.furn;
// artefactos de baño: inodoro con mochila contra el muro oeste, ducha = receptáculo + mampara de vidrio, lavatorio con mueble
const inodoro = (y0, z0) => tag('inodoro', () => { box(WX + 0.1, y0, WX + 0.8, y0 + 0.4, z0, z0 + 0.42, M.white, F); box(WX + 0.1, y0 - 0.05, WX + 0.3, y0 + 0.45, z0 + 0.42, z0 + 0.82, M.white, F); });
const ducha = (x1, y1, x2, y2, z0, mx, my2) => { tag('ducha', () => box(x1, y1, x2, y2, z0, z0 + 0.06, M.white, F)); box(mx - 0.02, y1, mx, my2, z0 + 0.06, z0 + 2.0, M.glass, F, false); };
const lavat = (x1, y1, x2, y2, z0) => tag('lavatorio', () => { box(x1, y1, x2, y2, z0, z0 + 0.78, M.wood, F); box(x1, y1, x2, y2, z0 + 0.78, z0 + 0.88, M.white, F); });
// En A/B el lateral de la cocina está en x=5,30. Torre al final del retorno.
const torreAB={x:5.30,frente:5.90,inicio:5.08,fin:5.73};
const finRetorno=revisionPB?torreAB.inicio:5.73;
// Cocina integrada con anafe contra la pared sur.
{
 const {box,soft,disk,oval,part}=placedFurniture(0,shift);
tag('mesada',()=>{
 // Con el arco la cocina mide 3,60 y la mesada vuelve 1,10 m contra el hall.
 const west=arco?5.30:5.55;
 box(west,4.1,7.90,4.67,FL,1.03,M.anth,F);
 box(west,4.1,7.90,4.70,1.03,1.07,M.top,F);
 if(arco){box(5.30,4.67,5.87,finRetorno,FL,1.03,M.anth,F);box(5.30,4.70,5.90,finRetorno,1.03,1.07,M.top,F)}
});
// Heladera doble de 91 cm en reserva de 100 cm contra la cochera.
tag('heladera',()=>box(7.925,4.12,8.835,4.79,FL,2.04,M.steel,F));
for(const x of [8.151,8.609]){
 soft(x,4.815,1.11,.45,.06,1.85,M.steel,.012);
 soft(x+(x<8.38?.18:-.18),4.864,1.24,.024,.04,.87,M.aber,.006);
}
}
// Fachada 2. Pantalla centrada sobre la ventana, entre jardinera y dintel.
if(revisionPB)tag('celosia',()=>{
 const centro=(kitchenWindow[0]+kitchenWindow[1])/2;
 for(let i=0;i<16;i++){
  const x=centro+(i-7.5)*.14;
  box(x-.0175,3.31,x+.0175,3.405,.50,2.72,M.slat,G.gal).rotation.y=.30;
 }
 for(const h of [.47,2.72])box(centro-1.11,3.30,centro+1.11,3.418,h,h+.03,M.anth,G.gal);
});
else
tag('celosia',()=>{
 for(let i=0;i<18;i++){
  const x=6.25+i*.15;
  box(x-.025,3.07,x+.025,3.17,0,2.75,M.slat,G.gal).rotation.y=.18;
 }
});
if(arco)tag('isla',()=>{
 // Desayunador de 1,90 × 0,80 contra el tabique del hall.
 box(5.30,5.86,7.05,6.38,FL,1.03,oak,F);
 box(5.30,5.82,7.20,6.62,1.03,1.07,M.top,F);
 soft(7.15,6.20,.59,.059,.76,.88,M.top,.008);
 for(let i=0;i<19;i++)soft(5.36+i*.088,6.39,.59,.061,.028,.88,oak,.005);
});
else tag('isla',()=>{
 box(6.23,5.90,7.83,6.46,FL,1.03,oak,F);
 box(6.18,5.86,7.88,6.74,1.03,1.07,M.top,F);
 for(const x of [6.21,7.85])soft(x,6.30,.59,.059,.87,.88,M.top,.008);
 for(let i=0;i<18;i++)soft(6.28+i*.088,6.47,.59,.061,.028,.88,oak,.005);
});
for(const x of arco?[5.85,6.65]:[6.65,7.41]){
 for(const dx of [-.145,.145])for(const dy of [-.125,.125])disk(x+dx,6.79+dy,.46,.017,.62,M.anth);
 soft(x,6.79,.802,.435,.39,.1,linen,.046);
 soft(x,6.956,.94,.44,.069,.29,sage,.033);
 soft(x,6.666,.376,.33,.026,.028,satin);
 disk(x,6.26,2.74,.008,.82,M.anth);
 part(new THREE.CylinderGeometry(.057,.165,.172,32),x,6.26,2.32,M.anth);
 disk(x,6.26,2.23,.146,.012,M.led);
}

// comedor: mesa norte-sur para 6, sillas a los costados
tag('mesa',()=>box(diningX-.44,diningN-.86,diningX+.44,diningN+.86,.88,.93,oak,F));
for(const n of [diningN-.71,diningN+.60])box(diningX-.29,n,diningX+.29,n+.10,FL,.88,oak,F);
// Dormitorio y dos frentes abiertos de 2,50 m.
if(compact){
 // Entre caras interiores x 1,22–5,16 e y 14,84–18,11.
 tag('cama',()=>box(1.92,16.01,3.92,18.01,FL,.60,M.bed,F));
 for(const x of [1.38,4.01])tag('mesa_luz',()=>box(x,17.65,x+.45,18.04,.36,.64,oak,F));
 tag('mueble_tv',()=>box(2.32,14.84,3.52,15.09,.43,.65,oak,F));
 box(2.36,14.86,3.48,14.91,.98,1.62,screen,F);
 box(1.66,15.52,4.18,17.45,FL,FL+.009,M.rug,F);
}else{
tag('cama',()=>box(1.93,14.84,3.53,16.84,FL,.60,M.bed,F));
for(const x of [1.4,3.55])tag('mesa_luz',()=>box(x,14.84,x+(x>3?.27:.46),15.3,FL,.6,oak,F));
box(1.95,16.97,3.51,17.82,FL,FL+.01,M.rug,F);
}
for(const sign of [1,-1]){
 const x=sign===1?3.26:4.86;
 const panel=(n,h,w,d,z,m=oak,offset=0)=>soft(x+offset*sign,n,h,w,d,z,m,.005);
 tag('placard_c',()=>box(x-.30,12.22,x+.30,14.72,FL,.23,oak,F));
 panel(13.47,1.39,.022,2.50,2.48,oak,-.285);
 for(const h of [2.24,2.62])panel(13.47,h,.60,2.50,.037);
 for(let i=0;i<5;i++)panel(12.235+i*.6175,1.40,.60,.024,2.46);
 for(let j=0;j<4;j++){
  const n=12.544+j*.6175;
  panel(n,2.211,.017,.57,.014,M.led,.25);
  panel(n,2.408,.40,.47,.28,linen);
  if(j===(sign>0?0:3)){
   for(let i=0;i<4;i++)panel(n,.34+i*.21,.565,.566,.196,oak);
   for(let i=0;i<3;i++){
    panel(n,1.075+i*.375,.58,.59,.024);
    for(let q=0;q<3;q++)panel(n,1.136+i*.375+q*.082,.43,.39,.079,[linen,ceramic,sage][q]);
   }
  }else{
   panel(n,2.04,.024,.58,.026,satin);
   for(let i=0;i<6;i++){
    const pos=n-.224+i*.089,sz=.84+.12*((i+j)%4);
    panel(pos,1.91-sz/2,.416,.081,sz,[linen,sage,ceramic,clove][(j+i)%4]);
    panel(pos,1.99,.017,.014,.135,satin);
   }
   panel(n,.49,.58,.59,.023);
   for(const t of [-.10,.10])oval(x,n+t,.304,.28,.133,.134,linen);
  }
 }
}
// La torre se carga desde el sur. La pileta se usa desde el lado alto.
if(acc){
 // Mesada de 0,70 × 1,66 contra la escalera: lavarropas al sur y pileta al norte.
 tag('lavarropas',()=>box(2.36,8.24,2.98,8.86,FL,FL+.84,M.white,F));
 box(2.36,8.86,2.98,9.76,FL,.99,oak,F);
 box(2.34,8.12,3.04,9.78,.99,1.03,M.top,F);
}else if(arco){
 // Mesada de 1,30 × 0,80 con pileta y lavarropas, contra la fachada norte.
 tag('lavarropas',()=>box(2.97,10.22,3.60,10.88,FL,FL+.86,M.white,F));
 box(2.36,10.12,2.95,10.88,FL,.90,oak,F);
 box(2.34,10.10,3.64,10.90,.90,.94,M.top,F);
}else{
tag('lavarropas',()=>box(2.45,9.53,3.05,10.18,FL,FL+(compact?.86:1.72),M.white,F));
box(1.76,8.93,2.24,9.42,FL,.984,oak,F);
}

// Placares, escritorios, estantes del guardado y baño girado de las plantas altas nuevas.
function equiparPA(){
 for(const [a,b,front,dir] of [[5.70,6.30,5.70,-1],[6.42,7.02,7.02,1]]){
  tag('placard_c',()=>box(6.51,a,8.01,b,S1,C2,M.wood,F));
  for(const x of [6.885,7.635]){
   soft(x,front+dir*.011,S1+1.08,.74,.02,2.10,oak,.005,F);soft(x,front+dir*.011,S1+2.39,.74,.02,.49,oak,.005,F);
   soft(x+(x<7?.31:-.31),front+dir*.024,S1+1.08,.022,.009,.42,M.aber,.004,F);
  }
 }
 const desk=(a,b,c,d,x,y)=>{
  tag('escritorio',()=>box(a,b,c,d,S1+.70,S1+.75,oak,F));
  if(c-a<d-b)for(const n of [b+.02,d-.07])box(a,n,c-.01,n+.05,S1,S1+.70,oak,F);
  else for(const e of [a+.02,c-.07])box(e,b,e+.05,d-.01,S1,S1+.70,oak,F);
  disk(x,y,S1+.45,.17,.08,sage);disk(x,y,S1+.20,.045,.40,screen);
 };
 desk(5.16,4.14,5.66,5.16,5.87,4.84);
 if(conAltura)desk(5.16,7.87,6.09,8.34,5.62,7.64);else desk(5.16,7.56,5.66,8.58,5.87,7.88);
 // Estantes en L de 40 y 35 cm. El tramo bajo queda libre para valijas y aspiradora.
 tag('guardado',()=>{for(const z of [.55,.97,1.39,1.81,2.23]){box(2.32,7.94,2.72,9.80,S1+z,S1+z+.03,oak,F);box(2.72,9.45,3.94,9.80,S1+z,S1+z+.03,oak,F)}});
 for(let i=0;i<4;i++){
  const z=S1+.58+i*.42;
  for(let j=0;j<4;j++)if((i+j)%4!==3)soft(2.51,8.20+j*.42,z+.13,.31,.34,.26,[linen,sage,ceramic,clove][(i*2+j)%4],.02,F);
  for(let j=0;j<3;j++)if((i+j)%3!==2)for(let q=0;q<3;q++)soft(2.98+j*.36,9.62,z+.04+q*.078,.29,.27,.072,[ceramic,linen,sage][(q+j)%3],.02,F);
 }
 soft(2.55,8.42,S1+.22,.42,.62,.42,screen,.05,F);soft(3.30,9.60,S1+.19,.56,.30,.36,clove,.05,F);
 // Sanitarios contra la franja de la escalera y ducha al oeste, a todo el ancho.
 const z=S1;
 for(const [x,bidet] of [[2.37,false],[3.07,true]]){
  const y=bidet?7.51:7.46;
  oval(x,y+.03,z+.19,.3,.43,.36,ceramic);oval(x,y,z+.34,.38,bidet?.53:.58,.2,ceramic);
  oval(x,y-.035,z+.42,.277,.39,.054,bidet?satin:ceramic);
  if(bidet){disk(x,7.73,z+.503,.016,.17,satin);soft(x,7.67,z+.583,.025,.15,.025,satin,.006);disk(x,7.43,z+.45,.02,.012,satin)}
  else{soft(x,7.73,z+.57,.385,.175,.46,ceramic,.028);disk(x,7.73,z+.805,.029,.012,satin);oval(x,y-.035,z+.444,.335,.427,.032,ceramic)}
 }
 soft(3.615,7.62,z+.57,.55,.40,.47,oak);basin(3.615,7.60,z+.81,.43,.29);
 disk(3.615,7.76,z+.93,.016,.17,satin);soft(3.615,7.70,z+1.015,.025,.15,.025,satin,.006);
 soft(3.615,7.808,z+1.50,.52,.02,.87,std('#a5b8b8',{metalness:.22}),.009);
 box(1.22,6.32,2.02,7.82,z,z+.034,M.pisoExt,F);
 fill('y',2.02,6.32,7.82,z+.034,z+2.04,.06,'mampara',F);
 box(2.0,6.32,2.02,7.82,z+2.04,z+2.07,M.metal,F);
 disk(1.62,7.76,z+1.48,.015,1.27,M.metal);soft(1.62,7.59,z+2.11,.03,.38,.035,M.metal);
 disk(1.62,7.42,z+2.07,.123,.04,M.metal);disk(1.62,7.38,z+.036,.052,.006,satin);
}
// Opción 3: dormitorio para la bebé, dormitorio flexible y baño en L.
function equiparTres(){
 const z=S1,item=(x,y,h,w,d,H,m,q=.02)=>soft(x+w/2,y+d/2,z+h+H/2,w,d,H,m,q,F);
 for(const [a,front,dir] of amplia?[[6.50,6.50,-1]]:[[6.50,6.50,-1],[7.22,7.82,1]]){
  tag('placard_c',()=>box(6.31,a,7.81,a+.6,z,C2,M.wood,F));
  for(const x of [6.685,7.435]){
   soft(x,front+dir*.011,z+1.08,.74,.02,2.10,oak,.005,F);soft(x,front+dir*.011,z+2.39,.74,.02,.49,oak,.005,F);
   soft(x+(x<7?.31:-.31),front+dir*.024,z+1.08,.022,.009,.42,M.aber,.004,F);
  }
 }
 if(amplia){
  // Placard del dormitorio 3 junto a la ventana, con el frente al oeste.
  tag('placard_c',()=>box(4.24,4.10,4.84,5.20,z,C2,M.wood,F));
  for(const y of [4.375,4.925]){
   soft(4.229,y,z+1.08,.02,.54,2.10,oak,.005,F);soft(4.229,y,z+2.39,.02,.54,.49,oak,.005,F);
   soft(4.216,y+(y<4.6?.21:-.21),z+1.08,.009,.022,.42,M.aber,.004,F);
  }
 }
 // Cuna, cambiador con cajones y butaca.
 tag('cuna',()=>box(5.02,4.91,5.67,6.15,z+.26,z+.30,oak,F));
 item(5.04,4.93,.30,.61,1.20,.12,linen,.04);item(5.06,5.30,.42,.57,.80,.035,sage,.015);
 for(const x of [5,5.66]){
  for(let i=0;i<14;i++)item(x+.005,4.95+i*.088,.12,.02,.022,.75,oak,.006);
  item(x,4.89,.86,.03,1.28,.04,oak,.012);item(x,4.89,.09,.03,1.28,.03,oak,.012);
 }
 for(const y of [4.89,6.14])item(5,y,0,.69,.03,.90,oak,.012);
 tag('comoda',()=>box(7.43,5.27,7.96,6.21,z,z+.84,oak,F));
 for(let i=0;i<3;i++){item(7.412,5.285,.03+i*.27,.018,.91,.255,linen,.005);item(7.396,5.64,.20+i*.27,.016,.20,.018,M.aber,.005)}
 item(7.46,5.30,.84,.47,.88,.075,ceramic,.035);
 item(7.04,4.28,.10,.72,.72,.33,sage,.10);item(7.04,4.28,.30,.72,.20,.50,sage,.08);
 for(const x of [7.04,7.62])item(x,4.36,.30,.14,.62,.28,sage,.06);
 item(5.95,4.75,.001,1.05,1.05,.008,M.rug,.004);
 // Escritorio del dormitorio flexible.
 const [a,b]=amplia?[1.40,4.11]:conAltura?[4.96,8.60]:[5.08,9.58];
 tag('escritorio',()=>box(a,b,a+.93,b+.47,z+.70,z+.75,oak,F));
 for(const e of [a+.02,a+.86])box(e,b,e+.05,b+.46,z,z+.70,oak,F);
 const seat=amplia?b+.71:b-.22;
 disk(a+.47,seat,z+.45,.17,.08,sage);disk(a+.47,seat,z+.20,.045,.40,screen);
 // Inodoro y bidet contra la escalera, con el frente al este.
 for(const [y,bidet] of [[8.83,false],[8.14,true]]){
  const x=bidet?2.63:2.68;
  oval(x-.03,y,z+.19,.43,.3,.36,ceramic);oval(x,y,z+.34,bidet?.53:.58,.38,.2,ceramic);
  oval(x+.035,y,z+.42,.39,.277,.054,bidet?satin:ceramic);
  if(bidet){disk(2.41,y,z+.503,.016,.17,satin);soft(2.47,y,z+.583,.15,.025,.025,satin,.006);disk(2.71,y,z+.45,.02,.012,satin)}
  else{soft(2.41,y,z+.57,.175,.385,.46,ceramic,.028);disk(2.41,y,z+.805,.029,.012,satin);oval(x+.035,y,z+.444,.427,.335,.032,ceramic)}
 }
 // Mesada de 1,40 × 0,43 m al fondo: bacha y cajones a la derecha, estantes para toallas junto al inodoro.
 tag('vanitory',()=>box(2.32,9.37,3.72,9.80,z+.84,z+.90,ceramic,F));
 soft(3.345,9.60,z+.575,.75,.40,.53,oak,.008);
 for(const h of [.445,.705]){soft(3.345,9.394,z+h,.735,.018,.25,oak,.005);soft(3.345,9.38,z+h+.07,.20,.012,.014,M.aber,.004)}
 for(const h of [.32,.575,.83])box(2.32,9.40,2.97,9.80,z+h-.01,z+h+.01,oak,F);
 box(2.32,9.40,2.34,9.80,z+.31,z+.84,oak,F);box(2.34,9.785,2.97,9.80,z+.31,z+.84,oak,F);
 for(const h of [.33,.585])for(let i=0;i<3;i++)soft(2.655,9.58,z+h+.032+i*.062,.46,.30,.058,i===1?sage:linen,.02);
 basin(3.32,9.56,z+.90,.52,.28);
 disk(3.32,9.75,z+.98,.016,.16,satin);soft(3.32,9.685,z+1.055,.025,.15,.025,satin,.006);
 soft(3.02,9.788,z+1.56,1.32,.02,1.05,std('#a5b8b8',{metalness:.22}),.009);
 // Ducha de 1,10 × 0,82 m: mampara telescópica que deja 55 cm de paso.
 box(1.22,7,2.32,7.82,z,z+.034,M.pisoExt,F);
 fill('y',2.32,7,7.82,z+.034,z+2.04,.06,'mampara',F);
 box(2.30,7,2.32,7.82,z+2.04,z+2.07,M.metal,F);
 disk(1.62,7.76,z+1.48,.015,1.27,M.metal);soft(1.62,7.59,z+2.11,.03,.38,.035,M.metal);
 disk(1.62,7.42,z+2.07,.123,.04,M.metal);disk(1.62,7.38,z+.036,.052,.006,satin);
}
// Camas de una plaza. Centro y lado de la almohada: 1 al este, -1 al oeste, 0 al norte.
const bedsPA=amplia?[[2.27,6.365,1]]:tres?conAltura?[[6.09,9.665,1]]:[[7.465,9.14,0]]:conAltura?[[7.08,3.985,1],[6.26,8.875,-1]]:[[7.08,3.985,1],[7.08,8.735,1]];
// Reubica con una matriz las piezas que agrega fn, y su registro en planta.
function placed(m,fn){
 const from=F.children.length,first=GEO.box.length;fn();
 for(const o of F.children.slice(from))o.applyMatrix4(m);
 for(const q of GEO.box.slice(first)){
  const b=new THREE.Box3(new THREE.Vector3(q[0],q[4],-q[3]),new THREE.Vector3(q[2],q[5],-q[1])).applyMatrix4(m);
  [b.min.x,-b.max.z,b.max.x,-b.min.z,b.min.y,b.max.y].forEach((v,i)=>q[i]=+v.toFixed(3));
 }
}
// El puesto gira 180° contra el muro oeste y la biblioteca 90° contra el baño.
const same=new THREE.Matrix4(),long=(amplia?3:tres?2.5:2.7)/2.6;
// En la opción 3 el puesto mide 1,40 × 0,65 m. En la alternativa A, 1,60 × 0,70 m contra el muro sur.
const deskAt=amplia?new THREE.Matrix4().set(0,0,-.8889,-1.33, 0,1,0,0, .875,0,0,-15.019, 0,0,0,1):tres?new THREE.Matrix4().set(-.8125,0,0,8.465, 0,1,0,0, 0,0,-.7778,-13.15, 0,0,0,1):up?new THREE.Matrix4().set(-1,0,0,10.13, 0,1,0,0, 0,0,-1,-14.40, 0,0,0,1):same;
// La silla conserva su tamaño.
const chairAt=amplia?new THREE.Matrix4().set(0,0,-1,-2.38, 0,1,0,0, 1,0,0,-16.19, 0,0,0,1):tres?new THREE.Matrix4().set(-1,0,0,10.15, 0,1,0,0, 0,0,-1,-15.25, 0,0,0,1):deskAt;
const shelfAt=up?new THREE.Matrix4().set(0,0,-long,(amplia?4.96:1.22)-8.30*long, 0,1,0,0, 1,0,0,amplia?-15.45:tres?-13.07:-12.39, 0,0,0,1):same;
if(tres)equiparTres();else if(up)equiparPA();

// PA: dos nichos libres de 1,80 × 0,60 contra el distribuidor.
// Cada retorno de 10 cm separa el placard de la hoja de acceso.
const bedroomShift=aligned ? .12 : 0;
if(!up)for(const [left,right,jamb] of [[2.84,4.64,4.69],[7.10,8.90,7.05]]){
 wall('y',jamb,6.34+bedroomShift,6.94+bedroomShift,S1,C2,.10,[],{g:G.pa});
 tag('placard_c',()=>box(left,6.34+bedroomShift,right,6.94+bedroomShift,S1,C2,M.wood,F));
 for(const x of [left+.45,right-.45]){
  soft(x,6.329+bedroomShift,S1+1.08,.89,.02,2.10,oak,.005,F);
  soft(x,6.329+bedroomShift,S1+2.39,.89,.02,.49,oak,.005,F);
  soft(x+(x<left+.9?.38:-.38),6.316+bedroomShift,S1+1.08,.022,.009,.42,M.aber,.004,F);
 }
}
if(aligned&&!up)for(const x of [2.84,5.93]){
 const a=x<4?x+2.34:x;
 tag('escritorio',()=>box(a,4,a+.63,5.33,S1+.70,S1+.75,oak,F));
 for(const y of [4.02,5.26])box(a,y,a+.62,y+.05,S1,S1+.70,oak,F);
 disk(x<4?x+2.02:x+.95,4.65,S1+.45,.225,.08,sage);
 disk(x<4?x+2.02:x+.95,4.65,S1+.20,.045,.40,screen);
}
for(const [x,y,length,width] of up?bedsPA.map(([x,y,side])=>side?[x-.98,y-.465,1.96,.93]:[x-.465,y-.98,.93,1.96]):aligned?[[2.96,3.94,.98,1.93],[7.78,3.94,.98,1.93]]:[[2.87,4.37,1.90,1],[6.87,3.94,2,1.60]]){
 tag('cama',()=>box(x,y,x+length,y+width,S1,S1+.55,M.bed,F));
}
// Planta alta. Puesto orientado al este, junto al vidrio y fuera del barrido de la puerta.
placed(deskAt,()=>{
 const {box,soft,disk,oval,part}=placedFurniture(alt?-2.52:0,aligned ? .88 : alt ? .75 : 0);
 const n=8.57;
 tag('escritorio',()=>box(8.09,7.67,8.89,9.47,S1+.705,S1+.745,oak,F));
 for(const y of [7.73,9.41]){
  for(const x of [8.17,8.8])soft(x,y,3.705,.041,.05,.71,screen,.006);
  soft(8.485,y,3.37,.67,.05,.035,screen,.006);
 }
 // Bandeja bajo tapa, torre ventilada y organizador.
 soft(8.76,n,3.98,.18,1.15,.09,screen,.01);
 soft(8.48,7.91,3.62,.45,.23,.51,screen,.018);
 for(let j=0;j<10;j++)soft(8.252,7.825+j*.019,3.59,.008,.006,.37,satin,.002);
 disk(8.33,7.92,3.881,.009,.012,sage);
 soft(8.55,9.22,3.71,.52,.34,.65,linen,.016);
 for(let j=0;j<3;j++)soft(8.28,9.22,3.51+j*.206,.023,.336,.192,oak,.006);
 // Panel panorámico con dos ventanas de trabajo.
 soft(8.68,n,4.108,.22,.28,.025,satin);
 soft(8.73,n,4.29,.045,.062,.36,satin);
 soft(8.64,n,4.53,.055,.83,.366,screen,.014);
 const desktop=ctex(800,330,c=>{
  c.fillStyle='#416360';c.fillRect(0,0,800,330);
  for(const x of [14,405]){
   c.fillStyle=x===14?'#172533':'#e5dfce';c.fillRect(x,24,378,289);
   c.fillStyle='#90b9af';c.fillRect(x,24,378,17);
   for(let j=0;j<3;j++){c.fillStyle=['#945043','#efd398','#40917d'][j];c.fillRect(x+7+j*10,30,6,6)}
  }
  for(let j=0;j<19;j++){
   c.fillStyle=['#8ebfc4','#e0bc84','#bdaacf','#d7e1e1'][j%4];
   c.fillRect(34+j%4*18,55+j*13,35+j*61%223,5);
  }
  c.fillStyle='#243e45';c.font='bold 24px sans-serif';c.fillText('Mendoza',432,91);
  for(let i=0;i<10;i++)c.fillRect(435+32*i,260-14*i%130,19,20+14*i%130);
 },1);
 const display=new THREE.MeshBasicMaterial({map:desktop});
 part(new THREE.PlaneGeometry(.803,.338),8.61,n,4.53,display).rotation.y=-Math.PI/2;
 soft(8.31,n,4.101,.36,.82,.01,sage,.005);
 soft(8.33,n,4.116,.146,.408,.019,screen,.007);
 for(let j=0;j<5;j++)for(let i=0;i<14;i++)
  box(8.265+.027*j,n-.19+.027*i,8.286+.027*j,n-.168+.027*i,4.125,4.132,satin,F,false);
 oval(8.31,8.26,4.127,.11,.065,.044,ceramic);
 disk(8.63,9.24,4.109,.105,.027,screen);
 disk(8.63,9.24,4.325,.012,.44,screen);
 soft(8.49,9.24,4.55,.32,.064,.032,screen,.012);
 soft(8.47,9.24,4.533,.265,.048,.007,ceramic);
});
placed(chairAt,()=>{
 const {box,soft,disk}=placedFurniture(alt?-2.52:0,aligned ? .88 : alt ? .75 : 0),n=8.57;
 // Silla con apoyo lumbar y base de cinco radios.
 disk(7.96,n,3.61,.048,.38,satin);
 for(let i=0;i<5;i++){
  const a=i*Math.PI*.4,x=Math.cos(a),y=Math.sin(a);
  soft(7.96+.14*x,n+.14*y,3.457,.31,.042,.044,screen,.012).rotation.y=a;
  disk(7.96+.28*x,n+.28*y,3.397,.046,.055,screen).rotation.z=Math.PI/2;
 }
 tag('silla',()=>box(7.71,n-.23,8.19,n+.23,3.756,3.795,screen,F));
 soft(7.95,n,3.827,.49,.49,.096,sage,.046);
 soft(7.69,n,4.087,.095,.464,.618,sage,.045).rotation.z=.1;
 soft(7.625,n,4.025,.05,.075,.48,screen,.022);
 for(const y of [8.305,8.835]){
  soft(7.91,y,3.89,.046,.036,.24,screen,.012);
  soft(7.94,y,4.01,.27,.053,.038,screen,.014);
 }
});
placed(shelfAt,()=>{
 const {box,soft}=placedFurniture(aligned ? .14 : alt ? -2.64 : 0,0);
 // Biblioteca de pared a pared, del retorno del acceso a la fachada norte.
 const startShelf=compact?8.30:8.21,endShelf=10.90,bay=(endShelf-startShelf)/4;
 tag('archivo',()=>box(6.05,startShelf,6.37,endShelf,S1,4.12,oak,F));
 for(let j=0;j<8;j++)soft(6.38,startShelf+(j+.5)*bay/2,3.76,.02,bay/2-.005,.67,linen,.005);
 box(6.05,startShelf,6.07,endShelf,4.12,C2,oak,F);
 for(let j=0;j<=4;j++){
  const y=startShelf+.012+j*(endShelf-startShelf-.024)/4;
  box(6.07,y-.012,6.39,y+.012,4.12,C2,oak,F);
 }
 for(const z of [4.12,4.65,5.10,5.55,5.96]){
  box(6.07,startShelf,6.39,endShelf,z,z+.03,oak,F);
  for(let m=0;m<4;m++){
   if(z===5.96||z===4.12&&m<2||(m+Math.round(z*10))%5===0)continue;
   for(let j=0;j<7+(m%3);j++){
    const h=.195+(j*13%9)*.016;
    soft(6.225,startShelf+.085+bay*m+j*.054,z+.03+h/2,.21,.048,h,[sage,clove,linen,screen][(j+m)%4],.004);
   }
  }
 }
 // Impresora compacta con salida de papel hacia el centro del estudio.
 soft(6.24,8.55,4.25,.305,.42,.20,screen,.015);
 soft(6.24,8.55,4.36,.31,.42,.024,satin,.006);
 soft(6.395,8.55,4.225,.012,.32,.052,M.anth,.002);
 soft(6.39,8.55,4.21,.07,.21,.009,ceramic,.002);
 for(let j=0;j<4;j++)soft(6.23,9.22,4.175+j*.05,.21,.33,.046,[sage,clove,linen,screen][j],.004);

});

if(compact)bathroom(FL,[12.745,13.495],13.87);
else bathroom(FL,[12.55,13.28],13.72,1.42,11.68);
if(!up)bathroom(S1,aligned?[5.12,5.93]:[5,5.81],aligned?4.64:4.52,1.42,aligned?6.684:6.564);
bathroom(FL,[4.65],null,2.65,4.434);
living();dining();
// Mural sur del living

for(let j=0;j<3;j++){
 const x=alt?9.50+j*.61:9.61+j*.73;
 soft(x,7.745,1.68,.68,.052,1.19,oak,.01);
 soft(x,7.775,1.68,.636,.016,1.14,linen,.006);
 oval(x,7.79,1.86-j*.12,.45,.014,.45,[sage,clove,sage][j]);
 soft(x,7.80,1.38,.56,.014,.32+j*.08,[clove,sage,oak][j],.006);
}
oval(diningX,diningN,1.048,.215,.215,.245,ceramic);
disk(diningX,diningN,1.17,.052,.085,ceramic);
for(let j=-3;j<=3;j++){
 const a=j*.32;
 disk(diningX+.12*Math.sin(a),diningN,1.31,.004,.285,sage).rotation.z=-a;
 oval(diningX+.227*Math.sin(a),diningN,1.31+.145*Math.cos(a),.07,.046,.155,j%2?sage:M.olive).rotation.z=-a;
}
// Frente sur visto desde la isla. En A/B mide 3,60 m y los hornos miran al este.
const ivory=std('#dad2bd');
{
 const {box,soft,disk,oval,part}=placedFurniture(0,shift);
if(revisionPB){
 const {x,frente,inicio,fin}=torreAB, centro=(inicio+fin)/2;
 tag('torreHornos',()=>{
  box(x,inicio,frente,fin,FL,2.22,oak,F);
  box(x,inicio,frente-.022,fin,2.22,2.85,M.anth,F);
 });
 soft(frente-.011,centro,2.535,.022,fin-inicio-.009,.621,ivory,.004);
 for(const [z,h] of [[.99,.59],[1.55,.42]]){
  soft(frente+.014,centro,z,.04,.595,h,M.metal,.009);
  soft(frente+.039,centro,z,.018,.54,h-.08,screen,.008);
  soft(frente+.072,centro,z+h/2-.085,.055,.45,.023,satin,.006);
 }
}else{
tag('mueble',()=>box(4.90,4.1,5.55,4.70,FL,2.22,oak,F));
for(const [z,h] of [[.99,.59],[1.55,.42]]){
 soft(5.225,4.714,z,.595,.04,h,M.metal,.009);
 soft(5.225,4.739,z,.54,.018,h-.08,screen,.008);
 soft(5.225,4.772,z+h/2-.085,.45,.055,.023,satin,.006);
}
}
for(const x of [7.912,8.888])box(x-.012,4.1,x+.012,4.70,FL,2.85,oak,F);
box(7.9,4.1,8.9,4.70,2.15,2.22,oak,F);
function cabinet(a,b,low,high,front,mat){
 // Canal posterior del doble roller, sin cambiar los frentes.
 const back=revisionPB&&a>=6.36&&b<=7.86?4.25:4.10;
 box(a,back,b,front-.022,low,high,M.anth,F);
 soft((a+b)/2,(back+front)/2,(low+high)/2,b-a-.009,front-back,high-low-.009,mat,.004);
}
const oesteAlacena=revisionPB?[[5.30,5.80],[5.80,6.36]]:[[4.90,5.55],[5.55,6.36]];
for(const [a,b] of [...oesteAlacena,[6.36,7.11],[7.11,7.86],[7.86,8.38],[8.38,8.90]])
 cabinet(a,b,2.22,2.85,(!revisionPB&&a<5.55)||a>=7.86?4.725:4.45,ivory);
cabinet(revisionPB?5.30:5.55,5.80,1.75,2.22,4.45,ivory);
cabinet(5.80,6.36,1.81,2.22,4.45,ivory);
soft(6.08,4.36,1.785,.56,.50,.045,satin,.008);
soft(6.08,4.56,1.755,.51,.025,.012,M.led,.004);
// Frentes sobre zócalo, lavavajillas integrado, bacha y botellero.
function fronts(a,b,n,y){
 for(let i=0;i<n;i++){
  const h=.78/n;
  soft((a+b)/2,y,.25+(i+.5)*h,b-a-.005,.028,h-.006,oak,.004);
 }
}
if(revisionPB){
 // Frente ciego de esquina y puerta del módulo corto antes de la torre.
 soft(5.89,4.89,.64,.028,.37,.774,oak,.004);
}
const cajonesOeste=revisionPB?[[5.90,6.4,3]]:[[5.55,5.8,3],[5.8,6.4,3]];
for(const [a,b,n] of [...cajonesOeste,[6.4,7,1],[7,7.375,1],[7.375,7.75,1],[7.75,7.90,1]])
 fronts(a,b,n,4.683);
soft(6.70,4.702,1.0,.49,.014,.026,satin,.003);
if(revisionPB){
 fronts(5.33,5.90,1,5.85-shift);
 fronts(5.90,6.48,3,5.85-shift);
 fronts(6.48,7.05,3,5.85-shift);
}else{
 fronts(6.23,7.03,3,5.884-shift);
 fronts(7.03,7.83,3,5.884-shift);
}
}
// Respaldo suite
if(compact){
 box(1.22,18.08,5.16,18.11,.40,1.56,oak,F);
 for(let i=0;i<6;i++)soft(1.995+i*.37,18.046,1.02,.364,.068,.87,linen,.023);
 for(const x of [1.605,4.235]){
  soft(x,17.661,.50,.426,.026,.23,linen,.009);
  soft(x,17.644,.54,.094,.014,.013,satin,.005);
  soft(x,17.843,.647,.449,.387,.019,ceramic,.007);
  disk(x,17.84,.77,.024,.234,satin);
  disk(x,17.84,.99,.118,.185,linen);
 }
}else{

for(let i=0;i<5;i++)soft(2.07+i*.34,14.94,1.005,.332,.12,.78,linen,.033);
for(const x of [1.68]){
 soft(x,14.908,1.84,.54,.044,.83,oak,.012);
 soft(x,14.94,1.84,.49,.024,.78,linen,.012);
 oval(x,14.96,1.91,.31,.025,.31,clove);
 soft(x,14.96,1.65,.37,.02,.22,sage,.01);
}
}
// Dormitorios, ropa de cama y apliques
for(const [x,y,z,w,d,axis,reverseBed] of [compact?[2.92,17.01,.6,2,2,0,true]:[2.73,15.84,.6,1.6,2,0],...(up?bedsPA.map(([x,y,side])=>[x,y,3.9,.93,1.96,side,!side]):aligned?[[3.45,4.905,3.9,.98,1.93,0],[8.27,4.905,3.9,.98,1.93,0]]:[[3.82,4.87,3.9,1,1.9,-1],[7.87,4.74,3.9,1.6,2,1]])]){
 const place=(a,b,h,W,D,H,mat)=>soft(x+(axis?-axis*b:a),y+(axis?a:reverseBed?-b:b),z+h,axis?D:W,axis?W:D,H,mat,.066);
 place(0,0,.067,w,d,.158,ceramic);
 place(0,.238,.171,w+.036,d-.49,.129,linen);
 place(0,.589,.245,w+.047,.44,.062,sage);
 for(const i of w>1?[-.37,.37]:[0])place(i,-.7,.189,.66,.395,.16,ceramic);
}
if(!compact)for(const x of [1.66,3.685]){
 disk(x,15.04,.72,.024,.234,satin);disk(x,15.04,.912,.118,.185,linen);
}
if(!compact)for(let i=0;i<24;i++)box(1.36+i*.092,14.84,1.415+i*.092,14.88,.58,1.56,oak,F);
// Cocina y lavado
basin(7.375,4.443+shift,1.071,.615,.367);tap(7.26,4.224+shift,1.083);
// Con el arco el lavado queda bajo el segundo tramo, con el frente hacia el sur.
const wash=arco?{x:2.64,n:10.5,z:.944,wx:3.285,wn:10.22-9.53}:{x:2,n:9.175,z:.988,wx:2.75,wn:0};
if(acc){
 // Pileta y lavarropas contra la escalera, con el frente hacia el este.
 basin(2.68,9.28,1.034,.43,.44);tap(2.47,9.28,1.05);
 disk(2.985,8.55,.565,.227,.04,satin).rotation.z=Math.PI/2;
 disk(2.995,8.55,.565,.175,.025,screen).rotation.z=Math.PI/2;
}else{
basin(wash.x,wash.n,wash.z,.43,.44);tap(wash.x-.16,wash.n+.135,wash.z+.017);
}
for(const h of acc?[]:compact?[.565]:[.565,1.425]){
 const x=wash.wx,n=wash.wn;
 disk(x,9.512+n,h,.227,.04,satin).rotation.x=Math.PI/2;
 disk(x,9.481+n,h,.175,.025,screen).rotation.x=Math.PI/2;
 soft(x,9.507+n,h+.327,.57,.025,.112,ceramic,.006);
 soft(x-.13,9.48+n,h+.33,.21,.02,.066,M.anth,.003);
 disk(x+.175,9.47+n,h+.33,.04,.026,satin).rotation.x=Math.PI/2;
}

soft(6.08,4.415+shift,1.082,.52,.47,.018,screen);
for(const x of [5.96,6.20])for(const y of [4.31,4.52])disk(x,y+shift,1.096,.088,.007,M.anth);
// Churrasquera exterior a la columna este. Ver restricción del art. 3.15.
{
 const x=13.28,y=12.78,end=y+1.50,back=x+.84;
 const grill=(a,b,c,d,z,h,m)=>box(a,b,c,d,z,h,m,G.ext);
 grill(GX-.05,12.38,back,14.40,.03,FL,M.pisoExt);
 grill(x,y,back,end,FL,.967,M.piedra);
 grill(x,y,back,end,.967,1.02,M.top);
 grill(back-.11,y,back,end,1,1.91,M.piedra);
 for(const n of [y,end-.10])grill(x,n,back,n+.10,1,1.91,M.piedra);

 // Revestimiento interior oscuro, marco y bandeja de la parrilla.
 grill(back-.13,y+.10,back-.11,end-.10,1.02,1.91,M.anth);
 grill(x+.06,y+.10,back-.13,end-.10,1.02,1.06,M.metal);
 for(const n of [y+.08,end-.12])grill(x-.012,n,back-.13,n+.04,1.02,1.92,M.anth);
 grill(x-.012,y+.08,x+.04,end-.08,1.87,1.93,M.metal);
 grill(x+.05,y+.12,x+.085,end-.12,1.18,1.225,M.metal);
 for(let i=0;i<20;i++)grill(x+.075,y+.126+i*.062,back-.11,y+.144+i*.062,1.204,1.222,M.metal);
 // Campana de transición ascendente y envolvente de conducto exterior.
 // Reserva geométrica. Sección útil, aislación y altura sujetas a cálculo.
 const top=revisionPB?2.50:2.83;
 const hood=grill(x-.08,y,back,end,1.91,top,M.anth);
 const pos=hood.geometry.attributes.position;
 for(let i=0;i<pos.count;i++)if(pos.getY(i)>0){
   pos.setX(i,(pos.getX(i)<0?13.50:13.90)-hood.position.x);
   pos.setZ(i,Math.sign(pos.getZ(i))*.20);
 }
 pos.needsUpdate=true;
 hood.geometry.computeVertexNormals();
 hood.geometry.computeBoundingBox();
 hood.geometry.computeBoundingSphere();
 grill(13.50,13.33,13.90,13.73,top,revisionPB?4.65:7.65,M.metal);
 for(const h of revisionPB?[3.58,4.60]:[3.58,4.56,5.68,6.8,7.6])
  grill(13.48,13.31,13.92,13.75,h,h+.035,M.anth);
}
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
M.perg.color.set("#514338");M.perg.metalness=.38;M.wood.roughness=.64;M.glass.opacity=.385;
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
for(const [x,n,sign] of [[9.14,6.45,1],[13.94,revisionPB?6.45:7.97,-1]]){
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
// Consola con maceta y bandeja. En L queda entre el canto y la pared lateral.
// Con el acceso retranqueado la consola se apoya en el travertino, frente a la puerta.
const consoleW=hallL?.80:.96,consoleN=(acc?7.98:screenN)-.11,cx=acc?-.6:0;
soft(4.20+cx,consoleN,1.00,consoleW,.22,.115,oak,.016);
soft(4.20+cx,consoleN-.111,1.005,consoleW-.092,.006,.009,graphite,.002);
herb((hallL?3.94:3.87)+cx,consoleN,1.06);
oval(4.37+cx,consoleN-.01,1.073,.241,.139,.034,clove);
herb(6.44,6.23,1.07);
for(const [x,z] of [[7.58,.14],[7.75,.19]]){
 disk(x,6.24,1.074+z/2,.074,z,linen);disk(x,6.24,1.083+z,.077,.017,oak);
}
soft(6.65,4.49+shift,1.087,.22,.298,.024,oak,.012);
for(let j=0;j<4;j++)disk(6.65+.04*Math.cos(j*1.6),4.49+shift+.058*Math.sin(j*1.6),1.136,.047,.074,std(j%2?'#be7626':'#ab4835'));
for(const [x,n,z,rot] of [acc?[5.038,8.92,2.61,1]:arco?[5.018,10.5,2.61,1]:[XL+.368,8.83,2.61,1],[3.09,14.926,2.52,2],
 // Dormitorios: sobre la puerta, libres del placard. Estudio: sobre su acceso o contra el distribuidor.
 ...(tres?[[5.62,7.005,5.83,0],[5.62,7.315,5.83,2],[1.308,5.75,5.83,1]]:up?[[5.62,6.205,5.83,0],[5.62,6.515,5.83,2],[4.0,4.545,5.83,2]]:[[5.28,distribution-.148,5.83,0],[6.46,distribution-.148,5.83,0],
 alt?[5.50,8.388,5.54,2]:aligned?[6.99,8.388,5.83,2]:[8,7.148,5.54,2]])]){
 const unit=new THREE.Group();unit.name='aire';unit.position.set(x,z,-n);unit.rotation.y=rot*Math.PI/2;
 const panel=(w,h,d,y,u,m)=>{
  const p=new THREE.Mesh(new RoundedBoxGeometry(w,h,d,2,.014),m);
  p.position.set(0,y,u);unit.add(p);
 };
 panel(.79,.272,.176,0,0,ceramic);panel(.72,.046,.018,-.084,.087,graphite);
 panel(.72,.019,.04,-.089,.096,satin);S.add(unit);
}

const hemi = new THREE.HemisphereLight('#cfe3f5', '#d9d0bf', 0.55); S.add(hemi);
const amb = new THREE.AmbientLight('#ffffff', 0.18); S.add(amb);
const sun = new THREE.DirectionalLight('#fff4e0', 2.6);
sun.castShadow = true; const shadowSize = innerWidth < 900 ? 1024 : 3072; sun.shadow.mapSize.set(shadowSize, shadowSize);
Object.assign(sun.shadow.camera, { left: -24, right: 24, top: 24, bottom: -24, near: 1, far: 200 });
sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.03;
const tgt = new THREE.Object3D(); tgt.position.set(8.6, 0, -14); S.add(tgt); sun.target = tgt; S.add(sun);

// Luz de cielo con sombra. Sólo actúa en el refinado con la cámara quieta.
const skyLight=new THREE.DirectionalLight('#dfeaf5',0);skyLight.castShadow=true;skyLight.shadow.mapSize.set(1024,1024);
Object.assign(skyLight.shadow.camera,{left:-20,right:20,top:20,bottom:-20,near:1,far:120});
skyLight.shadow.bias=-.0006;skyLight.shadow.normalBias=.05;skyLight.target=tgt;S.add(skyLight);

S.fog = new THREE.Fog('#9cc7e8', 250, 5200);

let hour=16.5,dayOfYear=80,rotation=13;
const mix=(a,b,t)=>new THREE.Color(a).lerp(new THREE.Color(b),Math.min(1,Math.max(0,t)));
// El ojo se adapta al interior: más exposición bajo techo de día.
let daylight=.79;
function exposure(){
 const {x,y,z}=cam.position,n=-z;
 const inside=y<5.95&&(x>1.2&&x<9&&n>frontPA&&n<11||y<3.1&&(x>9&&x<XC&&n>7.7&&n<11||acc&&x>5.36&&x<XC&&n>=11&&n<socialN||x>1.2&&x<5.2&&n>10.9&&n<SY));
 R.toneMappingExposure=refine.real?.exposure(daylight)??daylight*(inside&&daylight<1?1.32:1);
}
function setSun(){
 const {alt,x,y,z}=solar(dayOfYear,hour,rotation),v=new THREE.Vector3(x,y,z);

  sun.position.copy(tgt.position).addScaledVector(v, 90);
  const day = Math.min(1, Math.max(0, (alt / D + 2) / 14)), low = Math.min(1, Math.max(0, alt / D / 25));
  sun.intensity = alt > 0 ? 2.1 * day : 0;
  sun.color.copy(mix('#ff9a4d', '#fff4e0', low));
  const sky = alt > -6 * D ? mix(mix('#1b2740', '#f2b68a', (alt / D + 6) / 8), '#9cc7e8', low * 1.5) : new THREE.Color('#0e1626');
  S.background = null; S.fog.color.copy(sky);
  hemi.intensity = 0.27 + 0.52 * day; amb.intensity = 0.12 + 0.12 * day; hemi.color.copy(mix('#41507a', '#cfe3f5', day));
  const nt = alt < 3 * D ? 1 : 0;
  power(nt,sky);
  for(const [m,k] of mirrored)m.envMapIntensity=k*(.12+.88*day);
  daylight=nt?1.1:.79;
  document.getElementById('hr').value = Math.round(hour*60); document.getElementById('hl').textContent = clock(hour)+' h';
}

const $=id=>document.getElementById(id);
// LED por circuito. El horario automático se puede reemplazar por ambiente.
const circuits=[
 ['Hall',4.2+entry,screenN-.25,3.14,3.8],['Living',arco?6.6:alt?10.2:9.5,amplia?8.95:9.37,3.14,4.8],['Cocina',7.63,5.65,3.14,3.4],
 ['Comedor',diningX,diningN,alt||arco?3.14:4.14,4.2],['Toilette',2,4.85,3.14,2.3],['Lavandería',acc?3.6:arco?3:2.42,acc?8.9:arco?9.3:8.64,arco?3.14:2.90,2.7],
 ['Vestidor',4.06,13.25,3.14,2.8],['Baño suite',2.04,12.9,3.14,2.7],['Suite',3.5,16.65,3.14,3.9],
 ['Escalera',tres?4.34:up?4.54:2.45,up?9.2:8.66,5.99,4],...(tres?[['Baño PA',2.98,8.1,5.99,2.8],['Dormitorio 2',6.46,5.3,5.99,3.3],...(amplia?[['Dormitorio 3',2.7,5.1,5.99,3.4],['Estudio',6.46,8.25,5.99,3.3]]:[['Dormitorio 3',6.46,8.75,5.99,3.35],['Estudio',2.8,5.65,5.99,3.5]])]:up?[['Baño PA',2.8,7.0,5.99,2.6],['Dormitorio 2',6.66,4.6,5.99,3.3],['Dormitorio 3',6.66,8.0,5.99,3.35],['Estudio',2.9,5.1,5.99,3.5]]:
 [['Baño PA',2,5.35,5.99,2.6],['Dormitorio 2',4.31,5.1,5.99,3.3],['Dormitorio 3',7.41,5.28,5.99,3.35],['Estudio',alt?4.86:7.74,9.04,5.99,3.5]]),
 ['Galería',8.2,12.53,2.94,4.6],['Cochera',11.04,4.82,revisionPB?2.85:2.79,4.9],['Acceso',3.84+entry,tres?4.7:3.86,2.98,3.4],
 ['Pileta',10.5,23,.21,3.35],...(up&&!tres?[['Guardado',3.3,8.75,5.99,2.2]]:[])
].map(([name,x,n,h,range],i)=>{
 const lamp=new THREE.PointLight(i===0?'#ffce94':i===17?'#60e7ff':'#ffd298',0,range,2);
 lamp.position.set(x,i===17?h:h-.53,-n);S.add(lamp);
 const face=new THREE.MeshBasicMaterial({color:'#faf1e2'});
 if(i!==3&&i!==17){
  const disk=new THREE.Mesh(new THREE.CylinderGeometry(.104,.104,.026,24),face);
  disk.position.set(x,h-.018,-n);disk.userData.circuit=i;S.add(disk);
 }
 return {lamp,face,name,override:null};
});
// La luz de planta baja no atraviesa la losa. Excepciones de doble altura.
const chunk=THREE.ShaderChunk.lights_fragment_begin;
// Evitar que el compilador repita el BRDF completo por cada lámpara en cada material.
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
// Tiras integradas a la iluminación del estudio.
const libraryLED=new THREE.MeshBasicMaterial();
for(const z of [4.65,5.10,5.55,5.96])if(up)box(amplia?4.98:1.24,amplia?8.915:tres?6.535:5.855,amplia?7.94:tres?3.70:3.90,amplia?8.93:tres?6.55:5.87,z-.012,z,libraryLED,G.furn,false);else box(aligned?6.52:alt?3.724:6.364,alt?8.31:8.235,aligned?6.535:alt?3.74:6.38,10.875,z-.012,z,libraryLED,G.furn,false);
// Luz lineal cálida, ligada a la tecla del hall.
const washFace=new THREE.MeshBasicMaterial({color:'#ffce94'});
if(acc)box(2.40,7.82,4.80,7.86,3.122,3.148,washFace,G.pb,false);
else box(screenX+.07,screenN-.16,hallL?4.64:4.78,screenN-.12,3.122,3.148,washFace,G.pb,false);
// Luz indirecta bajo las huellas, comandada por el circuito de escalera.
if(hallL)for(let i=0;i<(arco?11:10);i++){
 const y=(arco?6.985:7.24)+i*run,z=FL+(i+1)*st;
 box(1.27,y+.02,2.16,y+.034,z-.091,z-.08,circuits[9].face,G.pb,false);
}
// Borde del espejo del antebaño, con la luz del baño de la suite.
if(compact)soft(1.77,11.115,FL+1.67,1,.028,1.10,circuits[7].face,.012);
let tvOn=false;
function power(nt,sky){
 S.background=null;window.paisajeLuz?.(nt,sky); // paisaje.js
 circuits.forEach(({lamp,face,override},i)=>{
  const on=override??!!nt;
  lamp.intensity=on?(i===1?9:i===17?1.6:4.4):0;
  face.color.set(on?'#ffe2ad':'#aaa69f').multiplyScalar(on?4:1);
 });
 libraryLED.color.set(circuits[13].lamp.intensity?"#ffcc86":"#b6a389").multiplyScalar(circuits[13].lamp.intensity?3:1);
 washFace.color.set(circuits[0].lamp.intensity?'#ffce94':'#dad2c6').multiplyScalar(circuits[0].lamp.intensity?3:1);
 M.led.emissiveIntensity=circuits[15].lamp.intensity?.95:0;
 M.glass.emissiveIntensity=0;
 tvMaterial.emissive.set(tvOn?'#ffffff':'#000000');
 tvMaterial.emissiveIntensity=tvOn?1.25:0;
}
// Teclas sobre caras libres de muros. La luz de ubicación identifica el circuito.
// Cada posición sale de la cara terminada del muro de la variante, fuera del barrido de las hojas.
for(const [i,x,n,y,rot] of [
 [0,4.687+entry,acc?6.93:hallL?6.5:5.55,1.27,1],
 [1,acc?4.963:arco?4.943:XL+.293,acc?9.78:10.36,1.27,1],[2,4.913+entry,revisionPB?6.81:5.66,1.27,1],
 arco?[4,2.06,5.587,1.27,0]:[4,2.85,5.287,1.27,0],
 acc?[5,4.797,9.6,1.27,1]:arco?[5,3.627,9.35,1.27,1]:[5,XL-.029,8.61,1.27,1],[6,5.145,revisionPB?11.39:11.44,1.27,1],
 [8,5.145,compact?14.95:15.46,1.27,1],
 ...(tres?[[11,4.973,6.13,4.45,1],[amplia?13:12,4.973,8.20,4.45,1],[amplia?12:13,3.90,6.017,4.45,0]]:up?[[11,5.173,5.30,4.45,1],[12,5.173,7.42,4.45,1],[13,4.105,5.357,4.45,0],[18,4.053,9.16,4.45,1]]:[[11,4.753,6.55,4.45,1],[12,6.987,6.55,4.45,1],alt?[13,4.95,8.313,4.45,2]:aligned?[13,7.515,8.313,4.45,2]:[13,6.92,8.223,4.45,2]]),
 [14,5.39,revisionPB?12.20:compact?12.12:11.54,1.27,1],[16,4.667+entry,4.86,1.27,1]
]){
 const plate=new THREE.Mesh(new THREE.BoxGeometry(.098,.135,.026),M.aber);
 plate.position.set(x,y,-n);plate.rotation.y=rot*Math.PI/2;
 const rocker=new THREE.Mesh(new THREE.BoxGeometry(.068,.086,.032),circuits[i].face);
 rocker.position.z=i===0||i===5||i===6||i===8||i===16?-.012:.012;
 plate.userData.circuit=rocker.userData.circuit=i;
 plate.add(rocker);S.add(plate);
}

if(lotDY){
 // Terreno, pileta, cercos y árboles respecto de la casa corrida.
 for(const o of lotMeshes)o.position.z+=lotDY;
 for(const b of lotBoxes){b[1]-=lotDY;b[3]-=lotDY}
 const moved=new Set(lotMeshes);
 for(const parent of [S,...Object.values(G)])for(const o of parent.children)if(!moved.has(o)&&o.position.z< -19.5)o.position.z+=lotDY;
 drop.position.z+=lotDY;
 box(3.4,3.45,4.4,3.9,0,.05,M.walk,G.ext);
}
const orbit=new THREE.OrbitControls(cam,cv);
orbit.maxPolarAngle=1.545;orbit.minDistance=1.2;orbit.maxDistance=165;
const views=[
 ['Vista general','General',[61,43,-45],[8.6,1.65,-13],26.4],
 ['Fachada sur','Frente',[12,3.3,17],[7.4,3,-4],31],
 ['Jardín norte','Jardín',[10.7,3.8,-33],[7,2.3,-12],34],
 ['Planta baja','Planta baja',[8.5,27,1],[7,.4,-11.6],43,2],
 ['Planta alta','Planta alta',[9,24,1],[6,3.4,-9],37,1],
 ['Estar y comedor','Living',[6.93,1.69,-7.52],[10.36,1.27,-9.67],74],
 ['Terraza en L','Balcón en L',[15.3,10.8,-16.9],[9.3,3.4,-11.46],52],
 ['Galería y churrasquera','Galería',[7.3,1.74,-11.51],[12.75,1.38,-13.70],67],
 ['Suite','Suite',[4.69,1.67,-18.10],[2.40,1.17,-15.66],68],
 ['Cocina','Cocina',[6.94,1.63,-8.18],[6.92,1.36,-4.50],63],
 ['Pileta','Pileta',[12.92,2.24,-25.77],[8.4,.65,-21],60],
 ['Cochera','Cochera',[12.85,1.5,.75],[11.1,1.05,-5.6],57],
 ['Baño de la suite','Baño suite',[2.04,7.6,-12.9],[2.04,.1,-12.91],37,2],
 ['Baño de planta alta','Baño PA',[2.04,11.65,-5.25],[2.04,3,-5.26],36,1],
 ['Cubierta técnica','Cubierta',[11,19,-14],[5,6.35,-7.4],43],
 ['Vestidor doble','Vestidor',[4.06,1.63,-11.32],[4.06,1.45,-15.52],74],
 ['Lavadero bajo escalera','Lavadero',[2.72,1.62,-8.46],[2.50,1.13,-9.74],87],
 ['Comedor y acceso privado','Comedor',[7.11,1.63,-7.68],[4.77,1.24,-10.04],78],
 ['Tendedero','Tendedero',[14.18,revisionPB?5.8:4.33,revisionPB?-11.88:-11.38],[12.98,1.08,revisionPB?-9.56:-9.96],51],
 ['Privacidad del hall','Acceso',[3.71,1.68,-5.43],[4.2,1.47,-7.16],83],
 ['Baños alineados · oeste','Lateral oeste',[-9.8,4.1,1.3],[1.2,3.45,-5.5],39],
 ['Toilette · ventana oeste','Toilette',[2.69,1.57,-4.81],[1.14,1.48,-4.73],78],
 ['Baño PA · ventana oeste','Baño PA oeste',[2.59,4.94,-5.83],[1.16,4.66,-5.24],83],
 ['Trabajo y balcón','Estudio',[6.62,4.94,-8.41],[8.10,4.51,-9.97],89],
 ['Guardado del estudio','Biblioteca',[8.56,4.84,-9.59],[6.26,4.66,-9.555],73],
 ['Escalera desde el hall','Escalera',[2.35,1.72,-5.58],[2.18,2.51,-9.1],82],
 ['Descanso sin ventana','Primer tramo',[1.73,2.92,-8.84],[2.1,3.98,-10.95],85],
 ['Segundo tramo','Descanso',[2.29,3.66,-10.59],[2.39,3.25,-7.8],92],
 ['Distribuidor de planta alta','Pasillo PA',[1.47,4.91,-7.57],[5.46,4.52,-7.9],81],
 ['Vacío del comedor','Doble altura',[4.98,4.95,-7.23],[4.61,4.1,-10.9],81],
 ['Dormitorio 3 hacia el frente','Dormitorio 3',[6.43,4.91,-6.56],[7.74,4.41,-4.65],79],
 ['Dormitorio 2 hacia el frente','Dormitorio 2',[5.23,4.86,-6.66],[4.31,4.28,-4.41],77],
 ['Ambos dormitorios','Dormitorios PA',[5.93,14.8,-5.24],[5.93,3.35,-5.26],23,1]
];
if(window.landingPlan){
 views[26]=['Ventana de la escalera','Ventana escalera',[1.73,3.44,-9.26],[2.10,3.95,-10.95],72];
}
if(alt){
 views[5]=['Living hacia la galería','Living',[7.86,1.58,-7.28],[8.61,2.85,-9.58],91];
 views[23]=['Trabajo hacia el jardín','Estudio',[4.18,4.94,-8.52],[5.69,4.47,-9.83],87];
 views[24]=['Biblioteca de pared a pared','Biblioteca',[5.53,4.91,-9.82],[3.45,4.59,-9.6],79];
 views[29]=['Pasarela sobre el living','Doble altura',[6.96,4.92,-8.44],[8.47,2.25,-9.67],82];
}
if(arco){
 views[5]=['Living hacia la televisión','Living',[8.75,1.66,-7.75],[5.3,1.15,-9.75],72];
 views[16]=['Lavadero bajo el segundo tramo','Lavadero',[2.6,1.62,-8.45],[3.05,1.0,-10.6],92];
 views[17]=['Arco y distribuidor','Arco',[5.45,1.5,-7.12],[4.15,1.75,-8.75],80];
 views[19]=['Privacidad del hall','Acceso',[4.11,1.68,-5.43],[4.6,1.47,-7.16],83];
 views[25]=['Escalera en L desde el hall','Escalera',[3.2,1.68,-6.1],[1.72,2.3,-9.6],80];
 views[26]=['Primer tramo hacia el giro','Primer tramo',[1.72,2.35,-7.3],[1.85,2.75,-10.6],80];
 views[27]=['Segundo tramo sobre el lavadero','Descanso',[1.75,3.95,-10.4],[3.9,4.4,-10.3],90];
}
if(aligned){
 views[6]=['Estudio alineado desde el jardín','Alineación',[16,10,-21],[8.4,3.3,-10],49];
 views[23]=['Trabajo hacia el jardín','Estudio',[6.82,4.94,-8.48],[8.55,4.52,-9.88],88];
 views[24]=['Biblioteca y guardado','Biblioteca',[8.05,4.94,-10.46],[6.33,4.63,-9.54],86];
 views[29]=['Doble altura del comedor','Doble altura',[4.9,4.95,-7.42],[5.55,1.4,-9.55],83];
}
// Con el arco la doble altura se mira desde el rellano de llegada.
if(arco)views[29]=['Doble altura sobre el living','Doble altura',[4.6,4.95,-9.9],[6.6,1.5,-9.2],82];
if(acc){
 views[16]=['Lavadero transversal','Lavadero',[4.62,1.62,-9.58],[2.7,1.0,-8.72],94];
 views[17]=['Paso privado hacia el vestidor','Paso',[6.6,1.6,-10.35],[3.6,1.45,-10.5],80];
 views[19]=['Entrada directa a la piedra','Acceso',[4.3,1.65,-5.85],[3.4,1.35,-8.0],84];
 views[25]=['Escalera desde el hall','Escalera',[3.9,1.68,-6.0],[1.72,2.3,-9.6],80];
}
if(up){
 views[4]=['Planta alta','Planta alta',[7.2,24,1],[4.8,3.4,-7.4],37,1];
 views[6]=['Planta alta desde el jardín','PA jardín',[14,8.6,-21],[6.4,3.6,-9],46];
 views[13]=['Baño de planta alta','Baño PA',[2.62,11.6,-7.06],[2.62,3,-7.07],32,1];
 views[22]=['Baño PA hacia la ducha','Baño PA oeste',[3.74,4.94,-6.62],[1.5,4.25,-7.25],80];
 views[23]=['Puesto de trabajo','Estudio',[4.72,4.94,-5.0],[1.4,4.3,-4.85],74];
 views[24]=['Biblioteca del estudio','Biblioteca',[3.0,4.94,-4.62],[2.55,4.6,-6.2],96];
 views[28]=['Pasillo recto de 1 m','Pasillo PA',[4.54,4.94,-10.6],[4.54,4.45,-6],72];
 views[29]=conAltura?['Vacío sobre el living','Doble altura',[4.5,4.95,-10.35],[7.4,2.1,-10.2],84]:['Cubierta baja sobre el living','Cubierta baja',[10.6,7.6,-17],[6.4,3.7,-9.4],46];
 if(conAltura)views[5]=['Living con vacío hacia el jardín','Living',[6.3,1.45,-7.75],[6.75,3.05,-10.6],86];
 views[30]=['Dormitorio 3 hacia el jardín','Dormitorio 3',[5.42,4.94,-6.95],[7.7,4.25,-9.1],82];
 views[31]=['Dormitorio 2 hacia el frente','Dormitorio 2',[5.42,4.94,-5.75],[7.7,4.2,-3.7],82];
 views[32]=['Ambos dormitorios','Dormitorios PA',[6.66,14.8,-6.35],[6.66,3.35,-6.36],25,1];
}
if(tres){
 views[13]=['Baño en L','Baño PA',[2.55,11.9,-8.4],[2.55,3,-8.41],35,1];
 views[22]=['Ducha con ventana lateral','Ducha PA',[3.58,4.94,-7.36],[1.5,4.4,-7.42],80];
 views[23]=['Estudio al frente','Estudio',[4.6,4.94,-5.3],[1.4,4.3,-5.75],78];
 views[24]=['Biblioteca del estudio','Biblioteca',[3.0,4.94,-5.08],[2.4,4.6,-6.88],96];
 views[28]=['Pasillo recto de 1 m','Pasillo PA',[4.34,4.94,-10.6],[4.34,4.45,-6],72];
 if(conAltura)views[29]=['Vacío sobre el living','Doble altura',[4.05,4.95,-10.62],[7.0,2.2,-10.85],84];
 views[30]=['Dormitorio flexible','Dormitorio 3',[5.15,4.94,-7.50],[7.1,4.2,-9.6],84];
 views[31]=['Dormitorio de la bebé','Dormitorio 2',[5.15,4.94,-6.85],[6.75,4.1,-4.6],84];
 views[32]=['Ambos dormitorios','Dormitorios PA',[6.46,14.8,-7.15],[6.46,3.35,-7.16],25,1];
}
if(amplia){
 views[23]=['Estudio con ventana lateral','Estudio',[5.12,4.94,-8.72],[7.2,4.2,-7.55],84];
 views[24]=['Biblioteca de 3 m','Biblioteca',[7.70,4.94,-7.98],[5.7,4.6,-9.2],92];
 views[29]=['Doble altura sobre el living','Doble altura',[4.05,4.95,-10.62],[7.2,2.0,-10.05],84];
 views[30]=['Dormitorio 3 al frente','Dormitorio 3',[4.62,4.94,-5.86],[1.9,4.1,-4.95],84];
 views[32]=['Ambos dormitorios al frente','Dormitorios PA',[4.6,14.8,-5.45],[4.6,3.35,-5.46],27,1];
}
if(compact)views[8]=['Suite · salida al patio','Suite',[4.24,1.60,-14.64],[3.43,1.17,-17.45],81];
if(compact){
 views.push(['Antebaño desde el vestidor','Antebaño',[4.34,1.60,-11.90],[1.84,1.36,-11.54],67]);
 if(tres){
  views.push(['Baño en L hacia la mesada','Baño en L',[3.42,4.94,-7.14],[2.96,4.15,-9.5],82]);
  if(balcon)views.push(['Balcón del estudio','Balcón',[4.52,4.94,-4.32],[1.5,4.35,-4.25],84]);
 }
 else if(up)views.push(['Guardado sobre el lavadero','Guardado',[3.80,4.94,-8.10],[2.65,4.25,-9.55],86]);
 views[12]=['Baño y antebaño','Baño suite',[2.10,7.65,-12.90],[2.10,.10,-12.91],39,2];
}
if(revisionPB){
 views[28]=['Pasillo PA · ventana al jardín','Pasillo PA',[4.34,4.91,-8.54],[4.34,4.68,-11],64];
 views[26]=['Paño fijo del hall antes de la escalera','Ventana escalera',[4.54,1.63,-6.44],[1.25,1.60,-7.43],55];
 views[18]=['Cochera y patio de servicio','Tendedero',[18,12,-6],[11.7,0,-9.45],54];
}
if(compact)$('shade').closest('label').hidden=true;
let index=0,study=false,dirty=false;
const awning=compact?null:box(1.36,SY+.12,5.19,SY+.96,2.91,3.04,M.anth,G.roof);
// Tres aros colgados del cielorraso de cada variante con dos tensores por aro.
{
 const x=aligned?diningX:alt?5.77:4.97,n=aligned?diningN:alt?9.24:9.65,low=alt||arco;
 for(let i=0;i<3;i++){
  const radius=.44+i*.07,h=low?2.36+i*.23:4.15+i*.48,top=low?C1:C2;
  const ring=new THREE.Mesh(new THREE.TorusGeometry(radius,.019,6,48),circuits[3].face);
  ring.position.set(x,h,-n);ring.rotation.x=1.2+i*.38;G.pa.add(ring);
  for(const side of [-1,1])part(new THREE.CylinderGeometry(.004,.004,top-h,6),x+side*radius,n,(top+h)/2,M.metal,G.pa);
 }
}
// Superficie superior libre para fotovoltaica y patio de equipos ventilado.
const roofStudy=new THREE.Group();S.add(roofStudy);
const blue=new THREE.MeshBasicMaterial({color:'#487d92',opacity:.56,transparent:true});
// Las plantas altas nuevas corren los equipos 60 cm al norte y acortan la reserva solar.
const eq=up?.6:0,pv=up?[6.70,9.35]:[7.35,10.35];
const pvx=tres?7.8:8;
const reserve=box(2,pv[0],pvx,pv[1],6.256,6.269,blue,roofStudy,false);
for(let x of [2,pvx-.04])box(x,pv[0],x+.04,pv[1],6.27,6.29,M.aber,roofStudy,false);
for(let y of [pv[0],pv[1]-.04])box(2,y,pvx,y+.04,6.27,6.29,M.aber,roofStudy,false);
for(let x of [3.01,4.35,5.69]){
 box(x-.54,4.57+eq,x+.54,5.25+eq,6.25,6.34,M.anth,G.roof);
 soft(x,4.92+eq,6.712,.938,.486,.746,M.white,.035,G.roof);
 const fan=part(new THREE.CylinderGeometry(.282,.282,.04,32),x-.1,5.178+eq,6.716,M.aber,G.roof);fan.rotation.x=Math.PI/2;
 for(let i=-4;i<=4;i++)box(x-.36,5.205+eq,x+.16,5.217+eq,6.71+i*.055,6.724+i*.055,satin,G.roof);
}
for(let x of [2.05,6.63])box(x,4.06+eq,x+.06,5.88+eq,6.25,7.38,M.anth,G.roof);
for(let y of [4.06+eq,5.85+eq])for(let i=0;i<10;i++){
 const z=6.36+i*.105;
 box(2.05,y,6.69,y+.124,z,z+.042,M.anth,G.roof).rotation.x=.78;
}
if(!up)for(let y=4.32;y<10.6;y+=.65)box(8.07,y,8.86,y+.625,6.25,6.276,M.walk,G.roof);
window.projectGeo=GEO;

// Intersecciones de rayos contra sólidos opacos. Los vidrios claros dejan pasar el rayo.
S.updateMatrixWorld(true);
// Coordenadas Three en metros. Capturar las cajas antes de agrupar los materiales.
const solids=[], radius=.19, height=1.72, person={x:0,y:0,z:0}, probe=new THREE.Vector3();
const clamp=THREE.MathUtils.clamp;
let walking=false;
for(const group of Object.values(G))group.traverse(o=>{
 if(!o.isMesh||o.isInstancedMesh||[M.zanca,M.led,M.leafA,M.leafB,M.vine,M.olive,M.water].includes(o.material))return;
 const b=new THREE.Box3().setFromObject(o);
 if(b.max.y<-.1||b.min.y>5.2||b.max.y-b.min.y<.01)return;
 solids.push({b,o});
});
// Índice de celdas de 1 m para evitar recorrer el mobiliario completo en cada paso.
const nearCell=new Map();
for(const item of solids){
 const {min,max}=item.b;
 for(let x=Math.max(0,Math.floor(min.x-radius));x<=Math.min(17,max.x+radius);x++){
  for(let z=Math.max(-30,Math.floor(min.z-radius));z<=Math.min(4+Math.ceil(lotDY),max.z+radius);z++){
   const key=x*40+z;
   if(!nearCell.has(key))nearCell.set(key,[]);
   nearCell.get(key).push(item);
  }
 }
}
function arrange(d,v){
 d.value=v;
 for(const p of d.parts){
  p.move(v);p.pivot.updateWorldMatrix(true,true);p.inv.copy(p.pivot.matrixWorld).invert();
 }
}
doors.forEach(d=>arrange(d,0));
function obstructs(d,{x,y,z}){
 if(y>=d.base.position.y+d.H||y+height<=d.base.position.y)return false;
 return d.parts.some(p=>{
  // En la ventana alta sólo el extremo inferior de la hoja alcanza la cabeza.
  probe.set(x,d.mode==='tilt'?Math.min(y+height,d.base.position.y+d.H):y,z).applyMatrix4(p.inv);
  if(p.side)probe.x*=p.side;
  return (probe.x-clamp(probe.x,0,p.width))**2+Math.max(0,Math.abs(probe.z)-p.depth/2)**2<radius**2;
 });
}
function advanceDoor(d,dt){
 const old=d.value,end=old+clamp(d.target-old,-dt*1.55,dt*1.55);
 const steps=Math.ceil(Math.abs(end-old)/.035);
 for(let j=1;j<=steps;j++){
  const prev=d.value;
  arrange(d,j===steps?end:old+(end-old)*j/steps);
  if(walking&&obstructs(d,person)){
   arrange(d,prev);d.target=old<end?0:1;
   return false;
  }
 }
 return true;
}
// El cilindro puede salvar un peldaño. Se comprueba también la altura libre.
function support(x,z,y){
 if(x<.25||x>17||z>4+lotDY||z< -29.7+lotDY||x>8&&x<13&&z< -20.8+lotDY&&z> -25.2+lotDY)return null;
 let floor=0,ceil=Infinity;
 for(const {b:{min,max},o} of nearCell.get(Math.floor(x)*40+Math.floor(z))||[]){
  if(!o.visible||x<min.x-radius||x>max.x+radius||z<min.z-radius||z>max.z+radius)continue;
  if((x-clamp(x,min.x,max.x))**2+(z-clamp(z,min.z,max.z))**2>=radius**2)continue;
  if(max.y<=y+.207)floor=Math.max(floor,max.y);
  else ceil=Math.min(ceil,min.y);
 }
 if((typeof blocksShade==="function"&&blocksShade(x,floor,z))||ceil<floor+height||floor<y-.35||doors.some(d=>obstructs(d,{x,y:floor,z})))return null;
 return floor;
}
function stride(dx,dz){
 const steps=Math.ceil(Math.hypot(dx,dz)/.035);
 for(let i=0;i<steps;i++){
  for(const axis of ['x','z']){
   const next={...person};next[axis]+=(axis==='x'?dx:dz)/steps;
   const y=support(next.x,next.z,next.y);
   if(y!==null){person[axis]=next[axis];person.y=y}
  }
 }
}
const stops=[
 ['Entrada',3.81,3.3,0,0],['Living',7.15,7.65,0,-1.07],['Cocina',8.39,7.43,0,2.56],
 ['Comedor',7.12,10.37,0,2.16],['Galería',7.36,12,0,0],['Jardín',7.34,26.8,0,3.14],
 ['Suite',compact?4.18:4.56,compact?15.29:17.98,0,compact?.53:2.35],['Escalera',1.73,6.56,0,0],['Distribuidor PA',3.18,7.64,S1,-1.57],
 ['Dormitorio 2',5.22,6.14,S1,2.42],['Dormitorio 3',6.51,6.13,S1,-2.42],
 ['Estudio',alt?4.32:6.72,9.96,S1,-2.40,-.32],['Terraza',7.38,11.79,S1,-1.52],['Cochera',10.65,1.35,0,0],
 ['Toilette',2.24,4.94,0,1.57],['Baño suite',2.39,11.65,0,.46],
 ['Baño PA',2.36,6.4,S1,2.22],['Lavandería',2.72,8.71,0,.18,-.38],
 ['Vestidor',4.06,11.76,0,0],['Tendedero',13.43,revisionPB?10.82:10.36,.06,2.75,-.26],
 ['Mirador Andes',3.75,13.3,S1,103.5*Math.PI/180,.035],['Pileta · solárium',13.17,22.8,0,1.78,-.22],
 [alt?'Retorno del balcón':'Balcón del estudio',10.55,9.13,3.40,0,-.16],['Churrasquera',11.68,13.42,.15,-1.57,-.17],['Hall',3.82,5.59,.15,-.24,-.12],
 ['Primer tramo',1.73,8.84,1.394,0,.48],['Descanso',2.75,10.45,2.106,Math.PI,-.1],
 alt?['Pasarela',6.97,9,S1,-1.35,-.65]:['Doble altura',4.98,7.42,S1,.1,-.25]
];
if(arco){
 stops[0]=['Entrada',4.17,3.3,0,0];
 stops[1]=['Living',8.3,7.75,0,1.2];
 stops[3]=['Comedor',8.9,10.55,0,-1.2];
 stops[17]=['Lavandería',3.0,8.95,0,.6,-.38];
 stops[24]=['Hall',4.2,5.7,.15,.3,-.12];
 stops[25]=['Primer tramo',1.72,8.84,FL+st*8,0,.48];
 stops[26]=['Descanso',1.72,10.4,FL+st*12,-1.57,-.1];
}
if(acc){
 stops[17]=['Lavandería',3.95,8.9,0,1.57,-.3];
 stops[24]=['Hall',4.2,6.4,.15,.3,-.12];
}
if(compact){
 stops[15]=['Baño suite',2.52,12.68,FL,.55,-.26];
 stops.push(['Antebaño',4.08,11.84,FL,1.72,-.16]);
}
if(aligned){
 stops[11]=['Estudio',7.03,9.85,S1,-1.96,-.28];
 stops[12]=['Galería norte',7.6,13.5,FL,Math.PI];
 stops[20]=['Jardín oeste',5.98,15.3,0,1.6];
 stops[22]=['Biblioteca',7.88,10.36,S1,2.12];
}
if(up){
 stops[8]=['Distribuidor PA',4.54,7.4,S1,Math.PI];
 stops[9]=['Dormitorio 2',5.78,5.55,S1,-2.42];
 stops[10]=['Dormitorio 3',5.80,7.08,S1,-.75];
 stops[11]=['Estudio',3.35,4.95,S1,1.5,-.2];
 stops[16]=['Baño PA',3.3,6.75,S1,1.0];
 stops[22]=['Biblioteca',2.95,4.80,S1,0];
 stops[27]=[conAltura?'Doble altura':'Llegada a planta alta',4.2,10.3,S1,conAltura?-1.5:Math.PI,-.25];
 if(!tres)stops.push(['Guardado',3.42,8.62,S1,.75,-.15]);
}
if(tres){
 stops[8]=['Distribuidor PA',4.34,7.9,S1,Math.PI];
 stops[9]=['Dormitorio 2',5.98,6.12,S1,-2.7];
 stops[10]=['Dormitorio 3',5.95,8.1,S1,-.6];
 stops[11]=['Estudio',3.45,5.45,S1,1.45,-.2];
 stops[16]=['Baño PA',3.3,7.42,S1,.25,-.3];
 stops[22]=['Biblioteca',2.95,5.40,S1,0];
 stops[27][1]=4.3;
 if(amplia){
  stops[10]=['Dormitorio 3',3.35,5.35,S1,1.35,-.15];
  stops[11]=['Estudio',5.55,8.42,S1,-2.25,-.2];
  stops[22]=['Biblioteca',5.9,7.98,S1,0];
 }
 if(balcon)stops.push(['Balcón',3.6,4.31,S1+.004,Math.PI,-.1]);
}

const blockers=[];
S.traverse(o=>{
 if(!o.isMesh||!o.castShadow||[M.rail,M.glass,M.led].includes(o.material))return;
 const geo=o.geometry;if(!geo.boundingBox)geo.computeBoundingBox();
 const matrix=new THREE.Matrix4();
 for(let j=0;j<(o.count??1);j++){
  if(o.isInstancedMesh){o.getMatrixAt(j,matrix);matrix.premultiply(o.matrixWorld)}
  else matrix.copy(o.matrixWorld);
  const b=geo.boundingBox.clone().applyMatrix4(matrix);
  if(b.max.y<.26)continue;
  blockers.push({b,o,moving:o.parent?.parent?.parent===doorRoot});
 }
});
const sampleGroups=[
 [arco?'Living norte':'Comedor norte',diningStart,8.8,.15,2.95,socialN+.021],
 ['Cocina sur',...kitchenWindow,frontPB-.02,false,true],
 ['Suite norte',2.48,4.64,.6,2.7,SY+.021],
 amplia?['Estudio este',...officeDoor,8.181,true]:tres?['Estudio sur',...officeDoor,4.66,false,true]:up?['Estudio · balcón',...officeDoor,4.23,false,true]:['Estudio norte',...officeDoor,11.021],
 ['Rayos al televisor',9.15,XC-.15,.15,2.75,socialN+.021],
 [arco?'Comedor norte':'Living norte',9.15,XC-.15,.15,2.75,socialN+.021],
 ['Paso al jardín',diningStart,8.8,.15,2.95,socialN+.021],
 ['Suite este',...suiteDoor,5.381,true],
 ['Dormitorio 2 sur',...southPA[0],frontPA-.02,false,true],
 dorm3.face==='S'?['Dormitorio 3 sur',...dorm3.dims,frontPA-.02,false,true]:dorm3.face==='E'?['Dormitorio 3 este',...dorm3.dims,tres?8.181:8.381,true]:['Dormitorio 3 norte',...dorm3.dims,tres?10.441:9.641],
 ...(amplia?[['Living · ventana alta',5.33,7.80,4.05,5.75,11.321]]:alt?[['Living · ventana alta',7.95,9.15,4.85,5.50,11.021]]:[])
].map(([name,lo,hi,z1,z2,offset,east,south])=>{
 const points=[];
 for(let i=0;i<5;i++)for(let j=0;j<5;j++){
 const a=lo+(hi-lo)*(i+.5)/5,b=z1+(z2-z1)*(j+.5)/5;
 points.push(new THREE.Vector3(east?offset:a,b,east?-a:-offset));
 }
 return {name,points,east,south};
});
const ray=new THREE.Ray(),hit=new THREE.Vector3();
function probes(p){
 ray.direction.set(p.x,p.y,p.z);
 const relevant=blockers.filter(({o,b})=>o.visible&&b.max.y>.55&&(p.x>0?b.max.x>1.7:b.min.x<(alt?11.1:9.03)));
 $('probes').innerHTML=sampleGroups.map(({name,points,east,south},id)=>{
 if(id===4||id===6||(compact&&id===2))return '';
 let count=0;
 if(p.y>0&&(east?p.x>0:south?p.z>0:p.z<0)){
 for(const point of points){
 ray.origin.copy(point);
 if(!relevant.some(({b})=>ray.intersectBox(b,hit)!==null))count+=shadeFactor(id,point);
 }
 }
 return '<div><span>'+name+'</span><meter min="0" max="25" value="'+count+'"></meter><b>'+Math.round(count*4)+' %</b></div>';
 }).join('');
}
// Tapas de los muros cortados. No aportan sombra a la escena.
const caps=[null,new THREE.Group(),new THREE.Group()];
for(let level of [1,2]){
 const z=level===1?4.91:1.7;
 const mat=new THREE.MeshBasicMaterial({color:0x353c38});
 for(const w of GEO.wall){
  if(w.z1>=z||w.z2<=z)continue;
  const piece=(a,b)=>{
   if(b<=a)return;
   const x=w.dir==='x',mid=(a+b)/2;
   part(new THREE.BoxGeometry(x?b-a:w.t,.012,x?w.t:b-a),x?mid:w.c,x?w.c:mid,z-.007,mat,caps[level]).castShadow=false;
  };
  let start=w.a;
  for(const [a,b,s,h] of w.ops)if(s<z&&h>z){piece(start,a);start=b}
  piece(start,w.b);
 }
 S.add(caps[level]);
}
// Fusionar geometría estática por material para reducir las llamadas de dibujo.
function batch(){
 const groups=new Map();
 S.updateMatrixWorld(true);
 for(const g of Object.values(G)){
 for(const o of g.children){
  if(!o.isMesh||o.isInstancedMesh||Array.isArray(o.material)||o.material.transparent||o===awning)continue;
  const k=o.material.id+"-"+o.castShadow+"-"+Math.floor(o.position.z/9)+"-"+Math.floor(o.position.y/3.35);
  if(!groups.has(k))groups.set(k,[]);
  groups.get(k).push(o);
 }
 }
 for(const list of groups.values()){
  if(list.length<2)continue;
  const parts=list.map(o=>o.geometry.clone().applyMatrix4(o.matrixWorld));
  const m=new THREE.BufferGeometry();
  for(const attr of ['position','normal','uv']){
   const size=attr==='uv'?2:3;
   const data=new Float32Array(parts.reduce((s,g)=>s+g.attributes.position.count*size,0));
   let start=0;
   for(const g of parts){
    if(g.attributes[attr])data.set(g.attributes[attr].array,start);
    start+=g.attributes.position.count*size;
   }
   m.setAttribute(attr,new THREE.BufferAttribute(data,size));
  }
  const indices=[];let base=0;
  for(const g of parts){
   const n=g.attributes.position.count;
   if(g.index)for(const i of g.index.array)indices.push(base+i);
   else for(let i=0;i<n;i++)indices.push(base+i);
   base+=n;
  }
  m.setIndex(indices);
  const mesh=new THREE.Mesh(m,list[0].material);
  mesh.castShadow=list[0].castShadow;mesh.receiveShadow=true;
  S.add(mesh);
  list.forEach(o=>o.removeFromParent());
 }
}
batch();

R.shadowMap.autoUpdate=false;
// Refinado: con la imagen quieta se promedian cuadros con la cámara, el sol y la luz de cielo
// apenas corridos. Suaviza bordes y sombras y oscurece los rincones que ven menos cielo.
const refine={frame:0,n:0,timer:0,total:innerWidth<900?24:72,on:!/[?&]simple\b/.test(location.search)};
{
 const quad=new THREE.PlaneGeometry(2,2),flat=new THREE.OrthographicCamera(-1,1,1,-1,0,1);
 const shader=(body,blend)=>new THREE.ShaderMaterial({depthTest:false,depthWrite:false,transparent:true,toneMapped:false,...blend,
  uniforms:{img:{value:null},k:{value:1}},vertexShader:'varying vec2 q;void main(){q=uv;gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader:'uniform sampler2D img;uniform float k;varying vec2 q;void main(){'+body+'}'});
 const add=shader('gl_FragColor=texture2D(img,q);',{blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneFactor});
 const show=shader('gl_FragColor=texture2D(img,q)/k;',{blending:THREE.NoBlending});
 const pass=new THREE.Scene(),mesh=new THREE.Mesh(quad,add),size=new THREE.Vector2(),origin=new THREE.Vector2();
 mesh.frustumCulled=false;pass.add(mesh);
 let grab,sum,sunHome=new THREE.Vector3(),hemiHome=0,ambHome=0,last=0,slow=0;
 const halton=(i,b)=>{let f=1,x=0;while(i){f/=b;x+=f*(i%b);i=Math.floor(i/b)}return x};
 refine.stop=()=>{
  clearTimeout(refine.timer);cancelAnimationFrame(refine.frame);refine.frame=0;
  if(!refine.n)return;
  refine.n=0;sun.position.copy(sunHome);hemi.intensity=hemiHome;amb.intensity=ambHome;skyLight.intensity=0;
  cam.updateProjectionMatrix();R.shadowMap.needsUpdate=true;
 };
 const step=now=>{
  // Si el equipo no acompaña, conservar lo ya acumulado.
  if(last&&now-last>140)slow++;last=now;
  if(refine.n>=refine.total||slow>3||document.hidden){refine.frame=0;return}
  R.getDrawingBufferSize(size);
  if(!sum||sum.width!==size.x||sum.height!==size.y){
   sum?.dispose();grab?.dispose();
   sum=new THREE.WebGLRenderTarget(size.x,size.y,{type:THREE.HalfFloatType,depthBuffer:false});
   grab=new THREE.FramebufferTexture(size.x,size.y,THREE.RGBAFormat);
  }
  if(!refine.n){sunHome.copy(sun.position);hemiHome=hemi.intensity;ambHome=amb.intensity}
  const i=++refine.n,a=halton(i,2),b=halton(i,3),c=halton(i,5),e=halton(i,7);
  const pr=cam.projectionMatrix;cam.updateProjectionMatrix();
  pr.elements[8]+=(a-.5)*2/size.x;pr.elements[9]+=(b-.5)*2/size.y;cam.projectionMatrixInverse.copy(pr).invert();
  // Disco solar ampliado y cúpula muestreada por coseno.
  const t=c*Math.PI*2,q=Math.sqrt(e)*.8;
  sun.position.copy(sunHome).add(new THREE.Vector3(Math.cos(t)*q,Math.sin(t*1.7)*q*.5,Math.sin(t)*q));
  const w=halton(i,2)*Math.PI*2,h=Math.sqrt(halton(i,3)*.94);
  skyLight.position.copy(tgt.position).add(new THREE.Vector3(Math.cos(w)*h,Math.sqrt(1-h*h),Math.sin(w)*h).multiplyScalar(60));
  // Con la luz de la casa ya calculada, el cielo sale del volumen.
  if(!refine.lit){hemi.intensity=hemiHome*.72;amb.intensity=ambHome*.9;skyLight.intensity=hemiHome*.6}
  R.shadowMap.needsUpdate=true;R.render(S,cam);
  R.copyFramebufferToTexture(origin,grab);
  const auto=R.autoClear,clip=R.clippingPlanes;R.clippingPlanes=[];R.shadowMap.needsUpdate=false;
  R.autoClear=i===1;mesh.material=add;add.uniforms.img.value=grab;R.setRenderTarget(sum);if(i===1)R.clear();R.autoClear=false;R.render(pass,flat);
  R.setRenderTarget(null);mesh.material=show;show.uniforms.img.value=sum.texture;show.uniforms.k.value=i;R.render(pass,flat);
  R.autoClear=auto;R.clippingPlanes=clip;
  refine.frame=requestAnimationFrame(step);
 };
 refine.start=()=>{clearTimeout(refine.timer);if(refine.on&&!trazado&&R.capabilities.isWebGL2)refine.timer=setTimeout(()=>{last=slow=0;refine.frame=requestAnimationFrame(step)},320)};
}
function draw(){
 refine.stop();
 if(dirty)return;dirty=true;
 requestAnimationFrame(()=>{
 dirty=false;
 window.p20Horizonte?.();
 refine.real?.check(refine.lit=!!(refine.real.on&&refine.real.ready&&!trazado&&!R.clippingPlanes.length));exposure();
 R.render(S,cam);$('loading')?.remove();window.p20Refine=refine;refine.start();
 if(trazado){
  const saved=R.clippingPlanes,auto=R.autoClear;
  R.clippingPlanes=[];R.autoClear=false;
  R.render(serviceOverlay,cam);
  R.autoClear=auto;R.clippingPlanes=saved;
 }
 const arrow=$('needle');
 if(arrow){
 const angle=orbit.getAzimuthalAngle()/D-rotation;
 arrow.style.transform='rotate('+angle+'deg)';
 arrow.firstChild.style.transform='rotate('+(-angle)+'deg)';
 }
 });
}
function lighting(){
 canopy.visible=!($('deciduous').checked&&dayOfYear>=152&&dayOfYear<=243);
 setSun();if(study)probes(solar(dayOfYear,hour,rotation));R.shadowMap.needsUpdate=true;draw();
}
function fit(){
 const w=innerWidth,h=innerHeight;
 cam.aspect=w/h;
 if(walking){cam.clearViewOffset();cam.fov=w<h?85:68;cam.updateProjectionMatrix();R.setSize(w,h,false);draw();return}
 const base=views[index][4],portrait=w<h,free=w-(study&&w>800?350:0);
 cam.fov=Math.min(106,2*Math.atan(Math.tan(base*D/2)*Math.max(1,(index===0?1.45:1.22)*h/free))/D);
 if(index===20)cam.fov=Math.max(cam.fov,2*Math.atan(.42*h/free)/D);
 if(w<=800&&index>=12&&index<=13)cam.fov=study?61:44;if(w<=800&&index===0)cam.fov=2*Math.atan(.28*h/w)/D;const offset=study&&w<=800?h*.155:w<=800?0:36;
 if(index===0&&w>800)cam.fov=Math.max(cam.fov,2*Math.atan(.169*h/Math.max(200,h-260))/D);
 if(study&&w<=800&&index>0&&index<12)cam.fov=Math.max(cam.fov,75);
 if(index===3||index===4)cam.fov=Math.max(cam.fov,2*Math.atan((index===3?.31:.25)*h/Math.max(210,h-246))/D);
 cam.setViewOffset(w,h,study&&w>800?-165:0,offset,w,h);
 cam.updateProjectionMatrix();R.setSize(w,h,false);draw();
}
function select(n){
 index=n;roofStudy.visible=n===14;$('roof').hidden=n!==14;
 const [title,label,p,t,f,cut]=views[n];
 cam.position.set(...p);if(n===0&&innerWidth<=800)cam.position.set(...(window.p20Paisaje?[30,5.4,-30]:[50,49,-61]));orbit.target.set(...t);
 // Las vistas que miran hacia arriba necesitan bajar del horizonte: si no, la órbita sube la cámara a la losa.
 orbit.maxPolarAngle=t[1]>p[1]?2.5:1.545;
 orbit.minDistance=n>=5?.45:2;
 $('scene').value=n;
 caps[1].visible=cut===1;caps[2].visible=cut===2;
 R.clippingPlanes=cut?[new THREE.Plane(new THREE.Vector3(0,-1,0),cut===2?1.7:4.91)]:[];
 orbit.update();fit();lighting();
 if($('name')){$('name').textContent=title;$('num').textContent=String(n+1).padStart(2,'0');document.querySelectorAll('#views button').forEach((b,i)=>b.setAttribute('aria-pressed',i===n))}
}
orbit.addEventListener('change',draw);addEventListener('resize',fit);

const fmt=x=>x.toFixed(1).replace('.',',');
const clock=h=>[Math.floor(Math.round(h*60)/60),Math.round(h*60)%60].map(x=>String(x).padStart(2,'0')).join(':');
function update(){
 const p=solar(dayOfYear,hour,rotation);
 const d=new Date(Date.UTC(2026,0,dayOfYear));
 $('dateText').textContent=d.toLocaleDateString('es-AR',{day:'numeric',month:'long',timeZone:'UTC'});
 $('date').value=d.toISOString().slice(0,10);
 document.querySelectorAll('[data-day]').forEach(b=>b.classList.toggle('on',+b.dataset.day===dayOfYear));
 $('time').textContent=clock(hour);
 $('hl').textContent=clock(hour)+' h';
 $('rise').textContent='Sale '+clock(p.rise);
 $('set').textContent='Puesta '+clock(p.set);
 $('noon').textContent='Mediodía '+clock(p.noon);
 $('alt').textContent=fmt(p.alt/D)+'°';
 $('az').textContent=fmt(p.az/D)+'° '+['N','NE','E','SE','S','SO','O','NO'][Math.round(p.az/D/45)%8];
 $('year').value=dayOfYear;
 $('walkDay').value=dayOfYear;$('walkHour').value=hour*60;
 $('walkSun').querySelector('summary').textContent=$('dateText').textContent+' · '+clock(hour)+' h';
 $('angles').textContent=p.alt<0?'Sol bajo el horizonte':'Altura '+$('alt').textContent+' · Azimut '+$('az').textContent;
 const x=h=>h*300/24,y=h=>68-Math.max(0,solar(dayOfYear,h,rotation).alt/D)*.69;
 const arc=Array.from({length:193},(_,i)=>x(i/8)+','+y(i/8)).join(' ');
 $('curve').innerHTML='<polyline points="'+arc+'" fill="#fbefd6" stroke="#d49939"/><circle cx="'+x(hour)+'" cy="'+y(hour)+'" r="5" fill="#d78611"/>';
 const slope=p.y/-p.z;
 const length=+$('depth').value;
 const depth=2.8/slope-length;
 $('length').textContent=length.toFixed(2).replace('.',',')+' m';
 const edge=126+length*34, end=Math.max(-400,Math.min(400,126-depth*34));
 $('section').innerHTML='<path fill="#deded4" d="M0 108H300v7H0Z M0 7H'+edge+'v6H0Z"/><path stroke="#467877" stroke-width="3" d="M126 13v95"/>'+
 (p.y>0&&p.z<0?'<path fill="#ffc75877" d="M'+edge+' 13L'+end+' 108H300V13Z"/><path stroke="#dc8d21" d="M'+edge+' 13L'+end+' 108"/>':'')+
 '<g fill="#263a31" font-size="11"><text x="25" y="84">Living</text><text x="143" y="84">Galería</text></g>';
 const text=p.y<=0?'Sol bajo el horizonte.':p.z>=0?'El sol está detrás de la fachada del jardín.':depth>6?'Sol rasante. El alcance depende de los obstáculos frente al ventanal.':depth<=0?'La galería cubre el paño bajo en la sección central.':'El sol podría llegar hasta <b>'+fmt(depth)+' m</b> desde el vidrio sobre el piso, limitado por muros y mobiliario.';
 $('read').innerHTML=text+' <span class="small">Sección ideal sin obstrucciones laterales. Excluye el paño alto.</span>';
 lighting();
}
function toggle(on){
 study=on;if(on)probes(solar(dayOfYear,hour,rotation));$('panel').hidden=!on;
 document.body.classList.toggle('study',on);
 $('model').classList.toggle('active',!on);$('solar').classList.toggle('active',on);
 if(!on)pause();else $('panel').scrollTop=0;
 fit();
}
function choose(i){
 select(i);document.body.classList.toggle('detail',i!==0);
 const button=$('views').children[i];
 if(button)$('views').scrollLeft=button.offsetLeft-($('views').clientWidth-button.offsetWidth)/2;
}
// Cada variante tiene su juego completo de miniaturas. Regenerar con c6b/miniaturas.mjs.
const thumbs=amplia?'c6b/altura4/':tres?(conAltura?'c6b/altura3/':'c6b/nivel3/'):window.landingPlan?(hallL?'c6b/descanso/':'c6b/descanso/libre/'):conAltura?'c6b/altura/':up?'c6b/nivel/':acc?'c6b/acceso/':arco?'c6b/arco/':window.flushPlan?'c6b/frente/':aligned?'c6b/estudio/':alt?'c6b/living/':hallL?'c6b/vistas/':'c6b/libre/vistas/';
views.forEach(([title,label],i)=>{
 $('scene').add(new Option(title,i));let b=document.createElement('button');b.title=title;
 const preview=thumbs+i+'.webp';
 b.innerHTML='<img src="'+preview+'" alt="">'+label;
 b.onclick=()=>choose(i);$('views').append(b);
});
$('scene').onchange=e=>choose(+e.target.value);
$('year').oninput=e=>{dayOfYear=+e.target.value;update()};
let timer,playing;
function pause(){
 clearInterval(timer);playing=null;
 $('playDay').textContent='▷ Recorrer día';$('playYear').textContent='▷ Recorrer año';
}
function play(id){
 const stop=playing===id;pause();if(stop)return;
 playing=id;$(id).textContent='Ⅱ Pausar';
 timer=setInterval(()=>{
 if(id==='playYear')dayOfYear=dayOfYear%365+1;
 else hour=(Math.round(hour*60)+10)%1440/60;
 update();
 },125);
}
$('playDay').onclick=()=>play('playDay');$('playYear').onclick=()=>play('playYear');
$('panel').addEventListener('pointerdown',e=>{if(!e.target.closest('#play'))pause()});
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
function zoom(f){
 const v=cam.position.clone().sub(orbit.target);
 cam.position.copy(orbit.target).addScaledVector(v,f);orbit.update();
}
$('prev').onclick=()=>choose((index+views.length-1)%views.length);
$('next').onclick=()=>choose((index+1)%views.length);
$('views').addEventListener('wheel',e=>{
 if(Math.abs(e.deltaY)>Math.abs(e.deltaX)){e.preventDefault();$('views').scrollLeft+=e.deltaY;}
},{passive:false});
$('plus').onclick=()=>zoom(.8);$('minus').onclick=()=>zoom(1.25);
$('reset').onclick=()=>choose(index);
$('quick').onclick=$('solar').onclick=()=>toggle(true);
$('close').onclick=$('model').onclick=()=>toggle(false);
$('depth').oninput=()=>update();
$('hr').oninput=e=>{hour=+e.target.value/60;update()};
$('noon').onclick=()=>{hour=solar(dayOfYear,12,rotation).noon;update()};
$('north').onchange=e=>{rotation=Math.min(180,Math.max(-180,+e.target.value));e.target.value=rotation;update()};
$('seasons').onclick=e=>{if(e.target.dataset.day){dayOfYear=+e.target.dataset.day;update()}};
$('date').onchange=e=>{if(e.target.value&&e.target.validity.valid)dayOfYear=(e.target.valueAsNumber-Date.UTC(2026,0,1))/86400000+1;update()};
$('deciduous').onchange=lighting;
if(awning)$('shade').onchange=e=>{awning.visible=e.target.checked;lighting()};
$('full').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{document.body.classList.toggle('detail')}};
if(!document.fullscreenEnabled)$('full').style.display='none';
// Acabados CC0 en escala métrica. La textura procedural queda hasta que termina la carga.
// El color final se expresa como objetivo sRGB: se divide por la media del albedo.
const loader=new THREE.TextureLoader();
function finish(name,size,mean,materials,albedo=true){
 const tune=(t,srgb)=>{
  if(srgb)t.encoding=THREE.sRGBEncoding;
  t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.setScalar(1/size);
  t.anisotropy=Math.min(8,R.capabilities.getMaxAnisotropy());
 };
 const nor=loader.load('materiales/'+name+'_nor.webp',()=>{
  tune(nor);
  for(const [m,,rough,depth] of materials){m.bumpMap=null;m.normalMap=nor;m.normalScale.setScalar(depth);if(rough)m.roughness=rough;m.needsUpdate=true}
  draw();
 });
 if(!albedo)return;
 const map=loader.load('materiales/'+name+'.webp',()=>{
  tune(map,true);
  const avg=new THREE.Color(mean);
  for(const [m,goal] of materials){const c=new THREE.Color(goal);m.color.setRGB(c.r/avg.r,c.g/avg.g,c.b/avg.b);m.map=map;m.needsUpdate=true}
  draw();
 });
}
finish('oak_veneer_01',1.3,'#a17e57',[[M.door,'#a9825c',.5,.6],[M.extDoor,'#8a6040',.55,.8],[M.wood,'#a67f59',.5,.6],[oak,'#b8936a',.48,.6],[M.slat,'#94683f',.6,.8],[M.tread,'#8d6644',.45,.6]]);
finish('wood_floor_deck',2.15,'#6e340e',[[M.deck,'#8f5a30',.7,1]]);
finish('stone_wall_02',2.4,'#5e5046',[[M.piedra,'#a18f7a',.9,1.3]]);
if(arco&&!acc)finish('marble_01',2.4,'#b19d7a',[[M.trav,'#cdbfa6',.5,.9]]);
finish('plastered_wall_02',3,'#bbb1a3',[[M.rev,revisionPB?'#f8f5ed':'#ece7dd',.92,.35],...(revisionPB?[[M.greige,'#b7a995',.92,.35],[M.frenteCocina,'#c8bfaf',.92,.35],[M.marcoPA,'#fbf8ef',.92,.35]]:[])]);
finish('concrete_pavement',2.6,'#7f7466',[[M.pisoExt,'#b5afa5',.85,.8],[M.walk,'#bdb7ab',.9,.8]]);
finish('plastered_wall_04',3,'',[[M.int,'',.93,.1]],false);
M.int.map=null;M.int.color.set('#f3efe7');M.pisoInt.color.set('#e9e1d3');
finish('leafy_grass',1.6,'',[[M.grass,'',1,1.1]],false);
finish('rough_linen',.45,'',[[linen,'',.95,.7],[sage,'',.95,.8],[M.bed,'',.95,.5],[M.sofa,'',.95,.8],[M.rug,'',1,1.4]],false);
// Reflejos: un cielo sintético prefiltrado, sólo en superficies lisas para no aclarar los interiores.
const skyReflect=(()=>{
 const scene=new THREE.Scene();
 scene.add(new THREE.Mesh(new THREE.SphereGeometry(50,32,24),new THREE.ShaderMaterial({side:THREE.BackSide,
  vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'varying vec3 d;void main(){float y=normalize(d).y;vec3 c=mix(vec3(.92,.94,.95),vec3(.30,.52,.86),pow(max(y,0.),.55));gl_FragColor=vec4(y<0.?mix(c,vec3(.34,.33,.28),smoothstep(0.,-.08,y)):c,1.);}'})));
 const pm=new THREE.PMREMGenerator(R),out=pm.fromScene(scene,.015).texture;pm.dispose();return out;
})();
const mirrored=[[M.glass,.9],[M.rail,.8],[M.aber,.5],[M.metal,.45],[M.zanca,.4],[M.steel,.8],[satin,.8],[ceramic,.35],[M.top,.3],[M.water,.55],[screen,.25],[M.pisoInt,.12],[M.car,.9]];
S.traverse(o=>{for(const m of [].concat(o.material||[]))if(m.isMeshStandardMaterial&&m.metalness>.2&&m.roughness<.3&&!mirrored.some(q=>q[0]===m))mirrored.push([m,.6])});
for(const [m] of mirrored){m.envMap=skyReflect;m.needsUpdate=true}
M.top.roughness=.22;ceramic.roughness=.14;M.anth.roughness=.5;
M.glass.opacity=.235;M.glass.roughness=.095;
M.pisoInt.roughness=.34;
// Contacto difuso en rincones y debajo de muebles. Mapas estáticos por planta.
function contact(level,x,n,width,depth){
 const tex=document.createElement('canvas'),density=60;
 tex.width=width*density;tex.height=depth*density;
 const pen=tex.getContext('2d');
 pen.scale(density,density);
 for(const {b:{min:a,max:b},o} of solids){
  if(a.y>level+.46||b.y<level+.12||a.y<level-.5||o.material===M.rail)continue;
  if(b.x-a.x>6&&b.z-a.z>5)continue;
  const fade=a.y-level>.18?.12:.26;
  pen.fillStyle='rgba(30,18,11,'+fade+')';
  pen.fillRect(a.x-x,n+depth+a.z,b.x-a.x,b.z-a.z);
 }
 const softMap=document.createElement('canvas');softMap.width=tex.width;softMap.height=tex.height;
 const ctx=softMap.getContext('2d');
 ctx.filter='blur(7px)';ctx.drawImage(tex,0,0);ctx.filter='blur(2px)';ctx.drawImage(tex,0,0);
 const shadow=new THREE.Mesh(new THREE.PlaneGeometry(width,depth),new THREE.MeshBasicMaterial({
  map:new THREE.CanvasTexture(softMap),transparent:true,depthWrite:false,opacity:.84,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1
 }));
 shadow.rotation.x=-Math.PI/2;shadow.position.set(x+width/2,level+.002,-n-depth/2);
 shadow.raycast=()=>{};S.add(shadow);
}
contact(FL,1,frontPB,8,11-frontPB);contact(FL,1,11,4.36,7.56);
contact(FL,9,7.6,2.8,socialN-7.6);contact(FL,5,socialN,7.8,14.4-socialN);
if(alt){
 contact(S1,1.12,3.5,7.88,4.14);contact(S1,3.41,7.64,4.14,3.36);
}else if(tres){
 for(const q of [[1.22,4.90,2.5,1.98],[3.72,4.90,1.12,1.13],[1.22,7,2.5,.82],[2.32,7.82,1.4,1.98],[3.84,6.15,1,4.75],[4.96,4.1,3,amplia?5.16:6.12],...(amplia?[[1.22,4.1,3.62,.8]]:[])])contact(S1+.004,...q);
}else if(up){
 contact(S1+.004,1.22,3.97,3.8,3.91);contact(S1+.004,2.32,7.94,1.62,1.86);contact(S1+.004,3.545,7.94,1.495,2.96);contact(S1+.004,5.16,3.30,3,6.12);
}else{contact(S1,1.12,frontPA,7.88,8.3-frontPA);contact(S1,aligned?6.07:5.99,8.3,aligned?2.93:3.01,2.7);}
// Bajamos el costo mientras se mueve la cámara y recuperamos nitidez al parar.
const nativeRatio=Math.min(devicePixelRatio, innerWidth < 900 ? 1.5 : 2);
R.setPixelRatio(nativeRatio);
let resumeDetail;
function motionResolution(){
 const pixels=innerWidth*innerHeight;
 const limit=R.capabilities.isWebGL2?950000:540000;
 const ratio=Math.min(nativeRatio,Math.sqrt(limit/pixels));
 if(ratio===nativeRatio)return;
 if(R.getPixelRatio()!==ratio)R.setPixelRatio(ratio);
 clearTimeout(resumeDetail);
 resumeDetail=setTimeout(()=>{R.setPixelRatio(nativeRatio);draw()},260);
}
// Lotes móviles por geometría y material. Cada instancia conserva la referencia
// al vano original para selección y el cálculo solar sigue usando sus matrices.
const partsByMat=new Map();
doorRoot.updateMatrixWorld(true);
doorRoot.traverse(o=>{
 if(!o.isMesh||o.material.transparent||o.geometry.type!=='BoxGeometry')return;
 if(!partsByMat.has(o.material))partsByMat.set(o.material,[]);
 partsByMat.get(o.material).push(o);
});
const motionBatches=[];
for(const [mat,objects] of partsByMat){
 if(objects.length<5)continue;
 const batch=new THREE.InstancedMesh(new THREE.BoxGeometry(),mat,objects.length);
 batch.castShadow=batch.receiveShadow=true;
 batch.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
 batch.userData.owners=objects.map(o=>o.parent.userData.door||o.parent.parent.userData.door);
 const scales=objects.map(o=>{
  const {width,height,depth}=o.geometry.parameters;
  // La malla sigue en su grupo para actualizar posición y sombras analíticas.
  o.layers.set(3);o.raycast=()=>{};
  return new THREE.Matrix4().makeScale(width,height,depth);
 });
 S.add(batch);
 motionBatches.push(()=>{
  objects.forEach((o,i)=>batch.setMatrixAt(i,probeMatrix.multiplyMatrices(o.matrixWorld,scales[i])));
  batch.instanceMatrix.needsUpdate=true;
 });
}
const probeMatrix=new THREE.Matrix4();
motionBatches.forEach(sync=>sync());

// Doble roller interior. Ejes en metros del modelo. Las hojas de paso van por separado.
const shades=[],shadeRoot=new THREE.Group();
S.add(shadeRoot);
const linenMap=ctex(256,256,(ctx,w,h)=>{
 ctx.fillStyle='#fffaf3';ctx.fillRect(0,0,w,h);
 for(let i=0;i<w;i+=2){
  ctx.fillStyle=i%8?'#eee9e1':'#dcd5c8';ctx.fillRect(i,0,1,h);
  ctx.fillStyle='rgba(160,143,126,.17)';ctx.fillRect(0,i,w,1);
 }
},.55);
const cassette=std('#dfd7ca',{roughness:.52}),hem=std('#b8ad9c',{metalness:.18,roughness:.44});
const voile=std('#e0d3b9',{map:linenMap,transparent:true,opacity:.68,depthWrite:false,side:THREE.FrontSide});
const opaque=std('#dccfb9',{map:linenMap,bumpMap:linenMap,bumpScale:.0018});
const roomsShade=['Suite','Dormitorio 2','Dormitorio 3','Estudio','Living','Comedor','Cocina'];
const shadeGroups=['Toda la casa','Dormitorios y estudio','Área social',...roomsShade];
const shadeModes=['Abierta','Filtro solar','Blackout'];
const ambientShade={value:new Float32Array(7).fill(1)};
function roller(room,label,probeID,face,c,a,b,bottom,top,pass=false){
 const east=face==='E',sign=face==='S'?1:-1;
 // Cota del vidrio independiente de la caída de la tela. Cajón de 94 mm enrasado arriba.
 const glassTop=top,ceiling=bottom>=S1?C2:C1;
 if(revisionPB)top=ceiling-.051;
 const group=new THREE.Group(),span=b-a,H=top-bottom;
 group.position.set(east?c:(a+b)/2,top,east?-(a+b)/2:-c);
 group.rotation.y=east?Math.PI/2:0;shadeRoot.add(group);
 const sheet={room,label,probeID,face,c,a,b,bottom,top,glassTop,pass,mode:0,group};
 shades.push(sheet);
 function partShade(x,y,d,w,h,t,mat){
  const mesh=new THREE.Mesh(new THREE.BoxGeometry(w,h,t),mat);
  if(revisionPB)d+=.055; // ambas telas del lado interior del muro de 20 cm
  mesh.position.set(x,y,east?-d:-sign*d);
  mesh.userData.roller=sheet;mesh.receiveShadow=true;
  group.add(mesh);return mesh;
 }
 partShade(0,.004,.119,span+.014,.094,.127,cassette);
 for(const end of [-1,1]){
  partShade(end*(span/2-.011),-H/2,.112,.022,H,.084,hem);
  partShade(end*(span/2-.011),-H/2,.158,.019,H,.01,cassette);
 }
 sheet.layers=[voile,opaque].map((mat,i)=>{
  const d=.086+i*.049;
  const fabric=partShade(0,-H/2,d,span-.012,H,.006,mat);
  const bar=partShade(0,-H,d,span-.018,.031,.022,hem);
  fabric.castShadow=true;
  const uv=fabric.geometry.attributes.uv;
  for(let j=0;j<uv.count;j++)uv.setXY(j,uv.getX(j)*span,uv.getY(j)*H);
  return {fabric,bar};
 });
 // Un filtro corta el haz directo. La transmisión difusa se aproxima por ambiente.
 sheet.bounds=new THREE.Box3();
 layoutShade(sheet,0,0);
}
function layoutShade(s,f,b){
 const H=s.top-s.bottom;
 s.filter=f;s.dark=b;
 s.layers.forEach(({fabric,bar},i)=>{
  const v=i?b:f;
  fabric.visible=bar.visible=v>.001;
  fabric.scale.y=Math.max(.001,v);fabric.position.y=-H*v/2;
  bar.position.y=-H*v+.015;
 });
 const cloth=s.layers[f>=b?0:1].fabric;
 cloth.updateWorldMatrix(true,false);
 s.bounds.setFromObject(cloth);
}
if(!compact)roller(0,'Norte',2,'N',SY,2.48,4.64,.60,2.70);
roller(0,compact?'Este · paso':'Este · fijo',7,'E',eastWing,suiteStart,suiteMid,suiteSill,suiteTop,true);
roller(0,compact?'Este · fijo':'Este · paso',7,'E',eastWing,suiteMid,suiteEnd,suiteSill,suiteTop,true);
roller(1,'Sur',8,'S',frontPA,...southPA[0]);
roller(2,{S:'Sur',E:'Este',N:'Norte'}[dorm3.face],9,dorm3.face,dorm3.c,...dorm3.dims);
if(amplia)roller(3,'Este',3,'E',8.06,...officeDoor);
else if(tres)roller(3,balcon?'Balcón · paso':'Sur',3,'S',4.80,...officeDoor,balcon);
else if(up)roller(3,'Balcón · paso',3,'S',4.35,...officeDoor,true);
else if(aligned)roller(3,'Estudio',3,'N',11,...officeDoor);
else if(alt){
 roller(3,'Estudio',3,'N',11,...officeDoor);
 roller(4,'Ventana alta',10,'N',11,7.95,9.15,4.85,5.50);
}
else{
roller(3,'Terraza · paso',3,'N',11,officeDoor[0],7.475,officeDoor[2],officeDoor[3],true);
roller(3,'Terraza · fijo',3,'N',11,7.475,officeDoor[1],officeDoor[2],officeDoor[3],true);
}
roller(socialWest,'Galería · fijo',0,'N',socialN,diningStart,diningMid,.15,3,true);
roller(socialWest,'Galería · paso',0,'N',socialN,diningMid,8.8,.15,3,true);
roller(socialEast,'Galería · fijo',5,'N',socialN,9.15,alt?10.125:10.4,.15,2.75,true);
roller(socialEast,'Galería · paso',5,'N',socialN,alt?10.125:10.4,XC-.15,.15,2.75,true);

roller(6,'Sur · mesada',1,'S',frontPB,...kitchenWindow);
// En el vacío el dintel intermedio divide el paño inferior y el superior.
if(amplia)roller(4,'Ventana alta',10,'N',11.30,5.33,7.80,4.05,5.75);
function shadeHit(s,x,y,z){
 if(!s.pass||y>=s.top||y+height<=s.bottom)return false;
 const u=s.face==='E'?-z:x,v=s.face==='E'?x:-z;
 return Math.abs(v-s.c+.11)<radius+.036&&u>s.a-radius&&u<s.b+radius;
}
function blocksShade(x,y,z){
 return shades.some(s=>(s.mode||s.top-(s.top-s.bottom)*s.filter<y+height)&&shadeHit(s,x,y,z));
}
function shadeFactor(id,point){
 if(id===4){
  let k=1;
  for(const s of shades)if((s.filter||s.dark)&&ray.intersectsBox(s.bounds))k*=s.dark?0:.32;
  return k;
 }
 const s=shades.find(q=>q.probeID===id&&(q.face==='E'?-point.z:point.x)<=q.b+.0001);
 if(!s)return 1;
 const v=(s.top-point.y)/(s.top-s.bottom);
 return s.dark && v<=s.dark ? 0 : s.filter && v<=s.filter ? .32 : 1;
}
function shadeLight(){
 roomsShade.forEach((_,i)=>{
  let area=0,sum=0;
  for(const s of shades)if(s.room===i){
   const a=(s.b-s.a)*(s.glassTop-s.bottom);
   const coverage=v=>Math.max(0,1-(1-v)*(s.top-s.bottom)/(s.glassTop-s.bottom));
   area+=a;sum+=a*(1-coverage(s.filter)*.68-coverage(s.dark)*.32);
  }
  ambientShade.value[i]=.025+.975*sum/area;
 });
}
// Atenuar sólo el aporte ambiental de cada recinto, conservando las luces manuales.
const treated=new Set();
S.traverse(o=>{
 if(!o.isMesh)return;
 for(const mat of [].concat(o.material)){
  if(!mat.isMeshStandardMaterial||treated.has(mat))continue;
  treated.add(mat);
  // Sombra desde la cara iluminada: con la opuesta el sol se filtra donde el muro toca el techo.
  if(mat.side===THREE.FrontSide)mat.shadowSide=THREE.FrontSide;
  const previous=mat.onBeforeCompile,key=mat.customProgramCacheKey();
  mat.customProgramCacheKey=()=>key+'-roller';
  mat.onBeforeCompile=function(shader,renderer){
   previous.call(this,shader,renderer);
   shader.uniforms.roomDay=ambientShade;
   shader.fragmentShader='uniform float roomDay[7];\n'+shader.fragmentShader.replace('#include <lights_fragment_end>',`
    #include <lights_fragment_end>
    vec3 loc=cameraPosition+(vec4(-vViewPosition,0.)*viewMatrix).xyz;
    float north=-loc.z;
    float indirect=1.;
    if(loc.y<3.16){
      if(north>14.78&&north<${SY}&&loc.x>1.12&&loc.x<5.26) indirect=roomDay[0];
      if(north>${frontPB.toFixed(2)}&&north<7.25&&loc.x>5.1&&loc.x<9.) indirect=roomDay[6];
      if(north>7.6&&north<${socialN.toFixed(2)}&&loc.x>${XL}&&loc.x<${XC}) indirect=mix(roomDay[${socialWest}],roomDay[${socialEast}],smoothstep(${(socialMid-.2).toFixed(2)},${(socialMid+.2).toFixed(2)},loc.x));
    }else if(loc.y>=3.35&&loc.y<6.01&&loc.x>1.12&&loc.x<9.&&north>${frontPA.toFixed(2)}&&north<11.){
      if(${!!up}){
        if(loc.x>${zonesPA[0].toFixed(2)})indirect=north<${zonesPA[1]}?roomDay[1]:north<${zonesPA[2]}?roomDay[${amplia?3:2}]:roomDay[4];
        else if(north<${zonesPA[3]}&&(loc.x<${zonesPA[4]}||north<${zonesPA[5]}))indirect=roomDay[${amplia?2:3}];
      }else{
      if(north<${distribution.toFixed(2)}&&loc.x>2.78) indirect=loc.x<5.87?roomDay[1]:roomDay[2];
      if(${aligned}&&loc.x>6.19&&(north>8.30||(north>7.70&&loc.x>7.59))) indirect=roomDay[3];
      if(${alt}&&north>8.3&&north<11.0&&loc.x>3.41&&loc.x<6.37) indirect=roomDay[3];
      if(${!compact}&&north>=7.0&&loc.x>5.99&&(north>8.15||loc.x>7.13)) indirect=roomDay[3];
      if(${!compact}&&north>8.3&&loc.x>3.55&&loc.x<5.99) indirect=roomDay[4];
      }
    }
    // Vacío de A: incluye canto de losa y muro norte. Con las cortinas bajas sólo entra luz desde el pasillo.
    if(${amplia}&&loc.y>=3.16&&loc.y<6.01&&loc.x>4.84&&loc.x<8.&&north>9.33&&north<11.31)
      indirect=mix(roomDay[4],1.,(1.-smoothstep(4.84,7.4,loc.x))*smoothstep(3.1,4.2,loc.y));
    reflectedLight.indirectDiffuse*=indirect;
    reflectedLight.indirectSpecular*=indirect;
   `);
  };
 }
});
let shadeFrame,shadeStart;
function animateShades(now){
 const t=Math.min(1,Math.max(0,(now-shadeStart)/720)),v=t*t*(3-2*t);
 for(const s of shades){
  layoutShade(s,s.startF+((s.mode>0?1:0)-s.startF)*v,s.startB+((s.mode===2?1:0)-s.startB)*v);
 }
 shadeLight();R.shadowMap.needsUpdate=true;draw();
 if(t<1)shadeFrame=requestAnimationFrame(animateShades);
 else{shadeFrame=null;if(study)probes(solar(dayOfYear,hour,rotation))}
}
function commandShade(set,mode){
 const denied=mode&&walking&&set.some(s=>shadeHit(s,person.x,person.y,person.z));
 document.querySelectorAll('.shadeStatus').forEach(o=>o.textContent=denied?'Alejate del ventanal para bajar la tela.':'');
 if(denied)return;
 for(const s of shades){s.startF=s.filter;s.startB=s.dark}
 set.forEach(s=>s.mode=mode);
 refreshShades();
 cancelAnimationFrame(shadeFrame);
 shadeStart=performance.now();
 if(window.matchMedia('(prefers-reduced-motion: reduce)').matches)shadeStart-=750;
 animateShades(performance.now());
}
function selectedShades(id){
 if(id>=10)return [shades[id-10]];
 return shades.filter(s=>id===0||(id===1&&s.room<4)||(id===2&&s.room>=4)||s.room===id-3);
}
const shadePanels=[...document.querySelectorAll('.shadeControls')];
function refreshShades(){
 for(const panel of shadePanels){
  const set=selectedShades(+panel.querySelector('select').value);
  panel.querySelectorAll('button').forEach((b,i)=>b.setAttribute('aria-pressed',set.every(s=>s.mode===i)));
  panel.querySelector('small').textContent=set.every(s=>s.mode===set[0].mode)?'Posición · '+shadeModes[set[0].mode]:'Posiciones distintas';
 }
}
for(const panel of shadePanels){
 const select=document.createElement('select');
 select.setAttribute('aria-label','Ambiente o paño de cortina');
 shadeGroups.forEach((name,i)=>select.add(new Option(name,i)));
 shades.forEach((s,i)=>select.add(new Option(roomsShade[s.room]+' / '+s.label,10+i)));
 select.onchange=refreshShades;
 const choices=document.createElement('div');
 shadeModes.forEach((name,i)=>{
  const b=document.createElement('button');b.textContent=name;
  b.onclick=()=>commandShade(selectedShades(+select.value),i);choices.append(b);
 });
 panel.append(select,choices,document.createElement('small'));
 panel.insertAdjacentHTML('beforeend','<span class="shadeStatus" role="status"></span>');
}
function focusShades(){
 const n=-person.z,x=person.x;
 let room=up&&person.y>=3.3?(x>zonesPA[0]&&n<zonesPA[2]?(n<zonesPA[1]?1:amplia?3:2):n<zonesPA[3]&&(x<zonesPA[4]||n<zonesPA[5])?(amplia?2:3):-3):person.y>=3.3?(n<distribution&&x>2.78?(x<5.87?1:2):(alt?x>3.41&&x<6.37&&n>8.3:aligned?x>6.19&&(n>8.3||(n>7.7&&x>7.59)):x>5.99)&&n<11?3:-3):
  n>14.78&&x<5.26?0:n>=7.6&&n<socialN&&x>3.3?(x<socialMid?socialWest:socialEast):n>=frontPB&&n<7.25&&x>5.1&&x<9?6:-3;
 $('remote').querySelector('.shadeControls select').value=walking?room+3:({5:7,7:7,8:3,9:9})[index]??0;
 refreshShades();
}
refreshShades();

const remote=$('remote'),gallery=$('gallery'),held=new Set();
const reach=new THREE.Raycaster(),stick={x:0,y:0};
let yaw=0,pitch=0,action,closest,frameId,last=0,drag,padId,noticeUntil=0;
// Tramos en metros de planta. Cada parada incluye ángulo de mirada y tiempo de observación.
const tours=[
 ['Jardín',[3.81,3.3,0,1],[3.81,6.32,-.38,1],[5.41,6.39,0,.3],[5.41,7.57,-1.57,.4],[7.18,7.57,0,1],[7.18,10.27,-1.57,1],[7.40,12,-1.33,1],[7.36,14.95,0,1],[7.36,18.9,-.72,1.8],[7.35,26.8,-Math.PI,2.2]],
 ['Suite',[3.81,3.3,0,1],[3.81,6.32,-1.57,.4],[5.41,6.39,0,0],[5.41,7.81,1.57,.4],[4.12,7.81,0,0],[4.12,10.32,0,1],[4.06,11.85,0,1],[4.22,14.36,0,0],[4.23,15.78,0,0],[4.34,compact?17.25:17.87,2.45,2]],

 ['Planta alta',[3.81,3.3,0,1],[3.8,6.63,1.56,0],[1.73,6.63,0,1],[1.73,10.45,-1.57,.5],[2.78,10.45,-Math.PI,.5],[2.78,7.62,-1.57,1],[5.25,7.62,-2.96,1],[6.49,7.60,-1.57,.4],[7.39,7.60,0,1],[7.39,9.55,-2.36,2.5,-.36],[7.025,10.32,0,0],[7.025,11.84,-1.52,1.9]]
];

if(hallL){
 const turn=[[3.81,6.05,1.45,.4],[2.98,6.40,0,.4],[2.98,7.62,-1.57,.5]];
 tours[0].splice(2,3,...turn);
 tours[1].splice(2,3,...turn);
 tours[2].splice(2,2,[3.81,6.05,1.57,.35],[2.98,6.40,1.57,0],[1.73,6.91,0,1]);
}
if(aligned){
 const pa=tours[2];
 pa.splice(pa.findIndex(q=>q[0]===6.49),5,[6.98,7.65,0,.5],[6.98,9.8,-1.57,2,-.3]);
 for(const q of pa)if(q[0]===2.78)q[0]=2.65;
 // Cruzar la hoja este una vez superado el respaldo del sofá.
 const garden=tours[0];
 const turn=garden.findIndex(q=>q[0]===7.18&&q[1]===10.27);
 garden.splice(turn,2,[7.18,10.60,-1.57,.3],[8,10.60,0,.3],[8,12,0,.6]);
}
if(arco){
 // Ingreso corrido 40 cm, escalera en L y paso por el arco hacia el vestidor.
 tours[0].splice(1,tours[0].findIndex(q=>q[0]===8&&q[1]===12)-1,[4.17,3.3,0,1],[4.17,6.3,1.57,.3],[3.45,6.3,0,.3],[3.45,7.62,-1.57,.4],[8.6,7.62,0,.4],[8.6,10.6,1.57,.3],[8,10.6,0,.3]);
 tours[1].splice(1,tours[1].findIndex(q=>q[0]===4.22)-1,[4.17,3.3,0,1],[4.17,6.3,1.57,.3],[3.45,6.3,0,.3],[3.45,7.62,-1.57,.4],[4.28,7.62,0,.4],[4.28,10.32,0,1],[4.28,11.85,0,1]);
 const pa=tours[2];
 pa.splice(1,pa.findIndex(q=>q[0]===5.25)-1,[4.17,3.3,0,1],[4.17,6.3,1.57,.3],[1.72,6.4,0,1],[1.72,10.4,-1.57,.5],[4.25,10.4,-Math.PI,.5],[4.25,7.62,-1.57,1]);
}
if(acc){
 // Sin tabique en el hall. La suite se alcanza por el paso privado detrás de la TV.
 tours[0].splice(1,tours[0].findIndex(q=>q[0]===8&&q[1]===10.6)-1,[4.17,3.3,0,1],[4.17,7.40,-1.57,.4],[8.6,7.40,0,.4],[8.6,10.6,1.57,.3]);
 tours[1].splice(1,tours[1].findIndex(q=>q[0]===4.28&&q[1]===11.85)-1,[4.17,3.3,0,1],[4.17,7.62,-1.57,.4],[5.57,7.62,0,.4],[5.57,10.38,1.57,.4],[4.3,10.38,0,1]);
 for(const q of tours[1])if(q[0]===4.28&&q[1]===11.85)q[0]=4.3;
 const pa=tours[2];pa.splice(1,pa.findIndex(q=>q[0]===1.72&&q[1]===6.4)-1,[4.17,3.3,0,1],[4.17,6.3,1.57,.3]);
}
if(up){
 const pa=tours[2],turn=pa.findIndex(q=>q[0]===4.25&&q[1]===10.4);
 if(amplia)pa.splice(turn,pa.length,[4.3,10.4,-1.57,1.6,-.3],[4.34,10.4,-Math.PI,.2],[4.34,7.68,-1.5,.4],[5.55,7.68,-1.5,.2],[5.55,8.42,-2.25,2.5,-.2]);
 else if(tres)pa.splice(turn,pa.length,[4.3,10.4,conAltura?-1.57:0,1.4,conAltura?-.3:0],[4.34,10.4,-Math.PI,.2],[4.34,5.45,1.5,.5],[3.45,5.45,1.45,2.5,-.2]);
 else pa.splice(turn,pa.length,[4.2,10.4,conAltura?-1.57:-Math.PI,conAltura?1.6:.4,-.3],[4.54,10.4,-Math.PI,.2],[4.54,8.64,-Math.PI,.3],[4.54,4.95,1.5,.5],[3.35,4.95,1.5,2.5,-.2]);
}
if(!aligned&&alt){
 const pa=tours[2];
 pa.splice(pa.findIndex(q=>q[0]===6.49),5,[6.98,7.61,0,.5],[6.98,9.55,-1.57,2,-.69],[6.98,10.3,0,0],[6.98,11.84,-1.52,1.9]);
 for(const q of pa)if(q[0]===2.78)q[0]=2.65;
}
let tour=null;
const routeSelector=$('guide'),mapCanvas=$('navigator'),plan=mapCanvas.getContext('2d');
tours.forEach(([name],i)=>routeSelector.add(new Option('Visita · '+name,i)));
function finishTour(){
 tour=null;routeSelector.value='';$('cancelTour').hidden=true;routeSelector.hidden=false;
}
function startTour(i){
 if(!walking)return;
 stopInput();
 // Las puertas del trayecto se abren antes de cruzarlas.
 jump(0);
 const names=[[arco?'Living':'Comedor'],['Vestidor'],aligned?['Estudio']:alt?['Terraza']:['Estudio','Terraza']][i];
 if(i!==1)commandShade(shades.filter(s=>s.room===(i===0?socialWest:3)&&s.label.endsWith('paso')),0);
 for(const d of doors)if(d.label==='Entrada'||names.includes(d.label))setDoor(d,1);
 tour={route:i,points:tours[i].slice(1),idx:0,pause:0};
 routeSelector.hidden=true;$('cancelTour').hidden=false;schedule();
}
routeSelector.onchange=e=>{const i=e.target.value;e.target.blur();if(i!=='')startTour(+i)};
$('cancelTour').onclick=finishTour;
function guideStep(dt){
 const [x,n,angle,wait,look=-.115]=tour.points[tour.idx],vx=x-person.x,vz=-n-person.z,len=Math.hypot(vx,vz);
 const arrived=len<.006;
 const target=arrived?angle:Math.atan2(-vx,-vz);
 const turn=Math.atan2(Math.sin(target-yaw),Math.cos(target-yaw));
 yaw+=turn*(1-Math.exp(-4.35*dt));
 pitch=THREE.MathUtils.damp(pitch,arrived?look:-.115,4,dt);
 if(Math.abs(turn)>.62)return;
 if(arrived){
  tour.pause+=dt;
  if(tour.pause>=wait){
   tour.pause=0;
   if(++tour.idx===tour.points.length){
    $('dest').value=[5,6,aligned?11:12][tour.route];finishTour();
   }
  }
  return;
 }
 const speed=Math.min(len,dt*1.38),before=person.x,oldZ=person.z;
 stride(speed*vx/len,speed*vz/len);
 if(Math.hypot(person.x-before,person.z-oldZ)<.0001)finishTour();
}
function drawPlan(){
 if(!$('localMap').open)return;
 const high=person.y>2.5;
 const scale=high?9.6:7;
 plan.setTransform(1,0,0,1,0,0);plan.clearRect(0,0,300,460);
 plan.setTransform(2*scale,0,0,-2*scale,22,high?350:440);
 plan.fillStyle='#eff0e8';
 plan.fillRect(0,-lotDY,high?13.3:17.21,high?16:30.38);
 if(!high){plan.fillStyle='#80bdc6';plan.fillRect(8.2,21-lotDY,4.6,4)}
 plan.fillStyle='#405447';
 for(const {b:{min:a,max:b},o} of solids){
  if(!o.visible||a.y>(high?4.4:1.12)||b.y<(high?4.4:1.12))continue;
  plan.fillRect(a.x,-b.z,b.x-a.x,b.z-a.z);
 }
 if(tour){
  plan.strokeStyle='#c27027';plan.lineWidth=.15;plan.beginPath();plan.moveTo(person.x,-person.z);
  for(const [x,n] of tour.points.slice(tour.idx))plan.lineTo(x,n);
  plan.stroke();
 }
 plan.translate(person.x,-person.z);plan.rotate(yaw);
 plan.fillStyle='#cf5922';plan.strokeStyle='white';plan.lineWidth=.12;
 plan.beginPath();plan.moveTo(0,1);plan.lineTo(.62,-.59);plan.lineTo(0,-.34);plan.lineTo(-.62,-.59);plan.closePath();plan.fill();plan.stroke();
}
$('localMap').ontoggle=drawPlan;

function refreshPanel(){
 $('simclock').textContent=clock(hour);$('simtime').value=Math.round(hour*60);
 $('tv').textContent=tvOn?'Apagar TV':'Prender TV';
 circuits.forEach(({lamp},i)=>$('lights').children[i].setAttribute('aria-pressed',lamp.intensity>0));
 doors.forEach((d,i)=>$('openings').children[i].setAttribute('aria-pressed',!!d.target));
}
function toggleLight(i){
 circuits[i].override=!circuits[i].lamp.intensity;lighting();refreshPanel();if(walking)hint();
}
function setDoor(d,value=1-d.target){
 if(revisionPB&&d.mode==='left'&&value&&!d.target&&!window.confirm('¿Habilitar el giro de limpieza con llave? Mantené libre el descanso y a los chicos alejados.'))return;
 d.target=value;refreshPanel();schedule();
}
function controls(list,id,fn){
 list.forEach((item,i)=>{
  const button=document.createElement('button');
  button.textContent=item.name||item.label;button.onclick=()=>fn(i);$(id).append(button);
 });
}
controls(circuits,'lights',toggleLight);
controls(doors,'openings',i=>setDoor(doors[i]));
for(const [key,state] of [['allon',true],['alloff',false],['auto',null]]){
 $(key).onclick=()=>{circuits.forEach(l=>l.override=state);lighting();refreshPanel()};
}
$('openall').onclick=()=>doors.forEach(d=>{if(!d.mode||d.mode==='tilt')setDoor(d,1)});
const stairWindow=doors.find(d=>d.mode);
if(stairWindow){
 $('stairRow').hidden=false;
 if(revisionPB){
  const mode=$('stairMode');
  mode.options[0].text='Oscilante · ventilar';
  mode.options[1].text='Batiente · limpieza con llave';
  mode.remove(2);
  $('stairRow').querySelector('label').textContent='Modo de la ventana del pasillo PA';
  $('stairRow').querySelector('p').textContent='Elegí el modo con la hoja cerrada y tocá «Pasillo PA · ventana». Usá el giro solo para limpiar con el descanso despejado.';
 }
 // El modo cambia sólo con la ventana cerrada.
 $('stairMode').onchange=e=>{
  if(stairWindow.value||stairWindow.target){e.target.value=stairWindow.mode;return}
  stairWindow.mode=e.target.value;
 };
}
$('shutall').onclick=()=>doors.forEach(d=>setDoor(d,0));
$('tv').onclick=()=>{
 if(!tvMaterial.emissiveMap){
  const texture=new THREE.TextureLoader().load(photoURL('jardin'),draw);
  texture.encoding=THREE.sRGBEncoding;tvMaterial.emissiveMap=texture;tvMaterial.needsUpdate=true;
 }
 tvOn=!tvOn;lighting();refreshPanel();
};
$('walkDay').oninput=e=>{dayOfYear=+e.target.value;update()};
$('walkHour').oninput=e=>sim(+e.target.value/60);
function sim(h){hour=h;update();refreshPanel()}
$('daylight').onclick=()=>sim(13.5);
$('dusk').onclick=()=>sim(solar(dayOfYear,12,rotation).set-.32);
$('midnight').onclick=()=>sim(22);
$('simtime').oninput=e=>sim(e.target.value/60);
document.querySelectorAll('[data-x]').forEach(b=>b.onclick=()=>b.closest('dialog').close());
document.querySelectorAll('.control').forEach(b=>b.onclick=()=>{
 stopInput();pause();refreshPanel();focusShades();remote.showModal();
});
remote.onclose=()=>{if(walking)hint()};
const photos=[['frente',1],['jardin',2],['living',5],['suite',8],['galeria',7],['aerea',0],['pileta',10]];
let photo=0;
const photoURL=file=>'renders/'+file+'.jpg';
function showPhoto(i){
 photo=(i+photos.length)%photos.length;
 const [file,n]=photos[photo];
 $('shot').src=compact&&n===8?'c6b/alineado/suite-patio.webp':photoURL(file);
 $('shot').alt=views[n][0];$('caption').textContent=(photo+1)+' / '+photos.length+' · '+views[n][0];
}
$('photos').onclick=()=>{showPhoto(Math.max(0,photos.findIndex(p=>p[1]===index)));gallery.showModal()};
$('backpic').onclick=()=>showPhoto(photo-1);
$('nextpic').onclick=()=>showPhoto(photo+1);
$('visit').onclick=()=>{gallery.close();choose(photos[photo][1])};
function aimAt(x,y){
 cam.updateMatrixWorld();
 reach.setFromCamera({x:x/innerWidth*2-1,y:1-y/innerHeight*2},cam);
 reach.far=walking?3.25:150;
 const intersections=reach.intersectObjects(S.children,true);
 for(const {object:o,point,instanceId} of intersections){
  if(R.clippingPlanes.some(p=>p.distanceToPoint(point)<0))continue;
  let node=o,d=o.userData.owners?.[instanceId];
  while(node&&node.visible){if(node.userData.door)d=node.userData.door;node=node.parent}
  if(node)continue;
  if(d)return ()=>setDoor(d);
  if(o.material===tvMaterial)return $('tv').onclick;
  if(o.userData.circuit!=null)return ()=>toggleLight(o.userData.circuit);
  if(o.material===circuits[3].face)return ()=>toggleLight(3);
  if(o.userData.roller){const s=o.userData.roller;return ()=>commandShade([s],(s.mode+1)%3)}
  if(o.material!==M.rail)break;
 }
}
function hint(){
 let score=Infinity;
 action=null;
 const look=cam.getWorldDirection(new THREE.Vector3());
 for(const d of doors){
  const v=d.base.localToWorld(new THREE.Vector3(d.w*.5,d.H*.52,0)).sub(cam.position);
  const r=v.length(),dot=v.normalize().dot(look);
  if(r>2.65||Math.abs(v.y*r)>1.3||dot<.48&&r>.43)continue;
  const q=r+.95*(1-dot);
  if(q<score){score=q;action=d}
 }
 const blocked=performance.now()<noticeUntil;
 $('use').hidden=!action&&!blocked;
 $('use').textContent=blocked?'Dejá libre el paso':action?'E · '+(action.target?'Cerrar ':'Abrir ')+action.label:'';
 let dist=Infinity;
 circuits.forEach(({lamp},i)=>{
  const v=lamp.position.clone().sub(cam.position);
  const q=v.x*v.x+v.z*v.z+v.y*v.y*.68;
  if(q<dist){closest=i;dist=q}
 });
 const n=-person.z;
 if(person.x<3.27&&n>=6.5&&n<11&&person.y<3.34)closest=9;
 const x=person.x;
 if(person.y<1&&n>7.6&&n<socialN&&x>3.3&&x<11.8)closest=(x<socialMid)===arco?1:3;
 // El lavadero queda bajo la escalera o junto a ella y comparte cota con el estar.
 if(person.y<1&&(acc?x>2.34&&x<4.81&&n>8.12&&n<9.78:arco?x>2.34&&x<3.64&&n>8.22&&n<10.9:x<XL&&n>8.3&&n<11))closest=5;
 const c=circuits[closest];
 $('lamp').textContent=(c.lamp.intensity?'Apagar · ':'Prender · ')+c.name;
 $('lamp').setAttribute('aria-pressed',c.lamp.intensity>0);
}
$('lamp').onclick=()=>toggleLight(closest);
{
 const buttons=document.querySelectorAll('.real');
 const status=t=>{buttons.forEach(b=>b.textContent=t||'Realista');mark()};
 const mark=()=>buttons.forEach(b=>b.setAttribute('aria-pressed',!!refine.real?.on));
 const activate=async()=>{
  if(refine.real){refine.real.toggle();mark();return}
  status('Cargando…');
  try{
   if(!window.p20Realista)await new Promise((ok,no)=>{const s=document.createElement('script');s.src='c6b/realista.js';s.onload=ok;s.onerror=no;document.head.append(s)});
   refine.real=await window.p20Realista({R,S,cam,sun,hemi,amb,lamps:circuits.map(c=>c.lamp),casa:$('houseChoice').value+(tres&&!visera&&!amplia?balcon?'-abierto':'-base':'')+(lotDY&&(!balcon||visera)?'-cochera':window.hallL?'':'-libre'),
    // Sólo para hornear.mjs: qué piezas no entran en el cálculo (puertas interiores, paisaje) y qué lo define.
    skip:o=>o.userData.paisaje||!!o.userData.owners||o.parent===doorRoot&&o.userData.door?.label!=='Entrada',
    state:()=>[awning?.visible,canopy.visible,roofStudy.visible,...shades.map(s=>s.mode)]+'|'+[sun.position.toArray().map(v=>v.toFixed(1)),sun.intensity.toFixed(2),hemi.intensity.toFixed(2),...circuits.map(c=>c.lamp.intensity.toFixed(2))],
    redraw:draw,status});
  }catch(e){console.warn('Realista:',e.message);status('No disponible');return}
  mark();status('');draw();
 };
 buttons.forEach(b=>{b.hidden=!R.capabilities.isWebGL2||location.protocol==='file:';b.onclick=activate});
}
$('use').onclick=()=>{if(action)setDoor(action)};
function pose(smooth=0){
 motionResolution();const previous=cam.position.y;
 cam.position.set(person.x,person.y+1.58,person.z);
 if(smooth)cam.position.y=THREE.MathUtils.damp(previous,cam.position.y,16,smooth);
 cam.rotation.set(pitch,yaw,0);hint();drawPlan();draw();
}
function jump(id){
 finishTour();
 const [,x,n,y,angle]=stops[id];
 const level=support(x,-n,y);
 if(level===null){
  // Si una hoja quedó a mitad de recorrido, buscar un lugar libre cercano.
  for(const dx of [.27,-.27,.55,-.55]){
   const ground=support(x+dx,-n,y);
   if(ground!==null){Object.assign(person,{x:x+dx,y:ground,z:-n});break}
  }
 }else Object.assign(person,{x,y:level,z:-n});
 yaw=angle;pitch=stops[id][5]??-.075;$('dest').value=id;pose();
}
stops.forEach(([name],i)=>$('dest').add(new Option(name,i)));
$('dest').onchange=e=>{jump(+e.target.value);e.target.blur()};
$('walk').onclick=()=>{
 pause();orbit.enabled=false;walking=true;
 document.body.classList.add('walking');$('hud').hidden=false;
 R.clippingPlanes=[];caps[1].visible=caps[2].visible=roofStudy.visible=false;
 cam.near=.035;fit();lighting();
 jump(({2:5,3:1,4:8,5:1,6:aligned?5:22,7:23,8:6,9:2,10:21,11:13,12:15,13:16,14:12,15:18,16:17,17:arco?1:3,18:19,19:24,21:14,22:16,23:11,24:11,25:7,26:25,27:26,28:8,29:27,30:10,31:9,32:8,33:stops.findIndex(q=>q[0]==='Antebaño'),35:stops.findIndex(q=>q[0]==='Balcón'),34:tres?16:stops.findIndex(q=>q[0]==='Guardado')})[index]??0);
};
$('leave').onclick=()=>{
 stopInput();walking=false;orbit.enabled=true;cam.near=.1;
 document.body.classList.remove('walking');$('hud').hidden=true;choose(index);
};
function schedule(){
 if(!frameId){last=performance.now();frameId=requestAnimationFrame(step)}
}
function step(now){
 const elapsed=Math.max(.001,(now-last)/1000),dt=Math.min(.095,elapsed);last=now;
 let changing=false;
 for(const d of doors){
  if(d.target===d.value)continue;
  changing=true;
  if(!advanceDoor(d,elapsed)){
   noticeUntil=performance.now()+1350;refreshPanel();
   setTimeout(()=>{if(walking)hint()},1400);
  }
 }
 if(changing){
  motionBatches.forEach(sync=>sync());
  for(const {b,o,moving} of blockers)if(moving)b.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld);
  if(!doors.some(d=>d.value!==d.target))R.shadowMap.needsUpdate=true;draw();
 }
 const key=k=>Number(held.has(k));
 const f=key('KeyW')+key('ArrowUp')-key('KeyS')-key('ArrowDown')-stick.y;
 const side=key('KeyD')-key('KeyA')+stick.x,turn=key('ArrowLeft')-key('ArrowRight');
 const moving=walking&&(f||side||turn);
 if(moving)finishTour();
 if(moving){
  yaw+=turn*dt*1.9;
  const amount=dt*(held.has('ShiftLeft')?2.85:1.56)/Math.max(1,Math.hypot(f,side));
  stride((side*Math.cos(yaw)-f*Math.sin(yaw))*amount,(-f*Math.cos(yaw)-side*Math.sin(yaw))*amount);
  pose(dt);
 }else if(tour){guideStep(dt);pose(dt)
 }else if(walking&&Math.abs(cam.position.y-person.y-1.58)>.002){pose(dt)
 }else if(walking&&changing)hint();
 const active=doors.some(d=>d.target!==d.value);
 if(!active&&changing&&study)lighting();
 frameId=active||moving||tour||(walking&&Math.abs(cam.position.y-person.y-1.58)>.002)?requestAnimationFrame(step):0;
}
function stopInput(){
 finishTour();held.clear();drag=null;padId=null;stick.x=stick.y=0;$('pad').firstChild.style.transform='';
}
addEventListener('blur',stopInput);
addEventListener('keydown',e=>{
 if(gallery.open&&e.key.startsWith('Arrow'))showPhoto(photo+(e.key==='ArrowLeft'?-1:1));
 if(!walking||remote.open||$('doc').open||e.metaKey||e.ctrlKey||e.altKey)return;
 if(e.key==='Escape')return $('leave').click();
 if((e.target===$('dest')||e.target.type==='range')&&e.key.startsWith('Arrow'))return;
 if(!e.repeat&&e.code==='KeyE')$('use').click();
 if(!e.repeat&&e.code==='KeyL')$('lamp').click();
 if(/^(Arrow|Key[WASD]|Shift)/.test(e.code)){e.preventDefault();held.add(e.code);schedule()}
});
addEventListener('keyup',e=>held.delete(e.code));
cv.addEventListener('pointerdown',e=>{
 if(e.button!==0||study||drag)return;
 drag={x:e.clientX,y:e.clientY,yaw,pitch,id:e.pointerId,moved:false};
 if(walking)cv.setPointerCapture(e.pointerId);
});
cv.addEventListener('pointermove',e=>{
 if(drag?.id!==e.pointerId)return;
 const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
 if(Math.hypot(dx,dy)>5)drag.moved=true;
 if(walking&&drag.moved){
  finishTour();yaw=drag.yaw-dx*.005;pitch=clamp(drag.pitch-dy*.005,-1.45,1.45);pose();
 }
});
cv.addEventListener('pointerup',e=>{
 if(drag?.id!==e.pointerId)return;
 if(!drag.moved)aimAt(e.clientX,e.clientY)?.();
 drag=null;
});
cv.addEventListener('pointercancel',()=>drag=null);
function joystick(e){
 if(e.pointerId!==padId)return;
 const r=$('pad').getBoundingClientRect(),x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2;
 const size=Math.max(40,Math.hypot(x,y));
 stick.x=x/size;stick.y=y/size;
 $('pad').firstChild.style.transform='translate('+stick.x*36+'px,'+stick.y*36+'px)';schedule();
}
$('pad').onpointerdown=e=>{padId=e.pointerId;$('pad').setPointerCapture(padId);joystick(e)};
$('pad').onpointermove=joystick;
$('pad').onlostpointercapture=()=>{padId=null;stick.x=stick.y=0;$('pad').firstChild.style.transform=''};

// La superposición usa los mismos ejes que el explorador y no participa en sombras ni colisiones.
const serviceOverlay=new THREE.Scene();
let trazado;
window.overlayP20=(group,level)=>{
 if(trazado)serviceOverlay.remove(trazado);
 trazado=group;
 if(group){
  toggle(false);choose(level===2?4:level===3?14:3);
  serviceOverlay.add(group);
 }
 draw();
};
// Mantener el encuadre elegido al reconstruir la geometría y sus colisiones.
const requested=Number(hallParams.get('vista')??(aligned?3:alt?5:19));
choose(views[requested]?requested:19);update();
let fr=window.frenteEstudio||'',chosen=window.accesoPlan?window.opcionActual:$('hallChoice').value;
$('houseChoice').onchange=$('hallChoice').onchange=()=>{
 const pick=$('hallChoice').value;
 // En la opción 3 el mismo selector cambia el frente o la opción y conserva lo demás.
 if(pick.startsWith('fr-'))fr=pick.slice(3);else if(pick!=='actual')chosen=pick;
 const casa=$('houseChoice').value,second=chosen,next={casa,vista:index};
 if(/3$/.test(casa)&&fr&&fr!=='visera')next.fr=fr;
 if(/\.html$/.test(casa)){location.href=casa;return}
 // El segundo selector elige el recibidor o, en Acceso y sus plantas altas, las opciones.
 if(window.accesoPlan){if(second&&['acceso','altura','nivel','altura3','nivel3','altura4'].includes(casa))next.op=second}
 else if(second==='libre')next.hall='libre';
 location.hash=new URLSearchParams(next);
};
// También al pegar un enlace a otra variante o volver atrás con el visor abierto.
addEventListener('hashchange',()=>location.reload());

// Diagnóstico por ventana, sin sustituir el cómputo de radiación al interior.
function june(){
 const saved=canopy.visible;
 canopy.visible=!$('deciduous').checked;
 const rooms=[
 ['Estar',alt?[5,10]:arco?[0]:[5]],['Comedor',arco?[5]:[0]],['Suite',compact?[7]:[2,7]],['Dormitorio 2',[8]],['Dormitorio 3',[9]],['Estudio',[3]]
 ];
 const totals=rooms.map(()=>0);
 const active=blockers.filter(({o,b})=>o.visible&&b.max.y>.6);
 for(let step=0;step<42;step++){
 const p=solar(166,9+(step+.5)/6,rotation);ray.direction.set(p.x,p.y,p.z);
 rooms.forEach(([,indices],i)=>{
 if(indices.some(id=>{
  const {points,east,south}=sampleGroups[id];
  if((east?p.x:south?p.z:-p.z)<=0)return false;
  let n=0;
  for(const v of points){
   ray.origin.copy(v);
   if(!active.some(({b})=>ray.intersectBox(b,hit)!==null))n+=shadeFactor(id,v);
   if(n>=3)return true;
  }
  return false;
 }))totals[i]+=10;
 });
 }
 canopy.visible=saved;
 openDoc('<h2>Sol del 15 de junio</h2><p>Entre las 9 y las 16 h, con la orientación, la vegetación y las cortinas seleccionados.</p><table><tr><th>Ambiente</th><th>Tiempo estimado</th></tr>'+rooms.map(([name],i)=>'<tr><td>'+name+'</td><td>'+Math.floor(totals[i]/60)+' h '+totals[i]%60+' min</td></tr>').join('')+'</table><p><b>'+totals.filter(t=>t>=120).length+' de 6</b> alcanzan dos horas en esta prueba de ventanas. El objetivo de referencia es al menos 5 de 6 si se cuentan estar y comedor por separado.</p><p>La recomendación 1.3.3 del IPV se refiere al asoleamiento de locales. Este ensayo aproxima la exposición de las aberturas. Suma intervalos de diez minutos cuando el aporte solar ponderado equivale al menos a 3 de 25 puntos de un paño. Ese umbral es de estudio. No acredita asoleamiento interior ni aprobación. Verificar sombras vecinas y superficies interiores con el profesional.</p>');
}
$('june').onclick=june;

// PAISAJE · Perfil de terreno de Maipú, Mendoza, con ambientación ilustrativa, llanura con
// álamos y arboledas, la calle del frente con alumbrado y la circulación 4 al norte.
// Se orienta con el norte real (input "north"). No proyecta sombras, no bloquea el recorrido,
// no intercepta clics y no entra en la exportación a Cycles (queda fuera de modelo.cjs).
{
let landscape=false;
try{landscape=localStorage.getItem('p20CPaisaje')==='1'}catch{/* Visor sin almacenamiento local. */}
const env=new THREE.Group();env.visible=false;env.position.z=lotDY;env.userData.paisaje=true;S.add(env);
const trueNorth=new THREE.Group();env.add(trueNorth);
const quiet=o=>{o.traverse(c=>{c.raycast=()=>{};c.castShadow=false});return o};
let pseed=11;const rnd=(a=0,b=1)=>{pseed=(pseed*16807)%2147483647;return a+(b-a)*(pseed-1)/2147483646};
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

// Seis bandas de distancia. La escala radial se comprime pero el ángulo de cada cresta se conserva.
// El shader estiliza litología, nieve y bruma, no modifica la silueta.
const HP=horizonteP20;
HP.profile.forEach((band,b)=>{
 const pos=[],idx=[],attrs=[],r=2560+260*b;
 for(let i=0;i<=band.length;i++){
  const [alt,km,h]=band[i%band.length],a=i*HP.step*D;
  const y=r*Math.tan(alt*.001*D);
  for(const y0 of [-85,y]){
   pos.push(r*Math.sin(a),y0,-r*Math.cos(a));
   attrs.push(h,km*.1,y-y0);
  }
  if(i){const j=i*2;idx.push(j-2,j-1,j,j,j-1,j+1)}
 }
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
 g.setAttribute('crest',new THREE.Float32BufferAttribute(attrs,3));g.setIndex(idx);
 const mat=new THREE.ShaderMaterial({side:THREE.DoubleSide,uniforms:skyU,fog:false,
  vertexShader:`attribute vec3 crest;varying vec3 vP,vC;
  void main(){vC=crest;vP=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`uniform vec3 skyColor,sunColor,sunDir;uniform float day;varying vec3 vP,vC;
  float hash(vec2 p){return fract(sin(dot(p,vec2(107.7,317.1)))*43758.5453);}
  float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}
  void main(){
   float x=atan(vP.x,-vP.z)*3200.,y=vP.y;
   vec2 p=vec2(x+y*.37,y*.76);
   float slope=n(p*.03)*.54+n(p*.08)*.26+n(p*.19)*.14+n(p*.5)*.06;
   float rock=.72+.46*slope;
   float snow=smoothstep(3760.,4550.,vC.x-vC.z*19.+(slope-.57)*3400.);
   vec3 color=mix(vec3(.28,.285,.35)*rock,vec3(.94,.96,1.)*(.6+.6*slope),snow);
   float haze=clamp(.14+vC.y*.0035+(.32-.32*smoothstep(0.,85.,y)),.15,.76);
   vec3 lit=color*(.22+.78*day)*(.59+.52*clamp(sunDir.y,0.,1.));
   vec3 col=mix(lit,skyColor,haze);
   gl_FragColor=vec4(mix(skyColor,col,smoothstep(-3.,12.,y)),1.);
  }`});
 const mesh=new THREE.Mesh(g,mat);mesh.renderOrder=-1;trueNorth.add(quiet(mesh));
});
window.p20Horizonte=()=>{
 trueNorth.position.copy(cam.position);
 // Se conserva el ángulo aparente al mover la cámara.
 if(walking){
  const az=(rotation-(yaw/D)%360+720)%360;
  $('viewAndes').textContent='Andes · '+(Math.round(az)%360)+'°';
 }
};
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
// Cruce con circulación 11, a unos 40 m al oeste del lindero. Ejes locales aproximados.
const L=550;
slab(-48,-100,-39,295,-.03,.01,asphalt);
slab(-L,65,L,73,-.03,.005,asphalt);
slab(-L,-84,L,-76,-.03,.005,asphalt);
slab(-L,-11.4,L,-4.15,-.03,.005,asphalt);
slab(-L,-4.15,9.1,-4,-.03,.13,curbM);slab(14.1,-4.15,L,-4,-.03,.13,curbM);slab(9.1,-4.15,14.1,-4,-.03,.03,curbM);
slab(-L,-11.55,L,-11.4,-.03,.13,curbM);slab(-L,-13.4,L,-11.55,-.03,.1,concrete);
for(const [a,b] of [[-L,0],[17.21,L]]){slab(a,-2,b,0,-.03,.035,concrete);slab(a,-4,b,-2,-.03,.02,verge)}
// Circulación 4 al norte. Entre la calle frente al P20 y la avenida hay otra manzana.
// El ancho, la arboleda y los acabados se representan de manera esquemática.
slab(-L,132,L,139,-.03,.005,asphalt);slab(-L,145,L,152,-.03,.005,asphalt);
slab(-L,139,L,145,-.03,.1,verge);slab(-L,141.1,L,142.9,-.03,.11,concrete);
for(const y of [132,139,145,152])slab(-L,y-.15,L,y+.15,-.03,.13,curbM);

const ambientObjects=new THREE.Group();env.add(ambientObjects);
const instanced=(geo,mat,list,color)=>{
 const m=new THREE.InstancedMesh(geo,mat,list.length),o=new THREE.Object3D();o.rotation.order='YXZ';
 list.forEach((t,i)=>{o.position.set(t.x,t.y??0,t.z);o.rotation.set(t.rx??0,t.ry??0,t.rz??0);o.scale.set(t.sx??1,t.sy??1,t.sz??t.sx??1);o.updateMatrix();m.setMatrixAt(i,o.matrix);if(color)m.setColorAt(i,new THREE.Color(color(t,i)))});
 ambientObjects.add(quiet(m));return m;
};
// Columnas de alumbrado negras con brazo, como las del barrio.
const lamps=[];
for(let x=-298.5;x<=300;x+=30)lamps.push({x,z:12.1,ry:0},{x:x+15,z:-142,ry:Math.PI});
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
 const h=rnd(5.2,7.4),z=-142+rnd(-.25,.25),lean=rnd(-.06,.06);
 palms.push({x,z,sy:h,rz:lean,sx:rnd(.9,1.15)});
 const n=13;for(let k=0;k<n;k++)fronds.push({x:x-Math.sin(lean)*h,y:h,z,ry:k/n*6.283+rnd(0,.4),rx:rnd(-.5,.35),sx:rnd(.85,1.1)});
}
const trunkTex=ctex(32,128,(c,w,h)=>{c.fillStyle='#8a7a66';c.fillRect(0,0,w,h);for(let y=0;y<h;y+=5){c.fillStyle='#6a5b4b';c.fillRect(0,y,w,2)}},1);
trunkTex.repeat.set(1,4);
instanced(new THREE.CylinderGeometry(.17,.26,1,9).translate(0,.5,0),std('#ffffff',{map:trunkTex,roughness:1}),palms);
instanced(frondGeo,frondM,fronds,()=>['#6f8a45','#7c9150','#5f7c3c','#8d8f4f'][rnd(0,4)|0]);

// Álamos en hileras (cortinas rompevientos) y arboledas en la llanura; algunas casas del barrio.
const poplars=[],crowns=[],trunks=[],houses=[],roofs=[];
// Arboledas sintéticas, desactivables al consultar una visual.
const clear=(x,z)=>{
 const d=Math.hypot(x-8,z+14);
 return d>140&&Math.abs(x+43)>8&&Math.abs(z+69)>8&&Math.abs(z-80)>8&&Math.abs(z+142)>14&&Math.abs(z-8)>12;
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
 if(Math.abs(x+43)<16||Math.abs(z+69)<13||Math.abs(z-80)<13||Math.hypot(x-8,z+14)<60||Math.abs(z+142)<16||Math.abs(z-8)<14)continue;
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
const general={maqueta:[views[0][2],views[0][3],views[0][4]],paisaje:[[36,30,-40],[8.6,1.6,-14.6],40]};
const applyGeneral=()=>{[views[0][2],views[0][3],views[0][4]]=general[landscape?'paisaje':'maqueta'];window.p20Paisaje=landscape;if(index===0&&!walking)select(0);else lighting()};
landBtn.onclick=()=>{landscape=!landscape;try{localStorage.setItem('p20CPaisaje',landscape?'1':'0')}catch{/* Sólo durante esta visita. */}syncLand();applyGeneral()};
$('photos').after(landBtn);syncLand();
applyGeneral();
// Tramos de rumbo con cresta visible, por variante. Salen de relieve/visibilidad.cjs con el eje a 13°.
const visuales={"c6b":{"Terraza":[[277,350]],"Mirador":[[244,358.5]],"Terraza centro":[[259,349.5]],"Terraza este":[[154,207],[269,333.5],[347,358.5]],"Estudio":[],"Galería":[[348.5,348.5]],"Jardín":[[170.5,172],[231,233],[234,237],[239.5,239.5],[246,247],[255,257],[258,259.5],[261.5,265],[267,267.5],[297.5,299.5],[301,303],[304.5,305.5],[307,308.5],[311.5,312.5]],"Pileta norte":[[171.5,171.5],[173,177.5],[247.5,275],[301.5,317.5],[319,319.5]],"Pileta sur":[[201.5,203],[205,205.5],[276.5,320],[337,338]],"Frente":[[154,277.5]]},"living":{"Terraza":[[277,350]],"Mirador":[[244,358.5]],"Terraza centro":[[259,349.5]],"Estudio":[],"Galería":[[348.5,348.5]],"Jardín":[[171,172],[230.5,233],[234,237],[239.5,239.5],[246,247],[255,257],[258,259.5],[261.5,265],[267,267.5],[297.5,299.5],[301,303],[304.5,305.5],[307,308.5],[311.5,312.5]],"Pileta norte":[[171.5,171.5],[173,177.5],[246,275],[301.5,317.5],[319,319.5]],"Pileta sur":[[201.5,202.5],[204,205.5],[274.5,320],[337,338]],"Frente":[[154,277.5]]},"estudio":{"Terraza":[[277,349.5]],"Mirador":[[244,358.5]],"Terraza centro":[[259,349]],"Terraza este":[[154,207.5],[269,333.5],[347,358.5]],"Galería":[[348.5,348.5]],"Jardín":[[171,172],[230.5,233],[234,237],[239.5,239.5],[246,247],[255,257],[258,259.5],[261.5,265],[267,267.5],[297.5,299.5],[301,303],[304.5,305.5],[307,308.5],[311.5,312.5]],"Pileta norte":[[171.5,171.5],[173,177.5],[246,275],[301.5,317.5],[319,319.5]],"Pileta sur":[[201.5,202.5],[204,205.5],[274.5,320],[337,338]],"Frente":[[154,277.5]]},"frente":{"Terraza":[[277,349.5]],"Mirador":[[244,358.5]],"Terraza centro":[[259,349]],"Terraza este":[[154,207.5],[269,333.5],[347,358.5]],"Galería":[[348.5,348.5]],"Jardín":[[171,172],[230.5,233],[234,237],[239.5,239.5],[246,247],[255,257],[258,259.5],[261.5,265],[267,267.5],[297.5,299.5],[301,303],[304.5,305.5],[307,308.5],[311.5,312.5]],"Pileta norte":[[171.5,171.5],[173,177.5],[246,275],[301.5,317.5],[319,319.5]],"Pileta sur":[[201.5,202.5],[204,205.5],[274.5,320],[337,338]],"Frente":[[154,277.5]]},"arco":{"Terraza":[[277,349.5]],"Mirador":[[244,358.5]],"Terraza centro":[[259,349]],"Terraza este":[[154,207.5],[269,333.5],[347,358.5]],"Galería":[[348.5,348.5]],"Jardín":[[171,172],[230.5,233],[234,237],[239.5,239.5],[246,247],[255,257],[258,259.5],[261.5,265],[267,267.5],[297.5,299.5],[301,303],[304.5,305.5],[307,308.5],[311.5,312.5]],"Pileta norte":[[171.5,171.5],[173,177.5],[246,275],[301.5,317.5],[319,319.5]],"Pileta sur":[[201.5,202.5],[204,205.5],[274.5,320],[337,338]],"Frente":[[154,277.5]]},"acceso":{"Terraza":[[277,349.5]],"Mirador":[[244,358.5]],"Terraza centro":[[259,349]],"Terraza este":[[154,207.5],[269,333.5],[347,358.5]],"Galería":[[348.5,348.5]],"Jardín":[[171,172],[230.5,233],[234,237],[239.5,239.5],[246,247],[255,257],[258,259.5],[261.5,265],[267,267.5],[297.5,299.5],[301,303],[304.5,305.5],[307,308.5],[311.5,312.5]],"Pileta norte":[[171.5,171.5],[173,177.5],[246,275],[301.5,317.5],[319,319.5]],"Pileta sur":[[201.5,202.5],[204,205.5],[274.5,320],[337,338]],"Frente":[[154,277.5]]}}[acc?'acceso':arco?'arco':window.flushPlan?'frente':aligned?'estudio':alt?'living':'c6b'];
const sites=[['Terraza',7.38,11.79,3.4],['Mirador',3.75,13.3,3.4],['Terraza centro',6.7,13.65,3.4],['Terraza este',11.8,13.8,3.4],
 ['Estudio',alt?4.32:aligned?7.03:6.72,aligned?9.85:9.96,S1],['Galería',7.36,12,FL],['Jardín',7.34,26.8,.03],['Pileta norte',11,25.8,.08],['Pileta sur',10,19.7,.05],['Frente',3.81,3.3,.05]]
 .map(([name,x,n,floor])=>({name,x,n,floor,spans:visuales[name]||[]}));
let site=aligned?5:1,bearing=269.5,nearHeight=0,nearDistance=12;
const skyline=HP.profile[0].map((_,i)=>HP.profile.reduce((a,b)=>b[i][0]>a[0]?b[i]:a,HP.profile[0][i]));
function andes(){
 stopInput();pause();
 openDoc(`<h2>Vista a los Andes</h2>
 <p>El Cordón del Plata queda casi al oeste. ${aligned?'Probá las vistas desde el jardín y la galería.':'Probá la punta oeste de la terraza y después la salida del estudio.'} El muro cambia lo que se alcanza a ver.</p>
 <div id="hzn"><label>Lugar de observación<select id="eyeSite"></select></label>
 <svg id="skyChart" viewBox="0 0 480 154" aria-label="Altura del relieve entre el sudeste y el norte"></svg>
 <div class="hzlegend">Verde · cresta despejada en el modelo &nbsp; / &nbsp; Gris · fuera de vista o muy baja</div>
 <div class="row"><label for="azSlider">Rumbo desde el norte</label><b id="azRead"></b></div>
 <input id="azSlider" type="range" min="0" max="359.75" step=".25">
 <div id="hzDirs">${['N','NE','E','SE','S','SO','O','NO'].map((s,i)=>'<button data-az="'+(i*45)+'">'+s+'</button>').join('')}</div>
 <p id="skyReading"></p>
 <button id="lookHere">Mirar desde acá en 3D</button>
 <label class="check"><input type="checkbox" id="ambientView">Mostrar entorno ilustrativo. Desmarcá para aislar el relieve.</label>
 <details><summary>Probar un obstáculo vecino</summary>
 <p>Ensayo puntual a igual cota de terreno. No agrega una obra al modelo.</p>
 <label>Altura desde el terreno <b id="hzHeight"></b><input type="range" id="nearHeight" min="0" max="15" step=".1"></label>
 <label>Distancia horizontal <b id="hzDistance"></b><input type="range" id="nearDistance" min="2" max="100"></label>
 <p id="hzLimit"></p></details></div>
 <p><a download="P20-Andes.pdf" href="descargas/P20-Andes.pdf">Informe PDF</a> · <a download="P20-Andes.kml" href="descargas/P20-Andes.kml">Google Earth KML</a> · <a download="horizonte.csv" href="descargas/horizonte.csv">Perfil CSV</a></p>
 <h3>Cómo se estimó</h3>
 <p>Ubicación aproximada de P20 entre P21 y P19, frente a circulación 6. Se cotejaron la planimetría del barrio y la imagen satelital de Esri. La cota regional estimada es ${HP.base} m. <a target="_blank" rel="noopener" href="https://www.google.com/maps/@?api=1&map_action=map&center=${HP.lat},${HP.lon}&zoom=18&basemap=satellite">Ver sector en satélite ↗</a></p>
 <p>Perfil cada 0,25° hasta 140 km con <a href="https://registry.opendata.aws/terrain-tiles/" target="_blank" rel="noopener">AWS Terrain Tiles</a> y curvatura terrestre. Gráfico con altura ampliada. El paisaje 3D respeta el ángulo aparente. La nieve y la atmósfera son ilustrativas.</p>
 <p>Ensayo estático de visuales cada 0,5° desde 1,58 m sobre el piso. Incluye la casa, los cercos y la vegetación del proyecto. No incluye edificios vecinos, árboles externos ni condiciones meteorológicas. Verificar con mensura y fotos desde la altura de terraza. El perfil no modifica el cálculo solar.</p>`);
 sites.forEach((s,i)=>aligned&&i<4||up&&i===4?null:$('eyeSite').add(new Option([alt?'Terraza · pasarela':'Terraza · puerta del estudio','Terraza · punta oeste','Terraza · centro','Terraza · extremo este','Estudio · interior','Galería','Jardín','Pileta · borde norte','Pileta · borde sur','Frente'][i],i)));
 $('eyeSite').value=site;$('azSlider').value=bearing;
 $('ambientView').checked=ambientObjects.visible;
 $('nearHeight').value=nearHeight;$('nearDistance').value=nearDistance;
 function refreshSky(){
  site=+$('eyeSite').value;bearing=+$('azSlider').value;
  const s=sites[site],eye=s.floor+1.58,ok=rotation===13;
  nearHeight=+$('nearHeight').value;nearDistance=+$('nearDistance').value;
  const seen=a=>ok&&s.spans.some(([l,h])=>a>=l-.249&&a<=h+.249);
  const [m,k]=skyline[Math.round(bearing*4)%1440],angle=m/1000,limit=eye+Math.tan(angle*D)*nearDistance;
  const blocked=a=>nearHeight>eye+Math.tan(skyline[Math.round(a*4)%1440][0]*.001*D)*nearDistance;
  $('azRead').textContent=bearing.toLocaleString('es-AR')+'°';
  $('hzHeight').textContent=nearHeight.toFixed(1)+' m';$('hzDistance').textContent=nearDistance+' m';
  $('hzLimit').textContent='A '+nearDistance+' m, la visual pasa a '+limit.toFixed(2)+' m sobre el terreno. '+(nearHeight>=limit?'El obstáculo taparía la cresta.':'Quedaría margen por encima del obstáculo.');
  const status=!ok?'La prueba de obstáculos del lote sólo vale con el eje a 13°.':angle<.5?'Relieve bajo o llano en esta dirección.':!seen(bearing)?'La casa o el jardín obstruyen esta visual.':blocked(bearing)?'El obstáculo de ensayo taparía la cresta.':'Cresta despejada en el modelo.';
  $('skyReading').innerHTML='<b>'+status+'</b><br>Altura de ojos '+eye.toFixed(2)+' m · Relieve '+angle.toFixed(2)+'°'+(angle>=.5?' a unos '+Math.round(k/10)+' km':'');
  let html='';
  for(const h of [0,2,4])html+='<path d="M30 '+(126-h*22)+'h440" stroke="#d4ded7"/><text x="5" y="'+(130-h*22)+'">'+h+'°</text>';
  for(let i=0;i<440;i++){
   const a=140+i*.5;
   html+='<path d="M'+(30+i)+' 126v-'+Math.max(0,skyline[Math.round(a*4)][0]*.022).toFixed(2)+'" stroke="'+(seen(a)&&!blocked(a)?'#267262':'#b2bcb6')+'" stroke-width="1.2"/>';
  }
  for(const [deg,name] of [[180,'S'],[225,'SO'],[270,'O'],[315,'NO'],[360,'N']])html+='<text text-anchor="middle" x="'+(30+2*(deg-140))+'" y="145">'+name+'</text>';
  if(bearing>=140||bearing===0)html+='<path stroke="#c76229" stroke-width="2" d="M'+(30+2*((bearing||360)-140))+' 10v119"/>';
  $('skyChart').innerHTML=html;
 }
 for(const id of ['eyeSite','azSlider','nearHeight','nearDistance'])$(id).oninput=refreshSky;
 $('hzDirs').onclick=e=>{if(e.target.dataset.az){$('azSlider').value=e.target.dataset.az;refreshSky()}};
 $('skyChart').onclick=e=>{const box=e.currentTarget.getBoundingClientRect();$('azSlider').value=Math.max(140,Math.min(359.75,125+240*(e.clientX-box.left)/box.width));refreshSky()};
 $('lookHere').onclick=()=>{
  const s=sites[site],ambient=$('ambientView').checked;
  $('doc').close();if(study)toggle(false);if(!walking)$('walk').click();
  jump([12,20,12,12,11,4,5,5,5,0][site]);
  Object.assign(person,{x:s.x,y:s.floor,z:-s.n});
  yaw=(rotation-bearing)*D;pitch=.035;ambientObjects.visible=ambient;pose();
 };
 refreshSky();
}
$('openAndes').onclick=$('sunAndes').onclick=$('viewAndes').onclick=andes;
$('leave').addEventListener('click',()=>{ambientObjects.visible=true;draw()});
if(location.hash==='#andes')andes();

}

})();
