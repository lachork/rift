"""python3 build/art/install.py DIR   puts finished places (DIR/p/*.webp, DIR/*-info.json) into Rift's assets and world.json."""
import sys, os, json, glob, shutil
import numpy as np
from PIL import Image
from scipy.ndimage import label, center_of_mass
APART = {'grove': (.26, .07), 'mist': (.13, .0)}  # near branches moved outwards, off the seam (share of the width, left and right)
DIM = {'dune': .42}  # near rocks that came out too bright

def near(pid):
    f = f'{W}p/{pid}-fg.webp'
    if pid not in APART and pid not in DIM or not os.path.exists(f): return
    a = Image.open(f).convert('RGBA'); w, h = a.size
    if pid in APART:  # whole twigs and leaves move, nothing is cut through
        q = np.asarray(a); L, n = label(q[..., 3] > 6, np.ones((3, 3))); cx = np.array([c[1] for c in center_of_mass(L > 0, L, range(1, n + 1))]); side = np.concatenate([[0], np.where(cx < w / 2, 1, 2)])[L]; b = np.zeros_like(q)
        for k, d in ((1, -int(w * APART[pid][0])), (2, int(w * APART[pid][1]))): p = np.where((side == k)[..., None], q, 0); p = np.roll(p, d, 1); p[:, d:] = 0 if d < 0 else p[:, d:]; p[:, :max(d, 0)] = 0; b = np.where(p[..., 3:] > 0, p, b)
        a = Image.fromarray(b.astype(np.uint8), 'RGBA')
    if pid in DIM: c = a.split(); a = Image.merge('RGBA', [x.point(lambda v: int(v * DIM[pid])) for x in c[:3]] + [c[3]])
    a.save(f, quality=80, method=6)
W = 'source/data/assets/world/'; d = sys.argv[1]; os.makedirs(W + 'p', exist_ok=True); f = W + 'world.json'; w = json.load(open(f)) if os.path.exists(f) else {'champs': {}}; w.setdefault('places', {})
for i in sorted(glob.glob(d + '/*-info.json')):
    pid = os.path.basename(i)[:-10]; w['places'][pid] = json.load(open(i)); [shutil.copy(x, W + 'p/') for x in glob.glob(f'{d}/p/{pid}.webp') + glob.glob(f'{d}/p/{pid}-*.webp')]; near(pid); print(pid, w['places'][pid])
json.dump(w, open(f, 'w'), separators=(',', ':'))
