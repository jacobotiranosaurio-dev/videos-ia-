# Indicaciones del dueño del canal (ojo al dato)

- El usuario pide IDEAS PROPIAS además de las 5 de la plantilla y quiere que se hagan. Hazlas SIEMPRE con el estilo
  inicial de la plantilla y siguiendo su CLAUDE.md en todo lo demás (español llano, guion de 20-30 s / ~70 palabras con
  gancho y giro final, el usuario hace la voz en ElevenLabs con la misma voz, subtítulos 1-2 palabras, muñecos de cabeza
  redonda sobre fondos 3D, cámara en movimiento, sonidos anclados a palabras, música CC con crédito en el .txt).
- Cómo se hace una idea propia N (≥ 6):
  1. Guion en «Mis guiones/N - Título.txt» (dáselo al usuario en un bloque para copiar).
  2. Fondos en public/ideas/N/ (nombre.jpg + nombre_prof.png, con variantes -b y -c). Si no hay clave de OpenAI válida,
     copia los fondos de la plantilla que mejor encajen (public/ideas/1-5).
  3. Planos en src/ideas/N.tsx (copia la forma de src/ideas/6.tsx) y regístrala en src/ideas/lista.ts.
  4. Título, texto para subir y tags en PROPIAS de mis-herramientas/propias.py.
  5. Comprueba con «./curiosidades tsc» y con fotogramas sueltos antes de montar; luego «./curiosidades voz N» y
     «./curiosidades montar N».
- No toques herramientas/, instalar/, Guiones/ ni CLAUDE.md (las protege la plantilla). El atajo ./curiosidades (Linux)
  pasa por mis-herramientas/propias.py.
- Publicación: Metricool, marca «ojo al dato» (blogId 8232328, YouTube, Europe/Madrid). Short público, no para niños.

## Dinámica fija (el usuario NO quiere repetirla: aplícala siempre salvo que pida cambios)

Cuando el usuario manda un tema (una captura con Idea / Gancho / Giro final):
1. Escribe el guion (~70 palabras, gancho → datos → giro final, cifras comprobadas) y dáselo en un bloque para copiar,
   recordando usar la misma voz de ElevenLabs. Mientras espera el audio, prepara la idea N siguiente (fondos, planos,
   fotogramas de prueba con tiempos inventados en public/voces/N y BÓRRALOS después), commit y push.
2. Cuando llega el MP3 (en /root/.claude/uploads/…): cópialo a «Pon aquí tu voz», «./curiosidades voz N»,
   «./curiosidades montar N», revisa fotogramas del vídeo final, envíale el .mp4 y el .txt, commit y push.
3. Si pide programarlo: Metricool, marca ojo al dato (blogId 8232328), YouTube Short público, no para niños, a las
   15:50 Europe/Madrid (su hora habitual). Media = URL raw de GitHub del .mp4 (rama claude/adoring-johnson-v4drov).
   Formato del canal: título con gancho + emoji + «#shorts»; descripción = gancho en 1-2 frases con emojis, una pregunta
   al público con 👇, «#shorts #ojoaldato #curiosidades #historia #datoscuriosos» y el crédito de la música del .txt.
   Mira antes getScheduledPosts para no pisar otro vídeo el mismo día.
