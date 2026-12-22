# creates the four "real" reels: fonts, sounds, logos, real photos, voice, ducked music, graded vertical clips (24 to 30 fps by speeding up 1.25x)
import os, shutil, json, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); SP = sys.argv[1]; C = R + '/bagnarino-call'; ST = SP + '/stock/clip'; V = SP + '/b3'
run = lambda *a: subprocess.run(a, check=True)
DK = 'eq=gamma=1.25:contrast=1.05'; N0 = 'eq=gamma=1.12:contrast=1.06:saturation=1.05'
# clip: (source, start, crop centre 0..1, grade)
P = {'bar': (1, V + '/musA.mp3', 0, dict(entra=('18', 1.0, .52, DK), beve=('11', 0.6, .62, N0), zucchero=('17', 9.0, .56, N0), guarda=('11', 7.0, .55, N0), prese=('3', 6.3, .16, 'eq=gamma=1.7:contrast=1.1'), caffe=('0', 0.3, .55, 'eq=gamma=1.2'))),
     'stacca': (2, V + '/musB.mp3', 0, dict(notte=('50', 0.5, .56, DK), telefono=('49', 1.0, .49, DK), tasti=('52', 3.0, .50, N0), casa=('54', 2.0, .55, DK), mani=('33', 5.0, .47, N0))),
     'inmezzo': (3, SP + '/bag7/mus4.mp3', 0, dict(guarda=('67', 2.2, .43, N0), auto=('65', 0.0, .55, N0), ginocchia=('41', 0.0, .28, N0))),
     'indue': (4, SP + '/bag7/mus2.mp3', 0, dict(insieme=('40', 7.0, .52, DK), fuori=('39', 1.0, .62, N0), cucina=('14', 0.5, .62, N0), video=('80', 6.0, .52, N0), solo=('49', 7.0, .49, DK)))}
def clip(a):
    D, n, (s, t, cx, g) = a
    run('ffmpeg', '-y', '-v', 'error', '-ss', str(t), '-i', f'{ST}/{s}.mp4', '-an', '-t', '4.2', '-vf', f"setpts=N/30/TB,crop='trunc(ih*9/32)*2':ih:'min(max(iw*{cx}-ow/2,0),iw-ow)':0,scale=1080:1920:flags=lanczos,{g},unsharp=5:5:0.5", '-r', '30', '-c:v', 'libx264', '-crf', '17', '-preset', 'veryfast', '-g', '15', '-pix_fmt', 'yuv420p', f'{D}/assets/video/{n}.mp4')
ONLY = sys.argv[2:]
J = []
for n, (v, m, ms, cl) in P.items():
    D = f'{R}/bagnarino-{n}'
    for s in ('audio', 'img', 'sfx', 'video'): os.makedirs(f'{D}/assets/{s}', exist_ok=True)
    for s in ('compositions', 'gen', 'renders'): os.makedirs(f'{D}/{s}', exist_ok=True)
    shutil.copytree(C + '/assets/fonts', D + '/assets/fonts', dirs_exist_ok=True)
    for f in ('CREDITS.md', 'click-soft.mp3', 'ding.mp3', 'pop.mp3', 'tick.mp3', 'key-press.mp3'): shutil.copy(f'{C}/assets/sfx/{f}', D + '/assets/sfx/')
    for f in ('logo-chiaro.svg', 'esterno.jpg', 'sala.jpg', 'stampa.jpg', 'site-bagnarino.jpg'): shutil.copy(f'{C}/assets/img/{f}', D + '/assets/img/')
    for f in ('hyperframes.json', 'CLAUDE.md', 'AGENTS.md', 'gen/mix.py', 'gen/build.py'): shutil.copy(f'{C}/{f}', f'{D}/{f}')
    for f in ('package.json', 'meta.json'): open(f'{D}/{f}', 'w').write(open(f'{C}/{f}').read().replace('bagnarino-call', 'bagnarino-' + n))
    for f in ('vo.mp3', 'transcript.json'): shutil.copy(f'{V}/v{v}/{f}', D + '/assets/audio/')
    w = json.load(open(D + '/assets/audio/transcript.json')); w = w if isinstance(w, list) else w['words']; E = w[-1]['end'] + 0.2 + 1.9
    vp = f'{V}/vp{v}.wav'; run('ffmpeg', '-y', '-v', 'error', '-i', D + '/assets/audio/vo.mp3', '-af', f'apad=whole_dur={E}', '-ar', '48000', '-ac', '2', vp)
    run('ffmpeg', '-y', '-v', 'error', '-ss', str(ms), '-i', m, '-i', vp, '-filter_complex', f'[0:a]atrim=0:{E},loudnorm=I=-16:TP=-2,aresample=48000[m];[m][1:a]sidechaincompress=threshold=0.02:ratio=8:attack=30:release=350,afade=t=in:d=0.1,afade=t=out:st={E - 0.7}:d=0.7[a]', '-map', '[a]', '-t', str(E), '-b:a', '192k', D + '/assets/audio/bed.mp3')
    J += [(D, k, c) for k, c in cl.items()]; print(n, round(E, 2))
if ONLY: J = [j for j in J if j[1] in ONLY]
with ThreadPoolExecutor(2) as p: list(p.map(clip, J))
