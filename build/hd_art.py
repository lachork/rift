"""HD champion art: Riot's full-size splash art (1920x1080, from CommunityDragon's copy of the League client files), saved as WebP in
source/data/assets/hd/<id>.webp. Used on big screens only (the intro scene and the champion banner); phones keep the small copies.
Run by the "HD art" GitHub workflow, because Claude sessions can't reach Riot's image servers. A champion without one keeps its old art."""
import json, os, sys, io, urllib.request
from PIL import Image
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); OUT = ROOT + '/source/data/assets/hd'; os.makedirs(OUT, exist_ok=True)
meta = json.load(open(ROOT + '/source/data/assets/meta.json')); keys = meta['key']
def get(u):
    try:
        with urllib.request.urlopen(urllib.request.Request(u, headers={'User-Agent': 'Rift art build'}), timeout=60) as r: return r.read()
    except Exception as e:
        if not errs: print('first failure:', u, repr(e)[:300])
        errs.append(u); return None
done = bad = 0; errs = []
for cid, num in sorted(keys.items()):
    CD = 'https://raw.communitydragon.org/latest/plugins/rcp-be-lol-game-data/global/default/'
    j = get(CD + f'v1/champions/{num}.json'); b = None
    try:
        sk = json.loads(j)['skins'][0] if j else {}
        for k in ('uncenteredSplashPath', 'splashPath'):
            pth = sk.get(k) or ''
            if done + bad == 0: print('path for', cid, k, repr(pth)[:200])
            if pth.startswith('/lol-game-data/assets/'): b = b or get(CD + pth[len('/lol-game-data/assets/'):].lower())
    except Exception as e: print('bad champion file', cid, repr(e)[:120])
    if done + bad == 0: print('cdragon gave', None if not b else len(b))
    b = b or get(f'https://ddragon.leagueoflegends.com/cdn/img/champion/splash/{cid}_0.jpg')
    if not b: print('missing', cid); bad += 1; continue
    im = Image.open(io.BytesIO(b)).convert('RGB'); w, h = im.size
    if w < 1200: print('too small', cid, im.size); bad += 1; continue
    t = 16 / 9; im = im.crop(((w - h * t) // 2, 0, (w + h * t) // 2, h)) if w / h > t + .01 else im.crop((0, (h - w / t) // 2, w, (h + w / t) // 2)) if w / h < t - .01 else im
    if im.size[0] > 1920: im = im.resize((1920, 1080), Image.LANCZOS)
    im.save(f'{OUT}/{cid}.webp', 'WEBP', quality=80, method=6); done += 1
print(f'{done} saved, {bad} missing'); sys.exit(1 if done < len(keys) * .9 else 0)
