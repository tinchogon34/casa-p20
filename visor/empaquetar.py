"""Exporta una copia autónoma de la web. Incluye Three.js y las miniaturas."""
import base64
from pathlib import Path
import re
root=Path(__file__).resolve().parent
s=(root/'index.html').read_text()
s=s.replace('<link rel="stylesheet" href="estilo.css">','<style>'+(root/'estilo.css').read_text()+'</style>')
images=['data:image/webp;base64,'+base64.b64encode((root/f'vistas/{n}.webp').read_bytes()).decode() for n in range(15)]
photos={p.stem:'data:image/jpeg;base64,'+base64.b64encode(p.read_bytes()).decode() for p in sorted((root/'renders').glob('*.jpg'))}
assert len(photos)==5
def script(m):
    src=m.group(1)
    js=(root/src).read_text()
    if src=='escena.js':
        js=js.replace("'renders/'+file+'.jpg'",'('+str(photos)+')[file]')
        js='const thumbnails='+str(images)+';\n'+js.replace('vistas/\'+i+\'.webp',"'+thumbnails[i]+'")
    return '<script>\n'+js.replace('</script>',r'<\/script>')+'\n</script>'
s=re.sub('<script src="([^"]+)"></script>',script,s)
s=s.replace('</head>', '<!--\n'+(root/'lib/LICENSE').read_text()+'\n-->\n</head>')
assert 'vistas/' not in s and '<script src' not in s
(root.parent.parent/'Casa-P20.html').write_text(s)
