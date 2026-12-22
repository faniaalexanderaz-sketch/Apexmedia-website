#!/bin/bash
# snapshots each scene (middle and end) of one reel and builds a labelled sheet. usage: snap.sh <name> <out.jpg>
cd "$(dirname "$0")/../bagnarino-$1" || exit 1
AT=$(python3 -c "
import re
o=['0.03']
for m in re.finditer(r'data-composition-src=\"[^\"]+\" data-start=\"([\d.]+)\" data-duration=\"([\d.]+)\"',open('index.html').read()):
    s,d=map(float,m.groups()); o+= ['%.2f'%(s+d*.45),'%.2f'%(s+d-.2)]
print(','.join(o))")
rm -rf .hyperframes/artifacts/snapshots
npx --yes hyperframes@0.9.54 snapshot --at $AT > /dev/null 2>&1
python3 - "$2" <<'PY'
import glob,sys,re
from PIL import Image
f=[x for x in glob.glob('.hyperframes/artifacts/snapshots/**/*.png',recursive=True) if 'contact' not in x]
f.sort(key=lambda x:float((re.findall(r'(\d+\.\d+)s?',x) or ['0'])[-1]))
C=9; R=-(-len(f)//C); W=Image.new('RGB',(C*220,R*391))
for i,p in enumerate(f): W.paste(Image.open(p).convert('RGB').resize((216,384)),(i%C*220,i//C*391))
W.save(sys.argv[1],quality=88); print(sys.argv[1],len(f))
PY
rm -rf .hyperframes/artifacts
