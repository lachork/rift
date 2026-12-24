"""Builds the whole website and the app's contents into web/. Run: python3 build/build_web.py
source/base.html + source/src -> one page (build_page.py) -> split into index.html, app.js and style.css, with fonts, data and icons beside it.
Nothing in web/ is edited by hand."""
import hashlib, json, os, re, shutil, subprocess, sys, time
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); S = ROOT + '/source/'; W = ROOT + '/web/'
cfg = json.load(open(ROOT + '/config.json')); rd = lambda p: open(p, encoding='utf8').read()
subprocess.run([sys.executable, ROOT + '/build/identity.py'], check=True)  # everybody is somebody, and nobody is twice
subprocess.run([sys.executable, ROOT + '/build/build_page.py'], check=True, cwd=ROOT + '/build')
h = rd(S + 'index.html'); os.remove(S + 'index.html')
icons = W + 'icons'; keep = os.path.isdir(icons) and shutil.move(icons, ROOT + '/.icons')
shutil.rmtree(W, ignore_errors=True); os.makedirs(W)
if keep: shutil.move(ROOT + '/.icons', icons)
# data and art
for f in os.listdir(S + 'data'):
    (shutil.copytree if os.path.isdir(S + 'data/' + f) else shutil.copy)(S + 'data/' + f, W + f)
shutil.copytree(S + 'fonts', W + 'fonts')
# css
css = '\n'.join(re.findall(r'<style data-rift-css>\n?(.*?)</style>', h, re.S)); assert css.count(':root') > 5
face = ''.join(f'@font-face{{font-family:"{n}";font-weight:{w};font-style:normal;font-display:swap;src:url("fonts/{n.lower()}-latin-{w}-normal.woff2") format("woff2")}}\n' for n, ws in (('Cinzel', (600, 700, 800)), ('Barlow', (400, 500, 600, 700))) for w in ws)
reset = ':root{padding-top:env(safe-area-inset-top,0px)}body{margin:0;font:14px system-ui}img{max-width:100%}[hidden]{display:none!important}\n'
open(W + 'style.css', 'w', encoding='utf8').write(face + reset + css + '\n' + rd(S + 'shell.css'))
# script
i = h.index("<script>\n/* this page's own"); js = h[i + 9:h.rindex('</script>')]
js, k = re.subn(r'const SHARE_URL = "[^"]+"', lambda m: 'const SHARE_URL = ' + json.dumps(cfg['site']), js); assert k == 1 # shared links open this site, not the Claude page
open(W + 'app.js', 'w', encoding='utf8').write(js)
body = h[:i] + h[h.rindex('</script>') + 9:]
body = re.sub(r'<style data-rift-css>.*?</style>\n?', '', body, flags=re.S); body = re.sub(r'<(title|meta|link)\b[^>]*>(?:[^<]*</title>)?\n?', '', body)
inline = re.findall(r'<script>(.*?)</script>', body, re.S); body = re.sub(r'<script>.*?</script>', '<script src="intro.js"></script>', body, flags=re.S); assert len(inline) == 1; open(W + 'intro.js', 'w', encoding='utf8').write(inline[0])
open(W + 'boot.js', 'w', encoding='utf8').write('window.RIFT_CONFIG=' + json.dumps(cfg) + ';\n' + rd(S + 'boot.js'))
shutil.copy(S + 'shell.js', W + 'shell.js')
open(W + 'stage.js', 'w', encoding='utf8').write(rd(S + 'stage.js').replace('__LIB__uniform', re.search(r'const LIB = `(.*?)`', rd(S + 'src/flow-aether.js'), re.S).group(1) + 'uniform'))  # the opening, drawn by a worker
shutil.copy(S + 'mini.html', W + 'mini.html'); shutil.copy(S + 'mini.js', W + 'mini.js')  # the desktop app's small in-game window
assert body.count('<script') == 1 and ' onclick=' not in body
CSP = "default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self'; connect-src 'self' blob: data:; media-src 'self' blob:; worker-src 'self'; manifest-src 'self'; base-uri 'none'; form-action 'none'"
pre = ''.join(f'<link rel="preload" href="{f}" as="fetch" crossorigin>' for f in ('champions.json', 'assets/meta.json', 'builds.json', 'stats.json', 'kits.json', 'moves.json', 'changes.json'))
open(W + 'index.html', 'w', encoding='utf8').write(f'''<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta http-equiv="Content-Security-Policy" content="{CSP}"><title>Rift</title><meta name="description" content="Builds, runes, matchups and a plan for the League of Legends game you're in. Unofficial, and not endorsed by Riot Games.">
<link rel="manifest" href="manifest.webmanifest"><link rel="icon" href="icons/icon-dark.svg" media="(prefers-color-scheme: dark)"><link rel="icon" href="icons/icon-light.svg" media="(prefers-color-scheme: light)"><link rel="apple-touch-icon" href="icons/apple-touch-icon.png">
<meta name="apple-mobile-web-app-capable" content="yes"><meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-title" content="Rift"><meta name="apple-mobile-web-app-status-bar-style" content="black-translucent"><meta name="theme-color" content="#010A13">
<link rel="preload" href="assets/world/s/hall.webp" as="image" fetchpriority="high"><style>html{{background:#050B16 url(assets/world/s/hall.webp) 50% 36%/cover no-repeat fixed}}</style>{pre}<link rel="stylesheet" href="style.css"><script src="boot.js"></script></head><body>{body}<noscript>Rift needs JavaScript to run.</noscript><script src="app.js"></script><script src="shell.js"></script></body></html>''')
# an update can take over while a page is loading: the old index.html arrives, then the new version's scripts, and Rift stays empty. So the page and every script carry the same
# stamp, and a script that finds another stamp on the page opens the page again. The handover takes the browser a moment, so it waits a little longer each time, and gives up after six
stamp = hashlib.sha256(''.join(rd(W + f) for f in ('index.html', 'boot.js', 'app.js', 'shell.js', 'style.css')).encode()).hexdigest()[:12]
page = rd(W + 'index.html'); assert page.count('<html lang="en">') == 1; open(W + 'index.html', 'w', encoding='utf8').write(page.replace('<html lang="en">', f'<html lang="en" data-stamp="{stamp}">'))
guard = f'''if (document.documentElement.dataset.stamp !== "{stamp}") {{ let n = 9; try {{ n = Number(sessionStorage.getItem("rift.mixed")) || 0; }} catch {{}} if (n < 6 || window.RIFT_MIXED) {{ if (!window.RIFT_MIXED) {{ window.RIFT_MIXED = true; try {{ sessionStorage.setItem("rift.mixed", n + 1); }} catch {{}} setTimeout(() => location.reload(), 150 + n * 500); }} throw new Error("Rift was updated while it was opening, so it opens again"); }} }}\n'''
for f in ('boot.js', 'app.js', 'shell.js'): t = rd(W + f); open(W + f, 'w', encoding='utf8').write(guard + t)
open(W + 'shell.js', 'a', encoding='utf8').write('\ntry { sessionStorage.removeItem("rift.mixed"); } catch {}\n')
json.dump({'id': './', 'name': 'Rift', 'short_name': 'Rift', 'description': 'An unofficial League of Legends companion', 'start_url': './', 'scope': './', 'display': 'standalone', 'background_color': '#010A13', 'theme_color': '#010A13',
  'icons': [{'src': 'icons/icon-192.png', 'sizes': '192x192', 'type': 'image/png'}, {'src': 'icons/icon-512.png', 'sizes': '512x512', 'type': 'image/png'}, {'src': 'icons/maskable-512.png', 'sizes': '512x512', 'type': 'image/png', 'purpose': 'maskable'}]}, open(W + 'manifest.webmanifest', 'w'), indent=1)
# HD art (big screens only, fetched when shown, never stored for offline): the list of champions that have it
hd = sorted(f[:-5] for f in os.listdir(W + 'assets/hd')) if os.path.isdir(W + 'assets/hd') else []
open(W + 'assets/hd.json', 'w').write(json.dumps(hd, separators=(',', ':')))
# the world's paintings (flow-world.js): which exist, so the page never asks for one that doesn't
wd = W + 'assets/world'; world = sorted(os.path.relpath(os.path.join(d, f), wd).replace(os.sep, '/') for d, _, fs in os.walk(wd) for f in fs if f.endswith('.webp')); os.makedirs(wd, exist_ok=True)
open(wd + '/files.json', 'w').write(json.dumps(world, separators=(',', ':')))
# (installed desktop apps refuse a manifest with a folder they don't know, so assets/world/ is never in it: it comes with the app itself)
# what the desktop app may download later: data and pictures only, each with its fingerprint. Never code.
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest(); L = {}
for d, _, fs in sorted(os.walk(W)):  # sorted, so every machine writes the same manifest
    for f in sorted(fs):
        p = os.path.relpath(os.path.join(d, f), W).replace(os.sep, '/')
        if (p.endswith('.json') or p.endswith('.webp')) and not p.startswith(('tools/', 'icons/', 'assets/hd/', 'assets/hd.json', 'assets/world/')): L[p] = {'sha256': sha(W + p), 'size': os.path.getsize(W + p)}
M = json.loads(re.search(r'const META = (\{.*?\]\}\})', js, re.S).group(1)); patch, upd = M['patch'], M['updated']
finger = hashlib.sha256(json.dumps(L, sort_keys=True).encode()).hexdigest()[:12]
old = json.load(open(ROOT + '/build/last.json')) if os.path.exists(ROOT + '/build/last.json') else {}
n = old.get('n', 0) + (old.get('finger') != finger); json.dump({'n': n, 'finger': finger}, open(ROOT + '/build/last.json', 'w'))
json.dump({'n': n, 'patch': patch, 'updated': upd, 'minApp': cfg.get('minApp', cfg['version']), 'files': L}, open(W + 'data-manifest.json', 'w'), separators=(',', ':'))
# offline copy of everything, renamed whenever anything changes
LATER = ('assets/splash', 'assets/cine')  # big pictures: kept offline in the background, after the app itself
core = [p for p in ['./', 'style.css', 'boot.js', 'intro.js', 'stage.js', 'app.js', 'shell.js', 'manifest.webmanifest', 'data-manifest.json'] + sorted(x for x in L if not x.startswith(LATER)) + ['fonts/' + f for f in sorted(os.listdir(W + 'fonts')) if f.endswith('woff2')]]
# the lists the world starts from and the small painting of every place, so the first evening without a connection still has somewhere to be
early = ['assets/world/' + f for f in ('files.json', 'hd.json', 'world.json') if os.path.exists(wd + '/' + f)] + ['assets/world/' + f for f in world if f.startswith('s/')]; core += early
art = sorted(x for x in L if x.startswith(LATER))
artmap = json.dumps({x: L[x]['sha256'][:12] for x in art}, separators=(',', ':'))  # each picture with its fingerprint, so a changed picture is fetched again
# the world's files are neither: each is kept the first time it is used, so the places you've been to work offline
worldmap = json.dumps({'assets/world/' + f: sha(wd + '/' + f)[:12] for f in world + sorted(f for f in os.listdir(wd) if f.endswith('.json')) if 'assets/world/' + f not in early}, separators=(',', ':'))
# the offline box's name covers the main files, the art list and the service worker itself, so any change at all makes a new box
allh = hashlib.sha256((''.join(sha(W + (p if p != './' else 'index.html')) for p in core) + artmap + worldmap + rd(S + 'sw.js')).encode()).hexdigest()[:12]
open(W + 'sw.js', 'w').write(rd(S + 'sw.js').replace('__V__', allh).replace('__CORE__', json.dumps(core)).replace('__ART__', artmap).replace('__WORLD__', worldmap))
open(W + '.nojekyll', 'w').close(); open(W + 'version.json', 'w').write(json.dumps({'version': cfg['version'], 'patch': patch}))
# every script must at least parse: one clashing name in the combined app.js stops the whole page, so the build stops instead
import shutil
if shutil.which('node'):
    for js in ('app.js', 'shell.js', 'boot.js', 'intro.js', 'stage.js', 'sw.js', 'mini.js'):
        if os.path.exists(W + js): subprocess.run(['node', '--check', W + js], check=True)
print(f"Rift {cfg['version']}, patch {patch}, data {n}, {len(L)} data files, {sum(os.path.getsize(os.path.join(d, f)) for d, _, fs in os.walk(W) for f in fs) / 1e6:.1f} MB")
