# P20 · Redes de instalaciones R04

Complemento del legajo R03 para Las Palmas, lote P20, Maipú, Mendoza. Estado de coordinación preliminar, sin visar. La arquitectura, las bases de carga y los puntos de necesidad proceden de R03. R04 incorpora ejes de ensayo sobre esa geometría. Aún hay posiciones incompatibles entre sí. No usar para ejecutar, pedir materiales ni certificar.

## Cómo seguir un punto

1. Abrí Casa-P20.html en un navegador WebGL. Entrá en **Instalaciones → Explorar redes en 3D**. También podés tocar un símbolo de la planta y elegir **Seguir en 3D**.
2. Buscá **T46** para el toma de la computadora. La ficha C20 lo sitúa en el ramal T13 del tablero seccional R2. El recorrido desde R2 mide 5,14 m. Al incluir la alimentación se agregan 5,34 m de AS y 10,09 m de AG. Los 20,57 m resultantes combinan tres circuitos con secciones distintas. No constituyen una longitud de cable de una única sección.
3. Usá **Muros**, **Registros** y **Alimentación** para despejar la vista. El filtro de planta elige destinos, conserva el recorrido de otros niveles. Seleccioná un tramo Z para leer los extremos, conductores y área libre geométrica. Esta última no es capacidad eléctrica disponible. En Z0008 podés comparar la señal próxima desde el selector de cruces. Las coordenadas son locales en metros.
4. Probá **D28** para las dos bocas de red del escritorio. **E9** y **E20** son las dos previsiones de recarga. **D36** es la gestión de demanda. **K17** es el mando del estudio y la terraza. **G07** es una vía vacía con guía para el puesto.
5. **Superponer en la casa** muestra los ejes sobre el modelo de arquitectura. Los trazos atraviesan visualmente las superficies para poder seguirlos. **Quitar trazado** limpia la escena. Los grosores y colores son gráficos.

## Archivos

- [PDF A2 de redes](../visor/descargas/Redes.pdf). N00–N07 cubren criterios, cuadros funcionales, montantes, detalles y revisión. C01–C42 identifican los ramales. X01–X27 completan las demás redes. El dibujo general es 1:100 al imprimir en A2 al 100 %. Las ampliaciones propias del PDF llevan su escala. Los esquemas y perfiles son sin escala. Los planos base, unifilares E07 y E08, recarga E09 y comunicaciones E10 están en el legajo R03.
- [CAD](../visor/descargas/Redes.zip). Incluye 77 láminas DXF en metros, índice y P20-XYZ.dxf con los ejes 3D agrupados por capa. Usar XYZ para coordinar. Las láminas individuales son proyecciones y cuadros.
- [Libro de redes](../visor/descargas/Redes.xlsx). Filtrar Destinos por identificador, Tramos por código Z y Registros por J. Encuentros agrupa registros en el mismo lugar. Cruces enumera proximidades geométricas de familias distintas a 5 cm. Es un umbral de detección interno. Cómputo descuenta aristas compartidas del mismo ramal y cuenta las vías independientes por separado. La hoja Recarga ensaya dos cargas sin gestión para ver el esfuerzo sobre cada fase. Inspección queda abierta para registrar los ensayos reales.
- [BIM IFC4](../visor/descargas/Casa-P20-R04.ifczip). Descomprimir como ZIP si el programa necesita el IFC. Incluye muros con huecos, superficies de piso de referencia, apoyos conceptuales, destinos, registros y ejes con propiedades P20_Redes. Los cilindros tienen diámetro gráfico común de 36 mm. Los marcadores, espesores y apoyos son simbólicos. No hay uniones MEP de fabricación ni dimensionamiento resistente. Consultar los valores de ensayo en propiedades. Modelo local sin georreferencia.
- Los archivos enlazados se entregan también en la carpeta Redes del ZIP y en el panel Instalaciones del visor autónomo.

## Decisiones pendientes antes de obra

- Confirmar el reglamento definitivo del barrio, la mensura y la aceptación del IPV. La memoria descriptiva IPV prohíbe caños plásticos en la instalación eléctrica. Verificar canalización metálica y sus accesorios, puesta a tierra, continuidad y protección anticorrosiva con el profesional. Resolver pilastra compartida, factibilidad y esquema de suministro. No se cuenta con potencia concedida.
- El cálculo R04 usa el camino mayor al extremo de cada ramal, con hipótesis resistivas y carga concentrada. R03 emplea largos preliminares distintos. Conservar ambas referencias para revisión. Resolver cajas accesibles, trazado físico, secciones por calentamiento y caída, corrientes de falla, selectividad, protecciones diferenciales, corte, equipotencialidad y ensayos. Los grupos de iluminación, motores y señales no definen todos los retornos ni borneras de equipo. La reserva de espacio PE en AG no presupone PE de la distribuidora.
- Las coincidencias y cruces son alertas, incluso en extremos comunes. Revisar también redes de la misma familia, apoyos, escaleras, doble altura, fundaciones, zonas de ducha y pileta. Hay vías superpuestas. Los 330 identificadores J son candidatos para revisión y consolidación, no cantidades de cajas para comprar. Las guías G son reservas. Faltan curvas reales y holguras.
- Antes de atravesar losas, definir pases y sellos con el calculista sismorresistente. Faltan geotecnia, cálculo estructural y topografía. No perforar a partir de este modelo.
- H01–H04 y G01 son esquemas de coordinación. Faltan pendientes, receptores de condensados, caudales, presiones, diámetros, infiltración y tratamiento autorizados. Resolver por escrito los 500 L máximos del barrio frente al mínimo de 850 L del IPV, la descarga pluvial y la aceptación de vivienda eléctrica. Gas sólo como alternativa. Validar climatización y FV con equipos, datos climáticos y proyecto de cubierta.

## Regeneración

Desde el repositorio, tras actualizar el visor y el legajo base según el README, ejecutar los siguientes comandos. El exportador IFC utiliza IfcOpenShell 0.8.3.post2. El resto de las dependencias figura en el README del legajo.

```sh
python legajo/atlas.py
python legajo/bim.py
python visor/empaquetar.py
```

La primera orden genera y verifica el PDF, DXF, libro y datos del visor a partir de datos.py y redes.py. La segunda valida el esquema IFC y la geometría de los objetos, incluyendo los extremos de los tramos. Las validaciones de archivos y conectividad no certifican el proyecto.
