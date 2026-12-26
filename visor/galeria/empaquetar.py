"""Galería portátil sin dependencias de red."""
import base64,json,sys,re
from pathlib import Path
root=Path(__file__).resolve().parent
def html():
 files={}
 for f in sorted((root/'img').iterdir()):
  mime='svg+xml' if f.suffix=='.svg' else 'jpeg' if f.suffix=='.jpg' else 'webp'
  files[f.name]='data:image/'+mime+';base64,'+base64.b64encode(f.read_bytes()).decode()
 page=(root/'index.html').read_text()
 for key,file in [('checks','control.json'),('cameras','camaras.json')]:
  assert json.loads(re.search('const '+key+'=(.*)',page)[1])==json.loads((root/file).read_text()),file
 assert len([n for n in files if n.endswith('.webp')])==39
 return page.replace('const files=null;', 'const files='+json.dumps(files)+';')
if __name__=='__main__':
 Path(sys.argv[1]).write_text(html())
