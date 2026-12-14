"""R04. Modelo de coordinación en metros. Ejes x, fondo, altura sobre cero local."""
from datos import *
from collections import defaultdict
from itertools import pairwise
from math import dist
dest=here.parent/'visor'
layers={
 'AL':['Alimentación','#af4335'],'L':['Iluminación','#bc7307'],'T':['Tomacorrientes','#007766'],
 'F':['Equipos y motores','#c64a37'],'VE':['Dos vehículos','#b3336e'],'RED':['Datos y fibra','#285bb3'],
 'CTRL':['Domótica y seguridad','#8248b9'],'AC':['Climatización','#0786ac'],'PAT':['Puesta a tierra','#728013'],
 'RES':['Reservas y solar','#846138'],'AF':['Agua fría','#1668c0'],'ACS':['Agua caliente','#d75530'],
 'SAN':['Efluentes y ventilación','#804029'],'PLU':['Pluviales','#088885'],'RIE':['Riego','#348331'],
 'PIL':['Pileta','#146c83'],'GAS':['Gas alternativo','#c38713'],'EST':['Estructura de referencia','#626379']}
routes=[]
circs={c['code']:c for c in C}
def xyz(p):
 i=p['id'];l=p['level'];k=p['kind'];floor=[0,.15,3.35,6.25][l]
 h={'T':.35,'E':.6,'A':2.25,'L':2.68,'R':1.45,'D':1.15}[k]
 if i in 'T4 T5 T6 T7 T8 T17 T20 T29 T30 T35 T48 T49 E6 E9 E20'.split():h=1.1
 if i in 'D2 D4 D7 D9 D13 D15 D21 D24 D27 D30 D32 D33 D34 E5 E17 E18 E19'.split():h=2.55
 if i in 'D6 D12 D22 D23 D25 D26 D28 D29 D5 D10'.split():h=.4
 if i in 'L2 L24 L25'.split():h=.52
 if i=='L9':h=4.15
 if i=='L31':h=.45
 if l==3:h=.32
 if i=='R7':h=-.35
 return (p['x'],p['y'],round(floor+h,3))
Q={i:xyz(p) for i,p in byid.items()}
def add(code,layer,source,id,via=(),note='',level=None,zone='',bundle=None):
 a=Q[source] if isinstance(source,str) else source
 chain=[a]
 for b in [*via,Q[id]]:
  # Tramos ortogonales. Las conexiones de instalaciones no implican pases autorizados.
  for j in (0,1,2):
   c=list(chain[-1]);c[j]=b[j]
   if tuple(c)!=chain[-1]:chain.append(tuple(c))
 p=byid.get(id,{})
 routes.append(dict(code=code,layer=layer,origin=source if isinstance(source,str) else 'Inicio',id=id,
  level=level or p.get('level',1),zone=zone or p.get('name',''),note=note or p.get('note',''),
  path=chain,length=round(sum(dist(a,b) for a,b in pairwise(chain)),3),bundle=bundle or code))
def rise(p,z):return (*p[:2],z)
def via(hub,id,signal=False):
 a=Q[hub];x,y,z=Q[id];l=byid.get(id,{}).get('level',1)
 r=hub=='R2';h=(5.79 if r else 2.93)-(.14 if signal else 0)
 u,v=(5.80,6.53) if signal else (6.09,6.51)
 if id in 'T1 T18 T28 T29 T32 T33 E10 E11 E12 E16 L2 L21 L22 L24 L25 D17 D18 D19 D35'.split():
  # Paso exterior de ensayo en bandas laterales, evitando el vaso.
  h=-.48 if signal else -.62
  trunk=14.36 if x>9 else 3.62 if y>10 else a[0]
  if y>20:trunk=14.36
  return [rise(a,h),(trunk,a[1],h),(trunk,y,h)]
 b=[rise(a,h)]
 if (l>1 and not r and y<=11) or l==3:
  h=(6.46 if l==3 else 5.79)-(.14 if signal else 0)
  b.extend([(u,v,b[-1][2]),(u,v,h)])
 if l==2 and y>11:
  h=3.28 if not signal else 3.23
  b.extend([(u,v,b[-1][2]),(u,v,h),(7.35,v,h),(7.35,y,h)])
 elif l==1 and y>10.95 and x<5.2:
  b.extend([(4.24,7.98,h),(3.38,7.98,h),(3.38,y,h)])
 elif l==1 and y>=8.3 and x<6:
  b.extend([(3.4,7.96,h),(3.4,y,h)])
 elif l==1 and y>11 and x>=5.2:
  b.extend([(8.94,7.68,h),(8.94,y,h)])
 elif l==2 and y>=8:
  b.extend([(7.35,7.5,h),(7.35,y,h)])
 elif l==1 and y<5.2 and 3<x<4.8 and a[1]>5.26:
  b.append((x,5.26,h))
 b.append((x,y,h))
 return b
for src,id,code,layer,via0 in [
 ('R6','R1','AG','AL',[(8.86,3.02,-.62),(6.18,5.99,-.62)]),
 ('R1','R2','AS','AL',[(6.18,5.99,2.93),(6.09,6.51,2.93),(6.09,6.51,4.8),(6.81,7.32,4.8)]),
 ('R1','R7','PAT','PAT',[(6.18,5.99,-.65),(7.98,1.02,-.65)]),
 ('R1','R3','FV','RES',via('R1','R3')),('R1','R5','VERT','RES',via('R1','R5')),
 ('D35','D3','FT','RED',[(8.41,.5,-.48),(5.3,4.8,-.48)])]:
 add(code,layer,src,id,via0)
for c in C:
 k=c['code'];hub='R2' if c['board']=='TS' else 'R1'
 for id in c['ids']:
  if k.startswith('AC'):
   if int(id[1:])<6:continue
   add(k,'AC',hub,id,via(hub,'E13')+[Q['E13']],note='Alimentación de banco vía E13. '+byid[id]['note']);continue
  layer='VE' if k in ['F09','F16'] else {'I':'L','T':'T'}.get(k[0],'F')
  add(k,layer,hub,id,via(hub,id))
# Los cinco interiores son enlaces de fabricante, no cinco circuitos independientes.
for j,bank in enumerate([6,7,7,8,8],1):
 id='A'+str(j);x,y,z=Q[id];h=2.83 if j<3 else 5.71
 add('FR'+str(j),'AC','A'+str(bank),id,[(6.38,6.5,6.57),(6.38,6.5,h),*(([(3.35,6.5,h),(3.35,y,h)]) if j==2 else []),(x,y,h)],note='Par frigorífico y enlace según fabricante. '+byid[id]['note'])
 drain='CD'+str(j);Q[drain]=(x,y,.05 if j<3 else 3.28)
 add('COND','AC',id,drain,note='Reserva de bajada de condensado. Falta receptor, pendiente y acceso de limpieza.',level=byid[id]['level'],zone=byid[id]['name'],bundle=drain)
for i,p in byid.items():
 if p['kind']!='D' or i in ['D3','D35','D32','D33']:continue
 k=p['signal'];hub='D36' if i in ['D37','D38'] else 'D3'
 add(k,k,hub,i,via(hub,i,True),bundle=k+i,note=('Señal separada. ' if i in ['D7','D9','D13','D24','D27','D30'] else '')+p['note'])
for i in ['D32','D33','R4','E13','R6']:
 add('REF','CTRL' if i[0]=='D' else 'RES' if i=='R4' else 'AC' if i=='E13' else 'AL',i,i)
# Mandos por ambiente. Reserva de control por cable independiente del circuito de iluminación.
for j,(x,y,l,lights) in enumerate([
 (4.41,5.36,1,'1 3'),(3.03,6.66,1,'4 5'),(2.85,5.08,1,'6'),(6.61,7.4,1,'7 8'),
 (4.08,7.84,1,'9 10'),(9.4,7.79,1,'11 12'),(3.28,13.15,1,'13 14'),(4.72,14.07,1,'15'),
 (2.76,14.28,1,'16'),(4.72,16.86,1,'17 18'),(8.96,11.21,1,'19 20 21 22 24 25'),
 (9.28,5.3,1,'23 2'),(2.78,6.79,2,'26'),(4.10,7.2,2,'27 4'),(4.26,6.49,2,'28'),
 (7.08,6.49,2,'29'),(7.29,7.89,2,'30 31'),(6.47,7.59,2,'32'),
 (1.64,17.04,1,'17 18'),(3.86,17.04,1,'17 18'),(6.58,5.3,1,'7')],1):
 id='K%02d'%j;Q[id]=(x,y,1.25 if l==1 else 4.45)
 byid[id]=dict(level=l,name='Mando '+id,note='Teclado local para '+', '.join('L'+k for k in lights.split())+'. Actuación en tablero y mando local a definir.')
 add('BUS','CTRL','D3',id,via('D3',id,True),bundle=id)
for j,i in enumerate(['T31','T33','D6','D12','D22','D25','D28','D15','D2','R3','D37','D38'],1):
 id='G%02d'%j;Q[id]=Q[i]
 add('GUIA','RES','D3',id,via('D3',i,True),note='Vía vacía independiente con guía hacia '+i+'. Sellar y rotular ambos extremos.',level=byid[i]['level'],zone=byid[i]['name'],bundle=id)
# H01–04 y G01. Proyecciones de coordinación. No implican diámetros, pendientes o tratamiento resueltos.
def route(k,src,id,b,via0,note,l=1):
 Q[id]=b;add(k,k,src,id,via0,note,l,layers[k][0])
Q.update(AP=(2.3,0,-.45),CR=(14.3,15,-.42),GN=(5.3,3.03,1),Z1=(11.5,28.2,-.8),BD=(2.6,22,-1.1))
route('AF','AP','CP',(6,1.55,-.45),[(2.3,1.9,-.45)],'Medición y reserva. Resolver 500 L del barrio frente a mínimo IPV de 850 L.')
route('AF','CP','PRES',(6.71,2.11,-.45),[],'Presurización indirecta junto a E11')
route('AF','PRES','ACS0',(4.53,12.39,1.2),[(6.71,3.1,-.45),(4.5,3.1,-.45),(4.5,12.39,-.45)],'Acumulación junto a E15')
for n,(x,y,name) in enumerate([(7.31,4.43,'Cocina'),(2.58,4.43,'Toilette'),(3.52,12.2,'Lavado'),(2.46,15.28,'Baño suite'),(2.0,16.26,'Ducha suite'),(1.55,4.17,'Lavatorio PA'),(1.53,5.81,'Bidet PA'),(1.45,6.56,'Ducha PA'),(1.55,5,'Inodoro PA'),(1.48,14.46,'Inodoro suite'),(1.48,15.26,'Bidet suite'),(1.48,4.65,'Inodoro PB')],1):
 l=2 if 6<=n<=9 else 1;up=l==2;h=3.56 if up else .72
 route('AF','PRES','AF'+str(n),(x,y,h),[(6.71,3.1,-.45),(4.5,3.1,-.45)]+([(4.5,5.25,-.45),(2.76,5.25,-.45),(2.76,5.25,3.23),(2.76,y,3.23)] if up else [(4.5,y,-.45)]),name,l)
 if n not in [9,10,12]:
  route('ACS','ACS0','ACs'+str(n),(x+.08,y,h),[(4.12,12.39,.34)]+([(4.12,5.54,.34),(2.63,5.54,.34),(2.63,5.54,3.25),(2.63,y,3.25)] if up else [(4.12,y,.34)]),name,l)
 route('SAN','BD','S'+str(n),(x,y,3.36 if up else .14),[(2.6,20.8,-1.1),(.67,20.8,-1.1)]+([(.67,5.7,-1.1),(2.21,5.7,-1.1),(2.21,5.7,3.19),(2.21,y,3.19)] if up else [(.67,y,-1.1)]),name+' · sentido de flujo hacia BD, perfil pendiente',l)
for j,(x,y,h) in enumerate([(2.5,5.36,6.8),(2.51,15.72,3.8),(7.18,4.59,6.8)],1):
 route('SAN','BD','V'+str(j),(x,y,h),[(2.6,20.8,-1.1),(.67,20.8,-1.1),(.67,y,-1.1)],'Ventilación a cubierta, validar remate y distancias',3)
for j,(x,y,h) in enumerate([(1.35,10.6,6.25),(8.5,10.6,6.25),(4.35,19.8,3.35),(12.1,14.1,3.4),(13.5,8,3.15)],1):
 route('PLU','Z1','BP'+str(j),(x,y,h),[(11.5,27,-.8),(14.8,27,-.8),(14.8,y,-.8)],'Bajada interior hacia infiltración Z1. Sin descarga a calle. Revisar cruces y capacidad.',3)
route('RIE','CR','BR',(14.46,18.1,-.42),[],'Bomba próxima a E10. Verificar alimentación de cisterna separada.')
for j,(x,y) in enumerate([(10,1.1),(4,26),(14.7,13)],1):
 route('RIE','BR','RG'+str(j),(x,y,-.38),[(15,18.1,-.38),(15,y,-.38)],'Sector de riego independiente')
for j,y in enumerate([21.4,24.6],1):
 route('PIL','E12','PI'+str(j),(12.8,y,-.55),[(13.49,10.08,-.55),(13.49,y,-.55)],'Corredor hidráulico '+('de filtrado' if j==1 else 'de retorno')+'. Definir bocas, caudal y protección antiatrapamiento.')
for j,(x,y) in enumerate([(7.47,6.31),(4.53,12.38)],1):
 route('GAS','GN','GN'+str(j),(x,y,.8),[(5.3,y,1)],'Sólo alternativa de factibilidad G01. Sin artefactos ni tubería definida.')
for j,(x,y,h) in enumerate([(8.95,14.35,3.4),(12.75,14.35,3.4),(12.75,11.15,3.4),(13.95,3.25,3.15),(13.95,8.4,3.15)],1):
 id='APO'+str(j);Q[id]=(x,y,0)
 route('EST',id,'P'+str(j),(x,y,h),[],'Apoyo en estudio S02. Sin sección ni fundación dimensionadas.')
add('REF','RED','D35','D35')
# Dividir en aristas atómicas en cada derivación de la misma vía.
def linekey(bundle,a,b):
 j,=[i for i in range(3) if a[i]!=b[i]]
 return bundle,j,*[a[i] for i in range(3) if i!=j]
limits=defaultdict(set)
for r in routes:
 for a,b in pairwise(r['path']):
  key=linekey(r['bundle'],a,b);j=key[1];limits[key].update([a[j],b[j]])
edges={};links=defaultdict(set)
for r in routes:
 ids=[];r['edges']=ids
 for a,b in pairwise(r['path']):
  key=linekey(r['bundle'],a,b);j=key[1];u,v=a[j],b[j]
  for low,high in pairwise(sorted((n for n in limits[key] if min(u,v)<=n<=max(u,v)),reverse=u>v)):
   p=list(a);p[j]=low;p=tuple(p);q=list(b);q[j]=high;q=tuple(q)
   k=(r['bundle'],*sorted([p,q]))
   if k not in edges:
    e=edges[k]=dict(id='Z%04d'%(len(edges)+1),code=r['code'],layer=r['layer'],a=p,b=q,m=round(dist(p,q),3),to=[],flags=[])
    for t in [p,q]:links[(r['bundle'],t)].add(e['id'])
   e=edges[k];ids.append(e['id']);e['to'].append(r['id'])
E={v['id']:v for v in edges.values()}
def spec(r):
 c=circs.get(r['code']);k=r['code'];i=r['id']
 # Diámetros exteriores de referencia sustituibles por catálogo y diámetro interior libre de ensayo.
 if c:
  s=c['S'];return ('F + N + PE',3,s,{1.5:3.2,2.5:3.9,4:4.5,6:5.3,10:6.6}[s])
 if k in ['AG','AS']:return ('R S T N PE*',5,25 if k=='AG' else 10,10 if k=='AG' else 6.6)
 if k=='RED':return ('Cat 6',2 if i in 'D6 D22 D25 D28'.split() else 1,0,6.6)
 if k=='FT':return ('Fibra',1,0,6)
 if k in ['BUS','CTRL']:return ('Señal*',1,0,6.6)
 if k in ['GUIA','FV','VERT']:return ('Guía',0,0,0)
 return ('Por definir',0,0,0)
for r in routes:
 new=spec(r);r['wire'],r['qty'],r['sec'],r['od']=new
 if new[1] or new[0]=='Guía':
  r['bore']=next(d for d in [16,20,25,32,40,50] if new[1]*(new[3]/d)**2<=.32 and (new[1] or d>=25))
  r['fill']=round(100*new[1]*(new[3]/r['bore'])**2,1)
 for i in r['edges']:
  for key in ['wire','qty','sec','od','bore','fill']:
   if key in r:E[i][key]=r[key]
# Cajas candidatas en uniones y quiebres. Numeración propia por ramal, también si coinciden ejes.
boxes={}
for r in routes:
 if not r.get('bore'):continue
 path=r['path'];current=path[0];bends=0;travel=0;r['boxes']=[]
 for n,i in enumerate(r['edges'][:-1]):
  edge=E[i];current=edge['b'] if edge['a']==current else edge['a']
  key=(r['bundle'],current);branching=len(links[key])>2
  travel+=edge['m'];nxt=E[r['edges'][n+1]]
  if linekey(r['bundle'],edge['a'],edge['b'])!=linekey(r['bundle'],nxt['a'],nxt['b']):bends+=1
  if not branching and bends<2 and travel+nxt['m']<=10:continue
  bends=0;travel=0
  if key not in boxes:
   boxes[key]=dict(id='J%03d'%(len(boxes)+1),code=r['code'],p=current,kind='Derivación' if branching else 'Paso',edges=sorted(links[key]))
  r['boxes'].append(boxes[key]['id'])
# Detección de incidencias geométricas por segmentos rectos.
def overlaps(e,lo,hi):
 return all(max(a,b)>=u and min(a,b)<=v for a,b,u,v in zip(e['a'],e['b'],lo,hi))
for e in E.values():
 if e['layer']=='EST':continue
 flags=e['flags']
 if overlaps(e,(3.56,8.31,3.17),(5.98,10.98,5.99)):flags.append('Vacío')
 if overlaps(e,(8,20.8,-2),(13,25.2,1)):flags.append('Vaso')
 if overlaps(e,(1.25,6.9,.3),(3.22,10.5,3.36)):flags.append('Escalera')
 if any(overlaps(e,(x-.2,y-.2,0),(x+.2,y+.2,3.4)) for x,y,_ in (Q['APO'+str(j)] for j in range(1,6))):flags.append('Apoyo')
 for w in geo['wall']:
  x=w['dir']=='x';c=w['c'];h=w['t']/2
  if any(overlaps(e,(a,c-h,z) if x else (c-h,a,z),(b,c+h,v) if x else (c+h,b,v)) for a,b,z,v,*_ in w['ops']):
   flags.append('Vano');break
 if min(e['a'][2],e['b'][2])<0:flags.append('Suelo')
 if any(min(e['a'][2],e['b'][2])<z<=max(e['a'][2],e['b'][2]) for z in [3.15,6]):flags.append('Pase')
 if e['m']>10:flags.append('Tendido largo')
# Detectar ejes que comparten espacio. Las líneas representan corredores y nunca autorizan compartir caño.
from itertools import combinations
clashes={}
def family(e):
 if e['code']=='REF':return 'REF'
 if e['layer'] in ['CTRL','RED']:return 'SEÑAL'
 if e.get('bore') or e['layer']=='PAT':return 'POTENCIA'
 return e['layer']
for e,f in combinations(E.values(),2):
 if family(e)==family(f) or 'EST' in (e['layer'],f['layer']):continue
 if not overlaps(e,[min(i,j)-.05 for i,j in zip(f['a'],f['b'])],[max(i,j)+.05 for i,j in zip(f['a'],f['b'])]):continue
 key=tuple(sorted((e['code'],f['code'])))
 clashes.setdefault(key,[]).append([e['id'],f['id']])
 for a,b in [(e,f),(f,e)]:
  s='Cruce '+family(b)
  if s not in a['flags']:a['flags'].append(s)
for r in routes:
 r['flags']=sorted(set(x for i in r['edges'] for x in E[i]['flags']))
def run(k):return max(r['length'] for r in routes if r['code']==k)
for k,c in circs.items():
 c['run']=run(k);f=c['fase']
 c['feed']=200*rho/220*(run('AG')*phase[f]/25+(run('AS')*secphase[f]/10 if c['board']=='TS' else 0))
 c['drop']=c['feed']+200*rho/220*c['run']*c['i']/c['S']
 c['pipe']=round(sum(e['m'] for e in E.values() if e['code']==k),3)
 c['end']=max((r for r in routes if r['code']==k),key=lambda r:r['length'])['id']
def verify():
 assert {p['id'] for p in points}<=set(r['id'] for r in routes)
 assert len(circs)==42 and len(points)==157
 for r in routes:
  a=Q[r['origin']]
  for i in r['edges']:
   e=E[i];assert a in [e['a'],e['b']]
   a=e['a'] if a==e['b'] else e['b']
  assert a==Q[r['id']] and abs(sum(E[i]['m'] for i in r['edges'])-r['length'])<.001
  assert r.get('fill',0)<=32 and len(r['edges'])==len(set(r['edges'])),r
 for c in C:
  assert c['pipe']+.001>=c['run']>0
  # Cada ramal alimentado es un árbol, sin retornos al origen ni ciclos.
  sub=[e for e in E.values() if e['code']==c['code']]
  assert len({p for e in sub for p in [e['a'],e['b']]})==len(sub)+1,c['code']
 assert len({b['id'] for b in boxes.values()})==len(boxes)
 for i in ['E9','E20','T46','D28','R2','R7','A8']:assert any(r['edges'] for r in routes if i==r['id'])
 print(len(routes),'fichas,',len(E),'tramos,',len(boxes),'registros,',len(clashes),'pares de redes a revisar')
def web():
 verify()
 data=dict(crossings=[p for v in clashes.values() for p in v],routes=routes,edges=E,boxes=list(boxes.values()),circuits=circs,layers=layers,walls=geo['wall'],floors=[pb,pa,proj],phase=phase,points=Q)
 (dest/'redes-datos.js').write_text('const redesP20='+json.dumps(data,ensure_ascii=False,separators=(',',':'))+';\n')
