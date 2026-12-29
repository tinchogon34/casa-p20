from pathlib import Path
import tempfile
out=Path(tempfile.mkdtemp(prefix='p20-fachadas-'))
print('Renders',out)
__file__=str(Path(__file__).resolve().parents[1]/'galeria/modelo.py')
exec(Path(__file__).read_text().split('def trees()')[0].replace('light((5,8,9),(0,0,0),3.3','light((-8,-5,7),(0,0,0),5.1').replace('d.angle=.12','d.angle=.035'))
F=3.2
s.render.resolution_y=int(size*.536)
s.cycles.use_denoising=False
s.world.use_nodes=True
bg=s.world.node_tree.nodes.get('Background')
bg.inputs[0].default_value=(.47,.69,1,1);bg.inputs[1].default_value=0.94
s.view_settings.exposure=-.39
# Site and porch
ext=(root/'exterior.py').read_text()
exec(ext[:ext.index('for x,w in [(1.02')])
exec(ext[ext.index('B(3.10,3.9,2.73'):ext.index('# Balcón')])
exec(ext[ext.index('# Cochera'):ext.index('# Galería')])
B(-60,-1,-.25,120,55,.102,grass)
B(9.1,7.5,-.1,2.8,.2,3.28,trav)
B(3.1,5.52,0,2,.20,2.80,trav)
B(3.575,5.46,0,1.20,.055,2.38,dark)
for i in range(9):B(3.60+i*1.15/9,5.44,0,1.15/9-.003,.02,2.34,oak)
B(4.645,5.38,.54,.035,.07,1.39,dark)
B(3.10,3.9,2.8,2,2,.4)
B(1.02,3.90,-.15,2.08,1.8,3.35,stone2)
B(5.1,3.90,-.15,1.26,2.1,2.95,stone2)
B(7.86,3.90,-.15,1.24,3.7,2.95,stone2)
B(5.1,3.9,2.8,4,3.7,.4)
B(6.36,3.9,-.15,1.5,.20,1.35,stone2);B(6.36,3.9,2,1.5,.2,.8,stone2)
B(6.36,5.87,0,1.5,.2,2.8,oak)
win(6.36,4,1.2,1.5,.8)
B(6.36,4.22,1.91,1.5,.11,.03,led)
B(6.36,4.83,1.57,1.5,.08,.05,oak)
for i in range(6):cyl(6.53+i*.183,4.82,1.62,.053,R(.12,.25),pick([clay,cream,steel]))
# ashlar
stones=[mat(c,(4,5,26)) for c in ['bda988','bfaa91','d0bca6','d2b99d','b9a891','cab495']]
for lo,hi in [(1.02,3.10),(5.10,9.1)]:
 for j in range(12 if lo<3 else 10):
  z=-.13+j*.265
  if lo>3 and j==8:z=2.
  end=min(3.07 if lo<3 else 2.52,-.13+(j+1)*.265)
  if j==4 and lo>3:end=1.20
  for x,u in ([(lo,6.36),(7.86,hi)] if lo>3 and 5<=j<=7 else [(lo,hi)]):
   while x<u-.01:
    w=R(.37,.79)
    if u-x-w<.23:w=u-x
    d=R(.02,.039)
    B(x,3.90-d,z,w-.006,d+.001,end-z-.006,pick(stones),.005);x+=w
# PA
frontY=3.90 if A else 4.70
B(1.02,frontY,6,3.74,11.1-frontY,.45)
B(4.76,3.9,6,3.4,6.52,.45)
for x,y,w in [(1.02,frontY,3.74),(4.76,3.90,3.4)]:
 B(x,y,6.45,w,.2,.025,trav)
 B(x,y+.2,F,.20,5.5,2.8)
 B(x,y+3.54,F,w,.15,2.80,cream)
 B(x,y+.2,F,w,3.34,.04,oak)
B(7.96,4.10,F,.20,6.3,2.8)
def opening(x,y,w,x1,x2,sill):
 B(x,y,F,x1-x,.2,2.8);B(x2,y,F,x+w-x2,.20,2.8)
 if sill:B(x1,y,F,x2-x1,.2,sill)
 head=2.40 if sill else 2.45
 B(x1,y,F+head,x2-x1,.20,2.80-head)
 win(x1,y+.1,F+sill,x2-x1,head-sill)
opening(4.76,3.9,3.4,5.56,7.36,1.20)
for x,y,w in [(5.56,4.23,1.8),(2.13,4.23,1.80) if A else (1.94,5.04,2.20)]:
 for i in range(72):
  if x<2 and 13<i<59:continue
  B(x+i*w/72,y+.032*sin(i*1.06),F+.02,w/72+.004,.035,2.63,linen,.012)
B(1.22,6.58,3.2,2.5,.3,2.8,wood)
for i in range(6):
 B(1.22,6.57,3.96+i*.37,2.5,.04,.32,black)
 for j in range(22):B(1.26+j*.10,6.55,3.96+i*.37,.076,.05,R(.16,.3),pick(colors))
 B(1.22,6.535,4.25+i*.37,2.5,.035,.008,led)
light((2.60,5.56,5.62),(2.7,6.5,4),27,1.3)
light((4.11,3.7,2.45),(4.2,5.5,1.33),29,1.65)
light((11.8,4.44,2.74),(11.8,3,0),40,2.8)
# garden
B(5.25,3.31,-.14,3.54,.51,.47,fascia,.012)
B(1.16,3.37,-.14,1.75,.43,.36,fascia,.012)
import math
def tuft(x,y,z,k):
 for m in greens[:3]:
  vs=[];fs=[]
  for _ in range(40):
   a=R(0,6.29);h=R(.26,.56)*k;r=R(.08,.42)*k;w=.015*k
   i=len(vs)
   for t in (0,.6,1):
    for side in (-1,1):
     vs.append((r*t*cos(a)+side*w*(1-t)*sin(a),r*t*sin(a)-side*w*(1-t)*cos(a),h*t*(1.32-.45*t)))
   fs.extend([(i,i+1,i+3,i+2),(i+2,i+3,i+5)])
  shape(('blade',x,y,m),vs,fs,m,(x,y,z))
for x,y,z,n in [(5.41,3.55,.33,14),(1.33,3.54,.22,7),(.1,.67,-.14,12),(5.28,.66,-.14,15),(14.32,1.22,-.14,9)]:
 for i in range(n):tuft(x+i*.24,y+R(-.09,.09),z,R(.57,1.27))
for x,y in [(-.86,1.1),(16.55,4),(-1.3,8),(16.3,11),(14.5,15),(10,18)]:
 cyl(x,y,-.15,.143,5.8,wood,.062)
 for i in range(24):
  a=x+R(-2.3,2.3);v=y+R(-1.6,1.6);h=R(3.6,7)
  rod((x,y,2.2),(a,v,h),.039,wood)
  vs=[];fs=[]
  for _ in range(720):
   xx=R(-1,1);yy=R(-1,1);zz=R(-1,1)
   if xx**2+yy**2+zz**2>1:continue
   i=len(vs);q=R(-.1,.1)
   vs.extend([(xx,yy,zz),(xx+.09,yy+q,zz+.08),(xx+q,yy+.07,zz-.035)])
   fs.append((i,i+1,i+2))
  shape(('leaves',x,i,a),vs,fs,pick(greens),(a,v,h))
for i in range(67):
 x=-15+i*.61
 for j in range(4):ball(x,16+R(-.5,.5),R(.55,1.7),.76,.71,R(.9,1.9),pick(greens))
for x in (10.42,12.84):
 for sign in (-1,1):
  B(x+sign*.72-.15,3.011,.326,.30,.035,.128,black,.03)
  B(x+sign*.71-.143,2.989,.38,.29,.02,.019,steel)
  B(x+sign*.48-.075,3.066,.98,.15,.06,.04,steel)
 B(x-.8,3.018,.27,1.60,.065,.04,dark)
 B(x-.25,2.990,.47,.50,.021,.034,dark)
 B(x-.055,2.981,.69,.11,.03,.069,steel,.015)
for x in [9.55,11.62,13.55]: light((x,3.23,2.53),(x,5,1),12,.42)
B(3.11,5.4,.11,.35,.1,2.55,wood)
def variant(bal,roof=False):
 before=set(s.objects)
 if A:opening(1.02,frontY,3.74,2.13,3.93,1.20)
 else:opening(1.02,frontY,3.74,1.94,4.14,0)
 if bal:
  B(1.02,3.9,F,.18,.80,3.05 if roof else 3.25)
  if roof:B(1.02,3.9,6.25,3.74,.8,.20,mat("323337",None,.62,.18),.007)
  B(1.2,3.92,F,3.56,.018,1.09,glass)
  B(1.20,3.91,F+1.09,3.56,.035,.026,dark)
  B(1.20,3.91,F,3.56,.035,.046,dark)
  for i in (1,2):B(1.2+i*3.56/3,3.92,F,.009,.018,1.09,steel)
  B(1.20,3.90,3.18,3.56,.80,.02,deck)
 return set(s.objects)-before
variant(not A,not A)
cam=obj(b.data.cameras.new('Frente'),(8.85,-16,2));s.camera=cam
cam.rotation_euler.x=pi/2;cam.rotation_euler.z=.061;cam.data.lens=44;cam.data.shift_y=.066
name='frente-a' if A else 'frente-techo'
s.render.filepath=str(out/(name+'.png'))
b.ops.render.render(write_still=True)
