"""Exporta IFC4 de coordinación desde los mismos ejes publicados que usa el visor."""
from pathlib import Path
from collections import defaultdict
import json, uuid, math, zipfile
import ifcopenshell as ifc
import ifcopenshell.geom
import ifcopenshell.validate
root=Path(__file__).resolve().parent.parent/'visor'
data=json.loads((root/'redes-datos.js').read_text().split('=',1)[1].strip().rstrip(';'))
f=ifc.file(schema='IFC4')
f.header.file_description.description=('ViewDefinition [CoordinationView]', 'P20 R04 - COORDINACION SIN VISAR. NO EJECUTAR.')
f.header.file_name.name='Casa-P20-R04.ifc'
new=f.create_entity
def uid(name):return ifc.guid.compress(uuid.uuid5(uuid.NAMESPACE_URL,'casa-p20/redes/'+name).hex)
def point(p):return new('IfcCartesianPoint',tuple(map(float,p)))
def direction(p):return new('IfcDirection',tuple(map(float,p)))
def axis(p=(0,0,0),v=(0,0,1)):
 return new('IfcAxis2Placement3D',point(p),direction(v),direction((1,0,0) if not v[0] else (0,1,0)))
def place(p=(0,0,0),parent=None):return new('IfcLocalPlacement',parent,axis(p))
def obj(cls,name,**kw):return new('Ifc'+cls,GlobalId=uid(cls+name),Name=name,**kw)
ctx=new('IfcGeometricRepresentationContext',None,'Model',3,1e-6,axis())
units=new('IfcUnitAssignment',[new('IfcSIUnit',UnitType=u+'UNIT',Name=n) for u,n in [('LENGTH','METRE'),('AREA','SQUARE_METRE'),('VOLUME','CUBIC_METRE'),('PLANEANGLE','RADIAN')]])
project=obj('Project','P20 R04 | Coordinación preliminar',RepresentationContexts=[ctx],UnitsInContext=units)
site=obj('Site','Las Palmas | P20',ObjectPlacement=place(),CompositionType='ELEMENT')
building=obj('Building','Casa P20',ObjectPlacement=place(parent=site.ObjectPlacement),CompositionType='ELEMENT')
z0=[0.,3.35,6.25]
levels=[obj('BuildingStorey',s,ObjectPlacement=place((0,0,z),building.ObjectPlacement),Elevation=z,CompositionType='ELEMENT') for z,s in zip(z0,['PB y terreno','Planta alta','Cubierta'])]
for parent,children in [(project,[site]),(site,[building]),(building,levels)]:
 obj('RelAggregates','Partes '+parent.Name,RelatingObject=parent,RelatedObjects=children)
groups=defaultdict(list);located=defaultdict(list);styles={}
for k,(n,col) in dict(data['layers'],ARQ=['Muros de referencia','#a8b4b0']).items():
 rgb=new('IfcColourRgb',None,*[v/255 for v in bytes.fromhex(col[1:])])
 shade=new('IfcSurfaceStyleShading',rgb,.78 if k=='ARQ' else 0.)
 styles[k]=new('IfcSurfaceStyle',n,'BOTH',[shade])
def body(name,cls,l,p,depth,w,h=0,v=(0,0,1),props=None,pre='NOTDEFINED',level=None):
 i=level if level is not None else (2 if p[2]>=6.25 else 1 if p[2]>=3.35 else 0)
 profile=new('IfcRectangleProfileDef','AREA',None,None,float(w),float(h)) if h else new('IfcCircleProfileDef','AREA',None,None,w/2)
 solid=new('IfcExtrudedAreaSolid',profile,axis(v=v),direction((0,0,1)),float(depth))
 new('IfcStyledItem',solid,[styles[l]],None)
 rep=new('IfcShapeRepresentation',ctx,'Body','SweptSolid',[solid])
 shape=new('IfcProductDefinitionShape',None,None,[rep])
 placement=place((p[0],p[1],p[2]-z0[i]),levels[i].ObjectPlacement)
 o=obj(cls,name,Description='Eje propuesto. Medidas de símbolo. No ejecutar.',ObjectPlacement=placement,Representation=shape,Tag=name.split()[0],PredefinedType=pre)
 located[i].append(o)
 if l!='ARQ':groups[l].append(o)
 if props:
  entries=[]
  for key,val in dict(props,Estado='Coordinación R04 sin visar',Capa=l).items():
   x=new('IfcReal',float(val)) if isinstance(val,(float,int)) else new('IfcText',str(val))
   entries.append(new('IfcPropertySingleValue',key,None,x,None))
  ps=new('IfcPropertySet',uid('set'+name),None,'P20_Redes',None,entries)
  obj('RelDefinesByProperties','Propiedades '+name,RelatedObjects=[o],RelatingPropertyDefinition=ps)
for n,w in enumerate(data['walls']):
 k=0
 def wall(a,b,z,t):
  global k
  if b-a<.001 or t-z<.001:return
  k+=1;along=w['dir']=='x';c=w['c'];u=(a+b)/2
  body('W%03d.%02d'%(n,k),'Wall','ARQ',(u,c,z) if along else (c,u,z),t-z,b-a if along else w['t'],w['t'] if along else b-a)
 prev=w['a']
 for a,b,z,t,*_ in w['ops']:
  wall(prev,a,w['z1'],w['z2']);wall(a,b,w['z1'],z);wall(a,b,t,w['z2']);prev=b
 wall(prev,w['b'],w['z1'],w['z2'])
for i,rects in enumerate(data['floors'][:2]):
 for j,(a,b,c,d) in enumerate(rects):
  body('Piso %d.%d'%(i,j),'Slab','ARQ',((a+c)/2,(b+d)/2,[0.,3.17][i]),[.15,.18][i],c-a,d-b,pre='FLOOR',level=i)
for e in data['edges'].values():
 a,b=e['a'],e['b'];v=tuple((j-i)/e['m'] for i,j in zip(a,b));l=e['layer']
 cat='CableCarrierSegment' if e.get('bore') or l=='PAT' else 'Column' if l=='EST' else 'PipeSegment'
 props={'Via':e['code'],'Destinos':' '.join(e['to']),'Longitud_m':e['m'],'XYZ_A_m':str(a),'XYZ_B_m':str(b),'Alertas':', '.join(e['flags']) or 'Revisar en proyecto','Cable':e['wire']}
 if e.get('bore'):props.update(Diametro_interior_ensayo_mm=e['bore'],Ocupacion_pct=e['fill'],Cantidad=e['qty'],Seccion_ensayo_mm2=e['sec'])
 body(e['id']+' '+e['code'],cat,l,a,e['m'],.12 if l=='EST' else .036,v=v,props=props,pre='CONDUITSEGMENT' if cat=='CableCarrierSegment' else 'NOTDEFINED')
for j in data['boxes']:
 p=j['p'];l=data['edges'][j['edges'][0]]['layer']
 body(j['id']+' '+j['code'],'JunctionBox',l,(p[0],p[1],p[2]-.045),.09,.09,.09,props={'Tipo':j['kind'],'Tramos':' '.join(j['edges'])})
for r in data['routes']:
 if r['layer']=='EST':continue
 p=r['path'][-1];i=r['id']
 cat='ElectricDistributionBoard' if i in ['R1','R2'] else 'Outlet' if i.startswith('T') else 'BuildingElementProxy'
 body(i+' '+r['code']+' '+r['zone'],cat,r['layer'],(p[0],p[1],p[2]-.06),.12,.12,.12,props={'Destino':i,'Lamina':r['sheet'],'Origen':r['origin'],'Uso':r['note'],'Tramos':' '.join(r['edges']),'Registros':' '.join(r.get('boxes',[]))},level=r['level']-1)
for i,objects in located.items():
 obj('RelContainedInSpatialStructure','Nivel '+str(i),RelatedElements=objects,RelatingStructure=levels[i])
for l,objects in groups.items():
 name=data['layers'][l][0]
 system=obj('Group' if l=='EST' else 'DistributionSystem',name)
 obj('RelAssignsToGroup','Red '+name,RelatedObjects=objects,RelatingGroup=system)
path=root/'descargas'/'Casa-P20-R04.ifc'
f.write(str(path))
g=ifc.open(str(path));log=ifcopenshell.validate.json_logger()
ifcopenshell.validate.validate(g,log)
assert not log.statements,str(log.statements[:2])[:600]
settings=ifc.geom.settings()
settings.set(settings.USE_WORLD_COORDS,True)
count=0
for o in g.by_type('IfcElement'):
 shape=ifc.geom.create_shape(settings,o)
 assert len(shape.geometry.verts)>0
 if o.Tag in data['edges']:
  e=data['edges'][o.Tag];verts=shape.geometry.verts
  for k,(a,b) in enumerate(zip(e['a'],e['b'])):
   if a!=b:assert abs(min(verts[k::3])-min(a,b))<.0001 and abs(max(verts[k::3])-max(a,b))<.0001
  count+=1
assert count==len(data['edges'])
print('IFC4 validado',len(g.by_type('IfcElement')),'elementos y',count,'ejes')
with zipfile.ZipFile(path.with_suffix('.ifczip'),'w',zipfile.ZIP_DEFLATED) as z:z.write(path,path.name)
path.unlink()
