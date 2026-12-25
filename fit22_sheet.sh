#!/usr/bin/env bash
# Compose a contact sheet from six full-body Cycles renders.
# bash fit22_sheet.sh /tmp/fit22 /tmp/South_Port_Fittings_V22.jpg
set -euo pipefail
src="$1"
dst="$2"
tmpdir=$(mktemp -d)
trap 'rm -rf "$tmpdir"' EXIT
font=$(fc-match -f '%{file}' 'Inter:style=Bold')
mono=$(fc-match -f '%{file}' 'DejaVu Sans Mono')
title=$(fc-match -f '%{file}' 'Barlow Condensed:style=Bold')
ink='#10181d'
muted='#9fb5bc'
gold='#ebad60'
names=('Claudia Moss' 'Simon Wardell' 'Anika Perera' 'Walter Dean' 'Mateo Solis' 'Grace Ito')
roles=('DRIVERS’ DELEGATE' 'HOTEL DISPATCHER' 'FLIGHT MEDIC' 'KITCHEN FOREMAN' 'RELAY TECHNICIAN' 'FORECAST PRODUCER')
for i in 0 1 2 3 4 5; do
  file=$(printf '%s_%d.png' "$src" "$i")
  convert "$file" -filter Lanczos -resize '280x448!' -background "$ink" -gravity north -extent 280x536 \
    -gravity northwest -fill "$gold" -font "$mono" -pointsize 16 -annotate +2+465 "0$((i+1))" \
    -font "$font" -pointsize 22 -fill '#eae8df' -annotate +35+460 "${names[$i]}" \
    -font "$mono" -pointsize 14 -fill "$muted" -annotate +36+495 "${roles[$i]}" "$tmpdir/$i.png"
done
montage "$tmpdir"/[0-5].png -tile 6x1 -geometry +5+0 -background "$ink" "$tmpdir/row.png"
convert "$tmpdir/row.png" -gravity north -background "$ink" -splice 0x108 -gravity center -extent 1800x680 \
  -gravity northwest -font "$title" -pointsize 58 -fill '#eeeadf' -annotate +34+21 'SOUTH PORT' \
  -font "$mono" -pointsize 19 -fill "$gold" -annotate +310+49 'THE EBB LINE   /   WARDROBE SESSION   /   22' \
  -gravity northeast -fill "$muted" -pointsize 17 -annotate +37+50 'BLENDER   /   CYCLES      01 — 06' \
  -strip -sampling-factor 4:4:4 -quality 95 "$dst"
