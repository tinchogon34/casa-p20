"""Crear un HTML portátil sin red con las mismas plantas y el mismo modelo."""
import base64
import json
import re
import sys
from pathlib import Path

root = Path(__file__).resolve().parent

def url(name, mime):
    return 'data:' + mime + ';base64,' + base64.b64encode((root/name).read_bytes()).decode()

def script(match):
    code = (root / match[1]).read_text()
    return '<script>' + code.replace('</script>', r'<\/script>') + '\n</script>'

def portable():
    images = {key: url(key+'.png', 'image/png') for key in ('a','b','a-base','b-base','frente','frente-base','frente-techo','a-abierto','b-abierto')}
    page = (root/'index.html').read_text()
    page = re.sub(r'<footer>.*?</footer>', '', page)
    page = re.sub(r'<script src="([^"]+)"></script>', script, page)
    page = page.replace('src="b.png"', '')
    page = page.replace("key=>key+'.png'", 'key=>(' + json.dumps(images) + ')[key]')
    page = page.replace('href="plantas.pdf"', 'href="'+url('plantas.pdf','application/pdf')+'"')
    return page.replace('<html lang="es-AR">','<html lang="es-AR">\n<!-- '+(root.parent/'lib/LICENSE').read_text()+' -->')

if __name__ == '__main__':
    Path(sys.argv[1]).write_text(portable())
