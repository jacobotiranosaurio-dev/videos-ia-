# El motor

Piezas separadas para reutilizarlas en cada video. Para un video nuevo solo cambia `escena.js`
(la historia: qué pasa, adónde mira la cámara, cómo cambia la luz) y, si quieres, el lugar o el personaje.

| Pieza | Archivo | Qué hace |
|---|---|---|
| Personaje (dibujo) | `personajes/personajes.js` | Dibuja a Quico (y a Mina y Don Tacho) con sus caras |
| Personaje (vida) | `motor/personaje.js` | Lo pone en el mundo 3D: cambia de cara con un gesto, parpadea, respira, salta, camina, se mueve al hablar |
| Lugar | `lugares/desvan.js` | El desván: objetos, luces con nombre, ambientes de luz, puntos para la cámara, límites y paredes |
| Cámara | `motor/camara.js` | Viaja de un punto a otro, se acerca despacio en las esperas, no atraviesa paredes y avisa si algo falla |
| Luz | `motor/luz.js` | Cambia el ambiente (calma, misterio, tensión, revelación) a lo largo de la historia |
| Mundo | `motor/mundo.js` | Junta todo y dibuja cualquier segundo del video (siempre igual) |

Herramientas:
- `node motor/fotos.mjs videos/X 0,1.5,3` → fotos rápidas de esos segundos.
- `node motor/video.mjs videos/X borrador` → video 540x960 para revisar (unos 10 s de espera por segundo de video).
- `node motor/video.mjs videos/X final` → video 1080x1920.

Ejemplo de escena: `videos/prueba-motor/escena.js`.

## La voz de verdad (sin conectar nada)
1. Graba o genera el audio de la narración y guárdalo en `historias/<historia>/audio/voz.mp3`.
2. Saca los tiempos de cada palabra con Whisper, en local (no se sube a ningún sitio):
   `npx hyperframes transcribe historias/<historia>/audio/voz.mp3 -d /tmp/tr --model small --language es`
   y copia `/tmp/tr/transcript.json` a `historias/<historia>/audio/whisper.json`.
   (El modelo `ggml-small.bin` vive en `~/.cache/hyperframes/whisper/models/`; si no se descarga solo, bájalo con curl de huggingface.co.)
3. Junta el guion bien escrito con los tiempos: `node motor/alinear.mjs historias/<historia>/texto.js historias/<historia>/audio/whisper.json historias/<historia>/audio/tiempos.json`
   → crea `tiempos.js` (`PALABRAS`), que la escena usa como `letras`. Avisa si la voz se salta o cambia palabras.
4. En la escena: `extraHTML: '<audio id="voz" class="clip" data-start="0" data-track-index="1" data-volume="1" src="historias/audio/voz.mp3"></audio>'`.

## Sonido
- Biblioteca en `sonidos/` (música, efectos Kenney CC0 y efectos propios). Créditos y texto para la descripción: `sonidos/CREDITOS.md`.
- En la escena, `sonido: { voz, musica, ambientes, efectos, viajes }` (ver la cabecera de `motor/mezclar.mjs`). Los "fiu" de los viajes de cámara se ponen solos.
- `node motor/video.mjs videos/X borrador` ya mezcla el sonido al final. Para cambiar solo el sonido: `node motor/mezclar.mjs videos/X borrador` (segundos).

## Planos abiertos (por defecto)

La cámara abre sola los planos cercanos: cualquier parada con `llena` menor de 1,3 se abre un 40 %
(nunca menos de 0,85 m) y el `acercar` de las pausas se limita al 15 %. Así lo que se enseña no llena
toda la pantalla. Si un video necesita la cámara exactamente como dice su plan, pon en la escena
`planosAbiertos: false`.

## Personajes que cambian

En el guion de un personaje:
- `dibujos: [{ t, dibujo: 'minaAbuela' }]` cambia de dibujo (con un rebote), p. ej. para rejuvenecer o engordar.
- `tamanos: [{ t, tam: 0.55, llegar: 0.5 }]` cambia de tamaño (1 = normal), de golpe o poco a poco.

## Letras que evitan objetos

Si los `extras` de un tramo devuelven `animar(t)`, se le puede poner `animar.evitar = t => [{ punto: [x, y, z], alto: 1 }]`
y las letras grandes tampoco taparán esos puntos (bocadillos, carteles…).
