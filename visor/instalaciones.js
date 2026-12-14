// Cada fila representa necesidades de uso. Las coordenadas sitúan símbolos en planta, no cajas de obra.
const needs=[];
const kinds={
 T:['Tomas dobles','#1c6650'],E:['Consumos específicos','#ab5236'],A:['Climatización','#22669b'],
 L:['Luz y mando','#966309'],D:['Datos y domótica','#7049a0'],R:['Reserva técnica','#445669']
};
function room(level,name,points){
 for(const [kind,data] of Object.entries(points)){
  for(const [x,y,note] of data)needs.push({level,name,kind,x,y,note,id:kind+(1+needs.filter(p=>p.kind===kind).length)});
 }
}
room(1,'Acceso y frente',{
 T:[[2.85,3.78,'Exterior de mantenimiento con tapa']],
 L:[[3.9,4.55,'Porche con mando interior'],[5.8,1.5,'Frente con fotocélula']],
 D:[[3.1,4.61,'Timbre y videoportero cableado'],[8.65,3.4,'Cámara PoE de acceso, dirigida al lote']]
});
room(1,'Hall y escalera',{
 T:[[6.15,5.32,'Carga de equipos'],[2.74,6.12,'Aspiradora']],
 L:[[4.4,6.2,'Recibidor, mando de acceso'],[1.74,8.22,'Escalera con mando en ambos niveles y balizas'],[2.52,9.64,'Guardado bajo escalera']],
 D:[[5.3,4.8,'Gabinete ventilado de comunicaciones con fibra, router, switch PoE y UPS'],[5.59,6.78,'Punto de acceso Wi-Fi de techo']],
 R:[[6.18,5.99,'Tablero general accesible en hall, fuera de dormitorios']]
});
room(1,'Toilette',{T:[[2.58,4.63,'Reserva para afeitadora en zona seca a validar']],L:[[1.72,4.86,'General y espejo con mando de entrada']]});
room(1,'Cocina',{
 T:[[6.61,4.57,'Mesada oeste'],[8.08,4.55,'Mesada este'],[6.57,6.19,'Lateral seco de península'],[8.83,5.43,'Cafetera y accesorios']],
 E:[[8.65,4.28,'Heladera'],[7.86,4.25,'Lavavajillas'],[6.85,5.93,'Horno'],[7.47,6.31,'Anafe de inducción, sujeto a potencia'],[7.49,5.73,'Extracción'],[8.77,6.77,'Microondas']],
 L:[[7.47,5.28,'General, mandos de ambos accesos'],[7.09,4.31,'Luz de trabajo de mesada']],
 D:[[7.18,4.82,'Sensor de pérdida bajo bacha']]
});
room(1,'Living',{
 T:[[3.7,8.6,'TV y barra de audio'],[3.7,9.39,'Consola y multimedia'],[4.01,7.61,'Lámpara de lectura'],[6.55,8.32,'Carga junto al sofá, evaluar caja de piso fuera del paso'],[5.04,10.73,'Lámpara de pie']],
 D:[[3.75,9.98,'Dos RJ45 y canal separado para HDMI'],[5.46,10.7,'Motor cortina alta y baja, fin de carrera y mando local'],[4.62,8.19,'Sensor de temperatura sin sol directo']],
 L:[[4.92,9.29,'Colgante regulable y mando junto al paso'],[3.85,10.63,'Baño de luz en piedra independiente de TV']],
 A:[[3.64,8.83,'Zona social. Prever impulsión alta sin soplar hacia sofá']]
});
room(1,'Comedor',{
 T:[[9.39,7.93,'Aparador'],[10.86,8.12,'Carga y servicio'],[10.83,10.72,'Apoyo junto a galería']],
 L:[[8.95,9.3,'Mesa con regulación independiente'],[10.1,9.87,'Luz ambiental']],
 D:[[9.48,10.77,'Cortina motorizada y contacto en corrediza']]
});
room(1,'Lavadero y patio de servicio',{
 T:[[3.46,12.21,'Plancha y servicio en lateral seco'],[1.56,11.51,'Patio con tapa estanca']],
 E:[[3.53,11.39,'Lavarropas'],[3.53,11.8,'Secarropas']],
 L:[[4.28,12.45,'Lavado y circulación'],[2.1,12.74,'Tendedero exterior']],
 D:[[3.35,12.64,'Sensor de agua y previsión de válvula de corte']]
});
room(1,'Vestidor',{T:[[3.8,16.45,'Carga de accesorios']],L:[[4.32,15.23,'General y tira de placard con sensor']]});
room(1,'Baño suite',{T:[[2.54,15.16,'Necesidad de toma seca. Resolver fuera de zonas restringidas']],L:[[1.88,14.91,'General y espejo, extractor temporizado']],D:[[2.03,16.05,'Humedad, sensor de muy baja tensión apto para local húmedo']]});
room(1,'Suite',{
 T:[[1.67,17.07,'Mesa izquierda'],[3.86,17.07,'Mesa derecha'],[1.39,19.57,'Apoyo TV lateral'],[4.81,17.34,'Escritorio o cargadores'],[1.43,18.45,'Limpieza']],
 A:[[3.64,16.85,'Equipo de suite, desviar chorro de cama']],
 D:[[1.38,19.04,'RJ45 para TV'],[4.58,19.82,'Cortina y sensor de apertura'],[3.93,17.65,'Mando de noche y escena de salida']],
 L:[[3.08,18.59,'General desde acceso y ambos lados de cama'],[2.69,17.23,'Lectura independiente a cada lado']]
});
room(1,'Galería y parrilla',{
 T:[[5.34,11.39,'Apoyo galería junto al estar'],[12.3,11.35,'Apoyo de mesa y equipos'],[10.11,14.19,'Pérgola en soporte protegido'],[10.74,15.66,'Servicio lateral separado del calor de la parrilla, soporte por definir']],
 L:[[8.61,11.58,'Salida al exterior'],[9.24,12.76,'Mesa exterior'],[7.68,16.39,'Pérgola'],[11.39,16.26,'Trabajo junto a la parrilla']],
 D:[[6.45,11.36,'Punto Wi-Fi exterior PoE'],[11.59,14.11,'Previsión audio y control de luces']]
});
room(1,'Cochera',{
 T:[[13.87,4.54,'Herramientas y aspiradora'],[9.29,6.95,'Apoyo lado cocina']],
 L:[[11.28,5.51,'Luz general y sensor con anulación manual']],
 E:[[13.94,7.97,'VE 1. Reserva de recarga individual y gestión de demanda']],
 D:[[13.8,3.34,'Motor y control de portón si se autoriza']]
});
room(1,'Jardín y servicios',{
 T:[[5.05,19.39,'Mantenimiento sector suite'],[14.76,12.83,'Servicio de jardín, soporte protegido']],
 L:[[14.74,28.35,'Fondo con fotocélula'],[6.03,19.16,'Balizas de camino orientadas al piso']],
 E:[[14.46,18.1,'Bomba de riego, ubicación final a validar'],[6.71,2.11,'Presurización potable en gabinete aislado'],[13.49,10.08,'Reserva para equipo de pileta fuera de volúmenes de seguridad']],
 D:[[15.07,18.27,'Riego sectorizado con sensor de lluvia'],[12.45,19.31,'Canalización de señal para sensores de pileta, sin toma de uso general']]
});
room(2,'Baño PA',{T:[[1.46,6.47,'Toma de servicio en zona seca, a verificar']],L:[[2.08,5.42,'General y espejo con extracción independiente']],D:[[2.32,4.28,'Sensor de humedad apto para baño']]});
room(2,'Paso y escalera',{
 T:[[3.37,7.35,'Limpieza y servicio']],
 L:[[4.65,7.36,'Pasillo y mando conmutado de escalera']],
 D:[[5.76,7.38,'Wi-Fi de techo y llegada de red por montante']],
 R:[[6.81,7.32,'Previsión de tablero de planta fuera de dormitorios, verificar acceso sin estrechar el paso']]
});
function bedroom(name,bed1,bed2,desk,tv,extra,air,light,blind){
 room(2,name,{
 T:[[...bed1,'Cabecera, un lado'],[...bed2,'Cabecera o apoyo lateral'],[...desk,'Escritorio'],[...tv,'TV y consola'],[...extra,'Aspiradora y reserva']],
 A:[[...air,'Unidad interior independiente, desagüe y paso hacia cubierta']],
 L:[[...light,'General con mando desde entrada y cama, luz de lectura']],
 D:[[desk[0],desk[1]+.36,'Dos RJ45 para escritorio'],[tv[0],tv[1]-.37,'RJ45 para TV'],[...blind,'Cortina, contacto de ventana y mando manual']]
 });
}
bedroom('Dormitorio 2',[3.21,4.46],[4.23,4.69],[5.6,5.51],[5.58,6.36],[3.19,6.22],[3.84,6.49],[4.51,5.5],[4.55,3.76]);
bedroom('Dormitorio 3',[8.62,4.03],[8.62,6.13],[6.88,3.83],[6.08,5.41],[7.35,6.42],[7.79,6.48],[7.51,5.24],[8.66,5.45]);
room(2,'Estudio',{
 T:[[8.7,7.49,'Computadora y reserva para UPS ventilada'],[8.7,8.08,'Monitor y base de conexión'],[8.7,8.7,'Lámpara y cargadores sobre escritorio'],[6.24,8.56,'Impresora en mueble de archivo'],[6.24,9.63,'Reserva y limpieza']],
 A:[[7.74,6.80,'Unidad interior independiente, evitar chorro sobre el puesto']],
 L:[[7.74,9.04,'Iluminación general regulable y apoyo de tarea en escritorio']],
 D:[[8.33,8.4,'Dos RJ45 al puesto, canal separado de potencia'],[6.24,9.08,'RJ45 para impresora de red'],[8.5,10.72,'Cortinas, contacto de ventana y mando manual']]
});
room(2,'Terraza',{T:[[9.37,11.54,'Toma estanca de apoyo en soporte a definir'],[5.28,11.26,'Iluminación auxiliar']],L:[[7.64,12.81,'Balizas de terraza y mando en acceso']],D:[[8.66,11.24,'Sensor de puerta y previsión de red exterior']]});
room(3,'Cubierta',{
 R:[[4.79,9.07,'Área fotovoltaica futura, sin paneles instalados'],[8.39,5.73,'Acceso a mantenimiento y recorrido libre'],[6.09,6.51,'Montantes separados de potencia, datos y refrigeración']],
 A:[[3.01,4.92,'Banco técnico A'],[4.35,4.92,'Banco técnico B'],[5.69,4.92,'Banco técnico C. Esquema multisplit sujeto a cálculo']],
 E:[[6.76,5.02,'Reserva de seccionamiento de servicio y alimentación de climatización']],
 L:[[7.25,6.23,'Iluminación de mantenimiento']]
});
room(1,"Acceso",{R:[[8.86,3.02,"Pilastra compartida sobre LE. Comisión y prestador deben fijar posición"]]});
room(1,"Hall",{E:[[5.49,4.84,"Alimentación de gabinete de comunicaciones y UPS"]]});
room(1,"Servicios",{E:[[4.53,12.39,"Reserva ACS eléctrica. Coordinar con proyecto sanitario"]]});
needs.push(...[
 {
  "id": "E20",
  "level": 1,
  "kind": "E",
  "x": 9.14,
  "y": 6.45,
  "note": "VE 2. Reserva de recarga individual, libre del recorrido peatonal",
  "name": "Cochera"
 },
 {
  "id": "D37",
  "level": 1,
  "kind": "D",
  "x": 13.48,
  "y": 7.45,
  "note": "Enlace cableado de gestión y medida del cargador VE 1",
  "name": "Cochera"
 },
 {
  "id": "D38",
  "level": 1,
  "kind": "D",
  "x": 9.29,
  "y": 6.04,
  "note": "Enlace cableado de gestión y medida del cargador VE 2",
  "name": "Cochera"
 },
 {
  "id": "E16",
  "level": 1,
  "kind": "E",
  "x": 13.84,
  "y": 3.58,
  "note": "Reserva motor de portón, sólo si se autoriza",
  "name": "Cochera"
 },
 {
  "id": "E17",
  "level": 1,
  "kind": "E",
  "x": 2.45,
  "y": 16.23,
  "note": "Extracción de baño con temporización",
  "name": "Baño suite"
 },
 {
  "id": "E18",
  "level": 2,
  "kind": "E",
  "x": 2.37,
  "y": 4.95,
  "note": "Extracción de baño a cubierta",
  "name": "Baño PA"
 },
 {
  "id": "E19",
  "level": 1,
  "kind": "E",
  "x": 1.43,
  "y": 4.26,
  "note": "Ventilación mecánica de respaldo",
  "name": "Toilette"
 },
 {
  "id": "D32",
  "level": 1,
  "kind": "D",
  "x": 4.89,
  "y": 6.09,
  "note": "Detección de humo autónoma con aviso local",
  "name": "Hall"
 },
 {
  "id": "D33",
  "level": 2,
  "kind": "D",
  "x": 4.89,
  "y": 7.91,
  "note": "Detección de humo autónoma con aviso local",
  "name": "Paso"
 },
 {
  "id": "D34",
  "level": 1,
  "kind": "D",
  "x": 3.1,
  "y": 19.42,
  "note": "Contacto magnético de ventana",
  "name": "Suite"
 },
 {
  "id": "D35",
  "level": 1,
  "kind": "D",
  "x": 8.41,
  "y": 0.5,
  "note": "Entrada de fibra independiente",
  "name": "Acceso"
 },
 {
  "id": "D36",
  "level": 1,
  "kind": "D",
  "x": 6.16,
  "y": 5.72,
  "note": "Medición de demanda y gestión de recarga",
  "name": "Hall"
 },
 {
  "id": "R7",
  "level": 1,
  "kind": "R",
  "x": 7.98,
  "y": 1.02,
  "note": "Reserva de puesta a tierra y caja de inspección, validar suelo",
  "name": "Acceso"
 }
]);
const roofText=`<h2>Cubierta e instalaciones</h2>
<p>Conservaría la terraza para uso diario. Sobre la planta alta reservaría una sola superficie de trabajo, con pendientes ocultas, paso de mantenimiento y dos sectores independientes. El volumen blanco del frente se resuelve como parapeto en el estudio. Evitaría dividir toda la cubierta en terrazas pequeñas.</p>
<h3>Climatización</h3>
<p>Prever cinco zonas interiores independientes para suite, dos dormitorios, estudio y estar-comedor. En el techo se ensayan tres posiciones de condensadoras para comparar multisplit y equipos independientes. La cantidad final depende de cargas, simultaneidad, largos, desniveles y fichas de equipos. La previsión de cinco zonas no garantiza que alcancen tres unidades exteriores.</p>
<p>R02 §3.18 exige equipos sobre techo, invisibles desde el exterior, conexiones y desagües embutidos, mínimo 1,50 m a ejes divisorios y 40 dB máximos en la medianera más próxima a 1,20 m del piso. Presentar plano electromecánico, cálculo de ruido, pantallas con ventilación libre y soportes antivibratorios. Comprobar vistas de vecinos, evitar recirculación y evaluar vibración sobre dormitorios. Reservar registros y drenajes de condensados desde ahora.</p>
<h3>Solar fotovoltaica futura</h3>
<p>El contorno azul reserva unos 6 × 3 m hacia el fondo. La estructura, pesos, anclajes frente al Zonda, granizo, sismo, sombras de parapetos y separación entre filas deben calcularse antes de ejecutar. Estudiar orientación norte real, baja inclinación oculta y acceso para limpieza. La pendiente de desagüe del techo no determina la inclinación de los paneles.</p>
<p>R02 §§2.5 y 3.11 restringen los equipos visibles y fijan 8 m desde el punto natural más bajo. Consultar por escrito al barrio y al IPV antes de instalar. Prever pasos estancos, recorridos separados, espacio de inversor ventilado y protecciones. Nada de perforar después sin revisar la impermeabilización. Verificar conexión con la distribuidora.</p>
<h3>Agua potable y riego</h3>
<p>El tanque de la v11 era una caja de 1 × 1 × 0,30 m, unos 300 L geométricos. El IPV exige al menos 850 L (marco legal, pág. 62). El barrio recomienda 200 L por persona y menciona un máximo de 500 L (§3.22.1). Pedir compatibilización escrita antes de dimensionar. Estudiar cisterna potable sanitaria y presurización indirecta en vez de un tanque expuesto. La alternativa elevada exige diseño integrado, oculto por cuatro caras y estructura calculada. No conectar bombas de succión a la red.</p>
<p>El riego lleva cisterna propia enterrada a 1,50 m o más de ejes, bomba y aspersores. Calcular al menos 7 L por m² de jardín incluyendo veredas. Si fueran 300 m², serían 2.100 L. Confirmar superficie y circuito independiente, con aspersión del frente desde el cordón hacia el lote.</p>
<h3>Subsuelo a coordinar</h3>
<p>R02 §§3.22.3–4 exige zanja de infiltración de 10 × 1 × 1 m en el extremo de salida y biodigestor bajo jardín por falta de cloacas. Usar 1,50 m de separación a los ejes para el biodigestor y aclarar la errata de unidades del reglamento. Antes de fijar árboles o excavar, superponer fundaciones, ensayos de infiltración, napas, pileta, redes, cisternas y acceso de mantenimiento. El visor no fija esas posiciones sanitarias sin mensura ni estudio de suelo.</p>`;
const electricText=`<h3>Criterio de anteproyecto</h3>
<p>Cada T representa una caja doble deseada. Los demás símbolos expresan funciones, sin asignar todavía módulos, potencia ni circuitos definitivos. En baños, patios y cerca del agua la marca identifica demanda del sector. Ubicar las cajas únicamente tras comprobar zonas de seguridad, intemperie, distancia a duchas, piletas y fuentes de calor. Si no cabe, llevar el punto al exterior del ambiente.</p>
<p>El IPV exige como mínimo luz con llave y un toma por ambiente, sumando ambientes unidos, dos tomas en cocina, uno en lavadero, timbre, luz de acceso y salida (pág. 63). Tableros fuera de dormitorios. La memoria prohíbe caños plásticos. R02 §3.8 pide fotocélula en frente y fondo. El texto no completa los valores de lux.</p>
<h3>Plano de fuerza y señales</h3>
<p>Separar iluminación por planta y exterior, tomas generales por zonas y cocina, consumos específicos, climatización, bombas, pileta, carga vehicular y reserva fotovoltaica. Calcular simultaneidad con inducción, horno, cinco zonas de aire y dos puestos de carga gestionados en fases diferentes. Revisar suministro monofásico o trifásico con distribuidora. Definir protecciones diferenciales, sobrecorriente, sobretensiones, puesta a tierra, equipotencialidad y grado de protección con profesional matriculado según reglamentación local y AEA aplicable.</p>
<p>El esquema funcional parte del medidor, tablero general en hall y eventual seccional de PA. Reservar módulos y canalizaciones de ampliación. El legajo R03 ensaya un unifilar y secciones por caída de tensión. Validar protecciones, trazas y acometida antes del proyecto ejecutivo. El barrio pide planos de 220/380 V, baja tensión y esquema unifilar.</p>
<h3>Domótica con control manual</h3>
<p>Fibra hasta gabinete ventilado, respaldo UPS, red en estrella Cat 6 o superior, puntos Wi-Fi de techo por planta y en galería, Ethernet para TV y escritorios. Mantener datos y potencia separados. Prever neutro en mandos, cajas profundas, sensores de apertura, agua, humo y CO según artefactos, y mandos físicos que sigan funcionando sin Internet. Revisar recorridos para persianas, videoportero, cámaras, riego y lectura energética. No automatizar protecciones de seguridad como si fueran luces.</p>`;
function technicalPlan(level,filter='*'){
 const rect=(x,y,w,h,fill,other='')=>'<rect x="'+x+'" y="'+(-y-h)+'" width="'+w+'" height="'+h+'" fill="'+fill+'" '+other+'/>';
 const xmin=level===1?0:.35,top=[0,30.7,15,12][level],width=[0,17.21,13.3,9.5][level],height=[0,31,12.5,9.4][level];
 let out='<svg class="floor" viewBox="'+xmin+' '+(-top)+' '+width+' '+height+'" xmlns="http://www.w3.org/2000/svg">';
 if(level===1)out+=rect(0,0,17.21,30.38,'#e8ede0')+rect(8.2,21,4.6,4,'#afd5d9')+rect(5,11,7.85,3.45,'#ebdeca')+rect(9,3,5.2,4.6,'#e1dfda')+rect(6.2,14.45,3.8,3.75,'#ebdeca')+rect(1.12,4,7.88,7,'white')+rect(3.1,11,1.9,2.9,'white')+rect(1.12,13.9,3.88,6.2,'white')+rect(9,7.6,2.1,3.4,'white');
 if(level===2)out+=rect(3.1,11,9.75,3.45,'#ebdeca')+rect(1.12,3.5,7.88,4.8,'white')+rect(5.99,8.3,3.01,2.7,'white');
 if(level===3)out+=rect(1,3.4,8.1,7.7,'#e2e1da')+rect(2,7.35,6,3,'#b5d8e9')+rect(2,4.18,4.7,1.7,'#bfc6be');
 if(level!==3){
 for(const [a,b,c,d,z,h,m,g,tag] of window.projectGeo.box){
 if(!['cama','mesa','placard_c','mesada','isla','lavarropas'].includes(tag)||(z>=3.3?2:1)!==level)continue;
 out+=rect(a,b,c-a,d-b,'#e9dfcd');
 }
 for(const w of window.projectGeo.wall){
 const z=level===1?1.35:4.8;if(w.z1>z||w.z2<z)continue;
 function piece(a,b,style){const t=style?.045:w.t;return w.dir==='x'?rect(a,w.c-t/2,b-a,t,style||'#777a72'):rect(w.c-t/2,a,t,b-a,style||'#777a72')}
 let start=w.a;
 for(const [a,b,l,h,k] of w.ops)if(l<z&&h>z){out+=piece(start,a);if(k==='p'||k==='v')out+=piece(a,b,'#4590a0');start=b}
 out+=piece(start,w.b);
 }
 }
 const size=level===1?.25:.207;
 const used=[];
 const labels=level===1?[[2.78,19.56,'Suite'],[4.6,9.96,'Estar'],[8.87,8.21,'Comedor'],[11.39,6.58,'Cochera'],[6.46,12.86,'Galería'],[10.43,23.1,'Pileta'],[3.46,24,'Jardín'],[7.3,7.24,'Cocina']]:level===2?[[3.84,5.8,'Dorm. 2'],[7.5,4.7,'Dorm. 3'],[7.68,9.6,'Estudio'],[6.54,13.8,'Terraza'],[1.97,5.91,'Baño']]:[[5,8.15,'Reserva FV'],[4.6,5.51,'Equipos']];
 for(const [x,y,title] of labels)out+='<text x="'+x+'" y="'+(-y)+'" font-size=".254" text-anchor="middle" fill="#576359">'+title+'</text>';

 for(const p of needs.filter(p=>p.level===level&&(filter==='*'||filter===p.kind))){
 let X=p.x,Y=p.y;
 for(let i=0;i<90&&used.some(([x,y])=>Math.hypot(X-x,Y-y)<size*2.1);i++){
  X=p.x+Math.cos(i*2.4)*(.19+.012*i);Y=p.y+Math.sin(i*2.4)*(.19+.012*i);
 }
 used.push([X,Y]);
 if(X!==p.x)out+='<path stroke-width=".025" stroke="#52625c" d="M'+p.x+' '+(-p.y)+'L'+X+' '+(-Y)+'"/>';
 out+='<g data-point="'+p.id+'" transform="translate('+X+' '+(-Y)+')" style="cursor:pointer"><title>'+p.name+' · '+p.note+'</title><circle r="'+size+'" fill="'+kinds[p.kind][1]+'" stroke="white" stroke-width=".02"/><text y=".064" text-anchor="middle" fill="white" font-size=".212" font-weight="600">'+p.id+'</text></g>';
 }
 return out+'</svg>';
}
function installPlan(){
 const titles=['','Planta baja','Planta alta','Cubierta'];
 const selectKind=Object.entries(kinds).map(([k,v])=>'<option value="'+k+'">'+v[0]+'</option>').join('');
 openDoc('<h2>Instalaciones</h2><section class="tech"><strong>Redes y canalizaciones · R04</strong><p>Seguí un recorrido, consultá sus tramos y revisá cruces. Ejes preliminares sin verificar para obra.</p><button class="netStart" id="openNets">Explorar redes en 3D</button><div><a download="P20-Redes.pdf" href="descargas/Redes.pdf">77 láminas</a><a download="P20-Redes.zip" href="descargas/Redes.zip">CAD + XYZ</a><a download="P20-Redes.xlsx" href="descargas/Redes.xlsx">Tramos y cómputo</a><a download="Casa-P20-R04.ifczip" href="descargas/Casa-P20-R04.ifczip">BIM · IFC4</a></div></section><section class="tech"><strong>Legajo R03 · Anteproyecto</strong><p>30 láminas, 42 circuitos y 2 puestos de carga gestionados. Hipótesis para revisión profesional.</p><div><a download="P20-Planos.pdf" href="descargas/Planos.pdf">Planos PDF</a><a download="P20-CAD.zip" href="descargas/CAD.zip">CAD · DXF</a><a download="P20-Calculos.xlsx" href="descargas/Calculos.xlsx">Cálculos</a></div></section><div class="row controls"><select id="level"><option value="1">Planta baja</option><option value="2">Planta alta</option><option value="3">Cubierta</option></select><select id="kind"><option value="*">Todos los puntos</option>'+selectKind+'</select><button id="print">PDF ↗</button></div><div id="plan"></div><div id="explain">'+electricText+roofText+'</div>');
 el('openNets').onclick=()=>openNetworks();
 function render(){
 const l=+el('level').value,k=el('kind').value;
 const subset=needs.filter(p=>p.level===l&&(k==='*'||p.kind===k));
 el('plan').innerHTML='<p class="small">Fondo arriba · frente abajo · esquema orientativo sin escala. Tocá un símbolo para ver su uso.</p><button id="zoomPlan" class="link">Ampliar plano</button><div class="drawing">'+technicalPlan(l,k)+'</div><div id="picked">'+subset.length+' referencias en esta vista</div><div class="legend">'+legend()+'</div><h3>'+titles[l]+'</h3>'+schedule(subset);
 el('zoomPlan').onclick=()=>{const z=document.querySelector('.drawing');z.classList.toggle('wide');z.scrollTop=z.scrollHeight/2-z.clientHeight/2;z.scrollLeft=z.scrollWidth/2-z.clientWidth/2;el('zoomPlan').textContent=z.classList.contains('wide')?'Ver completo':'Ampliar plano'};
 el('plan').querySelectorAll('[data-point]').forEach(g=>g.onclick=()=>{
 const p=needs.find(p=>p.id===g.dataset.point);
 el('picked').innerHTML='<b>'+p.id+' · '+p.name+'</b> '+p.note+' <button class="netStart" id="netPoint">Seguir en 3D</button>';
 el('netPoint').onclick=()=>openNetworks(p.id);
 el('plan').querySelectorAll('.picked').forEach(q=>q.classList.remove('picked'));g.classList.add('picked');
 });
 }
 el('level').onchange=el('kind').onchange=render;render();
 el('print').onclick=()=>{preparePrint();window.print()};
}
const legend=()=>Object.entries(kinds).map(([k,v])=>'<span style="color:'+v[1]+'"><b>'+k+'</b> '+v[0]+'</span>').join('');
function schedule(list){return '<table class="schedule"><tr><th>ID</th><th>Sector</th><th>Uso previsto</th></tr>'+list.map(p=>'<tr><td style="color:'+kinds[p.kind][1]+'">'+p.id+'</td><td>'+p.name+'</td><td>'+p.note+'</td></tr>').join('')+'</table>'}
function preparePrint(){
 const target=el('sheets');target.innerHTML='';
 for(let l of [1,2,3]){
 const name=['','Planta baja','Planta alta','Cubierta'][l];
 const points=needs.filter(p=>p.level===l);
 const add=(content,num)=>target.insertAdjacentHTML('beforeend','<section><b>CASA P20　 /　 LAS PALMAS　 ·　 E0'+l+'.'+num+'</b><h2>'+name+'</h2>'+content+'<footer>Anteproyecto · Localizaciones orientativas · Requiere validación profesional</footer></section>');
 add('<div class="legend">'+legend()+'</div>'+technicalPlan(l)+'<p>Fondo arriba · frente abajo · sin escala · los códigos remiten a la planilla siguiente.</p>',0);
 for(let i=0;i<points.length;i+=24)add(schedule(points.slice(i,i+24)),i/24+1);
 }
 target.innerHTML+='<section><h2>Electricidad y domótica</h2>'+electricText+'</section><section>'+roofText+'</section>';
}
el('electric').onclick=installPlan;
el('roof').onclick=()=>openDoc(roofText);
