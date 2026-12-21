# voice moments (seconds) of assets/audio/vo.mp3, from the whisper transcript (assets/audio/transcript.json)
import json, os
_here = os.path.dirname(os.path.abspath(__file__))
_d = json.load(open(os.path.join(_here, '..', 'assets', 'audio', 'transcript.json')))
WORDS = _d if isinstance(_d, list) else _d.get('words', _d)
T = dict(
    start=0.0, marco=2.03, ufficio=2.80, contratto=3.29, bollette=4.19, internet=5.03, stampante=5.86, emese=6.38, paga=7.80,
    luca=8.65, bagnarino=9.95, incentro=11.53, corso=12.35, mezza=13.94, giornata2=15.56, venti=16.54,
    scrivania=17.08, wifi=18.12, stampe=19.12, incluse=19.90, viene=20.96, volte=21.36, carnet=22.32, ingressi=23.26, c180=23.86,
    quasi=24.96, mese=26.12, m240=27.55, vuole=28.47, sua=29.25, postazione=30.24, m290=31.26,
    se=32.47, disdice=33.56, venti2=34.67, eogni=35.88, dieci2=36.21, undicesima=37.13, regalo=38.06,
    leposti=38.71, postazioni=38.83, quattro=39.64, dal=40.14, prenotazione=41.36,
    marco2=42.41, quando=43.73, luca2=44.70, solo=45.18, giorni=45.68, prenotaf=46.68, link=48.26, close=49.05, END=51.05,
)
