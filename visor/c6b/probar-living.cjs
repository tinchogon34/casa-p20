// Ejecutar después de python empaquetar.py --living. No requiere servidor.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const path=require('node:path');
const fs=require('node:fs');
(async()=>{
 const browser=await chromium.launch({
  executablePath:process.env.CHROME_PATH||'/usr/bin/chromium',
  args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']
 });
 try{
  const page=await browser.newPage({viewport:{width:390,height:844}});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,300))});
  const root=path.resolve(__dirname,'..');
  await page.route('http://localhost/**',route=>{
   const url=new URL(route.request().url());
   const file=path.resolve(root,'.'+url.pathname);
   if(url.pathname==='/offline.html')return route.fulfill({path:path.resolve(root,'../../P20-Living.html')});
   if(!file.startsWith(root+path.sep)||!fs.existsSync(file))return route.abort();
   return route.fulfill({path:file});
  });
  async function check(living){
   await page.waitForFunction(flag=>window.livingPlan===flag&&window.projectGeo&&!document.querySelector('#loading'),living,{timeout:90000});
   assert.equal(await page.inputValue('#houseChoice'),living?'living':'c6b');
   assert.equal(await page.inputValue('#depth'),living?'3':'3.45');
   const result=await page.evaluate(()=>{
    const {box,wall}=window.projectGeo;
    return {
     opening:wall.some(w=>w.c===11&&w.ops.some(o=>o[0]===7.95&&o[1]===9.15)),
     bridge:box.some(([x,y,u,v,h])=>x===3.41&&u===7.55&&y===8.3&&v===11&&h===3.15),
     broken:[...document.querySelectorAll('#views img')].filter(i=>i.complete&&!i.naturalWidth).length
    };
   });
   assert.deepEqual(result,{opening:living,bridge:living,broken:0});
   console.log(page.url(),result);
  }
  await page.goto('http://localhost/index.html#casa=c6b',{timeout:90000});
  await check(false);
  await page.selectOption('#houseChoice','living');
  await check(true);
  await page.evaluate(()=>document.querySelector('#review').click());
  await page.fill('[name=base]','100000');
  await page.fill('[name=extras]','3000');
  await page.fill('[name=saving]','2000');
  assert.match(await page.textContent('#estimate output'),/Aumento .*1 %/);
  await page.evaluate(()=>{document.querySelector('#doc').close();document.querySelector('#solar').click()});
  assert.match(await page.textContent('#probes'),/ventana alta/);
  await page.evaluate(()=>document.querySelector('#model').click());
  await page.selectOption('#houseChoice','c6b');
  await check(false);
  await page.goto('http://localhost/offline.html',{timeout:90000});
  await check(true);
  assert.deepEqual(errors,[]);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
