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
