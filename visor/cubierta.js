// Superficie superior libre para fotovoltaica y patio de equipos ventilado.
const roofStudy=new THREE.Group();S.add(roofStudy);
const blue=new THREE.MeshBasicMaterial({color:'#487d92',opacity:.56,transparent:true});
const reserve=box(2,7.35,8,10.35,6.256,6.269,blue,roofStudy,false);
for(let x of [2,7.96])box(x,7.35,x+.04,10.35,6.27,6.29,M.aber,roofStudy,false);
for(let y of [7.35,10.31])box(2,y,8,y+.04,6.27,6.29,M.aber,roofStudy,false);
for(let x of [3.01,4.35,5.69]){
 box(x-.54,4.57,x+.54,5.25,6.25,6.34,M.anth,G.roof);
 soft(x,4.92,6.712,.938,.486,.746,M.white,.035,G.roof);
 const fan=part(new THREE.CylinderGeometry(.282,.282,.04,32),x-.1,5.178,6.716,M.aber,G.roof);fan.rotation.x=Math.PI/2;
 for(let i=-4;i<=4;i++)box(x-.36,5.205,x+.16,5.217,6.71+i*.055,6.724+i*.055,satin,G.roof);
}
for(let x of [2.05,6.63])box(x,4.06,x+.06,5.88,6.25,7.38,M.anth,G.roof);
for(let y of [4.06,5.85])for(let i=0;i<10;i++){
 const z=6.36+i*.105;
 box(2.05,y,6.69,y+.124,z,z+.042,M.anth,G.roof).rotation.x=.78;
}
for(let y=4.32;y<10.6;y+=.65)box(8.07,y,8.86,y+.625,6.25,6.276,M.walk,G.roof);
window.projectGeo=GEO;
