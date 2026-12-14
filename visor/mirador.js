// Se inserta en paisaje.js con las visuales muestreadas a 13°.
const sites=/*VISTAS*/;
let site=1,bearing=269.5,nearHeight=0,nearDistance=12;
const skyline=HP.profile[0].map((_,i)=>HP.profile.reduce((a,b)=>b[i][0]>a[0]?b[i]:a,HP.profile[0][i]));
function andes(){
 stopInput();pause();
 openDoc(`<h2>Vista a los Andes</h2>
 <p>El Cordón del Plata queda casi al oeste. Probá la punta oeste de la terraza y después la salida del estudio. El muro cambia lo que se alcanza a ver.</p>
 <div id="hzn"><label>Lugar de observación<select id="eyeSite"></select></label>
 <svg id="skyChart" viewBox="0 0 480 154" aria-label="Altura del relieve entre el sudeste y el norte"></svg>
 <div class="hzlegend">Verde · cresta despejada en el modelo &nbsp; / &nbsp; Gris · fuera de vista o muy baja</div>
 <div class="row"><label for="azSlider">Rumbo desde el norte</label><b id="azRead"></b></div>
 <input id="azSlider" type="range" min="0" max="359.75" step=".25">
 <div id="hzDirs">${['N','NE','E','SE','S','SO','O','NO'].map((s,i)=>'<button data-az="'+(i*45)+'">'+s+'</button>').join('')}</div>
 <p id="skyReading"></p>
 <button id="lookHere">Mirar desde acá en 3D</button>
 <label class="check"><input type="checkbox" id="ambientView">Mostrar entorno ilustrativo. Desmarcá para aislar el relieve.</label>
 <details><summary>Probar un obstáculo vecino</summary>
 <p>Ensayo puntual a igual cota de terreno. No agrega una obra al modelo.</p>
 <label>Altura desde el terreno <b id="hzHeight"></b><input type="range" id="nearHeight" min="0" max="15" step=".1"></label>
 <label>Distancia horizontal <b id="hzDistance"></b><input type="range" id="nearDistance" min="2" max="100"></label>
 <p id="hzLimit"></p></details></div>
 <p><a download="P20-Andes.pdf" href="descargas/P20-Andes.pdf">Informe PDF</a> · <a download="P20-Andes.kml" href="descargas/P20-Andes.kml">Google Earth KML</a> · <a download="horizonte.csv" href="descargas/horizonte.csv">Perfil CSV</a></p>
 <h3>Cómo se estimó</h3>
 <p>Ubicación aproximada de P20 entre P21 y P19, frente a circulación 6. Se cotejaron la planimetría del barrio y la imagen satelital de Esri. La cota regional estimada es ${HP.base} m. <a target="_blank" rel="noopener" href="https://www.google.com/maps/@?api=1&map_action=map&center=${HP.lat},${HP.lon}&zoom=18&basemap=satellite">Ver sector en satélite ↗</a></p>
 <p>Perfil cada 0,25° hasta 140 km con <a href="https://registry.opendata.aws/terrain-tiles/" target="_blank" rel="noopener">AWS Terrain Tiles</a> y curvatura terrestre. Gráfico con altura ampliada. El paisaje 3D respeta el ángulo aparente. La nieve y la atmósfera son ilustrativas.</p>
 <p>Ensayo estático de visuales cada 0,5° desde 1,58 m sobre el piso. Incluye la casa, los cercos y la vegetación del proyecto. No incluye edificios vecinos, árboles externos ni condiciones meteorológicas. Verificar con mensura y fotos desde la altura de terraza. El perfil no modifica el cálculo solar.</p>`);
 sites.forEach((s,i)=>$('eyeSite').add(new Option(['Terraza · puerta del estudio','Terraza · punta oeste','Terraza · centro','Terraza · extremo este','Estudio · interior','Galería','Jardín','Pileta · borde norte','Pileta · borde sur','Frente'][i],i)));
 $('eyeSite').value=site;$('azSlider').value=bearing;
 $('ambientView').checked=ambientObjects.visible;
 $('nearHeight').value=nearHeight;$('nearDistance').value=nearDistance;
 function refreshSky(){
  site=+$('eyeSite').value;bearing=+$('azSlider').value;
  const s=sites[site],eye=s.floor+1.58,ok=rotation===13;
  nearHeight=+$('nearHeight').value;nearDistance=+$('nearDistance').value;
  const seen=a=>ok&&s.spans.some(([l,h])=>a>=l-.249&&a<=h+.249);
  const [m,k]=skyline[Math.round(bearing*4)%1440],angle=m/1000,limit=eye+Math.tan(angle*D)*nearDistance;
  const blocked=a=>nearHeight>eye+Math.tan(skyline[Math.round(a*4)%1440][0]*.001*D)*nearDistance;
  $('azRead').textContent=bearing.toLocaleString('es-AR')+'°';
  $('hzHeight').textContent=nearHeight.toFixed(1)+' m';$('hzDistance').textContent=nearDistance+' m';
  $('hzLimit').textContent='A '+nearDistance+' m, la visual pasa a '+limit.toFixed(2)+' m sobre el terreno. '+(nearHeight>=limit?'El obstáculo taparía la cresta.':'Quedaría margen por encima del obstáculo.');
  const status=!ok?'La prueba de obstáculos del lote sólo vale con el eje a 13°.':angle<.5?'Relieve bajo o llano en esta dirección.':!seen(bearing)?'La casa o el jardín obstruyen esta visual.':blocked(bearing)?'El obstáculo de ensayo taparía la cresta.':'Cresta despejada en el modelo.';
  $('skyReading').innerHTML='<b>'+status+'</b><br>Altura de ojos '+eye.toFixed(2)+' m · Relieve '+angle.toFixed(2)+'°'+(angle>=.5?' a unos '+Math.round(k/10)+' km':'');
  let html='';
  for(const h of [0,2,4])html+='<path d="M30 '+(126-h*22)+'h440" stroke="#d4ded7"/><text x="5" y="'+(130-h*22)+'">'+h+'°</text>';
  for(let i=0;i<440;i++){
   const a=140+i*.5;
   html+='<path d="M'+(30+i)+' 126v-'+Math.max(0,skyline[Math.round(a*4)][0]*.022).toFixed(2)+'" stroke="'+(seen(a)&&!blocked(a)?'#267262':'#b2bcb6')+'" stroke-width="1.2"/>';
  }
  for(const [deg,name] of [[180,'S'],[225,'SO'],[270,'O'],[315,'NO'],[360,'N']])html+='<text text-anchor="middle" x="'+(30+2*(deg-140))+'" y="145">'+name+'</text>';
  if(bearing>=140||bearing===0)html+='<path stroke="#c76229" stroke-width="2" d="M'+(30+2*((bearing||360)-140))+' 10v119"/>';
  $('skyChart').innerHTML=html;
 }
 for(const id of ['eyeSite','azSlider','nearHeight','nearDistance'])$(id).oninput=refreshSky;
 $('hzDirs').onclick=e=>{if(e.target.dataset.az){$('azSlider').value=e.target.dataset.az;refreshSky()}};
 $('skyChart').onclick=e=>{const box=e.currentTarget.getBoundingClientRect();$('azSlider').value=Math.max(140,Math.min(359.75,125+240*(e.clientX-box.left)/box.width));refreshSky()};
 $('lookHere').onclick=()=>{
  const s=sites[site],ambient=$('ambientView').checked;
  $('doc').close();if(study)toggle(false);if(!walking)$('walk').click();
  jump([12,20,12,12,11,4,5,5,5,0][site]);
  Object.assign(person,{x:s.x,y:s.floor,z:-s.n});
  yaw=(rotation-bearing)*D;pitch=.035;ambientObjects.visible=ambient;pose();
 };
 refreshSky();
}
$('openAndes').onclick=$('sunAndes').onclick=$('viewAndes').onclick=andes;
$('leave').addEventListener('click',()=>{ambientObjects.visible=true;draw()});
if(location.hash==='#andes')andes();
