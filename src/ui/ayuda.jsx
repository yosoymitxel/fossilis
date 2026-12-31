// Fossilis · cómo se juega: la misma hoja en la portada y en la pausa.
const {Hoja, Ico, Yeso} = FG.ui;
const PASOS_JUEGO = [
  ['turno',  'Tu turno',     'Empiezas con 4 de energía. Coger yeso, moverte, cavar, extraer y echar arena la gastan.'],
  ['cavar',  'Cavar',        'Empujas una loseta y todo lo que tenga detrás. Las que salen del tablero son tuyas: sus fragmentos pagan el mercado.'],
  ['extraer','Extraer',      'Donde ya no queda loseta hay fosa. Ponte al lado, saca el hueso y págalo con yeso.'],
  ['mercado','Mercado',      'Después de las acciones puedes comprar herramientas y suministros con tus fragmentos.'],
  ['laboratorio','Laboratorio',  'Con los huesos que pide una carta te la llevas al laboratorio, o la puntúas entera de golpe.'],
  ['pista',  'Eventos y final','Al vaciarse el depósito de yeso salta un evento. Cuatro vaciados y llega la última ronda. Gana quien sume más PV.'],
];

function ComoSeJuega({onClose}){
  return (
      <Hoja title="Cómo se juega" sub="Lo justo para empezar; el resto se aprende cavando" onClose={onClose}>
        <ol className="grid gap-2">
          {PASOS_JUEGO.map(([i,t,d],n)=>(
            <li key={t} className="flex gap-3 rounded-xl border border-borde p-3">
              <span className="w-10 h-10 rounded-lg bg-borde sobre-borde flex items-center justify-center shrink-0">
                <Ico k={i} s={20}/></span>
              <span className="min-w-0"><span className="disp font-bold text-[14px] block">{n+1}. {t}</span>
                <span className="text-[13px] text-hueso/80 leading-snug block">{d}</span></span>
            </li>))}
        </ol>
        <p className="text-[12px] text-tenue mt-3 leading-snug flex items-center gap-1.5"><Yeso s={13}/>Durante la partida aparecen pistas la primera vez que pasa algo nuevo.</p>
      </Hoja>);
}
Object.assign(FG.ui, {ComoSeJuega});
