#!/bin/sh
# トップの3D（assets/hero3d.js）を作り直す。three は 0.180.0（リール用 _3d フォルダのものを使う）
# 使い方: sh src/hero3d/build.sh
cd "$(dirname "$0")" || exit 1
W="/Users/kentytimes.com/SNSの作業スペース/けと｜医学生マイラー"
ESBUILD="$W/mile-calculator/node_modules/.bin/esbuild"
NODE_PATH="$W/instagram-design/reels/_3d/node_modules" "$ESBUILD" main.js --bundle --minify --format=iife --target=es2020 \
  --legal-comments=eof --outfile=../../assets/hero3d.js
