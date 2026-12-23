"""Cuts each champion's card out of the art Rift already has, framed on the face, and notes where every face is. Colours and drawing stay as they are.
The faces are found by looking for the round icon inside the bigger picture; the few it can't find are written down below."""
import cv2, json, os, sys, numpy as np
from PIL import Image
A = 'source/data/assets/'; OUT = A + 'world/'
MAN = {"Braum":[.495,.25,.16],"Ivern":[.5,.31,.22],"AurelionSol":[.585,.44,.22],"Camille":[.555,.33,.15],"Cassiopeia":[.50,.28,.14],"Darius":[.555,.28,.16],"Fiora":[.54,.24,.15],"Gragas":[.505,.28,.17],"Jhin":[.5,.27,.14],"Kennen":[.47,.31,.18],"Khazix":[.515,.31,.16],"Kindred":[.525,.31,.15],"Malphite":[.495,.36,.22],"Renekton":[.49,.27,.2],"Orianna":[.48,.29,.13],"Ryze":[.628,.33,.13],"Shaco":[.525,.29,.16],"Sona":[.53,.29,.14],"Taric":[.575,.27,.13],"Trundle":[.46,.25,.15],"Viktor":[.5,.27,.15],"Xerath":[.48,.32,.18],"Yasuo":[.495,.27,.14],"Warwick":[.49,.38,.18],"Riven":[.515,.34,.13],"Lux":[.53,.33,.13],"Udyr":[.54,.32,.15]}

def find(art, tpl, lo, hi, n=40):
    """Best place and width (as shares of art's width) of tpl inside art."""
    W = 720; a = cv2.resize(art, (W, round(art.shape[0] * W / art.shape[1])), interpolation=cv2.INTER_AREA); best = (-1,)
    for s in np.geomspace(lo, hi, n):
        w = int(s * W); h = round(w * tpl.shape[0] / tpl.shape[1])
        if h >= a.shape[0] or w >= W or w < 16: continue
        r = cv2.matchTemplate(a, cv2.resize(tpl, (w, h), interpolation=cv2.INTER_AREA), cv2.TM_CCOEFF_NORMED); _, v, _, p = cv2.minMaxLoc(r)
        if v > best[0]: best = (float(v), (p[0] + w / 2) / W, (p[1] + h / 2) / a.shape[0], w / W)
    return best

if __name__ == '__main__':
    m = json.load(open(A + 'meta.json')); sp = m['sprites']['champ']; sh = np.asarray(Image.open(A + 'champs.webp').convert('RGB')); C = sh.shape[1] // sp['cols']; os.makedirs(OUT + 'card', exist_ok=True); champs = json.load(open(OUT + 'world.json')).get('champs', {}) if len(sys.argv) > 1 else {}
    for i, id in enumerate(m['ids']):
        if len(sys.argv) > 1 and id not in sys.argv[1:]: continue  # name a few to redo only those
        cine, hd = [np.asarray(Image.open(f'{A}{d}/{id}.webp').convert('RGB')) for d in ('cine', 'hd')]
        b = int(C * .08); y, x = i // sp['cols'] * C, i % sp['cols'] * C; ic = sh[y + b:y + C - b, x + b:x + C - b]
        if id in MAN: fx, fy, s = MAN[id]; v = 1
        else: v, fx, fy, s = find(cine, ic, .045, .5); s /= .84
        # the same face in the uncropped picture: look for the patch around it
        H, W = cine.shape[:2]; r = s * W * 1.1; bx = [int(max(0, fx * W - r)), int(max(0, fy * H - r)), int(min(W, fx * W + r)), int(min(H, fy * H + r))]; p = cine[bx[1]:bx[3], bx[0]:bx[2]]; pw = bx[2] - bx[0]
        q = find(hd, p, pw / W * .35, pw / W * 1.05, 60); k = q[3] * hd.shape[1] / pw  # hd pixels per cine pixel
        hx, hy = q[1] * hd.shape[1] + (fx * W - (bx[0] + bx[2]) / 2) * k, q[2] * hd.shape[0] + (fy * H - (bx[1] + bx[3]) / 2) * k
        cw = s * W * k / .46; use = 'hd' if q[0] > .85 and cw > 300 else 'cine'
        if use == 'hd': im, cx, cy, cw = hd, hx, hy, max(cw, 330)
        else: im, cx, cy, cw = cine, fx * W, fy * H, max(s * W / .46, 330)
        cw = min(cw, im.shape[0] * .75, 540); ch = cw * 4 / 3; x0 = np.clip(cx - cw / 2, 0, im.shape[1] - cw); y0 = np.clip(cy - ch * .40, 0, im.shape[0] - ch)
        Image.fromarray(im).resize((360, 480), Image.LANCZOS, box=(x0, y0, x0 + cw, y0 + ch)).save(f'{OUT}card/{id}.webp', quality=82, method=6)
        g = cv2.resize(cine, (64, 36), interpolation=cv2.INTER_AREA) / 255.; L = float((g @ [.2126, .7152, .0722]).mean())
        champs[id] = {'f': [round(float(fx), 3), round(float(fy), 3)], 'lum': round(L, 3)}; print(id, round(v, 2), use, round(q[0], 2), round(k, 2), flush=True)
    f = OUT + 'world.json'; w = json.load(open(f)) if os.path.exists(f) else {'places': {}}; w['champs'] = champs; json.dump(w, open(f, 'w'), separators=(',', ':'))
