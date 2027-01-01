# Fossilis

Adaptación para el navegador del juego de mesa Fossilis, de David Díaz (Kids Table Board Gaming). Cavás un yacimiento de 5×5, empujás losetas para sacar huesos y armás dinosaurios antes que el resto.

**[Jugar en itch.io](https://yosoymitxel.itch.io/fossilis-expedition)**

![Partida en curso](https://raw.githubusercontent.com/yosoymitxel/yosoymitxel/main/capturas/fossilis.webp)

De 2 a 5 jugadores en el mismo aparato, y los lugares vacíos los ocupan bots. Cada partida se arma con una semilla que podés repetir. La partida en curso queda guardada en tu navegador.

## Correrlo en tu máquina

```bash
git clone https://github.com/yosoymitxel/fossilis
cd fossilis
npm install
npm run build
npm run dev
```

Queda en http://localhost:8123. En Windows, `servir.cmd` compila y abre todo. Después de tocar `src/` o `estilos/` hay que repetir `npm run build`; `desarrollo.html` evita ese paso mientras editás.

Pruebas: `npm run prueba:reglas` juega 240 partidas entre bots. `npm run prueba:flujos` y `npm run prueba:ui` recorren el juego en un navegador y necesitan `npx playwright install chromium`.

Está hecho con React y Tailwind, compilados con esbuild. Más en [DESIGN.md](DESIGN.md) y [docs/ARQUITECTURA.md](docs/ARQUITECTURA.md).

## Créditos

Proyecto sin fines de lucro, sin material gráfico del editor. Siluetas e iconos de Lorc, Delapouite y Caro Asercion ([game-icons.net](https://game-icons.net/)), CC BY 3.0. Si te gusta, comprá el juego de mesa original.
