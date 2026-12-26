"""Blender 4.3 Cycles. Ejes del anteproyecto en metros, Y hacia el fondo."""
import bpy as b, sys, random, math, os, subprocess
from pathlib import Path
from mathutils import Vector
from math import pi,cos,sin
root=Path(__file__).resolve().parent
os.chdir(root)
args=sys.argv[sys.argv.index('--')+1:]
A=args[0]=='a'
size=int(args[1])
shots=args[2:]
random.seed(52)
R=random.uniform
pick=random.choice
b.ops.wm.read_factory_settings(use_empty=True)
s=b.context.scene;s.render.engine='CYCLES'
s.cycles.samples=int(os.environ.get('SPP','6')) if size>600 else 2
s.cycles.max_bounces=4;s.cycles.diffuse_bounces=2;s.cycles.sample_clamp_indirect=3
s.cycles.use_denoising=False;s.render.use_persistent_data=True
s.render.resolution_x=size;s.render.resolution_y=size*3//4;s.render.resolution_percentage=100
s.render.image_settings.file_format='PNG'
s.view_settings.view_transform='AgX';s.view_settings.look='AgX - Medium High Contrast'
s.world=b.data.worlds.new('Cielo');s.world.color=(1.7,2.1,2.65)
def obj(data,xyz):
 o=b.data.objects.new(data.name,data);s.collection.objects.link(o);o.location=xyz;return o
def mat(c,tex=None,rough=.53,metal=0,emit=0):
 m=b.data.materials.new(c);m.use_nodes=True;n=m.node_tree.nodes;link=m.node_tree.links.new;p=n.get('Principled BSDF')
 col=[(v/255)**2.2 for v in bytes.fromhex(c)]+[1]
 p.inputs[0].default_value=col;p.inputs['Metallic'].default_value=metal;p.inputs['Roughness'].default_value=rough
 if emit:p.inputs['Emission Color'].default_value=col;p.inputs['Emission Strength'].default_value=emit
 if tex:
  vec=n.new('ShaderNodeTexCoord').outputs['Object'];scale=n.new('ShaderNodeVectorMath');scale.operation='MULTIPLY';link(vec,scale.inputs[0])
  if type(tex)==str:
   scale.inputs[1].default_value=(.39,.39,.39);im=n.new('ShaderNodeTexImage');im.image=b.data.images.load(str(root.parent/'materiales'/(tex+'.jpg')),check_existing=True);im.projection='BOX'
   link(scale.outputs[0],im.inputs[0]);v=im.outputs[0]
  else:
   scale.inputs[1].default_value=tex;noise=n.new('ShaderNodeTexNoise');noise.inputs['Scale'].default_value=1;noise.inputs['Detail'].default_value=4;link(scale.outputs[0],noise.inputs[0])
   r=n.new('ShaderNodeValToRGB')
   for i,k in enumerate([.60,1.25]):r.color_ramp.elements[i].position=.27+.46*i;r.color_ramp.elements[i].color=[k*t for t in col[:3]]+[1]
   link(noise.outputs[0],r.inputs[0]);v=r.outputs[0]
  link(v,p.inputs[0]);bump=n.new('ShaderNodeBump');bump.inputs['Strength'].default_value=.24;bump.inputs['Distance'].default_value=.002 if type(tex)!=str else .035;link(v,bump.inputs['Height']);link(bump.outputs[0],p.inputs['Normal'])
 return m
wall=mat('f4eddf');cream=mat('eadcc7');oak=mat('bb865c',(60,42,1.3));wood=mat('996047',(44,52,.9));dark=mat('272628',None,.3,.42);white=mat('fffaf0',None,.26);brass=mat('b69562',None,.29,.73);steel=mat('b7b6b2',None,.28,.75)
linen=mat('e8dcc8',(190,190,190));moss=mat('728373',(156,156,156));sky=mat('657c8c',(160,160,160));clay=mat('b57255');sand=mat('c7aa86',(180,180,180));rug=mat('c4b394',(260,260,260))
tile=mat('d6cabc',(2,2,5));trav=mat('c9ae90',(2,2,30));rock=mat('998877','stone_wall_02');deck=mat('966543','wood_floor_deck')
black=mat('121416',None,.16,.22);mirror=mat('f9faf8',None,.055,1);led=mat('ffd59f',None,.45,0,8);grass=mat('72814b',(33,33,33))
greens=[mat(c) for c in ['62784a','3c592e','73864c','899664','3b502c']]
colors=[cream,oak,moss,sky,clay,linen,dark,sand]
glass=mat('e4f1f3');n=glass.node_tree.nodes;ln=glass.node_tree.links.new
mix=n.new('ShaderNodeMixShader');mix.inputs[0].default_value=.065;ln(n.new('ShaderNodeBsdfTransparent').outputs[0],mix.inputs[1]);ln(n.get('Principled BSDF').outputs[0],mix.inputs[2]);ln(mix.outputs[0],n.get('Material Output').inputs[0])
meshes={}
def shape(key,vs,faces,m,pos,smooth=False):
 if key not in meshes:
  d=b.data.meshes.new(m.name);d.from_pydata(vs,[],faces);d.materials.append(m);meshes[key]=d
  if smooth:
   for p in d.polygons:p.use_smooth=True
 return obj(meshes[key],pos)
footprints=[]
openings=[]
def B(x,y,z,w,d,h,m=wall,r=.002):
 footprints.append([x,y,w,d,z,h])
 key=(w,d,h,m)
 o=shape(key,[(i*w/2,j*d/2,k*h/2) for k in [-1,1] for j in [-1,1] for i in [-1,1]],[(0,2,3,1),(4,5,7,6),(0,1,5,4),(3,2,6,7),(1,3,7,5),(2,0,4,6)],m,(x+w/2,y+d/2,z+h/2))
 if r:
  q=o.modifiers.new('Canto','BEVEL');q.width=min(r,min(w,d,h)*.48);q.segments=4 if r>.01 else 2;q.harden_normals=True
 return o
def ball(x,y,z,a,d,h,m):
 N=16
 key=('sphere',m)
 o=shape(key,[] if key in meshes else [(cos(i*2*pi/N)*sin(j*pi/10),sin(i*2*pi/N)*sin(j*pi/10),cos(j*pi/10)) for j in range(11) for i in range(N)],[] if key in meshes else [(j*N+i,(j+1)*N+i,(j+1)*N+(i+1)%N,j*N+(i+1)%N) for j in range(10) for i in range(N)],m,(x,y,z),True);o.scale=(a,d,h);return o
def cyl(x,y,z,r,h,m,r2=None):
 N=32;ratio=1 if r2==None else r2/r
 k=('c',m,ratio)
 o=shape(k,[] if k in meshes else [(cos(i*2*pi/N)*v,sin(i*2*pi/N)*v,j-.5) for j,v in enumerate([1,ratio]) for i in range(N)],[] if k in meshes else [(i,(i+1)%N,(i+1)%N+N,i+N) for i in range(N)]+[tuple(range(N-1,-1,-1)),tuple(range(N,2*N))],m,(x,y,z+h/2));o.scale=(r,r,h);return o
def rod(a,b,r,m):
 v=Vector(b)-Vector(a);x,y,z=(Vector(a)+Vector(b))/2
 o=cyl(x,y,z-v.length/2,r,v.length,m);o.rotation_euler=v.to_track_quat('Z','Y').to_euler()
def light(a,target,power,width,color=(1,.89,.76),kind='AREA'):
 d=b.data.lights.new('Luz',kind);d.energy=power;d.color=color
 if kind=='AREA':d.shape='DISK';d.size=width
 else:d.angle=.12
 o=obj(d,a);o.rotation_euler=(Vector(target)-Vector(a)).to_track_quat('-Z','Y').to_euler()
light((5,8,9),(0,0,0),3.3,1,(1,.87,.68),'SUN')
def pot(x,y,z,k=1,m=cream):
 cyl(x,y,z,.079*k,.18*k,m,.106*k);cyl(x,y,z+.175*k,.099*k,.006*k,wood)
 for i in range(14):
  u=R(0,6.28);a=R(.04,.16)*k;v=(x+cos(u)*a,y+sin(u)*a,z+R(.2,.44)*k)
  rod((x,y,z+.14*k),v,.003*k,greens[1]);o=ball(*v,.035*k,.012*k,.10*k,pick(greens));o.rotation_euler=(0,R(.25,1.5),u)
def books(x,y,z,count,along=True):
 for i in range(count):
  w=R(.021,.055);h=R(.17,.275);m=pick(colors)
  B(x,y,z,w if along else .18,.18 if along else w,h,m)
  if along:B(x,y-.001,z+h*.75,w,.182,.01,brass);x+=w+.003
  else:B(x-.001,y,z+h*.75,.182,w,.01,brass);y+=w+.003
def vase(x,y,z,k,m):
 ball(x,y,z+.10*k,.096*k,.096*k,.103*k,m);cyl(x,y,z+.15*k,.055*k,.10*k,m,.038*k)
def frame(x,y,z,w,h,side=False):
 # Frente orientado hacia -Y o +X
 def piece(dx,dz,ww,hh,t,m):
  if side:B(x,y+dx,z+dz,t,ww,hh,m)
  else:B(x+dx,y-t,z+dz,ww,t,hh,m)
 piece(0,0,w,h,.026,wood);piece(.018,.018,w-.036,h-.036,.03,wall)
 for i,m in enumerate([clay,sand,moss]):
  p=(x+.034,y+w*(.39+i*.12)) if side else (x+w*(.39+i*.12),y-.034)
  ball(*p,z+h*(.68-i*.17),.003 if side else w*.21,w*.21 if side else .003,h*.13,m)
def carpet(x,y,z,w,d):
 B(x,y,z,w,d,.018,rug,.009)
 for dx in [.04,.062,w-.062,w-.04]:B(x+dx,y+.03,z+.018,.007,d-.06,.002,linen,0)
 for dy in [.04,.062,d-.062,d-.04]:B(x+.03,y+dy,z+.018,w-.06,.007,.002,linen,0)
def spots(x,y,z,p=66):
 cyl(x,y,z-.014,.056,.014,dark);cyl(x,y,z-.016,.044,.006,led);light((x,y,z-.026),(x,y,z-2),p,.50)
def panels(x,y,z,w,d,h,n,m=oak,side=False):
 for i in range(n):
  if side:B(x,y+i*d/n,z,w,d/n-.004,h,m,.003)
  else:B(x+i*w/n,y,z,w/n-.004,d,h,m,.003)
def win(x,y,z,w,h,n=2,side=False,shade=False):
 openings.append([x,y,0 if side else w,w if side else 0,z,h])
 def part(a,b,c,u,v,t,m):
  if side:B(x+b,y+a,z+c,v,u,t,m)
  else:B(x+a,y+b,z+c,u,v,t,m)
 for a in [0,h-.05]:part(0,-.048,a,w,.096,.05,dark)
 for i in range(n+1):part((w-.055)*i/n,-.045,0,.055,.09,h,dark)
 part(.03,0,.03,w-.06,.006,h-.06,glass)
 if shade:
  part(-.04,-.11,h-.02,w+.08,.22,.105,cream)
  part(0,0,h-.31,w,.01,.31,linen)
def door(x,y,z,w,side=False,t=.071):
 openings.append([x,y,0 if side else w,w if side else 0,z,2.31])
 def piece(a,b,c,u,v,h,m):
  if side:B(x+b,y+a,z+c,v,u,h,m)
  else:B(x+a,y+b,z+c,u,v,h,m)
 piece(0,-t,0,w,2*t,2.31,wood)
 for f in [-1,1]:
  piece(.032,(t-.003)*f-.005,.012,w-.064,.014,2.25,oak);piece(w-.14,f*(t+.014)-.02,.94,.044,.04,.14,dark);piece(w-.24,f*(t+.046)-.036,1.02,.17,.072,.021,dark)
def floor(x,y,z,w,d):
 B(x,y,z-.12,w,d,.099,trav,0)
 for i in range(math.ceil(w/.82)):
  for j in range(math.ceil(d/.82)):B(x+i*.82,y+j*.82,z-.021,min(.818,w-i*.82),min(.818,d-j*.82),.021,tile,.001)
def trees():
 B(-60,-60,-.3,120,120,.15,grass,0)
 for x,y in [(18,R(1,30)) for i in range(12)]+[(R(-4,23),32) for i in range(10)]+[(-3,R(1,30)) for i in range(9)]+[(R(-4,22),-6) for i in range(11)]:
  if y==-6 and -1<x<16:x=-1.5 if x<7 else 17
  h=R(3.4,7.9);cyl(x,y,-.2,.14,h,wood,.07)
  for i in range(20):
   a,b=x+R(-1.8,1.8),y+R(-1.8,1.8);c=h+R(-1.5,1.3);rod((x,y,h*.48),(a,b,c),.04,wood)
   ball(a,b,c,R(.55,1.3),R(.6,1.2),R(.6,1.55),pick(greens))
trees()
views={}
def cam(name,a,b,lens=19,ex=-.55):views[name]=(a,b,lens,ex)
F=3.2;H=6
def chair(x,y,z,rot=0,m=sand):
 def local(dx,dy):return x+cos(rot)*dx-sin(rot)*dy,y+sin(rot)*dx+cos(rot)*dy
 for i in [-1,1]:
  for j in [-1,1]:
   rod((*local(i*.205,j*.20),z),(*local(i*.157,j*.16),z+.44),.022,wood)
 for yy,zz,w,d,h in [(0,.46,.46,.44,.11),(.19,.68,.45,.105,.44)]:
  a,b=local(0,yy);o=B(a-w/2,b-d/2,z+zz-h/2,w,d,h,m,.052);o.rotation_euler.z=rot
def desk(x,y,z,length):
 B(x,y,z+.71,.50,length,.045,oak,.013);B(x,y,z,.47,.29,.71,oak);B(x,y+length-.05,z,.49,.04,.71,oak)
 chair(x+.71,y+(.70 if y<6 else .32),z,-pi/2,moss)
 pot(x+.16,y+.14,z+.76,.65,clay)
 B(x+.23,y+.30,z+.757,.205,.26,.02,linen)
 cyl(x+.20,y+length-.14,z+.76,.08,.025,dark)
 cyl(x+.2,y+length-.14,z+.78,.008,.34,brass)
 cyl(x+.2,y+length-.14,z+1.08,.107,.115,dark,.038)
def bed(x,y,w,d,m,flip=False):
 B(x,y,F+.05,w,d,.26,oak,.028);B(x,y,F+.29,w,d,.17,white,.06)
 B(x+.01,y-.018,F+.405,w-.02,d+.036,.14,linen,.067)
 B(x+.02 if not flip else x+w-.65,y+.10,F+.525,.61,d-.2,.16,wall,.077).rotation_euler.z=.05
 B(x+.65 if not flip else x+.01,y-.031,F+.44,w-.66,d+.062,.17,m,.084)
 B(x+.75 if not flip else x+w-.96,y-.04,F+.55,.24,d+.08,.085,m,.04)
 B(x if not flip else x+w-.05,y,F+.07,.05,d,.81,oak,.02)
def closet(y,sg):
 B(6.51,y+(.0 if sg>0 else .033),F,1.5,.567,2.68,wood)
 for i in range(2):
  t=y+(.56 if sg>0 else 0)
  B(6.52+i*.74,t,F+.05,.732,.04,2.59,oak)
  B(6.59+i*1.30,t+sg*.032,F+.7,.018,.04,.86,dark)
def upper():
 floor(1.02,4.25,F,4.14,3.57);floor(1.02,3.77,F,1.82,.48);floor(5.16,3.10,F,3.2,6.52)
 B(1.02,4.25,H,4.14,6.85,.3);B(1.02,3.77,H,1.82,.48,.3);B(4.96,3.10,H,3.40,6.52,.3)
 B(4.96,3.10,F,.20,1.35,2.8);B(5.04,4.45,F,.12,5.09,2.8)
 for x,y,w,d in [(5.16,6.30,3,.12),(1.22,6.2,2.82,.12),(3.92,5.37,.12,2.45),(3.92,5.37,1.12,.12),(1.22,7.82,2.70,.12),(1.02,3.77,1.82,.20),(2.64,3.77,.20,.68)]:B(x,y,F,w,d,2.8)
 for x,y,w,d in [(5.16,3.10,.6,.2),(7.56,3.10,.8,.2),(8.16,3.1,.2,4.23 if A else 6.52),(2.84,4.25,.40,.20),(4.74,4.25,.30,.20),(1.02,3.97,.20,2.96),(1.02,7.33,.20,3.77)]:B(x,y,F,w,d,2.8)
 def window(x,y,w,side=False):
  for z,h in [(F,1),(F+2.45,.35)]:
   if side:B(x-.10,y,z,.20,w,h)
   else:B(x,y-.1,z,w,.2,h)
  win(x,y,F+1,w,1.45,2,side,True)
  light((x-.17,y+w/2,F+1.7) if side else (x+w/2,y+(.17 if y<6 else -.17),F+1.8),(6.60,4.8 if y<6 else 7.8,F+.6),105,1.4,(.88,.94,1))
 window(5.76,3.20,1.80)
 if A:
  window(8.26,7.33,1.8,True);B(8.16,9.13,F,.2,.29,2.8);B(5.04,9.42,F,3.32,.12,2.8)
 else:
  window(5.76,9.52,1.8);B(5.04,9.42,F,.72,.2,2.8);B(7.56,9.42,F,.8,.2,2.8)
 for y in (5.46,6.46):door(5.1,y,F,.8,True)
 for y in [4.83,7.92]:
  spots(6.52,y,H,115);carpet(5.76,y-.77,F,1.97,1.54)
 bed(6.10,3.52,1.96,.93,moss,True);closet(5.70,-1);desk(5.16,4.14,F,1.02)
 frame(5.164,4.31,F+1.21,.61,.82,True)
 B(8.124,3.32,F,.036,2.32,.095,oak)
 if A:
  bed(5.28,8.41,1.96,.93,sky);frame(5.75,9.415,F+1.02,.99,.83)
  B(5.16,7.87,F+.71,.93,.47,.05,oak);B(5.16,7.87,F,.04,.47,.71,oak);B(6.05,7.87,F,.04,.47,.71,oak)
  chair(5.62,7.64,F,pi);pot(5.33,8.10,F+.76,.65)
 else:
  bed(6.10,8.27,1.96,.93,sky,True);desk(5.16,7.56,F,1.02);frame(5.164,7.77,F+1.19,.60,.77,True)
 closet(6.42,1)
 # Estudio y biblioteca
 B(3.24,4.25,F+2.2,1.50,.20,.6);win(3.24,4.35,F,1.5,2.20)
 door(4.19,5.43,F,.8);B(1.22,6.17,F,2.7,.03,2.74,wood)
 panels(1.23,5.90,F+.06,2.68,.055,.72,6)
 for i in range(5):
  z=F+.78+i*.39;B(1.22,5.90,z,2.7,.30,.034,oak);B(1.24,5.913,z-.005,2.66,.009,.01,led)
  for j in range(3):
   x=1.23+j*.895
   B(x,5.90,z,.028,.30,.4,oak)
   if (i+j)%3==1:vase(x+.31,5.995,z+.035,1.1,cream);vase(x+.56,6,z+.035,.71,clay)
   elif (i+j)%4==0:pot(x+.6,6,z+.036,.68)
   else:books(x+.06,5.93,z+.035,14)
  light((2.60,5.82,z+.36),(2.60,6,z),5,1.7,(1,.6,.28))
 B(1.22,4.16,F+.72,.60,1.55,.05,oak,.012)
 for y in (4.18,5.63):B(1.26,y,F,.52,.05,.72,dark)
 B(1.40,4.51,F+.88,.055,.85,.37,dark,.019);B(1.455,4.52,F+.89,.006,.83,.35,black)
 B(1.40,4.91,F+.76,.04,.04,.30,dark);B(1.59,4.71,F+.78,.14,.45,.019,dark)
 chair(2.07,4.88,F,-pi/2,dark);pot(1.43,4.33,F+.77,.88)
 spots(2.60,5.20,H,98);light((3.95,4.52,F+1.45),(1.7,5.7,F+1),88,1.5)
 # Baño PA
 B(1.02,6.93,F,.20,.4,1.17);B(1.02,6.93,F+2.17,.20,.4,.63);win(1.12,6.93,F+1.17,.40,1,1,True)
 B(1.22,6.93,F+1.17,.007,.40,1,white)
 door(3.98,6.36,F,.80,True)
 bath(1.22,6.32,F)
exec((root/'sanitarios.py').read_text())
upper()
cam('dorm2',(5.46,6.04,4.55),(6.32,4.31,4.19),17)
cam('dorm3',(5.46,6.62,4.6),(6.59,8.46,4.22),17)
cam('oficina',(4.10,4.68,4.62),(1.88,5.42,4.46),17)
cam('bano-pa',(3.855,6.65,4.58),(1.72,7.28,4.34),16)
for module in ('privado','social','exterior','finish'):
 if (root/(module+'.py')).exists():exec((root/(module+'.py')).read_text())
