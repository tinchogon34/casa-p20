"""Emite el complemento R04. Ejecutar desde legajo. Mantiene los originales R03."""
from redes import *
import planos as a
from planos import line,rect,txt,circ,tag,box,X,Y,notes,end,base,mm,zoom,ezdxf
import xlsxwriter,fitz,openpyxl
from tempfile import TemporaryDirectory
from functools import partial
downloads=dest/'descargas'
work=TemporaryDirectory();tmp=Path(work.name)
a.cad=tmp;a.revision='R04';a.pdf=a.canvas.Canvas(str(tmp/'Redes.pdf'),pagesize=(594*mm,420*mm))
a.pdf.setTitle('Casa P20 · Instalaciones y recorridos / R04')
a.layers.update({k:v[1][1:] for k,v in layers.items() if k not in a.layers})
a.layers['GAS']='B57912'
a.layers['MURO']='B7C2BD';a.layers['ABERTURA']='D3D9D5'
def init(*args):
 a.init(*args)
 a.doc.header['$INSBASE']=(0,0,0)
def label(x,y,t,w=300,col='ROTULO',size=3.45):
 txt(x,y,t,size,col,True,w)
def row(y,values,xs,head=False):
 line(xs[0]-1,y-3,xs[-1],y-3,'REFERENCIA',.16)
 for i,v in enumerate(values):txt(xs[i],y,v,3.15 if not head else 2.95,'ROTULO' if head or not i else 'NOTAS',head or not i,xs[i+1]-xs[i]-2)
def fmt(p):return ' / '.join(f'{i:.2f}' for i in p)
def cable(r):
 if not r.get('bore'):return 'Sin dimensionar'
 return (f"{r['qty']} × {r['sec']} mm²" if r['sec'] else (str(r['qty'])+' × ' if r['qty'] else '')+r['wire'])+f"   ·   Øi {r['bore']} mm"
def intro():
 init('N00','Índice de redes   /   Cómo leer el complemento R04',1000)
 notes(21,[('01    /    De la planta al tramo','Usá los marcadores del PDF. En cada ficha, el código de destino remite a la planta, al Excel y al visor. Las plantas muestran ejes propuestos con la arquitectura del nivel del destino. Se proyectan también subidas, bajadas y tramos de otros pisos. Para la tercera coordenada usar el modelo 3D y la hoja Tramos.'),
 ('02    /    Qué se midió','Origen local al frente izquierdo. X hacia el este del modelo, Y hacia el fondo, Z sobre cero local. En metros. Norte de estudio girado 13° a verificar. Pisos +0,15 y +3,35. Cubierta +6,25. Las cotas Z y las posiciones de consumo son hipótesis. No usar como replanteo.'),
 ('03    /    Cableado y registros','R03 sigue vigente como base funcional y de cargas. En R04 se ensayan longitudes según los ejes, independientes de las originales. J identifica un lugar a estudiar para registro, no una caja aprobada. Cruces sin nodo no conectan. Vías distintas pueden ocupar la misma proyección. Separar físicamente y verificar acceso antes de licitar.'),
 ('04    /    Control documental','Ver E01 a E10 de R03 para unifilares funcionales y ubicaciones. Ver H01 a H04, G01 y S01 a S04 para los criterios sanitarios, de gas y estructura. No se ha verificado aptitud de pasos, volúmenes eléctricos, acometida ni sección por calentamiento. Toda decisión de obra requiere proyecto firmado y autorizaciones.')],230)
 for i,(title,body) in enumerate([
 ('N01–N04   /   Tableros y conductores','Implantación modular de estudio y esquemas multifilares funcionales por ramal.'),
 ('N05–N07   /   Secciones y decisiones','Montantes, detalles de paso, protecciones, verificaciones y conflictos.'),
 ('C01–C42   /   Distribución eléctrica','Una planta por circuito, con desarrollo y referencia de registros. Índice por circuito en la hoja Circuitos.'),
 ('X01 en adelante   /   Otras redes','Acometida, tierra, señales, teclados, guías, frío, agua, saneamiento, jardín y referencias estructurales.'),
 ('Redes.xlsx   /   Trazabilidad','Circuitos, puntos, tramos, registros, cruces, cantidades y ensayos. Una fila por arista y origen de las coordenadas.'),
 ('Redes.zip   /   CAD','Láminas DXF y modelo tridimensional de ejes por capa. Unidades en metros. Los dibujos sin escala son esquemas.')]):
  y=350-i*48;label(276,y,title,290,'E_T',4.4);txt(276,y-11,body,3.6,width=290);line(276,y-21,570,y-21,'REFERENCIA')
 label(276,53,f"{len(points)} puntos base   /   {len(E)} tramos   /   {len(boxes)} candidatos J   /   {len(clashes)} pares en revisión",288,'CONTROL',4.5)
 end()
 for j,board in enumerate(['TG','TS']):
  seq=[c for c in C if c['board']==board]
  init('N0'+str(j+1),board+'   /   Distribución modular de referencia',1000)
  label(22,359,'Cabecera y salida a seccional en compartimento independiente de los ramales' if not j else 'Desde TG por AS   /   corte, protección y barras por verificar',550,'ROTULO',4.5)
  for i,text in enumerate(['Seccionamiento','Sobretensiones','Medición y gestión','Barras F / N / PE','Reserva y control']):
   rect(22+i*110,318,105,23,'E_T');label(26+i*110,327,text,97)
  for i,c in enumerate(seq):
   y=276-i//8*35;x=22+i%8*68
   rect(x,y,62,30,'E_R');label(x+4,y+20,c['code']+'    '+c['fase']+' + N    '+str(c['In'])+' A',55,'E_E')
   txt(x+4,y+11,c['name'],3.25,width=54);txt(x+4,y+4,'Q individual   /   ensayo',2.7)
  notes(22,[('Espacio de ensayo',f"{len(seq)} salidas. Reserva de 4 módulos por salida más 25% de espacio libre sobre el total útil. Resultan al menos {math.ceil(4*len(seq)/.75)} módulos de ramal. Agregar cabecera, barras, auxiliares, gestión, disipación y canaletas según aparatos reales. Revisar la viabilidad del gabinete en el hall y el ancho útil del paso. Los recuadros representan funciones, no tamaños físicos.")],540,99)
  end()
  init('N0'+str(j+3),board+'   /   Multifilar funcional de salidas',1000)
  for i,c in enumerate(seq):
   col=i//17;y=349-i%17*17;x=22+col*278
   label(x,y,c['code']+'   '+c['fase'],28)
   for h,t,l in [(4,'F','E_E'),(0,'N','E_A'),(-4,'PE','E_T')]:
    txt(x+29,y+h,t,2.7,l,True);line(x+36,y+h+1,x+113,y+h+1,l,.4)
   rect(x+50,y-1,31,9,'ROTULO');txt(x+55,y+2.3,'Q '+str(c['In'])+' A',2.1)
   label(x+116,y+2,c['name'],123);txt(x+116,y-4,cable(next(r for r in routes if r['code']==c['code']))+'   /   C%02d'%(C.index(c)+1),3.05)
  txt(22,47,'Q agrupa sobrecorriente y diferencial individual de estudio. PE sin corte. Neutros separados. Mandos BUS y accesorios según equipo. No es un esquema de bornes.',3.7,'CONTROL',True,543)
  end()
 init('N05','Montantes   /   Alimentación, señales, reserva y clima',1000)
 for j,(z,name) in enumerate([(0.15,'PB'),(3.35,'PA'),(6.25,'Techo')]):
  y=86+z*36;line(20,y,570,y,'REFERENCIA');label(22,y+4,name+'   +%.2f'%z,49)
 for j,(layer,ids) in enumerate([('AL',['R1','R2']),('RED',['D3','D28']),('RES',['R3']),('AC',['A8']),('AC',['A5']),('ACS',['ACs7']),('SAN',['V1'])]):
  x=81+j*70
  for id in ids:
   r=next(r for r in routes if r['id']==id);u=x
   for p,q in pairwise(r['path']):
    v=u+(dist(p,q)*1.55 if p[2]==q[2] else 0)
    line(u,86+36*p[2],v,86+36*q[2],layer,.72);u=v
   circ(u,86+36*q[2],1.4,layer);label(u+2,89+36*q[2],id,31,layer)
  label(x,346,layer+'   /   '+' · '.join(ids),65,layer)
 txt(22,45,'Secciones desarrolladas por altura. Desplazamientos horizontales comprimidos. Alimentación en R5, señal separada y refrigeración independiente. Validar huecos y sellos.',3.6,width=547)
 end()
 init('N06','Detalles tipo   /   Registro, canalización y mando',1000)
 for j,(name,labels,note) in enumerate([
 ('Paso registrable',['Conducto','Guía','J accesible','Curva','Bajada'],'Evitar empalmes ocultos. Definir dimensiones por conductores, radios y esfuerzos de tiro. Verificar tapa, continuidad y accesibilidad tras colocar muebles.'),
 ('Control de iluminación',['Teclado K','Señal','Control','Actuador','Grupo L'],'BUS indica reserva de señal separada. Cada zona L representa una función. Faltan actuadores, salidas de retorno, respaldo manual, esquemas de bornes y verificación de cargas LED.'),
 ('Doble roller',['Mando','Señal','Interbloqueo','Motor','Finales'],'No simultanear órdenes de subida y bajada. Independizar filtro y blackout. Revisar cantidad, tensión de placa y arranque antes de confirmar M01 y M02.'),
 ('Dos vehículos',['Medición','D36','Gestión','D37 / D38','VE 1 / VE 2'],'E9 y E20 con líneas propias. Ver E09. Verificar diferencial, corriente continua residual, tierra, impacto, gestión por fase y bloqueo seguro si se pierde la comunicación.'),
 ('Paso estructural',['Proyecto','Reserva','Vaina','Sellado','Inspección'],'Definir con especialista sísmico antes de hormigonar. No cortar vigas, muros resistentes ni armaduras. Separar servicios y resolver agua, movimiento y fuego.'),
 ('Puesta a tierra',['Suelo','R7','Registro','Barra PE','Masas'],'Esquema sujeto a distribuidora. Medir resistividad y resistencia, verificar desconexión, continuidad y equipotencialidad en baños, estructuras y pileta. No presuponer unión N-PE.')]):
  y=354-j*53;label(22,y,name,105,'ROTULO',4.1)
  for i,t in enumerate(labels):
   x=130+88*i;rect(x,y-6,73,16,'E_T');label(x+4,y,t,65)
   if i:line(x-15,y+2,x,y+2,'E_T',.5)
  txt(22,y-20,note,3.55,width=544)
 end()
 init('N07','Bases de cálculo y puntos de espera   /   Mendoza',1000)
 notes(22,[('Canalizaciones y cables','La memoria IPV de vivienda prohíbe caños plásticos en electricidad. Estudiar cañería metálica con protección anticorrosiva, continuidad y accesorios aceptados para cada ambiente. Diámetro indicado = interior útil hipotético. No equivale a medida comercial. Comprobar certificación, radios, separación y diámetro exterior real del cable.'),
 ('Ocupación y longitud','Ensayo geométrico del 32% como objetivo interno, no límite reglamentario. Área relativa = suma de diámetros exteriores al cuadrado / diámetro interior al cuadrado. Vías separadas por ramal. Aristas compartidas del mismo ramal se cuentan una vez. Sin chicotes, merma ni terminales.'),
 ('Caída de tensión','Ensayo resistivo conservador en ramal monofásico a 220 V, cobre a 0,0225 ohm mm²/m. Caída porcentual = 200 × resistividad × longitud × corriente / sección / 220. Se agrega AG y, en PA, AS con demanda diversificada de fase sin VE. No se certifica límite ni funcionamiento simultáneo.'),
 ('Cruces','Búsqueda por proximidad de cajas envolventes de segmentos entre familias a 5 cm. Es una alerta de coordinación, no una distancia legal. No incluye todas las colisiones ni rutas del mismo tipo. Corredores superpuestos necesitan despiece físico. Verificar cruces con fundaciones y servicios enterrados.')],259)
 notes(305,[('Antes de definir protecciones','Solicitar factibilidad y esquema de tierra. Calcular cortocircuito mínimo y máximo, calentamiento, protección de conductores, selectividad, curvas, poder de corte, diferencial, DPS, tensión de contacto y desconexión. Aplicar reglamentación vigente para Maipú y prestadora.'),
 ('Emplazamiento','Pilastra compartida en línea de edificación a confirmar con Las Palmas y prestador. Fotocélula frente L2. Verificar distancias a agua y gas, zonas de ducha y pileta, grado de protección y medios de corte accesibles. Revisar tapadas, nivel freático y servidumbres.'),
 ('Redes no eléctricas','Referencias H01–04 y G01. Las cotas horizontales del saneamiento no representan pendientes de ejecución. Resolver infiltración, cotas, ventilación, pluviales, capacidad sanitaria y opción de gas antes de contratar. Los apoyos S02 son hipótesis y no un cálculo estructural.'),
 ('Antes del cierre y puesta en servicio','Inspección de canalizaciones y registros, guía y fotos con cotas antes de tapar. Identificar cables y circuitos. Ensayos documentados por matriculado de aislamiento, PE, tierra, polaridad, diferenciales y gestión VE. Actualizar conforme a obra. No energizar con estas láminas.')],259)
 end()
def inset(seq,level,other):
 # En PDF se amplía el recinto sin duplicar geometría en el espacio modelo de CAD.
 pts=[p for r in seq for p in r['path']]
 xmin,xmax=min(p[0] for p in pts),max(p[0] for p in pts)
 ymin,ymax=min(p[1] for p in pts),max(p[1] for p in pts)
 if ymax>15 or level==3:return
 scale=next((s for s in [20,25,40,50,75] if (xmax-xmin)*1000/s<=132 and (ymax-ymin)*1000/s<=96),None)
 if not scale:return
 pdf=a.pdf;pdf.saveState();pdf.scale(mm,mm)
 f=1000/scale
 def xy(p):return 112+(p[0]-(xmin+xmax)/2)*f,282+(p[1]-(ymin+ymax)/2)*f
 def color(k):
  col=a.HexColor('#'+a.layers[k]);pdf.setStrokeColor(col);pdf.setFillColor(col)
 pdf.setLineWidth(.2);color('REFERENCIA');pdf.rect(33,213,158,130)
 color('ROTULO');pdf.setFont('bold',3);pdf.drawString(34,347,'AMPLIACIÓN    /    1:'+str(scale)+'    •    '+('PB' if level==1 else 'PA')+'    /    EJES PROYECTADOS')
 clip=pdf.beginPath();clip.rect(33,213,158,130);pdf.clipPath(clip,stroke=0)
 z=1.35 if level==1 else 4.76
 for w in geo['wall']:
  if not w['z1']<z<w['z2']:continue
  def piece(i,j,opening=False):
   if j<=i:return
   c=w['c'];t=.016 if opening else w['t']/2
   p,q=((i,c-t),(j,c+t)) if w['dir']=='x' else ((c-t,i),(c+t,j))
   x,y=xy(p);u,v=xy(q)
   color('ABERTURA' if opening else 'MURO');pdf.rect(x,y,u-x,v-y,stroke=0,fill=1)
  prev=w['a']
  for i,j,b,h,*rest in w['ops']:
   if b<z<h:piece(prev,i);piece(i,j,True);prev=j
  piece(prev,w['b'])
 pdf.setLineWidth(.52)
 for k in sorted(other):
  e=E[k];color(e['layer']);pdf.line(*xy(e['a']),*xy(e['b']))
 seen=set();occupied=[]
 def symbol(p,text,k,reg=False):
  x,y=xy(p);color(k)
  if reg:pdf.rect(x-1,y-1,2,2,fill=1)
  else:pdf.circle(x,y,1.23,fill=1)
  for dy in [3,-6,10,-13,17,-20,24,-27]:
   for dx in [2,-12,14,-24,26,-36]:
    u,v=x+dx,y+dy
    if 34<u<179 and 214<v<338 and all(abs(u-a)>11.5 or abs(v-b)>4 for a,b in occupied):
     occupied.append((u,v));pdf.setLineWidth(.15);pdf.line(x,y,u+4,v+1)
     pdf.setFillColorRGB(1,1,1);pdf.rect(u-.2,v-.4,10.8,3.6,stroke=0,fill=1)
     color(k);pdf.setFont('bold',2.72);pdf.drawString(u,v,text);return
 for r in seq:
  for key in ['id','origin']:
   i=r[key]
   if i not in seen:symbol(Q[i],i,r['layer'] if key=='id' else 'ROTULO');seen.add(i)
 for b in boxes.values():
  if any(i in other for i in b['edges']):symbol(b['p'],b['id'],'ROTULO',True)
 pdf.restoreState()
def sheet(key,title,seq,level,c=None):
 init(key,title,100,(28,51));base(level)
 used=[];other=set()
 def call(p,name,col):
  x,y=X(p[0]),Y(p[1])
  circ(x,y,1.05,col)
  for dy in [3,-5,8,-10,13,-15,18,-20,23,-25,28,-30,33,-35,38,-40]:
   for dx in [1,-11,12,-22]:
    if 15<x+dx<201 and 35<y+dy<366 and all(abs(y+dy-v)>3.7 or abs(x+dx-u)>10 for u,v in used):
     line(x,y,x+dx+1,y+dy+1,col,.17);txt(x+dx,y+dy,name,2.72,col,True,10);used.append((x+dx,y+dy));return
 for r in seq:
  l=r['layer']
  for i in r['edges']:
   if i in other:continue
   e=E[i];p,q=e['a'],e['b']
   if p[2]!=q[2]:circ(X(p[0]),Y(p[1]),1.6,l)
   else:line(X(p[0]),Y(p[1]),X(q[0]),Y(q[1]),l,.63)
   other.add(i)
 for r in seq:call(r['path'][-1],r['id'],r['layer'])
 for src in dict.fromkeys(r['origin'] for r in seq if r['edges']):call(Q[src],src,'ROTULO')
 for b in boxes.values():
  if any(i in other for i in b['edges']):rect(X(b['p'][0])-.76,Y(b['p'][1])-.76,1.52,1.52,'ROTULO')
 label(229,361,'BASE   /   '+['','PB','PA','CUBIERTA'][level]+'     •     PROYECCIÓN COMPLETA     /     VER ALTURAS EN TRAMOS',335,'E_T',3.85)
 if c:
  label(229,346,f"{c['board']}    •    Fase {c['fase']}    /    {c['W']:.0f} W    /    {c['i']:.2f} A    /    Q {c['In']} A    /    {cable(seq[0])}",335,'ROTULO',4.45)
  txt(229,335,f"Recorrido mayor {c['run']:.2f} m a {c['end']}   /   R03 estimó {c['L']} m   /   Ejes únicos {c['pipe']:.2f} m   /   Caída con alimentación {c['drop']:.2f} %",3.75,width=336)
 else:
  label(229,345,'Sistema   /   '+', '.join(dict.fromkeys(layers[r['layer']][0] for r in seq)),330)
  txt(229,335,'Vinculación de estudio. Sentido, material, separaciones, pendientes y montaje requieren definición de proyecto.',3.45,width=330)
 xs=[229,248,267,291,338,370,420,573]
 row(317,['Punto','Desde','Vía','X / Y / Z   m','Largo m','Cable · Øi','Función'],xs,True)
 for j,r in enumerate(seq):
  row(305-j*11,[r['id'],r['origin'],r['code'],fmt(r['path'][-1]),'%.2f'%r['length'],cable(r),r['zone']+' · '+r['note']],xs)
 y=298-len(seq)*11
 if c:
  label(229,y,'SECUENCIA DE REGISTROS   /   DESDE TABLERO',330,'E_T')
  for j,r in enumerate(seq):
   row(y-10-j*8,[r['id'],'  ›  '.join(r.get('boxes',[])) or 'Directo','    '.join(r['edges'])],[229,249,363,572])
 # Desplegar el destino más largo con quiebres y cotas del modelo.
 top=y-(11+len(seq)*8 if c else 0)
 worst=max(seq,key=lambda r:r['length'])
 if top>174 and worst['length']>0:
  label(229,top-7,'PERFIL DESARROLLADO   /   '+worst['origin']+'   ›   '+worst['id']+'     •     REFERENCIA SIN ESCALA',334,'E_T',3.35)
  lo=113;hi=top-22
  def Z(v):return lo+(hi-lo)*(v+1.25)/8.25
  for z in [0,3.35,6.25]:
   txt(229,Z(z)-1,'%.2f'%z,2.7);line(242,Z(z),565,Z(z),'REFERENCIA',.15)
  u=245;pt=worst['path'][0]
  for i in worst['edges']:
   e=E[i];v=u+315*e['m']/worst['length']
   nxt=e['a'] if pt==e['b'] else e['b']
   line(u,Z(pt[2]),v,Z(nxt[2]),worst['layer'],.56)
   circ(u,Z(pt[2]),.88,worst['layer'])
   if v-u>11:txt(u+.5,104,i,2.5,'ROTULO',True,v-u-1)
   u=v;pt=nxt
  circ(u,Z(pt[2]),.88,worst['layer'])
  txt(229,98,'Altura Z sobre cero local en m   /   Abscisa por longitud de eje acumulada, incluidos tramos verticales.',2.8)
 y=84
 txt(229,y+7,'Revisar   /   '+(', '.join(sorted(set(v for r in seq for v in r['flags']))) or 'Comprobar recorridos y accesibilidad'),3.3,'CONTROL',True,339)
 txt(229,y-5,'Cuadrado = registro propuesto. Aro = cambio de altura o punto. Cruces gráficos no implican derivación.',3.25,width=337)
 txt(229,y-16,'Diámetros interiores de ensayo en mm. Señal y potencia en vías distintas. Las longitudes excluyen remates.',3.25,width=337)
 txt(229,y-27,'En Excel, filtrar por vía y punto para consultar aristas, cotas y candidatos J. Revisar N07 antes de utilizar.',3.25,width=337)
 txt(229,y-40,'Ejes de coordinación   /   No perforar, comprar ni cablear con esta lámina.',3.7,'CONTROL',True,336)
 if c:inset(seq,level,other)
 for r in seq:r['sheet']=key
 end()
def atlas():
 intro()
 for j,c in enumerate(C,1):
  k=c['code'];seq=[r for r in routes if r['code']==k]
  sheet('C%02d'%j,k+'    /    '+c['name'],seq,max(r['level'] for r in seq),c)
 n=0
 for l,(name,_) in layers.items():
  for level in [1,2,3]:
   seq=[r for r in routes if r['layer']==l and r['code'] not in circs and r['level']==level]
   for j in range(0,len(seq),14):
    n+=1;sheet('X%02d'%n,name+'    /    '+['','Planta baja','Planta alta','Cubierta'][level]+('    ·    Grupo '+str(1+j//14) if len(seq)>14 else ''),seq[j:j+14],level)
 a.pdf.save()
 d=ezdxf.new('R2010',setup=True);d.units=6;m=d.modelspace()
 for l,(name,color) in layers.items():
  for kind in ['EJE','ID','REG']:d.layers.add(kind+'_'+l).rgb=tuple(bytes.fromhex(color[1:]))
 for e in E.values():m.add_line(e['a'],e['b'],dxfattribs={'layer':'EJE_'+e['layer']})
 for r in routes:m.add_text(r['id'],dxfattribs={'layer':'ID_'+r['layer'],'height':.094}).set_placement(r['path'][-1])
 for b in boxes.values():
  name='REG_'+E[b['edges'][0]]['layer']
  m.add_point(b['p'],dxfattribs={'layer':name})
  m.add_text(b['id'],dxfattribs={'layer':name,'height':.06}).set_placement(b['p'])
 d.layers.add('ARQ')
 for w in geo['wall']:
  for z in (w['z1'],w['z2']):
   p,q=[(i,w['c'],z) if w['dir']=='x' else (w['c'],i,z) for i in (w['a'],w['b'])]
   m.add_line(p,q,dxfattribs={'layer':'ARQ'})
 zoom.extents(m);d.saveas(tmp/'P20-XYZ.dxf')
 (tmp/'Indice.txt').write_text('P20 R04 | En metros. No ejecutar. P20-XYZ = ejes espaciales. Plantas en proyección.\n'+'\n'.join(k+'   '+v for k,v in a.sheets))
def book():
 b=xlsxwriter.Workbook(tmp/'Redes.xlsx')
 title=b.add_format(dict(bg_color='#183E38',font_color='white',bold=True,font_size=14,valign='vcenter'))
 head=b.add_format(dict(bg_color='#337363',font_color='white',bold=True,valign='vcenter'))
 formats=[b.add_format(dict(bg_color=color,valign='vcenter',text_wrap=True,font_size=10,num_format='0.00##')) for color in ['#FFFFFF','#EEF4F1']]
 def table(name,note,fields,widths,rows,ht=32):
  s=b.add_worksheet(name);s.hide_gridlines(2);s.freeze_panes(2,1);s.set_landscape();s.fit_to_pages(1,0);s.repeat_rows(0,1)
  s.merge_range(0,0,0,len(widths)-1,'P20    /    R04    •    '+note,title);s.set_row(0,32)
  assert len(fields.split('|'))==len(widths)
  for j,(h,w) in enumerate(zip(fields.split('|'),widths)):s.set_column(j,j,w);s.write(1,j,h,head)
  s.set_row(1,24)
  for i,vals in enumerate(rows,2):
   assert len(vals)==len(widths),(name,len(vals))
   s.set_row(i,ht)
   for j,v in enumerate(vals):
    if isinstance(v,tuple):s.write_formula(i,j,'='+v[0],formats[i%2],v[1])
    else:s.write(i,j,v,formats[i%2])
  s.autofilter(1,0,i,len(widths)-1)
 table('Lectura','Guía de coordinación · sin visar','Tema|Método y limitación',[29,115],[
 ['Alcance','Anexo a R03. No ejecutar. Usar el PDF N00–N07 y el legajo base. Revisar suministros, arquitectura, estructura, equipos, catálogos, volúmenes húmedos y ensayos con profesionales habilitados.'],
 ['Uso','Buscar el punto en Destinos. Seguir Z en Tramos y J en Registros. X a la derecha, Y al fondo y Z local en metros. La geometría es de ensayo.'],
 ['Circuitos','Longitud máxima del ramal, con carga concentrada al final. La contribución aguas arriba usa la demanda R03 por fase sin VE. No es un estudio de cortocircuito, selectividad ni capacidad térmica.'],
 ['Cables','Ø exterior asumido por conductor. Interior útil supuesto del caño. Objetivo geométrico 32%. Cambiar diámetros para contrastar ocupación. Sin coeficientes de agrupamiento ni verificación de tendido.'],
 ['Vías','Metálicas a estudiar según IPV. Distintos servicios proyectados sobre un mismo eje son independientes. Una arista compartida de un circuito se cuenta una vez. Número de J indicativo, nunca empalmar datos en cajas de paso.'],
 ['Conflictos','Cruces ensaya proximidad entre familias a 5 cm. No prueba separaciones. Revisar también interferencias dentro de cada familia y alertas de aberturas, pasos y suelo en Tramos.'],
 ['PE*','En AG la quinta vía es una reserva de espacio hasta definir el esquema de tierra. No asumir que el prestador entrega PE. PAT y enlaces de equipo sin dimensionar.'],
 ['Guías y cómputo','Longitudes geométricas sin remates, curvas, desperdicio ni guías de repuesto. Los tamaños y cantidades son para comparar alternativas. No emitir pedidos. Regenerar desde Python para actualizar geometría o agregados.']],50)
 table('Circuitos','Comparación con hipótesis R03 · 220 V','Circuito|Lámina|Área|Tablero|Fase|W|FP|Ib A|Q A|mm²|R03 m|Nuevo m|Extremo|Único m|ΔV rama %|ΔV previa %|Total %|Δ m',[13,11,31,12,10,12,9,10,10,9,10,12,12,12,14,15,12,10],[
 [c['code'],'C%02d'%(i-2),c['name'],c['board'],c['fase'],c['W'],c['fp'],(f'F{i}/220/G{i}',c['i']),c['In'],c['S'],c['L'],c['run'],c['end'],c['pipe'],(f'200*0.0225*L{i}*H{i}/220/J{i}',c['drop']-c['feed']),c['feed'],(f'O{i}+P{i}',c['drop']),(f'L{i}-K{i}',c['run']-c['L'])] for i,c in enumerate(C,3)])
 table('Destinos','Recorrido ordenado desde origen','Punto|Lámina|Vía|Origen|Ambiente|Uso|X|Y|Z|Eje m|Aristas en orden|Registros|Revisión',[11,10,12,11,25,54,10,10,10,10,52,30,39],[[r['id'],r['sheet'],r['code'],r['origin'],r['zone'],r['note'],*r['path'][-1],r['length'],' '.join(r['edges']),' '.join(r.get('boxes',[])),', '.join(r['flags'])] for r in routes],62)
 table('Tramos','Geometría y ocupación · comprobar con catálogo','ID|Vía|Capa|Destinos|X1|Y1|Z1|X2|Y2|Z2|L m|Tipo|N|mm²|Ø ext mm|Ø int mm|Uso %|Libre %|Cables m|Alertas',[11,11,11,29,9,9,9,9,9,9,10,18,7,8,12,12,10,10,11,43],[
 [e['id'],e['code'],e['layer'],' '.join(e['to']),*e['a'],*e['b'],(f'ABS(H{i}-E{i})+ABS(I{i}-F{i})+ABS(J{i}-G{i})',e['m']),e['wire'],e['qty'],e['sec'] or '',e['od'] or '',e.get('bore',''),(f'IFERROR(100*M{i}*(O{i}/P{i})^2,0)',e.get('fill',0)) if e.get('bore') else '',(f'100-Q{i}',100-e['fill']) if e.get('bore') else '',(f'K{i}*M{i}',e['m']*e['qty']) if e['qty'] else '',', '.join(e['flags'])] for i,e in enumerate(E.values(),3)],46)
 table('Registros','Candidatos de paso o derivación · comprobar acceso','ID|Vía|Función|X|Y|Z|Tramos incidentes|Revisión',[12,13,20,10,10,10,44,54],[[b['id'],b['code'],b['kind'],*b['p'],' '.join(b['edges']),'Confirmar posición y tamaño. No empalmar señales.'] for b in boxes.values()])
 table('Cruces','Pares de aristas próximos · revisar en 3D','Vía A|Vía B|Z A|Z B|Ubicación A desde|Hasta A|Ubicación B desde|Hasta B',[12,12,13,13,27,27,27,27],[[k,l,i,j,fmt(E[i]['a']),fmt(E[i]['b']),fmt(E[j]['a']),fmt(E[j]['b'])] for (k,l),pairs in clashes.items() for i,j in pairs])
 totals=defaultdict(float)
 for e in E.values():
  if e.get('bore'):totals['Canalización',e['layer'],'Interior útil '+str(e['bore'])+' mm']+=e['m']
  if e['qty']:totals['Cable',e['layer'],e['wire']+' '+(str(e['sec'])+' mm²' if e['sec'] else '')]+=e['m']*e['qty']
  if e['wire']=='Guía':totals['Guía',e['layer'],'Reserva vacía']+=e['m']
 table('Cómputo','Metros geométricos · sin reserva de compra','Rubro|Capa|Ensayo|Metros|Alcance',[22,14,32,16,64],[[*k,round(v,3),'Sin chicotes, desperdicio ni ajustes por interferencias.'] for k,v in sorted(totals.items())])
 groups=defaultdict(list)
 for item in boxes.values():groups[item['p']].append(item)
 table('Encuentros','Registros coincidentes · separar y rediseñar con acceso','X|Y|Z|Cantidad|Registros propuestos|Vías distintas|Actuación',[11,11,11,13,49,42,55],[[*p,len(v),' '.join(b['id'] for b in v),', '.join(sorted({b['code'] for b in v})),'Distinguir servicios y revisar espacio, accesibilidad y segregación. No implica una caja común.'] for p,v in groups.items() if len(v)>1],68)
 table('Recarga','Sensibilidad por fase · hipótesis sin limitar, 16 A por puesto','Fase|Vivienda A|VE1 A|VE2 A|Con ambos A|AG m|ΔV AG %|TS A|AS m|ΔV AS %|Uso',[10,15,13,13,16,12,14,14,12,15,55],[
 [f,phase[f],16 if circs['F09']['fase']==f else 0,16 if circs['F16']['fase']==f else 0,(f'SUM(B{i}:D{i})',phase[f]+sum(16 for k in ['F09','F16'] if circs[k]['fase']==f)),run('AG'),(f'200*0.0225*F{i}*E{i}/220/25',200*rho*run('AG')*(phase[f]+sum(16 for k in ['F09','F16'] if circs[k]['fase']==f))/220/25),secphase[f],run('AS'),(f'200*0.0225*I{i}*H{i}/220/10',200*rho*run('AS')*secphase[f]/220/10),'Escenario de estrés. No habilita recarga simultánea. Aplicar límite general y por fase, con pausa segura.'] for i,f in enumerate('RST',3)],60)
 table('Inspección','Registro para completar por profesionales','Etapa|Verificación|Resultado|Responsable|Fecha|Acta o archivo',[21,65,24,24,15,24],[[stage,t,'Pendiente','','',''] for stage,items in [('Proyecto',['Factibilidad, esquema de tierra, acometida y permisos','Cálculo térmico, caída, cortocircuito y coordinación de protecciones','Revisión de planos con estructura y sanitaria','Zonas de baños, pileta, exteriores y requisitos VE']),('Antes de tapar',['Pasos, radios, cajas, continuidad, guías y fotos con escala','Pruebas de estanqueidad, pendientes y registros']),('Recepción',['Aislamiento, continuidad PE y equipotencialidad','Tierra, desconexión, polaridad, diferenciales y DPS','Gestión de recarga, controles y alarmas','Certificación de enlaces, rotulado, planos conforme a obra'])] for t in items])
 b.close()
if __name__=='__main__':
 verify();atlas();book()
 doc=fitz.open(tmp/'Redes.pdf');assert len(doc)==len(a.sheets)
 for p in doc:
  assert 'R04' in p.get_text()
  assert all(w[0]>0 and w[2]<p.rect.width for w in p.get_text('words'))
 wb=openpyxl.load_workbook(tmp/'Redes.xlsx',read_only=True,data_only=True)
 assert wb['Tramos'].max_row==len(E)+2 and wb['Circuitos'].max_row==44
 with zipfile.ZipFile(tmp/'Redes.zip','w',zipfile.ZIP_DEFLATED) as z:
  for path in sorted(tmp.glob('*.dxf')):
   drawing=ezdxf.readfile(path);audit=drawing.audit()
   assert not audit.errors and not audit.fixes and drawing.units==6,path
   z.write(path,path.name)
  z.write(tmp/'Indice.txt','Indice.txt')
 for suffix in ['pdf','xlsx','zip']:
  name='Redes.'+suffix;(downloads/name).write_bytes((tmp/name).read_bytes())
 print('Verificados',len(doc),'planos y modelo XYZ. Libro de',len(wb.sheetnames),'hojas.')
 web()
