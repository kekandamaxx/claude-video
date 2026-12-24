#!/usr/bin/env bash
# Renders the HyperFrames motion graphics (base drill) to a transparent WebM that Remotion composites.
set -euo pipefail
cd "$(dirname "$0")/../.."; H=hyperframes/base
mkdir -p "$H/vendor" out/.qa public/base/video
cp node_modules/gsap/dist/gsap.min.js "$H/vendor/"
cp node_modules/@fontsource/anton/files/anton-latin-400-normal.woff2 "$H/vendor/anton.woff2"
cp node_modules/@fontsource/montserrat/files/montserrat-latin-800-normal.woff2 "$H/vendor/montserrat-800.woff2"
npx esbuild scripts/base/export_timing.ts --bundle --platform=node --log-level=warning --outfile=out/.qa/export_timing.js && node out/.qa/export_timing.js >/dev/null
npx hyperframes telemetry disable >/dev/null 2>&1 || true
npx hyperframes render "$H" --format webm --fps 30 --crf 18 --workers 3 --quiet -o public/base/video/overlay.webm "$@"
