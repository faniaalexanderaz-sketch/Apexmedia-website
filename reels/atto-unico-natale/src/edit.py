import subprocess
SEG = [('a', 0.0, 4.3), ('a', 6.0, 9.4), ('a', 10.0, 17.3), ('a', 25.0, 28.0), ('a', 28.6, 34.8), ('b', 8.0, 20.3), ('b', 24.0, 32.3)]
TR = ['hblur', 'fade', 'zoomin', 'dissolve', 'smoothup', 'fade']
X = 0.4
inp = ['-i', 'a.mov', '-i', 'b.mov']
fc = []
for k, (s, a, b) in enumerate(SEG):
    i = 0 if s == 'a' else 1
    fc.append(f'[{i}:v]trim={a}:{b},setpts=PTS-STARTPTS,fps=30,scale=1080:1920:flags=lanczos,setsar=1,format=yuv420p[v{k}]')
    fc.append(f'[{i}:a]atrim={a}:{b},asetpts=PTS-STARTPTS,aresample=48000[a{k}]')
off = 0; prev_v, prev_a = 'v0', 'a0'; dur = SEG[0][2] - SEG[0][1]
for k in range(1, len(SEG)):
    off = dur - X
    fc.append(f'[{prev_v}][v{k}]xfade=transition={TR[k-1]}:duration={X}:offset={off:.3f}[x{k}]')
    fc.append(f'[{prev_a}][a{k}]acrossfade=d={X}:c1=tri:c2=tri[y{k}]')
    prev_v, prev_a = f'x{k}', f'y{k}'
    dur = off + (SEG[k][2] - SEG[k][1])
END = dur
print('END', END)
# grade: moody contrast, warm highlights, vignette, fine grain
fc.append(f'[{prev_v}]eq=contrast=1.07:saturation=0.92:gamma=0.98,colorbalance=rh=0.05:gh=0.02:bh=-0.04:rs=0.02:bs=-0.02,vignette=PI/4.6,unsharp=5:5:0.6,noise=alls=5:allf=t[g]')
# snow
k0 = 2
inp += ['-stream_loop', '-1', '-i', 'snow.mov']
fc.append(f'[{k0}:v]scale=1080:1920,format=rgba,colorchannelmixer=aa=0.55,trim=0:{END},setpts=PTS-STARTPTS[sn]')
fc.append('[g][sn]overlay=0:0:shortest=1[g2]')
# end dim
fc.append(f"[g2]drawbox=x=0:y=0:w=iw:h=ih:color=black@0.35:t=fill:enable='gte(t,{END-3.9:.2f})'[g3]")
TX = [('t1', 0.35, 3.7), ('t2', 8.0, 11.7), ('t3', 17.1, 21.0), ('t4', 25.8, 30.0), ('t5', END - 3.8, END)]
cur = 'g3'
for j, (n, a, b) in enumerate(TX):
    idx = 3 + j; d = b - a
    inp += ['-loop', '1', '-t', f'{d:.2f}', '-i', f'{n}.png']
    fo = 'fade=out:st=%.2f:d=0.45:alpha=1,' % (d - 0.45) if n != 't5' else ''
    fc.append(f'[{idx}:v]format=rgba,fade=in:st=0:d=0.55:alpha=1,{fo}setpts=PTS-STARTPTS+{a:.2f}/TB[tx{j}]')
    fc.append(f"[{cur}][tx{j}]overlay=x=0:y='20*max(0,1-(t-{a:.2f})/0.8)':eof_action=pass:enable='between(t,{a:.2f},{b:.2f})'[o{j}]")
    cur = f'o{j}'
fc.append(f'[{prev_a}]afade=t=in:d=0.3,afade=t=out:st={END-1.6:.2f}:d=1.6,loudnorm=I=-14:TP=-1.5:LRA=11[aout]')
cmd = ['ffmpeg', '-v', 'error', '-y'] + inp + ['-filter_complex', ';'.join(fc), '-map', f'[{cur}]', '-map', '[aout]', '-t', f'{END:.2f}',
       '-c:v', 'libx264', '-crf', '17', '-preset', 'medium', '-pix_fmt', 'yuv420p', '-r', '30', '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', 'teatro.mp4']
subprocess.run(cmd, check=True)
