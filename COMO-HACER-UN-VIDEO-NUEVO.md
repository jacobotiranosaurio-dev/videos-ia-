# Cómo hacer el próximo video (solo cambian historia, lugar y personajes)

1. **Historia**: crea `historias/<nombre>/` con `guion.md` y `texto.js` (`export const TEXTO = '...'`, palabras fuertes entre `*asteriscos*`).
2. **Voz**: graba o genera el audio y guárdalo como `historias/<nombre>/audio/voz.mp3`.
3. **Tiempos de cada palabra** (Whisper, en local):
   ```
   npx hyperframes transcribe historias/<nombre>/audio/voz.mp3 -d /tmp/tr --model small --language es
   cp /tmp/tr/transcript.json historias/<nombre>/audio/whisper.json
   node motor/alinear.mjs historias/<nombre>/texto.js historias/<nombre>/audio/whisper.json historias/<nombre>/audio/tiempos.json
   ```
4. **Escena**: `cp -r videos/_plantilla videos/<nombre>`, escribe `historias/<nombre>` en `videos/<nombre>/historia.txt`
   y rellena lo marcado con ★ en `escena.js` (lugar, personajes, cámara, luz, efectos). Objetos propios de la historia: en `historias/<nombre>/objetos.js` (ver el del ladrón).
5. **Revisar**: `node motor/fotos.mjs videos/<nombre> 0,2,4,6` (fotos rápidas) y `node motor/video.mjs videos/<nombre> borrador`.
6. **Final**: `node motor/video.mjs videos/<nombre> final` → `videos/<nombre>/renders/final-con-sonido.mp4` (1080×1920).
7. Pega en la descripción el texto de `sonidos/CREDITOS.md`.

Piezas que ya existen: personajes en `personajes/` (Quico, Mina, Don Tacho), lugares en `lugares/` (desván, calle),
motor en `motor/` (ver `motor/README.md`), sonidos en `sonidos/`. Ejemplo completo: `videos/ladron-completo/escena.js`.
