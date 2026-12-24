"""python3 build/art/run.py hall --w 640 --spp 48 --out DIR   paints one place. --grade reuses the last render."""
import sys, os, argparse, importlib, json, pickle, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), 'places'))
a = argparse.ArgumentParser(); a.add_argument('place'); a.add_argument('--w', type=int, default=640); a.add_argument('--spp', type=int, default=48); a.add_argument('--out', default='art-out'); a.add_argument('--grade', action='store_true'); a.add_argument('--ss', type=float, default=1.); a.add_argument('--fg', action='store_true'); a = a.parse_args()
os.makedirs(a.out, exist_ok=True); raw = os.path.abspath(f'{a.out}/{a.place}'); M = importlib.import_module(a.place); t = time.time()
from kit import Kit, load
if not a.grade:
    k = Kit(int(round(a.w * a.ss / 16)) * 16, a.spp); M.build(k); print('built', round(time.time() - t), flush=True)
    json.dump({'tw': a.w, **{x: getattr(k, x) for x in ('w', 'h', 'cz', 'cx', 'lens', 'hor', 'vp', 'wz')}}, open(raw + '.json', 'w')); k.render(raw + '.exr', bounces=getattr(M, 'BOUNCES', 4))
    if len(k.fg.objects) and (a.fg or a.w > 1900): k.render(raw + '-fg.exr', fg=True)
    print('rendered', round(time.time() - t), flush=True)
k = json.load(open(raw + '.json')); F = load(raw + '-fg.exr') if os.path.exists(raw + '-fg.exr') else None
info = M.finish(k, load(raw + '.exr'), F, a.out); json.dump(info, open(f'{a.out}/{a.place}-info.json', 'w')); print('done', round(time.time() - t), flush=True)
