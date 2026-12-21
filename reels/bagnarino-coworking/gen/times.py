# voice moments (seconds) of assets/audio/vo.mp3, from the whisper transcript (assets/audio/transcript.json)
import json, os
_here = os.path.dirname(os.path.abspath(__file__))
_d = json.load(open(os.path.join(_here, '..', 'assets', 'audio', 'transcript.json')))
WORDS = _d if isinstance(_d, list) else _d.get('words', _d)
T = dict(
    start=0.0, alessandria=1.09, incentro=2.06, scrivania=3.09, da10=4.11, dieci=4.22, venti=5.02, giornata=5.54,
    wifi=6.75, stampe=7.65, incluse=8.09, prenoti=8.70, online=9.20, paghi=9.73, cambi=10.54, disdici=11.30, gratis=11.80,
    iposti=12.32, solo=13.00, quattro=13.40, bagnarino=14.06, prenota=15.36, link=16.04, close=16.75, END=18.6,
)
