#!/bin/bash
# Uso: transcribir.sh VIDEO.mp4 SALIDA.json
# Pasa la voz a texto con el segundo en que empieza y termina cada palabra (ElevenLabs Scribe).
tmp=$(mktemp --suffix=.mp3)
ffmpeg -v error -y -i "$1" -vn -ac 1 -ar 16000 -b:a 48k "$tmp"
curl -s https://api.elevenlabs.io/v1/speech-to-text -H "xi-api-key: x" \
  -F file=@"$tmp" -F model_id=scribe_v1 -F timestamps_granularity=word -F tag_audio_events=true > "$2"
rm -f "$tmp"
