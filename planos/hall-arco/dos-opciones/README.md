# Planta alta · Opción 3

[Con doble altura](Con%20altura.pdf) · [Sin doble altura](Sin%20altura.pdf) · [Ambas plantas](Comparacion.pdf) · [Versión anterior](../pa-anterior/README.md)

La planta baja conserva el [acceso retranqueado](../P20-Acceso.pdf). El baño ocupa parte del antiguo guardado sobre la lavandería. La ducha de 1,10 × 0,82 m llega a una ventana lateral alta. El baño tiene puerta corrediza, bidet, inodoro y vanitory. El baño ocupa la franja de 50 cm junto al descanso, con 0,81 m² más de losa y 0,70 m² interiores adicionales. La mesada de 1,40 × 0,43 m lleva la bacha a la derecha, cajones y estantes para toallas. La pared termina en Y = 9,90 m donde comienza el tramo superior. Verificar la altura libre con vigas y terminaciones, la capacidad de la losa y el desagüe del lavamanos. La coincidencia en planta no garantiza la viabilidad estructural. Se estudia el balcón corrido en las dos variantes de PA.

## Fachada del estudio en consulta

![Visera grafito](../../../visor/pa3/frente-techo.png)

El visor abre con la visera grafito de 3,74 × 0,80 m y canto propuesto de 20 cm. El borde superior se alinea con el dormitorio a 6,45 m del piso de PB. Se mantienen como alternativas el balcón abierto y la ventana sin balcón. El muro lateral de 18 cm deja 3,56 m entre paredes. Descontar baranda, umbral y terminaciones para obtener el paso útil. El balcón tiene una corrediza de dos hojas sobre el mismo vano de 2,20 m.

**Pendiente de autorización.** El borde interior de la pared queda a 1,20 m del lindero. La regla general para balcones del art. 2.7 del reglamento provisorio de Las Palmas exige 3 m. La pantalla no garantiza una excepción. Obtener criterio de la Comisión de Arquitectura antes de avanzar. El art. 2.2.1 computa los aleros al 100 % para FOS. Verificar la proyección coincidente con PB. Confirmar con el IPV cómo se trata el balcón abierto o techado. Verificar cargas, anclajes, baranda, seguridad infantil, impermeabilización y desagüe integrado.

**Ambas variantes superan el objetivo de 140 m² incluso sin el balcón.** Los totales siguientes excluyen el balcón. Si se computan íntegros los 2,992 m² brutos, serían **143,7652 m² con doble altura y 143,2708 m² sin ella**, descontando el vacío donde corresponde. En ambos casos se exceden los 140 m².

El estudio suma 2,50 × 1,98 + 1,12 × 1,13 = 6,2156 m². La entrada deja libre el acceso al dormitorio de la bebé. El frente tiene un ventanal de 2,20 m. La biblioteca mide 2,50 m y el escritorio 1,40 × 0,65 m. El baño en L suma 2,50 × 0,82 + 1,40 × 1,98 = 4,822 m². Los dos dormitorios miden 3 × 3 m interiores incluyendo placard. Paso de 1 m.

| Cómputo preliminar en m² | Con altura | Sin altura |
|---|---:|---:|
| PB común | 98,2694 | 98,2694 |
| Envolvente común de 7,14 × 7,20 menos 3,74 × 0,80 | 48,4160 | 48,4160 |
| Hueco de escalera menos piso recuperado | −4,2850 | −4,2850 |
| Extensión trasera de 3,20 × 0,30 | +0,9600 | 0 |
| Vacío sobre living | −2,5872 | 0 |
| Cubierta baja sin piso transitable | 0 | −2,1216 |
| **PA** | **42,5038** | **42,0094** |
| **Total sin balcón** | **140,7732** | **140,2788** |

El hueco neto es 2,62 × 1,96 + 2,325 × 1,00 − 1,62 × 1,96. El vacío de la opción A mide 3,12 × 0,56 + 2,80 × 0,30. Si el IPV lo computa, el total A alcanza 143,3604 m². El cálculo excluye porche, cochera y galería. Verificar con IPV, barrio y municipio los criterios de cómputo, iluminación y ventilación. Revisar losa, sismo, altura de paso, barandas, maniobras reales, desagües y bajadas antes de obra. Los legajos técnicos de las versiones previas no se actualizaron.

![A · Con doble altura](Con%20altura.png)
![B · Sin doble altura](Sin%20altura.png)

## Reproducción

Desde la raíz, ejecutar `python planos/hall-arco/dos-opciones/plantas.py` con ReportLab, PyMuPDF y fuentes DejaVu. Genera los planos y exporta muros, vanos, puertas y superficies al [visor de PA](../../../visor/pa3/index.html). Usar `python visor/pa3/empaquetar.py P20-Opcion-3.html` para generar el archivo portátil y `python visor/pa3/verificar.py` para probarlo con Playwright y Chromium. El 3D es una maqueta de PA con cámaras fijas y orbital, mobiliario esquemático y alturas de referencia. La escalera representa la llegada. El recorrido de la casa completa incluye los tres frentes [con altura](../../../visor/index.html#casa=altura3&vista=1) y [sin altura](../../../visor/index.html#casa=nivel3&vista=1). La galería de fotos corresponde a la versión anterior.


Para recrear los renders con Blender 4.3, ejecutar `SPP=16 blender -b -t 2 -P visor/pa3/fachada.py -- a 1360`. Las tres imágenes se generan en una carpeta temporal indicada en consola. Aplicar el proceso de reducción de ruido de `visor/galeria/revelar.py` a cada PNG antes de incorporarlo a la carpeta del visor.
