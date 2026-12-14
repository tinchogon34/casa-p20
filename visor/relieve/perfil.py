"""Reconstruir el horizonte con AWS Terrain Tiles (Terrarium), Python, Pillow, numpy, scipy, pyproj."""
from pathlib import Path
import numpy as np
from PIL import Image
from scipy.ndimage import map_coordinates
from pyproj import Geod
import sys,json,math,csv
from urllib.request import urlopen
root=Path(__file__).resolve().parent
cache=Path(sys.argv[1]) if len(sys.argv)>1 else Path('/tmp/terreno')
cache.mkdir(exist_ok=True)
lat,lon=-33.01313,-68.82798
def sample(lat,lon,z):
 n=2**z
 x=(lon+180)*n/360-.5/256
 y=n/2*(1-np.arcsinh(np.tan(np.radians(lat)))/np.pi)-.5/256
 left,top=int(x.min()),int(y.min())
 im=np.full(((int(y.max())-top+1)*256,(int(x.max())-left+1)*256),np.nan,dtype='f')
 for i in range(left,int(x.max())+1):
  for j in range(top,int(y.max())+1):
   if not np.any((x>=i-1/256)&(x<=i+1)&(y>=j-1/256)&(y<=j+1)):continue
   f=cache/f'{z}_{i}_{j}.png'
   if not f.is_file():
    f.write_bytes(urlopen(f'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{i}/{j}.png',timeout=30).read())
   a,b=(j-top)*256,(i-left)*256
   r,g,h=np.asarray(Image.open(f).convert('RGB'),dtype='f').transpose(2,0,1)
   im[a:a+256,b:b+256]=r*256+g+h/256-32768
 out=map_coordinates(im,[(y-top)*256,(x-left)*256],order=1,mode='nearest')
 assert np.isfinite(out).all()
 return out
base=float(sample(np.array([lat]),np.array([lon]),12)[0])
az=np.arange(0.,360.,.25)
dist=np.arange(1500.,140001.,125.)
direction,d=np.meshgrid(az,dist,indexing='ij')
geo=Geod(ellps='WGS84')
long,latitude,_=geo.fwd(np.full_like(d,lon),np.full_like(d,lat),direction,d)
h=sample(latitude,long,10)
R=6371000.
theta=d/R
alt=np.degrees(np.arctan2((R+h.astype(float))*np.cos(theta)-(R+base+1.6),(R+h)*np.sin(theta)))
# El horizonte final es el máximo de las bandas, sin exageración vertical.
bounds=[1500,18000,34000,53000,72000,98000,140001]
data=[]
for m,M in zip(bounds,bounds[1:]):
 ix=np.where((dist>=m)&(dist<M))[0]
 ii=ix[np.argmax(alt[:,ix],axis=1)]
 data.append(np.array([alt[np.arange(len(az)),ii],dist[ii]/1000,h[np.arange(len(az)),ii]]).T)
sky=np.array(data)
hi=sky[sky[:,:,0].argmax(axis=0),np.arange(len(az))]
print('cota',base)
for j in range(0,360,15):
 band=hi[j*4:j*4+60];k=band[:,0].argmax()
 print(j,round(band[:,0].min(),2),round(j+k/4,2),np.round(band[k],2))
with (root.parent/'descargas'/'horizonte.csv').open('w') as f:
 w=csv.writer(f,lineterminator='\n');w.writerow(['azimut_grados','elevacion_grados','distancia_km','cota_m'])
 for a,(e,k,h0) in zip(az,hi):w.writerow([a,round(e,3),round(k,2),round(h0)])
obj=dict(lat=lat,lon=lon,base=round(base),bands=bounds,step=.25,profile=np.rint(sky*[1000,10,1]).astype(int).tolist())
(root.parent/'horizonte.js').write_text('const horizonteP20='+json.dumps(obj,separators=(',',':'))+';\n')
