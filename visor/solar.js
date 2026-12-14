// Aproximación NOAA de año fraccionario, 2026, ART (UTC−3).
function solar(day,h,rotation){
 const rad=Math.PI/180,g=2*Math.PI/365*(day-1+(h-12)/24),lat=-33*rad;
 const eq=229.18*(.000075+.001868*Math.cos(g)-.032077*Math.sin(g)-.014615*Math.cos(2*g)-.040849*Math.sin(2*g));
 const dec=.006918-.399912*Math.cos(g)+.070257*Math.sin(g)-.006758*Math.cos(2*g)+.000907*Math.sin(2*g)-.002697*Math.cos(3*g)+.00148*Math.sin(3*g);
 const noon=12-(eq+4*(-68.8+45))/60,H=(h-noon)*15*rad;
 const east=-Math.cos(dec)*Math.sin(H),north=Math.cos(lat)*Math.sin(dec)-Math.sin(lat)*Math.cos(dec)*Math.cos(H);
 const up=Math.sin(lat)*Math.sin(dec)+Math.cos(lat)*Math.cos(dec)*Math.cos(H);
 const alt=Math.asin(up),az=(Math.atan2(east,north)+2*Math.PI)%(2*Math.PI),rel=az-rotation*rad;
 const span=Math.acos(-Math.tan(lat)*Math.tan(dec))/rad/15;
 return {alt,az,rel,noon,rise:noon-span,set:noon+span,x:Math.cos(alt)*Math.sin(rel),y:up,z:-Math.cos(alt)*Math.cos(rel)};
}
