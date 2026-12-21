# Análisis de 7 videos (21 dic 2026)

Cómo se midió:
- `scripts/hoja_contactos.sh`: 2 imágenes por segundo de cada video en una hoja (en `frames/`, no se sube a GitHub).
- `scripts/analizar_video.py`: 10 imágenes por segundo → cortes duros, "viajes" rápidos de cámara, tiempo con la imagen quieta (datos en `datos/analisis/`).
- `scripts/color_y_audio.py`: calidez (rojo − azul), brillo, contraste, saturación, número de "ambientes" de luz, silencios y volumen.
- Voz: **no se pudo medir** (las claves de OpenAI y ElevenLabs guardadas no funcionan). Lo poco que sé de la voz sale de las letras en pantalla.

## Números

| Video | Vistas | Dura | Cambio de plano cada | Imagen quieta | Calidez (min → max) | Brillo / contraste |
|---|---|---|---|---|---|---|
| RC · Job Nobody Wants in Japan | 19 M | 60 s | 1,1 s | 1 % | −126 → 72 (frío y cálido) | 131 / 51 |
| RC · Brain's Secret Idea Zone | 17 M | 39 s | 2,1 s | 10 % | −60 → 101 (frío y cálido) | 65 / 49 |
| RC · Window… Gambling Law | 16 M | 45 s | 2,1 s | 6 % | −56 → 73 (frío y cálido) | 86 / 53 |
| RC · How Painkillers Work | 348 mil | 34 s | 0,9 s | 0 % | −2 → 137 (solo cálido) | 118 / 47 |
| RC · Science Behind Slot Machines | 180 mil | 31 s | 1,3 s | 0 % | 5 → 131 (solo cálido) | 109 / 59 |
| Ricks Shorts · Desert Buys Sand | 7 | 67 s | 2,8 s | 32 % | −85 → 114 | 127 / **38** |
| Story clips · Noon Turned Black | 226 | 58 s | 2,6 s | **49 %** | −10 → 125 | **50 / 29** |

"Cambio de plano" = corte duro o viaje rápido de cámara. Ningún video tiene silencios de más de 0,25 s (Story clips tiene dos): siempre suena algo.

## Lo que vi en las imágenes

**Ricks Clips (los 5, virales y no virales: mismo nivel de producción)**
- Personajes: cabeza blanca redonda enorme, contorno negro, ojos de punto, cuerpo-tubo de color liso, brazos de palito. Caras muy cambiantes (aburrido, sonrisa, ojos en espiral, dientes apretados). Un protagonista por historia, con un detalle propio (pelo, gafas, gorra, camisa estampada, traje con corbata roja).
- Mundo: 3D detallado y lleno de objetos (oficina, salón de pachinko, cocina, casino). Además, **lugares-metáfora**: el cuerpo como una casa con pasillos de alarmas, el sueño como un mar con profundidades, las ideas como un tablero de corcho con hilos rojos, el interior de la tragaperras.
- Luz: siempre hay una fuente que se ve (bombilla colgando, lámparas, neones, ventanas). Charcos de luz cálida contra sombras azules, viñeta oscura en bordes, brillo suave, fondo desenfocado en primeros planos.
- Cámara: casi nunca quieta. Acercamientos lentos mientras habla el personaje y "vuelos" rápidos de un objeto al siguiente en lugar de cortes. Alterna planos muy lejanos (calle de noche, edificio entero) con primerísimos planos (cara que llena la pantalla, botón rojo, papel con la lista).
- Letras: una palabra (a veces 2-3) a la vez, blancas, negrita, borde negro, centradas a ~2/3 de la altura. Tamaño mediano, no gigante. No tapan la cara: cuando la cara está abajo, la letra queda en el pecho.
- Inicio: imagen fuerte desde el primer cuadro (botón FIRE gigante, salón de pachinko brillando, chico bajo un foco).
- Final: vuelve al principio o remata con ironía ("Nobody gambled.", "Career Development Room… forever", "despiertas con la idea, no con las bolas").

**Otros canales (pocas vistas)**
- Desert: luz plana sin sombras, suelos grises vacíos, **sin letras**, planos largos sin moverse (10 s mirando bolas de arena), personajes pequeños en el cuadro.
- Noon: personajes 3D de bloques (no planos), muy oscuro y apagado, **frases enteras en letra diminuta**, la misma toma de lejos durante 10 s, final que se apaga sin remate.

## Frases de arranque (leídas de las letras)

- 19 M: "It's almost impossible to get fired in Japan… but companies found something way worse."
- 17 M: "If you fall asleep holding two steel balls, you might wake up a genius."
- 16 M: "Gambling is illegal in Japan. But there's gambling on almost every street."
- 348 mil: "How do painkillers know where the pain is?"
- 180 mil: "You watched jackpot symbols land… the third stopped one short."
- 7: (sin voz en letras; dos obreros de pie)
- 226: "Imagine if you woke up on a sunny spring morning and by lunchtime the sky turned black."
