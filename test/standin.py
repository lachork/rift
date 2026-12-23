"""Stand-in paintings for the world, so the engine can be judged before the real ones arrive. Python + numpy + Pillow. Run after a build: python3 test/standin.py [web/assets/world] [ids...]
They are drawn from noise: sky, a light, ridges or stones at several depths, water. Never committed and never shipped."""
import sys, os, json, numpy as np
from PIL import Image
out = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(__file__), '..', 'web/assets/world'); os.makedirs(out + '/p', exist_ok=True)
W, H = 1920, 1080; Y, X = np.mgrid[0:H, 0:W].astype(np.float32); u = X / W; v = Y / H; asp = W / H
def noise(sx, sy, seed, octs=5):
    r = np.random.default_rng(seed); o = np.zeros((H, W), np.float32); a = .5; t = 0
    for _ in range(octs):
        g = (r.random((max(2, int(sy) + 2), max(2, int(sx) + 2))) * 255).astype(np.uint8); im = np.asarray(Image.fromarray(g).resize((W, H), Image.BICUBIC), np.float32) / 255; o += a * im; t += a; a *= .5; sx *= 2; sy *= 2
    return o / t
sst = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
C = lambda *c: np.array(c, np.float32)
# sky top, sky low, light, stone, light x y, water line or 0, kind
P = dict(hall=(C(.012,.03,.07),C(.05,.14,.20),C(.35,.95,.90),C(.03,.05,.08),.5,.42,.60,'mono'), counter=(C(.03,.02,.05),C(.16,.07,.07),C(1,.42,.18),C(.035,.03,.045),.5,.5,0,'cliff'), duo=(C(.04,.05,.13),C(.20,.20,.34),C(.8,.85,1),C(.05,.06,.11),.36,.24,.72,'ridge'),
  game=(C(.01,.02,.04),C(.03,.06,.09),C(.95,.7,.3),C(.025,.04,.05),.5,.45,0,'ridge'), stats=(C(.006,.01,.04),C(.05,.07,.18),C(.6,.72,1),C(.03,.04,.08),.5,.52,.58,'mono'), ember=(C(.05,.012,.01),C(.42,.12,.03),C(1,.45,.12),C(.05,.022,.02),.62,.5,.76,'ridge'),
  frost=(C(.05,.10,.18),C(.35,.52,.66),C(.8,.95,1),C(.10,.16,.24),.3,.32,.74,'ridge'), astral=(C(.02,.01,.07),C(.16,.08,.32),C(.75,.6,1),C(.05,.03,.10),.6,.35,.68,'mono'), bloom=(C(.06,.03,.10),C(.38,.18,.36),C(1,.75,.92),C(.08,.04,.10),.66,.28,.72,'ridge'),
  grove=(C(.02,.05,.03),C(.16,.30,.14),C(.75,1,.5),C(.02,.05,.03),.4,.35,.80,'mono'), storm=(C(.015,.025,.05),C(.10,.16,.28),C(.65,.78,1),C(.025,.035,.06),.55,.38,.70,'ridge'), forge=(C(.04,.025,.02),C(.32,.17,.07),C(1,.62,.25),C(.05,.035,.03),.5,.55,0,'mono'))
want = sys.argv[2:] or list(P); J = {'champs': {}, 'places': {}}
for pid in want:
    top, low, lc, st, lx, ly, wl, kind = P[pid]; s = abs(hash(pid)) % 1000 if False else sum(map(ord, pid)); hor = wl or .66
    n1 = noise(5, 3, s); n2 = noise(9, 4, s + 1); cl = noise(6 + 4 * 1, 7, s + 2); k = sst(0, hor, v)[..., None]
    c = top * (1 - k) + low * k; c = c * (.45 + 1.1 * n1[..., None]) + low * .9 * sst(.52, .8, cl * .7 + n2 * .3)[..., None] * (.3 + .7 * k)
    d = np.zeros((H, W), np.float32); L = np.zeros((H, W), np.float32); r2 = ((u - lx) * asp) ** 2 + (v - ly) ** 2
    if pid in ('hall', 'counter', 'game', 'forge'): x = np.abs((u - lx) * asp + .012 * np.sin(v * 9) + (n2 - .5) * .02); hw = .010 * sst(.02, .25, v) * sst(hor + .02, hor - .12, v); core = np.where(x < hw, 1, np.exp(-(x - hw) * 90)) * sst(0, .10, v) * sst(hor + .01, hor - .03, v); gl = np.exp(-x * 5) * np.exp(-((v - ly) * 1.6) ** 2)
    else: rad = .055; q = np.sqrt(r2); core = sst(rad, rad - .006, q); gl = np.exp(-np.maximum(q - rad, 0) * 5)
    stars = (np.random.default_rng(s).random((H, W)) > .9994) * sst(hor, .1, v); stars = np.asarray(Image.fromarray((stars * 255).astype(np.uint8)).resize((W, H)), np.float32) / 255
    c = c + lc * (gl * .42)[..., None] + (lc * .6 + .5) * core[..., None] + stars[..., None] * .7; L = np.maximum(np.maximum(core, gl * .25), stars)
    rng = np.random.default_rng(s + 5); tex = noise(60, 40, s + 9, 5); streak = noise(130, 10, s + 10, 4)
    def put(m, depth, tint, rim):
        global c, d, L
        lit = rim * np.exp(-np.sqrt(r2) * 2.2); haze = low * .55 + lc * .10; f = np.clip(1 - depth * 1.25, 0, 1) ** 1.6; col = tint * (.35 + 1.5 * tex[..., None]) * (.7 + .6 * streak[..., None]); col = col * (1 - f) + haze * f * (.6 + .5 * n1[..., None]) + lc * (lit * .75)[..., None]
        m3 = m[..., None]; c = c * (1 - m3) + col * m3; dd = depth + (.03 * (tex - .5) if depth > .2 else 0); d = d * (1 - m) + dd * m; L = L * (1 - m) + np.clip(lit * .5, 0, 1) * m
    layers = 6 if kind != 'cliff' else 5
    if kind == 'mono':
        for i in range(7):
            z = .10 + .13 * i; sz = .035 + .10 * (i / 6) ** 2.2; off = .10 + .80 * (i / 6) ** 1.7
            for sg in (-1, 1):
                cx = .5 + sg * off * .62 + rng.uniform(-.012, .012); th = hor + .02 + .40 * (i / 6) ** 1.8; tp = hor - (.16 + .62 * (i / 6) ** 1.1) * rng.uniform(.85, 1.1); lean = rng.uniform(-.03, .03)
                x = (u - cx - lean * (v - th)) / sz; edge = (streak - .5) * .10; bev = np.clip(1.02 - np.abs(x), 0, 1); top_ = tp + .05 * np.abs(x + .3 * sg) + .012 * (tex - .5) * 6 * sz * 4
                m = sst(1, .97, np.abs(x) + edge * .5) * sst(top_ - .002, top_ + .002, v) * sst(th + .003, th - .003, v); inner = np.exp(-((x * sg + 1) * 5) ** 2) if sg > 0 else np.exp(-((x + 1) * 0 + (1 - x) * 5) ** 2)
                put(m, z, st * (.8 + .5 * bev[..., None]), 1.7 * (inner if sg > 0 else np.exp(-((1 - x) * 5) ** 2)))
                if i > 2: ln = np.exp(-((x) * 16) ** 2) * m * sst(.4, .6, noise(3, 14, s + 40 + i, 2)); c += (C(.95, .70, .30) * .30 * ln[..., None]); L = np.maximum(L, ln * .35)
    elif kind == 'cliff':
        for i in range(5):
            z = .15 + .17 * i; w = .10 + .085 * i
            for sg, tn in ((-1, C(1, .42, .18)), (1, C(.35, .6, 1))):
                e = w + (noise(2, 5, s + i * 3 + (sg > 0), 5) - .5) * .30 + .10 * (v - .5) * (1 if i % 2 else -1); x = (u if sg < 0 else 1 - u); m = sst(e + .002, e - .002, x); lc0 = lc; put(m, z, st * .9 + tn * .05, 0); ed = np.exp(-np.abs(x - e) * 26) * m * np.exp(-((v - .5) * 1.4) ** 2); c += tn * (ed * .38)[..., None]; L = np.maximum(L, ed * .4)
    else:
        for i in range(layers):
            z = .10 + .15 * i; b = hor - .20 + .10 * i if not wl else hor - .19 + .035 * i; rg = b + (noise(3 + i, 1, s + 20 + i, 7)[0] - .5) * (.42 - .03 * i) - .10 * np.abs(u[0] - lx) * (i / 3); m = sst(rg - .0015, rg + .0015, v); g = np.exp(-np.maximum(v - rg, 0) * 30); put(m, z, st, g * 1.6)
    if wl: # still water: the picture above it, upside down, and darker to the front
        yy = np.clip((wl - (v - wl) * 1.0) * H, 0, H - 1).astype(int)[:, 0]; ref = c[yy]; blur = np.asarray(Image.fromarray((np.clip(ref, 0, 1) * 255).astype(np.uint8)).resize((W, H // 14)).resize((W, H), Image.BICUBIC), np.float32) / 255; t = (v - wl) / (1 - wl); rl = np.exp(-(((u - lx) * asp) * (5 - 3 * t)) ** 2)
        wt = blur * (.55 - .30 * t[..., None]) + top * .5 + lc * (rl * (.18 + .12 * n2) * sst(1.05, .2, t))[..., None]; m = sst(wl - .001, wl + .003, v) * (d < .001 + np.where(v > wl, 2, 0)); keep = np.zeros_like(d)
        if kind == 'mono': keep = (d > .05) * (v > wl) * 1.0
        m = m * (1 - keep); c = c * (1 - m[..., None]) + wt * m[..., None]; d = d * (1 - m) + (.05 + .95 * np.clip(t, 0, 1) ** .8) * m; L = L * (1 - m) + (rl * .30 * sst(1.1, .1, t)) * m
    c = np.clip(c, 0, 1) ** .8; Image.fromarray((c * 255).astype(np.uint8)).save(f'{out}/p/{pid}.webp', quality=88)
    mp = np.concatenate([np.clip(d, 0, 1), np.clip(L, 0, 1)], 1); Image.fromarray((mp * 255).astype(np.uint8)).resize((1920, 540), Image.LANCZOS).save(f'{out}/p/{pid}-map.webp', quality=92)
    J['places'][pid] = dict(light=[lx, ly], water=[wl, 1] if wl else None, calm=[.3, .4, .7, .8]); print(pid)
J['champs'] = {'Jinx': {'f': [.47, .30]}, 'Ahri': {'f': [.5, .28]}, 'Annie': {'f': [.5, .3]}, 'Lux': {'f': [.5, .3]}}
json.dump(J, open(out + '/world.json', 'w')); json.dump(sorted('p/' + f for f in os.listdir(out + '/p')), open(out + '/files.json', 'w'))
