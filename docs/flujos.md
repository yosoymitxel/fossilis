# Flujos de Fossilis · 31 dic 2026

**Objetivo:** echar una partida completa, solo contra bots o pasando el móvil, sin montar nada.

**Tareas:** empezar o continuar · cavar y extraer · comprar y montar dinosaurios · consultar sin perder el hilo · cerrar y repetir.

No hay cuentas, así que no aplican registro, acceso ni perfil. La referencia del turno es el reglamento
del juego de mesa: acciones, mercado y laboratorio.

## Recorrido

`npm run prueba` repite esta tabla en un navegador real (500×900 y 1440×900; F13 también a 360×640, 390×844,
768×1024 y 844×390). "Antes" es la versión b489f09.

| Flujo | Esperado | Antes | Gravedad |
|---|---|---|---|
| F1 Empezar de cero | Portada, mesa y tablero | Bien | |
| F2 Nueva con otra guardada | Avisa que la reemplaza | La pisaba en silencio | Media |
| F3 Ver los peones | Siempre | Invisibles con las animaciones apagadas o con movimiento reducido | Crítica |
| F4 Tocar una fosa | Enseña lo que hay y por qué no se puede sacar | Nada; con más de 4 piezas el resto no se veía en ningún sitio | Alta |
| F5 Tocar la loseta vecina | La empujas y ves el coste | Nada; Cavar decía siempre 1 (arcilla 2, piedra 3) | Alta |
| F6 Arrepentirse | Botón Cancelar | Solo la tecla Escape | Alta |
| F7 Linterna | Tres losetas seguidas | Se cortaba tras la primera, y dejándola a medias se usaba sin límite | Alta |
| F8 Pausa | Nadie juega | Los bots seguían | Alta |
| F9 Atrás del teléfono | Cierra lo de encima | Salía del juego | Alta |
| F10 Reglas en partida | Desde la pausa | Solo en la portada | Media |
| F11 Mercado sin querer | Se puede volver | Se perdía la energía | Media |
| F12 Turno sin nada que comprar | Se termina directo | Tres toques obligados | Media |
| F13 Todo cabe | Sin desplazar | Tableta: botón principal tapado. Apaisado: acciones fuera | Alta |
| F14 Final | Desglose, empate compartido, repetir mesa | Acordeón nativo, un ganador arbitrario, nombres perdidos | Media |
| F15 Cuarto martillo | Lo explica | Daba una cuarta habilidad sin ranura | Alta |
| F16 Partida entera por la interfaz | Llega al final | | |
| F17 Extraer con el ratón | Cualquier fosa | Algunas filas no respondían; las flechas de cavar también perdían clics | Crítica |
| F18 Temas claros | Texto legible | Texto oscuro sobre fondo negro | Crítica |
| F19 Tocar un botón apagado | Dice qué falta | Mudo | Alta |
| F20 Mirar mi equipo en el turno del bot | El mío | El del bot, con el título "Tu equipo" | Alta |
| F21 Opciones desde la pausa | Ida y vuelta | Todo en una lista larga, con "Seguir" al fondo | Media |
| F22 Tablero con teclado | Las flechas lo recorren | Solo tabulador, casilla a casilla | Baja |

`npm run prueba:reglas` cubre lo que no se ve: en 240 partidas de bots todos cierran con los mismos turnos. Antes el
turno que agotaba el último depósito se descontaba de la ronda final y siempre alguien jugaba uno menos.

## Fase A · hecha

Todo lo de la tabla. Resultado: 31 de 40 pruebas fallaban antes (más las 6 de F18); ahora pasan las 48.

Además: las pistas aprendidas no se repiten en cada partida (vuelven al encender "Pistas de aprendizaje"), donar un
dinosaurio incompleto pide un segundo toque, y los bonos de habilidad salen en su fila del desglose.

## Fase B · propuesta

- **Dinosaurios en el móvil:** solo cabe uno y medio por pantalla; fichas compactas para comparar los cuatro.
- **Comprar durante las acciones:** la hoja del mercado lo permite y el reglamento no (una herramienta comprada no vale este turno).
- **Pantalla completa:** el primer clic en cualquier sitio la activa, también en PC; dejarla solo en su botón y en el móvil.
- **Cuarto depósito:** el juego lanza un evento extra; el reglamento solo tiene tres.
- **Deshacer** el último movimiento mientras no destape una fosa.

## Fase C · propuesta

- Modelos 3D de polyfork.dev servidos desde el propio juego.
- Primera partida guiada, de un turno.

## Sin comprobar

- El yacimiento 3D con sus modelos y los retratos de Wikipedia: el entorno de pruebas no llega a esos sitios.
- Un teléfono real.
