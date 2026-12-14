# P20 · Legajo de coordinación R03

Empezar por **entrega/00_Guia_y_memoria.pdf** y la pestaña Control del libro de cálculo. Las láminas A2 (594 × 420 mm) se imprimen al 100%. Los DXF R2010 tienen coordenadas en metros, origen local de plantas en el frente izquierdo. Cada lámina es un archivo independiente. Las elevaciones, cortes, unifilares y detalles se organizan como dibujos, sin georreferenciación. Los perfiles del terreno están pendientes de relevamiento.

En E01–E06 se pueden encender las capas VINCULO_* de a una. Expresan la relación entre el grupo y los puntos de la lámina, con referencias de paso en la planta superior. No determinan cañerías, subidas, cajas o longitud de compra. Los puntos son demandas de uso, no todas las posiciones son cajas instalables. La asignación de cinco interiores a tres bancos y los dos VE son hipótesis.

La documentación técnica usa el reglamento provisorio Las Palmas R02, la planimetría y el material IPV del directorio documentos. Las notas y los escenarios se preparan para verificar con profesionales. No hay estudio geotécnico, dimensionamiento sismorresistente, certificación eléctrica, autorización de gas, visaciones o resolución de las consultas al barrio e IPV. La sede pública de Maipú remite a un acceso autenticado. Confirmar el trámite concreto antes de presentarse. No se incluye información personal inventada. Anexos_Las_Palmas conserva extractos originales y copias con P y 20 sólo en encabezado, no firmadas.

## Regeneración en Linux

Se requiere Node, Python 3, fuentes DejaVu Sans, PyMuPDF, python-docx, openpyxl, XlsxWriter, ReportLab y ezdxf. No se necesitan credenciales ni acceso de red.

```sh
cd ../visor
python preparar.py
node --check escena.js
node verificar.mjs
node comprobar.cjs
cd ../legajo
python planos.py
python planilla.py
python carpeta.py
python publicar.py
python ../visor/empaquetar.py
```

El visor genera geometría mediante modelo.cjs. datos.py lee esos muros, algunas envolventes y los puntos de instalaciones.js. Los textos, hipótesis, recorridos, ejemplos de cargas, áreas, detalles y varias proyecciones se coordinan manualmente. Revisar su correspondencia antes de reemitir. Cambiar el libro de Excel no cambia ni los planos ni el modelo. publicar.py audita la lectura de CAD, los puntos del PDF y las sumas iniciales del libro, y copia las descargas al visor. El inventario A4 del botón de impresión se emite por separado.

## Complemento R04

Ver [Redes e instalaciones](REDES.md) para consultar los nuevos recorridos, sus hipótesis y validaciones. Regenerar R04 después de modificar la arquitectura o el inventario base. El anexo conserva los documentos R03 como antecedentes.
