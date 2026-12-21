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
