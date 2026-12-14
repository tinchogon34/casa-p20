from datos import *
import xlsxwriter
b=xlsxwriter.Workbook(out/'02_Calculos_P20.xlsx')
def style(**kw):return b.add_format(dict(font_name='Calibri',font_size=11,valign='vcenter',**kw))
head=style(bg_color='#143E37',font_color='white',bold=True,text_wrap=True)
fmt=style(text_wrap=True,font_color='#203935');inp=style(font_color='#125582',bg_color='#E2F2FB',num_format='0.00')
calc=style(bg_color='#ECF3EB',font_color='#193C2F',num_format='0.00');warn=style(bg_color='#FCE5CF',text_wrap=True)
def sheet(name,labels,widths):
 global s
 s=b.add_worksheet(name);s.set_landscape();s.set_paper(8);s.fit_to_pages(1,0);s.freeze_panes(1,2);s.hide_gridlines(2)
 s.repeat_rows(0);s.set_row(0,35);s.set_default_row(32)
 for i,(v,w) in enumerate(zip(labels.split('|'),widths)):s.write(0,i,v,head);s.set_column(i,i,w)
 s.set_footer('&LP20     /     Estudio R03     /     No ejecutar&R&P')
def row(i,values):
 for j,v in enumerate(values):
  if type(v)==tuple:s.write_formula(i,j,'='+v[0],calc,v[1])
  else:s.write(i,j,v,inp if isinstance(v,(float,int)) else fmt)
sheet('Bases','Parámetro|Valor|Alcance de cálculo  •  editar celdas celestes y verificar resultados verdes en Excel',[43,19,109])
for j,r in enumerate([
 ('Tensión fase-neutro, V',220,'Hipótesis de servicio trifásico 380/220 V. Confirmar factibilidad y capacidad con distribuidora.'),
 ('Resistividad Cu, ohm mm²/m',rho,'Escenario de temperatura elevada. Caída resistiva con ida y vuelta, sin reactancia ni armónicos.'),
 ('Longitud cabecera TG, m',12,'Ensayo. Reemplazar por desarrollo real, subidas y bajadas.'),
 ('Sección TG, mm²',25,'Ensayo de caída. No implica aptitud térmica. Determinar PE y neutro según esquema real.'),
 ('Longitud TG a TS, m',10,'Alimentación desde hall hasta seccional en circulación alta.'),
 ('Sección TS, mm²',10,'Contrastar agrupamiento, temperatura, canalización, arranque e intensidad de cortocircuito.'),
 ('Tope operativo por fase, A',48,'Ensayo de gestión, no es la capacidad contratada ni calibre de cabecera.'),
 ('Intensidad cargador VE1, A',16,'F09. No incrementar sin revisar protecciones, cable, acometida, equipo y contrato.'),
 ('Intensidad cargador VE2, A',16,'F16. Puede destinarse a híbrido enchufable.'),
 ('Mínimo de modulación por VE, A',6,'Confirmar con vehículo y equipo. Por debajo, pausar hasta disponer de margen.'),
 ('Recarga nocturna, horas',8,'Ventana de cálculo a potencia sostenida, sin reducción al final de la carga.'),
 ('Rendimiento red a batería',.90,'Estimación. Cambia con tecnología y temperatura.'),
 ('Control de caída de ensayo, %',3,'Umbral interno conservador. Definir límites de cada uso con normativa aplicable.'),
 ('Supuesto de potencia','Entrada eléctrica','W en placa o asignación provisional de grupo. Los T no equivalen a potencia nominal de cada enchufe.'),
 ('Uso y revisión','No ejecutar','k de simultaneidad es una hipótesis, no coeficiente normativo. En F09 y F16 conservar k=0 para evitar duplicar el análisis de VE.'),
 ('Protección','Condicionada','Verificar Ib ≤ In ≤ Iz corregida, I2 ≤ 1,45 Iz, Icu/Icn, impedancia, corte automático, energía pasante, diferenciales y selectividad.'),
 ('Límite','Anteproyecto','Las hojas con números de escenario no se actualizan en planos o PDF al editar. Reemitir documentos después de modificaciones.')],1):row(j,r)
sheet('Circuitos','ID|Tablero|Fase|Sector|W asignados|k|FP|m ida|Cu mm²|In A ensayo|Ib A|P simult. W|I simult. A|Caída ramal %|Caída acumulada %|Filtro parcial|Puntos',[10,10,8,27,12,8,8,8,8,9,10,13,12,12,13,18,32])
last=len(C)+1
for j,c in enumerate(C,1):
 n=j+1;w=c['W'];power=(f'Bases!B{9 if c["code"]=="F09" else 10}*Bases!B2*G{n}',w) if c['code'] in ['F09','F16'] else w
 v=f'VLOOKUP(C{n},Fases!$A$2:$G$4,6,FALSE)';u=f'VLOOKUP(C{n},Fases!$A$2:$G$4,7,FALSE)'
 row(j,[c['code'],c['board'],c['fase'],c['name'],power,c['k'],c['fp'],c['L'],c['S'],c['In'],(f'E{n}/(Bases!B2*G{n})',c['i']),(f'E{n}*F{n}',w*c['k']),(f'K{n}*F{n}',c['dem']),(f'200*Bases!B3*H{n}*K{n}/(I{n}*Bases!B2)',c['dv']),(f'N{n}+{v}+IF(B{n}="TS",{u},0)',c['total']),(f'IF(OR(K{n}>J{n},O{n}>Bases!B14),"REVISAR","Falta Iz / Icc")','Falta Iz / Icc'),' '.join(c['ids'])])
s.autofilter(0,0,len(C),16)
s.data_validation(1,2,len(C),2,{'validate':'list','source':['R','S','T']})
s.data_validation(1,5,len(C),5,{'validate':'decimal','criteria':'between','minimum':0,'maximum':1})
s.conditional_format(1,15,len(C),15,{'type':'text','criteria':'containing','value':'REVISAR','format':warn})
sheet('Fases','Fase|W instalados|W simultáneos|A vivienda|A TS|Caída TG %|Caída TS %|A con VE1|A con VE2|A con ambos|Margen fase A|VE asignados A|A gestionados|Control',[9,14,15,12,10,13,13,12,12,13,12,13,15,20])
for j,(f,i) in enumerate(phase.items(),1):
 n=j+1;items=[c for c in C if c['fase']==f]
 def sm(col):return f'SUMIF(Circuitos!C2:C{last},A{n},Circuitos!{col}2:{col}{last})'
 def ve(id,k):return (f'IF(A{n}=Circuitos!C{next(r for r,c in enumerate(C,2) if c["code"]==id)},Bases!B{k},0)',16 if any(c['code']==id for c in items) else 0)
 a,b2=ve('F09',9),ve('F16',10)
 row(j,[f,(sm('E'),sum(c['W'] for c in items)),(sm('L'),sum(c['W']*c['k'] for c in items)),(sm('M'),i),(f'SUMIFS(Circuitos!M2:M{last},Circuitos!C2:C{last},A{n},Circuitos!B2:B{last},"TS")',secphase[f]),(f'200*Bases!B3*Bases!B4*D{n}/(Bases!B5*Bases!B2)',200*rho*12*i/25/220),(f'200*Bases!B3*Bases!B6*E{n}/(Bases!B7*Bases!B2)',200*rho*10*secphase[f]/10/220),(f'D{n}+'+a[0],i+a[1]),(f'D{n}+'+b2[0],i+b2[1]),(f'H{n}+I{n}-D{n}',i+a[1]+b2[1]),(f'MAX(0,Bases!B8-D{n})',48-i),(f'IF(K{n}>=Bases!B11,MIN(INT(K{n}),J{n}-D{n}),0)',0),(f'D{n}+L{n}',i),(f'IF(M{n}>Bases!B8,"EXCESO BASE",IF(J{n}>Bases!B8,"LIMITAR VE","Verificar"))','LIMITAR VE' if f!='R' else 'Verificar')])
row(5,['Total W',('SUM(B2:B4)',sum(c['W'] for c in C)),('SUM(C2:C4)',sum(c['W']*c['k'] for c in C))])
s.merge_range('A8:N8','La suma conservadora de corrientes escalares no representa cálculo de armónicas ni de neutro. Mantener los VE en fases distintas.',warn)
s.merge_range('A9:N9','Para ver el margen nocturno, editar k en Circuitos. El límite se aplica a cada fase y debe complementarse con el tope de potencia total contratado.',warn)
sheet('Movilidad','Puesto|I A|FP|Potencia real W|Energía a batería kWh|Punto|Control|Alcance',[16,12,10,20,24,12,14,72])
for j in (1,2):
 n=j+1
 row(j,[f'VE {j}',('Bases!B'+str(8+j),16),.99,(f'B{n}*C{n}*Bases!B2',3484.8),(f'D{n}*Bases!B12*Bases!B13/1000',25.09056),'E9' if j==1 else 'E20','D'+str(36+j),'Máximo si la carga no es limitada. Ver fase, red de control y requisitos de protección en E09.'])
sheet('Puntos','ID|Nivel|Ambiente|Clase|Circuito o grupo|Señal|X m|Y m|Uso y coordinación',[10,11,31,10,14,12,10,10,80])
for i,p in enumerate(points,1):row(i,[p['id'],['','PB','PA','Techo'][p['level']],p['name'],p['kind'],p['circuit'],p.get('signal',''),p['x'],p['y'],p['note']])
s.autofilter(0,0,len(points),8)
sheet('Mandos','Luz|Circuito|Zona|Alcance funcional|Consigna a proyectar',[10,12,35,67,58])
for i,p in enumerate([p for p in points if p['kind']=='L'],1):
 t='Mando manual en acceso. Definir retornos y neutro en caja.'
 if i in (2,24):t='Fotocélula de frente/fondo. Prueba y mando de mantenimiento.'
 if i in (4,27):t='Mando de escalera en ambos niveles. Coordinar función L4 y L27 sin unir circuitos.'
 if i in (17,28,29,30):t='Entrada y cabecera. Independizar lectura y general.'
 if i in (9,11):t='Regulación compatible con luminaria. Conservar mando físico.'
 row(i,[p['id'],p['circuit'],p['name'],p['note'],t])
sheet('Gravedad','Paño|Caso|Área m²|Luz m|D kPa|L kPa|Servicio kPa|Peso D kN|Q kN|M kNm/m|V kN/m|1,2 D + 1,6 L kPa|M ensayo kNm/m',[10,32,12,12,12,12,13,13,13,14,12,15,15])
for i,(code,t,a,l,d,q) in enumerate(panels,1):
 n=i+1;u=1.2*d+1.6*q
 row(i,[code,t,a,l,d,q,(f'E{n}+F{n}',d+q),(f'C{n}*E{n}',a*d),(f'C{n}*F{n}',a*q),(f'G{n}*D{n}^2/8',(d+q)*l*l/8),(f'G{n}*D{n}/2',(d+q)*l/2),(f'1.2*E{n}+1.6*F{n}',u),(f'L{n}*D{n}^2/8',u*l*l/8)])
s.merge_range('A9:M9','Paños independientes, algunos solapados. No sumar como peso del edificio. Sin comprobación sísmica, fundaciones, flechas, cortante ni armaduras.',warn)
sheet('Agua','Concepto|Base|Factor|Resultado|Unidad|Advertencia',[36,16,16,18,14,75])
for i,(label,a,k,unit,t) in enumerate([('Reserva potable R02',5,200,'L','Incompatible con máximo de 500 L y mínimo IPV de 850 L. Consultar.'),('Reserva de riego',garden+34.42,7,'L','Escenario con vereda completa. Sustituir por jardín relevado.'),('Efluente medio',5,144,'L/día','Hipótesis de 180 L por persona y 80% de retorno.'),('Lluvia sobre proyección',union(proj),100,'L/s','Coeficiente 1. Intensidad supuesta en mm/h. Requiere curva IDF.'),('Volumen de lluvia',union(proj),25,'L','25 mm por evento en 15 minutos.'),('Zanja de ensayo',10000,.35,'L','Porosidad a confirmar, sin infiltración durante el evento.')],1):
 row(i,[label,a,k,(f'B{i+1}*C{i+1}'+('/3600' if i==4 else ''),a*k/(3600 if i==4 else 1)),unit,t])
sheet('Control','Organismo|Ref.|Requisito|Estado a la emisión|Documento de apoyo',[19,15,50,62,36])
for i,line in enumerate((here/'control.txt').read_text().splitlines(),1):row(i,line.split('|'))
s.autofilter(0,0,i,4)
sheet('Carpinterias','Código|Nivel|Muro|Eje m|Desde m|Hasta m|Ancho m|Alto m|Antepecho m|Área bruta m²|Observación',[10,10,12,10,10,10,10,10,15,14,56])
seq=0
for wall in geo['wall']:
 for a,z,lo,hi,kind,*glass in wall['ops']:
  if kind=='o':continue
  seq+=1;n=seq+1;level=3.35 if lo>=3.35 else .15
  desc={'D':'Puerta exterior','d':'Puerta interior','v':'Ventana','p':'Paño vidriado','c':'Corrediza'}[kind]
  if glass and glass[0]=='op':desc+=' opaca fija'
  row(seq,[f'K{seq:02}','PA' if level>1 else 'PB','Eje '+wall['dir'].upper(),wall['c'],a,z,(f'F{n}-E{n}',z-a),hi-lo,lo-level,(f'G{n}*H{n}',(z-a)*(hi-lo)),desc+'. Descontar marco y verificar apertura útil.'])
sheet('Luz','Ambiente|Área ensayo m²|Objetivo lx|FU|FM|Flujo lm|lm por luminaria|Cantidad de ensayo|Criterio',[26,14,14,10,10,16,14,15,52])
for j,(name,a,lux,lum) in enumerate([('Estar',15,200,1100),('Cocina',8.2,300,1200),('Comedor',6.1,200,950),('Dormitorio 2',8.5,150,950),('Dormitorio 3',8.75,150,950),('Estudio',8.12,300,1800),('Suite',12,150,950),('Baño suite',4.3,200,900),('Baño PA',5.4,200,900),('Toilette',2,150,700),('Lavadero',3,300,900),('Galería',27.08,100,1000),('Escalera',6,120,600),('Vestidor',5,200,800),('Cochera',25,100,1400)],1):
 n=j+1;flow=a*lux/.48
 row(j,[name,a,lux,.6,.8,(f'B{n}*C{n}/D{n}/E{n}',flow),lum,(f'ROUNDUP(F{n}/G{n},0)',math.ceil(flow/lum)),'General regulable. Completar con luz de tarea hasta 500 lx en la mesa. Verificar reflejos.' if name=='Estudio' else 'Método de lúmenes. Objetivo de confort, confirmar con fotometrías y reflectancias reales.'])
b.close()
