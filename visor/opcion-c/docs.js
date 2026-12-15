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
const opcionC=`
<h2>C · De la isla a la galería</h2>
<p>Adaptación del reel de Dimasi a la envolvente de P20 B. Abrí Recorrer y usá el selector de ambientes o una visita guiada. La tabla compara el primer diseño y C. Respecto de B se mantienen los metros por ejes.</p>
<div id="cnav"></div>
<table><tr><th>En m²</th><th>Base</th><th>Opción C</th></tr>
<tr><td>Estar y comedor¹</td><td>23,84</td><td>27,41</td></tr>
<tr><td>Cocina</td><td>8,39</td><td>11,56</td></tr>
<tr><td>Principal</td><td>11,92</td><td>13,58</td></tr>
<tr><td>Vestidor</td><td>5,20</td><td>5,20</td></tr>
<tr><td>Dormitorios 2 / 3</td><td>8,55 / 8,85</td><td>8,55 / 8,85</td></tr>
<tr><td>Estudio con acceso</td><td>10,40</td><td>10,40</td></tr>
<tr><td>PB por ejes</td><td>89,71</td><td>93,83</td></tr>
<tr><td>PA por ejes</td><td>45,95</td><td>45,95</td></tr>
<tr><td>Total por ejes</td><td>135,66</td><th>139,78</th></tr>
<tr><td>Exterior estimado</td><td>144,67</td><td>149,02</td></tr></table>
<p>¹ Sectores útiles aproximados sin descontar mobiliario. Franja de 8,15 × 3,20 m y 3,80 × 0,35 m junto a la cocina. Sigue habiendo circulación compartida. El sofá suma un módulo, la mesa de seis se corre 40 cm y el ventanal norte del comedor pasa de 1,80 a 2,50 m.</p>
<h3>Una cocina con dos caminos</h3>
<p>Se retira la corrediza y se acorta el tabique del hall. La isla de 1,70 × 0,88 m deja 1,02 m por lado y 1,16 m hasta la mesada, antes de herrajes. Anafe sobre el frente sur, campana y dos banquetas. El lado de la heladera conecta con la mesa y el del acceso con el estar. Replegar las banquetas para liberar paso. Estudiar extracción y ruido.</p>
<h3>Piedra, madera y sombra</h3><p>Las tomas del segundo 8 al 10 inspiran el paño de piedra lateral y las luminarias suspendidas. El sofá mira hacia la TV, fuera del acceso privado. El segundo estar bajo la pérgola mira a la pileta. La parrilla conserva su ubicación detrás de la mitad del lote. En la suite se suman respaldo tapizado y guardado de un lado.</p>
<h3>IPV · elegibilidad pendiente</h3>
<p>La Res. 609/23 art. 6 señala 139 a 140 m² para la alternativa I. El margen por ejes es de apenas 0,22 m². Con 10 cm adicionales de cada lado del contorno exterior se estiman 149,02 m² sin revoques. La grilla y la resolución difieren sobre galerías y aleros. Consultar por escrito perímetro, galería de 27,08 m², aleros, doble altura y lavadero.</p>
<h3>Las Palmas · cómputo preliminar</h3>
<p>Lote de 522,68 m². FOS estimado 0,317 con proyecciones de 165,79 m² y FOT cerrado por ejes 0,267. Referencias del cuerpo R02 de 0,50 y 0,80. Confirmar discrepancia con el anexo. Saldo potencial de jardín de 290,85 m² antes de veredines y otros solados, mínimo 209,07 m². Frente, laterales y alturas se conservan. Faltan mensura, cota del cordón y validación de retiros y desagües.</p>
<p>Simulación de anteproyecto. Las redes, imágenes fijas y planos de la versión anterior quedan fuera de esta opción. Requiere recálculo estructural, térmico e instalaciones antes de construir.</p>
<button class="link" onclick="openDoc(climate)">Sol y confort en Mendoza ↗</button>
${links}`;
function compararC(){
 openDoc(opcionC);
 for(const [i,n] of [[3,'Planta baja'],[5,'Estar'],[9,'Cocina'],[8,'Suite'],[4,'Planta alta'],[7,'Galería'],[0,'General']]){
 const b=document.createElement('button');b.textContent=n;b.className='cgo';b.onclick=()=>{el('doc').close();document.querySelectorAll('#views button')[i].click()};el('cnav').append(b)
 }
}
el('review').onclick=el('info').onclick=compararC;
const audit=opcionC,info=opcionC;

el('roof').onclick=()=>openDoc('<h2>Cubierta técnica</h2><p>La franja azul reserva 18 m² para paneles solares. Se muestran tres equipos de climatización y un paso de mantenimiento. La ubicación y las cargas requieren revisión profesional.</p>');
