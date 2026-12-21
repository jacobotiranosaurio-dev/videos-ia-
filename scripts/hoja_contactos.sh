#!/bin/bash
# Uso: hoja_contactos.sh VIDEO.mp4 SALIDA.jpg [imagenes_por_segundo] [columnas]
# Pone muchas imágenes seguidas del video en una sola hoja, con el segundo escrito.
fps=${3:-2}; cols=${4:-10}
dur=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$1")
n=$(python3 -c "import math;print(math.ceil($dur*$fps))"); rows=$(( (n + cols - 1) / cols ))
ffmpeg -v error -y -i "$1" -vf "fps=$fps,scale=180:320,drawtext=text='%{eif\:t/$fps*$fps\:d}.%{eif\:mod(n*10/$fps\,10)\:d}s':x=4:y=4:fontsize=18:fontcolor=yellow:box=1:boxcolor=black@0.7,tile=${cols}x${rows}:padding=2" -frames:v 1 -q:v 3 "$2"
