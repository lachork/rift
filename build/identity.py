"""Checks source/data/identity.json: every champion has a soul, its colours read on Rift's dark ground, and no two feel the same. Run: python3 build/identity.py [-v]
p is [direction in degrees (0 right, 90 up), count, speed, angularity, density, weight, spin, rhythm]; all but the first two run 0..1 (spin -1..1)."""
import json, math, os, sys
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
REALMS = 'ember frost storm grove dune deep mist astral shade forge bloom dawn'.split()
SIGS = 'cuts volley shatter blaze tide bloom gale thunder orbit chains clock ink stars quake roots veil prism swarm'.split()
WEATHER = 'embers ash snow sleet rain leaves petals sand dust motes sparks bubbles mist stars smoke spores feathers glints shards'.split()
GROUND = '#0B1524'
D = json.load(open(ROOT + '/source/data/identity.json', encoding='utf8')); ids = [c['id'] for c in json.load(open(ROOT + '/source/data/champions.json', encoding='utf8'))]
bad = []
rgb = lambda h: [int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)]; lin = lambda v: v / 12.92 if v <= .04045 else ((v + .055) / 1.055) ** 2.4
lum = lambda h: sum(k * lin(v) for k, v in zip((.2126, .7152, .0722), rgb(h))); contrast = lambda a, b: (max(lum(a), lum(b)) + .05) / (min(lum(a), lum(b)) + .05)
def lab(h):
    r, g, b = map(lin, rgb(h)); l, m, s = [max(0, x) ** (1 / 3) for x in (.4122214708 * r + .5363325363 * g + .0514459929 * b, .2119034982 * r + .6806995451 * g + .1073969566 * b, .0883024619 * r + .2817188376 * g + .6299787005 * b)]
    return .2104542553 * l + .793617785 * m - .0040720468 * s, 1.9779984951 * l - 2.428592205 * m + .4505937099 * s, .0259040371 * l + .7827717662 * m - .808675766 * s
if set(D) != set(ids): bad.append(f'missing {sorted(set(ids) - set(D))}, unknown {sorted(set(D) - set(ids))}')
for k, d in D.items():
    p = d['p']; ok = d['realm'] in REALMS and d['sig'] in SIGS and d['weather'][0] in WEATHER and 0 < d['weather'][1] <= 1 and len(p) == 8 and 1 <= p[1] <= 12 and all(0 <= p[i] <= 1 for i in (2, 3, 4, 5, 7)) and -1 <= p[6] <= 1 and len(d['mood']) == 2
    if not ok: bad.append(f'{k}: a value is out of range')
    if contrast(d['a'], GROUND) < 4.5: bad.append(f"{k}: colour a {d['a']} is too dark for text ({contrast(d['a'], GROUND):.1f})")
W = [.3, .22, .10, .12, .07, .22, .16, .13]  # how much each number changes what you see
def apart(x, y):
    p, q = x['p'], y['p']; t = abs(p[0] - q[0]) % 360; t = min(t, 360 - t) / 90
    s = sum(w * min(1, v) for w, v in zip(W, [t, abs(p[1] - q[1]) / 4, *[abs(p[i] - q[i]) / (.5 if i != 6 else .8) for i in range(2, 8)]]))
    c = math.dist(lab(x['a']), lab(y['a'])) + .5 * math.dist(lab(x['b']), lab(y['b']))
    return s, c, s + min(.5, c * 1.4)
pairs = []; ks = sorted(D)
for i, x in enumerate(ks):
    for y in ks[i + 1:]:
        if D[x]['sig'] != D[y]['sig']: continue
        s, c, t = apart(D[x], D[y]); same = D[x]['realm'] == D[y]['realm']; pairs.append((round(t, 2), round(s, 2), round(c, 2), x, y, D[x]['sig'], same))
        if same and (s < .35 or t < .5) or t < .36: bad.append(f'{x} and {y} enter too alike ({D[x]["sig"]}, shape {s:.2f}, colour {c:.2f})')
pairs.sort()
if '-v' in sys.argv:
    for r in pairs[:14]: print(r)
    for n, L in (('realm', REALMS), ('sig', SIGS)): print(n, {q: sum(d[n] == q for d in D.values()) for q in L})
if bad: sys.exit('identity.json:\n  ' + '\n  '.join(bad))
print(f'identity: {len(D)} champions, closest pair {pairs[0][3]} / {pairs[0][4]} at {pairs[0][0]}')
