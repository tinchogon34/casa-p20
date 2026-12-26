"""PDF interactivo. Los mapas son capturas del visor y las vistas se reutilizan."""
from pathlib import Path
from reportlab.pdfgen import canvas
from reportlab.pdfbase import pdfmetrics as fm
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.lib.colors import HexColor
from reportlab.lib.utils import ImageReader,simpleSplit
from PIL import Image
import json,sys,io
source=Path(sys.argv[1])
data=json.loads((source/'data.json').read_text())
views=data['views']
names=['Planta baja','Planta alta','Exteriores']
versions={'a':'Con altura','b':'Sin altura'}
W,H=560,720
pdf=canvas.Canvas(sys.argv[2],pagesize=(W,H))
pdf.setTitle('Casa P20 · Ambientes y medidas')
pdf.setAuthor('Casa P20')
for n,f in [('reg','DejaVuSans'),('bold','DejaVuSans-Bold'),('title','DejaVuSerif')]:
 fm.registerFont(TTFont(n,'/usr/share/fonts/truetype/dejavu/'+f+'.ttf'))
ink='#183e33';soft='#53655d';rust='#a24d2c';paper='#fcfaf4'
def text(x,y,t,size=13,font='reg',color=ink):
 pdf.setFillColor(HexColor(color));pdf.setFont(font,size);pdf.drawString(x,y,t)
def link(key,x,y,w,h):
 pdf.linkRect('',key,(x,y,x+w,y+h),relative=0,thickness=0)
def chip(x,y,w,t,key,on=False):
 pdf.setFillColor(HexColor(ink if on else '#e4ece3'))
 pdf.roundRect(x,y,w,31,9,stroke=0,fill=1)
 text(x+(w-fm.stringWidth(t,'bold',12))/2,y+11,t,12,'bold',paper if on else ink)
 link(key,x,y,w,31)
def start(key,kicker,title):
 pdf.bookmarkPage(key)
 pdf.setFillColor(HexColor(paper));pdf.rect(0,0,W,H,fill=1,stroke=0)
 text(25,686,'P20    /    '+kicker.upper(),11,'bold',rust)
 text(498,686,'%02d'%pdf.getPageNumber(),11,'bold',soft)
 text(24,643,title,30,'title')
def nav(v,f):
 for j,n in enumerate(names):chip(25+j*130,19,120,n,v+str(j),j==f)
 chip(415,19,119,'Medidas','c'+('pb' if f!=1 else v))
def variant(v,key):
 for i,a in enumerate('ab'):chip(263+i*136,597,130,versions[a],a+key,a==v)
def jpg(key):
 p=source/(key+'.jpg')
 if not p.exists() or p.stat().st_mtime<(Path('img')/(key+'.webp')).stat().st_mtime:
  Image.open('img/'+key+'.webp').convert('RGB').save(p,quality=96,subsampling=0)
 return str(p)
for v in 'ab':
 for f in range(3):
  key=v+str(f)
  start(key,versions[v]+'    /    '+('144,92' if v=='a' else '144,43')+' m² estimados',names[f])
  pdf.addOutlineEntry(names[f]+' · '+versions[v],key)
  text(25,608,'Tocá un ambiente del plano.',13,'bold')
  variant(v,str(f))
  pic=str(source/(key+'.png'))
  w,h=Image.open(pic).size
  h2=454;w2=h2*w/h;x=(W-w2)/2;y=130
  pdf.drawImage(pic,x,y,w2,h2,mask='auto')
  for id,left,top,width,height in data['maps'][key]:
   link(v+id,x+left*w2,y+(1-top-height)*h2,width*w2,height*h2)
  extra=[i for i in views if i[2]==f and not i[3]]
  if f==0:
   for j,(id,title,*_) in enumerate(extra):chip(25+173*j,86,164,title,v+id)
  else:text(25,99,'Cotas interiores nominales en metros.' if f==1 else 'Implantación y paisajismo orientativos.',13,'reg',soft)
  text(25,63,'Anteproyecto · Ambas estimaciones superan el límite de 140 m² del IPV.',11,'reg',soft)
  nav(v,f)
  pdf.showPage()
for i,(id,title,f,_,short,desc) in enumerate(views):
 diff=id in data['changed']
 for v in ('ab' if diff else 'a'):
  start(v+id,names[f]+'    /    '+(versions[v] if diff else 'Ambas versiones'),title)
  if not diff:pdf.bookmarkPage('b'+id)
  pdf.addOutlineEntry(title+(' · '+versions[v] if diff else ''),v+id)
  text(25,606,'Vista %02d de 31'%(i+1),12,'bold',soft)
  if diff:variant(v,id)
  else:text(240,606,'Vista compartida entre las dos opciones',12,'reg',soft)
  pdf.drawImage(jpg(v+'-'+id),24,205,512,384)
  text(25,179,data['dimensions'][i],14,'bold')
  t=desc[int(v=='b')] if isinstance(desc,list) else desc
  for j,line in enumerate(simpleSplit(t,'reg',13,507)):text(25,151-j*18,line,13,'reg',soft)
  for j,a in enumerate('ab'):chip(25+261*j,71,248,'Volver al plano · '+versions[a],a+str(f))
  nav(v,f)
  pdf.showPage()
checks=json.loads(Path('control.json').read_text())
def fmt(n):return ('%.3f'%n).rstrip('0').rstrip('.').replace('.',',')
for k,items in checks.items():
 key='c'+k
 label='Planta baja' if k=='pb' else 'Planta alta · '+versions[k]
 start(key,'Control del modelo en planta',label)
 pdf.addOutlineEntry('Medidas · '+label,key)
 text(25,612,'Elemento',11,'bold',rust);text(230,612,'X',11,'bold',rust);text(310,612,'Y',11,'bold',rust);text(392,612,'Dimensiones (m)',11,'bold',rust)
 for j,(name,x,y,w,d) in enumerate(items):
  y0=594-j*11.65
  if j%2==0:pdf.setFillColor(HexColor('#e9eee6'));pdf.rect(24,y0-2.5,512,11.65,stroke=0,fill=1)
  for pos,val in [(25,name+(' '+str(j+1) if name=='Vano' else '')),(230,fmt(x)),(310,fmt(y)),(392,fmt(w)+' × '+fmt(d) if w*d else fmt(w+d))]:text(pos,y0,val,9)
 if k!='pb':
  notes=['Las posiciones X e Y se miden desde el lateral izquierdo y la calle. En muebles se toma la esquina inferior izquierda de la huella. En aberturas se toma el inicio del vano en el eje del muro.','Las plantas definen la geometría horizontal. Se adoptaron 2,80 m de altura libre y 3,20 m entre niveles. Los perfiles, acabados, herrajes y la iluminación son ilustrativos. Las vistas de gran angular pueden exagerar la profundidad.','El cómputo preliminar excluye porche, balcón, cochera, galería y hueco de escalera. Confirmar cómputo y estructura antes de construir.']
  yy=282
  for note in notes:
   for line in simpleSplit(note,'reg',12,500):text(25,yy,line,12,'reg',soft);yy-=16
   yy-=10
 text(25,100,'X e Y en metros desde la izquierda y la calle. Se verifican huellas nominales en planta.',10,'reg',soft)
 for j,(a,n) in enumerate([('pb','PB'),('a','PA con altura'),('b','PA sin altura')]):chip(25+j*173,60,164,n,'c'+a,k==a)
 nav('b' if k=='b' else 'a',0 if k=='pb' else 1)
 pdf.showPage()
pdf.save()
