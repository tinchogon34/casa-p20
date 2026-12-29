from reportlab.pdfgen.canvas import Canvas
from reportlab.lib.colors import HexColor as H
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
import fitz, json, shutil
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
def r(x,y,w,h,col=ink):
 if col==ink: data["walls"].append([x,y,w,h])
 rect(X+x*k,Y+y*k,w*k,h*k,col)
def l(x,y,u,v,col=ink,w=1,ds=[]):line(X+x*k,Y+y*k,X+u*k,Y+v*k,col,w,ds)
def txt(x,y,s,z=13,col=ink):t(X+x*k,Y+y*k,s,z,'b',col,True)
def dot(x,y,a,col):c.setFillColor(H(col));c.circle(X+x*k,Y+y*k,a*k,fill=1,stroke=0)
def wall(x,y,u,v,d=.12):r(x-d/2,y-d/2,u-x+d,v-y+d)
def win(x,y,u,v):
 data["windows"].append([x,y,u,v])
 l(x,y,u,v,glass,k*.203);l(x,y,u,v,white,k*.08);l(x,y,u,v,glass,1)
def door(x,y,a,b,col=pale,side=1):
 data["doors"].append([x,y,a,b,side])
 l(x,y,x+a,y+b,col,.21*k)
 u,v=-b*side,a*side
 l(x,y,x+u,y+v,wood,2.5)
 pts=[(x+a*math.cos(i*.07854)+u*math.sin(i*.07854),y+b*math.cos(i*.07854)+v*math.sin(i*.07854)) for i in range(21)]
 for p,q in zip(pts,pts[1:]):l(*p,*q,wood,.8)
def slide(x,y,u,v):
 data["slide"]=[x,y,u,v]
 l(x,y,u,v,pale,k*.21);l(x,y,u,v,wood,2,[5,2])
def path(pts,col=rust):
 for p,q in zip(pts,pts[1:]):l(*p,*q,col,2.8,[6,4])
 (a,b),(x,y)=pts[-2:];ang=math.atan2(b-y,a-x)
 for e in [-.55,.55]:l(x,y,x+.17*math.cos(ang+e),y+.17*math.sin(ang+e),col,2.8)
def fmt(x):return f'{x:.2f}'.replace('.',',')
import os
os.chdir(output)
assets=output.parents[2]/"visor/pa3"
model={}
pdf=fitz.open()
pb=98.2694
base=7.14*7.20-2.08*.8
stair=2.62*1.96+2.325
void=3.12*1.52+2.8*.30
# Frente retirado 80 cm. El baño recupera una parte del hueco original.
office=2.5*1.98+1.12*1.13
# La cara exterior del nuevo cierre coincide con el borde del tramo superior.
extension=[2.22,7.94,1.62,1.96]
counter=[2.32,9.37,1.40,.43]
sink=[3.06,9.42,.52,.28]
fixtures=[8.14,8.83]
assert math.isclose(extension[1]+extension[3],9.90)
assert math.isclose(counter[1]+counter[3]+.10,9.90)
assert math.isclose(3.84-2.22,extension[2])
assert fixtures[1]+.18 < counter[1] and sink[0] > 2.32+.65
bathroom=2.50*.82+1.40*1.98
model['bath']=dict(slab=extension,counter=counter,sink=sink,fixtures=fixtures,area=fmt(bathroom))
slab=base-1.66*.80-stair+extension[2]*extension[3]
areas=[slab+3.74*.8+3.20*.30-void,slab-3.12*.68]
assert math.isclose(office,6.2156) and math.isclose(bathroom,4.822)
assert all(math.isclose(a+pb,b) for a,b in zip(areas,[140.7700,140.2788]))
# Puertas hacia el interior. Comprobación del radio contra las huellas cercanas.
def sweep(cx,cy,radius,box):
 x,y,w,d=box
 return math.hypot(max(0,x-cx,cx-x-w),max(0,y-cy,cy-y-d))-radius
assert sweep(4.8,6.09,.82,(1.22,6.58,2.50,.30))>0
assert sweep(4.90,7.04,.8,(5.00,4.89,.69,1.28))>0
assert math.hypot(4.80-2.21,6.09-5.81)>.82+.293
assert sweep(4.90,7.28,.8,(4.96,8.60,.93,.47))>0
def writing(x,y,s,z=15):txt(x,y,s,z,ink)
def front():
 r(5,4.89,.69,1.28,wood);r(5.04,4.93,.61,1.20,white)
 for i in range(10):l(5.64,4.98+i*.12,5.70,4.98+i*.12,wood,1)
 txt(5.34,5.48,'Cuna',13)
 r(7.43,5.27,.53,.94,wood);r(7.47,5.31,.45,.86,white)
 txt(7.69,5.67,'01',14)
 dot(7.40,4.64,.36,'#c89d83');dot(7.40,4.64,.26,'#e3c5ae')
 txt(7.4,4.58,'02',14)
 txt(6.54,5.63,'Bebé',20);txt(6.54,5.32,'3,00 × 3,00',15)
def bed(x,y):
 r(x,y,1.96,.93,white);r(x+.06,y+.08,1.27,.77,'#a2bdaf');r(x+1.52,y+.13,.35,.67,soft)
def closet(y):
 r(6.31,y,1.50,.60,wood);txt(7.06,y+.24,'Placard',15,white)
 l(6.33,y+.05,7.79,y+.05,white,1)
def desk(x,y):
 r(x,y,.93,.47,wood);dot(x+.47,y-.22,.19,stone)

def officeplan():
 r(1.22,4.90,2.50,1.98,sage);r(3.72,4.90,1.12,1.13,sage)
 r(3.72,6.03,.12,.95);r(3.72,6.03,1.12,.12)
 r(1.22,6.58,2.50,.30,wood)
 txt(2.47,6.64,'Biblioteca  ·  2,50 m',14,white)
 r(1.22,5.11,.65,1.4,wood);r(1.32,5.51,.045,.60,ink)
 dot(2.21,5.81,.293,gray)
 door(4.80,6.09,-.82,0,sage)
 txt(3.19,5.99,'Estudio',19);txt(3.19,5.71,'al frente',15);txt(3.19,5.46,'6,22 m²',14,green)
 win(1.94,4.80,4.14,4.80)
def bath():
 r(2.22,7.82,.10,2.08);r(2.32,9.80,1.40,.10);r(3.72,7.94,.12,1.96)
 r(1.22,6.88,2.62,.12);r(3.72,6.84,.12,1.1)
 r(1.22,7.00,2.5,.82,blue);r(2.32,7.82,1.4,1.98,blue)
 r(2.32,7.94,1.4,1.86,'#b6dcd7')
 r(1.22,7,1.1,.82,high)
 win(1.12,7.18,1.12,7.58)
 l(2.32,7.50,2.32,7.82,glass,3);l(2.32,7,2.32,7.50,glass,1.4,[3,2])
 for y,lab in zip(fixtures,['B','I']):
  r(2.32,y-.18,.47,.36,white);dot(2.79,y,.18,white);dot(2.79,y,.1,blue);txt(2.52,y-.05,lab,13)
 r(*counter,wood);r(*sink,white);dot(3.32,9.75,.025,green)
 slide(3.78,7.02,3.78,7.82);l(3.79,7.84,3.79,8.68,wood,3)
 txt(1.77,7.44,'Ducha',15);txt(1.77,7.19,'1,10 × 0,82',13)
 txt(3.00,7.51,'Baño en L',16);txt(3,7.24,fmt(bathroom)+' m²',14)
 win(4.09,11,4.59,11)
 l(4.04,11.14,4.64,11.14,glass,1.5)
 l(4.128,10.904,4.128,10.48,wood,2)
 pts=[(4.128+.424*math.cos(i*math.pi/40),10.904-.424*math.sin(i*math.pi/40)) for i in range(21)]
 for p,q in zip(pts,pts[1:]):l(*p,*q,wood,.9)
assert round(2.5*1.98+1.12*1.13,2)==6.22 and round(2.5*.82+1.4*1.98,2)==4.82
# El balcón ocupa la cubierta del acceso, fuera del área interior.
balcony=dict(x=1.02, y=3.90, width=3.74, depth=.80, wall=.18, fascia=.20, top=3.25)
gross=balcony['width']*balcony['depth']
clear=balcony['width']-balcony['wall']
assert math.isclose(clear,3.56) and math.isclose(gross,2.992)
assert all(pb+pa>140 for pa in areas)
model['balcony']=balcony
def con_altura():
 r(1.02,3.90,7.14,7.20,pale)
 r(3.84,6.15,1,4.75,'#d7e7de')
 r(1.22,7.94,2.62,1.96,soft);r(1.22,9.90,2.325,1,soft)
 r(4.84,9.38,3.12,1.52,high);r(5.16,10.9,2.8,.3,high)
 r(7.96,9.38,.2,2.02);r(4.96,11.2,3.2,.2);r(4.96,10.90,.2,.30)
 win(5.33,11.30,7.8,11.30)
 for a in [(1.02,10.9,4.02,.2),(1.02,3.9,.2,7),(1.02,3.9,7.14,.2),(1.22,7.82,1,.12),(4.84,4.1,.12,5.28),(4.96,7.1,3,.12),(4.84,9.26,3.32,.12),(7.96,4.1,.2,5.28),(3.72,6.03,.12,.95),(3.72,6.03,1.12,.12)]:r(*a)
 bath()
 win(5.56,4,7.36,4);win(2.13,4,3.93,4);win(8.06,7.63,8.06,8.95)
 door(4.9,7.04,0,-.80,pale)
 closet(6.50);front()
 r(1.22,4.10,3.62,1.93,tan);r(1.22,6.03,2.5,.85,tan)
 door(4.80,6.09,-.82,0,tan)
 bed(1.28,5.90)
 r(4.24,4.1,.6,1.10,wood)
 for y in [4.15,4.65]:l(4.28,y,4.28,y+.50,white,2)
 r(1.40,4.10,.93,.47,wood);dot(1.9,4.82,.2,stone)
 l(1.22,4.8,4.24,4.8,rust,2,[6,4])
 txt(3.17,4.44,'Antes, balcón',16,rust)
 txt(3,5.48,'Dormitorio 3',19);txt(3,5.18,'9,11 m² en L',16)
 r(4.96,7.22,3,2.04,sage)
 door(4.90,7.28,0,.80,sage,-1)
 r(4.96,8.96,3.00,.30,wood);txt(6.48,9.05,'Biblioteca',15,white)
 r(6.27,7.22,1.6,.70,wood);r(6.70,7.33,.74,.05,gray);dot(7.07,8.24,.27,gray)
 txt(5.92,8.60,'Estudio',19);txt(5.92,8.31,'3,00 × 2,04',15)
 l(4.84,9.38,4.84,10.9,green,6)
 l(4.84,10.34,7.96,10.34,green,1.6,[6,4])
 txt(6.42,10.59,'Vacío anterior · 2,59 m²',16)
 txt(6.42,9.96,'Doble altura',23);txt(6.42,9.62,'5,58 m² en total',18)

def sin_altura():
 r(1.02,4.70,3.82,6.4,pale);r(4.84,3.9,3.32,6.52,pale)
 r(3.84,6.15,1,4.75,'#d7e7de')
 r(1.22,7.94,2.62,1.96,soft);r(1.22,9.90,2.325,1,soft)
 r(4.84,10.42,.20,.68);r(5.04,10.42,3.12,.68,soft)
 txt(6.5,10.67,'Cubierta baja · sin acceso',17,rust)
 for a in [(1.02,10.90,4.02,.2),(1.02,4.70,.20,6.2),(1.02,4.70,3.82,.20),(1.22,7.82,1,.12),(4.76,3.90,.20,1),(4.76,3.90,3.40,.20),(4.84,4.9,.12,5.44),(4.96,7.10,3,.12),(4.84,10.22,3.32,.2),(7.96,4.10,.2,6.32)]:r(*a)
 officeplan();bath()
 win(5.56,4,7.36,4)
 win(5.56,10.32,7.36,10.32)
 door(4.90,7.04,0,-.80,pale);door(4.90,7.28,0,.80,pale,-1)
 closet(6.50);closet(7.22);front()
 r(7,8.16,.93,1.96,white);r(7.08,8.24,.77,1.28,'#a2bdaf');r(7.12,9.69,.69,.35,soft)
 desk(5.08,9.58)
 txt(6.42,8.68,'Flexible',18);txt(6.42,8.40,'3,00 × 3,00',15)

for key,pa,name in zip(('a','b'),areas,('Con altura','Sin altura')):
 A=key=='a'
 data=dict(walls=[],windows=[],doors=[],total=fmt(pa+pb),excess=fmt(pa+pb-140),area=fmt(pa),full=fmt(pa+pb+(0 if A else gross)))
 model[key]=data
 c=Canvas(name+'.pdf',pagesize=(1020,1340),invariant=1);c.setTitle('P20 | '+name)
 rect(0,0,1020,1340,paper)
 t(52,1283,'CASA P20    /    PLANTA ALTA    •    '+('A   CON DOBLE ALTURA · SIN BALCÓN' if A else 'B   SIN DOBLE ALTURA · CON BALCÓN'),20,'b',green)
 t(52,1219,'Dos dormitorios al frente' if A else 'Estudio al frente con balcón',43,'s')
 t(52,1174,'JARDÍN   ↑      /      '+('Estudio lateral · Vacío sobre el living' if A else 'Visera grafito')+'      /      Cotas en metros',18,'b',gray)
 origin(13,-85,107)
 if A:con_altura()
 else:sin_altura()
 for i in range(4,12):l(1.22,6.985+i*.265,2.22,6.985+i*.265,white,3)
 for i in range(6):l(2.22+i*.265,9.90,2.22+i*.265,10.90,white,3)
 path([(1.72,8.25),(1.72,10.4),(4.34,10.40),(4.34,7.09)],green)
 for y in [8.6,7.45]:
  r(3.88,y-.08,.92,.27,'#d7e7de');txt(4.34,y,'1,00 m',14)
 if not A:
  x,y,w,d,th=(balcony[k] for k in ('x','y','width','depth','wall'))
  r(x,y,th,d,dark)
  r(x+th,y,clear,d,'#e6d2b9')
  for i in range(1,8):l(x+th,y+i*.1,x+w,y+i*.1,'#d9bc98',1)
  l(x+th,y+.02,x+w,y+.02,glass,5)
  l(3,y-.06,3,y+d,rust,2,[5,3])
  txt(2.07,4.35,'Balcón',16)
  txt(3.89,4.35,'3,56 × 0,80',15)
  txt(2.91,4.10,'Corrediza de 2,20 m',14)
  l(3.08,4.80,4.14,4.80,green,3)
  txt(2.90,3.66,'Visera grafito · 3,74 × 0,80 m · canto 20 cm',14)
 t(52,291,'CALLE   ↓           01   Cambiador       02   Butaca       B   Bidet       I   Inodoro',18,'b',green)
 t(52,269,"Pasillo PA · Oscilobatiente 0,50 × 2,00 m · Antepecho 0,40 m · Protección exterior a verificar",14,"a",green)
 line(52,260,953,260,stone,1)
 t(52,152,"Dormitorios · Ventanas centradas de 1,80 × 1,20 m. Doble roller al cielorraso.",15,"a",green)
 last=('BALCÓN BRUTO',fmt(gross)+' m²') if not A else ('EXCESO S/ 140',fmt(pa+pb-140)+' m²')
 for x,cap,val in [(54,'PB ORIGINAL','98,27 m²'),(282,'PLANTA ALTA',fmt(pa)+' m²'),(514,'SIN BALCÓN',fmt(pa+pb)+' m²'),(754,*last)]:
  t(x,226,cap,15,'b',gray);t(x,181,val,29,'b',rust if x>700 else ink)
 if not A:
  t(52,128,'Lindero a 1,20 m del piso transitable. Regla general de 3 m (art. 2.7).',19,'b',rust)
  t(52,91,'Se supera el objetivo de 140 m² aun sin el balcón. Consultar retiros con el barrio.',17)
  t(52,56,'Si el IPV computa todo el balcón, la casa suma '+data['full']+' m². Verificar losa y baranda.',17)
 else:
  t(52,122,'Baño ampliado sobre la lavandería. Se supera el objetivo de 140 m².',20,'b',green)
  t(52,77,'Anteproyecto. Verificar losa, altura de escalera, desagües, ventilación y cómputo IPV.',17)
 c.showPage();c.save()
 d=fitz.open(name+'.pdf');d[0].get_pixmap(matrix=fitz.Matrix(.9,.9)).save(name+'.png')

 pdf.insert_pdf(d)
 shutil.copyfile(name+".png",assets/(key+".png"))
c=Canvas('Frente.pdf',pagesize=(1020,1340),invariant=1)
rect(0,0,1020,1340,paper)
for key,title,y in [('frente-a','A   /   Con doble altura · Sin balcón',720),('frente-techo','B   /   Sin doble altura · Con balcón',90)]:
 t(45,y+530,title,30,'s')
 c.drawImage(str(assets/(key+'.png')),45,y,930,498)
c.save()
c=Canvas(str(assets/'visera.pdf'),pagesize=(1020,1340),invariant=1)
rect(0,0,1020,1340,paper)
t(45,1280,'CASA P20      /      OPCIÓN B      •      ESTUDIO AL FRENTE',19,'b',green)
t(45,1210,'Visera grafito sobre el balcón',39,'s')
c.drawImage(str(assets/'frente-techo.png'),45,670,930,498)
notes=[
 'Visera de 3,74 × 0,80 m. Canto propuesto de 20 cm y cara superior a 6,45 m del piso de PB.',
 'El frente queda en la línea del dormitorio. El estudio conserva el retranqueo de 80 cm.',
 'Pared de 18 cm y ancho entre muros de 3,56 m. Baranda y acabados reducen el fondo útil.',
 'Corrediza de dos hojas en un vano de 2,20 m. Verificar paso libre, umbral y cierre infantil.',
 '',
 'Revisión previa a obra',
 'El borde transitable está a 1,20 m del lindero. La regla general del art. 2.7 exige 3 m.',
 'El muro lateral no acredita una excepción. Solicitar criterio escrito de Las Palmas.',
 'El art. 2.2.1 toma aleros al 100 % para FOS. Verificar la proyección ya ocupada en PB.',
 'El criterio del IPV es independiente. Consultar cómo computa el balcón cubierto y el vacío.',
 'Dimensionar estructura y anclajes, baranda de seguridad, pendiente y desagüe oculto.',
 '',
 'La página siguiente compara los dos frentes.']
for i,note in enumerate(notes):
 t(45,600-40*i,note,18,'b' if i==5 else 'a',rust if i==5 else ink)
c.showPage();c.save()
with fitz.open(assets/'visera.pdf') as cover: pdf.insert_pdf(cover)
with fitz.open("Frente.pdf") as front_pdf:
 pdf.insert_pdf(front_pdf)
pdf.save("Comparacion.pdf",no_new_id=True)
shutil.copyfile("Comparacion.pdf",assets/"plantas.pdf")
(assets/"datos.js").write_text("const plantas = "+json.dumps(model,indent=2)+";\n")
