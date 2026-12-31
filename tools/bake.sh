#!/bin/bash
set -e
node tools/decode.cjs
g++ -O3 -ffast-math -fopenmp -march=native -std=c++17 tools/light.cpp -l:libembree4.so.4 -o tmp/baker
tmp/baker bake ${1-48}
node tools/export.cjs lit
echo 'preview 1100 660 2 -1.52 1.54 7.608 10 1 61 1.055' |tmp/baker
convert -size 1100x660 -depth 8 rgb:tmp/preview.raw tmp/render.jpg
