"""Plantas vectoriales A3 1:50. Cada metro del PDF original se lleva a 20 mm."""
import sys,fitz
from pathlib import Path
mm=72/25.4
m=20*mm
doc=fitz.open()
ink=(.10,.23,.20);rust=(.62,.26,.13);soft=(.33,.42,.38);paper=(.989,.981,.958)
def txt(x,y,s,size=11,font='helv',color=ink,center=False):
 if center:x-=fitz.get_text_length(s,fontname=font,fontsize=size)/2
 p.insert_text((x,y),s,fontsize=size,fontname=font,color=color)
def line(x,y,u,v,width=.6,col=soft):
 p.draw_line((x,y),(u,v),color=col,width=width)
def coord(x,y):return left+(x-x0)*m,top+(y0-y)*m
def tag(x,y,label,dims='',size=8):
 x,y=coord(x,y)
 w=max(fitz.get_text_length(label,'hebo',size),fitz.get_text_length(dims,'helv',size-1))+8
 p.draw_rect((x-w/2,y-7,x+w/2,y+(14 if dims else 7)),color=None,fill=(1,1,1),fill_opacity=.90,radius=.15)
 txt(x,y+2,label,size,'hebo',ink,True)
 if dims:txt(x,y+11,dims,size-1,'helv',soft,True)
def dim(x,y,segments,vert=False):
 a,b=coord(x,y)
 for length,label in segments:
  u,v=(a,b+length*m) if vert else (a+length*m,b)
  line(a,b,u,v,.6,rust)
  for e,f in [(a,b),(u,v)]:line(e-2.5,f+2.5,e+2.5,f-2.5,.8,rust)
  if vert:txt(a-5-len(label)*4.2,(b+v)/2+2,label,7.5,'helv',rust)
  else:txt((a+u)/2,b-5,label,8,'helv',rust,True)
  a,b=u,v
for idx,key in enumerate(['pb','a','b']):
 p=doc.new_page(width=297*mm,height=420*mm)
 p.draw_rect(p.rect,color=None,fill=paper)
 tagname=['Planta baja compartida','Planta alta con doble altura','Planta alta sin doble altura'][idx]
 txt(35,42,'CASA P20    /    MENDOZA     ·     ANTEPROYECTO                                     A3    /    1:50                                  0'+str(idx+1),12,'hebo',rust)
 txt(33,83,tagname,31,'tiro')
 txt(35,107,'Fondo del jardín arriba    /    Calle abajo    /    Cotas nominales en metros    /    Se representan los muebles en planta',11,'helv',soft)
 line(35,123,806,123)
 x0,y0,w,h=(.62,18.62,14,16) if idx==0 else (.63,11.8,8.12,9.15)
 left=(297*mm-w*m)*.5
 top=153 if not idx else 169
 svg=fitz.open('img/'+key+'.svg')
 pdf=fitz.open('pdf',svg.convert_to_pdf())
 p.show_pdf_page(fitz.Rect(left,top,left+w*m,top+h*m),pdf,0,keep_proportion=False)
 if not idx:
  tag(3.19,15.54,'Principal','3,94 × 3,27')
  tag(2.04,13.20,'Baño','1,62 × 2,35')
  tag(2.04,11.76,'Antebaño','1,62 × 1,15',7)
  tag(4.06,13.34,'Vestidor','Paso 1,00')
  tag(4.10,10.42,'Paso 1,00',size=7)
  tag(3.84,9.20,'Lavadero','2,47 × 1,66')
  tag(1.73,8.41,'Esc.',size=7)
  tag(2.08,5.12,'Toilette','1,68 × 1,50')
  tag(3.80,6.68,'Hall')
  tag(6.11,9.84,'Living','16,00 m²')
  tag(9.93,10.67,'Comedor','11,17 m²')
  tag(7.30,5.25,'Cocina','3,60 × 2,60')
  tag(6.84,12.69,'Galería','7,49 × 2,60')
  tag(12.42,12.63,'Asador',size=6)
  tag(11.65,5.13,'Cochera base','5,10 × 4,50')
  dim(1.22,18.42,[(3.94,'3,94')])
  dim(5.48,11.63,[(3.32,'3,32'),(.35,'0,35'),(2.50,'2,50')])
  dim(5.36,14.24,[(7.49,'7,49')])
  dim(9.1,2.80,[(5.1,'5,10')])
  dim(.88,18.11,[(3.27,'3,27'),(.12,''),(3.62,'3,62')],True)
  dim(13.52,14,[(2.6,'2,60')],True)
  txt(360,212,'ÁREAS DE USO',12,'hebo',rust)
  txt(360,235,'Living, comedor y cocina suman 36,53 m².',12)
  txt(360,256,'Las divisiones entre ambientes son de uso.',11,'helv',soft)
  txt(360,275,'El paso se cuenta una sola vez.',11,'helv',soft)
  txt(360,316,'SUPERFICIE PRELIMINAR',12,'hebo',rust)
  txt(360,338,'98,27 m² en planta baja para ambas opciones.',12)
 else:
  for y,n in [(4.73,2),(7.84,3)]:tag(6.87,y,'Dormitorio '+str(n),'3,00 × 3,00')
  tag(2.79,5.21,'Estudio en L','6,62 m²')
  tag(4.03,3.74,'Balcón','1,85 × 1,05',7)
  tag(2.86,6.80,'Baño','2,80 × 1,50')
  tag(1.72,9.14,'Escalera','1,00 m',7)
  tag(3.25,9.16,'Guardado','1,50 × 1,86',7)
  tag(4.14,10.1,'Llegada',size=7)
  tag(4.59,6.65,'0,90',size=7)
  tag(6.67,10.33,'Doble altura' if idx==1 else 'Cubierta baja','5,23 m²' if idx==1 else 'Sin acceso')
  dim(5.16,2.92,[(3.,'3,00')])
  dim(.98,7.82,[(1.5,'1,50'),(.12,''),(2.23,'2,23')],True)
  dim(8.97,9.42,[(3,'3,00'),(.12,''),(3,'3,00')],True)
  dim(1.22,11.70,[(2.325,'2,325'),(1.385,'1,385'),(3.23,'3,23')])
  line(35,721,806,721)
  txt(35,760,'DISTRIBUCIÓN    /    MEDIDAS NOMINALES',12,'hebo',rust)
  texts=[
   ('Dormitorios','9,00 m² cada uno, incluido el placard de 1,50 × 0,60 m.'),
   ('Estudio','Biblioteca de 2,80 × 0,30 m y escritorio de 1,55 × 0,60 m.'),
   ('Circulación','Paso de 0,90 m, 1,12 m junto al guardado y 1,01 m en el giro.'),
   ('Dormitorio 3','Ventana lateral de 1,80 m.' if idx==1 else 'Ventana de 1,80 m al jardín sobre cubierta baja.'),
   ('Sobre el living','Vacío de 3,23 × 1,36 m más 2,80 × 0,30 m.' if idx==1 else 'Cubierta sin uso como terraza. No se incorpora superficie habitable.'),
   ('Total preliminar','98,27 + 46,50 = 144,77 m²' if idx==1 else '98,27 + 46,00 = 144,27 m²')]
  for i,(label,val) in enumerate(texts):
   txt(35,797+i*37,label,13,'hebo')
   txt(211,797+i*37,val,13)
  txt(35,1018,"Guardado · Durlock de piso a techo de 10 cm, puerta de 80 cm y estantes en L. Piso nuevo de 2,597 m².",12,"hebo",rust)
  txt(35,1043,'La escalera necesita verificación en corte. El cómputo y la estructura están pendientes de revisión.',12,'helv',soft)
 line(35,1078,806,1078)
 txt(35,1109,'CONTROL DE IMPRESIÓN',10,'hebo',rust)
 txt(35,1130,'Imprimí en A3 al 100 % sin ajustar a la hoja.',11)
 txt(35,1149,'La barra de 5 m debe medir exactamente 100 mm.',11)
 for i in range(5):
  p.draw_rect((486+i*m,1129,486+(i+1)*m,1138),color=ink,width=.4,fill=ink if not i%2 else paper)
 for i in range(6):txt(486+i*m,1122,str(i)+(' m' if i==5 else ''),10,'helv',ink,True)
doc.save(sys.argv[1],garbage=4,deflate=True)
