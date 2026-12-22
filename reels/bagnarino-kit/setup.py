# creates the 7 project folders from bagnarino-coworking (fonts, sounds, real photos, logos) + voice, music bed and only the objects each reel uses
import os, shutil, json, subprocess, sys
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); SP = sys.argv[1]; B = R + '/bagnarino-coworking'; ID = R + '/../bagnarino/identita'
P = {  # name: (voice n, music file, music start, objects)
 'zero': (1, 'mus1', 0, 'facade piggy contract pos key desk router printer'), 'sessione': (2, 'musicy', 8, 'books sleep phones router notes printer desk'),
 'call': (3, 'mustick', 0, 'laptop washer dog drill router desk coffee'), 'card': (4, 'mus5', 0, 'stamper prints chairs2 gift'),
 'computer': (5, 'mus3', 0, 'backpack table chair socket router printer coffee'), 'mese': (6, 'mus6', 0, 'kitchen laptop desk deskfix bills calendar'),
 '1983': (7, 'mus7', 0, 'typewriter adding deskfix desk toolbox')}
for n, (v, m, ms, objs) in P.items():
    D = f'{R}/bagnarino-{n}'
    for s in ('assets/audio', 'assets/obj', 'assets/img', 'assets/sfx', 'compositions', 'gen', 'renders'): os.makedirs(f'{D}/{s}', exist_ok=True)
    shutil.copytree(B + '/assets/fonts', D + '/assets/fonts', dirs_exist_ok=True)
    for f in ('CREDITS.md', 'click-soft.mp3', 'ding.mp3', 'pop.mp3', 'tick.mp3', 'stamp.mp3', 'key-press.mp3'): shutil.copy(f'{B}/assets/sfx/{f}', D + '/assets/sfx/')
    for f in ('hyperframes.json', 'CLAUDE.md', 'AGENTS.md'): shutil.copy(f'{B}/{f}', D)
    for f in ('package.json', 'meta.json'): open(f'{D}/{f}', 'w').write(open(f'{B}/{f}').read().replace('bagnarino-coworking', 'bagnarino-' + n))
    for o in objs.split():
        a = f'{SP}/obj/{o}.png'; shutil.copy(a if os.path.exists(a) else f'{B}/assets/obj/{o}.png', D + '/assets/obj/')
    shutil.copy(f'{SP}/v{v}/vo.mp3', D + '/assets/audio/'); shutil.copy(f'{SP}/v{v}/transcript.json', D + '/assets/audio/')
    for f in ('logo.svg', 'logo-chiaro.svg', 'logo-mark.svg'): shutil.copy(f'{ID}/{f}', D + '/assets/img/')
    for f in ('esterno.jpg', 'site-bagnarino.jpg'): shutil.copy(f'{B}/assets/img/{f}', D + '/assets/img/')
    for a, b in (('sala-coworking-1280', 'sala'), ('sala-stampa-1280', 'stampa')): shutil.copy(f'{B}/src/{a}.jpg', f'{D}/assets/img/{b}.jpg')
    w = json.load(open(D + '/assets/audio/transcript.json')); w = w if isinstance(w, list) else w['words']
    E = w[-1]['end'] + 0.25 + 1.9
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', D + '/assets/audio/vo.mp3', '-af', f'apad=whole_dur={E}', '-ar', '48000', '-ac', '2', SP + '/vp.wav'], check=True)
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-ss', str(ms), '-i', f'{SP}/{m}.mp3', '-i', SP + '/vp.wav', '-filter_complex',
        f'[0:a]atrim=0:{E},loudnorm=I=-16:TP=-2,aresample=48000[m];[m][1:a]sidechaincompress=threshold=0.02:ratio=8:attack=30:release=350,afade=t=in:d=0.1,afade=t=out:st={E - 0.7}:d=0.7[a]', '-map', '[a]', '-t', str(E), '-b:a', '192k', D + '/assets/audio/bed.mp3'], check=True)
    print(n, round(E, 2))
