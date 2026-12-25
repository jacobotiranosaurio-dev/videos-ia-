# Ojo al Dato — preferencias del canal (leer SIEMPRE antes de hacer un vídeo)

Canal de YouTube Shorts "Ojo al Dato" (Metricool, marca 8232328, zona Europe/Madrid). Vídeos de ~1 min, 1080×1920, Remotion.

## Flujo de trabajo
1. Investigar y **verificar los datos** (con fuentes); no afirmar nada que no se pueda respaldar. Matizar lo dudoso.
2. Pasar el **guion en el chat como texto normal** (no en bloque de código), números escritos en letra para la voz.
3. El usuario genera la voz de **Dan (eleven_v4)** en la web de ElevenLabs y pasa el MP3 (a veces con cambios en el texto).
4. Transcribir con ElevenLabs Scribe (`/v1/speech-to-text`, 0 créditos) → `src/vXX/words.json`; las escenas se anclan a palabras con `makeWordClock`.
5. Montar, revisar fotogramas, renderizar, normalizar a -14 LUFS, commit + push, y programar en Metricool cuando lo pida.
- **No gastar créditos de ElevenLabs** salvo que lo pida (TTS solo si lo pide explícitamente).

## Estilo visual (referencias: vídeos de curiosidades 2D animados)
- 2D cuidado, colores llamativos, todo siempre en movimiento, una escena por dato, números resaltados.
- **Personajes SIEMPRE de cuerpo entero** (nada de cabezas sueltas o personajes cortados) y **bien dibujados**: cada pieza con contorno propio (brazo = manga + antebrazo + mano), nada que asome por debajo de la ropa; revisar personajes con zoom antes de entregar. Reutilizar `StandingPerson` (src/lib/bath.tsx).
- Nada se puede salir de la pantalla ni quedar cortado (carteles, personajes, textos) → revisar fotogramas.
- **Los subtítulos no pueden tapar a los personajes** (zona de subtítulos ≈ y 280–560: personajes y carteles por debajo).
- **Nada de carteles fugaces**: un cartel debe verse al menos ~2 s; si dura menos, quitarlo o fusionarlo con el siguiente (cambiar el texto del mismo cartel).
- El primer fotograma debe mostrar ya el gancho visual (sin fundido de entrada en la escena 1).
- Subtítulos grandes arriba (y≈300), palabra clave en amarillo, fuera de las zonas de botones.
- Sin logos ni arte de marcas reales; personajes genéricos; partidos ficticios y colores neutros en temas políticos.

## Audio
- Música de fondo suave: ~0,10 con voz.
- **Efectos realistas de ambiente (cisterna, alarmas…) a volumen bajo** (~0,10–0,15); que nunca tapen la voz.
- Voz de Dan tal cual la pasa el usuario (sin recortar silencios). Si se genera aquí con Liam: velocidad 1,05 y recorte suave de silencios (0,15 s gancho / 0,25 s resto).

## Guiones
- Gancho fuerte en la 1ª frase; si el usuario da una frase de inicio, usarla literal.
- Giro a mitad de vídeo, consejo accionable, CTA conectado al tema (compartir con un amigo / pregunta fácil de responder).
- Terminar en "sígueme" (o como lo grabe el usuario).

## Publicación
- Hora: la mejor de Metricool para ese día (normalmente pico 16:00 → programar 15:50). Un vídeo al día, sin solapar.
- Subir el MP4 por URL raw de GitHub fijada al commit.

## Correcciones que ya me ha pedido el usuario (no repetirlas)
- Vídeo 01: Liam dejaba pausas largas → recortar silencios de forma SUTIL (sin acelerar la voz).
- Vídeo 04: usar LITERAL la frase de inicio que da el usuario; si el título promete "en X segundos", cumplirlo (cronómetro real).
- Vídeo 05: si el vídeo pasa de ~60 s, recortar bloques secundarios (sin gastar créditos) y terminar en "sígueme".
- Vídeo 07: quitar partes que aburren (p. ej. historia de un libro/mito); ir al grano con frases cortas.
- Vídeo 09: efectos realistas (cisterna) MUY bajos (~0,10–0,14); música un pelín más baja; personajes de cuerpo entero y bien dibujados (nada que asome bajo la ropa).
- Vídeo 10: los subtítulos no pueden tapar personajes (bajar personajes/planetas); quitar carteles que duran muy poco (ej. "una bola gigante de gas"); si una palabra suena rara (ej. "spoiler"), el usuario genera SOLO esa palabra en ElevenLabs (~8 créditos) y yo la empalmo: igualar volumen, fundidos de 12 ms y re-transcribir con Scribe.
- Al escribir guiones, poner palabras extranjeras como se pronuncian en español (ej. "espóiler") para que Dan no las diga raro.
- Vídeo 15: los carteles NO repiten la frase de la voz (eso ya lo ponen los subtítulos): carteles cortos tipo título (2–3 palabras, p. ej. "🥇 LA PRIMERA", "⚠️ CAOS DE MULTAS") o un dato extra que no se diga.
- Si el audio del usuario no trae CTA, añadir una tarjeta final corta sin voz con la pregunta + suscribirse (y avisarle).
