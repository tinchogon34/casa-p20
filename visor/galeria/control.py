"""Contrasta huellas XY del modelo y trazos originales de las tres láminas en metros."""
from pathlib import Path
import fitz,json,os
os.chdir(Path(__file__).parent)
base=Path('../../planos/hall-arco')
pb=fitz.open(base/'P20-Acceso.pdf')
pa=fitz.open(base/'dos-opciones/Comparacion.pdf')
def rects(page,alta):
 k,ox,oy=(96,56,1297) if alta else (67,-24,1428)
 for d in page.get_drawings():
  r=d['rect']
  yield d,tuple(round(a/k,4) for a in (r.x0-ox,oy-r.y1,r.width,r.height))
def match(a,b):
 return max(abs(x-y) for x,y in zip(a,b))<.0005
items=[
 ('Respaldo',1.22,18.01),('Cama king',1.92,16.01),('Mesa izquierda',1.38,17.65),('Mesa derecha',4.01,17.65),
 ('Mueble TV suite',2.32,14.84),('Vestidor oeste',2.96,12.18),('Vestidor este',4.56,12.18),('Ducha suite',1.22,13.87),('Vanitory',1.27,11.10),('Vanitory visitas',2.50,4.16),
 ('Mesada',5.30,4.10),('Retorno',5.30,4.73),('Anafe',6.03,4.21),('Bacha cocina',7.,4.20),('Heladera',7.90,4.10),('Barra',5.30,5.83),('Mesa comedor',9.725,8.65),
 ('Sofá',7.28,7.73),('Mesada lavadero',2.34,8.12),('Pileta',2.41,9.),('Lavarropas',2.41,8.27),('Armario lavadero',3.14,8.12),('Armario paso',2.34,9.9),
 ('Mesa galería',8.35,12.25),('Parrilla',12.,11.55),('Galería',5.36,11.4),('Cochera',9.1,3)]
up=[('Biblioteca',1.22,5.90),('Escritorio',1.22,4.16),('Cama 2',6.10,3.52),('Mesa 2',5.16,4.14),('Ducha PA',1.22,6.32),('Balcón',3.10,3.20)]
report={}
for v in 'ab':
 scene=json.loads(Path('/tmp/p20-'+v+'.json').read_text())
 for alta in [False,True]:
  rows=list(rects(pa[int(v=='b')] if alta else pb[0],alta))
  controls=[]
  for op in scene['openings']:
   if (op[4]>=3.2)!=alta:continue
   assert any(not d['fill'] and d['width']>10 and match(op,r) for d,r in rows),op
   controls.append(['Vano',*op[:4]])
  checks=items if not alta else up+([('Cama 3',5.28,8.41),('Mesa 3',5.16,7.87)] if v=='a' else [('Cama 3',6.1,8.27),('Mesa 3',5.16,7.56)])
  if alta:checks=checks+[("Durlock lateral",2.22,7.94),("Durlock fondo",2.32,9.80),("Durlock frente 1",3.94,7.94),("Durlock frente 2",3.94,9.04),("Estante largo",2.32,7.94),("Estante corto",2.72,9.45)]
  for name,x,y in checks:
   if name=="Armario lavadero":
    # Dos módulos con junta final de 4 mm.
    for xx in (3.14,3.915):assert any(match([xx,8.12,.771,.45],q) for q in scene["boxes"])
    scene["boxes"].append([3.14,8.12,1.55,.45,0,2.68])
   found=[r for d,r in rows if d['fill'] and match([x,y],r) and any(match(r,box) and (box[4]>=3.15)==alta for box in scene['boxes'])]
   assert found,(name,x,y)
   controls.append([name,*found[0]])
  if alta:
   # Tramos de tabique alineados, desde el estudio hasta el descanso.
   for ref in [(3.92,5.37,.12,2.45),(3.94,7.94,.10,.30),(3.94,9.04,.10,.76),
               (5.04,4.45,.12,5.09),(5.04,9.42,3.32,.12 if v=='a' else .20)]:
    assert any(match(ref,r) and d['fill'] for d,r in rows),ref
    parts=[ref]
    if v=='b' and ref[1]==9.42:  # Ventana posterior entre dos jambas.
     parts=[(5.04,9.42,.72,.20),(7.56,9.42,.80,.20)]
     assert any(match([5.76,9.52,1.8,0],op) for op in scene['openings'])
    for part in parts:assert any(match(part,b) and b[4]>=3.19 for b in scene['boxes']),part
   assert any(match([5.04,9.54,.046,1.36] if v=='a' else [5.04,9.62,.20,1.48],b) for b in scene['boxes'])
   assert abs(5.04-4.04-1)<1e-6
   for x,y,w,h in [(3.545,7.82,1.495,3.08)]:
    assert any(match([x,y,w,h],r) and d['fill'] for d,r in rows)
    assert any(match([x,y,w,h],box) for box in scene['boxes'])
    controls.append(['Llegada',x,y,w,h])
  key=v if alta else 'pb'
  if key in report:assert controls==report[key]
  report[key]=controls
  print(v,key,len(controls))
Path('control.json').write_text(json.dumps(report,ensure_ascii=False,indent=1))
a,b=[json.loads(Path('/tmp/p20-'+v+'.json').read_text())['cameras'] for v in 'ab']
assert a==b
Path('camaras.json').write_text(json.dumps(a,ensure_ascii=False))
