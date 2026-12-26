from reportlab.pdfgen.canvas import Canvas
from reportlab.lib.colors import HexColor as H
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
import fitz
for n,f in zip('abs',['DejaVuSans','DejaVuSans-Bold','DejaVuSerif']):pdfmetrics.registerFont(TTFont(n,'/usr/share/fonts/truetype/dejavu/'+f+'.ttf'))
from pathlib import Path
output=Path(__file__).resolve().parent
ink='#223b38';paper='#fcfaf4';tan='#eee4d5';wood='#bb8b60';soft='#ddd2bf';dark='#8e4b2e';new='#efb794';high='#abdad2';green='#145c55';glass='#5898a2';stone='#a8a69c';white='#ffffff'
def rect(x,y,w,h,color):c.setFillColor(H(color));c.rect(x,y,w,h,stroke=0,fill=1)
def line(x,y,X,Y,col=ink,w=1,dash=[]):
 c.setStrokeColor(H(col));c.setLineWidth(w);c.setDash(dash);c.line(x,y,X,Y);c.setDash()
def t(x,y,s,z=16,font='a',col=ink,center=False):
 c.setFont(font,z);c.setFillColor(H(col));(c.drawCentredString if center else c.drawString)(x,y,s)
import math
sage='#dce6d7';blue='#dcebee';peach='#f5ded0';rust='#ac482a';pale='#f3eddf';gray='#556866'
def origin(x,y,k0):
 global X,Y,k
 X,Y,k=x,y,k0
def r(x,y,w,h,col=ink):rect(X+x*k,Y+y*k,w*k,h*k,col)
def l(x,y,u,v,col=ink,w=1,ds=[]):line(X+x*k,Y+y*k,X+u*k,Y+v*k,col,w,ds)
def txt(x,y,s,z=13,col=ink):t(X+x*k,Y+y*k,s,z,'b',col,True)
def dot(x,y,a,col):c.setFillColor(H(col));c.circle(X+x*k,Y+y*k,a*k,fill=1,stroke=0)
def wall(x,y,u,v,d=.12):r(x-d/2,y-d/2,u-x+d,v-y+d)
def win(x,y,u,v):
 l(x,y,u,v,glass,k*.203);l(x,y,u,v,white,k*.08);l(x,y,u,v,glass,1)
def door(x,y,a,b,col=pale,side=1):
 l(x,y,x+a,y+b,col,.21*k)
 u,v=-b*side,a*side
 l(x,y,x+u,y+v,wood,2.5)
 pts=[(x+a*math.cos(i*.07854)+u*math.sin(i*.07854),y+b*math.cos(i*.07854)+v*math.sin(i*.07854)) for i in range(21)]
 for p,q in zip(pts,pts[1:]):l(*p,*q,wood,.8)
def slide(x,y,u,v):
 l(x,y,u,v,pale,k*.21);l(x,y,u,v,wood,2,[5,2])
def path(pts,col=rust):
 for p,q in zip(pts,pts[1:]):l(*p,*q,col,2.8,[6,4])
 (a,b),(x,y)=pts[-2:];ang=math.atan2(b-y,a-x)
 for e in [-.55,.55]:l(x,y,x+.17*math.cos(ang+e),y+.17*math.sin(ang+e),col,2.8)
def fmt(x):return f'{x:.2f}'.replace('.',',')
# Perímetro por franjas, sin solapes. Referencia XY de la PB.
pb=98.2694
envolvente=1.82*(11.1-3.77)+2.12*(11.1-4.25)+3.40*(11.1-3.10)
hueco=2.325*2.96-1.325*1.96
assert abs(hueco-(2.96+1.325))<1e-6
vacio=3.23*1.36+2.80*.30
areas=[envolvente-hueco+3.20*.30-vacio,envolvente-hueco-3.23*1.48]
assert abs(areas[0]-46.5048)<1e-6 and abs(areas[1]-45.9972)<1e-6
for idx,pa in enumerate(areas):
 A=idx==0
 tag=('Con altura','Sin altura')[idx]
 c=Canvas(str(output/(tag+'.pdf')),pagesize=(1020,1340))
 c.setTitle('P20 · Planta alta · '+tag)
 rect(0,0,1020,1340,paper)
 t(52,1282,'P20   /   PLANTA ALTA   •   '+tag.upper()+'              ESTUDIO PRELIMINAR',21,'b',green)
 t(50,1215,'Doble altura hacia el jardín' if A else 'Living con techo a un nivel',47,'s')
 t(54,1173,'JARDÍN   ↑                    Cotas interiores en metros     /     Misma base de planta baja',18,'b',gray)
 origin(56,43,96)
 r(1.02,3.77,1.82,7.33,pale);r(2.84,4.25,2.12,6.85,pale);r(4.96,3.10,3.40,8,pale)
 r(1.22,3.97,1.62,2.23,sage);r(2.84,4.45,1.18,1.75,sage);r(4.02,4.45,1.02,.92,sage)
 r(1.22,6.32,2.80,1.5,blue)
 r(1.22,7.82,2.325,3.08,soft)
 r(3.545,7.82,1.385,3.08,'#d7e7de');r(4.14,5.49,.90,2.33,'#d7e7de')
 r(4.93,7.82,.11,1.72,'#d7e7de')
 r(5.16,11.10,3.20,.30,peach if A else soft)
 r(4.93,9.54,3.23,1.36,peach if A else soft)
 if A:
  r(5.36,10.9,2.8,.30,peach)
  r(8.16,9.54,.20,1.86,ink);r(5.16,11.20,3.20,.20,ink)
  r(5.16,10.90,.20,.5,ink);r(1.02,10.90,4.34,.2,ink)
  win(5.53,11.30,8,11.30)
  txt(6.67,10.84,'Vidrio alto fijo',14,rust)
  l(4.93,9.54,4.93,10.90,green,4)
 else:
  r(1.02,10.90,4.11,.20,ink);r(4.93,9.62,.20,1.48,ink)
  r(5.13,9.62,3.23,1.48,soft)
  for i in range(8):l(5.24,9.75+i*.20,8.30,9.75+i*.20,white,1)
 txt(6.55,10.34,'Vacío sobre living' if A else 'Cubierta de PB',21,rust if A else gray)
 txt(6.55,10.02,'5,23 m²' if A else 'Sin acceso ni piso de PA',16,gray)
 for x,y,w,h in [(1.02,3.77,.2,7.33),(1.02,3.77,1.82,.2),(2.64,3.77,.20,.68),(2.64,4.25,2.52,.20),(4.96,3.10,.20,1.35),(4.96,3.10,3.4,.20),(8.16,3.10,.20,6.52),(5.04,4.45,.12,5.09),(5.04,6.30,3.12,.12),(4.93,9.42,3.43,.12 if A else .20),(1.22,6.20,2.92,.12),(4.02,5.37,.12,2.45),(4.02,5.37,1.02,.12),(1.22,7.82,2.325,.12)]:
  r(x,y,w,h,ink)
 # Baño girado: pared trasera de 12 cm dentro de la franja de escalera.
 r(1.22,6.32,.8,1.5,high);l(2.02,6.32,2.02,7.82,glass,2)
 win(1.12,6.93,1.12,7.33)
 for x in (2.37,3.07):
  r(x-.18,7.34,.36,.48,white);dot(x,7.34,.18,white);dot(x,7.34,.10,blue)
 r(3.44,7.42,.55,.40,wood);r(3.50,7.46,.43,.29,white)
 door(4.08,6.36,0,.80,blue,1)
 txt(1.61,6.56,'Ducha',14);txt(2.65,6.80,'Baño',18);txt(2.65,6.54,'2,80 × 1,50',15)
 # Estudio
 r(1.22,5.90,2.80,.30,wood)
 for x in range(1,7):l(1.22+x*.4,5.90,1.22+x*.4,6.20,paper,1)
 txt(2.62,5.99,'Biblioteca',14,white)
 r(1.22,4.16,.60,1.55,wood);dot(2.07,4.88,.20,gray);r(1.32,4.62,.07,.64,ink)
 door(4.99,5.43,-.80,0,sage,1)
 txt(3.22,5.33,'Estudio en L',18);txt(3.22,5.08,'6,62 m²',16)
 win(3.24,4.35,4.74,4.35)
 r(3.10,3.20,1.85,1.05,'#e7cbb1')
 for i in range(7):l(3.10,3.20+i*.15,4.95,3.20+i*.15,wood,1)
 for x in (3.10,4.95):l(x,3.2,x,4.25,green,3)
 l(3.1,3.2,4.95,3.2,green,3)
 txt(4.02,3.81,'Balcón',18);txt(4.02,3.53,'1,85 × 1,05',15)
 # Dos dormitorios
 win(5.76,3.20,7.56,3.20)
 if A:win(8.26,7.33,8.26,9.13)
 else:win(5.76,9.52,7.56,9.52)
 for y,sg,num in [(3.30,1,2),(9.42,-1,3)]:
  def q(x,a,w,h,col):r(x,min(y+sg*a,y+sg*(a+h)),w,h,col)
  door(5.10,y+sg*2.96,0,-sg*.80,pale,sg)
  q(6.51,2.4,1.50,.60,wood);txt(7.26,y+sg*2.70-.05,'Placard',14,white)
  if A and num==3:
   q(5.28,.08,1.96,.93,white);q(5.35,.19,.35,.70,soft);q(5.77,.12,1.42,.85,'#b0c1af')
   q(5.16,1.08,.93,.47,wood);dot(5.62,y+sg*1.78,.17,stone)
  else:
   q(6.10,.22,1.96,.93,white);q(7.62,.33,.36,.70,soft);q(6.14,.26,1.30,.85,'#b0c1af')
   q(5.16,.84,.50,1.02,wood);dot(5.87,y+sg*1.54,.17,stone)
  txt(7.01,y+sg*1.74-.05,'Dorm. '+str(num),20);txt(7.01,y+sg*1.74-.30,'3,00 × 3,00',16)
 # Escalera y circulación
 for i in range(4,12):l(1.22,6.985+i*.265,2.22,6.985+i*.265,white,3)
 for i in range(6):l(2.22+i*.265,9.9,2.22+i*.265,10.90,white,3)
 # Cuarto sobre el lavadero. Los tres cerramientos nuevos son de Durlock.
 r(2.22,7.94,1.70,1.96,tan)
 for x,y,w,h in [(2.22,7.94,.10,1.96),(2.32,9.80,1.60,.10),(3.82,7.94,.10,.30),(3.82,9.04,.10,.76)]:
  r(x,y,w,h,green)
 r(2.32,7.94,.40,1.86,wood);r(2.72,9.45,1.10,.35,wood)
 door(3.87,8.24,0,.80,tan)
 txt(3.27,9.55,'Estantes',12,white)
 txt(3.26,9.23,'Guardado',15);txt(3.26,9.04,'1,50 × 1,86',13)
 txt(3.26,8.83,'Durlock',13,rust)
 path([(1.72,8.18),(1.72,10.4),(4.42,10.4),(4.42,8.37),(4.59,8.04),(4.59,5.77)],green)
 for x,y,s in [(4.59,7.50,'0,90 m'),(4.48,8.70,'1,12 m'),(4.42,9.66,'1,01 m')]:
  r(x-.39,y-.07,.78,.27,'#d7e7de');txt(x,y,s,15,ink)
 t(54,316,'CALLE    ↓                                   DORMITORIOS DE 9 m² CON PLACARD INCLUIDO',16,'b',green)
 line(54,284,956,284,'#c6c7bd',1)
 for x,cap,val in [(55,'PB SIN CAMBIOS','98,27 m²'),(283,'PA ESTIMADA',fmt(pa)+' m²'),(515,'TOTAL ESTIMADO',fmt(pa+pb)+' m²'),(758,'SOBRE 140 m²','+'+fmt(pb+pa-140)+' m²')]:
  t(x,249,cap,15,'b',gray);t(x,201,val,29,'b',rust if x>700 else ink)
 t(54,151,'Ventana lateral del dormitorio 3 y vidrio alto hacia la galería.' if A else 'Ventana posterior del dormitorio 3. Cubierta baja sobre el living.',19,'b',green)
 t(54,109,'Guardado de 2,79 m² útiles · Durlock de piso a techo, 10 cm · Puerta de 80 cm hacia adentro.',18)
 t(54,69,'Piso adicional de 2,597 m². Verificar losa, anclajes, paso e IPV. Sin escala de impresión.',18)
 c.showPage();c.save()
 doc=fitz.open(str(output/(tag+'.pdf')))
 doc[0].get_pixmap(matrix=fitz.Matrix(.80,.80)).save(str(output/(tag+'.png')))
book=fitz.open()
for tag in ('Con altura','Sin altura'):
 book.insert_pdf(fitz.open(str(output/(tag+'.pdf'))))
book.save(str(output/'Comparacion.pdf'),deflate=True,garbage=4)
