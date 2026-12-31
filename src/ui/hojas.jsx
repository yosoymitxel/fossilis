const {useState, useMemo, useEffect} = React;
const {BONE, MAT, CHAR, CHAR_KEYS, SKILL_SLOT_VP, FR_ES} = FG.data;
const {cur, has, bonePlaster, labCap, marketCap, totalBones, extractTargets, toolTargets, RANURAS, puedeMartillo, step, DIRS, ortho} = FG.core;
const {ERA_COL, eraDe, Silueta, TEX_URL} = FG.ui;
const {Hoja, DinoCard, MarketCard, Btn, BtnEra, BtnEraSec, Peon, Frags} = FG.ui;
const {Bone, Hammer, Yeso, Ico, IcoDino, AvisoIco} = FG.ui;
const {flotanteEn, PALETA, anillo} = FG.fx;
const {Pausa, ComoSeJuega, Opciones} = FG.ui;
const plural = (n, uno, fin='s') => n+' '+uno+(n===1?'':fin);
function Hojas({g,p,onRestart,hoja,setHoja,run,sel,setSel,canAfford}){
  const [ham,setHam] = useState(null);
  const [claim,setClaim] = useState(null);
  const [seguro,setSeguro] = useState(null);
  const cerrar = () => { setHam(null); setClaim(null); setSeguro(null); setHoja(null); };
  if(!hoja) return null;
  const hum = !p.isAI && p===cur(g), deQuien = 'Juega '+cur(g).name+': por ahora solo puedes mirar.';

  if(hoja.k==='pit'){
    const items = g.pits[hoja.cell];
    if(ham!==null) return (
      <Hoja title="Elige una habilidad" sub="Devuelves el martillo y te enseñan un truco" onClose={cerrar}>
        <div className="grid gap-2">
          {g.skillRow.map((s,i)=>
            <button key={s.k} onClick={e=>{anillo(e.currentTarget, PALETA.habilidad[0], 1.6); flotanteEn(e.currentTarget, s.n, PALETA.habilidad[0]); setHam(null); run('extract',{cell:hoja.cell, item:'martillo', skillIndex:i});}}
              className="fila carta-fisica text-left rounded-xl p-3 hover:border-cinta border border-borde">
              <div className="disp font-bold text-[14px] flex items-center gap-1.5">{s.n}{s.agg && <span className="text-arcilla" title="Habilidad de enfrentamiento"><AvisoIco s={12}/></span>}</div>
              <div className="text-[12px] text-tenue leading-snug mt-0.5">{s.d}</div>
            </button>)}
        </div>
        <p className="text-[12px] text-tenue mt-3">Ocupas la ranura {p.skills.length+1}. Si la dejabas vacía valía {SKILL_SLOT_VP[p.skills.length]} PV.</p>
      </Hoja>);
    const uniq = [...new Set(items)];
    const lejos = !extractTargets(g,p).includes(hoja.cell);
    const motivo = !hum ? deQuien
      : g.phase!=='actions' ? 'Ya pasaste las acciones de este turno.'
      : lejos ? 'Ponte en una loseta de al lado para extraer.'
      : g.energy<1 ? 'Te quedaste sin energía este turno.' : null;
    const piden = o => g.dinoRow.concat(p.lab).filter(d=>d && d.bones.includes(o)).map(d=>d.name);
    return (
      <Hoja title={items.length ? 'Fosa abierta' : 'Fosa vacía'} sub={'Tienes '+p.plaster+' de yeso'} onClose={cerrar}>
        {motivo && items.length>0 && <p className="text-[13px] text-cinta mb-2.5">{motivo}</p>}
        {items.length===0 && <p className="text-[13px] text-tenue">Aquí ya no queda nada que sacar.</p>}
        <div className="grid gap-2">
          {uniq.map(o=>{
            if(o==='martillo'){
              const llenas = p.skills.length>=RANURAS, dis = !puedeMartillo(g,p);
              return <button key={o} disabled={dis||!!motivo} onClick={()=>setHam(0)}
                className="fila flex items-center gap-3 rounded-xl border border-borde p-3 disabled:border-dashed enabled:hover:border-cinta">
                <span className="w-9 h-9 rounded-lg bg-piedra/25 text-piedra flex items-center justify-center shrink-0"><Hammer s={20}/></span>
                <span className="flex-1 text-left"><span className="disp font-bold text-[14px] block">Martillo</span>
                  <span className="text-[12px] text-tenue">{llenas?'tus tres ranuras de habilidad están ocupadas':dis?'ya cogiste uno este turno':'lo cambias por una habilidad'}</span></span>
                <span className="text-[12px] text-cinta shrink-0">0 yeso</span></button>;
            }
            const c = bonePlaster(p,o), dis = p.plaster<c, n = items.filter(x=>x===o).length;
            const quien = piden(o);
            return <button key={o} disabled={dis||!!motivo} onClick={()=>run('extract',{cell:hoja.cell, item:o})}
              className="fila flex items-center gap-3 rounded-xl border border-borde p-3 disabled:border-dashed enabled:hover:border-cinta">
              <span className="w-9 h-9 rounded-lg bg-hueso/10 text-hueso flex items-center justify-center shrink-0"><Bone t={o} s={21}/></span>
              <span className="flex-1 text-left"><span className="disp font-bold text-[14px] block">{BONE[o].es}{n>1 && <span className="text-tenue font-normal"> ×{n}</span>}</span>
                <span className="text-[12px] text-tenue">{BONE[o].end} PV si te lo quedas{quien.length>0 && (quien.length>1?' · lo piden ':' · lo pide ')+quien.join(', ')}</span></span>
              <span className={'text-[12px] shrink-0 '+(dis?'text-arcilla':'text-cinta')}>{c} yeso{c>1?'s':''}{dis && <span className="block text-right text-[12px]">te falta{c-p.plaster>1?'n':''} {c-p.plaster}</span>}</span></button>;
          })}
        </div>
      </Hoja>);
  }

  if(hoja==='dinos'){
    const puedeYa = d => { if(!d) return false; const n={}; d.bones.forEach(b=>n[b]=(n[b]||0)+1);
      return Object.entries(n).every(([b,k])=>p.storage[b]>=k); };
    return (
      <Hoja title="Dinosaurios" sub={hum ? 'Laboratorio y expositor' : deQuien} onClose={cerrar} wide>
        {p.lab.map((d,i)=>{
          const need = d.bones.slice(); d.assigned.forEach(x=>{const k=need.indexOf(x); if(k>=0)need.splice(k,1);});
          const perfecto = need.length===0, parcial = d.assigned.reduce((a,x)=>a+BONE[x].val,0);
          return (
            <div key={i} className="mb-3">
              <h3 className="disp font-bold text-[13px] mb-2">En tu laboratorio</h3>
              <DinoCard d={d} compact>
                {[...new Set(need)].filter(b=>p.storage[b]>0).length>0 &&
                  <div className="flex flex-wrap gap-1.5">
                    {[...new Set(need)].filter(b=>p.storage[b]>0).map(b=>
                      <Btn key={b} dis={!hum} on={()=>run('assign',{labIndex:i, bone:b})}>Montar {BONE[b].es.toLowerCase()}</Btn>)}
                  </div>}
                {perfecto
                  ? <BtnEra color={ERA_COL[eraDe(d)]} dis={!hum} on={()=>run('scoreLab',{labIndex:i})}>Donar al museo · {d.perfect} PV</BtnEra>
                  : <BtnEraSec color={ERA_COL[eraDe(d)]} dis={!hum||!d.assigned.length}
                      on={()=>seguro===i ? (setSeguro(null), run('scoreLab',{labIndex:i})) : setSeguro(i)}>
                      {seguro===i ? 'Toca otra vez: '+parcial+' PV y pierdes los '+d.perfect : 'Donar incompleto · '+parcial+' PV'}</BtnEraSec>}
              </DinoCard>
            </div>);
        })}
        <h3 className="disp font-bold text-[13px] mb-2 mt-4">Expositor</h3>
        <div className="grid gap-2.5 sm:grid-cols-2">
          {g.dinoRow.map((d,i)=>(
            <DinoCard key={i} d={d}>
              {d && <>
                {puedeYa(d) && hum &&
                  <BtnEra color={ERA_COL[eraDe(d)]} on={()=>run('scoreRow',{rowIndex:i})}>Esqueleto completo · {d.perfect} PV</BtnEra>}
                {hum && g.phase==='lab' && p.lab.length<labCap(p) && d.bones.some(b=>p.storage[b]>0) && (
                  claim===i
                    ? <div className="flex flex-wrap gap-1.5">
                        {[...new Set(d.bones)].filter(b=>p.storage[b]>0).map(b=>
                          <Btn key={b} tone="p" on={()=>{setClaim(null); run('claim',{rowIndex:i, bone:b});}}>Con {BONE[b].es.toLowerCase()}</Btn>)}
                      </div>
                    : <BtnEraSec color={ERA_COL[eraDe(d)]} on={()=>setClaim(i)}>Llevar al laboratorio</BtnEraSec>)}
                {g.phase!=='lab' && !puedeYa(d) &&
                  <p className="text-[12px] text-tenue">Se reclama en el paso de laboratorio.</p>}
              </>}
            </DinoCard>))}
        </div>
      </Hoja>);
  }

  if(hoja==='mercado') return (
    <Hoja title="Mercado" sub={!hum ? deQuien : g.bought>=marketCap(p) ? 'Ya has comprado este turno' : (marketCap(p)>1?'Puedes comprar hasta '+marketCap(p)+' cartas':'Una carta por turno')} onClose={cerrar}>
      <div className="grid gap-2.5">
        {g.market.map((c,i)=><MarketCard key={i} c={c}
          canBuy={hum && g.phase!=='lab' && g.bought<marketCap(p) && c.k!=='vacio' && canAfford(c)}
          porque={!hum || c.k==='vacio' ? null : g.phase==='lab' ? 'El mercado ya cerró este turno.' : g.bought>=marketCap(p) ? 'Ya compraste este turno.' : 'Te faltan fragmentos.'}
          on={()=>run('buy',{marketIndex:i})}/>)}
      </div>
      <div className="mt-4 rounded-xl border border-borde p-3">
        <h3 className="disp font-bold text-[13px] mb-2">Tus losetas</h3>
        {p.tiles.length===0
          ? <p className="text-[12px] text-tenue">Todavía no has tirado ninguna loseta fuera del yacimiento. Empuja hacia el borde para reclamarlas.</p>
          : <div className="flex flex-wrap gap-1.5">{p.tiles.map(t=>
              <span key={t.id} className="relative tile h1 px-2.5 py-1.5" style={{background:MAT[t.mat].bg,color:MAT[t.mat].fg}}>
                <svg className="absolute inset-0 w-full h-full"><rect width="100%" height="100%" fill={TEX_URL[t.mat]}/>
                  <rect width="100%" height="100%" fill="url(#grBrillo)"/></svg>
                <span className="relative"><Frags t={t} s={13}/></span></span>)}</div>}
      </div>
    </Hoja>);

  if(hoja==='equipo'){
    if(sel && sel.m==='tool' && sel.step==='tile') return (
      <Hoja title="Linterna" sub={sel.left===1 ? 'Te queda 1 loseta por devolver' : 'Puedes devolver '+sel.left+' losetas'} onClose={()=>{ setSel(null); cerrar(); }}>
        <div className="flex flex-wrap gap-2">
          {g.discard.map(t=>
            <button key={t.id} onClick={()=>{setHoja(null); setSel({...sel, step:'cell', tileId:t.id});}}
              aria-label={'Loseta de '+MAT[t.mat].es+': '+t.frags.map(f=>FR_ES[f]).join(', ')}
              className="relative tile h1 min-w-11 min-h-11 px-3 py-2" style={{background:MAT[t.mat].bg,color:MAT[t.mat].fg}}>
              <svg className="absolute inset-0 w-full h-full"><rect width="100%" height="100%" fill={TEX_URL[t.mat]}/>
                <rect width="100%" height="100%" fill="url(#grBrillo)"/></svg>
              <span className="relative"><Frags t={t} s={13}/></span></button>)}
        </div>
      </Hoja>);
    const sinObjetivo = s => s.card.eff.t!=='energy' && !toolTargets(g,p,s.card.eff).length;
    const vecinos = p.pos===null ? [] : g.players.filter(q=>q!==p && q.pos!==null && ortho(p.pos).includes(q.pos));
    return (
      <Hoja title="Tu equipo" sub={hum ? p.name : deQuien} onClose={cerrar}>
        <h3 className="disp font-bold text-[13px] mb-2">Almacén</h3>
        <div className="grid grid-cols-5 gap-1.5">
          {Object.keys(BONE).map(b=>
            <div key={b} className={'rounded-lg border-[1.5px] px-0.5 py-2 text-center flex flex-col items-center '+(p.storage[b]?'border-hueso/35 text-hueso':'border-hueso/10 text-tenue')}
              style={p.storage[b]?{background:'rgb(var(--tinta) / .05)'}:undefined}>
              <Bone t={b} s={20}/>
              <div className="disp font-extrabold text-[15px] leading-none mt-1">{p.storage[b]}</div>
              <div className="text-[12px] leading-none mt-1">{BONE[b].es}</div>
            </div>)}
        </div>
        <p className="text-[12px] text-tenue mt-2 flex items-center gap-1.5"><Yeso s={13}/> {p.plaster} de yeso · valen {Math.floor(p.plaster/2)} PV al final</p>

        <h3 className="disp font-bold text-[13px] mt-4 mb-2">Herramientas</h3>
        {p.tools.length===0
          ? <p className="text-[12px] text-tenue">Ninguna. Se compran en el mercado con fragmentos y no gastan energía al usarlas.</p>
          : <div className="grid gap-2">{p.tools.map((s,i)=>(
              <div key={i} className={'carta-fisica flex items-center gap-3 rounded-xl p-3 '+(s.used?'text-tenue':'')}
                style={{border:'1.5px solid '+(s.used?'rgb(var(--tenue) / .5)':'rgb(var(--tinta) / .3)')}}>
                <span className="w-9 h-9 rounded-lg bg-piedra/25 text-piedra flex items-center justify-center shrink-0"><Hammer s={19}/></span>
                <div className="min-w-0 flex-1">
                  <div className="disp font-bold text-[14px]">{s.card.n} {s.card.vp>0 && <span className="text-tenue font-normal text-[12px]">{s.card.vp} PV</span>}</div>
                  <div className="text-[12px] text-tenue leading-snug">{s.card.d}</div>
                  {!s.used && hum && (g.phase!=='actions' ? <div className="text-[12px] text-cinta mt-0.5">Se usa durante las acciones.</div>
                    : sinObjetivo(s) && <div className="text-[12px] text-cinta mt-0.5">Ahora no hay dónde usarla.</div>)}
                </div>
                <Btn dis={s.used||!hum||g.phase!=='actions'||sinObjetivo(s)} tone={s.used?'n':'p'}
                  on={()=>{ const e=s.card.eff;
                    if(e.t==='energy') return run('tool',{toolIndex:i});
                    if(e.t==='lantern') return setSel({m:'tool', ti:i, step:'tile', left:s.resta ?? e.n});
                    setSel({m:'tool', ti:i}); setHoja(null); }}>{s.used?'Usada':s.resta?'Seguir · '+s.resta:'Usar'}</Btn>
              </div>))}</div>}

        <h3 className="disp font-bold text-[13px] mt-4 mb-2">Habilidades</h3>
        <div className="grid gap-2">
          {[0,1,2].map(i=> p.skills[i]
            ? <div key={i} className="carta-fisica rounded-xl p-3">
                <div className="disp font-bold text-[14px]">{p.skills[i].n}</div>
                <div className="text-[12px] text-tenue leading-snug mt-0.5">{p.skills[i].d}</div>
                {p.skills[i].k==='empujar' && <div className="mt-2 grid gap-2">
                  {vecinos.map(t=><Btn key={t.id} cls="w-full" dis={g.usedSkill.empujar||!hum}
                    on={()=>run('skillPush',{targetId:t.id, dir:Object.keys(DIRS).find(k=>step(p.pos,k)===t.pos)})}>Dar un codazo a {t.name}</Btn>)}
                  {hum && <p className="text-[12px] text-cinta">{g.usedSkill.empujar ? 'Ya diste el codazo de este turno.' : !vecinos.length && 'Ahora no tienes a nadie al lado.'}</p>}
                </div>}</div>
            : <div key={i} className="rounded-xl border border-dashed border-borde p-3 text-[12px] text-tenue">
                Ranura libre{SKILL_SLOT_VP[i]>0 && ' · vale '+SKILL_SLOT_VP[i]+' PV si no la ocupas'}</div>)}
        </div>
        <h3 className="disp font-bold text-[13px] mt-4 mb-2">Colección · {p.scored.length}</h3>
        <div className="flex flex-wrap gap-1.5">
          {p.scored.length===0 && <span className="text-[12px] text-tenue">Sin dinosaurios puntuados todavía.</span>}
          {p.scored.map((d,i)=>
            <span key={i} className="flex items-center gap-1.5 text-[12px] px-2 py-1 rounded-lg"
              style={{color:'rgb(var(--tinta))', background:ERA_COL[eraDe(d)]+'14', border:'1.5px solid '+ERA_COL[eraDe(d)]+'66'}}>
              <Silueta d={d} s={16}/>{d.name}</span>)}
        </div>
      </Hoja>);
  }

  if(hoja==='marcador'){
    const cuenta = q => { const c={}; CHAR_KEYS.forEach(k=>c[k]=0); q.scored.forEach(d=>d.chars.forEach(x=>c[x]++)); return c; };
    return (
      <Hoja title="Marcador" sub="Los lotes de 3 o más puntúan al final" onClose={cerrar}>
        <div className="grid gap-2">
          {g.players.slice().sort((a,b)=>b.vp-a.vp).map(q=>{
            const c = cuenta(q);
            return (
              <div key={q.id} className="carta-fisica rounded-xl p-3"
                style={{border:'1.5px solid '+(q.id===g.turn?q.color:'rgb(var(--tinta) / .25)')}}>
                <div className="flex items-center gap-2">
                  <Peon color={q.color} letra={q.name[0].toUpperCase()} s={22}/>
                  <span className="disp font-bold text-[14px] flex-1">{q.name}</span>
                  <span className="disp font-extrabold text-xl text-cinta">{q.vp}</span>
                </div>
                <div className="flex flex-wrap gap-1 mt-2">
                  {CHAR_KEYS.filter(k=>c[k]>0).map(k=>
                    <span key={k} className={'text-[12px] px-1.5 py-0.5 rounded '+(c[k]>=3?'bg-cinta sobre-acento font-semibold border border-cinta':'border border-hueso/25 text-hueso/80')}>
                      {CHAR[k].es} {c[k]}</span>)}
                  {q.scored.length===0 && <span className="text-[12px] text-tenue">Sin colección</span>}
                </div>
                <p className="text-[12px] text-tenue mt-1.5">{q.plaster} de yeso · {plural(totalBones(q),'hueso')} · {plural(q.tiles.length,'loseta')} · {plural(q.skills.length,'habilidad','es')}</p>
              </div>);
          })}
        </div>
      </Hoja>);
  }

  if(hoja==='pausa') return <Pausa onClose={cerrar} ir={setHoja} onRestart={onRestart}/>;
  if(hoja==='opciones') return <Hoja title="Opciones" sub="Se guardan en este dispositivo" sala="modular" onClose={()=>setHoja('pausa')}><Opciones/></Hoja>;
  if(hoja==='ayuda') return <ComoSeJuega onClose={()=>setHoja('pausa')}/>;

  if(hoja==='log'){
    const turnos = [];                                     // cada "— Turno de X —" abre un bloque
    g.log.forEach(l=>{ const m = l.t.match(/^— (.*) —$/);
      if(m || !turnos.length) turnos.push({t: m ? m[1] : 'Montaje', de:[]});
      if(!m) turnos[turnos.length-1].de.push(l.t); });
    return (
      <Hoja title="Registro" sub="El último turno, arriba" onClose={()=>setHoja('pausa')}>
        <ol className="grid gap-3">
          {turnos.reverse().map((x,i)=>
            <li key={i}><h3 className="disp font-bold text-[14px]">{x.t}</h3>
              {x.de.map((t,k)=><p key={k} className={'text-[13px] leading-snug mt-1 '+(t.startsWith('EVENTO')?'text-arcilla font-semibold':'text-hueso/80')}>{t}</p>)}
              {!x.de.length && <p className="text-[13px] text-tenue mt-1">Sin novedades.</p>}</li>)}
        </ol>
      </Hoja>);
  }
  return null;
}
Object.assign(FG.ui, {Hojas});
