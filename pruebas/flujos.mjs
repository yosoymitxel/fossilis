// Recorre los flujos en un navegador real, a tamaño de celular y de PC.
// Uso: npm run prueba:flujos            (sirve esta carpeta)
//      CON3D=1 deja cargar el yacimiento 3D
//      FOSSILIS_URL=http://… node pruebas/flujos.mjs     CAPTURAS=carpeta   SOLO=F4,F7   CHROMIUM=/ruta
import { nucleo } from './nucleo.mjs';
import { createServer } from 'node:http';
import { readFile, mkdir } from 'node:fs/promises';
import { extname } from 'node:path';
import { chromium } from 'playwright';

const RAIZ = new URL('..', import.meta.url), TIPOS = {'.html':'text/html','.js':'text/javascript','.css':'text/css','.png':'image/png','.woff2':'font/woff2'};
let url = process.env.FOSSILIS_URL, srv;
if(!url){
  srv = createServer(async (q,r)=>{ const p = q.url.split('?')[0];
    try { r.setHeader('content-type', TIPOS[extname(p)] || 'text/html'); r.end(await readFile(new URL('.'+(p==='/'?'/index.html':p), RAIZ))); }
    catch(e){ r.statusCode = 404; r.end(); } }).listen(0);
  url = 'http://localhost:'+srv.address().port+'/';
}
const FG = nucleo(), {setupGame, act, aiStep} = FG.core, D = FG.data;
const H = n => ({name:n, isAI:false}), B = n => ({name:n, isAI:true});
const opts = {agresivas:true, lotes:true, mayorias:true};
const nueva = (players, seed=7) => setupGame({seed, opts, players});
const hasta = (g, ok) => { let n = 0; while(!ok(g) && n++<5000){ const s = aiStep(g); g = act(g, s.t, s); } return g; };
const media = () => hasta(nueva([H('Ana'),B('Cope')]), g=>g.log.length>90 && g.turn===0 && g.phase==='actions' && g.energy===4 && g.players[0].pos!==null);
const herramienta = k => ({card:{...D.TOOL_DESIGNS.find(t=>t.k===k), kind:'tool'}, used:false});

const TAM = {celular:{width:390,height:844}, chico:{width:360,height:640}, guia:{width:500,height:900}, tableta:{width:768,height:1024}, apaisado:{width:844,height:390}, pc:{width:1440,height:900}};
const base = {animacion:false, cinematicas:false, sonido:false, ambiente:false, ritmo:'rapido', pistas:false};
const nav = await chromium.launch({executablePath:process.env.CHROMIUM || undefined, args:(process.env.CHROMIUM_ARGS||'').split(' ').filter(Boolean)});
const CAP = process.env.CAPTURAS; if(CAP) await mkdir(CAP, {recursive:true});

async function abrir(tam, {g, ajustes, media:m}={}){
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
  p.pestana = n => p.locator('button[aria-label="'+n+'"]:visible').click();
  p.cta = r => p.locator('aside').getByRole('button', {name:r});
  p.foto = async n => { if(CAP){ await p.waitForTimeout(450); await p.screenshot({path:CAP+'/'+n+'-'+tam+'.png'}); } };
  await p.waitForTimeout(300);
  return p;
}
const si = (v,m) => { if(!v) throw new Error(m); };
const vecinas = i => { const r=Math.floor(i/5), c=i%5; return [r&&i-5, r<4&&i+5, c&&i-1, c<4&&i+1].filter(x=>x!==false && x!==0 || (x===0 && (i===1||i===5))); };
/* ¿Se ve algo del color del peón en su casilla? Se mira la imagen, no el DOM: el 3D puede taparlo. */
const pixeles = async (p, i, hex) => { const b = await p.locator('[data-cell="'+i+'"]').boundingBox(), foto = (await p.screenshot({clip:b})).toString('base64');
  return p.evaluate(async ([f,hex])=>{ const im = new Image(); im.src = 'data:image/png;base64,'+f; await im.decode(); const c = document.createElement('canvas'); c.width=im.width; c.height=im.height;
    const x = c.getContext('2d'); x.drawImage(im,0,0); const d = x.getImageData(0,0,c.width,c.height).data, o = [1,3,5].map(k=>parseInt(hex.slice(k,k+2),16)); let n=0;
    for(let k=0;k<d.length;k+=4) if(Math.abs(d[k]-o[0])+Math.abs(d[k+1]-o[1])+Math.abs(d[k+2]-o[2])<40) n++; return n; }, [foto,hex]); };

const F = [];
const flujo = (id, que, tams, f) => tams.forEach(t=>F.push({id, que, t, f}));

flujo('F1','Empezar una partida desde cero',['guia','pc'], async t=>{ const p = await abrir(t);
  await p.getByText('Nueva expedición').click(); await p.getByText('Abrir el yacimiento').click();
  await p.locator('[data-cell="24"]').waitFor(); si(await p.locator('[data-cell]').count()===25,'faltan casillas'); await p.foto('F1'); return p; });
flujo('F2','Avisa antes de reemplazar la partida guardada',['guia','pc'], async t=>{ const p = await abrir(t,{g:media()});
  await p.pestana('Pausa'); await p.getByText('Salir a la portada').click(); await p.getByText('Nueva expedición').click();
  si(await p.getByText(/Reemplaza la excavación/).isVisible(),'no avisa'); await p.foto('F2'); return p; });
for(const [n,m,a] of [['F3a','no-preference',{animacion:false}],['F3b','reduce',{animacion:false}],['F3c','no-preference',{animacion:true}]])
  flujo(n,'Los peones se ven ('+(m==='reduce'?'movimiento reducido':a.animacion?'con animaciones':'animaciones apagadas')+')',['celular','pc'], async t=>{ const p = await abrir(t,{g:nueva([H('Ana'),B('Cope')]), media:m, ajustes:a});
    await p.waitForTimeout(700); const q = (await p.estado()).players[0]; const px = await pixeles(p, q.pos, q.color); await p.foto(n); si(px>40,'el peón propio no se ve ('+px+' px)'); return p; });
flujo('F4','Mirar una fosa tocándola',['guia','pc'], async t=>{ const g = media(), i = [...Array(25).keys()].filter(i=>!g.cells[i].length).sort((a,b)=>g.pits[b].length-g.pits[a].length)[0];
  const p = await abrir(t,{g}); await p.celda(i).click(); si(await p.getByRole('dialog').getByText('Fosa abierta').isVisible(),'no abre'); await p.foto('F4');
  si(await p.getByRole('dialog').locator('button.rounded-xl').count()===new Set(g.pits[i]).size,'no lista todo'); return p; });
flujo('F5','Cavar tocando la loseta vecina, con el coste a la vista',['guia','pc'], async t=>{ const g = nueva([H('Ana'),B('Cope')]), i = vecinas(g.players[0].pos).find(j=>g.cells[j].length===1 && FG.core.planDig(g,j,'N').ok || FG.core.planDig(g,j,'S').ok);
  const p = await abrir(t,{g}); await p.celda(i).click(); await p.locator('.flecha:not([disabled])').first().waitFor();
  si(await p.getByText(/cuesta \d de energía/).isVisible(),'no dice el coste'); await p.foto('F5');
  await p.locator('.flecha:not([disabled])').first().click(); si((await p.estado()).energy<4,'no cavó'); return p; });
flujo('F6','Salir de una selección con un botón',['guia','pc'], async t=>{ const g = media(); g.players[0].tools=[herramienta('gato')]; const p = await abrir(t,{g});
  await p.pestana('Equipo'); await p.getByRole('dialog').getByRole('button',{name:'Usar'}).click(); await p.waitForTimeout(200); await p.foto('F6');
  await p.getByRole('button',{name:'Cancelar'}).click(); si(!(await p.estado()).players[0].tools[0].used,'gastó la herramienta'); return p; });
flujo('F7','Linterna: tres losetas seguidas',['guia','pc'], async t=>{ const g = media(); g.players[0].tools=[herramienta('linterna')]; const n0 = g.cells.flat().length; const p = await abrir(t,{g});
  await p.pestana('Equipo'); await p.getByRole('dialog').getByRole('button',{name:'Usar'}).click();
  for(let k=0;k<3;k++){ await p.getByRole('dialog',{name:'Linterna'}).locator('button.tile').first().click(); if(k===1) await p.foto('F7'); await p.waitForTimeout(150);
    const e = await p.estado(); await p.celda([...Array(25).keys()].find(i=>!e.cells[i].length)).click(); await p.waitForTimeout(150); }
  const e = await p.estado(); si(e.cells.flat().length===n0+3 && e.players[0].tools[0].used,'no puso 3'); return p; });
flujo('F8','La pausa detiene a los bots',['guia','pc'], async t=>{ const p = await abrir(t,{g:hasta(nueva([H('Ana'),B('Cope'),B('Marsh'),B('Owen')]), g=>g.turn===1), ajustes:{ritmo:'lento'}});
  await p.pestana('Pausa'); await p.waitForTimeout(100); const a = JSON.stringify(await p.estado()); await p.waitForTimeout(2200); si(a===JSON.stringify(await p.estado()),'siguieron jugando'); return p; });
flujo('F9','El botón atrás cierra lo de arriba y no se sale',['guia','pc'], async t=>{ const p = await abrir(t,{g:media()});
  await p.pestana('Dinos'); await p.getByRole('dialog').waitFor(); await p.goBack(); await p.waitForTimeout(250);
  si(p.url()===url && await p.getByRole('dialog').count()===0 && await p.locator('[data-cell]').count()===25,'atrás salió del juego');
  await p.pestana('Mercado'); await p.getByLabel('Cerrar').click(); await p.waitForTimeout(250); await p.goBack(); await p.waitForTimeout(250);
  si(await p.getByText('Continuar la excavación').isVisible(),'no volvió a la portada');
  await p.getByText('Nueva expedición').click(); await p.waitForTimeout(100); await p.goBack(); await p.waitForTimeout(250); si(await p.getByText('Continuar la excavación').isVisible(),'la preparación no vuelve'); return p; });
flujo('F10','Leer las reglas en plena partida',['guia','pc'], async t=>{ const p = await abrir(t,{g:media()}); await p.pestana('Pausa'); await p.getByRole('dialog').getByText('Cómo se juega').click();
  si(await p.getByText('Laboratorio').last().isVisible(),'sin reglas'); await p.foto('F10'); await p.getByLabel('Cerrar').click(); si(await p.getByText('Partida en pausa').isVisible(),'no vuelve a la pausa'); return p; });
const conLosetas = () => { const g = media(); g.players[0].tiles = g.discard.splice(0,4).concat(FG.core.makeTile('stone'),FG.core.makeTile('stone')).map((t,k)=>({...t,id:'x'+k})); return g; };
flujo('F11','Volver a las acciones si se pasó al mercado sin querer',['guia','pc'], async t=>{ const p = await abrir(t,{g:conLosetas()}); await p.cta(/Pasar al mercado/).click(); await p.foto('F11');
  await p.cta(/Volver a las acciones/).click(); const e = await p.estado(); si(e.phase==='actions' && e.energy===4,'no volvió'); return p; });
flujo('F12','Sin nada que comprar, el turno se termina directo',['guia','pc'], async t=>{ const g = media(); Object.assign(g.players[0],{tiles:[],lab:[],storage:{diente:0,femur:0,costilla:0,cadera:0,craneo:0}});
  const p = await abrir(t,{g}); await p.cta(/Terminar turno/).click(); si((await p.estado()).turn===0,'terminó con energía sin preguntar'); await p.foto('F12'); await p.cta(/toca otra vez/).click(); await p.waitForTimeout(80); si((await p.estado()).turn===1,'no terminó'); return p; });
flujo('F13','Todo lo del turno cabe sin desplazar',['celular','chico','guia','tableta','apaisado','pc'], async t=>{ const p = await abrir(t,{g:media()}); await p.foto('F13');
  const mal = await p.evaluate(()=>{ const v = [...document.querySelectorAll('aside .btn-fisico'), document.querySelector('.estado'), document.querySelector('[data-cell="0"]'), document.querySelector('[data-cell="24"]')].filter(e=>e.offsetParent);
    const tapa = e => { const r = e.getBoundingClientRect(), x = r.x+r.width/2; return r.bottom>innerHeight || [r.y+4, r.bottom-4].some(y=>{ const q = document.elementFromPoint(x,y); return !q || !(e.contains(q)||q.contains(e)); }); };
    return v.filter(tapa).map(e=>e.textContent.slice(0,20)||e.dataset.cell); });
  si(!mal.length,'tapado o fuera: '+mal); si(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'desborda a lo ancho'); return p; });
flujo('F14','Final: desglose, empate y repetir la mesa',['guia','pc'], async t=>{ const g = nueva([H('Ana'),H('Beto')]); g.remaining = 1; g.endTrigger = true; g.players.forEach(q=>q.vp=30);
  const p = await abrir(t); await p.getByText('Nueva expedición').click(); await p.getByLabel('Nombre del asiento 1').fill('Ana'); await p.getByText('Abrir el yacimiento').click(); await p.waitForTimeout(200);
  await p.evaluate(g=>localStorage.setItem('fossilis.partida.v1',JSON.stringify(g)), g); await p.reload(); await p.getByText('Continuar la excavación').click();
  for(let k=0;k<6 && !await p.getByText('Otra excavación').isVisible();k++){ await p.cta(/Pasar al mercado|No comprar|Terminar turno|toca otra vez/).click(); await p.waitForTimeout(150); }
  si(await p.getByText('Empate: Ana y Beto').isVisible(),'el empate da un ganador'); si(await p.locator('details').count()===0,'acordeón nativo');
  await p.getByText(/Ver de dónde/).click(); await p.waitForTimeout(350); si(await p.getByText('Mayorías').isVisible(),'sin desglose'); await p.foto('F14');
  await p.getByText('Otra excavación').click(); si(await p.getByLabel('Nombre del asiento 1').inputValue()==='Ana','perdió los nombres'); return p; });
flujo('F15','Con las tres habilidades, el martillo lo explica',['guia','pc'], async t=>{ const g = media(), P = g.players[0]; P.skills = D.SKILLS.slice(6,9); const v = vecinas(P.pos)[0]; g.cells[v] = []; g.pits[v] = ['martillo','diente'];
  const p = await abrir(t,{g}); await p.cta(/Extraer/).click(); await p.celda(v).click(); await p.foto('F15'); const m = p.getByRole('dialog').getByRole('button',{name:/Martillo/});
  si(await m.isDisabled() && /ranuras/.test(await m.textContent()),'deja coger un cuarto martillo'); return p; });
for(const tema of ['modular','libreta','seccion']) flujo('F18','Se lee en el tema claro '+tema,['guia','pc'], async t=>{ const p = await abrir(t,{g:media(), ajustes:{tema}});
  const b = await p.locator('.estado').boundingBox(), foto = (await p.screenshot({clip:b})).toString('base64'); await p.foto('F18'+tema);
  const claro = await p.evaluate(async f=>{ const im = new Image(); im.src = 'data:image/png;base64,'+f; await im.decode(); const c = document.createElement('canvas'); c.width=im.width; c.height=im.height; const x = c.getContext('2d'); x.drawImage(im,0,0);
    const d = x.getImageData(0,0,c.width,c.height).data; let n=0; for(let k=0;k<d.length;k+=4) if(d[k]>180) n++; return n/(d.length/4); }, foto);
  si(claro>.6,'texto oscuro sobre fondo oscuro'); return p; });
flujo('F17','Extraer del modo de siempre: botón y fosa, en cualquier fila',['guia','pc'], async t=>{
  for(const fosa of [1,7,13,17,23]){ const g = media(), P = g.players[0]; g.players[1].pos = null; g.players[1].fell = 'N'; P.pos = fosa-1; P.plaster = 9; g.cells[fosa] = []; g.pits[fosa] = ['costilla']; if(!g.cells[P.pos].length) g.cells[P.pos] = [FG.core.makeTile('sand')];
    const p = await abrir(t,{g}); await p.cta(/^Extraer/).click(); await p.locator('[data-cell="'+fosa+'"]').click({timeout:1500, force:true}); await p.waitForTimeout(120);
    si(await p.getByRole('dialog').count()===1,'la fosa '+fosa+' no responde al '+(t==='pc'?'ratón':'dedo')); await p.context().close(); }
  return abrir(t); });
flujo('F16','Partida completa jugada tocando la pantalla',['guia','pc'], async t=>{ const p = await abrir(t,{g:nueva([H('Ana'),B('Cope')],11)}); let n = 0;
  while(n++<400){
    if(await p.getByText('Otra excavación').isVisible()) break;
    const e = await p.estado(); if(!e){ await p.waitForTimeout(60); continue; }
    if(await p.getByRole('dialog').count()){ await p.keyboard.press('Escape'); await p.waitForTimeout(40); continue; }
    if(e.turn!==0){ await p.waitForTimeout(80); continue; }
    const s = aiStep(e), D1 = p.getByRole('dialog'), clic = l => l.click({timeout:1500});
    if(s.t==='plaster') await clic(p.cta(/^Yeso/));
    else if(s.t==='move' || s.t==='climb'){ await clic(p.cta(s.t==='move'?/^Mover/:/^Subir/)); await clic(p.celda(s.to)); }
    else if(s.t==='dig'){ await clic(p.cta(/^Cavar/)); await clic(p.celda(s.from)); await clic(p.locator('[data-cell="'+s.from+'"] [aria-label="Empujar hacia '+FG.core.DIR_ES[s.dir]+'"]')); }
    else if(s.t==='extract'){ await clic(p.celda(s.cell)); await clic(D1.getByRole('button',{name:s.item==='martillo'?/Martillo/:new RegExp(D.BONE[s.item].es)})); if(s.item==='martillo') await clic(D1.locator('button.carta-fisica').first()); }
    else if(s.t==='assign'){ await p.pestana('Dinos'); await clic(D1.getByRole('button',{name:'Montar '+D.BONE[s.bone].es.toLowerCase()}).first()); }
    else if(s.t==='scoreLab'){ await p.pestana('Dinos'); await clic(D1.getByRole('button',{name:/Donar al museo/})); }
    else if(s.t==='scoreRow'){ await p.pestana('Dinos'); await clic(D1.getByRole('button',{name:/Esqueleto completo/}).first()); }
    else if(s.t==='buy'){ await clic(p.cta(/Ver el mercado/)); await clic(D1.getByRole('button',{name:'Comprar'}).and(D1.locator(':enabled')).first()); }
    else if(s.t==='claim'){ await p.pestana('Dinos'); await clic(D1.getByRole('button',{name:'Llevar al laboratorio'}).first()); await clic(D1.getByRole('button',{name:/^Con /}).first()); }
    else await clic(p.cta(/Pasar al|No comprar|Seguir|Terminar turno|toca otra vez/));
    await p.waitForTimeout(25);
  }
  si(await p.getByText('Otra excavación').isVisible(),'no llegó al final en '+n+' pasos'); await p.foto('F16'); return p; });

const solo = process.env.SOLO && process.env.SOLO.split(','), cola = F.filter(x=>!solo || solo.includes(x.id)), res = [];
await Promise.all(Array.from({length:Number(process.env.HILOS)||4}, async ()=>{ while(cola.length){ const x = cola.shift(); let p, e = '';
  try { p = await x.f(x.t); if(p.fallos.length) e = 'error de página: '+p.fallos[0]; if(/undefined|NaN/.test(await p.evaluate(()=>document.body.innerText))) e = 'texto roto'; await p.context().close(); }
  catch(err){ e = err.message.split('\n')[0]; }
  res.push({...x, e}); } }));
res.sort((a,b)=>parseFloat(a.id.slice(1))-parseFloat(b.id.slice(1)) || a.id.localeCompare(b.id));
res.forEach(r=>console.log((r.e?'FALLA ':'bien  ')+r.id.padEnd(4)+r.t.padEnd(9)+r.que+(r.e?' → '+r.e.slice(0,140):'')));
console.log(res.filter(r=>!r.e).length+' bien, '+res.filter(r=>r.e).length+' fallos');
await nav.close(); if(srv) srv.close(); process.exit(res.some(r=>r.e)?1:0);
