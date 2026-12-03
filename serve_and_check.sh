#!/usr/bin/env bash
# Serve the explainer locally, run the browser check, and capture the secret-mission screenshots into docs/.
set -euo pipefail
cd "$(dirname "$0")"; PORT=${PORT:-$(python3 -c "import socket;s=socket.socket();s.bind(('127.0.0.1',0));print(s.getsockname()[1])")}
python3 -m http.server $PORT --bind 127.0.0.1 >/dev/null 2>&1 & S=$!; trap "kill $S" EXIT; sleep 1
node check.mjs http://127.0.0.1:$PORT/
mkdir -p docs && node shoot.mjs http://127.0.0.1:$PORT/ docs/ >/dev/null && ls docs/*.png
