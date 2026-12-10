#!/bin/sh
# SPIKE: renders the hero-spike pages to public/assets/hero-spike/ at 2x.
set -e
cd "$(dirname "$0")"
CHROME="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
OUT=../../public/assets/hero-spike
mkdir -p "$OUT"
for p in events sources ai-settings sources-connected ai-on; do
  "$CHROME" --headless=new --disable-gpu --hide-scrollbars --window-size=1512,982 --virtual-time-budget=6000 --force-device-scale-factor=2 --screenshot="$OUT/$p.png" "file://$PWD/$p.html" 2>/dev/null; echo "$p"
done
for p in manage-drawer; do
  "$CHROME" --headless=new --disable-gpu --hide-scrollbars --window-size=560,982 --virtual-time-budget=6000 --force-device-scale-factor=2 --screenshot="$OUT/$p.png" "file://$PWD/$p.html" 2>/dev/null; echo "$p"
done
for st in empty open one two filled; do
  "$CHROME" --headless=new --disable-gpu --hide-scrollbars --window-size=1512,934 --virtual-time-budget=6000 --force-device-scale-factor=2 --screenshot="$OUT/sheet-$st.png" "file://$PWD/manage-sheet.html?state=$st" 2>/dev/null; echo "sheet-$st"
done
"$CHROME" --headless=new --disable-gpu --hide-scrollbars --window-size=1512,982 --virtual-time-budget=6000 --force-device-scale-factor=2 --screenshot="$OUT/events-undefined-manage.png" "file://$PWD/../empty-states/attribution.html?state=events-undefined-manage" 2>/dev/null; echo events-undefined-manage
for st in open two; do "$CHROME" --headless=new --disable-gpu --window-size=1512,934 --virtual-time-budget=6000 --dump-dom "file://$PWD/manage-sheet.html?state=$st" 2>/dev/null | grep -o 'data-targets="[^"]*"' | sed 's/&quot;/"/g'; done
for st in empty filled; do
  "$CHROME" --headless=new --disable-gpu --hide-scrollbars --window-size=420,982 --virtual-time-budget=6000 --force-device-scale-factor=2 --screenshot="$OUT/event-drawer-$st.png" "file://$PWD/event-drawer.html?state=$st" 2>/dev/null; echo "event-drawer-$st"
done
"$CHROME" --headless=new --disable-gpu --window-size=420,982 --virtual-time-budget=6000 --dump-dom "file://$PWD/event-drawer.html?state=filled" 2>/dev/null | grep -o 'data-targets="[^"]*"' | sed 's/&quot;/"/g'
for st in ai-off recs-processing; do
  "$CHROME" --headless=new --disable-gpu --hide-scrollbars --window-size=1512,982 --virtual-time-budget=6000 --force-device-scale-factor=2 --screenshot="$OUT/$st.png" "file://$PWD/../empty-states/attribution.html?state=$st" 2>/dev/null; echo $st
done
