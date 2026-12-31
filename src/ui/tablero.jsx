const {MAT} = FG.data;
const {DIR_ES} = FG.core;
const {Ic, Bone, Rayo, TEX_URL} = FG.ui;
const {Frags} = FG.ui;
const {repartir} = FG.ui;
// Cada loseta gira su textura un cuarto distinto (por su id): el suelo no se ve de molde.
const giroDe = id => ((parseInt(String(id).replace(/\D/g,''),10)||0)*7%4)*90+'deg';
function Cell({g, i, hi, dim, onClick, arrows, onArrow, coste}){
  const stack = g.cells[i];
  const pawn = g.players.find(p=>p.pos===i);
  const open = stack.length===0;
  const top = stack[stack.length-1];
  const piezas = open ? repartir(g.pits[i], i) : [];
  return (
    <div className="celda-3d relative aspect-square" data-cell={i} onClick={onClick}>{/* el clic se oye en la celda entera: la loseta se hunde al pulsarla y el ratón puede soltar fuera de ella */}
      <div className={'capa w-full h-full '+(dim?'apagada':'')}>
        <div role={onClick?'button':undefined} tabIndex={onClick?0:-1}
          aria-label={open ? 'Fosa abierta, '+(g.pits[i].length ? g.pits[i].length+(g.pits[i].length===1?' pieza':' piezas') : 'vacía') : 'Loseta de '+MAT[top.mat].es+(stack.length===2?', apilada':'')+(pawn?', con '+pawn.name: '')}
          aria-disabled={onClick&&dim?true:undefined}
          onKeyDown={e=>{if(onClick&&(e.key==='Enter'||e.key===' ')){e.preventDefault();onClick();}}}
          data-tile={open?undefined:top.id} data-mat={open?undefined:top.mat}
          className={(open?'pit':'tile '+(stack.length===2?'h2':'h1'))+' relative w-full h-full '+(onClick&&!(dim&&!open)?'pickable ':'')+(hi?'pulso ':'')}
          style={Object.assign({}, open?{}:{background:MAT[top.mat].bg, color:MAT[top.mat].fg, '--mat':MAT[top.mat].bg, '--mat2':MAT[stack[0].mat].bg, '--giro':giroDe(top.id)},
            hi?{outline:'2.5px solid rgb(var(--acento-letra))', outlineOffset:'1px'}:{})}>
          {!open && <svg className="textura absolute inset-0 w-full h-full pointer-events-none">
            <rect width="100%" height="100%" fill={TEX_URL[top.mat]}/>
            <rect width="100%" height="100%" fill="url(#grBrillo)"/></svg>}
          {open
            ? <>{piezas.map((p,k)=>(
                  <span key={k} className="absolute ficha text-hueso/90"
                    style={{left:p.x+'%', top:p.y+'%', transform:'translate(-50%,-50%) rotate('+p.rot+'deg)'}}>
                    {p.o==='martillo' ? <Ic k="martillo" s={14}/> : <Bone t={p.o} s={14}/>}</span>))}
                {g.pits[i].length>4 && <span className="absolute bottom-0 right-0.5 text-[12px] text-hueso/90">+{g.pits[i].length-4}</span>}
                {g.pits[i].length===0 && <span className="absolute inset-0 flex items-center justify-center text-[12px] text-tenue">vacía</span>}</>
            : <span className="absolute bottom-[3px] right-[3px] opacity-90"><Frags t={top} s={11}/></span>}
        </div>
      </div>
      {coste>0 && <span className="coste-loseta" aria-hidden="true">{coste}<Rayo s={9}/></span>}
      {arrows && <div className="flechas-3d absolute -inset-2 sm:-inset-1 grid grid-cols-3 grid-rows-3 z-20">
        {[['','N',''],['O','','E'],['','S','']].flat().map((d,k)=> d
          ? <button key={k} onClick={e=>{e.stopPropagation(); onArrow(d);}} disabled={!arrows[d]}
              aria-label={'Empujar hacia '+DIR_ES[d]}
              className={'flecha '+(arrows[d]?'brota':'bloqueada')} style={{animationDelay:({N:0,E:30,S:60,O:90})[d]+'ms'}}>
              <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" style={{transform:'rotate('+({N:0,E:90,S:180,O:270})[d]+'deg)'}}>
                <path d="M12 3l7 8h-4.5v10h-5V11H5z" fill="currentColor"/></svg></button>
          : <span key={k}/>)}
      </div>}
    </div>
  );
}
Object.assign(FG.ui, {Cell});
