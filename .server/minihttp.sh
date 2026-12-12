#!/system/bin/sh
# Minimal static HTTP responder for local preview (toybox nc -L).
ROOT=/storage/emulated/0/mausa
IFS= read -r first
set -- $first
TARGET=$2
while IFS= read -r hline; do
  [ -z "$hline" ] && break
done
T=${TARGET%%\?*}
case "$T" in
  ""|"/") F="$ROOT/index.html";;
  *) T=${T#/}; F="$ROOT/$T";;
esac
case "$F" in *".."*) F="";; esac
echo "[$(date +%H:%M:%S)] $TARGET -> $F" >> /storage/emulated/0/mausa/.harness/bg/http-debug.log
if [ -z "$F" ] || [ ! -f "$F" ]; then
  printf 'HTTP/1.1 404 Not Found\r\nContent-Type: text/plain\r\nContent-Length: 9\r\nConnection: close\r\n\r\nNot Found'
  exit 0
fi
case "$F" in
  *.html) CT="text/html; charset=utf-8";;
  *.css) CT="text/css; charset=utf-8";;
  *.js) CT="application/javascript; charset=utf-8";;
  *.svg) CT="image/svg+xml";;
  *.json) CT="application/json";;
  *.png) CT="image/png";;
  *.jpg|*.jpeg) CT="image/jpeg";;
  *.ico) CT="image/x-icon";;
  *.woff2) CT="font/woff2";;
  *.ttf) CT="font/ttf";;
  *.mp3) CT="audio/mpeg";;
  *) CT="application/octet-stream";;
esac
SZ=$(wc -c < "$F")
printf 'HTTP/1.1 200 OK\r\nContent-Type: %s\r\nContent-Length: %s\r\nConnection: close\r\n\r\n' "$CT" "$SZ"
cat "$F"
