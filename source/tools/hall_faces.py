"""Finds every champion's face again in the cards made for the wall (source/data/assets/world/card), so the portrait's flight starts and lands exactly on it.
Run after the cards change: python3 source/tools/hall_faces.py [folder with the cards]
build/hall_faces.json: id -> [face x, y, size in the 1280 x 720 painting, the 3:4 cut used when a card is missing: x, y, width, then the face in the card: left, top, width as shares of its width and height]"""
import cv2, json, os, sys
import numpy as np
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); A = R + '/source/data/assets/'; F = R + '/build/hall_faces.json'; D = sys.argv[1] if len(sys.argv) > 1 else A + 'world/card'
faces = json.load(open(F)); weak = []
for id, v in faces.items():
    x, y, w = v[:3]; card = cv2.imread(f'{D}/{id}.webp'); art = cv2.imread(f'{A}cine/{id}.webp')
    if card is None or art is None: faces[id] = v[:6]; continue
    p = art[max(0, y):y + w, max(0, x):x + w]; H, W = card.shape[:2]; best = (-1,)
    def look(lo, hi, step, box=None):
        global best
        s = lo
        while s <= hi:
            t = cv2.resize(p, (max(8, round(p.shape[1] / w * s)), max(8, round(p.shape[0] / w * s))), interpolation=cv2.INTER_AREA if s < w else cv2.INTER_LINEAR)
            if t.shape[0] < H and t.shape[1] < W:
                r = cv2.matchTemplate(card, t, cv2.TM_CCOEFF_NORMED); _, k, _, at = cv2.minMaxLoc(r)
                if k > best[0]: best = (k, at[0], at[1], s)
            s *= step
    look(W * .25, W * .85, 1.04); look(best[3] * .97, best[3] * 1.03, 1.005)
    k, a, b, s = best; faces[id] = v[:6] + [round(float(q), 4) for q in ((a - max(0, -x) / w * s) / W, (b - max(0, -y) / w * s) / H, s / W)]
    if k < .8: weak.append((id, round(float(k), 2)))
json.dump(faces, open(F, 'w'), separators=(',', ':')); print(len(faces), 'faces; look at these by eye:', weak)
