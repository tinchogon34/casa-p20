# Planta alta · Opción 3

[Con doble altura](Con%20altura.pdf) · [Sin doble altura](Sin%20altura.pdf) · [Ambas plantas](Comparacion.pdf) · [Versión anterior](../pa-anterior/README.md)

La planta baja conserva el [acceso retranqueado](../P20-Acceso.pdf). El baño ocupa parte del antiguo guardado sobre la lavandería. La ducha de 1,10 × 0,82 m llega a una ventana lateral alta. El baño tiene puerta corrediza, bidet, inodoro y vanitory. La franja de 50 cm junto al descanso queda abierta y requiere protección en ambas variantes. Se suprime el balcón.

El estudio suma 2,50 × 1,98 + 1,12 × 1,13 = 6,2156 m². La entrada deja libre el acceso al dormitorio de la bebé. El frente tiene un ventanal de 2,20 m. La biblioteca mide 2,50 m y el escritorio 1,40 × 0,65 m. El baño en L suma 2,50 × 0,82 + 1,40 × 1,48 = 4,122 m². Los dos dormitorios miden 3 × 3 m interiores incluyendo placard. Paso de 1 m.

| Cómputo preliminar en m² | Con altura | Sin altura |
|---|---:|---:|
| PB común | 98,2694 | 98,2694 |
| Envolvente común de 7,14 × 7,20 menos 3,74 × 0,80 | 48,4160 | 48,4160 |
| Hueco de escalera menos piso recuperado | −5,0950 | −5,0950 |
| Extensión trasera de 3,20 × 0,30 | +0,9600 | 0 |
| Vacío sobre living | −2,5872 | 0 |
| Cubierta baja sin piso transitable | 0 | −2,1216 |
| **PA** | **41,6938** | **41,1994** |
| **Total** | **139,9632** | **139,4688** |

El hueco neto es 2,62 × 1,96 + 2,325 × 1,00 − 1,62 × 1,46. El vacío de la opción A mide 3,12 × 0,56 + 2,80 × 0,30. Si el IPV lo computa, el total A alcanza 142,5504 m². El cálculo excluye porche, cochera y galería. Verificar con IPV, barrio y municipio los criterios de cómputo, iluminación y ventilación. Revisar losa, sismo, altura de paso, barandas, maniobras reales, desagües y bajadas antes de obra. Los legajos técnicos de las versiones previas no se actualizaron.

![A · Con doble altura](Con%20altura.png)
![B · Sin doble altura](Sin%20altura.png)

## Reproducción

Desde la raíz, ejecutar `python planos/hall-arco/dos-opciones/plantas.py` con ReportLab, PyMuPDF y fuentes DejaVu. Genera los planos y exporta muros, vanos, puertas y superficies al [visor de PA](../../../visor/pa3/index.html). Usar `python visor/pa3/empaquetar.py P20-Opcion-3.html` para generar el archivo portátil y `python visor/pa3/verificar.py` para probarlo con Playwright y Chromium. El 3D es una maqueta de PA con cámaras fijas y orbital, mobiliario esquemático y alturas de referencia. La escalera representa la llegada. El recorrido de la casa completa la incluye [con altura](../../../visor/index.html#casa=altura3&vista=4) y [sin altura](../../../visor/index.html#casa=nivel3&vista=4). La galería de fotos corresponde a la versión anterior.
