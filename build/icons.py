"""Packs the drawn PNGs into icon.icns (Mac) and icon.ico (Windows). Run after icons.js."""
import os, struct
from PIL import Image
D = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'desktop', 'icons')
T = {'icp4': 16, 'icp5': 32, 'icp6': 64, 'ic07': 128, 'ic08': 256, 'ic09': 512, 'ic10': 1024, 'ic11': 32, 'ic12': 64, 'ic13': 256, 'ic14': 512}
out = b''
for t, z in T.items():
    d = open(f'{D}/mac-dark-{z}.png', 'rb').read(); out += t.encode() + struct.pack('>I', len(d) + 8) + d
open(f'{D}/icon.icns', 'wb').write(b'icns' + struct.pack('>I', len(out) + 8) + out)
ims = [Image.open(f'{D}/win-{z}.png') for z in (256, 64, 48, 32, 24, 16)]; ims[0].save(f'{D}/icon.ico', sizes=[(i.width, i.width) for i in ims], append_images=ims[1:])
for z in (16, 24, 32, 48, 64, 256): os.remove(f'{D}/win-{z}.png')
for z in (16, 32, 64, 128, 256):
    for n in ('dark', 'light'): os.remove(f'{D}/mac-{n}-{z}.png')
print(Image.open(f'{D}/icon.icns').info, Image.open(f'{D}/icon.ico').info)
