"""Genera el visor C6b que se puede abrir sin servidor."""
import base64
import json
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
        js=re.sub(r'c6b/[\w/-]+\.(?:png|jpg|webp|pdf)|pa3(?:-anterior)?/[\w-]+\.(?:png|pdf)',lambda m:uri(m[0]),js)
        js=js.replace('pa3/index.html','P20-Opcion-3.html').replace('pa3-anterior/index.html','P20-Opcion-3-anterior.html')
    if src=='c6b/escena.js':
        for file in ('P20-Andes.pdf','P20-Andes.kml','horizonte.csv'):
            js=js.replace('descargas/'+file,uri('descargas/'+file))
        textures={f.stem:uri(f.relative_to(root)) for f in (root/'materiales').glob('*.webp')}
        js=js.replace("'materiales/'+name+'_nor.webp'","texturas[name+'_nor']").replace("'materiales/'+name+'.webp'",'texturas[name]')
        folders=re.findall(r"'(c6b/[\w/]+/)'",js[js.index('const thumbs='):].split('\n')[0])
        images={f:[uri(f'{f}{n}.webp') for n in range(36) if (root/f'{f}{n}.webp').exists()] for f in folders}
        js='const texturas='+json.dumps(textures)+',miniaturas='+json.dumps(images)+';\n'+js.replace("thumbs+i+'.webp'",'miniaturas[thumbs][i]')
        js=js.replace("'renders/'+file+'.jpg'","miniaturas[thumbs][photos.find(x=>x[0]===file)[1]]")
        js=js.replace("'c6b/alineado/suite-patio.webp'",json.dumps(uri('c6b/alineado/suite-patio.webp')))
        assert "'materiales/'" not in js
    return '<script>\n'+js.replace('</script>',r'<\/script>')+'\n</script>'

page=(root/'index.html').read_text()
page=page.replace('galeria/index.html','P20-Ambientes.html').replace('pa3/index.html','P20-Opcion-3.html').replace('pa3-anterior/index.html','P20-Opcion-3-anterior.html')
# El archivo portátil no lleva los modelos anteriores.
page=re.sub('<optgroup label="Anteriores">.*?</optgroup>','',page)
from galeria.empaquetar import html as gallery_html
from pa3.empaquetar import portable
(root.parent.parent/'P20-Ambientes.html').write_text(gallery_html().replace('../pa3/index.html','P20-Opcion-3.html'))
(root.parent.parent/'P20-Opcion-3.html').write_text(portable())
(root.parent.parent/'P20-Opcion-3-anterior.html').write_text(portable(root/'pa3-anterior'))
page=page.replace('<link rel="stylesheet" href="estilo.css">','<style>'+(root/'estilo.css').read_text()+'</style>')
page=re.sub('<script src="([^"]+)"></script>',script,page)
page=page.replace('</head>', '<!--\n'+(root/'lib/LICENSE').read_text()+'\n-->\n</head>')
assert '<script src' not in page
import argparse
parser=argparse.ArgumentParser()
choice=parser.add_mutually_exclusive_group()
names={'living':'P20-Living.html','estudio':'P20-Estudio.html','frente':'P20-Frente.html','arco':'P20-Arco.html','acceso':'P20-Acceso.html','altura':'P20-Con-altura.html','nivel':'P20-Sin-altura.html','altura4':'P20-Doble-altura.html','altura3':'P20-Opcion-3-con-altura.html','nivel3':'P20-Opcion-3-sin-altura.html','descanso':'P20-Escalera.html'}
for key in names:
    choice.add_argument('--'+key, action='store_const', dest='casa', const=key, help='Abrir esta variante por defecto')
choice.add_argument('--suite', action='store_true', help='Abrir la suite al patio del estudio alineado')
choice.add_argument('--antebano', action='store_true', help='Abrir el antebaño de la suite')
args=parser.parse_args()
if args.suite or args.antebano:
    args.casa='estudio'
    page=page.replace("hallParams.get('vista')??(aligned?3:alt?5:19)", "hallParams.get('vista')??" + ('33' if args.antebano else '8'))
default=args.casa or 'c6b'
page=page.replace("hallParams.get('casa')||'altura4'", f"hallParams.get('casa')||'{default}'")
name='P20-Antebano.html' if args.antebano else 'P20-Suite.html' if args.suite else names.get(default,'Casa-P20.html')
(root.parent.parent/name).write_text(page)
