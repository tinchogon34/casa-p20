// Planta alta. Puesto orientado al este, junto al vidrio y fuera del barrido de la puerta.
{
 const n=8.22;
 tag('escritorio',()=>box(8.09,7.32,8.89,9.12,S1+.705,S1+.745,oak,F));
 for(const y of [7.38,9.06]){
  for(const x of [8.17,8.8])soft(x,y,3.705,.041,.05,.71,screen,.006);
  soft(8.485,y,3.37,.67,.05,.035,screen,.006);
 }
 // Bandeja bajo tapa, torre ventilada y organizador.
 soft(8.76,n,3.98,.18,1.15,.09,screen,.01);
 soft(8.48,7.56,3.62,.45,.23,.51,screen,.018);
 for(let j=0;j<10;j++)soft(8.252,7.475+j*.019,3.59,.008,.006,.37,satin,.002);
 disk(8.33,7.57,3.881,.009,.012,sage);
 soft(8.55,8.87,3.71,.52,.34,.65,linen,.016);
 for(let j=0;j<3;j++)soft(8.28,8.87,3.51+j*.206,.023,.336,.192,oak,.006);
 // Panel panorámico con dos ventanas de trabajo.
 soft(8.68,n,4.108,.22,.28,.025,satin);
 soft(8.73,n,4.29,.045,.062,.36,satin);
 soft(8.64,n,4.53,.055,.83,.366,screen,.014);
 const desktop=ctex(800,330,c=>{
  c.fillStyle='#416360';c.fillRect(0,0,800,330);
  for(const x of [14,405]){
   c.fillStyle=x===14?'#172533':'#e5dfce';c.fillRect(x,24,378,289);
   c.fillStyle='#90b9af';c.fillRect(x,24,378,17);
   for(let j=0;j<3;j++){c.fillStyle=['#945043','#efd398','#40917d'][j];c.fillRect(x+7+j*10,30,6,6)}
  }
  for(let j=0;j<19;j++){
   c.fillStyle=['#8ebfc4','#e0bc84','#bdaacf','#d7e1e1'][j%4];
   c.fillRect(34+j%4*18,55+j*13,35+j*61%223,5);
  }
  c.fillStyle='#243e45';c.font='bold 24px sans-serif';c.fillText('Mendoza',432,91);
  for(let i=0;i<10;i++)c.fillRect(435+32*i,260-14*i%130,19,20+14*i%130);
 },1);
 const display=new THREE.MeshBasicMaterial({map:desktop});
 part(new THREE.PlaneGeometry(.803,.338),8.61,n,4.53,display).rotation.y=-Math.PI/2;
 soft(8.31,n,4.101,.36,.82,.01,sage,.005);
 soft(8.33,n,4.116,.146,.408,.019,screen,.007);
 for(let j=0;j<5;j++)for(let i=0;i<14;i++)
  box(8.265+.027*j,n-.19+.027*i,8.286+.027*j,n-.168+.027*i,4.125,4.132,satin,F,false);
 oval(8.31,7.91,4.127,.11,.065,.044,ceramic);
 disk(8.63,8.89,4.109,.105,.027,screen);
 disk(8.63,8.89,4.325,.012,.44,screen);
 soft(8.49,8.89,4.55,.32,.064,.032,screen,.012);
 soft(8.47,8.89,4.533,.265,.048,.007,ceramic);
 // Silla con apoyo lumbar y base de cinco radios.
 disk(7.96,n,3.61,.048,.38,satin);
 for(let i=0;i<5;i++){
  const a=i*Math.PI*.4,x=Math.cos(a),y=Math.sin(a);
  soft(7.96+.14*x,n+.14*y,3.457,.31,.042,.044,screen,.012).rotation.y=a;
  disk(7.96+.28*x,n+.28*y,3.397,.046,.055,screen).rotation.z=Math.PI/2;
 }
 tag('silla',()=>box(7.71,n-.23,8.19,n+.23,3.756,3.795,screen,F));
 soft(7.95,n,3.827,.49,.49,.096,sage,.046);
 soft(7.69,n,4.087,.095,.464,.618,sage,.045).rotation.z=.1;
 soft(7.625,n,4.025,.05,.075,.48,screen,.022);
 for(const y of [7.955,8.485]){
  soft(7.91,y,3.89,.046,.036,.24,screen,.012);
  soft(7.94,y,4.01,.27,.053,.038,screen,.014);
 }
 // Biblioteca baja al oeste con estantes suspendidos.
 tag('archivo',()=>box(6.06,8.22,6.4,9.85,S1,4.12,oak,F));
 for(let j=0;j<4;j++)soft(6.408,8.43+.403*j,3.76,.024,.394,.67,linen,.006);
 for(const z of [4.46,4.89]){
  box(6.06,8.22,6.36,9.85,z,z+.03,oak,F);
  for(let j=0;j<13;j++){
   const h=.184+(j*13%9)*.015;
   soft(6.215,8.34+j*.052+(z>4.6?.64:0),z+.03+h/2,.198,.049,h,[sage,clove,linen,screen][j%4],.005);
  }
 }
}
