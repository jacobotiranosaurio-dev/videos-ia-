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
