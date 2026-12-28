"""Crear un HTML portátil sin red con las mismas plantas y el mismo modelo."""
import base64
import json
import re
import sys
from pathlib import Path

root = Path(__file__).resolve().parent

def url(name, mime, root=root):
    return 'data:' + mime + ';base64,' + base64.b64encode((root/name).read_bytes()).decode()

def script(match, root=root):
    code = (root / match[1]).read_text()
    return '<script>' + code.replace('</script>', r'<\/script>') + '\n</script>'

def portable(root=root):
    # También empaqueta la maqueta anterior, que tiene la misma estructura.
    images = {f.stem: url(f.name, 'image/png', root) for f in sorted(root.glob('*.png'))}
    page = (root/'index.html').read_text()
    page = re.sub(r'<footer>.*?</footer>', '', page)
    page = re.sub(r'<script src="([^"]+)"></script>', lambda m: script(m, root), page)
    page = re.sub(r'src="[ab]\.png"', '', page)
    page = page.replace("key=>key+'.png'", 'key=>(' + json.dumps(images) + ')[key]')
    page = page.replace('href="plantas.pdf"', 'href="'+url('plantas.pdf','application/pdf',root)+'"')
    return page.replace('<html lang="es-AR">','<html lang="es-AR">\n<!-- '+(root.parent/'lib/LICENSE').read_text()+' -->')

if __name__ == '__main__':
    Path(sys.argv[1]).write_text(portable())
