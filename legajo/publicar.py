from datos import *
import shutil,fitz,ezdxf,openpyxl
src=here.parent/'visor'/'descargas';src.mkdir(exist_ok=True)
pdf=fitz.open(out/'01_Planos_A2.pdf')
ids=[s.split()[0] for s in (out/'Indice.txt').read_text().splitlines()]
assert len(ids)==len(pdf)==30
with zipfile.ZipFile(src/'CAD.zip','w',zipfile.ZIP_DEFLATED) as z:
 for code in ids:
  f=cad/(code+'.dxf');file=ezdxf.readfile(f);audit=file.audit()
  assert not audit.errors and not audit.fixes and file.units==6 and len(file.modelspace())>30,code
  z.write(f,f.name)
 z.write(out/'Indice.txt','Indice.txt')
for p in points:
 assert any(p['id'] in pdf[i].get_text().split() for i,k in enumerate(ids) if k.startswith('E')),p
book=openpyxl.load_workbook(out/'02_Calculos_P20.xlsx',data_only=True)
assert book['Puntos'].max_row==len(points)+1==158
assert len(C)==42 and abs(book['Fases']['C6'].value-sum(c['W']*c['k'] for c in C))<.001
assert len(set(c['fase'] for c in C if c['code'] in ['F16','F09']))==2
shutil.copy(out/'01_Planos_A2.pdf',src/'Planos.pdf');shutil.copy(out/'02_Calculos_P20.xlsx',src/'Calculos.xlsx')
print('OK 30 DXF en metros, 30 hojas A2, 157 puntos en E, 42 ramales, fases VE distintas')
