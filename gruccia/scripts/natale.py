import sys, os, json, base64, io, glob
from PIL import Image, ImageFilter
RAW, OUT, MAN = sys.argv[1:4]
man = json.load(open(MAN))
for f in sorted(glob.glob(os.path.join(RAW, "*.png"))):
    n = os.path.basename(f)[:-4]
    im = Image.open(f).convert("RGB")
    s = min(1, 2400 / max(im.size))
    im = im.resize((round(im.width*s), round(im.height*s)), Image.LANCZOS).filter(ImageFilter.UnsharpMask(1.0, 35, 2))
    rel = f"foto/natale-{n}"
    im.save(os.path.join(OUT, rel + ".webp"), "WEBP", quality=84, method=6)
    t = im.copy(); t.thumbnail((16, 16)); b = io.BytesIO(); t.save(b, "WEBP", quality=40)
    man[rel] = [im.width, im.height, "data:image/webp;base64," + base64.b64encode(b.getvalue()).decode()]
    print(rel, im.size, os.path.getsize(os.path.join(OUT, rel + ".webp"))//1024, "KB")
json.dump(man, open(MAN, "w"), separators=(",", ":"))
if not os.path.exists(os.path.join(RAW, "hero.png")): sys.exit(0)
og = Image.open(os.path.join(RAW, "hero.png")).convert("RGB")
w, h = og.size; ch = round(w * 630 / 1200); og = og.crop((0, (h-ch)//2, w, (h-ch)//2+ch)).resize((1200, 630), Image.LANCZOS)
og.save(os.path.join(OUT, "..", "og.jpg"), quality=86)
