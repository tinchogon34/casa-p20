// Diagnóstico por ventana, sin sustituir el cómputo de radiación al interior.
function june(){
 const saved=canopy.visible,finState=fins[0].visible;fins.forEach(o=>o.visible=false);
 canopy.visible=!$('deciduous').checked;
 const rooms=[
 ['Estar',[0,1]],['Comedor',[5,6]],['Suite',[2,7]],['Dormitorio 2',[8]],['Dormitorio 3',[3,9]],['Dormitorio 4',[10,11]]
 ];
 const totals=rooms.map(()=>0);
 const active=blockers.filter(({o,b})=>o.visible&&b.max.y>.6);
 for(let step=0;step<42;step++){
 const p=solar(166,9+(step+.5)/6,rotation);ray.direction.set(p.x,p.y,p.z);
 rooms.forEach(([,indices],i)=>{
 if(indices.some(id=>{
  const {points,east,south}=sampleGroups[id];
  if((east?p.x:south?p.z:-p.z)<=0)return false;
  let n=0;
  for(const v of points){
   ray.origin.copy(v);
   if(!active.some(({b})=>ray.intersectBox(b,hit)!==null))n+=shadeFactor(id,v);
   if(n>=3)return true;
  }
  return false;
 }))totals[i]+=10;
 });
 }
 canopy.visible=saved;fins.forEach(o=>o.visible=finState);
 openDoc('<h2>Sol del 15 de junio</h2><p>Entre las 9 y las 16 h, con la orientación, los parasoles del este recogidos para invierno, la vegetación y las cortinas seleccionados.</p><table><tr><th>Ambiente</th><th>Tiempo estimado</th></tr>'+rooms.map(([name],i)=>'<tr><td>'+name+'</td><td>'+Math.floor(totals[i]/60)+' h '+totals[i]%60+' min</td></tr>').join('')+'</table><p><b>'+totals.filter(t=>t>=120).length+' de 6</b> alcanzan dos horas en esta prueba de ventanas. El objetivo de referencia es al menos 5 de 6 si se cuentan estar y comedor por separado.</p><p>La recomendación 1.3.3 del IPV se refiere al asoleamiento de locales. Este ensayo aproxima la exposición de las aberturas. Suma intervalos de diez minutos cuando el aporte solar ponderado equivale al menos a 3 de 25 puntos de un paño. Ese umbral es de estudio. No acredita asoleamiento interior ni aprobación. Verificar sombras vecinas y superficies interiores con el profesional.</p>');
}
$('june').onclick=june;
