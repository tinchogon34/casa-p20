"""Base común del legajo. Geometría en metros. Los valores de cálculo son hipótesis de anteproyecto."""
import json, subprocess, math, os, re, zipfile
from pathlib import Path
here=Path(__file__).resolve().parent
os.chdir(here)
out=here/'entrega'
out.mkdir(exist_ok=True)
cad=out/'CAD';cad.mkdir(exist_ok=True)
script="""const {GEO}=require('./modelo.cjs');
const points=eval(require('fs').readFileSync('instalaciones.js','utf8').split('const roofText')[0]+';needs');
console.log(JSON.stringify([GEO,points]));"""
geo,points=json.loads(subprocess.check_output(['node','-e',script],cwd=here.parent/'visor'))
byid={p['id']:p for p in points}
C=[]
def branch(code,name,ids,w,f,cos,length,sec,amp,board='TG'):
 v=dict(code=code,name=name,ids=ids.split(),W=w,k=f,fp=cos,L=length,S=sec,In=amp,board=board)
 v['i']=w/(220*cos);v['dem']=v['i']*f
 v['dv']=200*.0225*length*v['i']/sec/220
 assert v['i']<=amp+.0001,code
 C.append(v)
branch('I01','Acceso, escalera y estar','L1 L3 L4 L5 L6 L9 L10 E19',420,.9,.9,22,1.5,10)
branch('I02','Cocina, comedor y lavado','L7 L8 L11 L12 L13',350,.85,.9,19,1.5,10)
branch('I03','Suite y vestidor','L15 L16 L17 L18 E17',270,.8,.9,26,1.5,10)
branch('I04','Exterior, fotocélulas','L2 L14 L23 L24 L25',330,1,.9,48,2.5,10)
branch('I05','Galería y parrilla','L19 L20 L21 L22',240,.9,.9,25,1.5,10)
branch('I06','Planta alta','L26 L27 L28 L29 L30 E18',410,.8,.9,18,1.5,10,'TS')
branch('I07','Terraza y cubierta','L31 L32',160,.8,.9,20,1.5,10,'TS')
for i,(name,ids,p,l) in enumerate([
 ('Hall y toilette','2 3 4',1600,15),('Estar y comedor','9 10 11 12 13 14 15 16',2400,18),
 ('Mesada oeste','5 7',2600,13),('Mesada este','6 8',2600,15),('Lavado','17',2100,16),
 ('Suite y vestidor','19 20 21 22 23 24 25',2200,26),('Frente y cochera','1 30 31',2000,20),
 ('Galería y servicio','18 26 27 28 29',2100,29),('Jardín','32 33',1700,34),
 ('Paso y baño PA','34 35',1600,12),('Dormitorio 2','36 37 38 39 40',1800,14),
 ('Dormitorio 3','41 42 43 44 45',1800,14),('Dormitorio 4','46 47 48 49 50',1800,15),('Terraza','51 52',1800,18)],1):
 branch('T%02d'%i,name,' '.join('T'+n for n in ids.split()),p,.45 if i in (3,4) else .25,.95,l,4 if l>22 else 2.5,16,'TS' if i>=10 else 'TG')
for i,(name,p,k,fp,l,s,a) in enumerate([
 ('Heladera',400,.7,.85,12,2.5,10),('Lavavajillas',2000,.5,.98,13,2.5,16),
 ('Horno',3000,.65,1,11,2.5,16),('Inducción limitada',5500,.6,.98,12,6,32),
 ('Campana',250,.8,.85,12,2.5,10),('Microondas',1550,.4,.95,14,2.5,10),
 ('Lavarropas',2200,.45,.95,17,2.5,16),('Secarropas',2500,.4,.98,17,2.5,16),
 ('VE 1 con gestión',3484.8,0,.99,20,10,20),('Riego',900,.3,.82,32,4,10),
 ('Presurización',900,.6,.82,16,2.5,10),('Filtrado de pileta',1100,.6,.82,27,4,10),
 ('Rack y UPS',500,1,.9,7,2.5,10),('ACS de acumulación',2000,.6,1,17,2.5,16),
 ('Portón condicionado',500,.1,.8,21,2.5,10)],1):
 branch('F%02d'%i,name,'E'+str(i if i<=12 else i+1),p,k,fp,l,s,a)
for i,ids in enumerate(['A1 A6','A2 A3 A7','A4 A5 A8'],1):
 branch('AC'+str(i),'Banco de clima '+str(i),ids,2400,.85,.95,25,4,16)
branch('M01','Cortinas PB','D7 D9 D13',450,.3,.85,26,2.5,10)
branch('M02','Cortinas PA','D24 D27 D30',450,.3,.85,18,2.5,10,'TS')
branch('F16','VE 2 con gestión','E20',3484.8,0,.99,16,10,20)
phase={f:0 for f in 'RST'};secphase=phase.copy()
for c in sorted(C,key=lambda c:(c['board']!='TS',-c['dem'])):
 f=min([ph for ph in phase if c['code']!='F16' or ph!=next(a['fase'] for a in C if a['code']=='F09')],key=phase.get);c['fase']=f;phase[f]+=c['dem']
 if c['board']=='TS':secphase[f]+=c['dem']
 for id in c['ids']:
  assert id in byid and 'circuit' not in byid[id];byid[id]['circuit']=c['code']
for p in points:
 id=p['id']
 if p['kind']=='D':
  p['signal']='RED' if id in 'D1 D2 D3 D4 D6 D12 D15 D21 D22 D23 D25 D26 D28 D29 D35'.split() else 'CTRL'
 p.setdefault('circuit',p.get('signal',{'R1':'TG','R2':'TS','R3':'FV','R4':'PASO','R5':'VERT','R6':'MED','R7':'PAT','E13':'AC1-3'}.get(id)))
 assert p['circuit'],p
# Alimentadores en serie. Envolvente resistiva fase y retorno a corriente máxima de fase.
rho=.0225
for c in C:
 f=c['fase'];c['total']=c['dv']+200*rho/220*(12*phase[f]/25+(10*secphase[f]/10 if c['board']=='TS' else 0))
def union(rects):
 xs=sorted({x for a,_,b,_ in rects for x in [a,b]});ys=sorted({y for _,a,_,b in rects for y in [a,b]})
 return sum((x2-x)*(y2-y) for x,x2 in zip(xs,xs[1:]) for y,y2 in zip(ys,ys[1:]) if any(a<=x and x2<=b and c<=y and y2<=d for a,c,b,d in rects))
pb=[(1.12,4,3,5.2),(4.8,4,9,5.2),(1.12,5.2,9,11),(9,7.6,11.1,11),(3.1,11,5,13.9),(1.12,13.9,5,20.1)]
pa=[(1.12,3.5,9,8.3),(5.99,8.3,9,11)]
proj=[(1,3,9.3,12),(3,11,5.1,14),(1,13.8,5.1,20.2),(5,11,12.85,14.45),(9,7.6,11.2,11),(9,3,14.2,8.6),(1.36,20.2,4.94,21.04)]
hard=[(8,20.8,13,25.2),(6.2,14.4,10,18.2),(10.14,15.46,12.25,17.05),(9.1,0,14.1,3),(3.4,0,4.4,3),(1,11,3,13.9),(11.9,8.8,14.1,11)]
lot=522.68;garden=lot-union(proj+hard)
panels=[('P1','Entrepiso sur',union(pa),4.0,5.5,2),('P2','Terraza sobre galería',7.85*3.45,3.8,6,4),('P3','Techo de PA',60,4,5.5,1),('P4','Ala suite y lavado',union(proj[1:3]),4.1,5.5,1),('P5','Techo comedor',2.2*3.4,2.2,5.5,1),('P6','Cochera, envolvente',5.2*5.6,5.2,1.2,1)]
if __name__=='__main__':print(len(points),len(C),phase,secphase,sum(c['W'] for c in C),sum(c['W']*c['k'] for c in C),max(c['total'] for c in C),union(pb),union(pa),union(proj),garden)
