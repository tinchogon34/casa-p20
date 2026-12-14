// Cada abertura usa coordenadas locales. El eje X recorre el vano.
const doorRoot=new THREE.Group(), doors=[];
S.add(doorRoot);
function fill(dir,c,a,b,s,h,t,k,grp,openAng,vidrio){
 if(k==='o')return;
 const w=b-a,H=h-s,hinge=/[dD]/.test(k),pocket=k==='c'&&c!==7.6;
 const shower=k==='mampara';
 const slide=shower||(k==='p'&&s<=3.38&&c!==3.5)||k==='c'||(k==='v'&&vidrio!=='op'&&w>=1.4&&s<2);
 const base=new THREE.Group();
 base.position.set(dir==='x'?a:c,s,dir==='x'?-c:-a);
 base.rotation.y=dir==='x'?0:Math.PI/2;
 doorRoot.add(base);
 function piece(parent,x,y,z,W,Y,Z,m){
  const o=new THREE.Mesh(new THREE.BoxGeometry(W,Y,Z),m);
  o.position.set(x,y,z);o.castShadow=m!==M.glass;o.receiveShadow=true;
  parent.add(o);return o;
 }
 const frame=(x,y,W,Y)=>piece(base,x,y,0,W,Y,hinge?t+.01:.086,M.aber);
 frame(.019,H/2,.038,H);frame(w-.019,H/2,.038,H);frame(w/2,H-.019,w,.038);
 if(!hinge&&!pocket)frame(w/2,.014,w,.028);
 const label=shower?(s<3?'Ducha suite':'Ducha PA'):hinge?(c===5.2?'Entrada':c===3.1?'Patio de servicio':c===11?'Pasillo privado':c===6.65?(a<5?'Dormitorio 2':'Dormitorio 3'):c===7.13?'Dormitorio 4':'Vestidor'):
 pocket?(c===9?'Despensa':c===7?'Baño PA':c===5.36?'Toilette':'Baño suite'):
 k==='v'?'Ventana · '+(s>3?'PA':'PB')+' '+(dir==='y'?'este':c<6?'sur':'norte'):
 c===7.6?'Cocina':dir==='y'?'Suite al jardín':s>3?'Terraza':a>9?'Comedor':'Living';
 const d={base,label,w,H,value:0,target:0,parts:[]};
 if(hinge||slide){doors.push(d);base.userData.door=d}
 const n=shower?4:hinge?1:slide?2:Math.ceil(w/1.3),width=(w-.07)/n;
 const side=shower||(s>3&&k==='p')||pocket&&dir==='y'?1:-1;
 for(let i=0;i<n;i++){
  const pivot=new THREE.Group();base.add(pivot);
  const glass=!hinge&&!pocket, depth=shower?.016:glass?.044:pocket?.026:.046;
  const mat=glass?(vidrio==='op'?M.opaco:M.glass):k==='D'?M.extDoor:M.door;
  piece(pivot,width/2,H/2,0,width,H-.062,glass?.012:depth,shower?M.rail:mat);
  if(glass&&!shower){
   for(const x of [.017,width-.017])piece(pivot,x,H/2,0,.034,H-.04,depth,M.aber);
   for(const y of [.044,H-.052])piece(pivot,width/2,y,0,width,.043,depth,M.aber);
  }
  if(hinge||pocket||slide&&i===(side<0?1:0)){
   for(const sign of [-1,1]){
    const x=c===13.9?.074:hinge||side<0?width-.074:.074,y=Math.min(1.02,H*.48);
    if(hinge)piece(pivot,x,y,sign*.04,.035,.035,.06,M.aber);
    piece(pivot,x-(k==='d'?(c===13.9?-.05:.05):0),y,sign*(hinge?.067:depth/2+.004),k==='d'?.145:.028,k==='D'?.88:k==='d'?.027:.2,.016,M.aber);
   }
  }
  const move=v=>{
   if(hinge&&c===13.9){
    pivot.position.x=w-.035;pivot.rotation.y=Math.PI-v*Math.PI/2;return;
   }
   pivot.position.set(.035+i*width+(shower?(n-1-i)*width:pocket?side*width*(side<0?i+1:2-i):slide&&i===(side<0?1:0)?side*width:0)*v,0,(i-(n-1)/2)*(depth+.005));
   if(hinge)pivot.rotation.y=(c===6.65||c===7.13?-1:1)*v*Math.PI/2;
  };
  move(0);d.parts.push({pivot,width,depth,move,inv:new THREE.Matrix4()});
 }
}
