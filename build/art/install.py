"""python3 build/art/install.py DIR   puts finished places (DIR/p/*.webp, DIR/*-info.json) into Rift's assets and world.json."""
import sys, os, json, glob, shutil
W = 'source/data/assets/world/'; d = sys.argv[1]; os.makedirs(W + 'p', exist_ok=True); f = W + 'world.json'; w = json.load(open(f)) if os.path.exists(f) else {'champs': {}}; w.setdefault('places', {})
for i in sorted(glob.glob(d + '/*-info.json')):
    pid = os.path.basename(i)[:-10]; w['places'][pid] = json.load(open(i)); [shutil.copy(x, W + 'p/') for x in glob.glob(f'{d}/p/{pid}.webp') + glob.glob(f'{d}/p/{pid}-*.webp')]; print(pid, w['places'][pid])
json.dump(w, open(f, 'w'), separators=(',', ':'))
