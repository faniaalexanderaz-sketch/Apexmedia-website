# mix.py <reel folder> <out.mp4>: music plus the few quiet sounds listed in gen/sound.json, onto renders/_raw.mp4, about -15 LUFS
import json, subprocess as sp, sys, os
os.chdir(sys.argv[1]); d = json.load(open('gen/sound.json')); E = d['end']
inp = ['-i', 'renders/_raw.mp4', '-i', 'assets/audio/music.mp3']; f = [f'[1:a]atrim=0:{E},loudnorm=I=-16:TP=-2:LRA=9,aresample=48000,afade=t=in:d=0.05,afade=t=out:st={E-.7}:d=0.7[m]']; L = '[m]'
for k, (n, t, v) in enumerate(d['fx']): inp += ['-i', f'assets/sfx/{n}.mp3']; f.append(f'[{k+2}:a]aresample=48000,volume={v},adelay={int(t*1000)}:all=1[f{k}]'); L += f'[f{k}]'
f.append(f'{L}amix=inputs={len(d["fx"])+1}:normalize=0,alimiter=limit=0.84:level=0,apad,atrim=0:{E}[a]')
sp.run(['ffmpeg', '-nostdin', '-y', '-v', 'error', *inp, '-filter_complex', ';'.join(f), '-map', '0:v', '-map', '[a]', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '224k', '-movflags', '+faststart', sys.argv[2]], check=True)
