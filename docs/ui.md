# Botones, menús y opciones · 31 dic 2026

Revisión de las 22 pantallas en los cuatro temas, en celular (390×844) y PC (1440×900). `npm run prueba:ui` la repite:
mide tamaño al tocar, letra, contraste, nombre para lectores de pantalla y botones apagados. Con `DETALLE=1` lista cada caso.

| | Antes (4d1c577) | Ahora |
|---|---|---|
| Letra menor de 12 px | 1.402 | 0 |
| Contraste bajo | 1.170 | 0 |
| Botones de menos de 44 px | 117 | 0 |
| Apagados ilegibles | 48 | 0 |
| Botones sin nombre | 24 | 0 |

Cada caso cuenta una vez por pantalla, tema y tamaño. "Antes" son 21 pantallas: las opciones de la pausa aún no tenían hoja propia.

## Qué estaba mal

**Grave**

1. En el mercado y el laboratorio, el botón destacado era "No comprar" o "Terminar turno". Ahora destaca lo que queda por hacer, y pasar de fase abre su hoja.
2. Los botones apagados no decían por qué. Ahora, al tocarlos, lo dicen; el mercado avisa si faltan fragmentos.
3. En el turno del bot, "Tu equipo" enseñaba el del bot. Con una sola persona en la mesa, siempre es el suyo.
4. Marcador: las características con menos de 3 no se leían (1,3:1). Pausa: iconos oscuros sobre oscuro.
5. Temas claros: gris de 3,9:1 y acento de 1,7:1 como letra. Cada sala tiene ahora su versión legible.
6. Dinosaurios: entraba una carta y un hueco vacío por pantalla de celular. Ahora se ven tres, con la silueta mientras no hay foto.
7. Los globos de aviso flotaban entre dos pestañas.

**Medio**

8. "Vale", "Usar", "Comprar", las losetas de la linterna y quitar jugador medían menos de 44 px.
9. Pausa larga, con "Seguir" y "Salir" escondidos al fondo. Ahora cabe entera y las opciones tienen su hoja.
10. "Persona / Bot" era un botón que no decía que se podía cambiar. Ahora se ven las dos opciones.
11. Las fases de la cabecera parecían botones. Ahora son pasos.
12. "Vitrina" y "Gabinete" eran el mismo tema con dos nombres: queda Gabinete.
13. Cinco maneras distintas de hundirse al pulsar, y el hover pegado en táctil.

**Leve**

14. Registro agrupado por turno, codazo dentro de su carta, plurales, "paleóntólogo".
15. Títulos en orden, menús con nombre, flechas del teclado en el tablero, foco visible en los temas claros.

## De dónde salen las soluciones

Repos con estrella de Mitxel. Se usaron ideas y tiempos, sin copiar código ni sumar dependencias.

| Repo | Para qué |
|---|---|
| Jakubantalik/transitions.dev | Pulsación, hover solo con ratón, ficha deslizante de `Segmentos`, salidas más cortas que las entradas |
| GoogleChrome/modern-web-guidance | Orden de títulos, nombre de los menús, hojas que no arrastran el fondo |
| miqdadbadjuber/anti-slop | 44×44, jerarquía, apagado con `not-allowed` |
| DietrichGebert/ponytail | Una regla de `button` en lugar de repetir estados en cada componente |

## Sin comprobar

Celular real, lector de pantalla real y las fotos de los dinosaurios (Wikipedia está cerrada en el entorno de pruebas).

Capturas de antes y después en `docs/evidencia/ui/`.
