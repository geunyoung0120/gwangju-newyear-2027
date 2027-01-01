#!/bin/sh
# tools/views.sh <id> "day:hall:x,z,lx,lz,ly" "night:tree:..."  captures the angles in parallel -> captures/_<id>-views.png
id=$1; shift; f=""
for v in "$@"; do t=${v%%:*}; r=${v#*:}; g=${r%%:*}; c=${r#*:}; node tools/capture.mjs "$id" --no-fps --times "$t" --tag "$g" --cam "$c" | grep -v '^bundle\|clean' & f="$f captures/$id-$t-$g.png"; done; wait
tools/sheet.sh "captures/_$id-views.png" $f
