// Navegador compartido por las pruebas de pantalla: sirve el juego, siembra partidas y abre páginas.
//      FOSSILIS_URL=http://… prueba otra copia     CAPTURAS=carpeta   CHROMIUM=/ruta   CON3D=1 deja cargar el yacimiento 3D
import { nucleo } from './nucleo.mjs';
import { createServer } from 'node:http';
import { readFile, mkdir } from 'node:fs/promises';
import { extname } from 'node:path';
import { chromium } from 'playwright';

const RAIZ = new URL('..', import.meta.url), TIPOS = {'.html':'text/html','.js':'text/javascript','.css':'text/css','.png':'image/png','.woff2':'font/woff2'};
export let url = process.env.FOSSILIS_URL, srv;
if(!url){
  srv = createServer(async (q,r)=>{ const p = q.url.split('?')[0];
    try { r.setHeader('content-type', TIPOS[extname(p)] || 'text/html'); r.end(await readFile(new URL('.'+(p==='/'?'/index.html':p), RAIZ))); }
    catch(e){ r.statusCode = 404; r.end(); } }).listen(0);
  url = 'http://localhost:'+srv.address().port+'/';
}
export const FG = nucleo(), {setupGame, act, aiStep} = FG.core, D = FG.data;
export const H = n => ({name:n, isAI:false}), B = n => ({name:n, isAI:true});
export const opts = {agresivas:true, lotes:true, mayorias:true};
export const nueva = (players, seed=7) => setupGame({seed, opts, players});
export const hasta = (g, ok) => { let n = 0; while(!ok(g) && n++<5000){ const s = aiStep(g); g = act(g, s.t, s); } return g; };
export const media = () => hasta(nueva([H('Ana'),B('Cope')]), g=>g.log.length>90 && g.turn===0 && g.phase==='actions' && g.energy===4 && g.players[0].pos!==null);
export const herramienta = k => ({card:{...D.TOOL_DESIGNS.find(t=>t.k===k), kind:'tool'}, used:false});

export const TAM = {celular:{width:390,height:844}, chico:{width:360,height:640}, guia:{width:500,height:900}, tableta:{width:768,height:1024}, apaisado:{width:844,height:390}, pc:{width:1440,height:900}};
const base = {animacion:false, cinematicas:false, sonido:false, ambiente:false, ritmo:'rapido', pistas:false};
const nav = await chromium.launch({executablePath:process.env.CHROMIUM || undefined, args:(process.env.CHROMIUM_ARGS||'').split(' ').filter(Boolean)});
export const CAP = process.env.CAPTURAS; if(CAP) await mkdir(CAP, {recursive:true});

export async function abrir(tam, {g, ajustes, media:m}={}){
  const t = TAM[tam], tactil = t.width<1000;
  const c = await nav.newContext({viewport:t, hasTouch:tactil, isMobile:tactil, reducedMotion:m||'no-preference'});
  await c.route(/polyfork\.dev|wikipedia\.org/, r=>r.abort());
  if(!process.env.CON3D) await c.route(/vendor\/three\//, r=>r.abort());   // sin tarjeta gráfica el 3D ahoga la prueba; el juego tiene respaldo
  await c.addInitScript(([g,a])=>{ if(location.protocol==='about:' || sessionStorage.sembrado) return; sessionStorage.sembrado = 1;
    localStorage.setItem('fossilis.ajustes.v1', JSON.stringify(a)); if(g) localStorage.setItem('fossilis.partida.v1', JSON.stringify(g));
    Element.prototype.requestFullscreen = undefined; }, [g, {...base, ...ajustes}]);
  const p = await c.newPage(); p.setDefaultTimeout(4000); p.fallos = [];
  p.on('pageerror', e=>p.fallos.push(e.message));
  await p.goto('about:blank'); await p.goto(url);
  if(g) await p.getByText('Continuar la excavación').click();
  p.estado = () => p.evaluate(()=>JSON.parse(localStorage.getItem('fossilis.partida.v1')));
  p.celda = i => p.locator('[data-cell="'+i+'"] [role=button], [data-cell="'+i+'"] .tile, [data-cell="'+i+'"] .pit').first();
  p.pestana = n => p.locator('button[aria-label^="'+n+'"]:visible').click();
  p.cta = r => p.locator('aside').getByRole('button', {name:r});
  p.foto = async n => { if(CAP){ await p.waitForTimeout(450); await p.screenshot({path:CAP+'/'+n+'-'+tam+'.png'}); } };
  await p.waitForTimeout(300);
  return p;
}
export const cerrar = async mal => { await nav.close(); if(srv) srv.close(); process.exit(mal ? 1 : 0); };
