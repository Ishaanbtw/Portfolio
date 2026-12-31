#!/bin/bash
# records the Punch web app in the real Mac fonts. usage: SITE=/path/to/worktree ./run.sh
cd "$(dirname "$0")"; export SITE; [ -d node_modules/puppeteer-core ] || PUPPETEER_SKIP_DOWNLOAD=1 npm i --no-save puppeteer-core >/dev/null 2>&1
FF=$(command -v ffmpeg || true); if [ -z "$FF" ]; then [ -x node_modules/ffmpeg-static/ffmpeg ] || npm i --no-save ffmpeg-static >/dev/null 2>&1; FF=node_modules/ffmpeg-static/ffmpeg; fi; "$FF" -version | head -1 || exit 1
python3 serve.py & S=$!; trap "kill $S" EXIT; sleep 1; curl -sI http://localhost:8124/punch-app | head -1
node map.js; node pay.js; ls out/shots | wc -l
node flows.js
for k in payday sip ask uber onboard; do "$FF" -y -v error -framerate 60 -i out/r_$k/%05d.jpg -c:v libx264 -preset medium -crf 11 -pix_fmt yuv444p out/$k.mp4 && cp out/r_$k.json out/$k.json; done
rm -rf out/r_*; du -sh out; ls -la out; echo RUNDONE
