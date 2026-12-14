# P20 · Horizonte del Gran Mendoza

El [pin compartido](https://maps.app.goo.gl/aUWf6FxGdXLZzQ1d7) identifica el barrio Las Palmas en Ruta Provincial 60 y Vieytes, Cruz de Piedra. Para distinguir el lote se comparó la [planimetría](../../documentos/barrio/Planimetria%20Las%20Palmas-1.pdf) con [Esri World Imagery](https://www.arcgis.com/home/item.html?id=10df2279f9684e4a9f6a7f08febac2a9) y las calles abiertas. La fecha de captura de la imagen no se verificó.

Se identificó la manzana P entre las circulaciones 5 y 6 al sudeste del conjunto. El 20 es el tercer lote desde el extremo oeste de la hilera sur, después de 22 y 21. El cruce próximo de las circulaciones 11 y 6, la rotonda, el bulevar y el perímetro sirvieron de control visual. Se tomó un centro de estudio en −33,01313°, −68,82798°, WGS84, con incertidumbre de varios metros. Los decimales permiten repetir el cálculo. No son coordenadas de mensura. [Abrir el sector en satélite](https://www.google.com/maps/@?api=1&map_action=map&center=-33.01313,-68.82798&zoom=18&basemap=satellite).

El visor conserva el eje de fondo a 13° al este del norte geográfico, compatible aproximadamente con la calle en imagen. La flecha del plano indica norte magnético. No se usa como norte verdadero certificado. La circulación 4 con bulevar queda al norte del lote y la calle 6 delante de la casa. Los ejes viales son esquemáticos.

## Relieve y visibilidad

- Fuente de alturas [Terrain Tiles en AWS Open Data](https://registry.opendata.aws/terrain-tiles/), formato [Terrarium de Mapzen](https://github.com/tilezen/joerd/blob/master/docs/attribution.md). Datos derivados, sin incorporar imágenes satelitales al repositorio. Cota local aproximada 886 m, muestreada en zoom 12. Perfil regional en zoom 10, píxel de unos 128 m. La altura puntual de una cumbre puede quedar subestimada.
- Cada 0,25° de azimut geográfico se muestrean geodésicas WGS84 de 1,5 a 140 km, paso 125 m, interpolación bilineal. Se aplica curvatura esférica con radio 6.371 km, sin refracción, observador de referencia a 1,60 m. El máximo por rayo es el horizonte geométrico de la región analizada. Los primeros 1,5 km no se resuelven con el modelo de terreno. Las distancias señalan el píxel que domina la visual, sin identificar automáticamente nombres de picos.
- En el visor, cada banda de distancia se proyecta a su elevación angular. La distancia de dibujo se comprime, la altura aparente no se exagera. Se usa el mismo fondo remoto para toda la parcela. Para una diferencia de altura de 3,4 m y 59 km, el cambio angular es inferior a 0,004°. Colores, nieve, bruma y detalles de roca son ilustrativos. El Sol y las sondas solares conservan su cálculo geométrico anterior sin descuento por horizonte.
- Cada 0,5° se comprueba el rayo a la cresta contra la geometría estática del proyecto a 1,58 m sobre el piso de cada punto, con eje de 13°. Se consideran muros, propia vegetación, cercos perennes del proyecto y muebles. Se exceptúan vidrio transparente y barandas de vidrio. Las franjas marcan elevaciones de al menos 0,5° que pasan libres en el lote. No garantizan que se vea toda la ladera ni incluyen obstáculos externos. Los resultados son puntuales. No representan una habitación entera.
- El simulador de altura vecina usa la expresión altura de ojos + distancia horizontal × tangente de la elevación, sobre terreno nivelado. No simula ancho ni ubicación de una edificación. Para decidir una abertura o diseñar la terraza, relevar alturas, ocupación de lotes vecinos y fotos a cota de ojos. El reglamento R02 prevé cercos laterales y de fondo de 2 m y admite hasta 8 m de altura de edificación bajo sus condiciones.

## Regeneración

Desde visor, con Node, Python, numpy, scipy, pyproj, Pillow y matplotlib. El perfil consulta AWS sólo al regenerar si faltan archivos de caché. El visor y sus descargas funcionan sin conexión. Si cambia el modelo hay que recalcular las visuales antes de volver a compilar.

```sh
python relieve/perfil.py /tmp/terreno
python preparar.py
node relieve/visibilidad.cjs
python relieve/informe.py
python preparar.py
python empaquetar.py
```
