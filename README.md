# Fossilis

Adaptación web del juego de mesa Fossilis. Tablero 5x5 por semilla, excavación con
empuje de losetas, fósiles, laboratorio, mercado, eventos y bots.

El juego publicado (`index.html`) va precompilado: un solo `juego.js`, CSS estático y
librerías en `vendor/`. La fuente sigue siendo HTML, CSS y módulos JSX sin framework;
`desarrollo.html` los compila en el navegador para editar sin build.

## Jugar en local

Una vez: `npm install`.

Doble clic en `servir.cmd` (compila y sirve) o:

```
npm run build
npx -y http-server -p 8123 -c-1 .
```

Abrir `http://localhost:8123/` (versión rápida) o `http://localhost:8123/desarrollo.html`
(cargador con Babel, útil mientras se edita `src/`).

## Compilar

`npm run build` genera `juego.js` y `estilos/app.css` desde `src/` y `estilos/`. Hay que
repetirlo tras tocar módulos, clases de Tailwind o `tailwind.config.js`. La lista de
módulos y su orden viven en `desarrollo.html`.


## Probar

`npm run prueba:ui` mide botones, menús y opciones (ver `docs/ui.md`). `npm run prueba:reglas` juega 240 partidas de bots sin navegador. `npm run prueba:flujos` recorre el juego a tamaño de
celular y de PC (una vez: `npx playwright install chromium`). La tabla de flujos está en `docs/flujos.md`.

## Pantallas

Portada con diorama 3D del yacimiento (modelos de polyfork.dev; si no hay red queda la ilustración
SVG), preparación de la mesa con nombres y bots por asiento, opciones (volumen, ambiente,
animaciones, escenas intermedias, ritmo de bots, pistas, tema) y escenas intermedias: apertura,
evento, esqueleto completo, relevo entre personas, última ronda y cierre.

## Temas

El tema se elige en el menú (`Tema · Elegir`) y en la pausa. **Gabinete** es el
tema oscuro por defecto; **Modular**, **Libreta** y **Sección** visten toda la app
con una sola sala.

## Documentación

- `DESIGN.md`: dirección visual y reglas de las salas.
- `CAMBIOS.md`: registro de cambios de las fases.
- `docs/ARQUITECTURA.md`: carga, módulos y deuda viva.
- `docs/evidencia/`: capturas de verificación.

## Estado

Juego jugable de principio a fin. Ajustes y partida en curso se guardan en este
dispositivo (`localStorage`); la portada ofrece continuar.
