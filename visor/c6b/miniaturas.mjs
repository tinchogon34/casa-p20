// Capturas de las vistas con Chrome headless. Desde visor, con 'python -m http.server 8941' corriendo:
//   node c6b/miniaturas.mjs http://127.0.0.1:8941/index.html /tmp/vistas c6b,c6b-libre,living,estudio,frente,arco,acceso,altura,nivel all 440 350
// Después convertir cada PNG a WebP en la carpeta que indica `thumbs` en escena.js.
import {spawn} from 'node:child_process';import {mkdtempSync,rmSync,writeFileSync,mkdirSync} from 'node:fs';import {join} from 'node:path';
const [base,out,vars,vs='all',W='880',H='700',clean='1']=process.argv.slice(2);
const dir=mkdtempSync('/tmp/cdp-');const port=9400+process.pid%500;
const ch=spawn('google-chrome',['--headless=new',`--remote-debugging-port=${port}`,'--use-angle=gl-egl','--ignore-gpu-blocklist','--enable-unsafe-swiftshader','--no-first-run','--disable-extensions',`--user-data-dir=${dir}`,`--window-size=${W},${H}`,'about:blank'],{stdio:'ignore'});
const sl=ms=>new Promise(r=>setTimeout(r,ms));let u;
for(let i=0;i<100&&!u;i++){try{u=(await(await fetch(`http://127.0.0.1:${port}/json/list`)).json()).find(t=>t.type==='page')?.webSocketDebuggerUrl}catch{}if(!u)await sl(150)}
const ws=new WebSocket(u);await new Promise(r=>ws.onopen=r);let id=0;const p=new Map(),errs=[];
ws.onmessage=m=>{const d=JSON.parse(m.data);if(p.has(d.id)){p.get(d.id)(d);p.delete(d.id)}
 if(d.method==='Runtime.exceptionThrown')errs.push(d.params.exceptionDetails.exception?.description?.slice(0,300));
 if(d.method==='Log.entryAdded'&&d.params.entry.level==='error')errs.push(d.params.entry.text+' '+(d.params.entry.url||''));
 if(d.method==='Runtime.consoleAPICalled'&&d.params.type==='error')errs.push(JSON.stringify(d.params.args.map(a=>a.value)).slice(0,300))};
const send=(method,params={})=>new Promise(r=>{p.set(++id,r);ws.send(JSON.stringify({id,method,params}))});
const ev=async e=>(await send('Runtime.evaluate',{expression:e,returnByValue:true,awaitPromise:true})).result?.result?.value;
await send('Page.enable');await send('Runtime.enable');await send('Log.enable');
await send('Emulation.setDeviceMetricsOverride',{width:+W,height:+H,deviceScaleFactor:1,mobile:false});
for(const v of vars.split(',')){
 const t=Date.now();errs.length=0;mkdirSync(join(out,v),{recursive:true});
 await send('Page.navigate',{url:'about:blank'});
 await send('Page.navigate',{url:base+'#casa='+v.replace('-libre','&hall=libre')});
 for(let k=0;k<600;k++){await sl(100);if(await ev('!!window.projectGeo&&!document.querySelector("#loading")&&location.href!=="about:blank"'))break}
 if(clean==='1')await ev(`{const s=document.createElement('style');s.textContent='#modes,header,main,#hud{visibility:hidden!important}';document.head.append(s)}`);
 await sl(1200);
 const n=await ev('document.querySelectorAll("#views button").length');
 const list=vs==='all'?[...Array(n).keys()]:vs.split(',').map(Number);
 for(const i of list){
  await ev(`document.querySelectorAll('#views button')[${i}].click()`);
  await ev('new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>requestAnimationFrame(r))))');for(let q=0;q<100&&!(await ev('!window.p20Refine||(p20Refine.n>='+(process.env.N||40)+')'));q++)await sl(60);
  const s=await send('Page.captureScreenshot',{format:'png'});writeFileSync(join(out,v,i+'.png'),Buffer.from(s.result.data,'base64'));
 }
 const broken=await ev('[...document.images].filter(i=>i.getAttribute("src")&&i.complete&&!i.naturalWidth).length');
 const gpu=await ev(`(()=>{const g=document.createElement('canvas').getContext('webgl');const e=g.getExtension('WEBGL_debug_renderer_info');return g.getParameter(e.UNMASKED_RENDERER_WEBGL)})()`);
 console.log(v,n,'vistas',Date.now()-t,'ms; rotas',broken,'errores',JSON.stringify(errs),gpu);
}
ws.close();ch.kill();await sl(400);rmSync(dir,{recursive:true,force:true});
