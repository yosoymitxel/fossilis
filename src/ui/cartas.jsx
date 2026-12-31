const {useState, useEffect, useMemo} = React;
const {CHAR, BONE} = FG.data;
const {EraIco, Silueta, tintaDe, eraDe, ERA_COL, buscarDino, IMG_URLS, rol, modo} = FG.ui;
const {Bone, Hammer, Yeso, Ico} = FG.ui;
const {Btn, Coste} = FG.ui;
const {flotanteEn, PALETA, rebota} = FG.fx;
/* ============================================================
   DinoCard · retrato de campo pegado con cinta sobre la ficha,
   con el emblema del yacimiento sellado en la esquina.
   ============================================================ */
function DinoCard({d, children, compact}){
  if(!d) return <div className="carta-fisica cuaderno rounded-2xl p-6 text-tenue text-[13px] text-center">Mazo agotado</div>;
  const era = eraDe(d), c = ERA_COL[era];

  const [imgUrl, setImgUrl] = useState(() => IMG_URLS.has(d.name) ? IMG_URLS.get(d.name) : null);
  const [falla, setFalla] = useState(false);

  useEffect(()=>{
    setFalla(false);
    if(IMG_URLS.has(d.name)){
      const u = IMG_URLS.get(d.name);
      if(u !== imgUrl) setImgUrl(u);
      return;
    }
    let vivo = true;
    buscarDino(d.name).then(u => { if(vivo) setImgUrl(u); });
    return ()=>{ vivo = false; };
  }, [d.name]);

  return (
    <div className="carta-fisica cuaderno relative rounded-2xl p-3 overflow-hidden" style={{border:'1.5px solid '+c+'88'}}>
      <div className="flex gap-3">
        <div className="relative shrink-0 w-[92px] h-[92px]">
          <div className="retrato w-full h-full rounded-lg overflow-hidden flex items-center justify-center" style={{background:c+'14', color:c}}>
            {imgUrl && !falla
              ? <img key={imgUrl} src={imgUrl} alt="" className="pointer-events-none select-none w-full h-full object-cover" onError={()=>setFalla(true)}/>
              : <Silueta d={d} s={62}/>}
          </div>
          <span className="absolute -bottom-1.5 -right-1.5 min-w-[30px] h-[30px] px-1.5 rounded-full flex items-center justify-center disp font-extrabold text-[14px] border-2 border-esquisto"
            style={{background:c, color:'#0C1112'}} title={d.perfect+' PV con el esqueleto completo'}>{d.perfect}<span className="sr-only"> PV con el esqueleto completo</span></span>
        </div>
        <div className="min-w-0 flex-1">
          <h3 className="disp font-extrabold text-[17px] leading-tight break-words" style={{color:tintaDe(c)}}>{d.name}</h3>
          <p className="text-[12px] text-tenue mt-0.5 flex items-center gap-1 flex-wrap"><EraIco era={era} s={14} col={tintaDe(c)}/>{CHAR[era].es} · {rol(d)} · {modo(d)}</p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {d.bones.map((b,i)=>{
              const puesto = d.assigned && d.assigned.filter(x=>x===b).length >= d.bones.slice(0,i+1).filter(x=>x===b).length;
              return <span key={i} className={'flex items-center gap-1 px-2 py-1 rounded-lg border text-[12px] '+(puesto?'font-semibold':'border-borde text-hueso/80')}
                style={puesto?{borderColor:c, color:tintaDe(c), background:c+'1A'}:{}}>
                <Bone t={b} s={13}/> {BONE[b].es} {puesto ? <span role="img" aria-label="montado">✓</span> : <span className="text-tenue">{BONE[b].val}</span>}</span>;
            })}
          </div>
        </div>
      </div>
      {!compact && <p className="mt-3 text-[12px] leading-snug text-tenue">{d.fact}</p>}
      {children && <div className="w-full mt-3 grid gap-1.5">{children}</div>}
    </div>
  );
}

function MarketCard({c, canBuy, porque, on}){
  const herr = c.kind==='tool';
  return (
    <div className="carta-fisica rounded-xl p-3 flex gap-3 relative overflow-hidden"
      style={{border:'1.5px solid '+ (herr ? 'rgb(var(--piedra) / .5)' : 'rgb(var(--arena) / .55)')}}>
      <div className={'w-10 h-10 rounded-lg shrink-0 flex items-center justify-center border-[1.5px] '+(herr?'bg-piedra/15 text-piedra border-piedra/40':'bg-arena/15 text-arena border-arena/40')}>
        {herr ? <Hammer s={20}/> : <Yeso s={20}/>}
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex items-baseline justify-between gap-2">
          <h3 className="disp font-bold text-[14px] leading-tight">{c.n}</h3>
          {c.vp>0 && <span className="text-[12px] text-tenue shrink-0">{c.vp} PV</span>}
        </div>
        <p className="text-[12px] leading-snug text-hueso/75 mt-0.5">{c.d}</p>
        <div className="flex items-center justify-between gap-2 mt-2">
          <span className="min-w-0"><span className="text-[14px] text-cinta tracking-wide flex items-center"><Coste c={c.cost}/></span>
            {!canBuy && porque && <span className="text-[12px] text-tenue leading-snug block mt-0.5">{porque}</span>}</span>
          <Btn on={e=>{rebota(e.currentTarget.closest('.carta-fisica') || e.currentTarget, 1.05); flotanteEn(e.currentTarget, c.n, PALETA.compra[0]); on();}}
            dis={!canBuy} tone={canBuy?'p':'n'}>Comprar</Btn>
        </div>
      </div>
    </div>
  );
}
Object.assign(FG.ui, {DinoCard, MarketCard});
