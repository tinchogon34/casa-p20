// Calcula la luz del modo Realista y la guarda en c6b/luz/. Desde visor, con un servidor local:
//   python3 -m http.server 8123 &
//   node c6b/hornear.mjs http://127.0.0.1:8123/ [diseño ...]     (sin diseños: todos)
// Hay que repetirlo si cambian muros, muebles, colores o lámparas. Usa la GPU con pausas, de a un diseño.
import {spawn} from 'node:child_process';import {mkdtempSync,rmSync,writeFileSync,mkdirSync} from 'node:fs';
import {join} from 'node:path';import {tmpdir} from 'node:os';import {gzipSync} from 'node:zlib';
const all=['c6b','c6b-libre','living','living-libre','estudio','estudio-libre','frente','frente-libre','arco','acceso','altura','nivel','descanso','descanso-libre','acceso-cochera','altura-cochera','nivel-cochera','altura4','altura4-cochera','altura3','nivel3','altura3-cochera','nivel3-cochera',...['altura3','nivel3'].flatMap(q=>[q+'-abierto',q+'-base',q+'-base-cochera'])];
const [base,...names]=process.argv.slice(2),out=new URL('./luz/',import.meta.url).pathname;mkdirSync(out,{recursive:true});
const dir=mkdtempSync(join(tmpdir(),'hornear-')),port=9400+process.pid%500,wait=ms=>new Promise(r=>setTimeout(r,ms));
const chrome=spawn('google-chrome',['--headless=new',`--remote-debugging-port=${port}`,'--use-angle=gl-egl','--ignore-gpu-blocklist','--no-first-run',`--user-data-dir=${dir}`,'--window-size=1100,700','about:blank'],{stdio:'ignore'});
try{
 let url;for(let i=0;i<100&&!url;i++){try{url=(await(await fetch(`http://127.0.0.1:${port}/json/list`)).json()).find(t=>t.type==='page')?.webSocketDebuggerUrl}catch{}if(!url)await wait(150)}
 const ws=new WebSocket(url),pending=new Map();let id=0;await new Promise(r=>ws.onopen=r);
 ws.onmessage=m=>{const d=JSON.parse(m.data);pending.get(d.id)?.(d);pending.delete(d.id)};
 const send=(method,params={})=>new Promise(r=>{pending.set(++id,r);ws.send(JSON.stringify({id,method,params}))});
 const run=async e=>{const r=(await send('Runtime.evaluate',{expression:e,returnByValue:true,awaitPromise:true})).result;if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description);return r.result.value};
 const until=async(e,s)=>{for(let i=0;i<s*5;i++){if(await run(e))return;await wait(200)}throw Error('Sin respuesta: '+e)};
 for(const name of names.length?names:all){
  const [casa,...rest]=name.split('-'),fr=rest.find(q=>/abierto|base/.test(q)),libre=rest.find(q=>q!==fr);
  await send('Page.navigate',{url:'about:blank'});await wait(300);
  await send('Page.navigate',{url:base+'#casa='+casa+(fr?'&fr='+fr:'')+(libre==='cochera'?'&op=cochera':'&hall='+(libre||'l'))});
  await until('!!window.p20Refine&&!document.querySelector("#loading")',60);
  await run(`new Promise((ok,no)=>{const s=document.createElement('script');s.src='c6b/hornear.js';s.onload=()=>{window.p20Realista=window.p20Hornear;ok()};s.onerror=no;document.head.append(s)})`);
  await run('document.querySelector(".real").click()');
  for(const time of ['dia','noche']){
   const start=Date.now();
   if(time==='noche'){await run('window.__t=p20Refine.real.total;document.getElementById("midnight").click()');await until('p20Refine.real.total!==window.__t',240)}
   else await until('!!p20Refine.real?.ready',240);
   // Empaquetado: estado, luz media logarítmica de 16 bits y direcciones de 8 bits, por planos y con diferencias.
   const [head,data]=await run(`(async()=>{
    const {nx,ny,nz,cols,W,cell,low,data,sky}=p20Refine.real.dump(),n=nx*ny*nz,b=new Uint8Array(n*16),put=(k,i,v)=>{b[k*n+i]=v};
    let bad=0;
    for(let z=0,i=0;z<nz;z++)for(let y=0;y<ny;y++)for(let x=0;x<nx;x++,i++){
     const q=((z+Math.floor(y/cols)*nz)*W+x+(y%cols)*nx)*4,a=data[0][q+3];
     for(let k=0;k<9;k++)put(7+k,i,128);
     if(!(a>0))continue;put(0,i,a>.5?1:2);
     for(let k=0;k<3;k++){
      const l=Math.max(0,data[0][q+k]/a);if(!isFinite(l))bad++;
      const e=Math.min(65535,Math.round(Math.log2(1+l*256)/13*65535));put(1+k,i,e>>8);put(4+k,i,e&240);
      for(let d=0;d<3;d++)put(7+d*3+k,i,128+Math.round(127*Math.max(-1,Math.min(1,data[d+1][q+k]/a/Math.max(l,1e-6)))));
     }
    }
    if(bad)throw Error('Valores inválidos: '+bad);
    for(let k=0;k<16;k++)for(let i=n-1;i>0;i--)b[k*n+i]-=b[k*n+i-1];
    let s='';for(let i=0;i<b.length;i+=32768)s+=String.fromCharCode(...b.subarray(i,i+32768));
    return [JSON.stringify({nx,ny,nz,cell,low,sky}),btoa(s)];
   })()`);
   const h=Buffer.from(head),size=Buffer.alloc(4);size.writeUInt32LE(h.length);
   const file=gzipSync(Buffer.concat([size,h,Buffer.from(data,'base64')]),{level:9});
   writeFileSync(join(out,name+'-'+time+'.bin'),file);
   console.log(name,time,(file.length/1e6).toFixed(2)+' MB',((Date.now()-start)/1000).toFixed(0)+' s',await run('JSON.stringify(p20Refine.real.control)'));
  }
 }
 ws.close();
}finally{chrome.kill();await wait(500);rmSync(dir,{recursive:true,force:true})}
