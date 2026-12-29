"""blender -b -P visor/pa3/exportar_pb.py -- a 800
Reutiliza las piezas de los renders PB. Las hojas móviles se crean en el visor.
"""
from pathlib import Path
import json, shutil
dest=Path(__file__).resolve().parent
__file__=str(dest.parent/'galeria/modelo.py')
source=Path(__file__).read_text()
exec(source.split('def upper()')[0])
exec((root/'sanitarios.py').read_text())
doors=[]
def door(x,y,z,w,side=False,t=.071):
 assert not side
 doors.append([x,y,w])
original_win=win
def win(x,y,z,w,h,*args):
 if z>0:original_win(x,y,z,w,h,*args)
# Separar jambas y dinteles en las paredes del render que tenían puertas superpuestas.
original_B=B
def B(x,y,z,w,d,h,m=wall,r=.002):
 if z==0 and h==2.8 and w>d:
  for a,c,l in [(3.62,14.78,.94),(2.02,12.31,.82),(2.12,5.66,.82),(3.67,9.84,.85),(3.86,11,.90),(3.60,5.62,1.15)]:
   if y<c<y+d and x<=a and a+l<=x+w+.041:
    l=min(l,x+w-a)
    original_B(x,y,z,a-x,d,h)
    original_B(a,y,2.31,l,d,h-2.31)
    if x+w-a-l>.001:original_B(a+l,y,z,x+w-a-l,d,h)
    return
 return original_B(x,y,z,w,d,h,m,r)
exec((root/'privado.py').read_text().replace('B(2.22,6.98,2.80,2.71,4.12,.275)','B(2.22,6.98,2.80,2.62,4.12,.20)'))
social=(root/'social.py').read_text()
exec(social[:social.index('B(5.1,3.9,2.8')]+social[social.index('for x,w in [(5.48'):social.index('for x,y,w,d in [(3.545')])
ext=(root/'exterior.py').read_text()
exec(ext[:ext.index('B(4.43,5.462')]+ext[ext.index('# Cochera'):])
assert len(doors)==6
b.context.view_layer.update()
kinds={mesh:('s' if key[0]=='sphere' else 'c' if key[0]=='c' else 'b') for key,mesh in meshes.items()}
parts=[]
for ob in s.objects:
 if ob.type!='MESH':continue
 kind=kinds[ob.data]
 xyz=ob.location
 dims=ob.scale if kind!='b' else ob.dimensions
 vals=[*xyz,*dims]
 if max(abs(v) for v in ob.rotation_euler)>.0001:vals.extend(ob.rotation_euler.to_quaternion())
 parts.append([kind,ob.active_material.name[:6],*[round(v,4) for v in vals]])
(dest/'pb.js').write_text('const plantaBaja='+json.dumps(dict(parts=parts,doors=doors),separators=(',',':'))+';\n')
shutil.copyfile(dest.parents[1]/'planos/hall-arco/planta-baja.png',dest/'pb.png')
