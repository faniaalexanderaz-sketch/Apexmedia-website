"""Disegna le trame del copione (parole con spessore, sottotitoli, telefoni, fondi a puntini, cartellini, marchio)
e le salva come immagini premoltiplicate. Viene da prep.py del kit di Alex, con i testi e i colori presi dal copione."""
import hashlib, json, math, os
import cv2
import numpy as np
from PIL import Image, ImageDraw, ImageFont

INK = (16, 15, 22); PAP = (246, 245, 241); VIO = (91, 46, 255); YEL = (255, 216, 77); RED = (238, 44, 60)
D = lambda c, k=.55: tuple(int(x * k) for x in c)
rgb = lambda c: tuple(int(x) for x in c)


class Trame:
    def __init__(self, cartella, carattere_grande, carattere_piccolo, clip=None):
        self.dir = cartella
        os.makedirs(cartella, exist_ok=True)
        self._big, self._sm = carattere_grande, carattere_piccolo
        self.clip = clip or (lambda nome, i: None)   # fotogramma di una clip (BGRA premoltiplicato), per gli schermi
        self._telefono_base = False

    def S(self, z): return ImageFont.truetype(self._sm, int(z))
    def BG(self, z): return ImageFont.truetype(self._big, int(z))

    @staticmethod
    def pre(a):
        a = a.astype(np.float32); a[..., :3] *= a[..., 3:] / 255
        return a[..., [2, 1, 0, 3]].round().astype(np.uint8)

    def save(self, n, im):
        np.save(os.path.join(self.dir, n + '.npy'), self.pre(np.array(im.convert('RGBA') if isinstance(im, Image.Image) else im)))

    def shadow(self, n, al, k=.42):
        sh = cv2.copyMakeBorder(al, 80, 80, 80, 80, cv2.BORDER_CONSTANT); sh = cv2.resize(sh, None, fx=.25, fy=.25, interpolation=cv2.INTER_AREA)
        sh = cv2.GaussianBlur(sh, (0, 0), 7) * k; o = np.zeros(sh.shape + (4,), np.uint8); o[..., 3] = sh
        np.save(os.path.join(self.dir, n + '_sh.npy'), o)

    # --- parole grandi con spessore
    def parola(self, n, testo, colore, lato, dimensione=380, track=-10):
        F = self.BG(dimensione); col = rgb(colore); t = testo
        w = sum(F.getlength(c) + track for c in t); b = F.getbbox(t)
        im = Image.new('RGBA', (int(w) + 44, b[3] - b[1] + 24), col + (0,)); d = ImageDraw.Draw(im); x = 18
        for c in t: d.text((x, 12 - b[1]), c, font=F, fill=col + (255,)); x += F.getlength(c) + track
        self.save(n, im); a = np.array(im); s = a.copy(); s[..., :3] = rgb(lato); self.save(n + '_s', s[::2, ::2]); self.shadow(n, a[..., 3])

    # --- sottotitoli: ogni parola normale (w) e attiva su etichetta (h); restituisce le larghezze
    def sottotitoli(self, parole, etichetta=YEL, inchiostro=INK, carta=PAP):
        M = {}; etichetta, inchiostro, carta = rgb(etichetta), rgb(inchiostro), rgb(carta)
        for i, p in enumerate(parole):
            for j, (w, _a, _b) in enumerate(p):
                t = w.upper(); F = self.BG(132); bb = F.getbbox(t, stroke_width=12); W, H = bb[2] - bb[0] + 20, 190
                im = Image.new('RGBA', (W, H), inchiostro + (0,)); d = ImageDraw.Draw(im); y = 26
                d.text((10 - bb[0], y + 9), t, font=F, fill=inchiostro + (255,), stroke_width=12, stroke_fill=inchiostro + (255,))
                d.text((10 - bb[0], y), t, font=F, fill=carta + (255,), stroke_width=12, stroke_fill=inchiostro + (255,))
                d.text((10 - bb[0], y), t, font=F, fill=carta + (255,)); self.save(f'w{i}_{j}', im)
                im = Image.new('RGBA', (W + 44, H + 10), etichetta + (0,)); d = ImageDraw.Draw(im)
                d.rounded_rectangle((8, 16, W + 42, H + 8), 22, fill=inchiostro + (255,)); d.rounded_rectangle((0, 4, W + 34, H - 6), 22, fill=etichetta + (255,))
                d.text((17 + 10 - bb[0], y), t, font=F, fill=inchiostro + (255,)); self.save(f'h{i}_{j}', im); M[f'{i}_{j}'] = W
        return M

    def pillola(self, n, testo, fondo, colore, dimensione=92):
        bg, fg, size = rgb(fondo), rgb(colore), dimensione
        F = self.S(size * 2); b = F.getbbox(testo); w, h = b[2] - b[0] + size * 2, int(size * 3.4)
        im = Image.new('RGBA', (w + 8, h + 8), bg + (0,)); d = ImageDraw.Draw(im); d.rounded_rectangle((4, 4, w, h), h / 2, fill=bg + (255,))
        d.text((w / 2 + 2, h / 2), testo, font=F, fill=fg + (255,), anchor='mm'); im = im.resize((im.width // 2, im.height // 2), Image.LANCZOS)
        self.save(n, im); a = np.array(im); self.shadow(n, a[..., 3]); a[..., :3] = D(bg); self.save(n + '_s', a[::2, ::2])

    # --- marchio piccolo in alto e logo con spessore: il logo e' sempre il file ufficiale, mai ridisegnato
    def marchio(self, n, file_logo, testo, fondo=INK, colore=PAP):
        fondo, colore = rgb(fondo), rgb(colore)
        lg = Image.open(file_logo).convert('RGBA'); L2 = lg.resize((124, 86), Image.LANCZOS)
        im = Image.new('RGBA', (520, 130), fondo + (0,)); d = ImageDraw.Draw(im); d.rounded_rectangle((0, 0, 519, 129), 65, fill=fondo + (235,))
        wl = np.array(L2); wl[..., :3] = colore; L2 = Image.fromarray(wl); im.alpha_composite(L2.resize((88, 61)), (38, 35))
        d.text((146, 65), testo, font=self.S(56), fill=colore + (255,), anchor='lm'); self.save(n, im)

    def logo(self, n, file_logo, colore=PAP, lato=INK):
        a = np.array(Image.open(file_logo).convert('RGBA')); a[..., :3] = rgb(colore); self.save(n, a); self.shadow(n, a[..., 3]); a[..., :3] = rgb(lato); self.save(n + '_s', a[::2, ::2])

    def mezzitoni(self, n, c1, c2, inv=False):
        im = Image.new('RGB', (1600, 1600), rgb(c1)); d = ImageDraw.Draw(im)
        for i in range(41):
            for j in range(41):
                x, y = i * 40 + (20 if j % 2 else 0), j * 40; r = math.hypot(x - 800, y - 800) / 1130; q = 19 * max(0, (r if not inv else 1 - r) - .18)
                if q > 1: d.ellipse((x - q, y - q, x + q, y + q), fill=rgb(c2))
        self.save(n, im)

    def immagine(self, n, file, ritaglio=None, spenta=False):
        im = Image.open(file).convert('RGB')
        if ritaglio: im = im.crop(tuple(ritaglio))
        if spenta:   # la stessa immagine, fredda e senza colore: «quella vuota»
            x = np.array(im).astype(np.float32); g = x.mean(2, keepdims=True)
            im = Image.fromarray(np.clip((g * .75 + x * .25) * np.array([.72, .82, 1.0]), 0, 255).astype(np.uint8))
        self.save(n, im)

    def ritaglio(self, n, file):
        """Un'immagine con trasparenza (oggetto gia' scontornato), con la sua ombra."""
        a = np.array(Image.open(file).convert('RGBA')); self.save(n, a); self.shadow(n, a[..., 3])

    def cartellino(self, n, testo, fondo=YEL, colore=INK):
        fondo, colore = rgb(fondo), rgb(colore)
        im = Image.new('RGBA', (620, 760), fondo + (0,)); d = ImageDraw.Draw(im); d.rounded_rectangle((0, 0, 619, 759), 70, fill=fondo + (255,))
        d.ellipse((270, 40, 350, 120), fill=colore + (255,)); F = self.BG(250); lw = F.getlength(testo)
        if lw > 540: F = self.BG(250 * 540 / lw)
        d.text((310, 440), testo, font=F, fill=colore + (255,), anchor='mm'); self.save(n, im)
        a = np.array(im); self.shadow(n, a[..., 3]); a[..., :3] = D(fondo); self.save(n + '_s', a[::2, ::2])

    def croce(self, n, colore=RED):
        c = rgb(colore); im = Image.new('RGBA', (900, 900), c + (0,)); d = ImageDraw.Draw(im)
        d.line((90, 90, 810, 810), fill=c + (255,), width=120); d.line((810, 90, 90, 810), fill=c + (255,), width=120); self.save(n, im)
        a = np.array(im); self.shadow(n, a[..., 3]); a[..., :3] = D(c, .5); self.save(n + '_s', a[::2, ::2])

    # --- telefono: disegno originale, senza marchi
    TW, TH = 760, 1520

    @staticmethod
    def _rr(c, w, h, r):
        im = Image.new('RGBA', (w, h), c + (0,)); ImageDraw.Draw(im).rounded_rectangle((0, 0, w - 1, h - 1), r, fill=c + (255,)); return im

    def _cornice(self, sc):
        W, H = self.TW, self.TH
        im = self._rr((12, 11, 16), W, H, 112); mk = Image.new('L', sc.size, 0); ImageDraw.Draw(mk).rounded_rectangle((0, 0, sc.width - 1, sc.height - 1), 94, fill=255)
        im.paste(sc, (20, 20), mk); ImageDraw.Draw(im).rounded_rectangle((W // 2 - 105, 46, W // 2 + 105, 94), 24, fill=(12, 11, 16, 255)); return im

    def _base_telefono(self):
        if self._telefono_base: return
        W, H = self.TW, self.TH
        self.save('dev_s', self._rr((86, 84, 100), W // 2, H // 2, 56)); self.shadow('dev', np.array(self._rr(INK, W, H, 112))[..., 3]); self._telefono_base = True

    @staticmethod
    def _stella(d, x, y, r, c):
        d.polygon([(x + (r if k % 2 == 0 else r * .42) * math.sin(k * math.pi / 5), y - (r if k % 2 == 0 else r * .42) * math.cos(k * math.pi / 5)) for k in range(10)], fill=c)

    @staticmethod
    def _copri(im, w, h):
        s = max(w / im.width, h / im.height); im = im.resize((int(im.width * s + 1), int(im.height * s + 1)))
        return im.crop(((im.width - w) // 2, (im.height - h) // 2, (im.width - w) // 2 + w, (im.height - h) // 2 + h))

    def telefono(self, n, schermo, **p):
        """schermo: foto_buia | recensioni | chiamata | scheda (video nella finestra in alto) | video (tutto schermo) | immagine."""
        self._base_telefono(); W, H = self.TW, self.TH; w, h = W - 40, H - 40
        if schermo == 'foto_buia':
            a = self.clip(p['clip'], int(p.get('fotogramma', 0)))
            foto = Image.fromarray(np.dstack([a[..., 2], a[..., 1], a[..., 0]]).astype(np.uint8))
            if p.get('ritaglio'): foto = foto.crop(tuple(p['ritaglio']))
            q = np.array(self._copri(foto, w, 900)).astype(np.float32); q = cv2.GaussianBlur(q, (0, 0), 7) * np.array([.42, .36, .22]); q += np.random.default_rng(1).normal(0, 11, q.shape)
            im = Image.new('RGB', (w, h), (255, 255, 255)); im.paste(Image.fromarray(np.clip(q, 0, 255).astype(np.uint8)), (0, 230)); d = ImageDraw.Draw(im)
            d.ellipse((36, 120, 126, 210), fill=(150, 150, 156)); d.text((150, 140), p.get('nome', ''), font=self.S(52), fill=INK)
            d.text((40, 1180), p.get('riga', ''), font=self.S(50), fill=INK); d.text((40, 1250), p.get('sotto', ''), font=self.S(44), fill=(130, 128, 138)); self.save(n, self._cornice(im))
        elif schermo == 'recensioni':
            stelle = p.get('stelle', [3, 2, 3]); date = p.get('date', ['', '', ''])
            im = Image.new('RGB', (w, h), (255, 255, 255)); d = ImageDraw.Draw(im); d.text((44, 140), p.get('titolo', 'Recensioni'), font=self.BG(76), fill=INK)
            for k in range(3):
                y = 300 + k * 350; d.rounded_rectangle((36, y, w - 36, y + 310), 36, fill=(241, 240, 245))
                for s_ in range(5): self._stella(d, 92 + s_ * 66, y + 70, 28, YEL if s_ < stelle[k] else (206, 204, 214))
                d.text((w - 70, y + 70), date[k], font=self.S(44), fill=RED, anchor='rm')
                for q_ in range(3): d.rounded_rectangle((66, y + 130 + q_ * 50, w - (90, 170, 320)[q_], y + 156 + q_ * 50), 13, fill=(210, 208, 218))
            self.save(n, self._cornice(im))
        elif schermo == 'chiamata':
            nome = p.get('nome', ''); F = self.BG(82); lw = F.getlength(nome)
            if lw > w - 80: F = self.BG(82 * (w - 80) / lw)
            im = Image.new('RGB', (w, h), (24, 22, 34)); d = ImageDraw.Draw(im); d.ellipse((w / 2 - 120, 240, w / 2 + 120, 480), fill=(70, 66, 92))
            d.text((w / 2, 360), (p.get('lettera') or nome[:1]).upper(), font=self.BG(140), fill=PAP, anchor='mm'); d.text((w / 2, 580), nome, font=F, fill=PAP, anchor='mm')
            d.text((w / 2, 680), p.get('stato', 'squilla...'), font=self.S(56), fill=(170, 166, 190), anchor='mm'); d.ellipse((w / 2 - 95, 1130, w / 2 + 95, 1320), fill=RED)
            d.rounded_rectangle((w / 2 - 52, 1212, w / 2 + 52, 1240), 14, fill=PAP); self.save(n, self._cornice(im))
        elif schermo in ('scheda', 'video'):
            nome = p.get('nome', ''); F = self.BG(84); lw = F.getlength(nome)
            if lw > w - 90: F = self.BG(84 * (w - 90) / lw)
            im = Image.new('RGB', (w, h), (255, 255, 255)); d = ImageDraw.Draw(im); d.text((44, 960), nome, font=F, fill=INK)
            [self._stella(d, 74 + k * 74, 1110, 32, YEL) for k in range(int(p.get('stelle', 5)))]
            d.text((430, 1110), p.get('stato', ''), font=self.S(48), fill=(20, 150, 80), anchor='lm'); d.rounded_rectangle((40, 1190, w - 40, 1340), 75, fill=rgb(p.get('colore_bottone', VIO)))
            d.text((w / 2, 1265), p.get('bottone', ''), font=self.S(58), fill=PAP, anchor='mm')
            mk = Image.new('L', (W, H), 0); ImageDraw.Draw(mk).rounded_rectangle((20, 20, W - 21, H - 21), 94, fill=255); mk = np.array(mk)
            base = np.array(self._cornice(im))
            if schermo == 'scheda': base[(mk > 128) & (np.arange(H)[:, None] < 930)] = 0     # la finestra del video, in alto
            else: base[mk > 128] = 0                                                        # tutto lo schermo e' video
            base[46:95, W // 2 - 105:W // 2 + 105] = (12, 11, 16, 255); self.save(n, base)
        elif schermo == 'immagine':
            self.save(n, self._cornice(self._copri(Image.open(p['file']).convert('RGB'), w, h)))
        else:
            raise ValueError(f"schermo del telefono non previsto: {schermo}")


COSTRUTTORI = {
    'parola': lambda T, n, p: T.parola(n, p['testo'], p['colore'], p['lato'], p.get('dimensione', 380), p.get('track', -10)),
    'pillola': lambda T, n, p: T.pillola(n, p['testo'], p['fondo'], p['colore'], p.get('dimensione', 92)),
    'marchio': lambda T, n, p: T.marchio(n, p['logo'], p['testo']),
    'logo': lambda T, n, p: T.logo(n, p['logo'], p.get('colore', PAP), p.get('lato', INK)),
    'mezzitoni': lambda T, n, p: T.mezzitoni(n, p['colore'], p['punti'], p.get('inverso', False)),
    'immagine': lambda T, n, p: T.immagine(n, p['file'], p.get('ritaglio'), p.get('spenta', False)),
    'ritaglio': lambda T, n, p: T.ritaglio(n, p['file']),
    'cartellino': lambda T, n, p: T.cartellino(n, p['testo'], p.get('fondo', YEL), p.get('colore', INK)),
    'croce': lambda T, n, p: T.croce(n, p.get('colore', RED)),
    'telefono': lambda T, n, p: T.telefono(n, p['schermo'], **{k: v for k, v in p.items() if k not in ('nome_trama', 'tipo', 'schermo')}),
}


def costruisci(copione, cartella, clip=None):
    """Disegna tutte le trame del copione. Quelle gia' fatte con gli stessi dati non si rifanno. Restituisce le larghezze dei sottotitoli."""
    car = copione['caratteri']; T = Trame(cartella, car['grande'], car['piccolo'], clip)
    indice_file = os.path.join(cartella, 'indice.json')
    try: indice = json.load(open(indice_file))
    except (OSError, ValueError): indice = {}
    firma = lambda x: hashlib.sha256(json.dumps([x, car], sort_keys=True, ensure_ascii=False).encode()).hexdigest()[:20]
    nuovo = {}
    for spec in copione.get('trame', []):
        n = spec['nome']; f = firma(spec); nuovo[n] = f
        if indice.get(n) == f and os.path.exists(os.path.join(cartella, n + '.npy')):
            if spec['tipo'] == 'telefono': T._base_telefono_fatta = True
            continue
        if spec['tipo'] not in COSTRUTTORI: raise ValueError(f"trama non prevista: {spec['tipo']}")
        COSTRUTTORI[spec['tipo']](T, n, {k: v for k, v in spec.items() if k != 'nome'})
    if any(s['tipo'] == 'telefono' for s in copione.get('trame', [])) and not os.path.exists(os.path.join(cartella, 'dev_s.npy')): T._base_telefono()
    f = firma(copione.get('parole', [])); nuovo['#sottotitoli'] = f; larghezze_file = os.path.join(cartella, 'sottotitoli.json')
    if indice.get('#sottotitoli') == f and os.path.exists(larghezze_file): M = json.load(open(larghezze_file))
    else: M = T.sottotitoli(copione.get('parole', [])); json.dump(M, open(larghezze_file, 'w'))
    json.dump(nuovo, open(indice_file, 'w'))
    return M
