// Reglas del juego sin navegador. Uso: npm run prueba:reglas
import { nucleo } from './nucleo.mjs';
import assert from 'node:assert/strict';
const FG = nucleo(), {setupGame, act, aiStep, finalScoring} = FG.core, D = FG.data;
const opts = {agresivas:true, lotes:true, mayorias:true};
const mesa = n => Array.from({length:n}, (_,i)=>({name:'B'+i, isAI:true}));
let bien = 0; const caso = (n,f) => { f(); bien++; console.log('  bien ·', n); };

caso('todos cierran con los mismos turnos y nadie pasa de 3 habilidades (240 partidas de bots)', () => {
  for(const P of [2,3,4,5]) for(let seed=1; seed<=60; seed++){
    let g = setupGame({seed, opts, players:mesa(P)}), n = 0;
    const turnos = Array(P).fill(0); turnos[0] = 1;
    while(!g.over && n++<20000){ const s = aiStep(g); g = act(g, s.t, s);
      if(s.t==='endTurn' && !g.over) turnos[g.turn]++;
      assert(g.players.every(p=>p.skills.length<=3)); }
    assert(g.over, 'no termina: semilla '+seed);
    assert.equal(new Set(turnos).size, 1, 'turnos '+turnos+' semilla '+seed);
  }
});
caso('con tres habilidades el martillo se queda en la fosa', () => {
  const g = setupGame({seed:3, opts, players:mesa(2)}); g.players[0].skills = D.SKILLS.slice(6,9); g.pits[0] = ['martillo'];
  assert.equal(act(g,'extract',{cell:0, item:'martillo', skillIndex:0}).players[0].skills.length, 3);
});
caso('la linterna pone 3 losetas como mucho, y lo que falte caduca al acabar el turno', () => {
  let g = setupGame({seed:3, opts, players:mesa(2)}); const lin = D.TOOL_DESIGNS.find(t=>t.k==='linterna');
  g.players[0].tools = [{card:{...lin, kind:'tool'}, used:false}];
  const libres = [...Array(25).keys()].filter(i=>g.cells[i].length<2), antes = g.cells.flat().length;
  g = act(g,'tool',{toolIndex:0, tileId:g.discard[0].id, to:libres[0]});
  assert.equal(g.players[0].tools[0].used, false);
  assert.equal(act(g,'endTurn').players[0].tools[0].used, true);
  for(let k=1;k<5;k++) if(g.discard.length) g = act(g,'tool',{toolIndex:0, tileId:g.discard[0].id, to:libres[k]});
  assert.equal(g.cells.flat().length, antes+3); assert.equal(g.players[0].tools[0].used, true);
});
caso('los bonos de habilidad salen en su fila y el total no cambia', () => {
  const g = setupGame({seed:3, opts, players:mesa(2)}), p = g.players[0];
  p.skills = [D.SKILLS.find(s=>s.k==='diente5')]; p.storage.diente = 4;
  const r = finalScoring(g).find(x=>x.name===p.name);
  assert.equal(r.b.huesos, 8); assert.equal(r.b.habilidades, 12);
  assert.equal(r.total, Object.values(r.b).reduce((a,x)=>a+x,0));
});
console.log(bien+' bien, 0 fallos');
