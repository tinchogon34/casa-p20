"""Genera el visor C6b que se puede abrir sin servidor."""
import base64
import mimetypes
import re
from pathlib import Path
root=Path(__file__).resolve().parent

def uri(path):
    mime=mimetypes.guess_type(path)[0] or 'application/octet-stream'
    return 'data:'+mime+';base64,'+base64.b64encode((root/path).read_bytes()).decode()

def script(match):
    src=match[1]
    js=(root/src).read_text()
    if src=='c6b/docs.js':
        js=re.sub('<p class="archives">.*?</p>','',js)
        for name in ('frenteB.jpg','altaB.png','ventanas-pa.png','cocina.png','cocina.jpg','frente.jpg','libre/planta.png','libre/Plantas.pdf','libre/lavadero.png','libre/acceso.jpg','libre/giro.jpg','planta.png','acceso.jpg','giro.jpg','alta.png','jardin.jpg','balcon.jpg','alineacion.jpg','tendedero.jpg','tiraje.png','lavadero.png','Plantas.pdf'):
            js=js.replace('c6b/'+name,uri('c6b/'+name))
    if src=='c6b/escena.js':
        for file in ('P20-Andes.pdf','P20-Andes.kml','horizonte.csv'):
            js=js.replace('descargas/'+file,uri('descargas/'+file))
        textures={f.stem:uri(f.relative_to(root)) for f in (root/'materiales').glob('*.jpg')}
        js=js.replace("'materiales/'+name+'.jpg'",'('+str(textures)+')[name]')
        thumbs=[uri(f'c6b/vistas/{n}.webp') for n in range(21)]
        old=[uri(f'c6b/libre/vistas/{n}.webp') for n in range(21)]
        upper={n:uri(f'c6b/alta/{n}.webp') for n in (0,1,4,13,14,20)}
        init=f'const thumbnails=window.hallL?{thumbs}:{old};if(window.highSill)Object.assign(thumbnails,{upper});\n'
        js=init+re.sub(r'const preview=highSill.*?;', 'const preview=thumbnails[i];',js)
        js=js.replace("'renders/'+file+'.jpg'", "thumbnails[photos.find(x=>x[0]===file)[1]]")
    return '<script>\n'+js.replace('</script>',r'<\/script>')+'\n</script>'

page=(root/'index.html').read_text()
page=page.replace('<link rel="stylesheet" href="estilo.css">','<style>'+(root/'estilo.css').read_text()+'</style>')
page=re.sub('<script src="([^"]+)"></script>',script,page)
page=page.replace('</head>', '<!--\n'+(root/'lib/LICENSE').read_text()+'\n-->\n</head>')
assert 'vistas/' not in page and '<script src' not in page
(root.parent.parent/'Casa-P20.html').write_text(page)
