# Casa P20 · Estudio interactivo

La base es `3d/index_v11.html` de la revisión `6c0981b`. Este visor es una variante de anteproyecto. El script de despliegue publica este visor en la raíz de https://casa-p20.pages.dev; el modelo 3D v11 original queda en `/v11/` y `/visor/` redirige a la raíz. La referencia de diseño aportada es [Dimasi LXXVIII](https://dimasials.com/construccion-llave-en-mano-modelo-lxxviii/).

Abrir `index.html` en un navegador con WebGL o servir esta carpeta con `python -m http.server 3000`. No requiere CDN. Para recomponer la escena desde la carpeta visor ejecutar `python preparar.py`. Para exportar el HTML autónomo ejecutar `python empaquetar.py` y buscar Casa-P20.html en la carpeta superior al repositorio. Las miniaturas son capturas de las cámaras y deben renovarse si se cambia la geometría. Las bibliotecas de Three.js r147 incluyen la licencia en lib/LICENSE.

## Paisaje

El botón **Paisaje** (prendido por defecto, se recuerda en el navegador) rodea el lote con un entorno ilustrativo de Maipú: la cordillera nevada al oeste según el norte real del estudio solar, precordillera delante, llanura con hileras de álamos y arboledas, algunas casas del barrio, la calle del frente con cordones y columnas de alumbrado, y un bulevar de palmeras al sur. Con el paisaje prendido la vista general baja a la altura de la vereda para mostrar la cordillera detrás de la casa; apagado vuelve la maqueta. En el recorrido el paisaje se ve siempre.

Es una escenografía, no un relevamiento: la traza del barrio, la calle, el bulevar, los vecinos y las alturas de la cordillera (comprimidas a unos 3 km) son aproximados. No proyecta sombras ni interviene en las sondas solares, las colisiones, los clics ni la exportación a Cycles. El código está en `paisaje.js` y `preparar.py` lo agrega al final de `escena.js`.

## Recorrer la casa

Elegí **Recorrer**. Arrastrá para mirar y caminá con WASD, las flechas o el control circular táctil. Shift acelera. El selector superior permite saltar a 20 destinos. Para volver a la maqueta usá Salir o Esc.

- Tocá una hoja o usá E con la indicación en pantalla. La hoja retrocede si se encuentra con el visitante. Desde Controles se pueden accionar las 21 aberturas, incluidas las mamparas telescópicas. Las ventanas opacas del retiro siguen fijas.
- L alterna la luz cercana. También podés tocar luminarias, teclas y televisor. En Controles se manejan 18 zonas de iluminación, la TV y las cortinas. Los botones destacados señalan luces encendidas y aberturas con orden de apertura. Automática restablece el encendido al bajar la altura solar de 3°.
- Desplegá la fecha bajo el selector de ambiente para cambiar día y hora mirando desde adentro. El horario corresponde a Mendoza. En la maqueta se mantiene el estudio solar completo.
- Renders abre siete perspectivas estáticas calculadas en Cycles. Ver en 3D vuelve a la cámara del mismo ambiente. Los encuadres, acabados y la luz artística de estas imágenes pueden diferir de la escena navegable. El fondo de cordillera es ilustrativo y no obstruye el sol.

## Cortinas

En **Controles** o **Estudio solar**, elegí la casa, una zona, un ambiente o un paño. En el recorrido también podés tocar la tela o el cajón para alternar Abierta, Filtro solar y Blackout. Las cuatro salidas tienen controles independientes para la hoja de paso y el fijo. La visita guiada recoge la tela del paso que necesita. Los parasoles verticales exteriores del este siguen siendo independientes.

Se modelaron 16 paños en suite, dormitorios 2 y 3, estudio, living, comedor y cocina. El estudio es un espacio de trabajo independiente con escritorio de 1,80 × 0,80 m, computadora y archivo. El filtro reduce el aporte estimado al 32 % del que tendría el punto descubierto. El blackout lo anula. El render aproxima la luz ambiental por área cubierta y conserva la iluminación eléctrica. No predice lux, pérdidas por rendijas ni desempeño térmico. Las vistas fijas Cycles son anteriores a esta incorporación.

Para obra, coordinar guías y encuentros con carpinterías, manijas y mosquiteros. Prever mantenimiento del vidrio alto. Los 450 W previstos por planta en M01 y M02 son hipótesis del legajo R03. La simulación de dos telas independientes por paño no implica que estén dimensionados o cableados todos los motores. Revisar potencia, arranque, secuencias, cantidad de salidas y mandos locales con los equipos elegidos. La cocina no figura en esas reservas.

Ejecutá `node verificar-rollers.cjs` después de regenerar la escena para comprobar agrupación, transmisión, rayos a la TV y bloqueo de pasos.

## Qué probar

- En Estudio solar mover el día y el minuto o reproducir un ciclo. Al seleccionar planta baja o alta se recortan visualmente techos y paredes conservando sus sombras. La sección de la galería es un ensayo independiente y no modifica la estructura del 3D.
- Probar el 21 de marzo a las 12:30 con cortina alta y a las 8:00 con las bajas. Probar el 21 de junio al mediodía solar con y sin copa caduca. El botón del 15 de junio evalúa ventanas cada 10 minutos de 9 a 16. Los parasoles del este se recogen en invierno.
- En Instalaciones filtrar los puntos por planta y tipo, ampliar la lámina y tocar cada código. PDF imprime las tres plantas y las planillas completas. La última cámara señala en azul la reserva fotovoltaica.
- En Revisión y Ficha técnica están los cambios, criterios y referencias. El cálculo solar usa latitud −33°, longitud −68,8°, UTC−3. La rotación de 13° es aproximada. Usar mensura referida al norte geográfico para ajustar. Las cajas envolventes de los obstáculos simplifican ramas, parasoles y mobiliario.

## Verificación y alcance

`node verificar.mjs` comprueba las coordenadas solares, algunos pasos y las envolventes de los artefactos. Esas cotas de ensayo son manuales y deben mantenerse sincronizadas con la escena. No son una revisión completa de colisiones. Las 936 variantes verificadas en el repositorio corresponden a la v11 anterior.

Se usaron las secciones del reglamento provisorio R02, la planimetría de Las Palmas, el marco legal IPV (págs. 59, 62, 63 y 96 del PDF), la grilla y la memoria. Las discrepancias sobre superficie, reserva de agua, pluviales y pileta requieren resolución escrita. Las instalaciones indican necesidades y posiciones de estudio. No habilitan ejecución, compra de equipos ni solicitud de crédito.

[Descargar las 13 láminas y planillas de instalaciones](P20-Instalaciones.pdf)


## Pruebas y regeneración

En esta carpeta ejecutá `python preparar.py`, `node --check escena.js`, `node verificar.mjs` y `node comprobar.cjs`. La última prueba usa la geometría Three.js anterior a la optimización por material. Comprueba destinos con las hojas abiertas y cerradas, bloqueo del acceso, reapertura al obstruir una hoja, subida y bajada de la escalera y conectividad en grilla de 10 cm con las puertas abiertas, incluidas ambas duchas.

Se modela al visitante como un cilindro de 38 cm de diámetro con avance por subpasos, apoyo en el piso, límite de desnivel, altura libre y colisiones con cajas envolventes y hojas orientadas. Se excluyen algunos detalles decorativos. El borde de la pileta limita el recorrido virtual. Estos ensayos no certifican accesibilidad, seguridad de uso ni gálibos de obra. Revisar en detalle la perfilería, el espacio para las hojas embutidas y las sogas elevadas del tendedero. Confirmar circuitos reales y llaves con el proyectista eléctrico. La luz puntual se aproxima por distancia y piso, con posibles filtraciones a través de tabiques. El visor no calcula lux ni demanda térmica.

Las perspectivas se pueden regenerar en Linux con Node, Blender 4.3, Pillow, NumPy e Intel Open Image Denoise 2.3 en PATH. El proceso escribe la malla en `/tmp/casa.json` y los PNG en `/tmp/p20`. La exportación usa la escena actual, por lo que pueden variar los detalles respecto de los primeros renders.

```sh
node exportar.cjs
blender -b -t 2 -P fotografia.py -- 1280 40 frente jardin aerea pileta
blender -b -t 2 -P fotografia.py -- 1152 16 living suite galeria
python revelar.py frente jardin living suite galeria aerea pileta
python empaquetar.py
```

## R03 · Visitas y documentación

En Recorrer, elegí una visita a jardín, suite o planta alta. Las tres comienzan en el acceso. Arrastrar la cámara o moverse cancela el trayecto. El mapa de situación muestra posición y ruta. Las pruebas recorren las tres secuencias con las aperturas previstas, sin teletransportar entre los extremos. Se ensayó en un navegador con renderizado por software y pantalla táctil emulada. La fluidez en equipos reales depende de su GPU.

Los acabados proceden de Poly Haven, con créditos y licencia CC0 en materiales/LICENCIA.md. El render en vivo utiliza iluminación directa, sombras solares y mapas de contacto aproximados. Las vistas Cycles son fijas y no reflejan todos los cambios menores de equipamiento de cada revisión.

En Instalaciones, Planos PDF, CAD y Cálculos son las copias publicables del [legajo R03](../legajo/README.md). El botón PDF imprime el inventario A4 de la web. Las reservas de recarga E9 y E20 y los puntos D36, D37 y D38 se coordinan con E09. No se presupone autorización de suministro ni se especifican componentes definitivos.

## R04 · Redes 3D

Desde Instalaciones, abrí el explorador o tocá un punto del plano. Buscá T46, D28 o E20. Podés seguir el recorrido, aislar cada red, seleccionar tramos y comparar cruces. Superponer en la casa mantiene visibles los ejes sobre la arquitectura. Ver [guía y regeneración](../legajo/REDES.md) para actualizar datos y descargas antes de empaquetar. Las posiciones y secciones son de coordinación, sin validar para ejecución.
