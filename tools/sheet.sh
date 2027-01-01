#!/bin/sh
# tools/sheet.sh out.png a.png b.png ...  contact sheet, two per row
python3 - "$@" <<'P'
import sys
from PIL import Image
o,*f=sys.argv[1:]; n=len(f); W=Image.new('RGB',(1600,500*((n+1)//2)))
for i,p in enumerate(f):
    im=Image.open(p).convert('RGB'); im.thumbnail((800,500)); W.paste(im,((i%2)*800,(i//2)*500))
W.save(o)
P
