#!/bin/zsh
set -e
cd "${0:A:h}"
export PATH="/opt/homebrew/bin:/usr/local/bin:$PATH"
if ! command -v node >/dev/null; then
  echo 'Zainstaluj Node.js 20 lub nowszy i uruchom ponownie.'
  exit 1
fi
if [[ ! -f node_modules/three/build/three.module.min.js || ! -d node_modules/@fontsource-variable/space-grotesk ]]; then
  npm ci --no-audit --no-fund --ignore-scripts
fi
exec node megabase/server.js --open
