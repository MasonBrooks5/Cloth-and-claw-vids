#!/usr/bin/env bash
# Verifies (and installs if missing) everything the image pipeline needs.
# Safe to run repeatedly. See IMAGE_PIPELINE.md.
set -euo pipefail
cd "$(dirname "$0")/../.."

# Cloud container: route Python TLS through the agent proxy CA when present.
if [ -f /root/.ccr/ca-bundle.crt ]; then export SSL_CERT_FILE=/root/.ccr/ca-bundle.crt; fi

command -v ffmpeg >/dev/null || { echo "ffmpeg missing: apt-get install -y ffmpeg"; exit 1; }
python3 -c "import edge_tts" 2>/dev/null || pip install -q edge-tts
[ -d node_modules/@remotion/captions ] || npm install

# Synthesize the shared SFX library once.
SFX=public/audio/sfx
mkdir -p "$SFX"
[ -f "$SFX/whoosh.wav" ] || ffmpeg -v error -y -f lavfi -i "anoisesrc=d=0.35:c=pink:a=0.7" -af "highpass=f=400,lowpass=f=6000,afade=t=in:d=0.15,afade=t=out:st=0.18:d=0.17,volume=0.8" "$SFX/whoosh.wav"
[ -f "$SFX/thud.wav" ] || ffmpeg -v error -y -f lavfi -i "sine=frequency=55:duration=0.45" -f lavfi -i "anoisesrc=d=0.06:c=brown:a=0.8" -filter_complex "[0][1]amix=inputs=2:normalize=0,afade=t=out:st=0.04:d=0.4,volume=1.2" "$SFX/thud.wav"
[ -f "$SFX/ding.wav" ] || ffmpeg -v error -y -f lavfi -i "sine=frequency=1568:duration=0.7" -f lavfi -i "sine=frequency=2349:duration=0.5" -filter_complex "[1]volume=0.4[b];[0][b]amix=inputs=2:normalize=0,afade=t=out:st=0.05:d=0.65,volume=0.6" "$SFX/ding.wav"
[ -f "$SFX/pop.wav" ] || ffmpeg -v error -y -f lavfi -i "sine=frequency=700:duration=0.1" -af "asetrate=44100*1.7,aresample=44100,afade=t=out:st=0.02:d=0.08,volume=0.7" "$SFX/pop.wav"

echo "ffmpeg:   $(ffmpeg -version | head -1 | cut -d' ' -f3)"
echo "edge-tts: $(python3 -m edge_tts --version)"
echo "remotion: $(node -p "require('./node_modules/remotion/package.json').version")"
echo "captions: $(node -p "require('./node_modules/@remotion/captions/package.json').version")"
echo "sfx:      $(ls $SFX | tr '\n' ' ')"
echo "Image pipeline ready."
