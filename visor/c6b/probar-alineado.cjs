// Desde visor: python empaquetar.py --estudio && node c6b/probar-alineado.cjs
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'/usr/bin/chromium',args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']});
 try{
  const root=path.resolve(__dirname,'..');
  const p=await browser.newPage({viewport:{width:390,height:844}});
  const errors=[];
  p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
  p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,130))});
  await p.route('http://localhost/**',route=>{
   const url=new URL(route.request().url());
   if(url.pathname==='/offline.html')return route.fulfill({path:path.resolve(root,process.argv.includes('--antebano')?'../../P20-Antebano.html':process.argv.includes('--suite')?'../../P20-Suite.html':'../../P20-Estudio.html')});
   const f=path.resolve(root,'.'+url.pathname);
   if(!f.startsWith(root+path.sep)||!fs.existsSync(f))return route.abort();
   if(!f.endsWith('/escena.js'))return route.fulfill({path:f});
   return route.fulfill({contentType:'application/javascript',body:fs.readFileSync(f,'utf8').replace('let tour=null;', 'window.testPath={support,doors,arrange,tours};let tour=null;')});
  });
  for(const key of ['estudio','frente','offline']){
   await p.goto('http://localhost/'+(key==='offline'?'offline.html':'index.html?test='+key+'#casa='+key),{timeout:120000});
   await p.waitForFunction(()=>window.projectGeo&&!document.querySelector('#loading'),null,{timeout:100000});
   if(key==='offline'&&process.argv.includes('--suite'))assert.equal(await p.locator('#scene').inputValue(),'8');
   if(key==='offline'&&process.argv.includes('--antebano'))assert.equal(await p.locator('#scene').inputValue(),'33');
   const report=await p.evaluate(()=>{
    const {wall,box}=window.projectGeo;
    const hit=(dir,c,a,b)=>wall.some(w=>w.dir===dir&&w.c===c&&w.a===a&&w.b===b);
    const checks=[hit('y',9,3.62,11),hit('x',7.12,2.78,9),hit('y',6.13,8.18,11),
     hit('x',window.flushPlan?3.62:4,4.8,9),wall.some(w=>w.c===11&&w.ops.some(o=>o[0]===6.3&&o[1]===8.8)),
     box.some(([x,y,u,v,h])=>x===6.07&&y===8.3&&u===9&&v===11&&h===3.15),
     !box.some(([x,y,u,v,h])=>x===3.1&&y===11&&h===3.35)];
    const paths=[];
    if(window.testPath){
     const {doors,arrange,support}=window.testPath;
     const door=doors.find(d=>d.label==='Baño suite');
     const screen=doors.find(d=>d.label==='Ducha suite');
     checks.push(door.parts.length===1, Math.abs(door.parts[0].width-.75)<1e-6,
      support(2.44,-12.31,.15)===null,support(2.44,-13.87,.15)===null,
      wall.filter(w=>w.dir==='y'&&w.ops.some(o=>o[0]===11.59&&o[1]===11.99)).length===2);
     arrange(door,1);arrange(screen,1);
     for(let i=0;i<=100;i++){
      for(const [x,n] of [[4.08-i*.023,11.81],[2.44,11.81+i*.025]]){
       if(support(x,-n,.15)===null)throw Error('Bloqueo antebaño '+[x,n]);
      }
     }
     arrange(door,0);arrange(screen,0);
     const exit=doors.find(d=>d.label==='Suite al jardín');
     checks.push(Math.abs(exit.w-2.2)<.001,Math.abs(exit.H-2.4)<.001,
      support(5.26,-15.60,.15)===null,
      wall.some(w=>w.dir==='x'&&w.c===18.21&&!w.ops.length));
     arrange(exit,1);
     checks.push(support(5.26,-16.75,.15)===null);
     let floor=.15;
     for(let i=0;i<=200;i++){
      const x=4.09+Math.max(0,i-100)*.024, n=13.6+Math.min(i,100)*.02;
      floor=support(x,-n,floor);
      if(floor===null)throw Error('Paso al patio obstruido en '+[x,n]);
     }
     arrange(exit,0);
    }
    if(window.testPath){
     const {doors,arrange,support,tours}=window.testPath;
     for(const [name,...pts] of tours){
      doors.forEach(d=>arrange(d,['Entrada','Vestidor','Comedor','Estudio'].includes(d.label)?1:0));
      let y=0,blocked=null;
      for(let i=1;i<pts.length&&!blocked;i++){
       const [x,z]=pts[i-1],[u,v]=pts[i],steps=Math.ceil(Math.hypot(x-u,z-v)/.035);
       for(let n=1;n<=steps;n++){
        let a=x+(u-x)*n/steps,b=z+(v-z)*n/steps;
        const next=support(a,-b,y);
        if(next===null){blocked=[a,b,y];break}
        y=next;
       }
      }
      paths.push({name,blocked,y});
     }
    }
    document.querySelector('#review').click();
    return {checks,paths,plan:document.querySelector('#houseChoice').value};
   });
   console.log(key,JSON.stringify(report));
   assert(report.checks.every(Boolean));
   for(const path of report.paths){
    assert.equal(path.blocked,null,path.name);
    if(path.name==='Planta alta')assert(Math.abs(path.y-3.35)<.01);
   }
   assert.equal(report.plan,key==='frente'?key:'estudio');
   await p.waitForFunction(()=>[...document.querySelectorAll('#details img,#views img')].every(i=>i.naturalWidth>0));
   assert.deepEqual(errors,[]);
  }
 } finally {await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
