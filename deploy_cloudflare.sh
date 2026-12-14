#!/bin/sh
# Publica el modelo 3D como PWA en Cloudflare Pages: https://casa-p20.pages.dev
set -e
R=$(cd "$(dirname "$0")" && pwd); D=$(mktemp -d)
cp "$R/3d/index.html" "$D/index.html"; cp "$R"/web/* "$D/"
mkdir "$D/visor"; (cd "$R/visor" && cp -r index.html *.js *.css *.pdf lib vistas renders materiales descargas "$D/visor/"); rm -f "$D/visor/verificar.mjs"
cd "$D" && WRANGLER_HIDE_BANNER=true npx wrangler pages deploy . --project-name casa-p20 --branch main --commit-dirty=true
