# builds apex-risposta
import scenes
scenes.R.build("/home/user/Apexmedia-website/reels/apex-risposta/", bed=scenes.BED, root=scenes.ROOT)

# micro-sounds a bit lower so they never cover the voice (sparkle / flutter / snip are the brightest)
import re
p = '/home/user/Apexmedia-website/reels/apex-risposta/index.html'; h = open(p).read()
def lower(m):
    tag = m.group(0); k = 0.45 if re.search(r'sfx/(sparkle|flutter|snip|swoosh)\.mp3', tag) else 0.55
    return re.sub(r'data-volume="([\d.]+)"', lambda v: 'data-volume="%.3f"' % (float(v.group(1)) * k), tag)
open(p, 'w').write(re.sub(r'<audio id="fx\d+"[^>]*>', lower, h))
