#!/usr/bin/env bash
# 使い方: ./build.sh https://あなたのLPのURL
# LPのURLを差し込んで、KDP入稿用EPUBを作り直す
set -euo pipefail
cd "$(dirname "$0")"
export LANG=C.UTF-8 LC_ALL=C.UTF-8
LP_URL="${1:-}"
if [ -z "$LP_URL" ]; then echo "LPのURLを指定してください: ./build.sh https://..."; exit 1; fi
sed "s#(LPのURL)#(${LP_URL})#g" manuscript.md > .build.md
pandoc .build.md -f markdown-implicit_figures -t epub3 --toc --toc-depth=1 --split-level=1 \
  --css style.css --epub-cover-image cover.jpg -M toc-title=目次 \
  -o sotsugyosei-ga-ooi-kyoshitsu.epub
rm -f .build.md
echo "OK: sotsugyosei-ga-ooi-kyoshitsu.epub（CTAリンク: ${LP_URL}）"
