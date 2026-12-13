#!/bin/sh
# Publica el modelo 3D (3d/index.html) en Cloudflare Workers (assets estáticos): https://casa-p20.gamealia.workers.dev
set -e
D=$(mktemp -d); mkdir -p "$D/public"; cp "$(dirname "$0")/3d/index.html" "$D/public/index.html"
cd "$D" && WRANGLER_HIDE_BANNER=true npx wrangler deploy --assets ./public --name casa-p20 --compatibility-date 2026-12-01
