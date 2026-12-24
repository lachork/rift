"""How readable light text (#E8EEF6) is over each place's calm area: the typical spot, and the brightest half percent."""
import json, numpy as np, sys
from PIL import Image
W = 'source/data/assets/world/' if len(sys.argv) < 2 else sys.argv[1]; J = json.load(open('source/data/assets/world/world.json'))['places']
lin = lambda c: np.where(c <= .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4); lum = lambda a: lin(np.asarray(a, float) / 255) @ [.2126, .7152, .0722]; T = lum([232, 238, 246]) + .05
for p, v in J.items():
    a = np.asarray(Image.open(f'{W}p/{p}.webp').convert('RGB').resize((1280, 720), Image.BOX)); x0, y0, x1, y1 = v['calm']; L = lum(a[int(y0 * 720):int(y1 * 720), int(x0 * 1280):int(x1 * 1280)]); print(f'{p:8} typical {T / (np.median(L) + .05):5.1f}  worst {T / (np.percentile(L, 99.5) + .05):5.1f}  below 4.5: {100 * np.mean(T / (L + .05) < 4.5):.2f}%')
