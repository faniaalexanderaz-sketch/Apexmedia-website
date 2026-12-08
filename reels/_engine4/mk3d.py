# mk3d.py <project> [<source 2D project>] : sets up / rebuilds an Apex 3D (Engine 4 sets + characters) project.
# First run with a source project copies voice, transcript, music bed and engine files. Every run rebuilds
# assets/vendor/film.js from gen/film.src.js + apex3d.js (word start times from the transcript, no running captions).
import sys, os, json, shutil
E = os.path.dirname(os.path.abspath(__file__)); R = os.path.dirname(E)
P = os.path.join(R, sys.argv[1]); SRC = os.path.join(R, sys.argv[2]) if len(sys.argv) > 2 else None
V, A, F = P + '/assets/vendor', P + '/assets/audio', P + '/assets/fonts'
for d in (V, A, F, P + '/gen', P + '/renders'): os.makedirs(d, exist_ok=True)
NS = os.path.join(R, 'apex-noshow')
shutil.copy(E + '/apx4.js', V); shutil.copy(E + '/kit4.js', V)
if not os.path.exists(V + '/three.min.js'): shutil.copy(NS + '/assets/vendor/three.min.js', V)
for f in os.listdir(NS + '/assets/fonts'):
    if not os.path.exists(F + '/' + f): shutil.copy(NS + '/assets/fonts/' + f, F)
for f in os.listdir(NS + '/assets/audio'):
    if f.endswith('.mp3') and f != 'vo.mp3' and not os.path.exists(A + '/' + f): shutil.copy(NS + '/assets/audio/' + f, A)
if SRC:
    for f in ('vo.mp3', 'transcript.json', 'bed.mp3'): shutil.copy(SRC + '/assets/audio/' + f, A)
    for f in ('snip', 'register', 'sparkle', 'stamp', 'notif', 'tear', 'flutter', 'clink', 'cup', 'click', 'swipe', 'whoosh-short', 'impact-bass-1', 'bass-drop', 'hit', 'typing', 'ping', 'cards'):
        s = SRC + '/assets/sfx/' + f + '.mp3'
        if os.path.exists(s) and not os.path.exists(A + '/' + f + '.mp3'): shutil.copy(s, A)
models = []
src = P + '/gen/film.src.js'
if os.path.exists(src):
    T = json.load(open(A + '/transcript.json')); W = [round(w['start'], 3) for w in T]
    s = open(src).read()
    s = s.replace('/*__APEX3D__*/', open(E + '/apex3d.js').read()).replace('__W__', json.dumps(W)).replace('__VOEND__', str(round(T[-1]['end'], 2))).replace('__CAPS__', '"x"')
    open(V + '/film.js', 'w').write(s); open(V + '/film.src.js', 'w').write(open(src).read())
    import re
    m = re.search(r'models:\s*\[([^\]]*)\]', s)
    if m: models = re.findall(r'"(\w+)"', m.group(1))
if models:
    os.makedirs(P + '/assets/models', exist_ok=True)
    for n in models:
        if not os.path.exists(P + '/assets/models/' + n + '.glb'): shutil.copy(E + '/models/' + n + '.opt.glb', P + '/assets/models/' + n + '.glb')
    shutil.copy(E + '/gltf149.js', V)
    if not os.path.exists(V + '/models.js') or any(os.path.getmtime(P + '/assets/models/' + n + '.glb') > os.path.getmtime(V + '/models.js') for n in models):
        os.system('python3 ' + E + '/packmodels.py ' + P)
print('ok', sys.argv[1], 'words', len(json.load(open(A + '/transcript.json'))), 'models', models)
