import requests,io,os,re,json
from PIL import Image
Image.MAX_IMAGE_PIXELS=None
os.makedirs('lab',exist_ok=True); log=[]
S=requests.Session(); S.headers['User-Agent']='Mozilla/5.0'
def get(n,u,save=True):
    try:
        r=S.get(u,timeout=30); s=''
        if r.ok:
            try:
                im=Image.open(io.BytesIO(r.content)); s=im.size
                if save: im=im.convert('RGB'); im.thumbnail((900,900)); im.save(f'lab/{n}.jpg',quality=80)
            except Exception as e: s=r.text[:300].replace('\n',' ')
        log.append(f'{n} {r.status_code} {len(r.content)} {s} {u}')
        return r if r.ok else None
    except Exception as e: log.append(f'{n} ERR {e} {u}')
V=S.get('https://ddragon.leagueoflegends.com/api/versions.json').json()[0]; log.append(V)
C='https://raw.communitydragon.org/latest/plugins/rcp-be-lol-game-data/global/default/v1'
ids={'Jinx':222,'Ahri':103,'Aatrox':266,'Lux':99}
for k,i in ids.items():
    get(k+'-dd',f'https://ddragon.leagueoflegends.com/cdn/img/champion/splash/{k}_0.jpg')
    get(k+'-ddc',f'https://ddragon.leagueoflegends.com/cdn/img/champion/centered/{k}_0.jpg')
    get(k+'-cdu',f'{C}/champion-splashes/uncentered/{i}/{i}000.jpg')
    get(k+'-cdc',f'{C}/champion-splashes/{i}/{i}000.jpg')
    r=get(k+'-page',f'https://www.leagueoflegends.com/en-us/champions/{k.lower()}/',False)
    if r: log.append('   '+' | '.join(sorted(set(re.findall(r'https://[^"\\ ]+?\.(?:jpg|png|webp|webm|mp4)',r.text)))[:25]))
r=get('uni','https://universe-meeps.leagueoflegends.com/v1/en_us/faction-browse/index.json',False)
if r:
    open('lab/factions.json','w').write(r.text)
for f in ['bandle-city','bilgewater','demacia','ionia','ixtal','mount-targon','noxus','piltover','shadow-isles','shurima','void','freljord','zaun','unaffiliated','runeterra']:
    r=get('f-'+f,f'https://universe-meeps.leagueoflegends.com/v1/en_us/factions/{f}/index.json',False)
    if r:
        open(f'lab/{f}.json','w').write(r.text)
        us=[]
        for m in re.finditer(r'"uri":\s*"([^"]+)"[^}]*?"width":\s*(\d+)[^}]*?"height":\s*(\d+)',r.text): us.append((int(m[2])*int(m[3]),m[1],m[2],m[3]))
        seen=set()
        for a,u,w,h in sorted(us,reverse=True):
            if u in seen: continue
            seen.add(u); log.append(f'   {f} {w}x{h} {u}')
            if len(seen)<=6 and re.search(r'\.(jpg|png)$',u): get(f'{f}-{len(seen)}',u)
r=S.get(f'{C}/champions/222.json',timeout=30)
if r.ok: log.append(r.text[:1500])
open('lab/log.txt','w').write('\n'.join(map(str,log)))
