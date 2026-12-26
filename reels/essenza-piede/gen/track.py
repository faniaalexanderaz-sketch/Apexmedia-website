# follows a point of the foot in each clip (optical flow on the skin around it) and writes gen/track.json: marker position every 0.1 s
import cv2, json, numpy as np
P = {'toe': dict(t0=0.0, d=4.7, box=(300, 640, 760, 900), pt=(455, 700)), 'sole': dict(t0=2.0, d=4.65, box=(400, 560, 860, 960), pt=(548, 968)), 'heel': dict(t0=0.0, d=4.7, box=(330, 380, 640, 830), pt=(432, 785))}
out = {}
for n, p in P.items():
    c = cv2.VideoCapture(f'assets/video/{n}.mp4'); c.set(cv2.CAP_PROP_POS_FRAMES, int(p['t0'] * 30)); ok, f = c.read()
    g = cv2.cvtColor(f, cv2.COLOR_BGR2GRAY); m = np.zeros_like(g); x0, y0, x1, y1 = p['box']; m[y0:y1, x0:x1] = 255
    find = lambda g, m: cv2.goodFeaturesToTrack(g, 120, .005, 9, mask=m)
    q = find(g, m); pos = np.array(p['pt'], float); off = np.zeros(2); path = [pos.copy()]; shots = [f]
    for k in range(int(p['d'] * 30)):
        ok, f2 = c.read()
        if not ok: break
        g2 = cv2.cvtColor(f2, cv2.COLOR_BGR2GRAY); r, st, _ = cv2.calcOpticalFlowPyrLK(g, g2, q, None, winSize=(41, 41), maxLevel=4); b, sb, _ = cv2.calcOpticalFlowPyrLK(g2, g, r, None, winSize=(41, 41), maxLevel=4)
        good = (st[:, 0] == 1) & (np.linalg.norm((b - q)[:, 0], axis=1) < 1.5)
        dv = (r - q)[good][:, 0]; off += np.median(dv, axis=0) if len(dv) else 0; path.append(pos + off); g = g2; q = r[good]
        if len(q) < 40 or k % 15 == 14:
            m = np.zeros_like(g); a, e = off.astype(int); m[max(0, y0 + e):max(0, y1 + e), max(0, x0 + a):max(0, x1 + a)] = 255; q = find(g, m)
        shots.append(f2)
    path = np.array(path); ker = np.ones(5) / 5; sm = np.stack([np.convolve(np.pad(path[:, i], 2, 'edge'), ker, 'valid') for i in (0, 1)], 1)
    out[n] = dict(t0=p['t0'], xy=[[round(float(v), 1) for v in sm[i]] for i in range(0, len(sm), 3)])
    row = []
    for i in np.linspace(0, len(shots) - 1, 6).astype(int): s = shots[i].copy(); cv2.circle(s, tuple(int(v) for v in sm[i]), 70, (0, 255, 255), 10); row.append(cv2.resize(s, (300, 533)))
    cv2.imwrite(f'renders/_tr-{n}.jpg', np.hstack(row))
json.dump(out, open('gen/track.json', 'w'))
