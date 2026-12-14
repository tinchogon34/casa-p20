# Verificador casa P20: antes (v10b) / después (v11)

- Antes: v10b, 36 combinaciones (escaleras × lavandería × suite): **5151 errores**.
- Después: v11, **936 combinaciones (todas las del menú, --todo): 0 errores**, 2094 avisos.
- En las 18 combinaciones que existen en las dos versiones: 2661 → 0 errores.

## Por categoría

| Categoría | Antes (v10b, 36) | Después (v11, 936) | Qué se hizo |
|---|---:|---:|---|
| retiro | 1824 | 0 | Muro oeste con eje en x 1,12: la cara exterior queda a 1,00 del lindero. |
| escalera | 612 | 0 | 18 alzadas de 17,8 cm, pedada 26,5, hueco de 9,8 cm y barandas. La exterior pasa a 19 alzadas. |
| puerta | 591 | 0 | Puertas de dormitorio de 0,80 y de baño de 0,72 o más, alto de hoja 2,05 y marcos a 0,10 o más de la esquina. |
| cabeza | 372 | 0 | Guardado bajo la escalera separado (queda como aviso) y cantero bajo la escalera exterior. |
| geometría | 264 | 0 | Aberturas y muros reacomodados; el dorm. 4 en L deja entera la puerta del dorm. 3. |
| ventana | 240 | 0 | Ventanas del ala suite con vidrio opaco; la del dorm. 3 se sacó. |
| cocina | 216 | 0 | Península a 1,10–1,12 de la mesada. |
| baranda | 180 | 0 | Barandas continuas en el pasillo de PA y en la terraza. |
| dormitorio | 171 | 0 | Camas con 0,70 o más de paso; sin ventanas tapadas. |
| baño | 144 | 0 | Inodoro, ducha de 0,90 × 1,20 y lavatorio en todos los baños, con frentes libres. |
| recorrido | 144 | 0 | Las rutas nuevas se recorren caminando con las físicas del 3D. |
| comedor | 108 | 0 | Mesa norte-sur con 0,90 o más detrás de cada silla. |
| barrido | 99 | 0 | Puerta del guardado corrediza y puertas de servicio sin cruces. |
| circulación | 93 | 0 | Pasillo de PA con 1,21–1,24 libres; placares corredizos con 0,70 de frente o más. |
| superficie | 36 | 0 | Superficie = suma de los locales por ejes. |
| local | 36 | 0 | Dorm. 4 en L de 2,54 libres; living sin la escalera en el medio. |
| norma | 12 | 0 | Patio-tendedero de 4,8 m² libres. |
| altura | 9 | 0 | Escritorio del balcón como mueble (era un falso positivo). |

## Errores de la v10b por local (los 15 más frecuentes)

- retiro · oeste: 1824
- escalera · baranda: 495
- cocina · Cocina: 216
- baranda · borde PA: 180
- geometría · abertura: 117
- cabeza · Escalera y despensa: 117
- puerta · Pasillo y balcón / Dorm. 3: 108
- comedor · Comedor: 108
- cabeza · Living: 108
- geometría · Pasillo y balcón: 81
- puerta · Recibidor / Toilette: 81
- cabeza · Escalera: 81
- puerta · Vestidor / Pasillo: 72
- puerta · Vestidor / Baño suite: 72
- puerta · Dorm. 4 / Pasillo y balcón: 72

## Avisos que quedan en la v11 (no son errores)

- **Superficie >140 m²:** 798 de 936 combinaciones. La combinación por defecto da 134,82 m²; las que se pasan suman lavandería cerrada (+5,74), suite amplia (+5,43), suite grande (+7,37), comedor completo (+2,38) o balcón-escritorio (+1,52).
- **Lavadero en placard:** hay que confirmar con el IPV que vale como "lavadero cubierto".
- **Guardado bajo la escalera:** tiene entre 1,02 y 1,88 m libres. Es un guardado, no un local de paso.

## Correcciones al verificador (falsos positivos, revisados uno por uno)

- Muro cuya punta ya está metida dentro de otro muro: lo marcaba como "hueco entre muros".
- Locales de varios rectángulos (recibidor, escalera): el borde entre dos rectángulos del mismo local lo daba como "local sin cerrar".
- Escalones al borde de la PA: les pedía baranda de 1 m medida desde la PA. Las barandas de la escalera se controlan aparte, en escalera().
- Baranda de madera de la U: ahora se acepta como protección.
- Escritorio del balcón: estaba en el grupo de la PA y el verificador lo tomaba como techo de 0,72.
- Nuevo control: alzada, pedada y ancho de la escalera exterior. Con este control apareció una alzada de 18,9 cm (error real) y un hueco de 27 cm junto al deck.
