// Mide botones, menús y opciones en todas las pantallas: tamaño al tocar, contraste, letra, nombre, foco y texto cortado.
// Uso: npm run prueba:ui      DETALLE=1 lista cada hallazgo      TEMAS=gabinete      SOLO=setup,pausa  (variables: ver navegador.mjs)
import { FG, D, H, B, nueva, media, herramienta, TAM, abrir, cerrar } from './navegador.mjs';

const rica = () => { const g = media(), p = g.players[0], [a,b,c,d,e] = D.DINOS;
  g.dinoRow = [a,b,c,d]; p.storage = {diente:2,femur:3,costilla:1,cadera:0,craneo:1}; p.plaster = 7;
  p.lab = [{...e, assigned:e.bones.slice(0,1)}]; p.scored = D.DINOS.slice(6,10).map(x=>({...x, assigned:x.bones.slice()}));
  p.tools = [herramienta('cafe'), {...herramienta('cincel'), used:true}, herramienta('linterna')]; p.skills = [D.SKILLS[2]];
  p.tiles = ['sand','clay','stone','sand'].map((m,k)=>({...FG.core.makeTile(m), id:'z'+k}));
  return g; };
const dialogo = p => p.getByRole('dialog');
const PANT = {
  portada: {ir: async()=>{}},
  continuar: {g:rica, ir: async p=>{ await p.pestana('Pausa'); await p.getByText('Salir a la portada').click(); }},
  como: {ir: p=>p.getByText('Cómo se juega').click()},
  opciones: {ir: p=>p.getByText('Opciones').click()},
  creditos: {ir: p=>p.getByText('Créditos').click()},
  setup: {ir: p=>p.getByText('Nueva expedición').click()},
  acciones: {g:rica, ajustes:{pistas:true}, ir: async()=>{}},
  cavar: {g:rica, ir: p=>p.cta(/Cavar/).click()},
  mercadofase: {g:rica, ir: async p=>{ await p.cta(/Pasar al mercado/).click(); await p.waitForTimeout(150); if(await dialogo(p).count()) await p.keyboard.press('Escape'); }},
  labfase: {g:()=>Object.assign(rica(),{phase:'lab'}), ir: async()=>{}},
  fosa: {g:rica, ir: async p=>{ const g = await p.estado(); await p.celda([...Array(25).keys()].filter(i=>!g.cells[i].length).sort((a,b)=>g.pits[b].length-g.pits[a].length)[0]).click(); }},
  dinos: {g:rica, ir: p=>p.pestana('Dinos')},
  mercado: {g:rica, ir: p=>p.pestana('Mercado')},
  equipo: {g:rica, ir: p=>p.pestana('Equipo')},
  linterna: {g:rica, ir: async p=>{ await p.pestana('Equipo'); await dialogo(p).getByRole('button',{name:/Usar/}).last().click(); }},
  marcador: {g:rica, ir: p=>p.pestana('Marcador')},
  pausa: {g:rica, ir: p=>p.pestana('Pausa')},
  ajustespartida: {g:rica, ir: async p=>{ await p.pestana('Pausa'); await dialogo(p).getByText('Opciones',{exact:true}).click(); }},
  registro: {g:rica, ir: async p=>{ await p.pestana('Pausa'); await p.getByText('Ver el registro').click(); }},
  bot: {g:()=>Object.assign(rica(),{turn:1}), ajustes:{ritmo:'lento'}, ir: async()=>{}},
  relevo: {g:()=>{ const g = nueva([H('Ana'),H('Beto')]); g.players[0].tiles = []; return g; }, ajustes:{animacion:true,cinematicas:true}, ir: async p=>{ await p.cta(/Terminar|Pasar/).click(); await p.cta(/otra vez|Pasar|Terminar/).click(); await p.waitForTimeout(900); }},
  final: {g:()=>{ const g = rica(); g.players[1].isAI = false; g.remaining = 1; g.endTrigger = true; g.phase = 'lab'; return g; }, ir: async p=>{ await p.cta(/Terminar turno/).click(); await p.waitForTimeout(500); await p.getByText(/Ver de dónde/).click(); }},
};
const medir = async p => {
  await p.addStyleTag({content:'*,*::before,*::after{transition:none!important;animation-duration:0s!important;animation-delay:0s!important}'}); await p.waitForTimeout(400);
  const quita = await p.addStyleTag({content:'*,*::before,*::after{color:transparent!important;-webkit-text-fill-color:transparent!important;text-shadow:none!important}'});
  const foto = (await p.screenshot()).toString('base64'); await quita.evaluate(e=>e.remove());
  return p.evaluate(async foto=>{
    const im = new Image(); im.src = 'data:image/png;base64,'+foto; await im.decode(); const k = im.width/innerWidth;
    const c = document.createElement('canvas'); c.width=im.width; c.height=im.height; const x = c.getContext('2d',{willReadFrequently:true}); x.drawImage(im,0,0);
    const lum = ([r,g,b]) => { const f = v => { v/=255; return v<=.03928 ? v/12.92 : ((v+.055)/1.055)**2.4; }; return .2126*f(r)+.7152*f(g)+.0722*f(b); };
    const out = {chico:[], letra:[], contraste:[], nombre:[], cortado:[], apagado:[]};
    const raiz = [...document.querySelectorAll('[role=dialog]')].pop() || document.body;
    const visto = e => { const r = e.getBoundingClientRect(); if(r.width<=1||r.height<=1||r.bottom<=0||r.top>=innerHeight||r.right<=0||r.left>=innerWidth) return null;
      const q = document.elementFromPoint(Math.min(innerWidth-1,Math.max(0,r.x+r.width/2)), Math.min(innerHeight-1,Math.max(0,r.y+r.height/2)));
      return q && (e.contains(q) || q.contains(e)) ? r : null; };
    const txt = e => (e.getAttribute('aria-label') || e.textContent || e.placeholder || '').trim().replace(/\s+/g,' ').slice(0,38);
    raiz.querySelectorAll('button,input,[role=switch],a[href]').forEach(e=>{ const r = visto(e); if(!r) return;
      if(e.closest('.flechas-3d')) return;
      const w = Math.round(r.width), h = Math.round(r.height);
      if(e.type!=='range' && (w<44||h<44)) out.chico.push(w+'×'+h+' '+txt(e));
      if(!txt(e) && !e.labels?.length) out.nombre.push(e.outerHTML.slice(0,80));
      if(e.disabled || e.ariaDisabled==='true'){ const o = +getComputedStyle(e).opacity; if(o<.45) out.apagado.push(o+' '+txt(e)); } });
    const w = document.createTreeWalker(raiz, NodeFilter.SHOW_TEXT); let n;
    while(n = w.nextNode()){ const e = n.parentElement, t = n.textContent.trim(); if(!t || !e || e.closest('[aria-hidden=true],noscript,style,script')) continue; if(!visto(e)) continue;
      const rg = document.createRange(); rg.selectNodeContents(n); const r = rg.getBoundingClientRect(); if(r.top<0||r.bottom>innerHeight||!r.width) continue;
      const s = getComputedStyle(e), fs = parseFloat(s.fontSize); if(s.visibility==='hidden') continue;
      if(fs<12) out.letra.push(fs+'px '+t.slice(0,30));
      if(e.scrollWidth>e.clientWidth+1 && s.textOverflow==='ellipsis') out.cortado.push(t.slice(0,40));
      const col = s.color.match(/[\d.]+/g).map(Number); if(s.color.startsWith('color(')) [0,1,2].forEach(j=>col[j]*=255); let a = col[3]===undefined ? 1 : col[3], dis = false;
      for(let q=e;q;q=q.parentElement){ a *= +getComputedStyle(q).opacity; if(q.disabled || q.ariaDisabled==='true') dis = true; }
      if(dis) continue;
      const d = x.getImageData(Math.max(0,r.x*k|0), Math.max(0,r.y*k|0), Math.max(1,r.width*k|0), Math.max(1,r.height*k|0)).data, m = [[],[],[]];
      for(let i=0;i<d.length;i+=16) [0,1,2].forEach(j=>m[j].push(d[i+j]));
      const bg = m.map(v=>v.sort((p,q)=>p-q)[v.length>>1]), fg = bg.map((b,j)=>col[j]*a+b*(1-a));
      const [l1,l2] = [lum(fg),lum(bg)].sort((p,q)=>q-p), cr = (l1+.05)/(l2+.05), min = fs>=24||(fs>=18.6&&+s.fontWeight>=700) ? 3 : 4.5;
      if(cr<min) out.contraste.push(cr.toFixed(1)+' '+t.slice(0,34)); }
    Object.keys(out).forEach(q=>out[q] = [...new Set(out[q])]); return out; }, foto);
};
const temas = (process.env.TEMAS || 'gabinete,modular,libreta,seccion').split(','), solo = process.env.SOLO && process.env.SOLO.split(',');
const cola = []; for(const tema of temas) for(const t of ['celular','pc']) for(const k of Object.keys(PANT)) if(!solo || solo.includes(k)) cola.push([tema,t,k]);
const total = {}, detalle = {}; let rotas = 0;
await Promise.all(Array.from({length:Number(process.env.HILOS)||4}, async()=>{ while(cola.length){ const [tema,t,k] = cola.shift(), P = PANT[k];
  try { const p = await abrir(t, {g:P.g && P.g(), ajustes:{...P.ajustes, tema}}); await P.ir(p); await p.waitForTimeout(150);
    await p.foto('ui-'+tema+'-'+k); const m = await medir(p); if(p.fallos.length) throw new Error(p.fallos[0]);
    for(const q in m) m[q].forEach(v=>{ total[q] = (total[q]||0)+1; const c = q+' | '+k+' | '+v; (detalle[c] = detalle[c]||new Set()).add(tema+'/'+t); });
    await p.context().close(); }
  catch(e){ rotas++; console.log('ROTA', tema, t, k, e.message.split('\n')[0]); } } }));
if(process.env.DETALLE) Object.keys(detalle).sort().forEach(k=>console.log(k+'   ['+(detalle[k].size>5 ? detalle[k].size+' combinaciones' : [...detalle[k]].join(', '))+']'));
console.log('hallazgos', total); await cerrar(rotas || Object.keys(total).length);
