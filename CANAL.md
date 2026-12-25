# OJO AL DATO — plan de gestión del canal

## Cómo funciona
- **Los Shorts los decide y revisa el usuario.** Claude solo los produce cuando el usuario da las indicaciones.
- Hay una tarea programada diaria (20:13, hora de Madrid) que **no crea vídeos**. Lo que hace:
  1. Revisa las estadísticas en Metricool y actualiza el registro de rendimiento de abajo.
  2. Comprueba que lo programado se publicó y, si algo falló, lo reprograma con el mismo contenido.
  3. Propone 3 ideas de Shorts, con su hook, basadas en los datos, y la mejor hora para publicar al día siguiente.

## Producción (cuando el usuario lo pida)
- Proceso: guion, `data/tts.py` (voz de Liam), `data/music.py`, `src/videos/<id>.tsx`, `./render_all.sh <id>`, push y programación en Metricool.
- Cuota de ElevenLabs (gratuita): unos 3.150 caracteres hasta el 20 de diciembre de 2026, que dan para unos 4 Shorts de ~750 caracteres.
- Horas de publicación: 10 minutos antes del pico de cada día según Metricool.

## Estilo fijo (decidido por el usuario)
- Desde el 22 nov: **sin el cartel superior "OJO AL DATO · …"**. La marca va solo, discreta, dentro del botón final de "Suscríbete" (`FollowCTA`). Para recuperar el cartel en un vídeo concreto: `showBrand: true`.
- Desde el 23 nov: **todo el contenido 70 px más abajo** (escenario `top 370`, subtítulos `top 1260`) para que quede más centrado. Sigue lejos de la zona del nombre de la cuenta.
- Desde el 23 nov: **voz más ágil**. Tras generar la voz se ejecuta `python3 data/tighten.py <id>`, que acorta los silencios largos (máx. ~0,22 s tras punto y ~0,14 s entre palabras) sin regenerar la voz.

## Requisitos
- El repositorio tiene que seguir **público** para que Metricool pueda descargar los MP4 (después los copia a su propio almacenamiento).
- Voz: Liam (ElevenLabs, multilingual v2). Música: generada con `data/music.py`.

## Ideas de temas (propuestas, pendientes de que el usuario las apruebe)
1. Lo que le pasa a tu cuerpo si no duermes durante 11 días (récord real, Randy Gardner)
2. 3 animales que deberían estar extintos pero siguen vivos (celacanto, etc.)
3. El lugar más profundo de la Tierra: qué hay en la fosa de las Marianas
4. 3 experimentos psicológicos que hoy serían ilegales
5. Qué pasaría si la Luna desapareciera esta noche
6. 3 señales de que alguien te miente (según la psicología)
7. El día que el cielo se volvió rojo: el evento Carrington de 1859
8. Las 3 muertes más absurdas de la historia
9. Cuánto tardarías en caer atravesando la Tierra por un túnel
10. 3 trucos psicológicos que usan los supermercados contra ti
11. Así era un día normal en el Antiguo Egipto
12. ¿Qué pasa si caes en un agujero negro?

## Registro de rendimiento
| Publicado | Short | Estado | Views 24 h | Notas |
|---|---|---|---|---|
| 19 nov 20:55 | Lugares prohibidos | ✅ [publicado](https://www.youtube.com/shorts/3oJCUS43G20) | pendiente (Metricool tarda 24-48 h) | primer vídeo del canal |
| 20 nov 09:50 | Envidia | ✅ [publicado](https://www.youtube.com/shorts/baptKWnpFBk) | pendiente | |
| 20 nov 15:50 | Planetas | ✅ [publicado](https://www.youtube.com/shorts/mW3kiJsVdBY) | pendiente | |
| 21 nov 15:50 | Miel (versión subida fuera de esta sesión) | ✅ [publicado](https://www.youtube.com/shorts/D-ZkMa7L5Ug) con aviso: no se pudo subir la miniatura | pendiente | |
| 21 nov 20:55 | Sin humanos | ✅ [publicado](https://www.youtube.com/shorts/qcJyfvip0nk) | pendiente | |
| 22 nov 15:50 | Miel (versión de esta sesión) | ✅ [publicado](https://www.youtube.com/shorts/ywFOAxlQhd4) | pendiente | duplica el tema del 21 nov |
| 22 nov 20:50 | Carteles electorales | ✅ [publicado](https://www.youtube.com/shorts/b5rty9D_6s0) | pendiente | tema de actualidad (elecciones) |
| 23 nov 15:50 | Copa del Rey | ✅ [publicado](https://www.youtube.com/shorts/0gPbO8Ex494) | pendiente | día del sorteo; primer vídeo con silencios recortados |
| 23 nov 20:55 | Voto obligatorio | ✅ [publicado](https://www.youtube.com/shorts/c4IMeGSAVDI) | pendiente | |
| 24 nov 15:50 | Voto en blanco vs nulo | ✅ [publicado](https://www.youtube.com/shorts/HPGsDeADwzA) | pendiente | |
| 24 nov 20:50 | Roma | ✅ [publicado](https://www.youtube.com/shorts/5C_DctHh3yA) | pendiente | |
| 25 nov 15:50 | GTA VI 6 estrellas | ✅ [publicado](https://www.youtube.com/shorts/4xFZkXoN3hw) | pendiente | categoría Gaming |
| 26 nov 15:50 | Congreso vs Senado | ✅ [publicado](https://www.youtube.com/shorts/01MMVsezGlg) | pendiente | |
| 27 nov 15:50 | Google Maps y los atascos (creado fuera de esta sesión) | ✅ [publicado](https://www.youtube.com/shorts/dbtfXUorRG0) | pendiente | categoría Ciencia y tecnología |
| 28 nov 15:50 | Sueldo diputado (versión creada fuera de esta sesión) | ✅ [publicado](https://www.youtube.com/shorts/JU4F20MZf0s) | pendiente | la versión de esta sesión sigue en borrador |
| 29 nov 15:50 | Ley D'Hondt (creado fuera de esta sesión) | ✅ [publicado](https://www.youtube.com/shorts/Xsa-3OXeKNw) | — | día de elecciones |
| 30 nov 15:50 | Curva del olvido (creado fuera de esta sesión) | ✅ [publicado](https://www.youtube.com/shorts/1jI4-jFbRrY) | — | |
| 1 dic 15:50 | ¿Tu perro ve en blanco y negro? (creado fuera de esta sesión) | ✅ [publicado](https://www.youtube.com/shorts/ZLMpu0lk2xU) | — | categoría Mascotas |
| 2 dic 15:50 | Despertarse antes de la alarma (creado fuera de esta sesión) | ✅ [publicado](https://www.youtube.com/shorts/Qzn2a8oUHGA) | — | |
| 3 dic 15:50 | Mover la pierna (creado fuera de esta sesión) | ✅ [publicado](https://www.youtube.com/shorts/ySbdkO-RSnM) | — | |
| 4 dic 15:50 | Tapa del váter levantada (creado fuera de esta sesión) | ✅ [publicado](https://www.youtube.com/shorts/xovE2QX7jgM) | — | |
| 5 dic 15:50 | Quitarse el casco en el espacio (creado fuera de esta sesión) | ✅ [publicado](https://www.youtube.com/shorts/FtTUSThESv0) | — | categoría Ciencia y tecnología |
| 6 dic 15:50 | Mike, el pollo sin cabeza (creado fuera de esta sesión; sustituye a Júpiter, que ya no está programado) | ✅ [publicado](https://www.youtube.com/shorts/g2Lzmg9vfrw) | canal: **12.214 views ese día** (récord) | 🔥 probable primer vídeo viral |
| 7 dic 15:50 → 17:15 | ¿Cómo sabe un ciego que ya está limpio? (creado fuera de esta sesión) | ✅ publicado tras atascarse en «PUBLISHING»; salieron dos copias (Y5FnxRx3mDg y NP0nVOX8u5E) y el usuario borró una | — | primeros comentarios muy positivos (humor) |
| 8 dic 15:50 | Bebé enviado por correo en 1913 (creado fuera de esta sesión) | ✅ [publicado](https://www.youtube.com/shorts/l93s0yHSwyw) | — | |
| 9 dic 15:50 | La Guerra del Cerdo (creado fuera de esta sesión) | ✅ [publicado](https://www.youtube.com/shorts/xRR607FETvs) | — | descripción muy corta, sin hook ni CTA |
| 10 dic 15:50 | Hipo durante 68 años (creado fuera de esta sesión) | ✅ [publicado](https://www.youtube.com/shorts/CISeyIsNKrM) | — | sin categoría de YouTube; adelantado del 13 dic a petición del usuario |
| 12 dic 15:50 | El cerebro de Einstein en una caja de sidra (creado fuera de esta sesión) | ✅ [publicado](https://www.youtube.com/shorts/lHFQgkYspLo) | canal: 3.199 views ese día | |
| 13 dic 15:50 | Astronauta más alto que su gemelo (creado fuera de esta sesión) | ✅ [publicado](https://www.youtube.com/shorts/hiZ0HFhk3GM) | canal: 3.428 views ese día | categoría Ciencia y tecnología; movido del 10 dic a petición del usuario |
| 11 dic 15:50 | ¿Qué pasaría si cayeras en Júpiter? (creado fuera de esta sesión) | ✅ [publicado](https://www.youtube.com/shorts/565-gFqXEWo) | — | categoría Ciencia y tecnología |
| 14 dic 15:50 | El robo de la Mona Lisa (creado fuera de esta sesión) | ✅ [publicado](https://www.youtube.com/shorts/XrgpZjzq8AQ) | — | sin categoría de YouTube |
| 15 dic 15:50 | Juliane Koepcke, cayó 3 km y sobrevivió (creado fuera de esta sesión) | ✅ [publicado](https://www.youtube.com/shorts/ytJunzJYnxs) | — | sin categoría de YouTube |
| 16 dic 15:50 | Phineas Gage (creado fuera de esta sesión; idea de la revisión del 10 dic) | ✅ [publicado](https://www.youtube.com/shorts/AqbeEvtZNQY) | — | sin categoría de YouTube |
| 22 dic 16:00 | El ladrón que entra en las casas para DEJAR cosas (creado fuera de esta sesión) | ✅ [publicado](https://www.youtube.com/shorts/1_BMGhCtHQw) | canal: 1.164 views ese día (de 8 el día antes) | **formato nuevo**: historia inventada y animada (categoría Animación); primer vídeo tras 5 días sin publicar |
| 24 dic 15:50 | Quico: la bombilla que nunca se apaga (creado fuera de esta sesión) | ✅ [publicado](https://www.youtube.com/shorts/FGuxiSBxG1c) | — | segunda historia animada de Quico (serie); categoría Animación |
| 25 dic 15:50 | Quico y Mina: el reloj que va hacia atrás (creado fuera de esta sesión) | ✅ [publicado](https://www.youtube.com/shorts/1ODjUy_kHg0) | — | tercer episodio de la serie de Quico |
| 26 dic 15:50 | ¿Por qué los curas no pueden tener mujer? (creado fuera de esta sesión) | programado | — | vuelve a las curiosidades reales; tema religioso, cuidar el tono neutral en comentarios |
| 27 dic 16:00 | Quico y Mina: el gato que vuelve más gordo (creado fuera de esta sesión) | programado | — | cuarto episodio de Quico |

### Revisiones diarias
- **20 nov:** 3/3 publicaciones correctas. **2 suscriptores** (los primeros del canal). Las visualizaciones por vídeo todavía no han llegado a Metricool. Mejor hora para el sábado 21: 16:00 (y 10:00 como segunda opción).
- **21 nov:** **5 suscriptores** (+3 hoy). Las visualizaciones por vídeo siguen sin llegar a Metricool. Se ha publicado una versión del Short de la miel a las 15:50 que no se programó desde esta sesión, y la versión de esta sesión está programada para el 22 nov a las 15:50: posible duplicado, pendiente de que el usuario decida. Mejor hora para el domingo 22: 16:00.
- **22 nov:** **14 suscriptores** (+9 hoy). Primer dato de visualizaciones del canal en Metricool: **1.214 visualizaciones** el 19 nov (día del primer Short). Las dos versiones de la miel se han publicado (21 y 22 nov). Mejor hora para el lunes 23: 16:00 (ahí ya va Roma a las 15:50).
- **23 nov:** **15 suscriptores**. Visualizaciones del canal según Metricool: **1.214 (19 nov)** y **1.853 (20 nov)**; los días siguientes aún no han llegado. Carteles (22 nov) y Copa (23 nov) publicados sin errores. Mejor hora el martes 24: 16:00 (ahí va el voto en blanco a las 15:50).
- **24 nov:** **16 suscriptores**. Visualizaciones diarias: 1.214 (19) → 1.853 (20) → **2.788 (21 nov)**, con +9 suscriptores ese día: el canal crece cada día. Voto obligatorio y voto en blanco publicados sin errores. Mejor hora el miércoles 25: 16:00 (pico más alto de la semana).
- **25 nov:** **18 suscriptores**. Visualizaciones diarias: 1.214 (19) · 1.853 (20) · 2.788 (21) · **2.585 (22 nov)** → **8.440 en los 4 primeros días**. Roma y GTA VI publicados sin errores. Mejor hora jueves 26: 16:00 (ahí va Congreso vs Senado a las 15:50).
- **26 nov:** **23 suscriptores** (+5 hoy, el mejor día hasta ahora). Visualizaciones: 1.214 (19) · 1.853 (20) · 2.788 (21) · 2.585 (22) · **1.875 (23 nov)** → **10.315 en 5 días**. Congreso vs Senado publicado sin errores. Mejor hora viernes 27: 16:00 (ahí va la curva del olvido a las 15:50).
- **27 nov:** **23 suscriptores**. Visualizaciones: 1.214 · 1.853 · 2.788 · 2.585 · 1.875 · **2.314 (24 nov)** → **12.629 en 6 días** (media ~2.100/día). Google Maps (27 nov) publicado sin errores. Mejor hora sábado 28: 16:00 (ahí va la ley D'Hondt a las 15:50).
- **28 nov:** **23 suscriptores** (sin cambios desde el 26). Metricool sigue sin datos de visualizaciones posteriores al 24 nov. Sueldo de un diputado publicado sin errores. Programado: D'Hondt (dom 29), curva del olvido (lun 30), perros (mar 1). Mejor hora domingo 29: 16:00.
- **2 dic:** **31 suscriptores** (+8 desde el 28 nov). Visualizaciones diarias: 19 nov 1.214 · 20 nov 1.853 · 21 nov 2.788 · 22 nov 2.585 · 23 nov 1.875 · 24 nov 2.314 · 25 nov 1.124 · **26 nov 334** · 27 nov 1.078 · 28 nov 1.075 · 29 nov 1.090 → **17.330 en 11 días**. Tendencia: la primera semana (19-24 nov, media ~2.100/día) fue mejor que la segunda (25-29 nov, media ~940/día). El día más flojo fue el 26 nov (Congreso vs Senado). Hipótesis: el impulso inicial de un canal nuevo se ha estabilizado y los temas electorales muy concretos atraen menos que las curiosidades generales (planetas, prohibidos, envidia, sin humanos). Recomendación: priorizar curiosidades universales y de ciencia cotidiana, y dejar la actualidad para temas muy virales.
- **3 dic:** **32 suscriptores**. Visualizaciones 30 nov: 1.109 (estable en ~1.100/día desde el 27 nov) → **18.439 en 12 días**. Mover la pierna publicado sin errores. Mañana: tapa del váter (15:50).
- **4 dic:** **32 suscriptores**. Visualizaciones 1 dic: **1.562** (+40 % sobre la media de ~1.100 de los días anteriores; ese día salió el vídeo de los perros) → **20.001 visualizaciones en 13 días**. Tapa del váter publicado sin errores. Próximos: espacio (5 y 6 dic), en la línea de Planetas, uno de los temas que mejor funcionaron.
- **5 dic:** **33 suscriptores**. Visualizaciones 2 dic: 1.135 (+3 / -2 suscriptores) → **21.136 en 14 días**. Casco en el espacio publicado sin errores. Mañana: Júpiter (15:50).
- **6 dic:** **34 suscriptores**. Visualizaciones: 2 dic 1.135 · **3 dic 285** (día flojo, igual que el 26 nov) → **21.421 en 15 días**. Pollo sin cabeza publicado sin errores. El vídeo de Júpiter ya no aparece programado. Recomendación: la publicación del 9 dic (Guerra del Cerdo) tiene la descripción muy corta; conviene añadir hook, pregunta y más hashtags como en el resto.
- **7 dic:** **41 suscriptores** (+7 desde el 6 dic, el mayor salto en días). Visualizaciones 4 dic: 1.167 (+3 / -2) → **22.588 en 16 días**. El vídeo del ciego se atascó dos veces en «PUBLISHING» y al final se publicó dos veces (el usuario borró el duplicado); tiene comentarios muy buenos. Conclusión: las **preguntas incómodas del día a día con humor** (tapa del váter, ciego y el papel) y la **historia absurda** (pollo sin cabeza, bebé por correo) son la línea que más suscriptores trae. Si mañana el bebé por correo vuelve a atascarse, reconectar YouTube en Metricool. Mejor hora el martes 8: **16:00** (15:50 ya programado).
- **8 dic:** **46 suscriptores** (+5 hoy, +12 en dos días). Visualizaciones 5 dic: **2.503**, el mejor día desde el 22 nov (ese día salió *quitarse el casco en el espacio*) → **25.091 en 17 días**. El bebé por correo se publicó sin atascos (la conexión YouTube–Metricool funciona). Lo que funciona: **espacio + cuerpo humano** (casco en el espacio, planetas) e **historia absurda/preguntas incómodas**. Programado: Guerra del Cerdo (9), astronauta gemelo (10), Júpiter (11), cerebro de Einstein (12). Mejor hora el miércoles 9: **16:00** (15:50 ya programado).
- **9 dic:** **48 suscriptores** (+2 hoy). 🔥 **Récord: 12.214 visualizaciones el 6 dic** (+8 suscriptores ese día), casi 5 veces el mejor día anterior. Ese día salió **Mike, el pollo sin cabeza** → casi seguro el primer viral del canal. Total: **37.305 visualizaciones en 18 días**. Guerra del Cerdo publicada sin errores. Conclusión: la **historia absurda pero real con un protagonista concreto** (pollo, bebé por correo, cerebro de Einstein, hipo de 68 años) es la línea más fuerte; el usuario ya está programando en esa dirección. Mejor hora jueves 10: **16:00** (15:50 ya programado).
- **10 dic:** **49 suscriptores**. Visualizaciones 7 dic: **8.644** (+5 suscriptores) → el empujón del pollo sin cabeza sigue (6 dic 12.214 · 7 dic 8.644). Total: **45.949 visualizaciones en 19 días**. Hipo de 68 años publicado sin errores. Programado: Júpiter (11), Einstein (12), astronauta (13), Mona Lisa (14). Mejor hora viernes 11: **16:00** (10:00 casi igual); 15:50 ya programado.
- **11 dic:** **51 suscriptores** (+2). Visualizaciones 8 dic: **1.465** (+7 / -5 suscriptores) → el pico del pollo (6-7 dic) se ha apagado y el canal vuelve a su nivel normal, aunque algo por encima (~1.100 antes). Total: **47.414 visualizaciones en 20 días**. Júpiter publicado sin errores. Programado hasta el 16 dic (Einstein, astronauta, Mona Lisa, Juliane, Phineas Gage). Ojo: hipo, Mona Lisa, Juliane y Phineas no llevan categoría de YouTube (recomendado: Educación). Mejor hora sábado 12: **16:00** (15:50 ya programado); el sábado tiene la mitad de actividad que entre semana.
- **12 dic:** **55 suscriptores** (+4 hoy, el mejor día desde el 7 dic). Visualizaciones 9 dic: **2.302** (día de la Guerra del Cerdo, pese a su descripción corta) → **49.716 visualizaciones en 21 días**; mañana se pasan las 50.000. Einstein publicado sin errores. Tendencia: tras el viral del pollo, el suelo del canal ha subido de ~1.100 a ~1.500-2.300 al día. Mejor hora domingo 13: **16:00** (15:50 ya programado).
- **13 dic:** **61 suscriptores** (+6 hoy, el mejor día desde el 7 dic; +12 en 3 días). Visualizaciones 10 dic: 1.207 (día del hipo) → **50.923 visualizaciones en 22 días: superadas las 50.000** 🎉. Astronauta publicado sin errores. Los suscriptores crecen más rápido que nunca aunque las visualizaciones diarias han vuelto a ~1.200-2.300: el catálogo de historias absurdas está convirtiendo mejor. Programado hasta el 16 dic (Mona Lisa, Juliane, Phineas); a partir del 17 dic no hay nada. Mejor hora lunes 14: **16:00** (15:50 ya programado).
- **14 dic:** **63 suscriptores** (+2). Visualizaciones 11 dic: **2.022** (día de Júpiter; +4 suscriptores, 0 bajas) → **52.945 visualizaciones en 23 días**. Mona Lisa publicada sin errores. El espacio sigue rindiendo por encima de la media (Júpiter 2.022, casco 2.503). Quedan programados Juliane (15) y Phineas (16); **del 17 dic en adelante no hay nada**. Mejor hora martes 15: **16:00** (15:50 ya programado).
- **15 dic:** **66 suscriptores** (+3). Visualizaciones 12 dic: **3.199** (día del cerebro de Einstein, +7 suscriptores) → tercer mejor día del canal, tras el pollo (12.214 y 8.644). Total: **56.144 visualizaciones en 24 días**. Juliane publicada sin errores. Confirmado: **historia macabra/absurda con protagonista famoso** (Einstein) y espacio son lo más fuerte. Solo queda Phineas Gage (16 dic); **del 17 dic en adelante no hay nada programado**. Mejor hora miércoles 16: **16:00** (15:50 ya programado).
- **16 dic:** **66 suscriptores** (sin cambios hoy). Visualizaciones 13 dic: **3.428** (día del astronauta gemelo, domingo) → tercer mejor día del canal; dos días seguidos por encima de 3.000 (Einstein 3.199, astronauta 3.428). Total: **59.572 visualizaciones en 25 días**. Phineas Gage publicado sin errores. ⚠️ **No hay nada programado a partir del 17 dic**: primer día sin vídeo desde que empezó el canal. Mejor hora jueves 17: **16:00** (subir a las 15:50).
- **17 dic:** **68 suscriptores** (+2). Visualizaciones 14 dic: **2.513** (día de la Mona Lisa, +4 / -1) → **62.085 visualizaciones en 26 días** (superadas las 60.000). Racha 12-14 dic: 3.199 · 3.428 · 2.513, la mejor semana sin contar el viral del pollo. **Hoy 17 dic no había nada programado en Metricool** (si se subió directamente a YouTube, no aparece aquí) y tampoco hay nada para los próximos días. Mejor hora viernes 18: **16:00** (10:00 casi igual).
- **18 dic:** **68 suscriptores** (sin cambios). Visualizaciones 15 dic: **2.056** (día de Juliane, 0 suscriptores nuevos) → **64.141 visualizaciones en 27 días**. **Segundo día seguido sin publicación en Metricool** (17 y 18 dic) y nada programado hasta el 25 dic; los suscriptores se han frenado (+2 en 3 días frente a +4-6 diarios la semana pasada). Mejor hora sábado 19: **16:00** (10:00 segunda opción).
- **19 dic:** **68 suscriptores** (3 días sin cambios). Visualizaciones 16 dic: **1.239** (día de Phineas Gage, último vídeo publicado) → **65.380 visualizaciones en 28 días**. **Tercer día seguido sin publicar** (17, 18 y 19 dic) y nada programado hasta el 26 dic. Las visualizaciones bajan desde el pico del 13 dic (3.428 → 2.513 → 2.056 → 1.239) y el crecimiento de suscriptores se ha parado. Mejor hora domingo 20: **16:00** (17:00 casi igual).
- **20 dic:** **68 suscriptores** (4 días sin cambios). Visualizaciones 17 dic: **639** (primer día sin vídeo nuevo; la mitad que el día anterior y el peor dato desde el 3 dic) → **66.019 visualizaciones en 29 días**. **Cuarto día seguido sin publicar** (17-20 dic) y nada programado hasta el 27 dic. Dato clave: sin vídeo nuevo, las visualizaciones caen ~50 % al día siguiente. Mejor hora lunes 21: **16:00**.
- **21 dic:** **68 suscriptores** (5 días sin cambios). Visualizaciones 18 dic: **21** (dato anómalo: puede ser incompleto, como el 3 dic o el 26 nov, o el efecto de llevar 2 días sin vídeo nuevo) → **66.040 visualizaciones en 30 días**. **Quinto día seguido sin publicar** (17-21 dic) y nada programado hasta el 28 dic. Mejor hora martes 22: **16:00**.
- **22 dic:** **68 suscriptores** (6 días sin cambios). Visualizaciones: 17 dic 639 · 18 dic 21 · **19 dic 9** → con 3 días sin vídeo el canal se ha quedado casi a cero; se confirma que el alcance depende de publicar a diario. Total: **66.049 en 31 días**. Hoy se ha vuelto a publicar (16:00) con un **formato nuevo, historia inventada animada** ("El ladrón que deja cosas"): habrá que comparar su rendimiento con las curiosidades reales. No hay nada más programado hasta el 29 dic. Mejor hora miércoles 23: **16:00**.
- **23 dic:** **68 suscriptores** (7 días sin cambios). Visualizaciones 20 dic: **10** (19 dic: 9) → el canal sigue prácticamente parado; **66.059 en 32 días**. Los datos del 22 dic (vuelta con el ladrón de Quico) aún no han llegado a Metricool. Hoy 23 dic no hubo vídeo. Programado: **segunda historia de Quico (bombilla), 24 dic 15:50**. Mejor hora jueves 24: 16:00 (Nochebuena: probablemente menos actividad por la tarde-noche, la hora de las 15:50 es buena elección).
- **24 dic:** **70 suscriptores** (+2: primeros nuevos en 8 días, tras volver a publicar con Quico). Visualizaciones 21 dic: 8 → **66.067 en 33 días**; los datos del 22 dic en adelante (vídeos de Quico) aún no han llegado. Bombilla de Quico publicada sin errores. No hay nada programado del 25 al 31 dic. Mejor hora viernes 25 (Navidad): 16:00 (10:00 casi igual).
- **25 dic:** **76 suscriptores** (+6 hoy, el mejor día desde el 13 dic; +8 desde que volvió a publicar). Visualizaciones 22 dic: **1.164** (día del ladrón de Quico) → el canal pasa de 8 a 1.164 en un día al volver a publicar: el formato animado arranca con un dato en la media del canal. Total: **67.231 en 34 días**. Reloj de Quico publicado hoy sin errores. Programado: curas y celibato (26), gato de Quico (27). Mejor hora sábado 26: 16:00 (15:50 ya programado).
