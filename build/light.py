"""Light mode: every fixed colour in the page's own styles becomes a variable. Dark keeps the exact old value; light gets a counterpart worked out from it."""
import re,colorsys
# rules that sit on artwork or are always-bright buttons keep their colours in both modes
KEEP=re.compile(r'#fx|\.fx-|\.cx|\.mx-|\.rz-|\.sc-b|#intro|\.in-|@keyframes|\.hero|\.vs-|\.vsbar|\.foe\.filled|\.fpic|\.fbadge|\.back|\.gs-show|\.start|\.gold|\.wel-top \.icon-btn|\.adv-rib|\.adv-nm em|\.fallback|\.ln\{|\.tl-i b|\.tl-m\.sp|\.pnew|\.bfor|\.ng i|\.sct em|\.kl li::before|\.help:hover|button\.patch:hover|\.lvl td\.on|qsw button\[aria|bk-gold button\[aria|\.sc-img|\.modal\{|brand h1|\.gpop|\.toast|glint|::selection|\.ico\{|\.rp-i')
LIGHT={'--bg':'#F5F1E7','--surface':'#FFFFFF','--surface2':'#FCFAF5','--sunk':'#F1ECE0','--ink':'#16223C','--muted':'#586379','--line':'#E5DDCC','--line-gold':'#D8C08A','--gold':'#85590A','--gold-hi':'#16223C','--gold-deep':'#B28E45','--gold-soft':'rgb(200 155 60 / .15)','--blue':'#00726A','--blue-soft':'rgb(0 130 120 / .09)','--magic':'#2F5FD0','--good':'#0B7548','--bad':'#BE1E3E','--violet':'#6A48D0','--key-bg':'#FFFFFF','--key-edge':'#B9AC90','--r-Top':'#935400','--r-Jungle':'#50690A','--foe':'#C21F40','--ally':'#0B7A49','--r-Mid':'#6B3FC9','--r-Bot':'#A82C68','--r-Support':'#00726A','--t-precision':'#85590A','--t-domination':'#B93432','--t-sorcery':'#5A54C4','--t-resolve':'#34772D','--t-inspiration':'#10728A','--shadow':'0 1px 2px rgb(60 45 15 / .06),0 14px 34px rgb(60 45 15 / .10)','--shc':'74 56 20','--shk':'.3'}
def flip(hx,prop,var=None):
    x=hx.lstrip('#'); x=''.join(c*2 for c in x) if len(x)==3 else x
    r,g,b=[int(x[i:i+2],16)/255 for i in (0,2,4)]; hh,l,s=colorsys.rgb_to_hls(r,g,b); chroma=max(r,g,b)-min(r,g,b)
    if prop in('color','stroke','fill'):
        if l>.55: # bright text -> dark text, keeping its hue
            l2=.12 if chroma<.16 else .33; s2=min(s,.30) if chroma<.16 else min(s,.85)
        else: return hx
    elif prop=='line':
        if l<.5 and chroma<.35: hh,l2,s2=.112,.845,.32
        else: return hx
    else:
        if l<.32: l2=1-l*.12 if l<.14 else .99-l*.14; hh,s2=(.11,.45) if s<.75 else (hh,.3)
        elif l>.6 and chroma<.2: l2,s2=.25,min(s,.3)
        else: return hx
    r,g,b=colorsys.hls_to_rgb(hh,max(0,min(1,l2)),s2); return '#%02X%02X%02X'%tuple(round(v*255) for v in(r,g,b))
def apply(h):
    i=h.index('<style data-rift-css>'); i=h.index('\n',i)+1; j=h.index('</style>',i); css=h[i:j]; used={}
    darkroot={}
    for m in re.finditer(r':root,:root\[data-theme="light"\],:root\[data-theme="dark"\]\{([^}]*)\}',css):
        for a in re.finditer(r'(--[\w-]+):([^;}]+)',m.group(1)): darkroot[a.group(1)]=a.group(2).strip()
    def decl(m):
        prop,val=m.group(1),m.group(2); p='color' if prop in('color','stroke','fill') else 'line' if 'border' in prop or 'shadow' in prop or 'outline' in prop else 'bg'
        if 'url(' in val: return m.group(0)
        if prop.startswith('--') and prop not in('--pc','--bc','--tc'): return m.group(0)
        if prop in('--pc','--bc','--tc'): p='color'
        def one(c):
            n=flip(c.group(0),p)
            if n==c.group(0): return c.group(0)
            k=f"--{'t' if p=='color' else 'l' if p=='line' else 'b'}{c.group(0)[1:].upper()}"; used[k]=(c.group(0),n); return f'var({k})'
        if 'shadow' in prop: val=re.sub(r'rgb\(0 0 0 ?/ ?(\.?\d+(?:\.\d+)?)\)',r'rgb(var(--shc) / calc(\1 * var(--shk)))',val)
        return prop+':'+re.sub(r'#[0-9A-Fa-f]{6}\b|#[0-9A-Fa-f]{3}\b',one,val)
    def rule(m):
        sel,body=m.group(1),m.group(2)
        if ':root' in sel or KEEP.search(sel+'{'): return m.group(0)
        return sel+'{'+re.sub(r'(--[\w-]+|[\w-]+):([^;]+)',decl,body)+'}'
    css=re.sub(r'([^{}]+)\{([^{}]*)\}',rule,css)
    dark=';'.join(f'{k}:{v[0]}' for k,v in used.items()); lite=';'.join(f'{k}:{v[1]}' for k,v in used.items()); L=';'.join(f'{k}:{v}' for k,v in LIGHT.items()); D=';'.join(f'{k}:{darkroot[k]}' for k in LIGHT if k in darkroot)
    css=f':root{{--shc:0 0 0;--shk:1;{dark}}}\n'+css+f'''
/* ===== Light mode: the same page by day. Art, the intro and the gold buttons keep their colours ===== */
:root[data-rift="light"][data-rift]{{color-scheme:light;{L};{lite}}}
:root[data-rift="light"] :is(.hero,.foe.filled,.bar,.nav,.gtabs button[aria-pressed="true"],.btabs button[aria-pressed="true"],.bestb[aria-pressed="true"],.seg button[aria-pressed="true"],.adv-first){{{D};{dark};--shc:0 0 0;--shk:1;--foe2:#FF8794;color:var(--ink)}}
:root[data-rift="light"] .star{{background:rgb(255 255 255 / .9)}}
:root[data-rift="light"] .card-btn .pic{{box-shadow:0 0 0 1.5px color-mix(in srgb,var(--rc,#9AA8BC) 55%,#fff),0 3px 8px rgb(20 30 60 / .18)}}
:root[data-rift="light"] .rp-i:not(.on) .ico{{opacity:.42}}
:root[data-rift="light"] .gq{{background:#fff}}
:root[data-rift="light"] .hero::after{{--surface:#0B172A}}
:root[data-rift="light"] .tl-now{{background:#131C2E;box-shadow:none}}
:root[data-rift="light"] .threat{{color:color-mix(in srgb,var(--tc) 62%,#000)}}
:root[data-rift="light"] :is(.lineup .ln,.tl-i b,.tl-m.sp,.kl li::before,.kl li,.pnew,.sct em,.qsw button[aria-pressed="true"],.bk-gold button[aria-pressed="true"],.help:hover,button.patch:hover):not(.kl li){{background:#E0BE73;color:#1A1205}}
:root[data-rift="light"] .kl li::before{{background:#E0BE73}}
:root[data-rift="light"] .tl-it.under .tl-i b{{background:#FF8794}}
:root[data-rift="light"] body .pclose.pclose{{background:rgb(255 255 255 / .94);color:#2F2410}}
:root[data-rift="light"] .vsbar span{{background-image:linear-gradient(180deg,#B88A2E,#6B4A10);filter:none}}
:root[data-rift="light"] .toast{{background:#1B2438;color:#fff}}
:root[data-rift="light"] .fav-tag{{color:var(--gold)}}
'''+open(__import__('os').path.join(__import__('os').path.dirname(__import__('os').path.dirname(__import__('os').path.abspath(__file__))),'source/src/day.css')).read()
    return h[:i]+css+h[j:]
