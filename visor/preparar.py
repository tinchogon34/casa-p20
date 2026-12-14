"""Genera la escena fija de estudio a partir del original v11, sin modificarlo."""
from pathlib import Path
base = Path(__file__).resolve().parent
s = (base.parent/'3d/index_v11.html').read_text()
s = s[s.index('THREE.ColorManagement'):s.index('// ---------- vistas y navegación')]
def cambio(a,b):
    global s
    assert a in s,a
    s=s.replace(a,b)
def tramo(a,b,x):
    global s
    s=s[:s.index(a)]+x+'\n'+s[s.index(b,s.index(a)):]
tramo('const QV','const COM','const pickOpc=(k,ok,def)=>def;')
cambio('preserveDrawingBuffer: shot','alpha:true')
cambio("['desc', 'medio', 'perg'], 'medio'","['desc', 'medio', 'perg'], 'desc'")
cambio("9.0, 0, 14.2, 3.0","9.1, 0, 14.1, 3.0")
cambio("9.0, 3.5, 11.0, S1, C2, te, [[9.2","9.0, 3.5, 11.0, S1, C2, te, [[4.2, 6.4, S1+1.35, S1+2.38, 'v'], [9.2")
cambio('s, h, k])','s, h, k, vidrio])')
cambio('grp, o.open);','grp, o.open, vidrio);')
cambio('grp, openAng) {','grp, openAng, vidrio) {')
cambio('0.02, M.glass, false','0.02, vidrio === "op" ? M.opaco : M.glass, false')
cambio("glass: std","opaco: std('#c2ccca'), glass: std")
cambio("3.0, 11.0, 3.06","3.02, 11.0, 3.06")
cambio("3.0, 14.39, GX","3.02, 14.39, GX")
cambio("box(7.6, 9.0, 8.6, 10.0, S2, 6.55, M.dark, G.roof);","// Reserva de agua pendiente de proyecto sanitario")
cambio("5f8a3c","91a66c")
cambio("r(30, 50)}%,${r(24, 42)","r(20, 35)}%,${r(40, 59)")
cambio("#3d5a2a","#637747")
cambio("#3aa0c2","#25b7bf")
cambio("opacity: 0.85","opacity: 1")
cambio("opacity: 0.22","opacity: 0.46")
tramo("const ground =", "// canteros antracita", """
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
// Veredín en los laterales expuestos
for(let q of [[.5,4,1,20.72],[1,20.224,5.624,20.724],[5.124,14.4,5.624,20.23],[11.224,8.8,11.724,11]])
 box(...q,.03,.075,M.walk,G.ext);
""")
tramo('function tree(', '// ---------- muebles', (base/'jardin.js').read_text())
tramo('const QS =','const mix =','let seas=1,hour=10.5;')
cambio("S.background = sky;",'S.background = null;')
cambio("0.12 + 0.5 * day","0.35 + 0.82 * day")
cambio("0.05 + 0.15 * day","0.16 + 0.24 * day")
cambio("nt ? 1.35 : 1.05","nt ? 1.25 : 0.94")
cambio("document.getElementById('hl').textContent","document.getElementById('hr').value = Math.round(hour*60); document.getElementById('hl').textContent")
cambio("2.8 * day","2.1 * day")
s += '\n'+(base/'visor.js').read_text()

tramo('const LAT =','  sun.position.copy',"""
let hour=16.5,dayOfYear=80,rotation=13;
const mix=(a,b,t)=>new THREE.Color(a).lerp(new THREE.Color(b),Math.min(1,Math.max(0,t)));
function setSun(){
 const {alt,x,y,z}=solar(dayOfYear,hour,rotation),v=new THREE.Vector3(x,y,z);
""")
cambio('c + o.out * (t / 2 + 0.012), A, B, za, zb, 0.024','c + o.out * (t / 2 + 0.01), A, B, za, zb, 0.02')
cambio("0.35 + 0.82 * day","0.27 + 0.52 * day")
cambio("0.16 + 0.24 * day","0.12 + 0.12 * day")
cambio("1.25 : 0.94","1.25 : 0.79")
cambio('9.3, 11.6, S2','9.3, 12.0, S2')
cambio("0.46, depthWrite","0.64, depthWrite")
cambio("#a9c6d2","#648088")
tramo("const night =", "S.fog =", """const night = [[6,9,2.8],[4,6,2.7],[10,13,2.8],[3,18,2.8],[6,6,5.7],[11,5,2.6]].map(([x,y,z])=>{const l=new THREE.PointLight('#ffca89',0,8,2);l.position.set(x,z,-y);S.add(l);return l;});""")

tramo('function car(', 'const post', (base/'detalles.js').read_text())
tramo('// parrilla:','// pérgola (corrida','')
tramo('box(8.4, 11.7','// ================= COCHERA','TAG=null;')
tramo('// chimenea oscura','// ================= PILETA','')
tramo('// living mirando','// comedor: mesa','')
tramo("TAG = 'silla';","// suite","TAG=null;")
tramo('  ducha(WX + 0.1, 14.0, 2.12', "  tag('placard_c', () => box(2.96",'')
tramo('ducha(WX + 0.1, 3.6',"tag('cama', () => box(3.0, 5.0",'')
tramo('const hogar =','const LBS','const hogar=()=>{};')
cambio("if (k === 'o') return;", "if (k === 'o'||(k==='c'&&c!==7.6)) return;")
cambio("S1 + 2.25, 'd'], [4.45","S1 + 2.25, 'c'], [4.45")
cambio("15.8 : 14.9, FL, 2.3, 'd'","15.8 : 14.94, FL, 2.4, 'c'")
cambio('// ---------- luces ----------',(base/'acabados.js').read_text())
cambio('r(22, 64)','r(15, 38)')
cambio('r(90, 260)','r(50, 137)')
cambio("r(18, 32)","r(9, 16)")
cambio('r(20, 34)','r(10, 18)')
cambio('// ESTUDIO',(base/'estudio.js').read_text())
cambio('M.opaco : M.glass, false', 'M.opaco : M.glass, vidrio==="op"')
cambio('2048, 2048','1536, 1536')
cambio('t.anisotropy = 8','t.anisotropy = 2')
cambio('Math.min(devicePixelRatio, 2)','Math.min(devicePixelRatio, 1.5)')

# PA. Mantener baño y escalera, escalonar pasillo y recuperar 31 cm del vacío.
cambio('[3.65, 6.0, S1','[3.65, 5.79, S1')
tramo("wall('x', 7.0, WX, 9.0, S1", "const rail =", """
wall('x',7,WX,2.9,S1,C2,ti,[[1.85,2.72,S1,S1+2.25,'c']],{g:G.pa});
wall('y',2.9,3.5,7.06,S1,C2,ti,[],{g:G.pa});
wall('x',6.65,2.9,9,S1,C2,ti,[[4.45,5.35,S1,S1+2.25,'d'],[6.04,6.94,S1,S1+2.25,'d']],{g:G.pa,open:-1.3});
wall('y',5.88,3.5,6.65,S1,C2,ti,[],{g:G.pa});
slab(5.99,8.3,9,11,C1,S1,M.pisoInt,M.int,M.rev,G.pa);
wall('y',7.13,6.65,8.06,S1,C2,ti,[[6.85,7.75,S1,S1+2.25,'d']],{g:G.pa,open:-1.52});
wall('x',8.0,5.93,7.19,S1,C2,ti,[],{g:G.pa});
wall('y',5.99,8,11,S1,C2,ti,[],{g:G.pa});
""")
cambio('yb - 0.01, 6.3,','yb - 0.01, 5.99,')
cambio('3.0, 5.0, 4.0, 6.9','3.0, 4.65, 4.0, 6.55')
cambio('4.9, 3.6, 5.54, 5.2','5.18, 3.6, 5.82, 5.2')
cambio('6.9, 4.45, 8.9, 6.05','6.9, 4.30, 8.9, 5.90')
cambio('8.82, 4.4, 8.9, 6.1','8.82, 4.29, 8.9, 5.91')
cambio('8.45, 3.98, 8.9, 4.4','8.45, 3.82, 8.9, 4.24')
cambio('8.45, 6.1, 8.9, 6.52','8.45, 5.96, 8.9, 6.38')
cambio('5.66, 3.6, 6.26, 4.4','5.94, 3.6, 6.54, 4.24')
tramo("tag('cama', () => box(7.9, 7.06", "bathroom(FL,[14.466", (base/'oficina.js').read_text())
s=s.replace('dorm. 4 (1 plaza)','estudio').replace('dorm. 4 hasta','estudio hasta')
cambio('3.5,5.95,3.9','3.5,5.60,3.9')
cambio('7.9,5.25,3.9','7.9,5.10,3.9')

cambio("'Vidrio alto',3.65,6,","'Vidrio alto',3.65,5.79,")
cambio('box(1.0, 3.5, 6.2, 7.2, S2, 6.95, M.rev, G.roof);',"""box(1,3.5,1.2,7.2,S2,6.95,M.rev,G.roof);
box(6,3.5,6.2,3.9,S2,6.95,M.rev,G.roof);""")
cambio('1.0, 8.0, 9.3, 12.0','1.0, 10.87, 9.3, 12.0')
cambio('x - 0.07, y - 0.07, x + 0.07, y + 0.07, 0.1, 2.95','x - 0.05, y - 0.05, x + 0.05, y + 0.05, 0.1, 2.49')
cambio('2.75, 2.95, M.perg','2.32, 2.49, M.perg')
cambio('x += 0.38) L.push([x, 16.3, 3.02','x += 0.59) L.push([x, 16.3, 2.56')
cambio('3.15, -r(14.7, 18)','2.68, -r(14.7, 18)')
cambio('M.perg.map=T.planks;','M.perg.color.set("#514338");M.perg.metalness=.38;')
cambio('// Intersecciones de rayos',(base/'cubierta.js').read_text()+'\n// Intersecciones de rayos')
s+='\n'+(base/'junio.js').read_text()
cambio("1.74, 1.752, M.dark", "2.12, 2.132, M.dark")

tramo("function fill(","// ---------- alturas",(base/"puertas.js").read_text())
for key in ["fisica","luces","ambiente","rollers","paseo"]:
    cambio("// "+key.upper(),(base/(key+".js")).read_text())
cambio('// GUIA',(base/'ruta.js').read_text()+'\n'+(base/'guia.js').read_text())
tramo("const night =","S.fog =", "")
tramo("  night.forEach","  R.toneMappingExposure","  power(nt,sky);")
s+='\n'+(base/'paisaje.js').read_text().replace('// MIRADOR', (base/'mirador.js').read_text().replace('/*VISTAS*/', (base/'relieve/visibilidad.json').read_text().strip()))
(base/'escena.js').write_text('(()=>{\n'+s+'\n})();')
