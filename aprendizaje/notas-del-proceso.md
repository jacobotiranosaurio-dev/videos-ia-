# Notas del proceso

## Prompt 1 · Investigación (21 dic 2026)
- YouTube bloquea las descargas desde la nube ("no eres un robot"). Lo que funcionó: bajar los Shorts en el móvil con cobalt.tools y subirlos a GitHub desde el navegador (hay que iniciar sesión).
- GitHub en el navegador no acepta archivos de más de 25 MB. En cobalt, elegir calidad 720 para que quepan.
- Los videos se subieron a la rama `main`; se copian desde ahí a `investigacion/videos/` (esa carpeta no se sube a GitHub).
- Las claves de OpenAI y ElevenLabs guardadas en el entorno no funcionan: hay que volver a guardarlas antes del paso de voz.
- Mirar las imágenes además de medir: el programa confundía los "vuelos" rápidos de cámara con cortes hasta que comparé con la hoja de contactos.

## Decisión sobre la voz
- No se conecta ElevenLabs ni OpenAI. Claude escribe el guion; el usuario graba o genera el audio por su cuenta y sube el archivo.
- Con el audio y el guion, el segundo de cada palabra se saca del propio archivo (para letras y cámara), sin servicios externos.
- La voz de los videos de referencia queda sin medir.

## Escena de 15 s · "El ladrón que dejaba cosas" (v1 → v2)
Medido con los mismos scripts que los vídeos de referencia:

| | v1 | v2 | Ricks Clips virales |
|---|---|---|---|
| Cambio de plano cada | 2,5 s | ~0,9 s (cortes) / 0,6 s (cortes+viajes) | 1,1–2,1 s |
| Imagen quieta | 74 % | 15 % | 1–10 % |
| Brillo / contraste | 54 / 39 | 64 / 52 | 65–131 / ~50 |
| Saturación | 0,79 | 0,67 | ~0,45–0,52 |

Qué se corrigió y por qué:
- Gancho: la v1 empezaba con una calle vacía; la v2 empieza con la cara de Quico (los virales abren con un personaje o el objeto clave).
- Cámara: viajes de 0,3–0,5 s en cada palabra clave, alternando lejos/muy cerca y llenando la pantalla con paraguas, reloj y notas.
- Objetos que "aparecen de golpe" cuando la voz los nombra.
- Luz que cambia con la historia (noche → misterio; luna → bombilla → tensión → revelación).
- Letras: en primeros planos la cara ocupaba todo el centro y las letras la tapaban; ahora buscan hueco encima o debajo de la cara.
- Pendiente: la v2 va un poco más rápida que la referencia y está más saturada; el desván sigue muy naranja. Ajustar con la voz real.

## Video completo · "El ladrón que dejaba cosas" (54,8 s)
**Qué te gustó** (lo que aprobaste a la primera):
- La versión 2 de la escena (gancho con la cara de Quico, viajes rápidos, objetos que aparecen, luz que cambia).
- El guion de 15 frases cortas con remate que repite la primera frase: lo grabaste tal cual, sin cambios.
- El borrador con voz, música y efectos: lo diste por bueno sin pedir cambios.

**Qué no funcionó (y lo arreglé antes de enseñártelo)**:
- Con la bombilla justo encima de la mesa, los primeros planos de la mesa salían blancos → ambientes de luz más bajos solo para esos planos (`AMBIENTES_MESA`) y los objetos un poco lejos de la bombilla.
- En los primeros planos, las letras tapaban la cara → ahora buscan hueco encima o debajo de la cabeza.
- Varias tomas quietas de 2-3 s (fotos, calle vacía, desván de lejos) → una parada de cámara más en cada una. Quieta: 27 % → 20 %.
- La descarga del modelo de Whisper y la de Kenney fallaban con sus propios programas → se bajaron con curl y con el navegador.

**Por qué**:
- La voz real (ElevenLabs, voz "Dan", la generaste tú) mandó en los tiempos: cada viaje de cámara cae en su palabra gracias a Whisper + `motor/alinear.mjs`.
- El sonido se mezcla aparte (`motor/mezclar.mjs`) para poder cambiarlo sin volver a dibujar el video.

**Pendiente para el próximo**:
- Aún más movimiento (la referencia está por debajo del 10 % de imagen quieta).
- Colores algo más suaves (saturación 0,68 frente a ~0,5 de los virales) y un desván menos naranja.
- Escuchar con cascos el volumen de los efectos y decirme si alguno molesta.
- Historias 2 (bombilla) y 3 (isla) de `historias/ronda-1.md`.

## Videos 2, 3 y 4 (bombilla, reloj, gato) — lo que el dueño del canal pidió

- **Historias que se entiendan solas.** En el reloj no le gustó que la historia dependiera de otro video
  ("ahora el ladrón del pueblo es él"). Regla: cada video se entiende sin haber visto los demás.
- **Le gustó la idea, no el desarrollo.** Del primer guion del reloj se quedó solo con la idea
  (el reloj va hacia atrás y Mina rejuvenece) y pidió otra historia. Por qué: el desarrollo era lento y tierno;
  la versión buena tiene misterio (la lupa, la huella) y un remate gracioso ("por tercera vez").
- **Planos menos apretados.** En el gato dijo que a veces la cámara se acerca tanto que lo que se enseña
  (el tablero, la cara de Quico…) llena la pantalla y no se aprecia. Por qué: en el móvil hace falta ver
  la cosa entera y un poco de lo que la rodea para entenderla en un segundo.
  Arreglo, ya en el motor (motor/camara.js, "abiertos"): los planos cercanos se abren un 40 %
  (nunca menos de 0,85 m de alto) y en las pausas la cámara se acerca como mucho un 15 %.
  Los videos anteriores llevan planosAbiertos: false para quedarse como se publicaron.
- **Publicar:** quiere que se suban directamente cuando dice "ok", a la hora que diga o a la mejor hora
  según Metricool (16:00 los martes y los domingos).
- Cosas nuevas del motor en estos videos: un personaje puede cambiar de dibujo y de tamaño a mitad de escena
  (Mina rejuvenece, el gato engorda) y las letras grandes evitan también los bocadillos (extras: animar.evitar).
