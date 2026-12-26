from reportlab.pdfgen.canvas import Canvas
from reportlab.lib.colors import HexColor as H
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
import fitz
for n,f in zip('abs',['DejaVuSans','DejaVuSans-Bold','DejaVuSerif']):pdfmetrics.registerFont(TTFont(n,'/usr/share/fonts/truetype/dejavu/'+f+'.ttf'))
from pathlib import Path
output=Path(__file__).resolve().parent
c=Canvas(str(output/'P20-PA-compacto.pdf'),pagesize=(1020,1280));c.setTitle('P20 · Estudio al frente')
ink='#223b38';paper='#fcfaf4';tan='#eee4d5';wood='#bb8b60';soft='#ddd2bf';dark='#8e4b2e';new='#efb794';high='#abdad2';green='#145c55';glass='#5898a2';stone='#a8a69c';white='#ffffff'
def rect(x,y,w,h,color):c.setFillColor(H(color));c.rect(x,y,w,h,stroke=0,fill=1)
def line(x,y,X,Y,col=ink,w=1,dash=[]):
 c.setStrokeColor(H(col));c.setLineWidth(w);c.setDash(dash);c.line(x,y,X,Y);c.setDash()
def t(x,y,s,z=16,font='a',col=ink,center=False):
 c.setFont(font,z);c.setFillColor(H(col));(c.drawCentredString if center else c.drawString)(x,y,s)
import math
sage='#dce6d7';blue='#dcebee';peach='#f5ded0';rust='#ac482a';pale='#f3eddf';gray='#556866'
def header(i,title,sub):
 rect(0,0,1020,1280,paper)
 t(55,1141,'P20    /    LAS PALMAS     +     MAIPÚ                                        VARIANTE D     /     ESTUDIO DE DISTRIBUCIÓN',15,'b',green)
 t(1115,1141,'0%d   /   03'%i,15,'b',green)
 t(52,1080,title,41,'s');t(55,1042,sub,18)
 line(55,1017,1195,1017,stone)
 line(55,63,1195,63,stone)
 t(55,31,'Boceto preliminar  /  Medidas en metros  /  Sin aprobación ni cálculo estructural  /  La opción C y los planos originales siguen intactos.',14)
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
rect(0,0,1020,1280,paper)
t(55,1227,'P20    /    PLANTA ALTA                                      ALTERNATIVA   ·   01',22,'b',green)
t(53,1163,'Baño compacto y dormitorios de 3 × 3 m',38,'s')
t(55,1119,'HACIA EL JARDÍN   ↑',18,'b',green)
origin(-32,-135,106)
# Perímetro real de la planta, con retorno exterior de 20 cm junto al balcón.
r(1.02,3.80,4.64,7.30,pale)
r(5.66,3.60,3.40,7.54,pale)
r(2.84,3.80,2.82,.72,paper)
r(1.22,3.80+0.20,1.50,2.80,blue);r(2.84,4.52,2.90,2.28,sage)
r(1.22,7.82,2.325,3.08,'#e6e6df');r(4.445,7.82,1.295,2.08,peach);r(4.545,9.90,1.195,1,peach)
for x,u,y in [(1.12,2.74,3.90),(5.76,8.96,3.70),(2.74,5.76,4.42),(1.12,5.76,11),(5.76,8.96,11.04)]:wall(x,y,u,y,.2)
for x,y,v in [(1.12,3.90,11),(8.96,3.70,11.04),(2.74,3.90,4.42),(5.76,3.70,4.42),(5.76,11,11.04)]:wall(x,y,x,v,.2)
wall(2.78,4.42,2.78,6.86);wall(5.80,4.42,5.80,6.86);wall(5.8,7.88,5.8,11)
wall(1.12,6.86,8.96,6.86);wall(5.8,7.88,8.96,7.88)
slide(4.54,6.86,5.38,6.86)
for y in [11.04,3.70]:win(6.46,y,8.26,y)
for y,sg,num in [(3.80,1,2),(10.94,-1,3)]:
 def q(x,a,w,h,col):r(x,min(y+sg*a,y+sg*(a+h)),w,h,col)
 assert math.isclose(8.86-5.86,3) and math.isclose(y+sg*3,6.80 if num==2 else 7.94)
 door(6.02,y+sg*3.06,.84,0,pale,-sg)
 # Cabecera en el lateral. El placard de hojas corredizas queda frente a la cama.
 q(6.90,.30,1.96,.93,soft);q(6.94,.34,1.88,.85,white)
 q(8.36,.42,.36,.69,soft);q(6.94,.34,1.23,.85,'#b0c1af')
 q(7.20,2.40,1.50,.60,wood);txt(7.95,y+sg*2.70-.05,'Placard',14,white)
 q(5.86,1.03,.50,1.02,wood);dot(6.58,y+sg*1.63,.17,stone)
 txt(7.81,y+sg*1.80-.04,'Dorm. '+str(num),21)
 txt(7.81,y+sg*1.80-.29,'3,00 × 3,00',16)
 # El barrido de la hoja termina a 17 cm del escritorio y antes del placard.
 assert 3.06-.84>2.05 and 6.02+.84<7.20
def bath(detail=False):
 # Coordenadas en metros entre caras terminadas, frente hacia abajo.
 r(1.22,4,1.50,2.80,blue)
 r(1.22,4,1.50,.80,high)
 l(1.22,4.80,1.99,4.80,glass,3)
 l(1.95,4.77,2.72,4.77,glass,2)
 win(1.12,5,1.12,5.40)
 for y,depth,name in [(5.15,.59,'Bidet'),(5.85,.66,'Inodoro')]:
  r(1.22,y-.18,depth-.18,.36,white)
  dot(1.22+depth-.18,y,.18,white)
  dot(1.22+depth-.18,y,.113,blue)
  if detail:txt(2.22,y-.03,name,18)
 r(1.22,6.225,.40,.55,wood);r(1.26,6.28,.31,.44,white)
 door(2.66,6.86,-.8,0,blue,1)
 txt(1.97,4.36,'Ducha 1,50 × 0,80' if detail else 'Ducha',18 if detail else 14)
 if not detail:
  txt(2.14,5.53,'Baño',15);txt(2.14,5.32,'1,50 × 2,80',12)
bath()
r(2.84,4.52,.30,2.28,wood)
for i in range(1,5):l(2.84,4.52+i*.456,3.14,4.52+i*.456,pale,1)
r(5.14,4.56,.6,1.55,wood);r(5.54,4.91,.06,.78,ink);dot(4.87,5.32,.21,gray)
txt(4.09,6.03,'Estudio',22,green);txt(4.09,5.77,'2,90 × 2,28',16)
r(3.10,3.27,2,1.05,'#e3c9a5')
for i in range(7):l(3.1,3.27+i*.15,5.10,3.27+i*.15,wood,1)
for x in [3.10,5.10]:l(x,3.27,x,4.32,green,4)
l(3.1,3.27,5.1,3.27,green,4);win(3.35,4.42,4.85,4.42)
txt(4.1,3.86,'Balcón',20);txt(4.1,3.61,'2,00 × 1,05',16)
for x in [3.6,4.75]:l(x,2.99,x,3.14,rust,2)
l(3.6,3.04,4.75,3.04,rust,3);txt(4.16,2.80,'Eje de acceso PB',16,rust)
r(1.22,7.82,1,3.08,soft);r(2.22,9.90,1.325,1,soft)
for i in range(4,12):l(1.22,6.985+i*.265,2.22,6.985+i*.265,white,2)
for i in range(6):l(2.22+i*.265,9.9,2.22+i*.265,10.90,white,2)
path([(1.72,8.05),(1.72,10.4),(3.995,10.4),(3.995,9.65),(3.995,7.32),(5.55,7.32)],green)
for a in [(1.22,7.82,3.545,7.82),(3.545,7.82,3.545,9.90),(4.545,9.9,4.545,10.9),(4.445,9.9,4.545,9.9),(4.445,7.82,4.445,9.9),(4.445,7.82,5.74,7.82)]:l(*a,gray,4)
txt(2.87,8.98,'Hueco',15);txt(2.87,8.77,'escalera',15)
txt(3.995,9.33,'0,90 m',15,green);txt(5.14,9.51,'Doble',17,rust);txt(5.14,9.31,'altura',17,rust);txt(5.14,9.02,'Living',14,rust)
txt(6.85,7.26,'Pasillo · 0,90 m',18)
t(55,116,'FRENTE   /   CALLE',18,'b',green);t(56,71,'Cada dormitorio incluye un placard de 1,50 × 0,60 m dentro de sus 9 m².',17)
l(3.545,9.21,4.445,9.21,green,1.8)
rect(X+3.60*k,Y+9.28*k,.79*k,.22*k,pale)
txt(3.995,9.33,'0,90 m',15,green)
for x in (3.545,4.445):l(x,9.16,x,9.26,green,2)
txt(5.14,8.72,'1,295 m máx.',13,rust)
t(56,40,'Cama de 0,93 × 1,96 m y escritorio de 1,02 × 0,50 m. Cotas interiores en metros.',17)
c.showPage()
rect(0,0,1020,1280,paper)
t(55,1227,'P20    /    PLANTA ALTA                                      ALTERNATIVA   ·   02',22,'b',green)
t(55,1156,'Control de la propuesta',47,'s')
pb=8.08*7.20+4.34*7.21+6.54*.30+2.80*3.60-2*1.62
pa=4.64*7.30+3.40*7.54-2.82*.72-2.325*3.08-(1.295*2.08+1.195*1)
assert abs(pb+pa-144.6974)<1e-6
for j,(title,lines) in enumerate([
('01    Paso terminado y doble altura',[
'Pasillo y pasarela de 90 cm libres. Escalera de 1 m y descanso de 1 × 1 m.',
'Reservar las fijaciones y el pasamanos fuera del paso. Mantener el giro de la escalera.',
'Vacío del living de 1,295 × 2,08 m más 1,195 × 1 m. Se conserva el estudio.',
'Verificar en corte la altura libre de paso bajo la losa al inicio del tramo de escalera.']),
('02    Superficies por perímetro exterior en metros',[
'PB = 8,08 × 7,20 + 4,34 × 7,21 + 6,54 × 0,30 + 2,80 × 3,60 − 2 × 1,62 = 98,27 m².',
'PA = 4,64 × 7,30 + 3,40 × 7,54 − 2,82 × 0,72 − 2,325 × 3,08 − 3,8886 = 46,43 m².',
'Se descuenta todo el hueco de escalera y el vacío del living. Se excluyen porche,',
'galería, cochera y balcón. Es una hipótesis favorable pendiente de criterio del IPV.']),
('03    144,70 m² estimados frente al máximo de 140 m²',[
'Exceso de 4,70 m². Si se suma solo el balcón de 2,10 m², el total pasa a 146,80 m².',
'La pregunta 24 excluye aleros y galerías. La grilla técnica los cuenta al 100 %.',
'Consultar al IPV qué criterio corresponde al tope y cómo computar los demás rubros.',
'Fuente del expediente P20 · IPV, Construyo Mi Casa, Preguntas frecuentes, punto 24.']),
('04    Balcón sobre la entrada y retiros',[
'Frente a 3,27 m y lateral más próximo a 3,10 m. Margen de 27 y 10 cm sobre 3 m.',
'El baño queda a 3,80 m y el dormitorio 2 a 3,60 m. Confirmar retiros con mensura.',
'La ventana lateral del baño a 1,02 m requiere vidrio traslúcido y apertura de hasta 25 %.',
'Las Palmas · Reglamento provisorio, apartados 2.7 y 2.7.1. Lote entre medianeras.']),
('05    Apoyos por resolver antes de construir',[
'El borde del balcón queda 2,25 m por delante de la puerta PB. Este desfase no define',
'el vuelo estructural. Verificar apoyo sobre jambas del acceso, vigas y continuidad sísmica.',
'El baño avanza 0,10 m respecto de PB. Coordinar dinteles, losa y barandas,',
'incluidos sus anclajes, con el calculista. Revisar pendientes y desagüe del balcón.'])
]):
 y=1076-j*207
 t(55,y,title,25,'b',green if j!=2 else rust)
 for i,st in enumerate(lines):t(55,y-40-i*29,st,19)
t(55,41,'Anteproyecto sujeto a revisión profesional   /   Cotas en metros   /   Sin escala de impresión',17,'b',gray)
c.showPage()
rect(0,0,1020,1280,paper)
t(55,1227,'P20    /    BAÑO DE PLANTA ALTA                                    ESTUDIO   ·   03',21,'b',green)
t(53,1155,'Un solo ambiente de 4,20 m²',46,'s')
t(55,1100,'La fachada retrocede 46 cm en el ancho exterior del baño. Se conserva el pasillo.',20)
origin(100-1.22*240,330-4*240,240)
r(1.02,3.8,1.82,3.12,ink)
r(2.72,3.8,.12,.72,ink)
bath(True)
txt(1.97,7.05,'Pasillo de 0,90 m',20)
l(1.02,3.34,2.84,3.34,rust,2,[6,4])
txt(1.93,3.48,'Fachada anterior',17,rust)
for y,title,rows in [
(1004,'Ingreso y lavamanos',['Puerta de 80 cm hacia adentro.','Vanitory de 55 × 40 cm.','Verificar herrajes y paso útil.']),
(797,'Sanitarios compactos',['70 cm entre ejes. Proyecciones','de 66 cm y 59 cm. Quedan 84 cm','frente al inodoro. Confirmar modelos.']),
(586,'Ventana lateral',['Paño traslúcido de 40 cm de ancho.','Se corre 25 cm hacia el pasillo.','Limitar apertura y prever extracción.']),
(378,'Ducha de pared a pared',['Mampara corrediza. Confirmar','paso neto con perfiles instalados.'])]:
 t(535,y,title,23,'b',green)
 for j,row in enumerate(rows):t(535,y-44-j*31,row,20)
t(55,94,'Reducción cubierta estimada de 1,82 × 0,46 = 0,84 m². Verificar estructura y desagües.',19,'b',green)
t(55,48,'Anteproyecto sin escala de impresión. Medidas interiores en metros sujetas a revisión profesional.',17)
c.save()
f=fitz.open(str(output/'P20-PA-compacto.pdf'));f[0].get_pixmap(matrix=fitz.Matrix(.82,.82)).save(str(output/'P20-PA-compacto.png'))
