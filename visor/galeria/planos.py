"""Extrae las líneas de los planos originales. Los botones se ubican en metros."""
from pathlib import Path
import fitz,re,os
os.chdir(Path(__file__).parent)
base=Path('../../planos/hall-arco')
for i,name in enumerate(['pb','a','b']):
 pdf=fitz.open(base/('P20-Acceso.pdf' if not i else 'dos-opciones/Comparacion.pdf'))
 page=pdf[max(0,i-1)]
 svg=page.get_svg_image(text_as_path=False)
 svg=re.sub('<text .*?</text>','',svg,flags=re.S)
 svg=re.sub('<path [^>]*stroke-dasharray=[^>]*>','',svg)
 svg=svg[svg.index('>')+1:svg.rindex('</svg>')]
 # x mínimo, fondo máximo, ancho y largo de la planta
 x,y,w,h=(.62,18.62,14,16) if not i else (.63,11.8,8.12,9.15)
 k=67 if not i else 96
 left=(-24 if not i else 56)+x*k
 top=(1428 if not i else 1297)-y*k
 # Corte del plano sin el cuadro de datos a la derecha de la suite.
 clip='<clipPath id="p"><path d="M0 0H380V458H1010V1340H0Z"/></clipPath>' if not i else ''
 body=f'<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="{left} {top} {k*w} {k*h}"><rect width="1010" height="1340" fill="#fcfaf4"/>{clip}<g clip-path="url(#p)">{svg}</g></svg>'
 Path('img/'+name+'.svg').write_text(body.replace(' clip-path="url(#p)"','') if i else body)
