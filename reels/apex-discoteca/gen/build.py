# builds apex-discoteca (scenes + the caption layer)
import scenes, captions
from times import T
P = '/home/user/Apexmedia-website/reels/apex-discoteca/'
scenes.R.build(P, bed=scenes.BED, root=scenes.ROOT)
captions.make(P, hide=[(T['cta'] - 0.1, T['epensa'])])
