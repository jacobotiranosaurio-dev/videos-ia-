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
