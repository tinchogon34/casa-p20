#!/bin/sh
# Publica el modelo 3D (3d/index.html) en Cloudflare Pages: https://casa-p20.pages.dev
set -e
D=$(mktemp -d); cp "$(dirname "$0")/3d/index.html" "$D/index.html"
cd "$D" && WRANGLER_HIDE_BANNER=true npx wrangler pages deploy . --project-name casa-p20 --branch main --commit-dirty=true
