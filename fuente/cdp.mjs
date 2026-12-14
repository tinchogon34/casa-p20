// Driver mínimo de Chrome headless por DevTools Protocol (sin dependencias: Node 24 trae fetch y WebSocket).
// Lee por stdin una lista JSON de trabajos [{url, wait, expr}] y escribe una línea JSON por resultado.
//   wait: expresión JS que tiene que dar true antes de evaluar expr (p. ej. "!!window.__GEO")
//   expr: expresión JS (puede devolver una promesa); el resultado viaja por valor
// Un solo Chrome para todos los trabajos: una página por trabajo, en serie (la RAM es justa).
import { spawn } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const jobs = JSON.parse(await new Promise(r => { let s = ''; process.stdin.on('data', d => s += d); process.stdin.on('end', () => r(s)); }));
const port = 9400 + (process.pid % 400), dir = mkdtempSync(join(process.env.TMPDIR || tmpdir(), 'cdp-'));
const chrome = spawn('google-chrome', ['--headless=new', `--remote-debugging-port=${port}`, '--use-angle=swiftshader', '--enable-unsafe-swiftshader',
  '--no-first-run', '--no-default-browser-check', '--disable-extensions', `--user-data-dir=${dir}`, '--window-size=900,700', 'about:blank'], { stdio: 'ignore' });
const sleep = ms => new Promise(r => setTimeout(r, ms));
let wsUrl;
for (let i = 0; i < 100 && !wsUrl; i++) {
  try { const l = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json(); wsUrl = l.find(t => t.type === 'page')?.webSocketDebuggerUrl; } catch (e) { }
  if (!wsUrl) await sleep(150);
}
if (!wsUrl) { console.error('no arrancó Chrome'); chrome.kill(); process.exit(1); }
const ws = new WebSocket(wsUrl); await new Promise(r => ws.onopen = r);
let id = 0; const pend = new Map();
ws.onmessage = m => { const d = JSON.parse(m.data); if (d.id && pend.has(d.id)) { pend.get(d.id)(d); pend.delete(d.id); } };
const send = (method, params = {}) => new Promise(r => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
const ev = async (expression, awaitPromise = false) => {
  const r = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise });
  if (r.result?.exceptionDetails) throw new Error(r.result.exceptionDetails.exception?.description || r.result.exceptionDetails.text);
  return r.result?.result?.value;
};
await send('Page.enable'); await send('Runtime.enable');
for (const [i, j] of jobs.entries()) {
  const t0 = Date.now(); let out;
  try {
    await send('Page.navigate', { url: j.url });
    let ok = false;
    for (let k = 0; k < 600 && !ok; k++) { await sleep(100); try { ok = await ev(j.wait || 'document.readyState==="complete"'); } catch (e) { } }
    if (!ok) throw new Error('timeout esperando: ' + j.wait);
    out = { i, ok: true, value: await ev(j.expr, true), ms: Date.now() - t0 };
  } catch (e) { out = { i, ok: false, error: String(e.message || e), ms: Date.now() - t0 }; }
  process.stdout.write(JSON.stringify(out) + '\n');
}
ws.close(); chrome.kill(); await sleep(300); try { rmSync(dir, { recursive: true, force: true }); } catch (e) { }
