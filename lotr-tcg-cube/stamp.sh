#!/bin/bash
# Gives every script and stylesheet in index.html the hash of its content (?v=...). Run it after changing one of them.
# "./stamp.sh check" changes nothing and fails if one is out of step.
cd "$(dirname "$0")" || exit 1
new=$(cat index.html)
for f in *.js *.css; do
  new=$(sed -E "s#(src|href)=\"${f//./\\.}(\?v=[0-9a-f]*)?\"#\1=\"$f?v=$(sha256sum "$f" | cut -c1-10)\"#" <<<"$new")
done
if [ "$1" = check ]; then [ "$new" = "$(cat index.html)" ] || { echo "index.html is out of step: run ./stamp.sh"; exit 1; }; echo "in step"; exit; fi
printf '%s\n' "$new" > index.html
