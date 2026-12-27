# follows points of the body in the clips (optical flow, handheld camera) and writes points.json: marker position every 0.1 s
import cv2, json, numpy as np, os
from concurrent.futures import ThreadPoolExecutor
os.chdir(os.path.dirname(os.path.abspath(__file__)))
# name: clip, start, seconds, box of still skin to follow, point
P = {'occhi': ('poltrona', 0, 4.8, (380, 900, 860, 1250), (820, 1025)), 'spalla': ('tallone', 3.1, 4.65, (540, 692, 780, 952), (718, 880)), 'colonna': ('caviglia', .2, 4.65, (400, 680, 1075, 1200), (950, 830)),
     'lombare': ('tallone2', 0, 4.25, (0, 900, 330, 1250), (222, 1140)), 'pancia': ('arco2', 0, 4.5, (490, 666, 830, 976), (560, 951)), 'trapezio': ('spalla2', 0, 5.1, (0, 753, 420, 1193), (640, 853)), 'nuca': ('nuca2', 0, 4.8, (200, 560, 800, 1000), (502, 985))}
def run(it):
    n, (clip, t0, d, (x0, y0, x1, y1), pt) = it
    c = cv2.VideoCapture(f'v/{clip}.mp4'); c.set(cv2.CAP_PROP_POS_FRAMES, round(t0 * 30)); ok, f = c.read(); g = cv2.cvtColor(f, cv2.COLOR_BGR2GRAY)
    def find(g, o):
        m = np.zeros_like(g); a, e = o.astype(int); m[max(0, y0 + e):max(0, y1 + e), max(0, x0 + a):max(0, x1 + a)] = 255; return cv2.goodFeaturesToTrack(g, 150, .004, 9, mask=m)
    off = np.zeros(2); q = find(g, off); path = [np.array(pt, float)]; shots = [f]
    for k in range(int(d * 30)):
        ok, f2 = c.read()
        if not ok: break
        g2 = cv2.cvtColor(f2, cv2.COLOR_BGR2GRAY); lk = dict(winSize=(41, 41), maxLevel=4); r, st, _ = cv2.calcOpticalFlowPyrLK(g, g2, q, None, **lk); b, _, _ = cv2.calcOpticalFlowPyrLK(g2, g, r, None, **lk)
        ok = (st[:, 0] == 1) & (np.linalg.norm((b - q)[:, 0], axis=1) < 1.5); dv = (r - q)[ok][:, 0]
        if len(dv): off += np.median(dv, axis=0)
        path.append(np.array(pt) + off); g = g2; q = r[ok]; shots.append(f2)
        if len(q) < 40 or k % 15 == 14: q = find(g, off)
    p = np.array(path); sm = np.stack([np.convolve(np.pad(p[:, i], 2, 'edge'), np.ones(5) / 5, 'valid') for i in (0, 1)], 1); row = []
    for i in np.linspace(0, len(shots) - 1, 7).astype(int): s = shots[i]; cv2.circle(s, tuple(int(v) for v in sm[i]), 66, (0, 255, 255), 12); row.append(cv2.resize(s, (270, 480))[90:400])
    return n, dict(clip=clip, t0=t0, xy=[[round(float(v), 1) for v in sm[i]] for i in range(0, len(sm), 3)]), np.hstack(row)
with ThreadPoolExecutor(3) as ex: R = list(ex.map(run, P.items()))
old = json.load(open('points.json')) if os.path.exists('points.json') else {}   # keeps 'testa', tracked in essenza-piede
json.dump({**old, **{n: d for n, d, _ in R}}, open('points.json', 'w')); cv2.imwrite('v/_track.jpg', np.vstack([r for *_, r in R]))
