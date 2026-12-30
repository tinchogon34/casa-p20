"""Lámina de PB para altura4 y nivel3. Coordenadas del modelo en metros."""
from pathlib import Path
from reportlab.pdfgen.canvas import Canvas
from reportlab.lib.colors import HexColor
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
import fitz
root=Path(__file__).resolve().parent
for n,font in [('r','DejaVuSans'),('b','DejaVuSans-Bold'),('s','DejaVuSerif')]:
 pdfmetrics.registerFont(TTFont(n,'/usr/share/fonts/truetype/dejavu/'+font+'.ttf'))
c=Canvas(str(root/'revision-pb.pdf'),pagesize=(970,1160),invariant=1)
ink='#203c39';paper='#faf8f3';tile='#f1e9da';sage='#d4e6db';blue='#2686a1';rust='#9e502f';wood='#c6966b'
def text(x,y,s,size=17,font='r',color=ink,mid=False):
 c.setFillColor(HexColor(color));c.setFont(font,size)
 (c.drawCentredString if mid else c.drawString)(x,y,s)
def line(a,b,x,y,color=ink,width=1):
 c.setStrokeColor(HexColor(color));c.setLineWidth(width);c.line(a,b,x,y)
def rect(x,y,w,h,color):
 c.setFillColor(HexColor(color));c.rect(x,y,w,h,fill=1,stroke=0)
def X(x):return 12+66*x
def Y(y):return 66*y+88
def R(x,y,u,v,col=ink):rect(X(x),Y(y),(u-x)*66,(v-y)*66,col)
def L(x,y,u,v,col=ink,w=1):line(X(x),Y(y),X(u),Y(v),col,w)
def T(x,y,s,k=15,col=ink):text(X(x),Y(y),s,k,'b',col,True)
def glass(x,y,a,b):
 L(x,y,a,b,blue,13.3);L(x,y,a,b,paper,6);L(x,y,a,b,blue,1.5)
rect(0,0,970,1160,paper)
text(50,1107,'CASA P20     /     A + B      •      PLANTA BAJA',19,'b')
text(50,1067,'Aberturas y patio de servicio',39,'s')
text(864,1107,'JARDÍN  ↑',17,'b',ink,True)
R(1.02,3.9,9.1,11.1,tile);R(9,7.5,11.9,11.4,tile);R(1.02,11,5.36,14.4,tile)
R(5.36,11.4,12.85,14,'#e1e7d8');R(5.26,11,9.1,11.4,tile)
R(9.1,3,14.1,7.5,'#e0dfda');R(11.9,7.7,14.1,11.4,sage)
for x in [9.75,12.1]:
 rect(X(x),Y(3.06),115,280,'#95a5a7')
 for y in [4.08,6.14]:R(x+.10,y,x+1.64,y+.57,'#486061')
R(1.02,3.90,1.22,14.4);R(1.22,3.90,3.1,4.1);R(2.9,4.1,3.1,5.72);R(1.22,5.6,2.12,5.72)
R(3.1,5.52,3.31,5.72);glass(3.31,5.62,3.61,5.62);R(4.76,5.52,5.1,5.72);R(5.1,3.9,5.3,7);R(5.3,3.9,9.1,4.1)
# Hoja de entrada abierta hacia adentro, bisagra derecha desde la calle.
L(4.76,5.62,4.76,6.77,wood,3)
c.setStrokeColor(HexColor(wood));c.setLineWidth(1)
c.arc(X(3.61),Y(4.47),X(5.91),Y(6.77),90,90)
R(8.90,4.1,9.10,7.70);R(9.1,7.50,14.10,7.70);R(11.70,7.70,11.90,11.4)
R(14.05,7.7,14.1,11.4);R(11.9,11.35,12.962,11.40);R(13.938,11.35,14.05,11.4)
for i in range(4):L(11.95,9.67+i*.15,14,9.67+i*.15,ink,1.5)
R(13.28,12.78,14.12,14.28,wood);R(13.5,13.33,13.90,13.73)
R(5.16,11.10,5.36,14.40);R(1.22,10.9,3.86,11.1);R(4.76,10.9,5.36,11.1)
R(2.84,12.18,2.96,14.40);R(1.22,12.25,2.02,12.37)
R(2.96,12.18,3.56,14.40,wood);R(4.56,12.18,5.16,14.40,wood)
R(2.22,8,4.93,9.90,ink);R(2.34,8.12,4.81,9.78,tile);R(3.67,9.78,4.52,9.91,tile)
R(2.34,9.9,3.34,10.9,wood)
for i in range(12):L(1.22,6.985+i*.265,2.22,6.985+i*.265,wood,2)
for i in range(6):L(2.22+i*.265,9.90,2.22+i*.265,10.9,wood,2)
R(5.3,4.10,7.90,4.70,wood);R(7.925,4.12,8.835,4.79,'#89999b')
R(5.31,5.83,7.19,6.63,wood);R(7.33,7.89,8.1,10.08,'#c6b59d');R(9.64,8.59,10.52,10.31,wood)
for x,y,a,b in [(1.12,4.75,1.12,5.15),(1.12,13.51,1.12,14.4),(6.36,4,7.86,4),(5.48,11.30,8.8,11.30),(9.15,11.3,11.65,11.3)]:L(x,y,a,b,'#9bada8',13.3);L(x,y,a,b,paper,4)
for args in [(9,5.4,9,7.20),(1.12,6.02,1.12,6.52),(1.12,11.48,1.12,12.08),(5.26,11.48,5.26,12.08)]:glass(*args)
for x,y,s in [(3.59,8.88,'Lavadero'),(6.13,9.14,'Living'),(10.15,8.09,'Comedor'),(6.82,5.10,'Cocina'),(9,12.84,'Galería'),(13,8.68,'Tendedero'),(4.15,4.8,'Acceso'),(3.20,11.70,'V2      ↔      V1'),(11.56,2.60,'Cochera doble'),(1.72,8.42,'Escalera')]:T(x,y,s)
T(10.3,7.06,'Eje 7,60 m',14,rust);T(12.95,9.09,'2,15 × 3,65',13)
T(13.48,12.24,'Parrilla',14)
line(55,222,915,222)
text(55,182,'Acceso   Fijo traslúcido 0,30 × 2,80 m   +   puerta 1,15 × 2,80 m',19,'b',blue)
text(55,145,'Solo cocina   1,80 × 0,80 m     /     Hall   0,50 × 2,30 m a 0,40 m del piso',18)
text(55,111,'V1 y V2   0,60 × 1,80 m cada una     /     Conducto de la parrilla   cota +4,65 m',18)
text(55,57,'Sector de planta · Anteproyecto. Verificar estructura, retiros, incendio y tiraje antes de obra.',15,'r',rust)
c.save()
doc=fitz.open(root/'revision-pb.pdf');doc[0].get_pixmap().save(root/'revision-pb.png')
