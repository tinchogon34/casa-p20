"""node exportar.cjs && blender -b -t 2 -P fotografia.py -- 1200 18 jardin frente living"""
import bpy as b, json, sys, math, random
from mathutils import Vector
from pathlib import Path
random.seed(8)
args=sys.argv[sys.argv.index('--')+1:]
out=Path('/tmp/p20');out.mkdir(exist_ok=True)
b.ops.wm.read_factory_settings(use_empty=True)
s=b.context.scene
s.render.engine='CYCLES'
s.cycles.samples=int(args[1])
s.cycles.use_denoising=False
s.cycles.max_bounces=5
s.cycles.transparent_max_bounces=12
s.cycles.sample_clamp_indirect=4
s.render.resolution_x=int(args[0]);s.render.resolution_y=int(args[0])*9//16
s.render.resolution_percentage=100
s.render.image_settings.file_format='PNG'
s.view_settings.view_transform='AgX'
s.view_settings.look='AgX - Medium High Contrast'
def mat(name,col):
 m=b.data.materials.new(name);m.use_nodes=True
 n=m.node_tree.nodes;link=m.node_tree.links.new
 bs=n.get('Principled BSDF')
 def node(k):return n.new('ShaderNode'+k)
 def color(c):return tuple(c)+(1,)
 def noise(scale,vec):
  t=node('TexNoise');t.inputs['Scale'].default_value=scale;t.inputs['Detail'].default_value=4
  link(vec,t.inputs[0]);return t.outputs[0]
 def bump(x,strength,dist):
  t=node('Bump');t.inputs['Strength'].default_value=strength;t.inputs['Distance'].default_value=dist
  link(x,t.inputs['Height']);link(t.outputs[0],bs.inputs['Normal'])
 bs.inputs['Base Color'].default_value=color(col)
 vec=node('TexCoord').outputs['Object']
 scale=42
 if name in ['glass','rail']:
  m.surface_render_method='DITHERED'
  g=node('BsdfGlass');g.inputs['Roughness'].default_value=.013
  transparent=node('BsdfTransparent')
  fres=node('Fresnel');fres.inputs[0].default_value=1.62
  mix=node('MixShader');link(fres.outputs[0],mix.inputs[0]);link(transparent.outputs[0],mix.inputs[1]);link(g.outputs[0],mix.inputs[2])
  link(mix.outputs[0],n.get('Material Output').inputs[0]);return m
 if name=='water':
  bs.inputs['Base Color'].default_value=(.014,.28,.33,1)
  bs.inputs['Roughness'].default_value=.045;bs.inputs['IOR'].default_value=1.335
  bump(noise(7,vec),.42,.016);return m
 if name in ['led','matfedf9e']:
  bs.inputs['Emission Color'].default_value=(1,.57,.27,1);bs.inputs['Emission Strength'].default_value=6
 if name in ['aber','metal','satin','mat23333e','screen','mat577080','matedece6','anth','steel']:
  bs.inputs['Metallic'].default_value=.52;bs.inputs['Roughness'].default_value=.22 if name!='screen' else .09
  return m
 if name in ['grass','hedge','matfefefe','leafA','olive','vine']:
  col=(.065,.115,.024) if name!='grass' else (.17,.265,.07);scale=19
 if name in ['wood','oak','slat','deck','door','extDoor','tread','perg']:
  mapping=node('VectorMath');mapping.operation='MULTIPLY';link(vec,mapping.inputs[0]);mapping.inputs[1].default_value=(9,8,.32) if name in ['slat','door','extDoor'] else (.22,8,6)
  vec=mapping.outputs[0];scale=5;col=(.32,.132,.054)
 if name in ['linen','bed','sage','rug','sofa']:scale=220
 if name in ['rev','int','white']:scale=145
 a=noise(scale,vec)
 ramp=node('ValToRGB');link(a,ramp.inputs[0])
 ramp.color_ramp.elements[0].color=color([x*(.66 if name in ['rev','int'] else .23) for x in col]);ramp.color_ramp.elements[1].color=color([x*1.14 for x in col])
 link(ramp.outputs[0],bs.inputs[0]);bump(a,.32,.004)
 if name in ['piedra','pisoInt','pisoExt','walk']:
  rock=name=='piedra'
  if rock:
   sep=node('SeparateXYZ');link(vec,sep.inputs[0]);add=node('Math');add.operation='ADD';link(sep.outputs[0],add.inputs[0]);link(sep.outputs[1],add.inputs[1])
   combine=node('CombineXYZ');link(add.outputs[0],combine.inputs[0]);link(sep.outputs[2],combine.inputs[1]);vec=combine.outputs[0]
  t=node('TexBrick');link(vec,t.inputs['Vector'])
  for k,value in {'Scale':1,'Brick Width':.44 if rock else .9,'Row Height':.102 if rock else .9,'Mortar Size':.0025 if rock else .001,'Mortar Smooth':.8,'Color1':(.13,.094,.06,1) if rock else (.41,.38,.34,1),'Color2':(.45,.354,.26,1) if rock else (.51,.48,.44,1),'Mortar':(.1,.09,.075,1)}.items():t.inputs[k].default_value=value
  if not rock:t.offset=0
  mult=node('MixRGB');mult.blend_type='MULTIPLY';mult.inputs[0].default_value=.8 if rock else .24;link(t.outputs[0],mult.inputs[1]);link(a,mult.inputs[2]);link(mult.outputs[0],bs.inputs[0])
  bump(mult.outputs[0],.55,.034 if rock else .003)
 return m
def obj(name,v,f,m):
 mesh=b.data.meshes.new(name);mesh.from_pydata(v,[],f);mesh.materials.append(m)
 ob=b.data.objects.new(name,mesh);s.collection.objects.link(ob);return ob
for name,g in json.load(open('/tmp/casa.json')).items():
 if name=='matfefefe':continue
 ob=obj(name,g['v'],g['f'],mat(name,g['color']))
 if name in ['glass','rail']:ob.visible_shadow=False
 if name in ['sage','linen','ceramic','oak','satin','bed']:
  for p in ob.data.polygons:p.use_smooth=True
obj('tierra',[(-200,-200,-.1),(200,-200,-.1),(200,200,-.1),(-200,200,-.1)],[(0,1,2,3)],mat('grass',[.06,.1,.03]))
obj('calle',[(-80,-14,-.03),(80,-14,-.03),(80,-4,-.03),(-80,-4,-.03)],[(0,1,2,3)],mat('road',[.11,.11,.12]))
# Vegetación con hojas independientes
r=random.uniform
for j,col in enumerate([(.12,.21,.038),(.21,.25,.065),(.054,.104,.019)]):
 v=[];f=[]
 def leaf(x,y,z,l):
  a=r(0,6.28);dx=l*math.cos(a);dy=l*math.sin(a);h=r(-.5,1)*l;k=len(v)
  v.extend([(x,y,z),(x+dx*.55+dy*.28,y+dy*.55-dx*.28,z+h*.5+.008),(x+dx,y+dy,z+h),(x+dx*.55-dy*.28,y+dy*.55+dx*.28,z+h*.5)])
  f.append((k,k+1,k+2));f.append((k,k+2,k+3))
 for x,y,h,w in [(3.2,26.7,4,2.25),(13.87,27.04,3,1.58)]+[(i,34,3,3.5) for i in range(-5,24,5)]+[(i,-16,3,3.6) for i in range(-12,32,6)]:
  for k in range(90):
   a=r(0,6.28);q=r(.3,1);p=r(-1.1,1.4)
   X=x+w*q*math.cos(a)*math.cos(p);Y=y+w*q*math.sin(a)*math.cos(p);Z=h+w*q*math.sin(p)
   for i in range(32):leaf(X+r(-.35,.35),Y+r(-.35,.35),Z+r(-.4,.4),r(.09,.22))
 for i in range(12500):
  x=random.choice([r(.5,2.85),r(14.48,16.7),r(5,8.8)])
  y=r(.64,2.9) if x<3 or x>14 else r(3.28,3.93)
  z=.05+(.5 if 4<x<10 else 0)+.38*abs(math.sin(x*3))*r(.3,1)
  leaf(x,y,z,r(.06,.19))
 obj('hojas',v,f,mat('vegetal',col))
world=b.data.worlds.new('Mendoza');s.world=world;world.use_nodes=True
sky=world.node_tree.nodes.new('ShaderNodeTexSky');sky.sky_type='NISHITA';sky.altitude=800;sky.sun_size=.035
bg=world.node_tree.nodes.get('Background');world.node_tree.links.new(sky.outputs[0],bg.inputs[0])
def light(x,y,z,p,size):
 data=b.data.lights.new('luz','POINT');data.energy=p;data.shadow_soft_size=size;data.color=(1,.59,.31)
 ob=b.data.objects.new('luz',data);s.collection.objects.link(ob);ob.location=(x,y,z)
for x,y,z in [(5,9.1,4.24),(8.95,9.32,2),(10,13,2.7),(4,5.9,2.6),(3,18.6,2.7),(7,5.6,5.8),(3.7,3.7,2.7),(11,4.4,2.62),(3.9,12.2,2.9),(8,9.7,5.6),(4,5,5.7),(7.2,5.5,2.58)]:light(x,y,z,90,.32)
for x,y in [(1.8,3.38),(5.33,3.24),(8.42,3.17),(13.4,3.24),(5.2,16),(10.14,18.5),(12.68,14.4)]:light(x,y,.45,32,.18)
cam=b.data.objects.new('cam',b.data.cameras.new('cam'));s.collection.objects.link(cam);s.camera=cam
shots={'jardin':((11.8,28.5,1.55),(6.9,13.3,1.55),30,17,2.25,-2.55),'frente':((13,-12.45,1.54),(7.4,4.4,1.54),29,-2,3.6,1.15),'living':((7.49,7.96,1.49),(4.65,10.56,1.49),20,18,1,-.82),'suite':((4.66,19.72,1.52),(2.66,17.5,1.22),20,17,1,-2.35),'galeria':((10.9,15.04,1.48),(6.9,12.9,1.42),20,9,1.5,-1.3)}
shots.update(aerea=((27,-9,17),(7,12,1.4),40,29,1.6,-3.05),pileta=((15.3,26.91,1.73),(6.4,15.2,2.33),24,13,2.15,-2.45))
for key in args[2:]:
 loc,target,lens,alt,az,ex=shots[key];cam.location=loc;cam.data.lens=lens;cam.data.shift_y=.09 if key in ['jardin','frente'] else .02
 cam.rotation_euler=(Vector(target)-cam.location).to_track_quat('-Z','Y').to_euler()
 sky.sun_elevation=math.radians(alt);sky.sun_rotation=az;s.view_settings.exposure=ex
 s.render.filepath=str(out/(key+'.png'));b.ops.render.render(write_still=True)
