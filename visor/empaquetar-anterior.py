"""Exporta una copia autónoma de la web. Incluye Three.js y las miniaturas."""
import base64
from pathlib import Path
import re
root=Path(__file__).resolve().parent
s=(root/'anterior.html').read_text()
# La copia autónoma sólo contiene el modelo original.
s=s.replace('<a class="variant" href="opcion-c/index.html">Opción C</a>', '')
s=s.replace('<link rel="stylesheet" href="estilo.css">','<style>'+(root/'estilo.css').read_text()+'</style>')
images=['data:image/webp;base64,'+base64.b64encode((root/f'vistas/{n}.webp').read_bytes()).decode() for n in range(15)]
photos={p.stem:'data:image/jpeg;base64,'+base64.b64encode(p.read_bytes()).decode() for p in sorted((root/'renders').glob('*.jpg'))}
assert len(photos)==7
textures={p.stem:'data:image/jpeg;base64,'+base64.b64encode(p.read_bytes()).decode() for p in sorted((root/'materiales').glob('*.jpg'))}
def script(m):
    src=m.group(1)
    js=(root/src).read_text()
    if src=='instalaciones.js':
        for name,mime in [('Casa-P20-R04.ifczip','application/zip'),('Redes.pdf','application/pdf'),('Redes.xlsx','application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'),('Redes.zip','application/zip'),('Planos.pdf','application/pdf'),('CAD.zip','application/zip'),('Calculos.xlsx','application/vnd.openxmlformats-officedocument.spreadsheetml.sheet')]:
            path='descargas/'+name
            js=js.replace(path,'data:'+mime+';base64,'+base64.b64encode((root/path).read_bytes()).decode())
    if src=='escena.js':
        for name,mime in [('P20-Andes.pdf','application/pdf'),('P20-Andes.kml','application/vnd.google-earth.kml+xml'),('horizonte.csv','text/csv')]:
            path='descargas/'+name
            js=js.replace(path,'data:'+mime+';base64,'+base64.b64encode((root/path).read_bytes()).decode())
        js=js.replace("'materiales/'+name+'.jpg'",'('+str(textures)+')[name]')
        js=js.replace("'renders/'+file+'.jpg'",'('+str(photos)+')[file]')
        js='const thumbnails='+str(images)+';\n'+js.replace('vistas/\'+i+\'.webp',"'+thumbnails[i]+'")
    return '<script>\n'+js.replace('</script>',r'<\/script>')+'\n</script>'
s=re.sub('<script src="([^"]+)"></script>',script,s)
s=s.replace('</head>', '<!--\n'+(root/'lib/LICENSE').read_text()+'\n-->\n</head>')
assert 'vistas/' not in s and '<script src' not in s
(root.parent.parent/'Casa-P20-anterior.html').write_text(s)
