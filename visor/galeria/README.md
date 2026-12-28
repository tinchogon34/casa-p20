# P20 · Ambientes

Galería histórica. [Ver la opción 3 vigente](../pa3/index.html).

[Catálogo interactivo en PDF](descargas/P20-Ambientes.pdf) · [Plantas A3 a escala 1:50](descargas/P20-Plantas-1-50.pdf) · [HTML sin conexión](descargas/P20-Ambientes.html) · [Paquete de fuentes](descargas/P20-Galeria.zip)

![Living con y sin doble altura](descargas/P20-Living.jpg)

Abrir [la galería](index.html) desde el visor o con el archivo portátil. En el teléfono, tocar un ambiente, deslizar entre imágenes y volver al plano. El selector de versión conserva la cámara. «Comparar versiones» muestra ambas tomas a la vez. «Ubicar cámara» marca el punto de toma y su dirección en planta.

## Base y alcance

Guardado de 1,62 × 1,86 m sobre la lavandería en ambas opciones, con tabiques de Durlock de piso a techo. Se suman 2,597 m² de piso, sujetos a verificación estructural.

- [Planta baja](../../planos/hall-arco/P20-Acceso.pdf), primera página, estacionamiento base de 4,50 m.
- [Dos opciones de planta alta](../../planos/hall-arco/pa-anterior/Comparacion.pdf), páginas 1 y 2.
- Las plantas táctiles interiores provienen de las láminas vectoriales. La implantación exterior es esquemática. Las zonas transparentes de toque sirven para navegar y se amplían en objetos pequeños.
- Una unidad de Blender equivale a un metro. X crece hacia la derecha del plano e Y desde la calle al jardín. Se modelaron los recintos y el mobiliario a partir de las cotas y coordenadas XY. El visor 3D histórico conserva su propia geometría.
- La planta baja es común. Entre las 31 vistas por opción hay 23 compartidas y 8 pares para explorar el cambio del vacío, la ventana y el mobiliario del dormitorio 3. La variación de luz indirecta en otros ambientes se omite.
- El control coteja huellas y vanos nominales de los PDF y el modelo, con una tolerancia digital de lectura de 0,5 mm. No equivale a una tolerancia de obra. Se comprueban 41 elementos comunes, 25 en PA con altura y 24 sin altura. Quedan fuera de este cotejo las dimensiones de accesorios, sillas, textiles, vehículos y detalles de terminación. Los volúmenes de puertas cerradas representan las hojas en sus posiciones, sin simular giros ni pasos libres.
- Altura interior de referencia de 2,80 m y entrepiso a 3,20 m. La luz, el paisaje, el tendedero, los detalles de carpinterías, la decoración y los objetos sin cota son propuestas. Las perspectivas usan focales cortas en interiores. Para medir, usar las plantas A3 al 100 %. Verificar la barra de cinco metros con una regla de 100 mm.
- Los 144,92 y 144,43 m² son preliminares. Consultar el cómputo al IPV. Verificar en corte el hueco de escalera y los apoyos, en particular el encuentro con el baño superior y la lavandería. Verificar con el profesional estructura, retiros, ventilación, cochera, seguridad de carpinterías y tiraje.

## Reproducción

Desde este directorio, con Blender 4.3, Open Image Denoise 2.3 en PATH, Python con Pillow, NumPy, PyMuPDF, ReportLab y Playwright, Chromium y fuentes DejaVu. Los [materiales](../materiales/LICENCIA.md) se leen de la carpeta contigua. Los comandos de ejemplo usan Linux y /tmp.

```sh
python planos.py
for version in a b; do
  blender -b -t 2 --python-exit-code 1 -P modelo.py -- "$version" 320
done
python control.py
SPP=6 blender -b -t 2 --python-exit-code 1 -P modelo.py -- a 1024 guardado living altura muro comedor cocina hall toilette escalera lavadero paso suite ventanal vestidor antebano bano-suite galeria parrilla cochera pasillo dorm2 dorm3 oficina balcon bano-pa frente patio pileta jardin aire tendedero
SPP=6 blender -b -t 2 --python-exit-code 1 -P modelo.py -- b 1024 living altura comedor pasillo dorm3 patio pileta aire
python empaquetar.py /tmp/P20-Ambientes.html
python verificar.py /tmp/P20-Ambientes.html /tmp/mapas
python catalogo.py /tmp/mapas /tmp/P20-Ambientes.pdf
python escala.py /tmp/P20-Plantas-1-50.pdf
```

El primer argumento tras la versión fija el ancho de imagen. Con anchos mayores a 600 se exporta WebP después del filtrado. Para mejorar detalle se puede aumentar el ancho a 2048 y SPP a 64. Para cambios de planta, ajustar el modelo, la selección de elementos en control.py y las zonas en index.html y revisar los encuadres antes de regenerar.

[Pasillo en ambas versiones](descargas/P20-Pasillo.html) · [PDF](descargas/P20-Pasillo.pdf) · [Antes y después](descargas/P20-Antes-despues.jpg)

Paso nominal de 1,00 m entre caras alineadas, cielorraso continuo a 2,80 m. Verificar salientes de herrajes y fijación de la baranda al canto de losa.

Para regenerar las tomas verticales en `/tmp/p20-pasillo`, usar los mismos comandos de Blender con los argumentos finales `a 960 ida vuelta giro`, `a 960 puerta` y `b 960 ida giro`. Renderizar la puerta abierta en una ejecución aparte.
