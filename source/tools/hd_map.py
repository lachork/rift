"""Where a champion's small cinematic picture (assets/cine) sits inside the whole one (assets/hd), so one face position works for both.
Writes source/data/assets/world/hd.json: {Id: [scale x, offset x, scale y, offset y]} in shares of the picture: hd = offset + scale * cine. Run again when art changes. Needs OpenCV."""
import cv2, glob, json, os, numpy as np
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))) + '/data/assets/'; out = {}; bad = []
det = cv2.SIFT_create(4000); m = cv2.BFMatcher()
for f in sorted(glob.glob(R + 'hd/*.webp')):
    i = os.path.basename(f)[:-5]; a = cv2.imread(R + f'cine/{i}.webp', 0); b = cv2.imread(f, 0); k1, d1 = det.detectAndCompute(a, None); k2, d2 = det.detectAndCompute(b, None); n = 0
    if d1 is not None and d2 is not None:
        g = [x for x, y in m.knnMatch(d1, d2, k=2) if x.distance < .78 * y.distance]
        if len(g) >= 8:
            M, inl = cv2.estimateAffinePartial2D(np.float32([k1[x.queryIdx].pt for x in g]), np.float32([k2[x.trainIdx].pt for x in g]), ransacReprojThreshold=4); n = int(inl.sum()) if M is not None else 0
    if n < 8 or abs(M[0, 1]) > .03 or not .25 < M[0, 0] < 2: bad.append((i, n)); continue
    h, w = a.shape; H, W = b.shape; out[i] = [round(float(v), 4) for v in (M[0, 0] * w / W, M[0, 2] / W, M[1, 1] * h / H, M[1, 2] / H)]
os.makedirs(R + 'world', exist_ok=True); json.dump(out, open(R + 'world/hd.json', 'w'), separators=(',', ':')); print(len(out), 'found; not found:', bad)
