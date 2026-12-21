"""Mide tomas, movimiento de cámara y colores de un video.

Uso: python3 -I scripts/analizar_video.py VIDEO.mp4 SALIDA.json

- Toma 10 imágenes por segundo (a 270x480).
- Corte duro: los colores de la imagen cambian de golpe.
- Viaje rápido: la cámara vuela de un sitio a otro sin cortar (mucho cambio, mismos colores).
- Cámara: entre cada par de imágenes busca cuánto se movió (izquierda/derecha,
  arriba/abajo) y cuánto se acercó o alejó (zoom), probando varias escalas.
- Color: brillo, saturación y colores dominantes de cada toma.
"""
import json, subprocess, sys
import numpy as np
from PIL import Image

FPS = 10
W, H = 270, 480


def leer_frames(path):
    cmd = ["ffmpeg", "-v", "error", "-i", path, "-vf", f"fps={FPS},scale={W}:{H}",
           "-f", "rawvideo", "-pix_fmt", "rgb24", "-"]
    raw = subprocess.run(cmd, capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.uint8).reshape(-1, H, W, 3)


def gris(f):
    return f.astype(np.float32) @ np.array([0.299, 0.587, 0.114], np.float32)


def recorte_centro(img, s):
    """Recorta el centro escalado por s (s>1 = acercarse) y lo vuelve al tamaño base."""
    h, w = img.shape
    ch, cw = int(h * 0.6), int(w * 0.6)  # zona central (evita letras de abajo/bordes)
    sh, sw = int(round(ch / s)), int(round(cw / s))
    y0, x0 = (h - sh) // 2, (w - sw) // 2
    crop = img[y0:y0 + sh, x0:x0 + sw]
    return np.asarray(Image.fromarray(crop).resize((cw, ch), Image.BILINEAR), np.float32)


def fase(a, b):
    """Correlación de fase: devuelve (dy, dx, calidad)."""
    win = np.outer(np.hanning(a.shape[0]), np.hanning(a.shape[1]))
    A = np.fft.fft2((a - a.mean()) * win)
    B = np.fft.fft2((b - b.mean()) * win)
    R = A * np.conj(B)
    R /= np.abs(R) + 1e-6
    r = np.fft.ifft2(R).real
    i = np.unravel_index(np.argmax(r), r.shape)
    dy, dx = [(v if v < n // 2 else v - n) for v, n in zip(i, r.shape)]
    return dy, dx, float(r.max())


ESCALAS = [0.94, 0.96, 0.98, 0.99, 1.0, 1.01, 1.02, 1.04, 1.06]


def movimiento(g0, g1):
    base = recorte_centro(g1, 1.0)
    best = None
    for s in ESCALAS:
        dy, dx, q = fase(recorte_centro(g0, s), base)
        if best is None or q > best[3]:
            best = (s, dy, dx, q)
    return best


def colores(frames):
    img = Image.fromarray(np.concatenate(frames[:: max(1, len(frames) // 6)], axis=1))
    q = img.quantize(5, method=Image.Quantize.MEDIANCUT)
    pal = q.getpalette()[:15]
    cnt = sorted(q.getcolors(), reverse=True)
    out = []
    for n, idx in cnt:
        r, g, b = pal[idx * 3: idx * 3 + 3]
        out.append({"hex": f"#{r:02x}{g:02x}{b:02x}", "parte": round(n / (img.width * img.height), 2)})
    hsv = np.asarray(img.convert("HSV"), np.float32)
    return out, float(hsv[..., 2].mean() / 255), float(hsv[..., 1].mean() / 255)


def hist_dist(a, b):
    h0 = np.histogramdd(a.reshape(-1, 3) // 32, bins=8, range=[(0, 8)] * 3)[0].ravel()
    h1 = np.histogramdd(b.reshape(-1, 3) // 32, bins=8, range=[(0, 8)] * 3)[0].ravel()
    return float(0.5 * np.abs(h0 / h0.sum() - h1 / h1.sum()).sum())


def main(path, salida):
    fr = leer_frames(path)
    g = [gris(f) for f in fr]
    n = len(fr)
    dif = [0.0] + [float(np.abs(g[i] - g[i - 1]).mean()) for i in range(1, n)]
    hd = [0.0] + [hist_dist(fr[i - 1], fr[i]) for i in range(1, n)]
    mov = [None] + [movimiento(g[i - 1], g[i]) for i in range(1, n)]
    # 1) Corte duro: los colores cambian de golpe (en 1-2 imágenes) o la imagen cambia muchísimo.
    cortes = [0]
    for i in range(1, n):
        if (hd[i] > 0.3 or dif[i] > 45) and i - cortes[-1] >= 4:
            cortes.append(i)
    cortes.append(n)
    # 2) Viaje rápido de cámara: varias imágenes seguidas con mucho cambio pero mismos colores.
    rapido = [dif[i] > 15 and hd[i] < 0.25 for i in range(n)]
    viajes, i = [], 0
    while i < n:
        if rapido[i]:
            j = i
            while j < n and rapido[j]:
                j += 1
            if j - i >= 3:
                viajes.append((round(i / FPS, 1), round((j - i) / FPS, 1)))
            i = j
        else:
            i += 1
    # 3) Imagen quieta: casi nada cambia.
    quieto = sum(1 for i in range(1, n) if dif[i] < 3) / max(1, n - 1)
    tomas = []
    for a, b in zip(cortes[:-1], cortes[1:]):
        ms = [mov[k] for k in range(a + 1, b) if mov[k] and mov[k][3] > 0.08]
        zoom = float(np.prod([m[0] for m in ms])) if ms else 1.0
        dur = (b - a) / FPS
        pal, brillo, sat = colores(fr[a:b])
        tomas.append({
            "inicio": round(a / FPS, 1), "dura": round(dur, 1),
            "zoom_total": round(zoom, 2),
            "viajes_rapidos": sum(1 for v in viajes if a / FPS <= v[0] < b / FPS),
            "brillo": round(brillo, 2), "saturacion": round(sat, 2), "colores": pal,
        })
    dur_total = n / FPS
    res = {
        "video": path, "duracion": round(dur_total, 1),
        "cortes_duros": len(tomas) - 1,
        "segundos_entre_cortes": round(dur_total / len(tomas), 2),
        "viajes_rapidos": len(viajes),
        "segundos_entre_cambios_de_plano": round(dur_total / (len(tomas) + len(viajes)), 2),
        "porcentaje_imagen_quieta": round(100 * quieto),
        "brillo_medio": round(float(np.mean([t["brillo"] for t in tomas])), 2),
        "saturacion_media": round(float(np.mean([t["saturacion"] for t in tomas])), 2),
        "viajes": viajes, "tomas": tomas,
    }
    json.dump(res, open(salida, "w"), ensure_ascii=False, indent=1)
    print(path.split("/")[-1], res["duracion"], "s | cortes", res["cortes_duros"], "| viajes", res["viajes_rapidos"],
          "| cambio cada", res["segundos_entre_cambios_de_plano"], "s | quieta", res["porcentaje_imagen_quieta"], "%")


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
