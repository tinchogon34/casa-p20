const icons={bolt:'M14 2 4 14h7l-1 8 10-13h-7Z',
 box:'M3 7 12 2 21 7V17L12 22 3 17Z M3 7 12 12 21 7 M12 12V22',
 sun:'M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5M17 12a5 5 0 1 0-10 0 5 5 0 1 0 10 0',
 info:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 11v5m0-9v.5',
 full:'M8 3H3v5m13-5h5v5M3 16v5h5m8 0h5v-5',
 plus:'M12 4v16M4 12h16',minus:'M4 12h16',reset:'M4 10a8 8 0 1 1 1 7M4 4v6h6',
 list:'M8 4H5v17h14V4h-3M8 2h8v4H8zM8 11l1 1 2-2m2 1h3m-8 5 1 1 2-2m2 1h3',
 close:'M5 5l14 14M5 19 19 5',orbit:'M4 9c-7 6 7 11 15 6s-1-9-10-8M12 4 8 7l4 3M12 13v.1',wheel:'M6 8a6 6 0 1 1 12 0v8a6 6 0 1 1-12 0ZM12 6v4'
};
document.querySelectorAll('[data-icon]').forEach(b=>{
 b.insertAdjacentHTML('afterbegin','<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+icons[b.dataset.icon]+'"/></svg>');
 if(b.title)b.setAttribute('aria-label',b.title);
});
const el=id=>document.getElementById(id);
el('exit').onclick=()=>el('doc').close();
el('doc').onclick=e=>{if(e.target===el('doc')&&e.clientX<el('doc').getBoundingClientRect().left)el('doc').close()};
function openDoc(content){
 el('details').innerHTML='<div class="eyebrow">CASA P20 · ANTEPROYECTO</div>'+content;
 el('doc').showModal();el('doc').scrollTop=0;
}
const base='https://github.com/tinchogon34/casa-p20/blob/6c0981b/documentos/';
const ref='https://dimasials.com/construccion-llave-en-mano-modelo-lxxviii/';
const source=(url,title)=>'<a href="'+url+'" target="_blank" rel="noopener">'+title+' ↗</a>';
const links='<h3>Documentación de referencia</h3><p>'+[
 ['barrio/Planimetria Las Palmas-1.pdf','Planimetría de Las Palmas'],
 ['barrio/Reglamento Provisorio de construccion Las Palmas.pdf','Reglamento provisorio R02'],
 ['ipv/marco-legal.pdf','IPV · Resolución 609/23, pág. 96 del PDF'],
 ['ipv/Grilla-documentacion-tecnica.pdf','IPV · Grilla de documentación técnica'],
 ['ipv/Memoria-descriptiva-de-vivienda.pdf','IPV · Memoria descriptiva']
].map(([url,label])=>source(base+encodeURI(url),label)).join('<br>')+'</p>';
const climate=window.livingPlan?`<h2>Sol sobre el living</h2>
<p>La galería mide 3 m. El paño alto fijo de 1,20 × 0,65 m mira al jardín. Probá el 21 de junio y el 21 de diciembre y compará el sol que recibe cada abertura.</p>
<p>Los medidores estiman la fracción de vidrio soleada con una orientación supuesta de 13°. El corte inferior estudia únicamente el ventanal bajo. La luz difusa y el consumo energético requieren otro cálculo.</p>`:window.alignedPlan?`<h2>Sol y sombra · ${document.title.replace('P20 · ','')}</h2>
<p>Elegí la fecha y la hora de Mendoza. La flecha norte usa una rotación estimada de 13°. La orientación debe confirmarse con la mensura.</p>
<p>La galería de 3 m protege las corredizas del living y del comedor, que tienen cortinas independientes. El estudio recibe luz por su ventana norte. La escalera y la doble altura no tienen ventanas en planta alta.</p>
<p>Los porcentajes estiman puntos del vidrio con sol directo. No equivalen a iluminancia ni a demanda térmica.</p>`:`<h2>Sol y sombra en C6b</h2>
<p>Elegí la fecha y la hora de Mendoza. La flecha norte usa una rotación estimada de 13°. La orientación debe confirmarse con la mensura.</p>
<p>Las cortinas del living y comedor se controlan por separado. Se mantiene la doble altura sobre la mesa. La escalera y el vacío del comedor quedan sin ventanas en la planta alta. La galería protege las aberturas del norte. En invierno el tendedero puede dar sombra al dormitorio.</p>
<p>Los porcentajes estiman puntos del vidrio con sol directo. No equivalen a iluminancia ni a demanda térmica.</p>`;
el('climate').onclick=()=>openDoc(climate);
let audit=`<h2>Plantas · C6b</h2>
<a class="cgo" download="P20-C6b.pdf" href="${window.hallL?'c6b/Plantas.pdf':'c6b/libre/Plantas.pdf'}">Descargar plantas y corte en PDF</a>
<div id="cnav"></div>
<img class="drawing" src="${window.hallL?'c6b/planta.png':'c6b/libre/planta.png'}" alt="Planta baja C6b con acceso al vestidor al lado del comedor">
<h3>Cocina · ventana de 1,50 × 0,80 m</h3>
<p>En Controles, elegí «Cocina · proyectante» para abrir el paño superior de 30 cm hacia afuera. El fijo mide 50 cm y el antepecho está a 1,20 m del piso. El roller se maneja desde el grupo Cocina. El estudio solar incluye la celosía fija.</p>
<img class="drawing" src="c6b/cocina.jpg" alt="Vista desde el comedor hacia la isla y la heladera doble">
<img class="drawing" src="c6b/cocina.png" alt="Frente de 4 m con módulos y cotas en centímetros">
<p>H indica torre de horno y microondas. LV indica lavavajillas. Verificar la apertura de la heladera, el espacio entre el anafe y el vano, y el dintel. La celosía bajo el alero existente requiere consulta al barrio por el retiro frontal.</p>
<img class="drawing" src="c6b/frente.jpg" alt="Celosía exterior bajo el alero de la cocina">
<h3>Balcón en L y churrasquera</h3><p>El balcón gira junto al estudio sobre la cubierta del living. El retorno de 2,80 × 2,40 m (6,72 m² brutos) termina en línea con el techo de la cochera. Revisar estructura, impermeabilización, desagües y barandas. La churrasquera queda afuera del poste este, con salida vertical independiente. El art. 3.15 de Las Palmas exige que una parrilla sola se ubique desde los 15,19 m. La posición dibujada queda antes de esa línea y no cumple esa condición. Requiere revisión con el barrio y cálculo del tiraje.</p>
<img class="drawing" src="c6b/jardin.jpg" alt="Churrasquera vista desde el jardín, al exterior de la columna"><img class="drawing" src="c6b/balcon.jpg" alt="Balcón en L junto al estudio">
<img class="drawing" src="c6b/alineacion.jpg" alt="Vista lateral del balcón alineado con la cubierta de la cochera">
<img class="drawing" src="c6b/tiraje.png" alt="Corte esquemático de la campana y el conducto al exterior de la terraza">
<h3>Privacidad del hall</h3><p>El paño de 1,30 m llega al cielorraso y tiene 14 cm de espesor con la piedra. La consola mide 96 × 22 cm. Quedan 1,12 m para girar hacia la cocina. El interruptor del hall controla la luz cálida del muro.</p>
<img class="drawing" src="${window.hallL?'c6b/acceso.jpg':'c6b/libre/acceso.jpg'}" alt="Paño de piedra frente al acceso"><img class="drawing" src="${window.hallL?'c6b/giro.jpg':'c6b/libre/giro.jpg'}" alt="Vista lateral del recibidor">
<h3>Medidas interiores</h3>
<p>Dormitorio de 3,94 × 3,62 m. Vestidor de 2,20 × 3,62 m con 1 m entre muebles. Baño de 1,62 × 3,62 m. Living de 4,65 × 3,20 m y comedor de 3,50 × 3,20 m con límites orientativos.</p>
<p>El cerramiento este de la suite sigue una sola línea. La planta alta conserva la distribución interior de C y suma el balcón lateral. El vacío queda sobre el comedor.</p>
<h3>Ventanas de baños y dormitorios</h3>
<p>El toilette y el baño de arriba tienen ventanas de 40 × 100 cm en el lateral oeste, a 1,25 m del piso de cada baño. En Controles buscá «ventana oeste». Los 5 cm de inclinación son ilustrativos. Falta validar el límite del 25 % con el barrio y dimensionar la extracción.</p>
<img class="drawing" src="c6b/ventanas-pa.png" alt="Ventanas alineadas a 4,95 m de la línea municipal y detalle de aberturas">
<h3>Planta alta</h3><p>Ambos dormitorios tienen una sola ventana de 2,00 × 1,40 m al frente. El lateral del dormitorio 3 hacia la cochera queda cerrado. El baño y los dos dormitorios se alinean sobre el eje de 7,00 m hacia el distribuidor. Cada dormitorio mide 2,97 × 3,34 m (9,92 m² antes de descontar el guardado). Junto a cada puerta hay un nicho de 1,80 × 0,60 m con retorno de 10 cm. El baño de 1,50 × 3,34 m conserva ducha y bidet. Verificar el herraje telescópico y las terminaciones antes de fabricar. El estudio en L queda en 9,63 m² útiles aproximados.</p><img class="drawing" src="c6b/alta.png" alt="Estudio con terraza, dos dormitorios, baño y vacío sobre el comedor">
<h3>Dormitorios de planta alta</h3><img class="drawing" src="c6b/dormitorios.png" alt="Camas, pasos y placares de los dormitorios 2 y 3"><h3>Estudio y guardado</h3>
<p>Biblioteca de pared a pared de 2,69 × 0,34 m y escritorio de 1,80 × 0,80 m. Hay 1,70 m entre muebles, incluida la silla. La única abertura exterior es la corrediza centrada de 1,80 × 2,10 m hacia el balcón. En Controles, la luz del estudio enciende también los LED de los estantes.</p>
<img class="drawing" src="c6b/estudio.png" alt="Planta ampliada y dos vistas del estudio con biblioteca de pared a pared">
<h3>Lavadero bajo la escalera</h3>
<img class="drawing" src="${window.hallL?'c6b/lavadero.png':'c6b/libre/lavadero.png'}" alt="Detalle de la lavandería y su acceso">
<p>La mesa de luz derecha se reduce a 27 cm para liberar el paso. El tendedero descubierto se ubica detrás de la cochera. Desde la galería se accede por una corrediza de 90 cm. Los dos cierres opacos de 5 cm dejan 2,15 × 2,15 m estimados (4,62 m²). Verificar dimensiones terminadas, privacidad, humo y conexión con la zona de servicio según el art. 3.14. Revisar la salida al exterior del ítem 14 del IPV, la altura útil de lavado, la ventilación y la estructura.</p>
<img class="drawing" src="c6b/tendedero.jpg" alt="Patio descubierto con cuatro sogas detrás de la cochera">
<p>Estimación por ejes de 93,82 m² en planta baja y 45,95 m² en planta alta. Confirmar perímetro y semicubiertos antes de considerar la alternativa de 140 m². Instalaciones y documentación técnica de la versión previa pendientes de revisión.</p>
<p class="archives"><a href="anterior.html">Modelo anterior con instalaciones</a> · <a href="opcion-c/index.html">Opción C</a></p>
${links}`;
if(window.hallL){
 audit=audit.replace('Plantas · C6b','C6b · Hall en L').replace(/<h3>Privacidad del hall.*?<\/p>/,
 '<h3>Recibidor en L · alternativa</h3><p>La puerta abre a la derecha. Para llegar al comedor, girá hacia la escalera y rodeá la pared de piedra. El frente mide 1,15 m. Los pasos nominales son de 1,51 m junto a la escalera y 1,30 m hacia el comedor. El interruptor del hall controla la luz sobre la consola. El lavadero abre hacia adentro. Para comparar, elegí Hall libre en el selector junto a Recorrer. El cambio recarga la vista y reinicia puertas y luces.</p>');
}else{
 audit=audit.replace('Plantas · C6b','C6b · Hall libre');
}
if(window.livingPlan){
 audit=`<h2>Living 2 m · Anteproyecto</h2>
 <p>Elegí una vista para recorrerla. Para volver a la otra casa, seleccioná «C6b original» en el encabezado.</p>
 <div id="cnav"></div>
 <h3>Planta alta · salida independiente</h3>
 <img class="drawing" src="c6b/living/alta.webp" alt="Estudio junto a la escalera y pasarela entre la biblioteca y el vacío">
 <p>Estudio de 2,96 × 2,60 m, biblioteca de pared a pared, escritorio de 1,80 m. Pasarela de 1 m y puerta vidriada al balcón. Escalera de 90 cm libres por tramo. El retorno de terraza mide 1,60 × 2,40 m nominales.</p>
 <h3>Planta baja · galería de 3 m</h3>
 <img class="drawing" src="c6b/living/baja.webp" alt="Living y comedor hacia la galería">
 <p>Living de 4,10 × 3,20 m con un vacío de 2 × 3,20 m y hasta 5,85 m de alto. Suite con dormitorio de 3,94 × 3,27 m. Lavadero con un solo lavarropas. Las imágenes ilustran el hall en L.</p>
 <h3>Diferencia de costo frente a C6b original</h3>
 <p>Usá una sola moneda y precios instalados de la misma fecha. La superficie de galería disminuye 3,37 m² y el acabado de terraza 7,27 m². Cotizá la estructura una sola vez, dentro del rubro que corresponda.</p>
 <form id="estimate">
 <label>Presupuesto original completo<input name="base" type="number" min="1" step="any" required></label>
 <label>Adicionales totales de la variante<input name="extras" type="number" min="0" step="any" required></label>
 <label>Ahorro total de obra<input name="saving" type="number" min="0" step="any" required></label>
 <output aria-live="polite">Completá los tres importes para comparar.</output></form>
 <p>Incluí en los adicionales la nueva estructura, ventana alta, protecciones, puerta y cambios de cubierta. Pedí por separado los ahorros de galería, terminaciones y recortes en planta baja. Si ya se construyó, sumá demoliciones y refuerzos.</p>
 <p>Falta validación del IPV, mensura, cálculo sísmico y proyecto de instalaciones. Las láminas técnicas de C6b original corresponden a la otra opción.</p>${links}`;
}
function setupEstimate(){
 const form=el('estimate');
 if(!form)return;
 const out=form.querySelector('output');
 const format=n=>n.toLocaleString('es-AR',{maximumFractionDigits:2});
 form.onsubmit=e=>e.preventDefault();
 form.oninput=()=>{
  const [base,extras,saving]=[...form.querySelectorAll('input')].map(i=>i.valueAsNumber);
  if(!form.checkValidity()||base+extras<saving){
   out.textContent='Ingresá tres importes válidos. Usá 0 si no hay adicionales o ahorros.';
   return;
  }
  const diff=extras-saving;
  out.textContent='Total '+format(base+diff)+' · '+(diff===0?'Sin cambio':(diff>0?'Aumento ':'Ahorro ')+format(Math.abs(diff))+' ('+format(100*Math.abs(diff)/base)+' %)');
 };
}
if(window.alignedPlan){
 const flush=window.flushPlan;
 audit=`<h2>${document.title}</h2><p>Pasillo de 1 m, dos dormitorios de 2,97 × 3,34 m y estudio de 7,83 m² con biblioteca. Doble altura sobre el comedor. Galería de 3 m sin balcón.</p>
 <div id="cnav"></div>
 <p>${flush?'Cocina y toilette adelantados 38 cm. La puerta conserva 1,58 m de retiro respecto al frente.':'El piso superior sobresale 38 cm sobre cocina y toilette. La puerta queda 1,20 m detrás del frente de planta baja.'}</p>
 <p>Estimación por ejes · ${flush?'140,95':'138,64'} m². Por caras exteriores · ${flush?'149,45':'146,99'} m². Se descuentan escalera y vacío en PA, sin cochera, aleros ni galería. Consultar el criterio de cómputo del IPV. Ninguna variante está aprobada.</p>
 <p>Living de 4,90 × 3,20 m. Corrediza del comedor de 2,50 m. Revisar apoyos, dinteles y comportamiento sísmico con el calculista.</p>
 <h3>Planta baja · hall en L</h3><img class="drawing" src="${flush?'c6b/alineado/frente.png':'c6b/alineado/base.png'}" alt="Proyección de la planta alta">
 <h3>Planta alta</h3><img class="drawing" src="c6b/alineado/alta.png" alt="Distribución sin balcón">
 <a download="P20-alineaciones.pdf" href="c6b/alineado/planos.pdf">Descargar las dos variantes en PDF</a>${links}`;
}
if(window.arcoPlan){
 audit=`<h2>P20 · Hall con arco</h2><p>Planta baja con el ingreso y el muro del hall corridos 40 cm hacia la cochera. Cocina de 3,60 m con desayunador de 1,90 × 0,80 m. Escalera en L de 1 m: 12 alzadas al norte, descanso de 1 × 1 m y 6 alzadas al este, sobre el lavadero.</p>
 <div id="cnav"></div>
 <p>Toilette de 1,68 × 1,50 m con corrediza de 82 cm. Lavadero de 1,30 × 2,68 m con pileta, lavarropas y mesada, con puerta de 85 cm desde el distribuidor. Distribuidor de 1,05 × 2,54 m detrás de la TV, con arco de 2,40 m al living, puerta de 90 cm al vestidor y vidrio alto de 1,50 × 0,35 m.</p>
 <p>Supuesto del 3D, pendiente en las láminas: el segundo tramo desembarca en un rellano de planta alta sobre el lavadero y el distribuidor, con baranda hacia el living. La doble altura queda en la franja entre la TV y el estudio. Revisar en corte el hueco de losa, las vigas, los apoyos y la altura libre.</p>
 <p>Planta alta, estudio y galería como en Estudio alineado. Superficie por ejes con el rellano supuesto: PB 91,89 + PA 51,27 = <b>143,16 m²</b>. Son 4,52 m² más que Estudio alineado y supera los 140 m² de la alternativa I del IPV. Casi todo el aumento viene de cerrar parte de la doble altura para llegar con la escalera en L. Con el mismo criterio de la tabla del proyecto, sin validar por el IPV. Ninguna variante está aprobada.</p>
 <h3>Planta baja con arco</h3><img class="drawing" src="c6b/arco/planta-baja.png" alt="Planta baja con arco, escalera en L, toilette y lavadero ampliados">
 <h3>Detalle del hall</h3><img class="drawing" src="c6b/arco/detalle.png" alt="Detalle de tabiques y espacio bajo la escalera">
 <a download="P20-Hall-L.pdf" href="c6b/arco/P20-Hall-L.pdf">Descargar las dos láminas en PDF</a>${links}`;
}
if(window.accesoPlan){
 audit=`<h2>P20 · Acceso y suite al patio</h2><p>Los ventanales del living y del comedor avanzan 30 cm hacia el jardín. Suman 1,90 m² interiores y la galería queda de 2,60 m. El sector social llega a unos 36,5 m². Vanos de 3,32 m en el living y 2,50 m en el comedor, con 35 cm entre ambos.</p>
 <div id="cnav"></div>
 <p>Piedra clara irregular en L de 2,71 m hacia el hall y 1,90 m hacia el living, donde apoya la TV. Termina en el paso a la suite, de 1,47 × 1,00 m, con jambas, dintel y puertas en blanco cálido y armario de roble al fondo. Vestidor con ventana V1 traslúcida de 0,40 × 1,40 m hacia la galería: paño inferior fijo y superior que abre hacia adentro.</p>
 <p>Lavadero de 2,47 × 1,66 m con pileta, lavarropas y un guardado nuevo de 1,55 × 0,45 m con corredizas. Quedan 1,21 m libres al frente. Puerta de entrada de 1,15 m retranqueada 42 cm. Cocina de 3,60 m con desayunador de 1,90 × 0,80 m.</p>
 <p>Supuestos del 3D, pendientes en las láminas: la escalera en L desembarca en un rellano de planta alta sobre el lavadero y el paso, y una viga sostiene el muro del estudio sobre el sector ampliado. El vano de 3,32 m ocupa el paño que Estudio alineado reservaba para un apoyo bajo la biblioteca. Un profesional debe definir viga, apoyos y respuesta sísmica antes de adoptarlo.</p>
 <p>Superficie por ejes con el rellano supuesto: PB 92,93 + PA 51,27 = <b>144,20 m²</b>. Son 5,56 m² más que Estudio alineado y supera los 140 m² de la alternativa I del IPV. El avance del ventanal suma 1,96 m². Con el mismo criterio de la tabla del proyecto, sin validar por el IPV. Ninguna variante está aprobada.</p>
 <h3>Planta baja</h3><img class="drawing" src="c6b/acceso/planta-baja.png" alt="Planta baja con suite al patio y living ampliado">
 <h3>Living, comedor y galería</h3><img class="drawing" src="c6b/acceso/sector-social.png" alt="Avance de 30 cm hacia el jardín">
 <h3>Detalle del acceso</h3><img class="drawing" src="c6b/acceso/detalle.png" alt="Detalle del ingreso y del paso transversal">
 <h3>Guardado y cochera</h3><img class="drawing" src="c6b/acceso/guardado.png" alt="Guardado del lavadero y alternativa de cochera">
 <p>La cochera de 5,40 m, que corre la casa 90 cm hacia el fondo, y los ventanales plegables son alternativas en estudio y no están en el 3D.</p>
 <h3>Planta alta · dos opciones en estudio</h3>
 <p>Están en el 3D: elegí «Acceso · PA con altura» o «Acceso · PA sin altura» en el selector de diseño. «Con altura» conserva un vacío de 5,08 m² sobre el living y suma 144,92 m². «Sin altura» deja el living a un nivel y suma 144,43 m². Son estimaciones que descuentan el hueco de la escalera, otro criterio que el de los 144,20 m² de Acceso. Ambas superan los 140 m².</p>
 <img class="drawing" src="c6b/acceso/pa-con-altura.png" alt="Planta alta con vacío sobre el living">
 <img class="drawing" src="c6b/acceso/pa-sin-altura.png" alt="Planta alta sin vacío sobre el living">
 <a download="P20-Plantas-altas.pdf" href="c6b/acceso/P20-Plantas-altas.pdf">Las dos plantas altas en PDF</a> · <a download="P20-Acceso.pdf" href="c6b/acceso/P20-Acceso.pdf">Descargar las láminas en PDF</a> · <a download="P20-Plegables.pdf" href="c6b/acceso/P20-Plegables.pdf">Alternativa plegable en PDF</a>${links}`;
}
if(window.paPlan){
 const con=window.paPlan==='altura';
 audit=audit.replace(/<h2>[\s\S]*?<div id="cnav"><\/div>/,`<h2>P20 · Planta alta ${con?'con altura':'sin altura'}</h2><p>${con?'Un vacío de 5,08 m² sobre el living, con vidrio alto fijo hacia el jardín. El dormitorio 3 ventila al este.':'Living con techo a un nivel y cubierta baja sin acceso. El dormitorio 3 ventila al jardín.'} La planta baja es la de Acceso.</p>
 <div id="cnav"></div>
 <p>Dos dormitorios de 3,00 × 3,00 m con placard incluido, baño de 2,70 × 1,50 m, estudio en L de 6,53 m² con balcón de 1,85 × 1,05 m sobre el ingreso, pasillo recto de 1,00 m entre caras y guardado de 1,62 × 1,86 m (3,01 m²) sobre el lavadero.</p>
 <p>El guardado reemplaza al armario de ropa blanca. Lleva tabiques de Durlock de 10 cm de piso a techo, puerta de 80 cm hacia adentro y estantes en L de 40 y 35 cm. El Durlock es cerramiento, no apoyo: la losa nueva de 1,325 × 1,96 m, su carga y los anclajes requieren cálculo.</p>
 <p>Superficie estimada: PB 98,27 + PA ${con?'46,65':'46,16'} = <b>${con?'144,92':'144,43'} m²</b>. Descuenta el hueco de la escalera y excluye balcón, galería, porche y cochera. Supera los 140 m². Consultar el criterio al IPV.</p>
 <p>Supuestos del 3D que las láminas no definen: ${con?'vidrio alto entre 70 cm y 2,40 m del piso de planta alta, ':''}ventanas con antepecho de 1 m, contenido de los estantes y equipos de cubierta corridos 60 cm. El muro este de los dormitorios cae sobre la cocina y el living, sin muro debajo, y los dormitorios vuelan 80 cm sobre el frente: necesitan vigas y apoyos que debe definir un profesional.</p>
 <img class="drawing" src="c6b/acceso/${con?'pa-con-altura':'pa-sin-altura'}.png" alt="Planta alta ${con?'con':'sin'} altura">`)
 // El texto de superficie y el rellano corresponden a la planta alta de Acceso.
 .replace(/<p>Supuestos del 3D, pendientes en las láminas:[\s\S]*?Ninguna variante está aprobada\.<\/p>/,'')
 .replace(/<h3>Planta alta · dos opciones en estudio<\/h3>[\s\S]*?(?=<a download="P20-Plantas-altas)/,'<h3>Descargas</h3>');
}
if(window.dobleAmplia){
 audit=audit.replace(/<h2>[\s\S]*?(?=<h3>Descargas<\/h3>)/,`<h2>P20 · A · Con doble altura, sin balcón</h2><p>Dos dormitorios al frente, estudio lateral y un vacío de 5,58 m² sobre el living. La planta baja es la de Acceso.</p>
 <div id="cnav"></div>
 <p>Dormitorio de la bebé de 3,00 × 3,00 m. Dormitorio 3 de 9,11 m² en L, que ocupa el lugar del balcón, con placard de 1,10 × 0,60 m. Los dos tienen ventana de 1,80 m a la calle. Estudio de 3,00 × 2,04 m con ventana al este, escritorio de 1,60 × 0,70 m y biblioteca de 3,00 m. Baño en L de 4,82 m² con mesada de 1,40 × 0,43 m. Pasillo de 1,00 m.</p>
 <p>Superficie estimada: PB 98,27 + PA 42,50 = <b>140,77 m²</b>. <b>Supera en 0,77 m² el objetivo de 140 m².</b> Si el IPV computa el vacío, el total llega a 146,35 m². Descuenta el hueco de la escalera y excluye galería, porche y cochera. Confirmar el criterio con el IPV.</p>
 <p>Supuestos del 3D que las láminas no definen: la mampara telescópica y las alturas de las ventanas. Un profesional debe definir el borde de losa del vacío, su baranda segura para niños, las vigas y los apoyos. Revisar también desagües, altura de paso en la escalera, ventilación y el ancho útil del dormitorio en L.</p>
 <p><a href="pa3/index.html#a">Maqueta 3D de la planta alta</a></p>
 <img class="drawing" src="pa3/a.png" alt="Alternativa A con doble altura"><h3>Frente</h3><img class="drawing" src="pa3/frente-a.png" alt="Frente propuesto">`)
 .replace(/<a download="P20-Plantas-altas\.pdf"[^>]*>[^<]*<\/a>/,'<a download="P20-PA.pdf" href="pa3/plantas.pdf">Alternativas A y B en PDF</a>');
}else if(window.opcionTres){
 const con=window.paPlan==='altura',fr=window.frenteEstudio;
 const drawings={altura:{visera:'pa3-anterior/a.png',abierto:'pa3-anterior/a-abierto.png',base:'pa3-anterior/a-base.png'},nivel:{visera:'pa3/b.png',abierto:'pa3-anterior/b-abierto.png',base:'pa3-anterior/b-base.png'}},fronts={visera:'pa3/frente-techo.png',abierto:'pa3-anterior/frente.png',base:'pa3-anterior/frente-base.png'};
 const balcony=fr==='base'?'':`<h3>Balcón${fr==='visera'?' con visera grafito':' abierto'} · en consulta</h3><p>Balcón de 3,56 × 0,80 m entre paredes, corrediza de 2,20 m y pared lateral de 18 cm.${fr==='visera'?' Visera de 3,74 × 0,80 m y canto de 20 cm, alineada con el frente y el borde superior del dormitorio.':''}</p><p><b>Falta la autorización del barrio.</b> El piso queda a 1,20 m del lindero y la regla general del art. 2.7 pide 3 m. La pared lateral no garantiza una excepción. Si el IPV computa los 2,99 m² del balcón, la casa llega a ${con?'143,77':'143,27'} m².</p>`;
 audit=audit.replace(/<h2>[\s\S]*?(?=<h3>Descargas<\/h3>)/,`<h2>P20 · Opción 3 ${con?'con altura':'sin altura'}</h2><p>Estudio al frente, baño en L y dormitorio para la bebé. ${con?'Un vacío de 2,59 m² sobre el living. El dormitorio flexible ventila al este.':'Living con techo a un nivel. El dormitorio flexible ventila al jardín.'} La planta baja es la de Acceso.</p>
 <div id="cnav"></div>
 <p>Dos dormitorios de 3,00 × 3,00 m con placard incluido. Estudio de 6,22 m² con ventanal de 2,20 m a la calle, biblioteca de 2,50 m y escritorio de 1,40 × 0,65 m. Baño en L de 4,82 m² sobre el lavadero, con puerta corrediza, mesada de 1,40 × 0,43 m, cajones y estantes para toallas, y ducha de 1,10 × 0,82 m junto a una ventana lateral alta. Pasillo de 1,00 m. Sin cuarto de guardado.</p>${balcony}
 <p>Superficie estimada${fr==='base'?'':' sin computar el balcón'}: PB 98,27 + PA ${con?'42,50':'42,01'} = <b>${con?'140,77':'140,28'} m²</b>. <b>Supera en ${con?'0,77':'0,28'} m² el objetivo de 140 m².</b>${con?' Si el IPV computa el vacío, el total llega a 143,36 m².':''} Descuenta el hueco de la escalera y excluye galería, porche y cochera. Confirmar el criterio con el IPV.</p>
 <p>Supuestos del 3D que las láminas no definen: ${fr==='base'?'una cubierta baja sobre el ingreso en lugar del balcón, ':''}la mampara telescópica y las alturas de las ventanas. Los muros de planta alta que no caen sobre muros de planta baja necesitan vigas y apoyos que debe definir un profesional. Revisar también desagües, altura de paso en la escalera y ventilación.</p>
 <p><a href="${con||fr!=='visera'?'pa3-anterior/index.html':'pa3/index.html'}#${con?'a':'b'}${fr==='visera'?'':'-'+fr}">Maqueta 3D de la planta alta</a></p>
 <img class="drawing" src="${drawings[window.paPlan][fr]}" alt="Opción 3 ${con?'con':'sin'} doble altura"><h3>Frente</h3><img class="drawing" src="${fronts[fr]}" alt="Frente propuesto">`)
 .replace(/<a download="P20-Plantas-altas\.pdf"[^>]*>[^<]*<\/a>/,'<a download="P20-Opcion-3.pdf" href="'+(con||fr!=='visera'?'pa3-anterior/plantas.pdf':'pa3/plantas.pdf')+'">Opción 3 en PDF</a>');
}
if(window.alignedPlan||window.livingPlan){
 audit=audit.replace('<div id="cnav"></div>',`<div id="cnav"></div>
 <h3>Antebaño abierto al vestidor</h3>
 <p>Antebaño de 1,62 × 1,15 m con ventana fija traslúcida V2 al oeste, enfrentada a la V1 del vestidor, que abre arriba hacia adentro. Vanitory de 1 × 0,35 m con 80 cm libres al frente. La puerta corrediza separa los sanitarios del lavamanos. En Controles abrí «Baño suite» y «Ducha suite» para entrar a la ducha.</p>
 <img class="drawing" src="c6b/alineado/antebano.png" alt="Planta del antebaño, baño privado y vestidor">
 <p>La puerta de la suite sigue siendo de abrir. El giro dibujado corresponde a la planta de anteproyecto. La posición exacta del ingreso varía en el visor.</p>
 <h3>Suite al patio · planta baja</h3>
 <img class="drawing" src="c6b/alineado/suite.png" alt="Cabecera al norte y salida al este desde el vestidor">
 <p>Corrediza de 2,20 × 2,40 m. Levantá la cortina «Este · paso» antes de salir al patio. La cara norte queda ciega.${window.accesoPlan?'':' Los planos generales anteriores muestran la suite previa.'}</p>`);
}
if(window.plegables)audit=audit.replace('<div id="cnav"></div>',`<div id="cnav"></div>
 <h3>Opción · ventanales plegables</h3>
 <p>Cuatro hojas de 3,32 m en el living, que se juntan del lado de la suite, y cuatro de 2,50 m en el comedor, del lado del asador. Abrilas desde Controles con «Living» y «Comedor». Hacia la galería barren hasta 80 cm: para moverlas hay que apartar las tres sillas de ese lado y correr la mesa 10 cm. El 3D no mueve esos muebles. Falta confirmar herrajes, dintel, guía y drenaje.</p>
 <img class="drawing" src="c6b/acceso/plegables.png" alt="Planta con las hojas plegadas hacia la galería">`);
if(window.cocheraLarga)audit=audit.replace('<div id="cnav"></div>',`<div id="cnav"></div>
 <h3>Opción · cochera de 5,40 m</h3>
 <p>La casa se corre 90 cm hacia el fondo y el estacionamiento pasa de 5,10 × 4,50 a 5,10 × 5,40 m. Los ambientes no cambian y el jardín trasero pierde 90 cm. La ampliación se muestra sin techar. En el 3D el asador sigue junto a la galería. La lámina propone llevarlo a la mitad posterior. El relieve y las visuales de los Andes usan la posición original.</p>
 <img class="drawing" src="c6b/acceso/implantacion-90.png" alt="Implantación con la casa desplazada hacia el fondo">`);
if(window.landingPlan)audit=audit.replace('<div id="cnav"></div>',`<div id="cnav"></div>
 <h3>Ventana de la escalera</h3>
 <p>Ventana norte de 1,20 × 0,80 m en el descanso. Abrila desde Controles con «Descanso · ventana». Con la ventana cerrada podés elegir ventilar o girar una hoja para limpiarla. El giro de limpieza invade el paso. En C6b original este muro quedó cerrado.</p>
 <img class="drawing" src="c6b/descanso.png" alt="Ventana de dos hojas con medidas y giro sobre el descanso">`);
if(window.dobleAmplia || (window.opcionTres && window.paPlan==='nivel')){
 audit=audit.replace('<div id="cnav"></div>',`<div id="cnav"></div>
 <h3>Acceso y cocina · A y B</h3>
 <p>Desde la calle, el paño fijo traslúcido queda a la izquierda, junto al tirador. Vano del fijo de 30 × 280 cm y de la puerta de 115 × 280 cm. Prever vidrio laminado de seguridad y validar perfiles, anclajes y dintel con el proyectista.</p>
 <img class="drawing" src="c6b/puerta-fijo.webp" alt="Puerta principal con paño fijo traslúcido a la izquierda">
 <p>El lateral grafito continúa hasta la puerta. La torre de 65 cm de ancho y 60 cm de fondo ocupa el extremo de la mesada lateral y abre hacia el este. Verificar ventilación, conexión y apertura con los modelos de horno y microondas elegidos.</p>
 <img class="drawing" src="c6b/acceso-exterior.webp" alt="Ingreso visto desde el jardín delantero">
 <img class="drawing" src="c6b/torre-cocina.webp" alt="Horno y microondas en el retorno de la cocina">
 <h3>Pasillo PA · ventana al jardín</h3>
 <p>Oscilobatiente de una hoja de 0,50 × 2,00 m, con antepecho de 40 cm y 25 cm por lado. En Controles elegí Oscilante o Batiente con la hoja cerrada y tocá «Pasillo PA · ventana». Inclinación superior de 9 cm o giro interior de limpieza sobre el desembarco.</p>
 <p>Prever DVH de seguridad, manija con llave y protección exterior independiente. Confirmar relación de lados y peso con el fabricante. Verificar vidrio, anclajes, altura de protección y circulación con el profesional. La simulación no certifica seguridad infantil.</p>
 <h3>Ventanas de dormitorios 2 y 3</h3>
 <p>Vanos centrados de 1,80 × 1,20 m. En la suite, salida de 2,20 m centrada con 53,5 cm de muro a cada lado. Antepecho a 1,20 m y borde superior a 2,40 m del piso terminado de planta alta.</p>
 <h3>Cortinas al cielorraso</h3>
 <p>Doble roller con filtro y blackout. En los ventanales llega al piso y en las ventanas, al antepecho. En la cocina se reservan 15 cm detrás de las alacenas sobre la ventana. En A, el paño superior del living tiene mando independiente.</p>
 <h3>Planta baja · Cochera y aberturas</h3>
 <img class="drawing" src="c6b/revision-pb.png" alt="Sector de planta con los nuevos paños en azul, tendedero y cochera alineada">
 <a href="c6b/revision-pb.pdf" download="P20-Aberturas.pdf">Descargar la revisión de planta baja</a>
 <p>Fachada 2 · Dimasi LXXVIII. Piedra en el ingreso y revoque gris beige en la cochera. La cocina conserva el vano de 1,50 × 0,80 m con 16 listones de 35 mm a 14 cm entre ejes. El marco blanco sobresale 15 cm sobre la cara de los dormitorios. Revisar retiros y fijaciones. La banda grafito de 62 cm se prolonga sobre el acceso. Detrás de los autos, un faldón liviano con el mismo revoque cuelga de la cochera y oculta el hueco sobre el cierre de 2 m. El tendedero sigue a cielo abierto. Validar el detalle con la Comisión de Arquitectura y calcular los anclajes y la cubierta antes de construir.</p>
 <p>La pared del fondo de las dos plazas sigue el eje de 7,60 m. El tendedero se extiende hasta 11,40 m y las cuatro sogas se desplazan 65 cm hacia el jardín. La columna de la galería ocupa parte del borde. Comprobar cierres, acceso de servicio y privacidad según el art. 3.14.</p>
 <p>El comedor conserva el ventanal a la galería y el muro ciego hacia la cochera. La cocina mantiene el vidrio fijo alto de 1,80 × 0,80 m. El antepecho de 1,65 m limita las vistas a los autos. La cubierta reduce el aporte de luz. Verificar separación contra incendio con la cochera.</p>
 <p>Vestidor y antebaño · Dos vanos de 0,60 × 1,80 m. V1 ventila por arriba y V2 es fija. En el hall, paño fijo vertical de 0,50 × 2,30 m con antepecho a 0,40 m del piso terminado. Quedan 30 cm desde la pared del toilette y 46,5 cm hasta el primer escalón. Prever vidrio traslúcido de seguridad y verificar dinteles y retiros (art. 2.7).</p>
 <p>El conducto de chapa termina a 4,65 m en la maqueta, 1,30 m sobre la galería. Es una prueba visual. Deben verificarse sección, tiraje, viento, remate y distancias. La parrilla junto a la galería queda por delante de la mitad posterior exigida para una parrilla sola (art. 3.15). Consultar su clasificación con el barrio.</p>
 <h3>Láminas de fachadas y patio</h3>
 <p>Ilustraciones de terminaciones posibles. El recorrido 3D aplica la opción Dimasi. Para medidas, consultar los planos.</p>
 <img class="drawing" loading="lazy" src="laminas/${window.dobleAmplia?'Sin':'Con'}-balcon.jpg" alt="Frente en tres terminaciones: minimalista, Dimasi y mediterránea">
 <img class="drawing" loading="lazy" src="laminas/Patio.jpg" alt="Patio de las alternativas A y B, galería y churrasquera">
 <a href="laminas/Fachadas.pdf" download="P20-Fachadas.pdf">Descargar las láminas</a>
 <p>Los dibujos de detalle anteriores corresponden a la versión previa de estas aberturas.</p>`);
}
const info=audit;
el('review').onclick=el('info').onclick=()=>{
 openDoc(audit);
 setupEstimate();
 for(const [i,n] of [[3,'Planta 3D'],[8,'Suite'],...(window.alignedPlan||window.livingPlan?[[33,'Antebaño'],[12,'Baño suite']]:[]),[19,'Acceso'],[9,'Cocina'],[31,'Dormitorio 2'],[30,'Dormitorio 3'],[32,'Dormitorios PA'],[23,'Estudio'],[24,'Biblioteca'],[25,'Escalera'],[26,window.dobleAmplia||window.opcionTres&&window.paPlan==='nivel'?'Ventana escalera':'Primer tramo'],[27,'Descanso'],[28,'Pasillo PA'],...(window.paPlan?[[34,window.opcionTres?'Baño en L':'Guardado PA'],...(['visera','abierto'].includes(window.frenteEstudio)?[[35,'Balcón']]:[])]:[]),[29,'Doble altura'],[1,'Frente'],[20,'Lateral oeste'],[21,'Toilette'],[22,'Baño PA'],[7,'Churrasquera'],[6,'Balcón en L'],[5,'Living'],[17,'Comedor'],[15,'Vestidor'],[8,'Suite'],[16,'Lavadero'],[18,'Tendedero']]){
  const b=document.createElement('button');
  b.textContent=window.paPlan&&i===6?'PA jardín':window.paPlan==='nivel'&&i===29?'Cubierta baja':window.alignedPlan&&i===6?'Alineación':window.arcoPlan&&i===17?(window.accesoPlan?'Paso':'Arco'):n;b.className='cgo';b.onclick=()=>{el('doc').close();document.querySelectorAll('#views button')[i].click()};
  el('cnav').append(b);
 }
};
el('roof').onclick=()=>openDoc('<h2>Cubierta técnica</h2><p>La franja azul reserva 18 m² para paneles solares. Se muestran tres equipos de climatización y un paso de mantenimiento. La ubicación y las cargas requieren revisión profesional.</p>');
