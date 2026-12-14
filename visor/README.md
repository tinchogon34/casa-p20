# Casa P20 · Estudio interactivo

La base es `3d/index_v11.html` de la revisión `6c0981b`. Este visor es una variante de anteproyecto. El despliegue original y las láminas del repositorio no se han actualizado. La referencia de diseño aportada es [Dimasi LXXVIII](https://dimasials.com/construccion-llave-en-mano-modelo-lxxviii/).

Abrir `index.html` en un navegador con WebGL o servir esta carpeta con `python -m http.server 3000`. No requiere CDN. Para recomponer la escena desde la carpeta visor ejecutar `python preparar.py`. Para exportar el HTML autónomo ejecutar `python empaquetar.py` y buscar Casa-P20.html en la carpeta superior al repositorio. Las miniaturas son capturas de las cámaras y deben renovarse si se cambia la geometría. Las bibliotecas de Three.js r147 incluyen la licencia en lib/LICENSE.

## Qué probar

- En Estudio solar mover el día y el minuto o reproducir un ciclo. Al seleccionar planta baja o alta se recortan visualmente techos y paredes conservando sus sombras. La sección de la galería es un ensayo independiente y no modifica la estructura del 3D.
- Probar el 21 de marzo a las 12:30 con cortina alta y a las 8:00 con las bajas. Probar el 21 de junio al mediodía solar con y sin copa caduca. El botón del 15 de junio evalúa ventanas cada 10 minutos de 9 a 16. Los parasoles del este se recogen en invierno.
- En Instalaciones filtrar los puntos por planta y tipo, ampliar la lámina y tocar cada código. PDF imprime las tres plantas y las planillas completas. La última cámara señala en azul la reserva fotovoltaica.
- En Revisión y Ficha técnica están los cambios, criterios y referencias. El cálculo solar usa latitud −33°, longitud −68,8°, UTC−3. La rotación de 13° es aproximada. Usar mensura referida al norte geográfico para ajustar. Las cajas envolventes de los obstáculos simplifican ramas, parasoles y mobiliario.

## Verificación y alcance

`node verificar.mjs` comprueba las coordenadas solares, algunos pasos y las envolventes de los artefactos. Esas cotas de ensayo son manuales y deben mantenerse sincronizadas con la escena. No son una revisión completa de colisiones. Las 936 variantes verificadas en el repositorio corresponden a la v11 anterior.

Se usaron las secciones del reglamento provisorio R02, la planimetría de Las Palmas, el marco legal IPV (págs. 59, 62, 63 y 96 del PDF), la grilla y la memoria. Las discrepancias sobre superficie, reserva de agua, pluviales y pileta requieren resolución escrita. Las instalaciones indican necesidades y posiciones de estudio. No habilitan ejecución, compra de equipos ni solicitud de crédito.

[Descargar las 12 láminas y planillas de instalaciones](P20-Instalaciones.pdf)
