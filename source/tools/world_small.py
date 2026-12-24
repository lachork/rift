"""The small still of every place (960x540), shown before the living world is there and wherever it can't be. Run after new paintings: python3 source/tools/world_small.py. Needs Pillow."""
import glob, os
from PIL import Image
P = os.path.dirname(os.path.dirname(os.path.abspath(__file__))) + '/data/assets/world/'; os.makedirs(P + 's', exist_ok=True); n = 0
for f in sorted(glob.glob(P + 'p/*.webp')):
    i = os.path.basename(f)[:-5]
    if i.endswith(('-map', '-fg', '-depth', '-light')): continue
    a = Image.open(f).convert('RGB').resize((960, 540), Image.LANCZOS)
    if os.path.exists(P + f'p/{i}-fg.webp'): g = Image.open(P + f'p/{i}-fg.webp').convert('RGBA').resize((960, 540), Image.LANCZOS); a.paste(g, (0, 0), g)
    a.save(P + f's/{i}.webp', quality=66, method=6); n += os.path.getsize(P + f's/{i}.webp')
print(n // 1024, 'KB')
