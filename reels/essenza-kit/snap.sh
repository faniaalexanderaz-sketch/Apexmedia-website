#!/bin/bash
# snap.sh <name> <t1,t2,...> <out.jpg>: builds, lints and puts the snapshots in one sheet
cd "$(dirname "$(readlink -f "$0")")/../essenza-$1" || exit 1; python3 gen/build.py && npx --yes hyperframes@0.9.54 lint 2>&1 | grep -E "✗|⚠|error" | head -8
rm -rf .hyperframes/artifacts; npx --yes hyperframes@0.9.54 snapshot --at $2 >/dev/null 2>&1; python3 - $3 <<'P'
import glob,sys,re
from PIL import Image
f=[x for x in glob.glob('.hyperframes/artifacts/snapshots/**/*.png',recursive=True) if 'contact' not in x]; f.sort(key=lambda x:float((re.findall(r'(\d+\.?\d*)s',x) or ['0'])[-1])); C=8; W=Image.new('RGB',(C*254,-(-len(f)//C)*450))
for i,p in enumerate(f): W.paste(Image.open(p).convert('RGB').resize((250,444)),(i%C*254,i//C*450))
W.save(sys.argv[1],quality=90); print(len(f))
P
rm -rf .hyperframes/artifacts
