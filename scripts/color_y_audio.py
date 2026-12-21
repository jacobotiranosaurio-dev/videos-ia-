"""Resumen de color (calidez, brillo, contraste, variedad) y de pausas del audio de cada video.
Uso: python3 -I scripts/color_y_audio.py VIDEO.mp4 ..."""
import subprocess, sys, re
import numpy as np
W, H = 108, 192
for path in sys.argv[1:]:
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-vf", f"fps=2,scale={W}:{H}", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], capture_output=True).stdout
    f = np.frombuffer(raw, np.uint8).reshape(-1, H, W, 3).astype(np.float32)
    y = f @ np.array([0.299, 0.587, 0.114])
    calidez = (f[..., 0] - f[..., 2]).mean(axis=(1, 2))         # >0 cálido, <0 frío
    brillo = y.mean(axis=(1, 2))
    contraste = y.std(axis=(1, 2))
    mx, mn = f.max(-1), f.min(-1)
    sat = ((mx - mn) / (mx + 1e-3)).mean(axis=(1, 2))
    # cuántos "ambientes" de color distintos: agrupa calidez/brillo en cajas
    amb = len(set(zip((calidez // 25).astype(int), (brillo // 40).astype(int))))
    a = subprocess.run(["ffmpeg", "-i", path, "-af", "silencedetect=n=-35dB:d=0.25", "-f", "null", "-"], capture_output=True, text=True).stderr
    sil = [float(x) for x in re.findall(r"silence_duration: ([\d.]+)", a)]
    lu = subprocess.run(["ffmpeg", "-i", path, "-af", "ebur128", "-f", "null", "-"], capture_output=True, text=True).stderr
    I = re.findall(r"I:\s+(-?[\d.]+) LUFS", lu)
    print(f"{path.split('/')[-1]:16s} brillo {brillo.mean():5.0f} contraste {contraste.mean():4.0f} sat {sat.mean():.2f} "
          f"calidez media {calidez.mean():6.1f} (de {calidez.min():.0f} a {calidez.max():.0f}) ambientes {amb:2d} | "
          f"silencios>0.25s: {len(sil)} (max {max(sil) if sil else 0:.2f}s) volumen {I[-1] if I else '?'} LUFS")
