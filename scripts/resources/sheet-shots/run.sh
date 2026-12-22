#!/bin/zsh
# Tab screenshots for a spreadsheet resource, rendered by Microsoft Excel (macOS):
# a COPY of the workbook gets a print area per tab (landscape, 1 page), Excel
# recalculates and exports it to PDF, and each page becomes tab-<name>.png.
# The published workbook itself is never changed.
#
#   scripts/resources/sheet-shots/run.sh <slug> <workbook.xlsx> "<tab>=<A1:H39>=<file-name>" ...
#   e.g. "This month=\$A\$1:\$H\$39=this-month"
# Optional: SET="Settings!C4=46360" puts a number in an existing empty cell of the
# COPY first (e.g. a "today's date" cell, so the screenshots show a fixed date).
set -e
slug=$1; book=$2; shift 2
here=${0:A:h}; out="resources/$slug"
work=~/Library/Containers/com.microsoft.Excel/Data/vaf-shots   # a folder Excel's sandbox can read
rm -rf $work && mkdir -p $work/x
(cd $work/x && unzip -q "$OLDPWD/$book")
SET=${SET:-} python3 - "$work/x" "$@" <<'PY'
import os, re, sys
root, specs = sys.argv[1], [s.split("=") for s in sys.argv[2:]]
wb = open(f"{root}/xl/workbook.xml", encoding="utf-8").read()
names = re.findall(r'<sheet [^>]*name="([^"]+)"', wb)
dn = ""
for i, n in enumerate(names):
    p = f"{root}/xl/worksheets/sheet{i+1}.xml"; x = open(p, encoding="utf-8").read()
    # Fit each tab to one landscape page (adding the settings if the workbook has none).
    if "<pageSetUpPr" in x:
        x = re.sub(r"<pageSetUpPr[^>]*/>", '<pageSetUpPr fitToPage="1"/>', x, 1)
    elif "<sheetPr>" in x:
        x = x.replace("<sheetPr>", '<sheetPr><pageSetUpPr fitToPage="1"/>', 1)
    else:
        x = re.sub(r"(<worksheet[^>]*>)", r'\1<sheetPr><pageSetUpPr fitToPage="1"/></sheetPr>', x, 1)
    x = re.sub(r"<pageSetup[^>]*/>", "", x)
    for st in filter(None, os.environ.get("SET", "").split(";")):
        ref, val = st.split("=")
        tab, cell = ref.split("!")
        if tab != n: continue
        x, k = re.subn(rf'<c r="{cell}"( s="\d+")?( t="n")?\s*(?:/>|></c>)', rf'<c r="{cell}"\1><v>{val}</v></c>', x, 1)
        if not k: sys.exit(f"SET: {ref} isn't an empty cell in the workbook")
    setup = '<pageMargins left="0.25" right="0.25" top="0.25" bottom="0.25" header="0" footer="0"/><pageSetup paperSize="9" orientation="landscape" fitToWidth="1" fitToHeight="1"/>'
    if "<pageMargins" in x:
        x = re.sub(r"<pageMargins[^>]*/>", setup, x, 1)
    else:
        x = x.replace("</worksheet>", setup + "</worksheet>", 1)
    open(p, "w", encoding="utf-8").write(x)
    for s in specs:
        if s[0] == n: dn += f"<definedName name=\"_xlnm.Print_Area\" localSheetId=\"{i}\">'{n}'!{s[1]}</definedName>"
wb = re.sub(r"<definedNames/>|<definedNames>.*?</definedNames>", f"<definedNames>{dn}</definedNames>", wb)
open(f"{root}/xl/workbook.xml", "w", encoding="utf-8").write(wb)
PY
(cd $work/x && zip -q -r -X ../shots.xlsx .)
osascript -e "tell application \"Microsoft Excel\"
  close every workbook saving no
  open workbook workbook file name (POSIX file \"$work/shots.xlsx\" as string)
  calculate full
  save as active sheet of active workbook filename \"$work/tabs.pdf\" file format PDF file format
  close active workbook saving no
end tell"
swiftc -O -o $work/raster $here/raster.swift
$work/raster $work/tabs.pdf $work/page 2.5
python3 - "$work/x" "$@" <<'PY' > $work/map
import re, sys
names = re.findall(r'<sheet [^>]*name="([^"]+)"', open(f"{sys.argv[1]}/xl/workbook.xml", encoding="utf-8").read())
specs = {s.split("=")[0]: s.split("=")[2] for s in sys.argv[2:]}
for i, n in enumerate(names):
    if n in specs: print(i + 1, specs[n])
PY
while read i name; do node $here/crop.mjs $work/page-$i.png "$out/tab-$name.png"; echo "$out/tab-$name.png"; done < $work/map
