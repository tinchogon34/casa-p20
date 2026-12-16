from reportlab.pdfgen.canvas import Canvas
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
for f,w in [('D',''),('B','-Bold')]:pdfmetrics.registerFont(TTFont(f,'/usr/share/fonts/truetype/dejavu/DejaVuSans'+w+'.ttf'))
c=Canvas('Cocina-C6b.pdf',pagesize=(1000,1010))
ink='#203F3D'; wood='#DDB999';bg='#FAF8F3'; steel='#CFD6D3';white='#FFFFFF';green='#287568'
def rect(x,y,w,h,col,st=ink):
 c.setFillColor(col);c.setStrokeColor(st);c.rect(x,1010-y-h,w,h,fill=1,stroke=1)
def t(x,y,v,n=15,b=0,col=ink,mid=True):
 c.setFillColor(col);c.setFont('B' if b else 'D',n);(c.drawCentredString if mid else c.drawString)(x,1010-y,v)
def ln(x,y,u,v):
 c.setStrokeColor(ink);c.line(x,1010-y,u,1010-v)
rect(0,0,1000,1010,bg,bg)
t(50,40,'CASA P20    /    C6b                                    ESTUDIO DE MOBILIARIO    ·    MEDIDAS EN CM',16,1,green,False)
t(50,82,'Cocina desde la isla   /   400 cm libres',31,1,ink,False)
t(50,111,'Cochera a la izquierda y hall a la derecha. Los anchos incluyen las reservas de montaje.',16,0,ink,False)
def box(a,b,z,h,col):rect(50+2.25*a,655-1.85*(z+h),2.25*b,1.85*h,col)
def lab(a,z,v,n=14,col=ink):t(50+a*2.25,660-1.85*z,v,n,1,col)
for a,w in [(0,100),(100,79),(179,75),(254,81),(335,65)]:
 box(a,w,207,63,'#EBDECB');lab(a+w/2,238,'Guardado' if a!=254 else 'Conducto',13)
box(0,100,0,207,wood)
for x in [6.5,52]:box(x,45.5,0,189,steel)
lab(50,125,'Heladera doble');lab(50,106,'91 cm',13)
box(104,150,120,80,'#CAE3DF');box(104,150,170,30,'#B5D5D3')
lab(179,185,'Proyectante 150 × 30');lab(179,145,'Fijo 150 × 50',16)
box(254,81,160,47,'#EBDECB');box(254,56,160,47,'#E2D2BD');box(254,56,160,5,ink);lab(282,184,'Extractor',14)
box(335,65,0,207,wood)
for z,h,v in [(54,59,'Horno'),(119,42,'Microondas')]:box(337.5,60,z,h,ink);lab(367.5,z+h/2,v,14,white)
lab(367,184,'Guardado');lab(367,27,'Bandejas')
modules=[(100,15,'15'),(115,75,'Bacha'),(190,60,'Lavavajillas'),(250,60,'Ollas'),(310,25,'Útiles')]
for x,w,v in modules:
 box(x,w,0,89,steel if x==190 else wood)
 if x>=250:
  for z in [32,64]:box(x,w,z,.4,ink)
 lab(x+w/2,48,v,13)
box(100,235,89,3,white);box(122,61,92,1,ink);box(256,52,92,2,ink);box(164,1.7,92,20,ink);box(157,7,111,1.5,ink)
ln(50,655,950,655)
for x,w in [(0,100)]+[(x,w) for x,w,_ in modules]+[(335,65)]:
 ln(50+x*2.25,661,50+x*2.25,683);t(50+(x+w/2)*2.25,679,str(w),17,1)
ln(950,661,950,683)
t(50,725,'Isla de 170 × 88   /   frente de trabajo',22,1,ink,False)
for i,v in enumerate([['Cubiertos','Vajilla','Fuentes'],['Utensilios','Preparación','Pequeños equipos']]):
 for j,l in enumerate(v):
  rect(50+180*i,746+j*46,180,46,wood);t(140+180*i,775+j*46,l,13,1)
for i,v in enumerate(['2 cajoneras de 80 cm y 10 cm para remates.','Dos banquetas con 28 cm de vuelo de mesada.','Paso de trabajo de 116 cm frente a la mesada.','Con el lavavajillas abierto 60 cm quedan 56 cm.','Vano de 150 × 80 a 120 cm del piso terminado.']):
 t(444,767+i*27,v,15,0,ink,False)
t(50,935,'Anteproyecto  ·  Frente a escala horizontal. Alturas esquemáticas desde piso terminado.',15,1,green,False)
t(50,962,'Ajustar nichos, bisagras, ventilación y distancias de seguridad a las fichas de los equipos elegidos.',15,0,ink,False)
t(50,985,'Revisar anafe junto al vano, extracción, dintel, roller y celosía en el retiro frontal.',15,0,ink,False)
c.save()
