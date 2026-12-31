const {Ico, Hoja, BtnJ, Grupo, Palanca, useAjustes} = FG.ui;
const Fila = ({icono, titulo, nota, accion}) => (
  <button onClick={accion} className="fila w-full flex items-center gap-3 rounded-xl border border-borde p-3 text-left">
    <span className="w-10 h-10 rounded-lg bg-borde sobre-borde flex items-center justify-center shrink-0">
      <Ico k={icono} s={19}/></span>
    <span className="flex-1 min-w-0">
      <span className="disp font-bold text-[14px] block">{titulo}</span>
      <span className="text-[12px] text-tenue leading-snug block">{nota}</span></span>
  </button>
);
function Pausa({onClose, ir, onRestart}){
  const [aj,cambiar] = useAjustes();
  return (
    <Hoja title="Partida en pausa" sub="Nadie juega mientras esto esté abierto" sala="modular" onClose={onClose}>
      <div className="grid gap-2">
        <BtnJ cls="w-full" on={onClose}><Ico k="turno" s={15}/> Seguir excavando</BtnJ>
        <Fila icono="pista" titulo="Cómo se juega" nota="Las reglas en seis pasos" accion={()=>ir('ayuda')}/>
        <Fila icono="turno" titulo="Ver el registro" nota="Todo lo que ha pasado, turno a turno" accion={()=>ir('log')}/>
        <Fila icono="sonido" titulo="Opciones" nota="Volumen, animaciones, ritmo de los bots y tema" accion={()=>ir('opciones')}/>
        <Grupo titulo="Sonido">
          <Palanca on={aj.sonido} cambiar={()=>cambiar('sonido', !aj.sonido)} titulo="Efectos" nota="Golpes de terreno, hallazgos y avisos de evento"/>
        </Grupo>
        <Fila icono="salir" titulo="Salir a la portada" nota="La excavación queda guardada" accion={onRestart}/>
      </div>
    </Hoja>
  );
}
Object.assign(FG.ui, {Pausa});
