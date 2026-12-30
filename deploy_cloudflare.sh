#!/bin/sh
# Publica en Cloudflare Pages (https://casa-p20.pages.dev):
#   /      → visor (visor/)
#   /opcion-c/ → variante navegable de cocina integrada
#   /v11/  → modelo 3D v11 como PWA (3d/index.html + web/)
#   /visor/* redirige a la raíz.
set -e
R=$(cd "$(dirname "$0")" && pwd); D=$(mktemp -d); trap 'rm -rf "$D"' EXIT
(cd "$R/visor" && cp -r index.html anterior.html c6b *.js *.css *.pdf lib opcion-c vistas renders materiales descargas "$D/")
mkdir "$D/pa3"; cp "$R"/visor/pa3/*.js "$R"/visor/pa3/*.png "$R"/visor/pa3/*.html "$R"/visor/pa3/*.pdf "$D/pa3/"
cp -r "$R/visor/pa3-anterior" "$D/"
mkdir "$D/laminas"; cp "$R"/vistas-p20/*.jpg "$R"/vistas-p20/*.pdf "$D/laminas/"
mkdir "$D/galeria"; cp -r "$R/visor/galeria/index.html" "$R/visor/galeria/img" "$D/galeria/"
mkdir "$D/v11"; cp "$R/3d/index.html" "$D/v11/index.html"; cp "$R"/web/* "$D/v11/"; rm "$D/v11/sw-raiz.js"
cp "$R/web/sw-raiz.js" "$D/sw.js"
printf '/visor / 301\n/visor/* /:splat 301\n' > "$D/_redirects"
# Preparación local sin publicar, también para comprobaciones sin credenciales.
if [ "${1:-}" = "--build" ]; then trap - EXIT; printf '%s\n' "$D"; exit 0; fi
cd "$D" && WRANGLER_HIDE_BANNER=true npx wrangler pages deploy . --project-name casa-p20 --branch main --commit-dirty=true
