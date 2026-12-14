"""Lámina de visuales y marcadores para Google Earth. Requiere matplotlib, numpy y pyproj."""
from pathlib import Path
import numpy as np
import matplotlib
matplotlib.use('Agg')
from matplotlib import pyplot as plt
import json
from pyproj import Geod
folder=Path(__file__).parent
az,angle,km,z=np.loadtxt(folder.parent/'descargas'/'horizonte.csv',delimiter=',',skiprows=1).T
sites=json.loads((folder/'visibilidad.json').read_text())
hp=json.loads((folder.parent/'horizonte.js').read_text().split('=',1)[1].strip().rstrip(';'))
green='#1f584d';ink='#173b35';mute='#53675f';terra='#ad4c2a';paper='#fbfaf6'
fig=plt.figure(figsize=(11.69,8.27),facecolor=paper)
def label(x,y,txt,size=10,c=ink,b=False):
 return fig.text(x,y,txt,fontsize=size,color=c,weight='bold' if b else 'normal',linespacing=1.48)
label(.058,.94,'CASA  P20     /     LAS PALMAS     •     MAIPÚ, MENDOZA',10,green,True)
label(.81,.94,'VISTAS     /     01',10,green,True)
label(.055,.864,'La cordillera desde la casa',26,ink,True)
label(.058,.816,'La punta oeste de la terraza abre la vista hacia el Cordón del Plata y la precordillera del noroeste.',12)
ax=fig.add_axes([.09,.536,.845,.225],facecolor=paper)
ax.set_xlim(140,360);ax.set_ylim(0,5.55);ax.set_yticks([0,1,2,3,4,5],[str(i)+'°' for i in range(6)])
ax.set_xticks([150,180,210,225,240,270,300,315,330,359.75],['150°','S 180°','210°','SO','240°','O 270°','300°','NO','330°','N'])
ax.tick_params(colors=mute,labelsize=9,length=0,pad=6)
ax.grid(axis='y',color='#dfe4de',linewidth=.8);ax.set_axisbelow(True)
for s in ax.spines.values():s.set_visible(False)
for b,c in zip(hp['profile'][::-1],['#cedbe0','#a7c3ce','#7ea1ab','#557e85','#355f63',green]):
 ax.fill_between(az,0,np.maximum(0,np.array(b)[:,0]/1000),color=c,linewidth=0)
ax.plot([269.5,269.5],[0,4.618],ls=':',color=paper)
ax.plot(269.5,4.618,'o',color=terra,ms=5);ax.text(266,4.8,'269,5°  ·  4,62°  ·  59 km',color=terra,ha='right',size=10,weight='bold')
label(.058,.468,'Tramos con vista a la cresta desde cada posición',12,ink,True)
label(.679,.468,'Mismos rumbos del gráfico superior',9,mute)
for j,(i,title) in enumerate([(1,'Terraza oeste'),(0,'Puerta del estudio'),(5,'Galería'),(6,'Jardín'),(7,'Pileta norte')]):
 y=.427-j*.032
 label(.09,y,'',8);label(.061,y,title,8.5)
 x0=.09+.845*40/220
 fig.add_artist(plt.Line2D([x0,.935],[y+.005]*2,lw=6,color='#e5e6df',solid_capstyle='butt'))
 for a,b in sites[i]['spans']:
  if b<180:continue
  fig.add_artist(plt.Line2D([.09+.845*(max(180,a)-140)/220,.09+.845*(b+.25-140)/220],[y+.005]*2,lw=6,color=green,solid_capstyle='butt'))
label(.058,.249,'El relieve y los obstáculos',12,ink,True)
label(.058,.205,'Al sur predominan lomadas bajas. Al norte el relieve\npierde altura y al este domina la llanura.',9.6)
label(.058,.134,'Desde la terraza, con ojos a 4,98 m del terreno, un vecino\nde 6 m a 12 m podría tapar el pico hacia el oeste.',9.6)
label(.527,.249,'Cómo leer la lámina',12,ink,True)
label(.527,.205,'Altura angular ampliada. Las franjas oscuras son relieves\nmás cercanos. Las barras cubren de sur a norte por el oeste.',9.4)
label(.527,.134,'Ojos a 1,58 m del piso. Se consideran sólo obstáculos del lote\ny crestas sobre 0,5°. Sin vecinos, bruma ni refracción.',9.4)
label(.058,.069,'P20 aproximado por planimetría y Esri World Imagery. Eje al fondo a 13° del norte verdadero, sujeto a mensura.',8.4,mute)
label(.058,.043,'AWS Terrain Tiles / Terrarium · 1,5–140 km · curvatura terrestre · perfil cada 0,25° · ensayo de visuales del modelo cada 0,5°.',8.4,mute)
fig.savefig(folder.parent/'descargas'/'P20-Andes.pdf');plt.close(fig)
geo=Geod(ellps='WGS84');x=hp['lon'];y=hp['lat']
xml=['<?xml version="1.0" encoding="UTF-8"?><kml xmlns="http://www.opengis.net/kml/2.2"><Document><name>P20 · Vistas aproximadas</name>',
f'<Placemark><name>P20 aproximado · no usar para replanteo</name><Point><coordinates>{x},{y},0</coordinates></Point></Placemark>']
for a in [180,225,244,269.5,287,315,345]:
 i=int(a*4);u,v,_=geo.fwd(x,y,a,km[i]*1000)
 color='ff3267d9' if a==269.5 else 'ff678323'
 pts=[(x,y)]+geo.npts(x,y,u,v,25)+[(u,v)]
 xml.append(f'<Placemark><name>{a}° · {angle[i]:.2f}° sobre horizontal · {km[i]:.1f} km</name><Style><LineStyle><color>{color}</color><width>2</width></LineStyle></Style><LineString><tessellate>1</tessellate><coordinates>'+' '.join(f'{p:.7f},{q:.7f},0' for p,q in pts)+'</coordinates></LineString></Placemark>')
(folder.parent/'descargas'/'P20-Andes.kml').write_text(''.join(xml)+'</Document></kml>')
