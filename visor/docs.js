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
const climate=`<h2>Confort en Mendoza</h2>
<p>Conservaría el patio al norte y la suite abajo. Antes de agrandar la casa, probaría una galería menos profunda delante del living y protección exterior en los vidrios altos.</p>
<h3>Cuánto sol puede entrar</h3>
<p>Para Maipú, con el fondo a 13° al este del norte real como hipótesis, estas son las alturas al mediodía solar. La última columna estima el alcance sobre el piso, medido desde el vidrio inferior.</p>
<table><tr><th>Fecha</th><th>Hora ART</th><th>Altura</th><th>Alcance</th></tr>
<tr><td>21 jun.</td><td>13:37</td><td>33,5°</td><td>0,66 m</td></tr>
<tr><td>23 sep.</td><td>13:28</td><td>56,8°</td><td>0 m</td></tr>
<tr><td>21 dic.</td><td>13:33</td><td>80,4°</td><td>0 m</td></tr>
<tr><td>21 mar.</td><td>13:43</td><td>57,0°</td><td>0 m</td></tr></table>
<p><b>Ensayo de invierno.</b> Dejar 2,60 m de galería solo frente al estar permitiría cerca de 1,51 m de sol al mediodía, con 2,80 m libres bajo losa. Mantendría la zona profunda de mesa y parrilla. Hay que recortar también el deck superior, coordinar apoyos y revisar el costo de la terraza. Probalo en el corte del estudio solar.</p>
<p>En junio el sol sale hacia el NE (62°) y se pone hacia el NO (298°). A las 10 h alcanza unos 14° de altura y a las 16 h, 24°. En diciembre recorre del SE (118°) al SO (242°), con 43° y 56° de altura a esas horas. En marzo y septiembre sale cerca del este y se pone al oeste.</p><p>El ala de la suite al oeste puede cortar el sol de tarde. La pérgola, el follaje y las casas vecinas también influyen. En el estudio podés comparar el árbol frente a la suite con y sin copa de junio a agosto. En el modelo, el 21 de junio al mediodía solar la copa densa deja sin sol directo los 25 puntos del vidrio de la suite. Sin hojas, 18 puntos reciben sol. Es un ensayo de sombra, no una predicción del calendario de caída de hojas. La sección ideal no incluye estos obstáculos. El 3D muestra los obstáculos modelados. Usá la vista general para estudiar sombras con todas las cubiertas.</p>
<h3>Qué haría en cada ventana</h3>
<p><b>Norte · living y comedor.</b> Conservaría los paños de 3,60 y 1,80 m hacia la galería. El vidrio alto de la doble altura queda por encima de esa protección. Extendí el borde superior hasta 1 m desde el eje del muro. Sumá una protección solar exterior regulable para primavera y verano y un paño alto practicable con apertura segura para purgar aire caliente.</p>
<p><b>Suite.</b> El paño al jardín de 2,90 m tiene un alero de unos 84 cm desde la cara terminada. Permite sol bajo en invierno y corta el sol alto de verano. En el lateral este usaría una celosía móvil para despertarse sin deslumbramiento y mantener intimidad hacia la pérgola.</p>
<p><b>Este · dormitorio 3 y estudio.</b> La ventana nueva del 3 queda sobre la cochera, con antepecho de 1,35 m sobre el piso y parasoles verticales. El sol bajo de mañana puede pasar de frente entre lamas. Prever un toldo vertical exterior apto para viento. En el estudio aprovechar la salida norte y proteger el vidrio este.</p>
<p><b>Sur · dormitorio 2 y cocina.</b> El 2 queda como único dormitorio con ventana exclusivamente sur. Usaría vidrio doble bajo emisivo y una buena carpintería, sin agrandar el vano. Verificar luz natural en cocina bajo alero, ventilación y clasificación del área integrada con el IPV. Evitar que los listones fijos del 3 impidan limpieza o apertura.</p>
<p><b>Oeste.</b> Concentrar servicios, reducir vidrio y proteger los muros del sol de tarde. Mantener paños opacos fijos en el retiro angosto. No contar con ellos para ventilación cruzada. Coordinar extracción independiente en baños y cocina.</p>
<h3>Prioridades antes de dimensionar equipos</h3>
<p><b>1. Cubierta y terraza.</b> Aislación continua también bajo el deck, con pendientes y desagües registrables. La grilla IPV pide barrera de vapor y señala 5 cm mínimos para EPS en planchas. Calcular espesor y condensación para el sistema elegido. Resolver puentes térmicos de vigas, bordes de losas y dinteles.</p>
<p><b>2. Hermeticidad.</b> Comparar ventanas completas por transmitancia, factor solar y permeabilidad al aire. Priorizar doble vidriado hermético, marcos con ruptura de puente térmico o PVC y sellos continuos. Usar vidrio de seguridad en paños bajos. El viento Zonda exige poder cerrar y filtrar polvo, recoger toldos y asegurar elementos sueltos.</p>
<p><b>3. Ventilar por horario.</b> En verano abrir de noche si afuera está más fresco y hay buena calidad de aire. Combinar entradas bajas seguras del jardín con salida alta operable. Cerrar durante el calor o Zonda. En invierno ventilar brevemente y controlar la estratificación con ventilador de techo de baja velocidad.</p>
<p><b>4. Climatización.</b> Separar suite, área social y ambientes superiores. Pedir cálculo de cargas por ambiente con archivo climático local, ocupación, infiltración, vidrio y aislaciones reales. Comparar horas de sobrecalentamiento y consumo anual de las dos galerías antes de elegir potencia de bombas de calor. Prever unidades accesibles, ocultas y con drenaje.</p>
<p><b>5. Jardín.</b> Usar especies de bajo consumo hídrico, riego sectorizado y sombra caduca alejada de la pileta. Conservar los cercos perennes obligatorios. Verificar heladas, granizo, sombras vecinas y horizonte de la cordillera.</p>
<h3>Cómo se calcula</h3>
<p>Modelo solar aproximado de año fraccionario de NOAA, 33° S, 68,8° O, UTC−3. Azimut horario desde el norte verdadero. Salida y puesta geométricas, sin relieve ni refracción. El alcance se obtiene con altura libre × coseno del ángulo horizontal respecto de la fachada ÷ tangente de la altura solar, menos profundidad de galería. La luz del render es ilustrativa. No se calcularon temperaturas, iluminancia ni consumos.</p>`;
el('climate').onclick=()=>openDoc(climate);
const spaces=`<h3>Living y circulación</h3>
<p>Eliminé el hogar saliente y su base. La TV de unos 60″ queda adosada al lateral oeste de piedra, a 1,12 m de altura al centro sobre piso terminado. El sofá de dos metros mira de frente desde unos 2,55 m. El paño al jardín queda de costado. El paso entre el extremo norte del sofá y el muro mide cerca de 0,97 m y permite llegar a la suite sin cruzar delante de la pantalla.</p>
<p>El 21 de marzo a las 12:30, con azimut del fondo de 13° y cortinas abiertas, el ensayo indica sol directo sobre 13 de los 25 puntos de la pantalla. Usar blackout solo en el vidrio alto lo reduce a cero en este ensayo. A las 8 h, en cambio, dan resultado las bajas. La pantalla recibe sol incluso con una galería profunda. En Cortinas podés accionar el vidrio alto del living por separado. Elegir pantalla mate y luminarias regulables. El visor muestra las sombras, pero no simula el brillo de una pantalla real.</p>
<h3>Estudio de planta alta</h3><p>Escritorio de 1,80 × 0,80 m con el monitor frente al muro este. La terraza aporta luz lateral. Para las videollamadas, regulá el filtro norte y evitá que el sol bajo de la mañana llegue al puesto por el este. Se prevén red cableada, tomas para computadora y periféricos, luz de tarea y climatización independiente. Confirmar cargas y disipación con el equipo elegido.</p>
<h3>Doble roller · 16 paños</h3>
<p>En Controles o Estudio solar elegí un ambiente o un paño. Abierta recoge ambas telas. Filtro solar baja la tela translúcida. Blackout agrega una segunda tela opaca. En el recorrido también podés tocar el cajón o la tela. En las salidas subí la cortina de paso antes de cruzar. En el estudio podés filtrar la ventana este sin perder la vista a la terraza.</p>
<p>Para el sol bajo de la mañana en Mendoza mantendría los parasoles exteriores del este en verano. El roller interior sirve para regular el brillo y la privacidad. De noche con luz encendida el filtro puede dejar ver el interior. Para dormir prever cajón, guías, solape central y cierre inferior. Probar las rendijas en obra. En la cocina elegir tela lavable y comprobar el espacio libre con la grifería.</p>
<p>Priorizaría motor con mando local en la doble altura. Antes de automatizar todo, verificar los motores de cada tela, el arranque simultáneo y los puntos de alimentación frente a las reservas M01 y M02 del legajo R03. En las salidas prever apertura manual ante cortes de luz.</p>
<h3>Baños y privacidad</h3>
<p>Ambos baños completos tienen inodoro y bidet contra el muro oeste, orientados hacia el este, con ejes separados 80 cm en suite y 81 cm arriba. La ducha ocupa el fondo, de 1,62 × 0,92 m, con mampara telescópica que se recoge del lado del lavatorio en la suite. Mantener libre el paso frente al bidet y comprobar el ancho útil con la perfilería elegida. En el toilette hay inodoro y bacha.</p>
<p>Las tres puertas son telescópicas sin barrido interior. Los vanos de proyecto son de 84 cm en suite, 87 cm arriba y 85 cm en toilette. Verificar luz útil después de marcos, espesor del casoneto, fijaciones y cañerías. En la suite queda aproximadamente 66 cm entre bidet y bacha compacta. No asumir accesibilidad universal con estas medidas.</p>
<p>En obra evitaría instalaciones en el hueco donde corre la puerta de la suite. Llevaría las conexiones del lavatorio por piso y mueble. Si no se resuelve el casoneto, usar una guía exterior del lado del vestidor y desplazar el placard.</p>`;
const audit=`<h2>Revisión del proyecto</h2>
<p>El punto más importante para decidir la superficie es el criterio escrito del IPV. La lámina L01 original presenta como financiables metros que la documentación no permite dar por confirmados.</p>
<h3>1 · Superficie y crédito</h3>
<p>La Resolución 609/23, art. 6, página 96 del archivo, asigna 139–140 m² a la alternativa I y 120–139 m² a la II. Los <b>134,82 m² por ejes</b> de la v11 encajan en la II, con 120 m² financiados y 14,82 m² a cargo del titular bajo esa hipótesis. La aproximación por fuera de muros de L01 llega a 143,83 m². En la propuesta ajustada serían 135,66 m² por ejes y 15,66 m² sobre la financiación de 120 m². Ninguno de los dos cómputos sustituye la medición oficial.</p>
<p>El art. 6 excluye galerías y aleros. La grilla, ítem 1, los cuenta al 100 %. Si se sumara solo la galería original, serían 161,90 m². Pedir una respuesta sobre el perímetro, la doble altura, la galería y los aleros antes de cerrar la planta. Si computan, ensayar menos losa y una pérgola abierta sin terraza encima, con autorización previa. La cochera se presupuesta aparte.</p>
<p>La grilla pide declarar el sobrecosto de la doble altura y marcar el sector financiado. El art. 6 admite instalaciones de lavarropas bajo techo. El ítem 14 pide lavadero cubierto con pileta y espacio de lavado. Se propone un frente equipado con salida al patio. Pedir conformidad antes de optar por ese formato.</p>
<h3>2 · Correcciones al modelo original</h3>
<p><b>Accesos.</b> El ingreso para dos autos contiguos pasó de 5,20 a 5,00 m. La vereda se representa con dos metros de losas junto al lote y dos verdes junto al cordón, interrumpidos por los puentes. Se ajustaron cercos de frente e interiores. R02 §§3.2 y 3.7.</p>
<p><b>Aberturas.</b> Agregué la segunda orientación del dormitorio 3. La grilla IPV, ítem 3, admite un único ambiente principal con ventana solo al sur. La v11 indicaba vidrio opaco, pero el render original usaba el mismo material para todas las ventanas. Ahora las del oeste se representan opacas y fijas. R02 §2.7.</p>
<p><b>Tendedero.</b> El cuadro L01 cargaba 5,74 m² enteros como semicubiertos aunque el modelo techaba la mitad, a más de 2 m. Lo dejé descubierto, con unos 1,76 × 2,68 m libres entre terminaciones. Confirmar que no pierda ancho por instalaciones y que el cierre de 2 m impida vistas. El mínimo es 4,50 m² con lado de 1,75 m. R02 §3.14.</p>
<p><b>Parrilla.</b> La v11 la ubicaba a 11 m del frente. La trasladé a 15,51 m, pasando la mitad del lote, fuera de retiros y con tres caras cerradas. La comisión debe revisar el conducto, la separación de vegetación y el tiraje. R02 §3.15.</p>
<p><b>Baños.</b> El Anexo III del IPV (pág. 59 del PDF) incluye el bidet. En v11 faltaba en ambos baños completos. Se incorporaron dos y se eliminó el giro de hojas en los tres baños.</p>
<h3>3 · Lo que falta resolver antes de obra</h3>
<p><b>Niveles.</b> La v11 indica piso interior a +0,15 m respecto de vereda. El barrio exige al menos +0,40 m sobre cordón y vereda con pendiente del 2 %. Con cuatro metros de vereda el desnivel sería de 8 cm, lo que dejaría unos 17 cm por resolver si se partiera del borde interior. Pedir nivelación y ajustar accesos, drenajes y cotas. El visor conserva niveles relativos. R02 §§3.2 y 3.6.</p>
<p><b>Desagües.</b> La grilla IPV, ítem 9, pide pendiente mínima del 3 % y salida pluvial a calle con una salvedad para ciertos terrenos. R02 §3.10 prohíbe volcar techos a calle. R02 §3.22.3 exige zanja de infiltración de 10 × 1 × 1 m. Proponer bajadas ocultas y verificar infiltración y distancia a fundaciones con ambos organismos. Separar el vaciado de pileta.</p>
<p><b>Ocupación.</b> R02 §2.2 establece FOS máximo 0,50, FOT de 100 m² a 80 % del lote y §2.4 exige 40 % parquizado. El anexo de control intercambia FOS y FOT. Rehacer el cómputo por proyección real, contando aleros y galerías al 100 % para FOS, sin duplicar solapes. Las pérgolas no suman como jardín. Revisar veredín continuo de 0,50 m y su encuentro con el cerco oeste, donde no sobra ancho.</p>
<p><b>Pileta.</b> El §3.17 admite piscinas aprobadas y luego contiene una prohibición general contradictoria. La pileta es opcional en el estudio. Solicitar autorización escrita, justificar menos de 40 m³, un metro a linderos, cierre infantil, desagote y etapa de ejecución. El §4.7 condiciona su inicio al 60 % de obra.</p>
<p><b>Proyecto ejecutivo.</b> Validar mensura, altura máxima de 8 m, estudio de suelos, estructura sismorresistente y anclaje de revestimientos, pérgola, barandas y paños altos. Compatibilizar la exigencia IPV de 850 L con la referencia a 500 L del barrio, prever reserva oculta, ventilaciones, instalaciones y pendientes. Coordinar comisión del barrio, revisión de anteproyecto IPV y municipio antes de construir.</p>
<h3>4 · Alcance de la verificación</h3>
<p>Reconté el archivo de resultados de la v11. Registra 936 combinaciones, cero errores programados y 2.094 avisos. En 798 se superan 140 m². El verificador original no detectó los bidets ausentes ni las dos orientaciones sur únicas. Esos resultados pertenecen a la v11. Los cambios de esta propuesta requieren nuevas láminas y validación profesional.</p>
${spaces}${links}`;
const garden=`<h3>Jardín y consumo de agua</h3>
<p>Dejé dos árboles al fondo, a más de 3 m de los límites, y un eje visual libre entre el estar y la pileta. En el sector noroeste ensayaría un árbol caduco de copa media, por ejemplo un árbol de Judea. Al noreste uno más compacto, como un crespón. Verificar porte adulto, raíces, heladas y separación a las redes con un vivero local. Evitar ramas sobre el vecino o la vereda.</p>
<p>En el frente interior propongo lavanda, romero rastrero y gramíneas de bajo porte. Un cerco perenne de olivillo o eleagno podado a 2 m acompañaría la malla romboidal, con arbustos de menos de 1 m en los primeros 3 m del frente. Separar zonas de riego y reservar césped para uso familiar. En la vereda, solo césped y árboles gestionados por el consorcio (§§3.3, 3.5 y 3.7).</p>
<p>El nuevo emparrado metálico es abierto, con perfiles separados unos 53 cm libres. No cubrirlo con placas. Confirmar con la comisión la enredadera, las secciones y la altura. Mantenerla lejos del conducto de la parrilla. Prever protección infantil de la pileta y un paso de mantenimiento independiente.</p>`;
const info=`<h2>Casa P20</h2>
<p>Las Palmas · Cruz de Piedra, Maipú, Mendoza<br>Manzana P, lote 20 · Anteproyecto de estudio</p>
<table><tr><td>Terreno</td><th>522,68 m²</th></tr><tr><td>Frente / fondo</td><th>17,21 / 17,20 m</th></tr><tr><td>Laterales</td><th>30,37 / 30,39 m</th></tr><tr><td>Planta baja por ejes</td><th>89,71 m²</th></tr><tr><td>Planta alta por ejes</td><th>45,95 m²</th></tr><tr><td>Cubierta por ejes</td><th>135,66 m²</th></tr><tr><td>Dormitorios</td><th>3 + estudio</th></tr><tr><td>Baños</td><th>2 + toilette</th></tr><tr><td>Cochera</td><th>2 autos</th></tr></table>
<p>La maqueta aproxima el lote por un rectángulo de 17,21 × 30,38 m. La nueva planta alta ocupa 0,84 m² adicionales del vacío. El ancho libre entre tabiques del dormitorio 2 pasa a 2,86 m. El cuerpo principal del estudio queda en 2,85 × 2,84 m libres, con un acceso lateral. Se tomó como objetivo el ancho de 2,80 m del apartado 1.3.2 del IPV, pág. 59. Verificar el cómputo de placares y la estructura de la losa. No presenta un nuevo cómputo de semicubiertos.</p>
<p>El lateral hacia calle pública tiene retiro de 3 m y el que mira a Circulación 11, de 1 m. Al frente corresponden 3 a 5 m y al fondo 1,50 m. R02 §2.7.2, manzana P, lotes 13 a 21.</p>
<button class="link" onclick="openDoc(climate)">Recomendaciones de confort ↗</button>
${spaces}${garden}
<button class="link" onclick="openDoc(roofText)">Agua, paneles y aires acondicionados ↗</button>
<h3>Referencia de diseño</h3>
<p>${source(ref,'Dimasi · Modelo LXXVIII')}. La ficha detalla 268 m² cubiertos y 95 m² semicubiertos. Se tomaron como referencia la composición horizontal, el volumen blanco, la piedra, los listones y el estar de doble altura. La escala y el programa se adaptaron a P20.</p>
${links}`;
el('info').onclick=()=>openDoc(info);
el('review').onclick=()=>openDoc(audit);
