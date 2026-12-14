from datos import *
os.environ.setdefault('XDG_CACHE_HOME','/tmp')
import ezdxf, textwrap
from ezdxf import units,zoom
from ezdxf.enums import TextEntityAlignment as Align
from reportlab.pdfgen import canvas
from reportlab.lib.units import mm
from reportlab.lib.colors import HexColor
from reportlab.pdfbase.pdfmetrics import stringWidth
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
for n,s in [('reg',''),('bold','-Bold')]:pdfmetrics.registerFont(TTFont(n,'/usr/share/fonts/truetype/dejavu/DejaVuSans'+s+'.ttf'))
pdf=canvas.Canvas(str(out/'01_Planos_A2.pdf'),pagesize=(594*mm,420*mm))
pdf.setTitle('P20 | Arquitectura e instalaciones | Coordinación R03')
layers={'ROTULO':'173C37','NOTAS':'344E53','MURO':'566861','ABERTURA':'7E9F9E','EQUIPO':'93968F','COTA':'708781','REFERENCIA':'B4BDB7','ESTRUCTURA':'B45632','PROYECCION':'907A4F','E_T':'125F52','E_L':'A3650C','E_A':'216298','E_D':'783E92','E_E':'AB422A','E_R':'314C6F','AGUA':'126D95','CLOACA':'9E4F34','LLUVIA':'248C85','GAS':'A8661C','CONTROL':'C23032'}
revision='R03'
sheets=[]
def init(code,title,scale=100,offset=(27,51)):
 global doc,m,fac,ox,oy,code0
 code0=code;sheets.append((code,title));pdf.bookmarkPage(code);pdf.addOutlineEntry(code+'   '+title,code)
 doc=ezdxf.new('R2010',setup=True);doc.units=units.M;doc.header['$MEASUREMENT']=1
 m=doc.modelspace();fac=1000/scale;ox,oy=offset
 for l,c in layers.items():
  layer=doc.layers.add(l);layer.rgb=tuple(bytes.fromhex(c));layer.dxf.lineweight=35 if l in ['MURO','ESTRUCTURA'] else 18
 rect(8,8,578,404,'ROTULO');line(8,380,586,380,'ROTULO');line(8,26,586,26,'ROTULO')
 txt(16,400,'P20   /   LAS PALMAS     •     CRUZ DE PIEDRA, MAIPÚ     /     MENDOZA',3,'ROTULO',True)
 txt(16,386,title,6,'ROTULO',True);txt(520,392,code,7,'ROTULO',True)
 txt(16,15,revision+'    /    COORDINACIÓN PRELIMINAR     •     SIN VISAR     •     NO APTO PARA EJECUCIÓN',3,'CONTROL',True)
 txt(335,15,'Modelo CAD en metros     /     PDF A2 al 100%     /     '+('1:'+str(scale) if scale!=1000 else 'Sin escala'),3)
def coord(x,y):return ((x-ox)/fac,(y-oy)/fac)
def line(x,y,u,v,l='COTA',w=.22):
 pdf.setStrokeColor(HexColor('#'+layers[l]));pdf.setLineWidth(w*mm);pdf.line(x*mm,y*mm,u*mm,v*mm)
 m.add_line(coord(x,y),coord(u,v),dxfattribs={'layer':l})
def rect(x,y,w,h,l='COTA',fill=False):
 if min(w,h)<.001:return
 pdf.setStrokeColor(HexColor('#'+layers[l]));pdf.setFillColor(HexColor('#'+layers[l]));pdf.setLineWidth(.21*mm);pdf.rect(x*mm,y*mm,w*mm,h*mm,fill=int(fill))
 pts=[coord(a,b) for a,b in [(x,y),(x+w,y),(x+w,y+h),(x,y+h)]]
 m.add_lwpolyline(pts,close=True,dxfattribs={'layer':l})
 if fill:m.add_solid([pts[i] for i in (0,1,3,2)],dxfattribs={'layer':l})
def txt(x,y,s,h=3,l='NOTAS',bold=False,width=None):
 s=str(s);font='bold' if bold else 'reg'
 if width:h=min(h,width/max(.01,stringWidth(s,font,1)))
 assert 0<x<594 and 0<y<420 and x+stringWidth(s,font,h)<594,(code0,x,y,s)
 pdf.setFillColor(HexColor('#'+layers[l]));pdf.setFont(font,h*mm);pdf.drawString(x*mm,y*mm,s)
 m.add_text(s,dxfattribs={'height':h*.71/fac,'layer':l}).set_placement(coord(x,y),align=Align.LEFT)
def circ(x,y,r,l):
 pdf.setStrokeColor(HexColor('#'+layers[l]));pdf.setLineWidth(.32*mm);pdf.circle(x*mm,y*mm,r*mm)
 m.add_circle(coord(x,y),r/fac,dxfattribs={'layer':l})
def X(a):return ox+fac*a
def Y(b):return oy+fac*b
def box(a,b,c,d,l='COTA',fill=False):rect(X(a),Y(b),(c-a)*fac,(d-b)*fac,l,fill)
def net(l,*pts):
 for (a,b),(c,d) in zip(pts,pts[1:]):line(X(a),Y(b),X(c),Y(d),l,.38)
def tag(a,b,s,l='NOTAS',h=2.6):txt(X(a),Y(b),s,h,l,True)
def end():
 zoom.extents(m,factor=1.03);doc.saveas(cad/(code0+'.dxf'));pdf.showPage()
def notes(x,blocks,w=235,top=355):
 y=top
 for title,text in blocks:
  line(x,y+8,x+w,y+8,'REFERENCIA');txt(x,y,title,4.2,'ROTULO',True,width=w);y-=9
  for p in text.split('|'):
   for row in textwrap.wrap(p,int(w/2.15)):txt(x,y,row,3.45,width=w);y-=6
   y-=2
  y-=9
 assert y>13,(code0,y)
def north(u=211,v=341):
 line(u,v,u-5.4,v+23.4,'ROTULO',.6);line(u-5.4,v+23.4,u-7,v+17,'ROTULO',.5);line(u-5.4,v+23.4,u-1,v+18,'ROTULO',.5)
 txt(u-8,v+25,'N*',3,'ROTULO',True)
def base(level=1,rooms=False):
 box(0,0,17.21,30.38,'COTA')
 tag(0,30.61,'FONDO  /  17,20 m',h=2.9);tag(0,-.86,'FRENTE   /   LM   17,21 m     •     CALLE INTERNA',h=2.9)
 if level==1:
  box(8.2,21,12.8,25,'AGUA');tag(9.2,22.9,'PILETA','AGUA')
  for r in [(5,11,12.85,14.45),(6.2,14.45,10,18.2),(9,3,14.2,8.6),(11.4,15.51,12.24,17.01),(1.22,11.1,3,13.8)]:box(*r,'REFERENCIA')
  for x in [9.35,11.68]:box(x,3.16,x+1.9,7.46,'REFERENCIA')
  if rooms:
   for x,y,t in [(3.56,6,'Hall'),(1.4,4.4,'WC'),(6.6,5.15,'Cocina'),(4,9.61,'Estar'),(9.2,9.8,'Comedor'),(1.35,12,'Patio'),(3.3,12.7,'Lavado'),(3.4,15.1,'Vestidor'),(1.38,15,'Baño'),(2.48,18.4,'Suite'),(6.3,12,'Galería'),(7.2,17,'Pérgola'),(10.2,5.3,'Cochera')]:tag(x,y,t)
 if level==2:
  box(3.1,11,12.85,14.45);box(3.56,8.3,5.99,11,'REFERENCIA')
  if rooms:
   for x,y,t in [(1.48,5,'Baño'),(3.46,5,'Dorm. 2'),(6.31,5,'Dorm. 3'),(7.29,9,'Estudio'),(3.78,9,'Vacío'),(6.78,12,'Terraza')]:tag(x,y,t)
 if level==3:
  for r in proj:box(*r,'PROYECCION')
  box(1,3.5,9,11,'MURO');box(2,7.35,8,10.35,'AGUA')
  for x in [3.01,4.35,5.69]:box(x-.51,4.6,x+.51,5.23,'E_A')
 else:
  z=1.35 if level==1 else 4.76
  for w in geo['wall']:
   if not(w['z1']<z<w['z2']):continue
   def wall(a,b,opening=False):
    c=w['c'];t=.019 if opening else w['t']/2
    coords=(a,c-t,b,c+t) if w['dir']=='x' else (c-t,a,c+t,b)
    box(*coords,'ABERTURA' if opening else 'MURO',True)
   a=w['a']
   for i,j,s,h,k,*_ in w['ops']:
    if s<z<h:
     wall(a,i)
     if k not in 'doD':wall(i,j,True)
     a=j
   wall(a,w['b'])
  for a,b,c,d,z,h,mat,g,t in geo['box']:
   if t in ['escalon','descanso'] or (t in ['mesa','mesada','isla','cama','placard_c','lavarropas','escritorio','archivo','silla'] and (2 if z>=3.3 else 1)==level):box(a,b,c,d,'EQUIPO')
  if level==1:box(3.27,8.3,3.55,10.95,'MURO',True)
 north()
 txt(16,30,'* Norte de estudio. Fondo a +13° del norte real. Lote rectangular de referencia, sustituir con mensura.',2.6)
 for i in range(5):rect(159+i*10,35,10,1.5,'ROTULO',i%2==0)
 txt(159,38,'0',2.5);txt(205,38,'5 m',2.5)
def branchLabel(p):return p['signal'] if p['kind']=='D' else p['circuit']
def symbols(sub):
 used=[]
 for p in sub:
  x,y=X(p['x']),Y(p['y']);k=p['kind'];l='E_'+k
  for r in range(0,80,3):
   for deg in range(0,360,30):
    u=x+r*math.cos(math.radians(deg));v=y+r*math.sin(math.radians(deg))
    if 15<u<210 and 42<v<370 and all(abs(u-a)>13 or abs(v-b)>6.7 for a,b in used):break
   else:continue
   break
  else:raise ValueError(p)
  used.append((u,v))
  if r:line(x,y,u,v,l,.15);circ(x,y,.5,l)
  if k in 'TRE':rect(u-2,v-2,4,4,l)
  else:circ(u,v,2,l)
  if k=='T':
   for a in [-.65,.65]:line(u+a,v-1.2,u+a,v+1.2,l)
  if k=='L':
   for a in [-1.35,1.35]:line(u-1.35,v+a,u+1.35,v-a,l)
  if k in 'RADE':txt(u-1.1,v-1,k,2.8,l,True)
  txt(u+2.7,v-1,p['id'],2.85,l,True)
def listpoints(sub):
 n=2 if len(sub)>32 else 1
 for col in range(n):
  a=232+col*174;w=168 if n==2 else 337
  for delta,label in [(0,'ID'),(13,'Grupo'),(34,'Sector'),(78,'Función prevista')]:txt(a+delta,360,label,3.1,'ROTULO',True)
  for i,p in enumerate(sub[col*32:col*32+32]):
   v=349-i*9.5;line(a,v+6,a+w,v+6,'REFERENCIA',.12)
   for dx,val,span in [(0,p['id'],12),(13,branchLabel(p),20),(34,p['name'],42)]:
    txt(a+dx,v,val,2.8,'E_'+p['kind'],True,span)
   for j,row in enumerate(textwrap.wrap(p['note'],int((w-78)/1.64))[:2]):txt(a+78,v-3.5*j,row,2.85,width=w-79)
 txt(232,34,'El extremo fino de la llamada identifica la referencia. Alturas y zonas húmedas sujetas a verificación. Ver planilla de puntos.',2.95)
def routes(sub):
 # Capas opcionales, apagadas de origen. Los trazos vinculan nodos, sin modelar cañerías.
 for p in sub:
  ids=[p['circuit']]
  if p.get('signal') and p['signal'] not in ids:ids.append(p['signal'])
  for code in ids:
   if code in ['MED','PAT','TG','FV','PASO','VERT']:continue
   signal=code in ['RED','CTRL']
   ref=next((c for c in C if c['code']==code),None)
   origin='D3' if signal else 'R2' if ref and ref['board']=='TS' else 'R1'
   if p['level']==3:origin='R5'
   if signal and p['level']==2:origin='D21'
   if p['id']==origin:continue
   a,b=byid[origin]['x'],byid[origin]['y']
   x,y=p['x'],p['y']
   layer='VINCULO_'+code
   if layer not in doc.layers:
    entry=doc.layers.add(layer,color=6 if signal else 4,linetype='DASHED');entry.off()
   m.add_lwpolyline([(a,b),(x,b),(x,y)],dxfattribs={'layer':layer,'ltscale':.25})
   m.add_text(origin+' > '+p['id'],dxfattribs={'height':.105,'layer':layer}).set_placement((x+.06,y+.12))

def electrical():
 for i,(level,ks,title) in enumerate([(1,'TR','PB   /   Tomas, medición y tablero'),(1,'LEA','PB   /   Luz, usos específicos y climatización'),(1,'D','PB   /   Datos, control y seguridad'),(2,'TREA','PA   /   Tomas, tablero y climatización'),(2,'LD','PA   /   Luz, red y automatización'),(3,'RAEL','Cubierta   /   Equipos y reserva FV')],1):
  init('E%02d'%i,title);base(level)
  sub=[p for p in points if p['level']==level and p['kind'] in ks];symbols(sub);listpoints(sub);routes(sub)
  txt(232,29,'CAD   /   VINCULO_* apagadas. Relaciones lógicas entre puntos de la hoja, no rutas de obra ni mediciones de cable.',2.8,'CONTROL')
  end()
 for j,board in enumerate(['TG','TS']):
  init('E0'+str(7+j),'Unifilar funcional   /   '+('Tablero general en hall' if j==0 else 'Tablero seccional de planta alta'),1000,(0,0))
  seq=[c for c in C if c['board']==board]
  for x,label in [(18,'Red 3F + N  380/220 V' if j==0 else 'Desde TG · Q-TS'),(118,'Medición y corte' if j==0 else 'Corte local'),(218,'Cabecera '+board),(318,'Barras R / S / T / N'),(420,'PE y equipotencialidad')]:
   rect(x,349,80,15,'ROTULO');txt(x+4,355,label,3.6,'ROTULO',True,73)
   if x in (18,118,218):line(x+80,356,x+100,356,'ROTULO',.5)
  line(360,349,360,330,'ROTULO',.6);line(26,330,360,330,'ROTULO',.6)
  line(460,349,460,338,'E_T');line(460,338,555,338,'E_T');txt(510,341,'PAT / medir y ensayar',3,'E_T')
  for col in range(math.ceil(len(seq)/17)):
   x=26+col*278;line(x,330,x,80,'ROTULO',.58)
   for i,c in enumerate(seq[col*17:col*17+17]):
    y=317-i*14
    line(x,y,x+9,y,'ROTULO');rect(x+9,y-3.7,31,8,'E_E');txt(x+11,y-1,'Q '+c['code'],3.2,'E_E',True)
    line(x+40,y,x+48,y,'ROTULO');txt(x+50,y-1,c['fase']+'+N',3.4,'E_T',True)
    txt(x+66,y-1,c['name'],3.4,'ROTULO',True,74)
    txt(x+142,y-1,f"{c['In']} A    Cu {c['S']} mm²   /   {c['L']} m    /   {c['W']} W",3.35)
    line(x+9,y-6,x+258,y-6,'REFERENCIA',.13)
  if j==0:
   line(26,80,35,80);rect(35,76,31,8,'E_E');txt(37,79,'Q-TS',3.2,'E_E',True);txt(75,79,'Alimentador TS    /    3F + N + PE    /    10 m    /    Cu 10 mm² de ensayo    /    ver E08',3.45)
  else:
   notes(160,[('Montantes y reservas','R5. Separar energía, comunicaciones y refrigeración. Prever paso estanco y registros. Mantener el acceso a R2 desde circulación común sin reducir el paso. Validar la posición sobre tabique accesible.'),('Fotovoltaica futura','R3. Sólo reserva de superficie de 6 x 3 m. Inversor, topología de conexión, corte CC/CA, protecciones y trámite de generación distribuida pendientes. No se descontó generación de la demanda.'),('Aire acondicionado','AC1 alimenta el banco A del estar. AC2 agrupa suite y dormitorio 2. AC3 agrupa dormitorio 3 y estudio. Confirmar longitudes admisibles, alimentación de interiores y esquema del fabricante antes de definir circuitos.')],364,290)
  txt(22,60,'Q = protección de ramal con diferencial individual de referencia 30 mA y sobrecorriente. Definir tipo, polos, curva, poder de corte y selectividad según red, carga y fabricante.',3.5)
  txt(22,49,'Cabecera y DPS pendientes de esquema de tierra y cortocircuito. PE continuo independiente. Las secciones son escenarios de cálculo de caída, sin verificación térmica.',3.5,'CONTROL')
  txt(22,38,'VE y variadores requieren evaluar componente continua. No mezclar neutros de ramales. Dimensionar barras y envolventes con reserva y evaluar gestión de carga.',3.5)
  end()
def reserve(x,y,name,l='E_R',w=1.2,h=1):
 box(x,y,x+w,y+h,l);tag(x+.04,y+h/2-.1,name,l,2.4)
def city():
 init('U01','Lote P20   /   Implantación, retiros y redes');base()
 box(1,3,14.21,28.88,'PROYECCION');tag(1.1,28.45,'Retiro posterior 1,50','PROYECCION')
 for x,label in [(1.1,'1 m'),(14.5,'3 m')]:tag(x,21.8,label,'PROYECCION')
 box(0,-2,17.21,0);box(3.4,-2,4.4,3,'PROYECCION');box(9.1,-2,14.1,3,'PROYECCION')
 for x,label in [(2,'AP'),(6.5,'RS'),(8,'FO')]:reserve(x,.09,label,w=.61,h=.6)
 for x,t in [(5,'GN'),(8.55,'ME')]:reserve(x,2.72,t,w=.61,h=.6)
 for x,y in [(3.2,26.7),(13.87,27.04)]:circ(X(x),Y(y),7,'E_T')
 for x,y,t in [(6,1.55,'CP'),(14.3,15,'CR'),(2,22,'BD')]:reserve(x,y,t,'AGUA')
 box(2,28.15,12,29.15,'LLUVIA');tag(4.2,28.46,'Z1   10 x 1 x 1 m','LLUVIA')
 notes(237,[
 ('01   /   Parcela de referencia','Manzana P, lote 20. Planimetría Las Palmas. 522,68 m². Laterales 30,37 y 30,39 m. Frente 17,21 m y fondo 17,20 m. Origen en el vértice izquierdo de la línea municipal, X hacia la derecha, Y al fondo. Alinear con mensura y amojonamiento antes de replantear.'),
 ('02   /   Indicadores R02 §§2.2 a 2.7',f'PB por ejes {union(pb):.2f} m² y PA {union(pa):.2f} m². Cubierta cerrada {union(pb)+union(pa):.2f} m². FOT base {(union(pb)+union(pa))/lot:.3f}. Umbrales del cuerpo reglamentario 100 a {lot*.8:.2f} m². El anexo invierte rótulos y límites. Pedir criterio escrito.|Envolventes de proyección PB con galería, aleros y cochera, sin duplicar solapes, {union(proj):.2f} m². FOS de estudio {union(proj)/lot:.3f} frente a 0,50. Límite {lot/2:.2f} m². Sustituir por polígonos exteriores definitivos.|Saldo teórico para jardín {garden:.2f} m² antes de veredines, instalaciones y nuevos solados. Mínimo {lot*.4:.2f} m². Holgura teórica {garden-lot*.4:.2f} m². No acredita el porcentaje final.'),
 ('03   /   Frente y niveles','Frente de 3 a 5 m. Izquierda 1 m, derecha 3 m. Ingreso vehicular de 5 m y peatonal de 1 m. Vereda de referencia 2 m. Reservas AP agua, GN gas, RS residuos, FO fibra y ME electricidad. GN y ME sobre LE a confirmar con Comisión por pilastras compartidas (§3.19). Relevar cordón, puente, acequia, eje vial, ancho real, forestales y postes.|NPT interior a +0,15 en el visor. Se propone trasladar el cero local a +0,25 sobre cordón para estudiar NPT +0,40. Confirmar pendientes, acceso y nivel natural mínimo. Altura límite 8 m desde ese mínimo.'),
 ('04   /   Reservas sin excavar','CP cisterna de agua potable, CR cisterna de riego, BD biodigestor y Z1 infiltración pluvial. Rectángulos de estudio, no dimensionan equipos. Separar agua y efluentes según autoridad sanitaria. Z1 en fondo sólo si se confirma el extremo de salida, infiltración y compatibilidad con árboles, pileta y linderos. Ver H01 a H03.')],329)
 end()
def architecture():
 for level,title in enumerate(['Planta baja y proyecciones','Planta alta y terraza','Cubiertas y descargas'],1):
  init('A0'+str(level),title);base(level,True)
  if level==1:
   for a,b,c,d in pa+[(1.12,3.5,2.9,7),(1,3.5,9,11)]:
    for p,q in [((a,b),(c,b)),((c,b),(c,d)),((c,d),(a,d)),((a,d),(a,b))]:
     count=math.ceil(math.dist(p,q)/.4)
     at=lambda f:tuple(i+(j-i)*f/count for i,j in zip(p,q))
     for k in range(count):net('PROYECCION',at(k),at(k+.55))
   for i in range(10):tag(1.5,7.3+i*.265,str(i+1),h=1.85)
   tag(2.1,10.3,'11')
   for i in range(6):tag(2.63,9.7-i*.265,str(i+12),h=1.85)
   groups=[('01   /   Programa','Acceso al sur, doble altura del estar y salida al norte. Cocina sectorizable y comedor junto a galería. Suite en PB con vestidor, bidet, ducha y dos accesos de servicio próximos. Patio descubierto 1,76 x 2,68 m libres, aproximadamente 4,72 m². Verificar el ancho terminado mínimo de 1,75 m.'),('02   /   Líneas de trazos','Proyección de PA, baño alto y cubierta superior. La huella de semicubiertos se detalla en U01. Muros gris oscuro, equipamiento gris claro. Aberturas según el modelo. Confirmar modulación, ventilación y superficies iluminantes con código municipal.'),('03   /   Crédito','Alternativa II sólo como hipótesis. Área por ejes 135,66 m². Si se admiten 120 m² de crédito, diferencia 15,66 m². Falta decisión IPV sobre galería, aleros, perímetro y doble altura. No marcar un contorno de crédito definitivo sin respuesta. En plano aprobado se exige fibra de color.'),('04   /   Circulación','Escalera interior de dos tramos. Desnivel 3,20 m en 18 alzadas de 17,78 cm, huella 26,5 cm. Descanso 11 y llegada 18. Dos alzadas más huella = 62,06 cm. Comprobar gálibos, barandas y seguridad infantil. Prever veredín vinculado a la fundación en perímetro, ver D01.')]
  elif level==2:
   tag(2.66,7.87,'18');groups=[('01   /   Niveles del modelo','PB +0,15 m. PA +3,35 m. Deck de terraza +3,40 m. Verificar el resalto de 5 cm, pendiente y desagües antes de definir carpinterías. Mantener el umbral transitable y el rebalse hacia el exterior.'),('02   /   Aberturas y retiro','Dormitorio 2 con abertura sur. Dormitorio 3 con ventana sur y apoyo este protegido. Estudio con puerta vidriada al norte y ventana este. Los paños del oeste en retiro angosto se mantienen fijos y opacos. Evitar vistas a vecinos.'),('03   /   Vacíos','El distribuidor separa escalera y doble altura. Coordinar barandas, protección solar del vidrio alto, acceso de limpieza y anclajes sísmicos. No cerrar el vacío sin recalcular superficie, rigidez y comportamiento térmico.'),('04   /   Instalaciones','R2 seccional de planta, R5 paso vertical. No invadir ancho del paso. Validar desagüe del baño alto sin cortar vigas. Climatización por ambiente con drenaje accesible y extracción independiente.') ]
  else:
   for x,y,t in [(1.35,10.6,'BP1'),(8.5,10.6,'BP2'),(4.35,19.8,'BP3'),(12.1,14.1,'BP4'),(13.5,8,'BP5')]:
    tag(x,y,t,'LLUVIA');net('LLUVIA',(x,y-2),(x,y-.1),(x-.15,y-.4))
   for x,y,t in [(1.7,4,'VB'),(7,5.56,'VK'),(2.1,15.6,'VS'),(2.4,6,'VC')]:tag(x,y,t,'E_E')
   groups=[('01   /   Pendientes de estudio','Azul BP1 y BP2 cubierta alta, BP3 ala de la suite, BP4 terraza, BP5 cochera. Flechas indican sentido tentativo. Mínimo IPV 3%. Para recorrido 4 m se requieren 12 cm de diferencia. Prever canaletas y bajadas embutidas registrables. No evacuar a calle.'),('02   /   Ventilaciones','VB extracción baño alto y toilette por ductos independientes. VK extracción de cocina. VS baño suite. VC ventilación primaria sanitaria. Coordinar cotas de salida, remates, distancia a tomas de aire, estanqueidad y registros.'),('03   /   Equipos','Tres bancos de climatización, cinco zonas interiores. Reservar 6 x 3 m para FV, sujeto a sombra, accesos y cargas. Mantener 1,50 m a ejes divisorios, ocultación y límite de 40 dB en la medianera próxima a 1,20 m. Validar ruido acumulado con fichas y profesional electromecánico.'),('04   /   Agua','La hipótesis de coordinación usa reserva inferior y presurización indirecta. No se propone tanque expuesto en techo. Si cambia, revisar apoyo, peso lleno y anclaje sísmico antes de proyectarlo.') ]
  notes(241,groups,316);end()
def views():
 for page in range(3):
  init(['A04','A05','A06'][page],['Cortes longitudinal y transversal','Fachadas de frente y fondo','Fachadas laterales'][page],100,(0,0))
  for row in range(2):
   along=page==2 or (page==0 and row==0)
   rev=page>0 and row==1
   length=30.38 if along else 17.21
   y0=249-row*164;x0=35
   txt(24,y0+96,[['A-A   /   X = 4,38 m','B-B   /   Y = 9,25 m'],['Sur   /   Acceso','Norte   /   Jardín'],['Oeste   /   Retiro B','Este   /   Retiro A']][page][row],4.5,'ROTULO',True)
   line(x0,y0,x0+length*10,y0,'ROTULO',.6)
   for x in (x0,x0+length*10):line(x,y0-4,x,y0+80,'COTA')
   surfaces=[]
   for a,b,c,d,z,h,mat,g,t in geo['box']:
    if g not in ['pb','pa','roof','gal'] or h<.12 or t=='zanca':continue
    i,j,p,q=(b,d,a,c) if along else (a,c,b,d)
    if not page and not(p<=([4.38,9.25][row])<=q):continue
    if rev:i,j=length-j,length-i
    surfaces.append((q if rev else -p,i,j,max(0,z),h,mat))
   for w in geo['wall']:
    if not page or (w['dir']=='y')!=along:continue
    for i,j,z,h,k,*v in w['ops']:
     if k=='o':continue
     if rev:i,j=length-j,length-i
     surfaces.append((w['c'] if rev else -w['c'],i,j,z,h,'glass' if k in 'pv' else 'door'))
   for _,i,j,z,h,mat in sorted(surfaces):
    if h<=z:continue
    u=x0+i*10;v=y0+z*10
    if page:
     pdf.setFillColor(HexColor({'glass':'#C8DFE1','door':'#B18764','anth':'#475153','piedra':'#CCBBA6','slat':'#B69372'}.get(mat,'#F3F2EC')))
     pdf.rect(u*mm,v*mm,(j-i)*10*mm,(h-z)*10*mm,fill=1,stroke=0)
    rect(u,v,(j-i)*10,(h-z)*10,'MURO' if page else 'ESTRUCTURA',not page)
   for z in [.15,3.35,6.25,6.95]:
    line(353,y0+z*10,368,y0+z*10);txt(370,y0+z*10-1.2,'+%.2f'%z,3)
   txt(35,y0-12,'Límites de parcela  /  %.2f m de referencia'%length,3)
  notes(410,[('Lectura','Proyección ortogonal de los volúmenes principales. Las vistas CAD conservan aristas superpuestas. No incluyen toda la carpintería, vegetación ni revestimientos. En los cortes sólo se dibujan elementos interceptados por el plano.'),('Cotas relativas','Pisos +0,15 y +3,35 m. Losa superior del modelo +6,25 m. Parapeto de frente +6,95 m. Verificar punto más alto de equipos y terreno natural. Cero del visor pendiente de vinculación topográfica.'),('Revisión','Verificar espesores con estructura, aislaciones, juntas, cargas y pendientes. Las cotas de referencia no son niveles de replanteo.')],152)
  end()
def structural():
 for i,(title,lev) in enumerate([('Fundaciones y suelo',1),('Estructura PB y apoyos de terraza',1),('Entrepiso y discontinuidades PA',2),('Techos y cargas localizadas',3)],1):
  init('S0'+str(i),title+'   /   Hipótesis de estudio');base(lev)
  for a,b,c,d in [*pb, *([] if i==1 else [(5,11,12.85,14.45)])] if i<=2 else pa if i==3 else proj:
   box(a,b,c,d,'ESTRUCTURA')
  if i<=2:
   for x,y in [(8.95,14.35),(12.75,14.35),(12.75,11.15),(13.95,3.25),(13.95,8.4)]:circ(X(x),Y(y),2,'ESTRUCTURA')
  if i==1:
   for x,y in [(3,5),(8,10),(3,17)]:circ(X(x),Y(y),3,'CONTROL');tag(x+.45,y,'S?','CONTROL')
  notes(233,[('01   /   Alcance',['S? marca zonas posibles de exploración, sujetas al geotécnico. Líneas por ejes de planta a estudiar. Tipo, profundidad y anchos de fundación indeterminados. No construir sobre esta lámina.','Círculos en planta baja identifican apoyos visibles de galería y cochera. Revisar apoyos contra la casa, viga de borde, luces y continuidad hasta fundación. Estudiar pórticos o tabiques en ambas direcciones sin bloquear pasos.','El entrepiso tiene aberturas por escalera y doble altura. Analizar colectores, bordes de losa, excentricidad, torsión y continuidad del diafragma. La planta alta recortada no habilita suponer apoyos sobre tabiquería.','Proyección de paños a verificar. Revisar equipos de clima, estructura de sombra y anclajes de FV contra succión, vibración y sismo. Definir apoyos sin perforar impermeabilización.'][i-1]),('02   /   Descenso gravitatorio parcial','Escenarios de losa simplemente apoyada por franja de 1 m. D y L son supuestos de servicio, en kN/m². No incluyen las paredes, vigas, columnas ni acciones horizontales. Consultar libro de cálculo.'),
  ('03   /   Paños y momento de ensayo','|'.join(f'{k}   {t}   /   {a:.2f} m²   /   luz {l:.2f} m   /   D + L = {D+L:.1f}   /   M = {(D+L)*l*l/8:.2f} kNm/m' for k,t,a,l,D,L in panels)),
  ('04   /   Condiciones pendientes','Geotecnia con napa, capacidad, asentamientos y licuefacción. Ingeniería sismorresistente, acciones y combinaciones según normativa adoptada localmente. Sin secciones resistentes ni armaduras definidas. Cortes geométricos en A04. Reemplazar S01 a S04 por proyecto calculado y firmado antes del visado.')],330)
  end()
def misc():
 init('E09','Cochera   /   Dos reservas de recarga y control de potencia',50,(16,45))
 for x,y,t in [(9.6,3.15,'VE 2'),(11.9,4.15,'VE 1')]:
  box(x,y,x+1.8,y+4.3,'EQUIPO');tag(x+.52,y+2,t,'E_T',3.5)
 box(9,3,14.2,8.6,'REFERENCIA')
 for i in ['E9','E20','D36','D37','D38','R1','R6','D3']:
  p=byid[i];x=p['x'];y=p['y'];circ(X(x),Y(y),2.3,'E_'+i[0]);tag(x+.2,y,i,'E_'+i[0],3.2)
 for n,i in enumerate(['E9','E20']):
  a=byid[i];net('E_E',(6.18,5.99),(6.18,3.6+.23*n),(a['x'],3.6+.23*n),(a['x'],a['y']))
 for i in ['D37','D38']:
  a=byid[i];net('E_D',(6.16,5.72),(6.65,5.72),(6.65,4.28),(a['x'],4.28),(a['x'],a['y']))
 notes(35,[('Vinculación funcional   /   Planta ampliada 1:50','Cobre = ramales independientes desde R1. Violeta = comunicaciones separadas. R6 sobre línea de edificación a definir por Comisión y prestadora. No representa recorrido de canalización ejecutiva. No pasar por vigas ni bajadas sanitarias.'),('Límite de ensayo de cada puesto','220 V a 16 A, 3,52 kVA o 3,485 kW a FP 0,99 por vehículo. Dos puestos activos, 7,04 kVA. En 8 horas sin limitación y con rendimiento supuesto del 90% se almacenarían unos 25,1 kWh por auto. La demanda de viaje y el cargador a bordo limitan la carga efectiva.')],258,358)
 notes(331,[('01   /   Alimentación propuesta','VE 1 • E9 • F09 • fase S • 20 m.|VE 2 • E20 • F16 • fase T • 16 m.|Cada puesto tiene previsión independiente de potencia y un enlace de datos, D37 o D38. D36 supervisa las tres fases en cabecera. Seleccionar EVSE apto para intemperie, impactos y con gestión local.'),
 ('02   /   Simultaneidad','En punta de vivienda, escenario R/S/T sin autos de 46,59 / 46,07 / 46,35 A. Con ambos a 16 A sube a 46,59 / 62,07 / 62,35 A. Alternar puestos por sí solo no evita superar el límite en la fase elegida.'),
 ('03   /   Gestión local','Ejemplo con techo operativo de 48 A por fase, no contratado. Máximo por puesto = menor de 16 A y margen medido en su fase. Suspender si no alcanza el mínimo del equipo. Bloquear ante pérdida de medida y reanudar escalonadamente. Confirmar límites agregados del suministro.'),
 ('04   /   Previsión ampliable','Para estudiar 32 A por auto se reserva espacio físico adicional, canal independiente de ampliación y módulo en tablero. No habilitar 32 A con los valores del escenario de 16 A. Dos a 32 A elevarían S y T por encima de 78 A en punta.'),
 ('05   /   Seguridad','Resolver diferencial específico por puesto y detección de corriente continua según EVSE y normativa. Evaluar tipo B o tipo A con detección CC de 6 mA certificada según equipo. Verificar tierra, conductor de protección, corte, sobretensiones y ensayo de fallo. Confirmar acceso y recorrido de cables con los autos estacionados.')],235)
 end()
 init('E10','Red en estrella y automatización   /   Topología de señales',1000,(0,0))
 rect(20,309,94,22,'E_D');txt(26,318,'D35  /  Fibra al lote',4,'E_D',True)
 rect(20,240,94,45,'ROTULO');txt(26,272,'D3  /  Rack ventilado',4,'ROTULO',True)
 for i,t in enumerate(['ONT + router + switch PoE','Patch panel y controlador local','UPS con energía de E14 / F13']):txt(26,263-i*8,t,3.2)
 line(65,309,65,285,'E_D');line(114,263,142,263,'E_D');line(142,75,142,351,'E_D')
 for i,(title,ids) in enumerate([('Acceso y seguridad','D1 D2 D17'),('Cobertura Wi-Fi','D4 D15 D21'),('TV y puestos de trabajo','D6 D12 D22 D23 D25 D26 D28 D29'),('Persianas y aperturas','D7 D9 D13 D24 D27 D30 D31 D34'),('Agua y ambiente','D5 D8 D10 D11 D18 D19 D20'),('Escenas y audio','D14 D16'),('Avisos autónomos','D32 D33'),('Carga de vehículos','D36 D37 D38')]):
  y=350-i*39;line(142,y,162,y,'E_D');rect(162,y-13,147,26,'E_D');txt(168,y+3,title,3.8,'E_D',True);txt(168,y-6,ids,3.4)
 notes(332,[('Arquitectura de red','Cableado en estrella para puestos de red. Dos bocas para el centro multimedia y cada escritorio. Wi-Fi de techo y exterior. Verificar cobertura con muros y vidrios reales. Separar red de invitados, dispositivos y uso privado.'),('Canalizaciones','Conducciones para energía y muy baja tensión independientes. Mantener accesibles las cajas y montantes, sin ocupar alojamientos de puertas ni cruzar conductos de ventilación. Coordinar caños no plásticos con IPV.'),('Control sin Internet','Mantener pulsadores manuales en todos los ambientes y neutro donde lo requiera el mecanismo. Sensores y motores con interface local según fabricante. Las alarmas autónomas deben funcionar aun sin controlador, red ni nube.'),('Ensayos','Revisar presupuesto PoE, respaldo de red, autonomía y selectividad. Certificar cada enlace y rotular ambos extremos. Definir dispositivos reales y distribución de fuentes antes del tendido. Ver libro de puntos y planilla de mandos.')],229)
 end()
def water():
 for j,title in enumerate(['Agua potable, ACS y riego','Efluentes y ventilación sanitaria','Desagües de cubierta e infiltración','Coordinación sanitaria de planta alta'],1):
  init('H0'+str(j),title+'   /   Esquema de trazas');base([1,1,3,2][j-1])
  if j==1:
   reserve(6,1.55,'CP','AGUA');reserve(14.3,15,'CR','AGUA')
   net('AGUA',(2.3,0),(2.3,1.9),(6.7,1.9),(6.7,3.1),(4.5,3.1),(4.5,15.2),(2.4,15.2))
   for x,y,t in [(7.31,4.43,'Cocina'),(2.58,4.43,'WC'),(3.52,12.2,'Lavado'),(2.8,5.2,'Sube')]:
    net('AGUA',(4.5,y),(x,y));tag(x,y+.22,t,'AGUA')
   net('E_E',(4.12,12.32),(4.12,15.5),(2.52,15.5));net('E_E',(4.12,12.32),(4.12,4.72),(7.3,4.72))
   net('E_E',(4.12,4.72),(2.6,4.72));net('E_E',(4.12,5.5),(2.8,5.5))
   net('LLUVIA',(15,0),(15,26),(4,26));net('LLUVIA',(15,1.1),(10,1.1))
   groups=[('Potable   /   azul','Acometida y micromedidor AP, reserva sanitaria CP y presurización indirecta E11. Sin succión directa de red. Llaves de corte accesibles y registros por zona. La caja CP sólo identifica un sector de estudio. Coordinar separaciones sanitarias y mantenimiento.'),('Reserva en conflicto','Para 5 personas, 200 L/persona arrojan 1.000 L. R02 §3.22.1 menciona un máximo de 500 L e IPV un mínimo de 850 L. Pedir resolución escrita antes de seleccionar capacidad, apoyo y bombeo.'),('Agua caliente   /   cobre','Evaluar acumulador eléctrico E15 con descarga segura, acceso y soporte verificado. Ensayo de 150 L y salto 40 °C, energía ideal 6,98 kWh y recuperación de 3,49 h a 2 kW sin pérdidas. No es selección de equipo. Aislar distribución y limitar temperatura de uso.'),('Riego   /   verde',f'Red independiente desde cisterna CR y bomba E10. R02 §3.22.2 pide 7 L/m² con veredas. Ejemplo de techo de estudio con {garden:.1f} m² más 34,42 m² de franja frontal completa, {math.ceil(7*(garden+34.42))} L. Recalcular con superficies verdes medidas. Sin conexión cruzada ni aspersión directa de red.')]
  if j==2:
   reserve(2,22,'BD','CLOACA');net('CLOACA',(2.6,22),(2.6,20.8),(.67,20.8),(.67,4.7),(2.65,4.7))
   for x,y in [(7.3,4.32),(3.57,12.2),(2.46,15.28),(2,16.26),(2.2,5.7)]:
    net('CLOACA',(x,y),(.67,y));circ(X(.67),Y(y),1.25,'CLOACA')
   for x,y in [(2.5,5.36),(2.51,15.72),(7.18,4.59)]:tag(x,y,'V','AGUA')
   groups=[('Red de efluentes   /   sin cloaca','Origen en cocina, baños y lavadero. Círculos son cambios o inspecciones conceptuales, unificar cámaras próximas. V = ventilación a cubierta. Coordinar interceptores de grasa, sifones, registros y pie de bajada. No mezclar pluviales ni descarga de pileta.'),('Tratamiento','BD bajo jardín, área tentativa con registro y acceso de extracción. Exigir solución de disposición final aceptada por la autoridad según infiltración, distancias y napa. No derivar a la zanja de lluvias. Aclarar la errata 1,50 cm del §3.22.4. Adoptar al menos 1,50 m a ejes para estudiar.'),('Perfil pendiente','El lateral oeste es angosto. No excavar hasta conocer zapatas y servidumbres. A 2% de pendiente hipotética, 20 m requieren 40 cm de desnivel más tapadas y cámaras. Verificar cotas de pie, cruces y capacidad con relevamiento. Dimensionar por unidades de descarga.'),('Demanda preliminar','Cinco ocupantes a 180 L/día y retorno del 80% dan 720 L/día medios al tratamiento. Confirmar ocupación, picos, carga orgánica y capacidad certificada del biodigestor.')]
  if j==3:
   box(2,28.15,12,29.15,'LLUVIA');tag(5,28.5,'Z1 / a confirmar','LLUVIA')
   net('LLUVIA',(14.8,7.9),(14.8,27),(11.5,27),(11.5,28.2))
   for i,(x,y) in enumerate([(1.35,10.6),(8.5,10.6),(4.35,19.8),(12.1,14.1),(13.5,8)]):
    circ(X(x),Y(y),1.3,'LLUVIA');tag(x,y+.24,'BP'+str(i+1),'LLUVIA');net('LLUVIA',(x,y),(14.8,y))
   groups=[('Bajadas por coordinar','BP1 a BP5. Recorridos de vinculación funcional. Reubicar colector para no interferir con cisterna de riego, estructura, pileta ni biodigestor. Repetir proyecciones una vez resueltos pases y registros. Pendiente mínima de cubierta 3%.'),
   ('Control de orden de magnitud',f'Con {union(proj):.2f} m² de proyección, 100 mm/h de ensayo y coeficiente 1, Q = i A / 3600 = {union(proj)/36:.2f} L/s. En 15 minutos, {union(proj)*.025:.2f} m³. Faltan IDF local, áreas efectivas, tiempo de concentración, infiltración y lluvia de diseño.'),
   ('Z1   /   R02 §3.22.3','10 x 1 x 1 m de geometría = 10 m³ brutos. Si se rellenara con granular al 35% de huecos serían 3,50 m³ útiles antes de infiltrar. El ensayo supera ese almacenamiento. Estudiar laminación adicional y destino de rebalse interno. No dar por suficiente el volumen geométrico.'),
   ('Consulta obligatoria','El barrio prohíbe descarga a calle y vereda. IPV ítem 9 plantea salida a calle y una salvedad. Tramitar compatibilidad escrita. Prohibir mezclas con efluentes sanitarios. Confirmar extremo de salida real y distancias a árboles.')]
  if j==4:
   for x,y,l in [(2.76,5.25,'AGUA'),(2.63,5.54,'E_E'),(2.21,5.7,'CLOACA')]:
    circ(X(x),Y(y),1.43,l)
    for a,b in [(1.55,4.17),(1.53,5.81),(1.45,6.56)]+([(1.55,5)] if l!='E_E' else []):net(l,(x,y),(x,b),(a,b))
   groups=[('Montantes','Azul fría, cobre caliente y marrón efluente. Los tres trazados son esquemáticos. Revisar pase por toilette y ventilación sanitaria sobre techo sin interferir con aires, pendiente ni estructura.'),('Programa','Lavatorio, inodoro, bidet y ducha de fondo. Impermeabilización continua, prueba de estanqueidad y desagüe de piso. Evitar instalaciones en bolsillo de puerta corrediza. Resolver acceso seco y verificar zonas eléctricas.'),('Climatización','Condensados de interiores con pendiente y acceso de limpieza. Circuito independiente de ventilación sanitaria. No descargar hacia vecinos. Verificar evacuación al destino autorizado.')]
  notes(235,groups,330);end()
def other():
 init('G01','Gas   /   Consulta de factibilidad y alternativa eléctrica');base()
 reserve(5,2.72,'GN','GAS',.65,.6);net('GAS',(5.3,3.03),(5.3,4.35),(7.47,4.35),(7.47,6.31))
 net('GAS',(5.3,4.35),(5.3,12.38),(4.53,12.38))
 tag(7.1,6.7,'CG?','GAS');tag(4.26,12.7,'AC?','GAS')
 notes(235,[('Hipótesis de uso','El cálculo eléctrico considera inducción, horno eléctrico, acumulación eléctrica y climatización por equipos reversibles. No hay calefactores a gas proyectados. CG? y AC? son posibles destinos alternativos para cocina y agua caliente si se exige servicio a gas. No se computan consumos de gas simultáneos.'),('Trámite','Consultar por escrito al barrio si admite vivienda eléctrica. R02 contempla gas conectado para habilitación. Medidor en línea de edificación sujeto a pilastra compartida y prestadora. IPV solicita croquis 1:100 firmado. Reemplazar por trazado y ventilaciones de gasista matriculado o constancia de exención aceptada.'),('Alcance','Línea de relación entre sectores, no recorrido ni cañería prescripta. Sin factibilidad, artefactos, consumos ni evacuación definida no se dimensiona tubería. No colocar ventilaciones de gas en retiros.')],322);end()
 init('O01','Obrador y movimiento de suelos   /   Etapas');base()
 reserve(14.6,4,'WC','GAS',1.4,1.6);reserve(6,19,'OB','GAS',3,2);reserve(10,18,'AC','GAS',2.5,1.6);reserve(10,1,'RT','GAS',2,1.1)
 box(9.6,-2,12.6,0,'ESTRUCTURA');net('GAS',(13.3,0),(13.3,18),(9,18))
 notes(232,[('Logística provisoria','OB obrador, WC sanitario de personal, AC acopio y RT retiro en turnos sin bloquear el acceso. Proteger jardín y linderos. Reubicar antes de excavar instalaciones. Prohibido usar lotes vecinos y calle para acopio. Compatibilizar circulación y evacuación con profesional de seguridad.'),('Frente   /   R02 §4.6','Puente de obra único de 3 m paralelo al cordón por 2 m, espesor mínimo 12 cm y armadura indicada en §4.6.2. Volumen geométrico mínimo 0,72 m³, sujeto a cálculo. No obstruir cuneta. Cartel de 1,20 x 1,20 m, datos municipales en 60 cm superiores. Cierre y acceso según reglamento.'),('Movimiento de suelos','Relevar cotas de cordón, terreno natural, vecinos y redes. Fijar banco de nivel y secciones antes de desmontar. En grilla topográfica calcular V = área de celda por diferencia media, separar corte y relleno y corregir esponjamiento. No usar la cota virtual para contratar relleno.'),('Inicio y controles','Título, libre deuda, reglamento firmado, solicitud aprobada, permiso de obra mayor, recibo de honorarios, solicitud de inicio, cartel, certificados de luz y agua y seguro de responsabilidad civil mínimo 12 meses. Programar inspecciones antes de hormigonar.')],331);end()
 init('D01','Encuentros de envolvente   /   Detalles de coordinación 1:10',10,(0,0))
 for i,(title,layerspec,note) in enumerate([
 ('Cubierta plana',[(.012,'Terminación y protección según sistema'),(.005,'Impermeabilización + imprimación compatible'),(.06,'Pendiente variable 3%, referencia 6 cm'),(.08,'Aislación térmica rígida propuesta 8 cm'),(.004,'Barrera de vapor y preparación de soporte'),(.15,'Losa sólo como hipótesis de peso'),(.018,'Chicoteado y yeso')],'Resolver subida perimetral, babeta y sumidero registrable. Revisar condensación y cota final.'),
 ('Entrepiso',[(.013,'Piso y adhesivo'),(.04,'Carpeta y pasos'),(.008,'Capa acústica'),(.15,'Losa de referencia sin calcular'),(.015,'Cielorraso')],'En baño sumar impermeabilización bajo solado y reservar rebaje. Revisar espesor frente al 3D.'),
 ('Veredín y muro',[(.012,'Terminación antideslizante'),(.10,'Veredín HA propuesto'),(.10,'Base seleccionada'),(.16,'Suelo a caracterizar')],'Vincular a viga de fundación según IPV. Ingeniería define junta, armado y vínculo. Pendiente hacia drenaje interno.'),
 ('Antepecho y ventana',[(.05,'Perfil con ruptura térmica y doble vidrio'),(.012,'Apoyo y sellado continuo'),(.035,'Alféizar con goterón y pendiente exterior'),(.12,'Antepecho a armar por cálculo')],'Revisar anclaje sísmico, continuidad del aislante y estanqueidad. No fijar sobre aislación sin soporte.')]):
  x=22+(i%2)*283;y=355-(i//2)*172;txt(x,y,title,4.7,'ROTULO',True)
  v=y-25
  for j,(d,label) in enumerate(layerspec):
   rect(x,v-100*d,80,100*d,'MURO' if j%2 else 'REFERENCIA',True)
   line(x+80,v-50*d,x+98,y-17-10*j,'COTA');txt(x+101,y-18-10*j,label,3,width=156);v-=100*d
  for j,st in enumerate(textwrap.wrap(note,116)):txt(x,y-112-j*7,st,3.2,width=260)
 txt(23,40,'Espesores de ensayo. Desarrollar nudos resistentes, sellados y fijaciones para cada proveedor. Compatibilizar techos y entrepisos antes de definir cotas.',3.4,'CONTROL')
 end()
def enlarged():
 for lev in [1,2]:
  init('A0'+str(6+lev),'Cotas por ejes   /   '+('Planta baja' if lev==1 else 'Planta alta'),50,(38,-31 if lev==1 else -10))
  # Detalle recortado en altura para ver las cotas entre ejes sin reducir la escala.
  z=1.38 if lev==1 else 4.81
  for w in geo['wall']:
   if not w['z1']<z<w['z2']:continue
   horizontal=w['dir']=='x';c=w['c'];t=w['t']/2;start=w['a']
   def piece(a,b):
    box(*( (a,c-t,b,c+t) if horizontal else (c-t,a,c+t,b) ),'MURO',True)
   for a,b,s,h,k,*args in w['ops']:
    if s<z<h:
     piece(start,a)
     if k not in ['o','d','D']:net('ABERTURA',*(( (a,c),(b,c) ) if horizontal else ((c,a),(c,b))))
     start=b
   piece(start,w['b'])
  if lev==1:box(3.27,8.3,3.55,10.95,'MURO',True)
  for a,b,c,d,v,h,mat,g,t in geo['box']:
   if t in ['escalon','descanso'] or (t in ['mesa','mesada','isla','cama','placard_c','lavarropas','escritorio','archivo','silla'] and (2 if v>=3.3 else 1)==lev):box(a,b,c,d,'REFERENCIA')
  if lev==1:
   box(5,11,12.85,14.45);box(6.2,14.45,10,18.2);box(9,3,14.2,8.6)
   labels=[(3.6,6.45,'Acceso'),(1.38,4.53,'Toilette'),(7,5.28,'Cocina'),(4.35,9.55,'Estar'),(9.29,9.55,'Comedor'),(1.5,12.5,'Tendido'),(3.5,12.65,'Lavado'),(3.48,15.64,'Vestidor'),(1.45,15.28,'Baño'),(2.5,18.6,'Suite'),(7.2,12.6,'Galería'),(7.13,16,'Pérgola'),(10.75,5,'Cochera')]
  else:
   box(3.1,11,12.85,14.45);labels=[(1.42,5.23,'Baño PA'),(3.7,5.38,'Dormitorio 2'),(6.36,5.1,'Dormitorio 3'),(7.2,9.4,'Estudio'),(3.9,9.5,'Doble altura'),(7.15,12.45,'Terraza')]
  for x,y,t in labels:tag(x,y,t,h=3.2)
  def dim(axis,c,seq):
   for a,b in zip(seq,seq[1:]):
    pts=lambda q,r:(q,r) if axis=='x' else (r,q)
    net('COTA',pts(a,c),pts(b,c))
    for j in [a,b]:net('COTA',pts(j-.09,c-.09),pts(j+.09,c+.09))
    tag(*pts((a+b)/2-.17,c+.09),f'{b-a:.2f}','ROTULO',2.65)
  dim('x',3.16 if lev==1 else 2.5,[1.12,3,4.8,6.4,9,11.1,14.2] if lev==1 else [1.12,2.9,5.88,9])
  dim('y',.18,[4,5.36,7.6,11,13.9,16.7,20.1] if lev==1 else [3.5,6.65,8.3,11,14.45])
  dim('x',11.35,[1.12,3.1,5,9,11.1] if lev==1 else [1.12,3.55,5.99,9,12.85])
  dim('x',17 if lev==1 else 14.89,[1.12,2.9,5] if lev==1 else [3.1,12.85])
  north(325,328)
  notes(365,[('Dimensiones de modelo','Cotas parciales en metros, sobre ejes de muros y bordes indicados. Los vanos se expresan antes de descontar marcos. Ver U01 y A01 a A03 para límites del terreno. No usar para replanteo.'),('Cota de piso','Nivel local '+('+0,15 m. Patio de servicio +0,06 m. Coordinar transición a galería.' if lev==1 else '+3,35 m. Terraza terminada +3,40 m. Desnivel entre plantas 3,20 m.')),('Control de vanos','Se muestran los vanos interceptados por el corte horizontal. Para antepechos altos y áreas transparentes ver la planilla de carpinterías del libro de cálculo. Revisar tipologías y seguridad de paños.'),('Escalera','La planta muestra el desarrollo superpuesto. El descansillo de planta alta es el escalón 18. Revisar la altura libre del guardado y el anclaje de la baranda.')],196)
  end()

if __name__=='__main__':
 city();architecture();views();enlarged();other();structural();electrical();misc();water();pdf.save()
 (out/'Indice.txt').write_text('\n'.join(c+'    '+t for c,t in sheets))
 print(len(sheets),'láminas')
