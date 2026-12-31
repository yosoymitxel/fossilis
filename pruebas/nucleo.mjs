// Carga data/ y core/ sin navegador, en el mismo orden que el juego.
import { readFileSync } from 'node:fs';
const RAIZ = new URL('..', import.meta.url);
export function nucleo(){
  const FG = {data:{}, core:{}, fx:{}, ui:{}};
  const lista = JSON.parse(readFileSync(new URL('desarrollo.html', RAIZ), 'utf8').match(/var MODULOS = (\[[^\]]+\]);/)[1]);
  lista.filter(m=>/^src\/(data|core)\//.test(m)).forEach(m => new Function('FG', readFileSync(new URL(m, RAIZ), 'utf8'))(FG));
  return FG;
}
