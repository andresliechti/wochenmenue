#!/bin/sh
set -e
python3 einbau4.py
cd /home/claude/wochenmenue
V=$(grep -o "wm-v[0-9]*" build.py | head -1 | tr -d 'a-z-'); sed -i "s/wm-v$V/wm-v$((V+1))/" build.py
python3 build.py; (cd /home/claude/entwurf/d3 && sh sichern.sh); git add werkzeug bilder build.py index.html sw.js
git -c user.name=Claude -c user.email=noreply@anthropic.com commit -qm "Version $((V+1)): Bilder der Gerichte neu gerechnet"
git pull -q --rebase; git push origin HEAD:main 2>&1 | tail -1
