#!/bin/bash
# Fabrica sonidos 100 % nuestros con FFmpeg (ruido y tonos), sin descargar nada.
# Uso: bash sonidos/fabricar-propios.sh
cd "$(dirname "$0")/propios" || exit 1
f() { ffmpeg -y -loglevel error "$@"; }
# viaje de cámara: ruido rosa que sube y baja, filtrado (un "fiu")
f -f lavfi -i "anoisesrc=color=pink:d=0.45:a=0.9" -af "highpass=f=400,lowpass=f=4500,afade=t=in:d=0.22:curve=qsin,afade=t=out:st=0.22:d=0.23:curve=qsin,aecho=0.6:0.4:25:0.3" -ar 44100 -ac 2 whoosh.wav
# viaje largo (para los cambios de lugar)
f -f lavfi -i "anoisesrc=color=pink:d=0.7:a=0.9" -af "highpass=f=250,lowpass=f=3500,afade=t=in:d=0.4:curve=qsin,afade=t=out:st=0.4:d=0.3:curve=qsin" -ar 44100 -ac 2 whoosh-largo.wav
# grillos de noche (chirridos rápidos a 4,4 kHz en ráfagas)
f -f lavfi -i "aevalsrc='0.12*sin(2*PI*4400*t)*gt(sin(2*PI*28*t),0.2)*gt(sin(2*PI*1.1*t+sin(2*PI*0.13*t)),0.55)|0.12*sin(2*PI*4600*t)*gt(sin(2*PI*31*t),0.2)*gt(sin(2*PI*0.9*t+1.7),0.6)':d=12:s=44100" -af "lowpass=f=7000" grillos.wav
# ronquido suave: ruido marrón grave que entra y sale
f -f lavfi -i "anoisesrc=color=brown:d=0.8:a=0.8" -af "lowpass=f=420,volume='0.9*pow(sin(PI*t/0.8),2)':eval=frame" -ar 44100 -ac 2 ronquido.wav
# golpe de sorpresa: acorde que se apaga + golpe grave
f -f lavfi -i "aevalsrc='0.22*(sin(2*PI*523.25*t)+sin(2*PI*659.25*t)+sin(2*PI*783.99*t)+0.6*sin(2*PI*1046.5*t))*exp(-2.5*t)+0.5*sin(2*PI*70*t)*exp(-9*t)':d=1.4:s=44100" -ac 2 sorpresa.wav
ls -la
