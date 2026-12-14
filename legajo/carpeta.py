from datos import *
import fitz,docx,shutil
from docx.shared import Mm,Pt,RGBColor
from reportlab.platypus import SimpleDocTemplate,Paragraph,Spacer,PageBreak,Table,TableStyle,Image
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.pagesizes import A4,landscape
from reportlab.lib.colors import HexColor
from reportlab.lib.units import mm
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from xml.sax.saxutils import escape
for name,s in [('sans',''),('heavy','-Bold')]:pdfmetrics.registerFont(TTFont(name,'/usr/share/fonts/truetype/dejavu/DejaVuSans'+s+'.ttf'))
repo=here.parent;refs=repo/'documentos';docs=out/'Editables';docs.mkdir(exist_ok=True)
def word(name,title,items,letter=False):
 d=docx.Document();sec=d.sections[0];sec.page_width=Mm(210);sec.page_height=Mm(297)
 sec.left_margin=sec.right_margin=Mm(23);sec.top_margin=sec.bottom_margin=Mm(24)
 n=d.styles['Normal'];n.font.name='Calibri';n.font.size=Pt(11)
 sec.header.paragraphs[0].text='P20    /    LAS PALMAS     •     CRUZ DE PIEDRA     /     MAIPÚ'
 sec.footer.paragraphs[0].text='R03    /    BORRADOR PARA COMPLETAR     •     SIN FIRMA NI VISADO'
 d.add_heading(title,0)
 d.add_paragraph('Maipú, [fecha]     •     Manzana P, lote 20     •     Expediente [completar]')
 if letter:d.add_paragraph('Titular [nombre y DNI]     /     Contacto [correo y teléfono]\nDomicilio [completar]     /     Nomenclatura catastral [completar]')
 for label,body in items:
  if label:d.add_heading(label,2)
  d.add_paragraph(body)
 d.add_paragraph('\nFirma y aclaración del titular                         Profesional y matrícula')
 d.save(docs/(name+'.docx'))
letters=[
 ('01_Barrio','Consulta previa de compatibilidad','Comisión de Arquitectura de Las Palmas','Solicito definición escrita para el lote P20 antes de cerrar el proyecto. Favor de confirmar las posiciones de pilastras compartidas de gas y electricidad, la cota de cordón, el punto bajo natural, los retiros por lado y la forma de cómputo de FOS y FOT ante diferencias entre §2.2 y anexo 04.\n\nSolicito además aclarar el régimen de pileta en §3.17, el máximo de reserva potable frente al mínimo IPV de 850 L, la posibilidad de vivienda eléctrica, las pantallas de climatización y la futura reserva solar. Para saneamiento consulto la unidad de retiro del biodigestor, la ubicación de Z1 y las distancias entre sistemas.\n\nIndicar canal de remisión, aranceles, vigencia del R02 y requisitos previos a la presentación formal.'),
 ('02_IPV','Solicitud de revisión de anteproyecto','Instituto Provincial de la Vivienda de Mendoza','Solicito revisión previa para Construyo Mi Casa. La vivienda se estima en 135,66 m² por ejes. Solicito precisar alternativa, contorno y superficie computable, dada la diferencia entre art. 6 de Res. 609/23 y grilla ítem 1 para galerías y aleros. Consulto por doble altura y procedimiento de declaración de recursos propios.\n\nSolicito criterio sobre lavadero cubierto con salida a tendedero, alternativa sin gas, almacenamiento mínimo de 850 L frente a máximo barrial de 500 L y descarga pluvial exclusivamente dentro del lote. Pido confirmación de documentación y modelos vigentes antes de efectuar el marcado en color sobre plano aprobado.'),
 ('03_Municipio','Consulta de prefactibilidad de obra mayor','Municipalidad de Maipú · Departamento de Obras Privadas','Solicito informe de zonificación, restricciones del lote, afectaciones, línea de edificación, niveles y condiciones para presentar vivienda unifamiliar de dos plantas con cochera, terraza, galería y eventual piscina.\n\nIndicar ordenanzas y versiones aplicables, planos y escalas requeridos, recaudos para cálculo sísmico, firmas digitales, visados, factibilidades, tasas, gestión del permiso e inspecciones obligatorias. Solicito criterio sobre infiltración de pluviales, biodigestor, reserva sanitaria, vivienda eléctrica y carga domiciliaria de dos vehículos.'),
 ('04_Red','Factibilidad eléctrica y dos vehículos','Distribuidora de energía competente','Solicito informar punto de suministro, factibilidad trifásica 380/220 V, potencia asignable, límites por fase, esquema de conexión a tierra, corrientes de cortocircuito máxima y mínima, medición y requisitos de gabinete compartido.\n\nSe ensaya demanda de vivienda de 28,91 kW con anafe de inducción, ACS y cinco zonas de climatización. Se prevén dos cargadores monofásicos de 16 A, con gestión local de demanda y reserva futura de ampliación. Informar condiciones para carga simultánea y eventual generación fotovoltaica sin asumir autorización de inyección.'),
 ('05_Agua','Factibilidad sanitaria y disposición final','Municipalidad de Maipú · Área de agua y saneamiento','Solicito presión y caudal de servicio, condiciones del kit de medición, disponibilidad cloacal y admisión de tratamiento individual si no existiera red. Indicar estudios de infiltración, distancias y autorizaciones para agua potable, riego separado, efluentes y pluviales. Confirmar volumen de reserva admisible y prohibición de succión directa.'),
 ('06_Suelo','Solicitud de estudio geotécnico y topográfico','Profesional de geotecnia y agrimensura','Solicito presupuesto para relevamiento del lote P20 con linderos, servidumbres, cotas de cordón, terreno natural, pendientes, árboles y servicios. La campaña debe definirse por profesional competente considerando doble altura, dos plantas, posible piscina y redes enterradas.\n\nSolicito perfiles, napa, rellenos, parámetros sísmicos de sitio, evaluación de licuefacción, capacidad y asentamientos, recomendaciones de fundación, excavación y drenaje e infiltración para pluviales y saneamiento por separado.'),
 ('07_DT','Designación y aceptación de dirección técnica','IPV Mendoza · Construyo Mi Casa','En mi carácter de titular [nombre] propongo la designación de [profesional, título, matrícula, colegio y domicilio] para la dirección técnica del proyecto identificado.\n\nAceptación del profesional [alcance, fecha y firma]. Incorporar certificado de habilitación y datos de contacto. Verificar modelo vigente solicitado por el IPV antes de firmar.'),
 ('08_Escribania','Designación y aceptación de escribanía','IPV Mendoza · Trámite hipotecario','Solicito la intervención de [escribano/a, registro, matrícula, domicilio y contacto] en el trámite hipotecario de [expediente]. La aceptación se documentará con firma y sello de la persona designada. Utilizar el modelo de minuta que suministre el IPV.'),
 ('09_Inicio','Solicitud de autorización de inicio','Comisión de Arquitectura de Las Palmas','Solicito que se evalúe el inicio de obra para [fecha prevista], sujeto a permiso municipal [número], proyecto aprobado [identificación] y verificación de documentación de inicio anexa.\n\nDetallar adjuntos reales [permisos, reglamento, honorarios, seguros y servicios]. Director de obra [datos]. Constructor [datos]. No iniciar sin autorización escrita.'),
 ('10_Inspeccion','Solicitud de inspección','Comisión de Arquitectura de Las Palmas','Solicito turno de inspección para [reunión inicial / fundaciones y retiros / techo / visuales e instalaciones / final], proponiendo [fecha] con al menos siete días hábiles de anticipación. Contacto técnico [datos]. Adjuntos [planos aprobados y antecedentes de la etapa].'),
 ('11_Mayor_costo','Declaración de financiamiento propio','IPV Mendoza · Sólo si corresponde','Una vez aceptados por escrito los cómputos del expediente [número], la superficie reconocida será de [m²] y la superficie con fondos propios de [m²]. El costo adicional de doble altura y de los trabajos fuera del crédito se estima en [importe y fecha]. El origen de los recursos será [detalle y respaldo]. Completar y revisar el alcance financiero antes de suscribir.'),
 ('12_Gas','Consulta de servicio de gas','Prestadora habilitada y municipio','Solicito factibilidad y posición del gabinete compartido para la parcela identificada. Indicar requisitos de conexión, ventilaciones y documentación en caso de optar por vivienda totalmente eléctrica. Solicito confirmar si corresponde constancia de no utilización o si existe obligación de conexión.')]
for file,title,recipient,body in letters:word(file,title,[(recipient,body)],True)
memo=[
 ('Implantación y superficie','Vivienda unifamiliar de dos plantas con tres dormitorios y estudio. Lote de 522,68 m². Por ejes se estiman 89,71 m² en planta baja y 45,95 m² arriba. La orientación de estudio es 13° al este del norte hacia el fondo. Mensura, titular, nomenclatura, alternativa y etapa a financiar pendientes.'),
 ('Programa y accesibilidad','Estar de doble altura con TV lateral. Comedor y cocina al este. Dormitorio principal, baño, vestidor y lavado cubierto en planta baja. Dos dormitorios, estudio de trabajo, baño y terraza arriba. Comprobar anchos útiles, itinerario desde vereda, desniveles y maniobras con mobiliario definitivo.'),
 ('Preliminares y suelo','Obrador según O01. Replantear con instrumentos y proteger arbolado y redes. No asumir demolición ni corte sin observación del lote. Obtener perfil, napa, capacidad admisible, asentamientos, agresividad y parámetros de compactación antes de fijar excavaciones, bases o rellenos.'),
 ('Sistema resistente','Se propone estudiar hormigón armado sismorresistente con cerramientos compatibles. No se han definido resistencias, secciones, armaduras, juntas o vínculos. El calculista debe evaluar interacción con mampostería, excentricidad por doble altura, apoyos de terraza y estabilidad de elementos no estructurales.'),
 ('Muros y aislación','Estudiar mampostería exterior de 20 cm nominal con aislación continua, sujeta a que la terminación no invada retiros. Tabiques interiores de 12 cm nominal fuera de núcleos técnicos. Definir refuerzos, barrera capilar, antepecho armado en última hilada, goterón, juntas, impermeabilización exterior y revoque hidrófugo en sanitarios.'),
 ('Contrapisos y pisos','Según memoria IPV, ripio pelado de 5 cm mínimo y polietileno de 200 micrones si hay napa alta. Resolver baños con hidrófugo, pendientes y prueba previa al revestimiento. Proponer porcelanato mate interior y superficie antideslizante exterior. Dimensionar juntas, espesores, zócalos, adhesivos y sellos después de elegir sistema.'),
 ('Techos y cielorraso','Cubierta plana con barrera de vapor, imprimación compatible, aislante rígido propuesto de 8 cm y pendiente mínima de 3%. Impermeabilización con remates en parapetos y pasos. Chicoteado previo a yeso bajo losa. Revisar continuidad térmica, viento Zonda, condensación y protección ante granizo. D01 es una hipótesis de paquete.'),
 ('Carpinterías, terminaciones y cocinas','Proponer aluminio con ruptura térmica, DVH y vidrio de seguridad donde corresponda. Paños opacos fijos en retiro angosto. Verificar espesores, infiltración, herrajes y anclaje. Revestimiento lavable en zonas de agua, mesada de al menos 1,20 m, bajo mesada y grifería con cierre accesible. Definir colores, pintura exterior, protección anticorrosiva y muestras con Comisión.'),
 ('Agua y saneamiento','H01 a H04. Proponer reserva inferior sanitaria independiente del riego y presurización indirecta. Capacidad pendiente de homologación escrita. Dos baños con inodoro, bidet, ducha y lavatorio. Toilette con inodoro y lavatorio. Desarrollar materiales, uniones, llaves, ventilaciones y pruebas con proyectista. No conectar efluentes ni rebalse de pileta a pluviales.'),
 ('Electricidad y domótica','Tablero accesible en hall y seccional a confirmar fuera de dormitorios. Estudiar cañería metálica compatible con memoria IPV, con cajas adecuadas y continuidad de protección, separando señales. No usar caños plásticos. Definir alturas válidas de bocas, protecciones, tierra y medición. Reservar dos puntos de recarga gestionada. E01 a E10.'),
 ('Gas y climatización','Cocción y agua caliente eléctricas como escenario. Confirmar si se exige conexión y croquis de gas firmado. Climatización por cinco zonas, tres posiciones exteriores en estudio. Drenajes, conexiones embutidas, registros, ocultación, cálculo de ruido y anclajes pendientes.'),
 ('Cierre de especificaciones','Completar marcas y prestaciones equivalentes, planilla de locales, espesores y detalles de encuentros después de la coordinación profesional. Identificar profesionales, matrículas, contacto y visados. No suscribir como memoria definitiva en esta etapa.')]
word('13_Memoria_IPV','Memoria descriptiva de la vivienda',memo)
book=fitz.open(next((refs/'barrio').glob('Reglamento*.pdf')))
assert len(book)==33
annex=out/'Anexos_Las_Palmas';annex.mkdir(exist_ok=True)
for i,name in enumerate(['Retiros','Arquitecto','Director','Solicitud_proyecto','Control_proyecto','Control_inicio','Inspecciones','Personal','Final_obra','Retiro_cerco']):
 first=22+i+int(i>4);d=fitz.open();d.insert_pdf(book,from_page=first,to_page=first+int(i==4))
 d.save(annex/f'{i:02}_{name}.pdf',garbage=4,deflate=True)
 if i:
  for pg in d:
   words=pg.get_text('words')
   for j,w in enumerate(words):
    if w[4] in ['__','__.'] and words[j-1][4] in ['Manzana','Lote']:
     pg.insert_text((w[0]+.2,w[3]-3.7),'P' if words[j-1][4]=='Manzana' else '20',fontsize=9,color=(.08,.22,.34))
  pref=annex/'Con_lote_P20';pref.mkdir(exist_ok=True)
  d.save(pref/f'{i:02}_{name}.pdf',garbage=4,deflate=True)
def footer(c,d):
 c.saveState();w,h=d.pagesize;c.setFillColor(HexColor('#153d36'));c.setFont('heavy',9)
 c.drawString(18*mm,h-15*mm,'P20    /    LAS PALMAS      •      MAIPÚ, MENDOZA')
 c.drawRightString(w-18*mm,h-15*mm,'ANTEPROYECTO     /     R03')
 c.setStrokeColor(HexColor('#9eb5aa'));c.line(18*mm,h-19*mm,w-18*mm,h-19*mm)
 c.setFont('sans',8);c.drawString(18*mm,11*mm,'Documento de trabajo     /     Sin visado. No utilizar para ejecutar ni contratar obra.');c.drawRightString(w-18*mm,11*mm,str(d.page));c.restoreState()
story=[]
def para(s,sz=10.5,bold=False,c='#23423c'):
 story.append(Paragraph(escape(s),ParagraphStyle('a',fontName='heavy' if bold else 'sans',fontSize=sz,leading=sz*1.41,spaceAfter=8,textColor=HexColor(c))))
def title(s):
 if story:story.append(PageBreak())
 para(s,20,True)
def block(label,s):
 para(label,12,True,'#A64D2F');para(s)
def table(rows,widths):
 t=Table([[Paragraph(escape(str(c)),ParagraphStyle('t',fontName='heavy' if not i else 'sans',fontSize=8.2,leading=11,textColor=HexColor('#ffffff' if not i else '#183830'))) for c in r] for i,r in enumerate(rows)],colWidths=[x*mm for x in widths],repeatRows=1)
 t.setStyle(TableStyle([('BACKGROUND',(0,0),(-1,0),HexColor('#214b40')),('ROWBACKGROUNDS',(0,1),(-1,-1),[HexColor('#e8efe9'),HexColor('#f5f5f1')]),('VALIGN',(0,0),(-1,-1),'TOP'),('TOPPADDING',(0,0),(-1,-1),3.5),('BOTTOMPADDING',(0,0),(-1,-1),3.5)]))
 story.extend([t,Spacer(1,11)])
def save(name,size=A4):
 d=SimpleDocTemplate(str(out/name),pagesize=size,title='P20 | '+name,leftMargin=18*mm,rightMargin=18*mm,topMargin=24*mm,bottomMargin=18*mm)
 d.build(story,onFirstPage=footer,onLaterPages=footer)
title('Casa P20   /   Guía de revisión')
story.append(Image(str(repo/'visor/renders/frente.jpg'),168*mm,94.5*mm))
story.append(Spacer(1,15))
para('Vivienda unifamiliar   •   Manzana P, lote 20   •   Cruz de Piedra',12,True)
para('30 láminas CAD y PDF, libro de escenarios, memoria, anexos y modelos de solicitudes. El conjunto sirve para revisar la propuesta y pedir factibilidades. No es un expediente aprobado ni un legajo ejecutivo listo para firma.')
block('Prioridad 1    /    Antes de cerrar la planta','Solicitar al barrio e IPV criterio escrito sobre superficies, agua, gas y pluviales. Pedir al municipio la normativa de parcela y condiciones del permiso. Obtener mensura, cotas vinculadas al cordón y estudio geotécnico. Ver notas editables 01 a 06 y 12.')
block('Prioridad 2    /    Antes de dimensionar','Confirmar acometida trifásica y capacidades reales. Definir equipos, memoria sísmica, cargas térmicas, fundaciones y redes. Incluir dos vehículos en la consulta. La propuesta cifra una demanda probable, no una potencia autorizada.')
title('Cómo armar las presentaciones')
block('Las Palmas   /   Reglamento provisorio R02, §§4.5 y 4.6','Primero solicitar revisión al barrio. En carpeta A4 de papel reunir título o boleto, libre deuda de expensas, reglamento suscripto por titular y arquitecto y solicitud de aprobación. Usar los anexos originales 01 a 04. La carpeta incluye originales sin cambios y versiones identificadas P20. Verificar edición y completar todos los campos reales.')
para('La documentación de proyecto se pide en PDF por correo designado. Entregar CAD sólo si la Comisión lo solicita. Tras la aprobación definitiva, presentar dos juegos en papel. Según R02, entregar copia del plano municipal dentro de los cinco días hábiles del visado. Los cambios requieren nueva autorización.')
block('Maipú   /   Confirmar antes de ingresar','La portada oficial https://maipu.gob.ar/ enlaza a Obras Privadas en https://desaterrit.maipu.gob.ar/login. El detalle del trámite depende de la cuenta y no se pudo confirmar el listado vigente de obra mayor. Usar la nota 03 para solicitarlo. No asumir que los formularios barriales sustituyen los municipales.')
para('Separar titularidad, nomenclatura y mensura, libre deuda si corresponde, profesionales y matrículas, factibilidades, sellados, proyecto calculado, visaciones y certificados finales. Confirmar formato y firmas digitales, normativa sísmica y requisitos de seguridad e inspección. No se ha enviado ni pagado ningún trámite.')
block('IPV   /   Construyo Mi Casa','Solicitar revisión técnica de anteproyecto antes de aprobar. Para primer desembolso, el instructivo del repositorio pide PDF por aspecto, en el orden establecido y como adjunto, sin enlaces. Preparar TÉCNICA, FINANCIERA y NOTARIAL-TRÁMITE HIPOTECARIO según etapa. Conservar originales, verificar destinatario y convocatoria. No usar una oferta de octubre de 2026 para otra convocatoria.')
para('Técnica requiere designación de director, habilitaciones, planos aprobados en color con sector financiado marcado, croquis de gas, memoria, grilla firmada y contactos. El anexo de cinco exteriores es opcional. Consultar condiciones extra para sistemas alternativos o terminaciones.')
title('Documentación que tiene que aportar cada parte')
for a,t in [('Titular y cotitular','Identidad y datos familiares, domicilio actual, estado civil, titularidad, no inhibición y declaraciones según convocatoria. Identificar fiadores si corresponde. Aportar título inscripto y mensura aprobada por Catastro del inmueble ofrecido, comprobantes y situación de expensas. No hay datos personales ni número de expediente cargados.'),('Ingresos y garantías','Reunir CODEME y Veraz de quienes correspondan. Para relación de dependencia, verificar seis recibos o doce si la remuneración es variable y certificado laboral. Independientes y monotributistas tienen exigencias propias. Aplicar únicamente la rama pertinente de los instructivos oficiales incluidos.'),('Escribanía','En la etapa notarial se piden designación y aceptación, minuta a favor del IPV según modelo vigente, dominio certificado, libre deuda municipal, inmobiliario, agua, irrigación y expensas según corresponda, certificados de bienes, título, estudio veinteñal y nota de entrega de título inscripto a 120 días. Si existe pasillo comunero, adjuntar dominio y libre deuda. No contraer compromisos sin control notarial.'),('Dirección de obra','Previo al inicio, cumplir O01 y anexo 05, reglamento firmado también por dirección y constructor, permisos y seguros. Registrar personal y pólizas en anexo 07. Solicitar con siete días hábiles de anticipación las inspecciones del §4.6, desde reunión inicial hasta fundaciones, cubierta, visuales e instalaciones y final. Respetar los puntos de espera antes del hormigonado.'),('Cierre y ocupación','Revisar anexo 06, actas, conexiones definitivas, cerco, jardín e iluminación exterior. Tramitar habitabilidad y final municipal, solicitar final barrial y retiro de cerco en sus oportunidades, anexos 08 y 09. No ocupar antes de la autorización correspondiente.')]:block(a,t)
title('Compatibilización y criterios de cálculo')
for a,t in [('01   /   Superficie y orientación','Con lote de 522,68 m², se estima PB 89,706 y PA 45,951 m² por ejes. Total 135,657 m². La galería sola agrega 27,08 m² y llevaría el estudio a 162,74 m² si se incluyera íntegra, antes de otros sectores. El artículo 6 y el ítem 1 de la grilla no arrojan el mismo resultado. Verificar con el IPV antes de escoger alternativa y marcar con fibra.'),('02   /   Clima de Mendoza','En latitud 33° S la altura solar al mediodía ronda 33,6° en junio, 57° en equinoccios y 80,4° en diciembre. Ajustar orientación de 13° con mensura. Mantener control solar norte y este, protección exterior de doble altura y carpinterías estancas frente al Zonda. El visor no computa transmisión, infiltración ni demanda anual. El balance de verano e invierno debe usar envolvente definida y datos climáticos locales.'),('03   /   Reserva y saneamiento','R02 §3.22 y memoria IPV. No sumar directamente las capacidades contradictorias de reserva potable. H01 a H04 proponen soluciones a consultar, sin conexión a red de riego ni descarga pluvial a calle. La zanja tiene 10 m³ geométricos y puede almacenar mucho menos. Verificar suelo, tasa de infiltración y distancias al tratamiento individual antes de ubicar pozos o cisternas.'),('04   /   Estructura','El modelo no aporta sistema resistente comprobado. Los ensayos de franjas en Gravedad no verifican la casa. D y L son escenarios cambiables. Se calcula carga de servicio D+L, momento q·l²/8 y reacción q·l/2 para luz simple por metro y un caso ilustrativo 1,2D+1,6L. No sumar paños solapados. Se requieren modelo espacial, combinaciones locales, torsión, derivas, diafragmas, fundaciones, conexiones, armaduras, estabilidad, viento, sismo y detalles de apoyo.' )]:block(a,t)
title('Electricidad   /   bases y límites')
table([['Magnitud','R','S','T'],['Corriente estimada de vivienda',*[f'{a:.2f} A' for a in phase.values()]],['Vivienda y ambos VE a 16 A','46,59 A','62,07 A','62,35 A'],['Corriente estimada en TS',*[f'{a:.2f} A' for a in secphase.values()]]],[77,30,30,30])
block('42 ramales    /    157 puntos','Se ensayan 68,65 kW asignados, incluidos dos vehículos. Con los factores de uso adoptados y sin vehículos se estiman 28,91 kW simultáneos. Ambos a 16 A y FP 0,99 añadirían 6,97 kW y llevarían el total a 35,88 kW. No es una tarifa contratada ni una demanda reglamentaria aprobada. La suma de tomas y cajas de uso no equivale al consumo real.')
block('Dos recargas independientes','E9 y E20 con control D36, D37 y D38. Medición por fase, enclavamiento por indisponibilidad de datos y límite agregado de red. En punta, con el techo ilustrativo de 48 A, el margen es menor de 6 A y ambas recargas se suspenden. Fuera de punta podrían funcionar simultáneamente. A 16 A, 220 V y FP 0,99, ocho horas al 90% darían 25,1 kWh almacenados por vehículo. Híbrido no enchufable no requiere toma.')
block('Cómo interpretar la planilla',f'Corriente por ramal = W / (220 × FP). Demanda = W × k. Las corrientes simultáneas se suman por fase. Caída resistiva de ensayo = 200 × 0,0225 × L × I / (S × 220), en %. Se agrega el recorrido de cabecera bajo demanda de vivienda y el tramo TS cuando corresponde. Máximo inicial {max(c["total"] for c in C):.2f}%. Las longitudes estimadas no son metrado. Recalcular con cargas coincidentes, otras fases, temperatura, reactancia y trazados reales.')
block('Pendientes que impiden ejecutar','Verificar tensión y capacidad de red, Icc, selectividad y desconexión, correcciones de corriente admisible, protecciones, puesta a tierra medida, secciones de PE y neutro, zonas húmedas y ensayos específicos de VE. La verificación Ib frente a In y caída es parcial. No comprar materiales con esta planilla.')
title('Índice de láminas y referencias')
table([['Plano','Contenido']]+[line.split('    ',1) for line in (out/'Indice.txt').read_text().splitlines()],[23,146])
para('Fuentes: planimetría Las Palmas y Reglamento Provisorio R02 con anexos. IPV, grilla 1 a 17, memoria, marco legal del repositorio, págs. 59, 62, 63 y 96, e instructivos de inscripción y primer desembolso. Confirmar vigencia con cada organismo.',9)
for i in range(0,len(memo),4):
 title('Memoria descriptiva   /   '+str(1+i//4))
 for label,t in memo[i:i+4]:block(label,t)
save('00_Guia_y_memoria.pdf')
for k,label in [('frente','01   /   Frente y acceso'),('aerea','02   /   Implantación aérea'),('jardin','03   /   Fachada al jardín'),('galeria','04   /   Galería y pérgola'),('pileta','05   /   Desde la pileta')]:
 title(label);story.append(Image(str(repo/f'visor/renders/{k}.jpg'),247*mm,138.9375*mm))
save('03_Cinco_exteriores.pdf',landscape(A4))
