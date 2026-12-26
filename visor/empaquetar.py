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
    if src in ('c6b/docs.js','c6b/escena.js'):
        for file in (root/'c6b/alineado').glob('*'):
            name=file.relative_to(root).as_posix()
            if file.is_file() and name in js:
                js=js.replace(name,uri(name))
        for image in (root/'c6b/living').glob('*.webp'):
            name=image.relative_to(root).as_posix()
            if name in js:
                js=js.replace(name,uri(name))
    if src=='c6b/docs.js':
        js=re.sub('<p class="archives">.*?</p>','',js)
        for name in ('dormitorios.png','estudio.png','ventanas-pa.png','cocina.png','cocina.jpg','frente.jpg','libre/planta.png','libre/Plantas.pdf','libre/lavadero.png','libre/acceso.jpg','libre/giro.jpg','planta.png','acceso.jpg','giro.jpg','alta.png','jardin.jpg','balcon.jpg','alineacion.jpg','tendedero.jpg','tiraje.png','lavadero.png','Plantas.pdf'):
            js=js.replace('c6b/'+name,uri('c6b/'+name))
    if src=='c6b/escena.js':
        for file in ('P20-Andes.pdf','P20-Andes.kml','horizonte.csv'):
            js=js.replace('descargas/'+file,uri('descargas/'+file))
        textures={f.stem:uri(f.relative_to(root)) for f in (root/'materiales').glob('*.jpg')}
        js=js.replace("'materiales/'+name+'.jpg'",'('+str(textures)+')[name]')
        thumbs=[uri(f'c6b/vistas/{n}.webp') for n in range(33)]
        old=[uri(f'c6b/libre/vistas/{n}.webp') for n in range(33)]
        js='const thumbnails=window.hallL?'+str(thumbs)+':'+str(old)+';\n'+js.replace("(hallL?'c6b/vistas/':'c6b/libre/vistas/')+i+'.webp'", "thumbnails[i]")
        js=js.replace("'renders/'+file+'.jpg'", "thumbnails[photos.find(x=>x[0]===file)[1]]")
    return '<script>\n'+js.replace('</script>',r'<\/script>')+'\n</script>'

page=(root/'index.html').read_text()
page=page.replace('galeria/index.html','P20-Ambientes.html')
from galeria.empaquetar import html as gallery_html
(root.parent.parent/'P20-Ambientes.html').write_text(gallery_html())
page=page.replace('<link rel="stylesheet" href="estilo.css">','<style>'+(root/'estilo.css').read_text()+'</style>')
page=re.sub('<script src="([^"]+)"></script>',script,page)
page=page.replace('</head>', '<!--\n'+(root/'lib/LICENSE').read_text()+'\n-->\n</head>')
assert 'vistas/' not in page and '<script src' not in page
import argparse
parser=argparse.ArgumentParser()
choice=parser.add_mutually_exclusive_group()
choice.add_argument('--living', action='store_true', help='Abrir Living 2 m por defecto')
choice.add_argument('--estudio', action='store_true', help='Abrir el estudio alineado')
choice.add_argument('--suite', action='store_true', help='Abrir la suite al patio del estudio alineado')
choice.add_argument('--antebano', action='store_true', help='Abrir el antebaño de la suite')
args=parser.parse_args()
if args.suite or args.antebano:
    args.estudio=True
    page=page.replace("hallParams.get('vista')??(aligned?3:alt?5:19)", "hallParams.get('vista')??" + ('33' if args.antebano else '8'))
default='estudio' if args.estudio else 'living' if args.living else 'c6b'
page=page.replace("hallParams.get('casa')||'c6b'", f"hallParams.get('casa')||'{default}'")
name='P20-Antebano.html' if args.antebano else 'P20-Suite.html' if args.suite else 'P20-Estudio.html' if args.estudio else 'P20-Living.html' if args.living else 'Casa-P20.html'
(root.parent.parent/name).write_text(page)
