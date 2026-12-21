#!/usr/bin/env python3
"""Apply the shared, static navigation to every published HTML page.

Run from the main checkout after adding a page. External Pages projects:
  python3 tools/site-shell.py --project PATH --prefix /project-name/
The header works without JavaScript. CSS and enhancements live on the root site.
"""
from pathlib import Path
from html import escape, unescape
import argparse, hashlib, re, json
from urllib.parse import urlsplit

ROOT=Path(__file__).resolve().parents[1]
ANALYTICS_ORIGIN='https://isegoria-analytics.isegoria-analytics.workers.dev'
VERSION=hashlib.sha256((ROOT/'assets/site-shell.css').read_bytes()+(ROOT/'assets/site-shell.js').read_bytes()).hexdigest()[:10]
TOKENS_VERSION=hashlib.sha256((ROOT/'assets/tokens.css').read_bytes()).hexdigest()[:10]
HEAD_START='<!-- ISEGORIA:HEAD -->'; HEAD_END='<!-- /ISEGORIA:HEAD -->'
TOKENS_START='<!-- ISEGORIA:TOKENS -->'; TOKENS_END='<!-- /ISEGORIA:TOKENS -->'
# The site's two web fonts, loaded once, with the axes actually used.
FONTS='https://fonts.googleapis.com/css2?family=Newsreader:ital,opsz,wght@0,6..72,400;0,6..72,500;1,6..72,400&family=Inter:wght@400;500;600&display=swap'
TOKENS=f'''{TOKENS_START}
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="{FONTS}">
<link rel="stylesheet" href="/assets/tokens.css?v={TOKENS_VERSION}">
{TOKENS_END}'''

def strip_page_fonts(s):
    """Drop per-page Newsreader and Inter loads (the shell loads them once); keep any other family."""
    def link(m):
        tag=m[0]
        if 'fonts.googleapis.com/css' not in tag:return tag
        fams=re.findall(r'family=([^&"\']+)',tag)
        keep=[f for f in fams if not re.match(r'(Newsreader|Inter)(:|$)',f)]
        if not keep:return ''
        return re.sub(r'(href=["\'][^"\']*?\?)[^"\']*',lambda h:h[1]+'&'.join('family='+f for f in keep)+'&display=swap',tag)
    s=re.sub(r'[ \t]*<link\b[^>]*fonts\.googleapis\.com/css[^>]*>[ \t]*\n?',link,s,flags=re.I)
    s=re.sub(r'[ \t]*<link\b[^>]*rel=["\']preconnect["\'][^>]*fonts\.(?:googleapis|gstatic)\.com[^>]*>[ \t]*\n?','',s,flags=re.I)
    s=re.sub(r'[ \t]*<link\b[^>]*fonts\.(?:googleapis|gstatic)\.com["\'][^>]*rel=["\']preconnect["\'][^>]*>[ \t]*\n?','',s,flags=re.I)
    return s
NAV_START='<!-- ISEGORIA:NAV -->'; NAV_END='<!-- /ISEGORIA:NAV -->'
FOOT_START='<!-- ISEGORIA:FOOT -->'; FOOT_END='<!-- /ISEGORIA:FOOT -->'

def plain(s):return re.sub(r'\s+',' ',unescape(re.sub('<[^>]*>','',s))).strip()
def route_for(rel,prefix='/'):
    s=prefix+str(rel)
    return s[:-10] if s.endswith('index.html') else s
def title_of(s):
    m=re.search(r'<title\b[^>]*>(.*?)</title>',s,re.S|re.I)
    return re.split(r'\s+[|·]\s+(?:Benjamin|Isegoria)',plain(m[1]))[0] if m else 'Isegoria'
def japanese(s):return bool(re.search(r'<html\b[^>]*\blang=["\']ja',s,re.I))
MATH_PAGES=json.loads((ROOT/'tools/math-encyclopedia.json').read_text())
# Pages that stay live at their URLs but are no longer linked from the home page,
# the navigation, the library or search (route prefixes, English form; /ja/ matches too).
UNLISTED=json.loads((ROOT/'tools/unlisted.json').read_text()) if (ROOT/'tools/unlisted.json').exists() else []
def is_unlisted(route):
    r=urlsplit(route).path
    if r.startswith('/ja/'):r=r[3:]
    return any(r==u or (u.endswith('/') and r.startswith(u)) for u in UNLISTED)
def _interactive_routes():
    """The Interactive explainers section of the English index is the authority
    on which pieces are labs, so a lab's breadcrumb says Interactive explainers
    rather than falling through to Research."""
    try:s=(ROOT/'index.html').read_text()
    except OSError:return set()
    i=s.find('id="interactive"')
    if i<0:return set()
    seg=s[i:s.find('</section>',i)]
    return {m[1] for m in re.finditer(r'href="(/[^"#]+/)"',seg)}
INTERACTIVE=_interactive_routes()|{'/dualsense-lab/','/nicotine-dose-curve/','/kuru-toga/'}
def is_interactive(route):
    r=urlsplit(route).path
    if r.startswith('/ja/'):r='/'+r[4:]
    return any(r==e or r.startswith(e) for e in INTERACTIVE)
def is_math(route):
    r=urlsplit(route).path
    if r.startswith('/ja/'):r=r[3:]
    if r.endswith('/ja/'):r=r[:-3]
    return any(r==e['route'] or (e['route'].endswith('/') and r.startswith(e['route'])) for e in MATH_PAGES)

RESEARCH_CFG=json.loads((ROOT/'tools/research.json').read_text()) if (ROOT/'tools/research.json').exists() else {'groups':[]}
RESEARCH=[r for g in RESEARCH_CFG['groups'] for r in g['routes']]
def is_research(route):
    r=urlsplit(route).path
    if r.startswith('/ja/'):r=r[3:]
    return any(r==e or (e.endswith('/') and r.startswith(e)) for e in RESEARCH)

def category(route,ja=False):
    r=route.removeprefix('/ja')
    if r in ['/math-encyclopedia/','/','/index.html','/about.html','/projects.html','/library.html','/404.html','/software/','/research/'] or r.startswith('/pdf/'):return None
    # Reference sheets is its own section, checked before the encyclopedia so only one nav item is current.
    if r.startswith('/sheets/'):return ('参考シート' if ja else 'Reference sheets',('/ja' if ja else '')+'/sheets/')
    if is_math(route):return ('数学百科事典' if ja else 'Math encyclopedia',('/ja' if ja else '')+'/math-encyclopedia/')
    if r.startswith('/math-encyclopedia/'):return ('数学百科事典' if ja else 'Math encyclopedia',('/ja' if ja else '')+'/math-encyclopedia/')
    if r.startswith(('/stem-genius/','/material-lab/','/world-model-mcp/')):return ('ソフトウェア' if ja else 'Software',('/ja' if ja else '')+'/software/')
    if r.startswith('/algebraic-varieties-introduction/') or r.startswith('/lebesgue-integration/') or r.startswith('/lebesgue-vs-riemann/') or r.startswith('/gamma-beta/') or (r.startswith('/explore/') and not any(x in r for x in ['automatic-watch','apple-silicon'])):
        return ('学習ガイド' if ja else 'Guides',('/ja' if ja else '')+'/#guides')
    # Research write-ups, interactive explainers of machines, and books all live on the Research hub.
    return ('研究' if ja else 'Research',('/ja' if ja else '')+'/research/')

def shell(route,title,ja,alternate=None,parent=None):
    home='/ja/' if ja else '/'; cat=category(route,ja)
    # Header labels are short; titles and breadcrumbs keep the full names.
    labels=['百科事典','ソフトウェア','研究','参考シート'] if ja else ['Encyclopedia','Software','Research','Sheets']
    urls=[home+'math-encyclopedia/',home+'software/',home+'research/',home+'sheets/']
    # Exactly one current item: the page itself, else the deepest section that contains it.
    owner=next((u for u in urls if route==u),None) or (cat[1] if cat and cat[1] in urls else None)
    links=[]
    for label,url in zip(labels,urls):
        current=('page' if route==url else 'location') if url==owner else None
        links.append(f'<a href="{url}"'+(f' aria-current="{current}"' if current else '')+f'>{label}</a>')
    other='en' if ja else 'ja'; other_url=(alternate or ('/' if ja else '/ja/')).replace('https://theisegoria.github.io','')
    language=f'<a class="ig-language" href="{escape(other_url,quote=True)}" hreflang="{other}" lang="{other}">'+('English' if ja else '日本語')+'</a>'
    theme='<button class="ig-theme" type="button" hidden>'+('表示切替' if ja else 'Theme')+'</button>'
    links.append(f'<span class="ig-utility">{theme}{language}</span>')
    nav=f'''{NAV_START}
<a class="ig-skip" href="#ig-content">{'本文へ移動' if ja else 'Skip to content'}</a>
<header id="ig-header"><div class="ig-nav-inner">
<a class="ig-brand" href="{home}" aria-label="Isegoria, {'ホーム' if ja else 'home'}"><strong>ISEGORIA</strong><span>Benjamin Haire</span></a>
<div class="ig-header-actions"><button class="ig-menu" type="button" aria-expanded="false" aria-controls="ig-primary" aria-label="{'メニュー' if ja else 'Menu'}"><svg aria-hidden="true" viewBox="0 0 20 20" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M3 6h14M3 10h14M3 14h14"/></svg><span class="ig-long">{'メニュー' if ja else 'Menu'}</span></button></div>
<nav id="ig-primary" aria-label="{'メインナビゲーション' if ja else 'Primary navigation'}">{''.join(links)}</nav>
</div></header>'''
    if route not in ['/', '/ja/']:
        crumbs=[f'<a href="{home}">'+('ホーム' if ja else 'Home')+'</a>']
        if cat and cat[1]!=route and cat[1]!=home:crumbs.append(f'<a href="{cat[1]}">{cat[0]}</a>')
        if parent and parent[1]!=route and not (cat and cat[1]==parent[1]):crumbs.append(f'<a href="{parent[1]}">{escape(parent[0])}</a>')
        crumbs.append(f'<span aria-current="page">{escape(title)}</span>')
        nav+='\n<nav id="ig-breadcrumb" aria-label="'+('パンくずリスト' if ja else 'Breadcrumb')+'">'+('<span aria-hidden="true">/</span>'.join(crumbs))+'</nav>'
    nav+='\n<span id="ig-content" tabindex="-1"></span>\n'+NAV_END
    foot=f'''{FOOT_START}
<footer id="ig-footer"><div><span class="ig-copy">© 2026 Benjamin Michael Haire</span><nav aria-label="{'フッター' if ja else 'Footer'}"><a href="{home}library.html">{'ライブラリ' if ja else 'Library'}</a><a href="{home}software/">{'ソフトウェア' if ja else 'Software'}</a><a href="{home}research/">{'研究' if ja else 'Research'}</a><a href="{escape(other_url,quote=True)}" hreflang="{other}" lang="{other}">{'English' if ja else '日本語'}</a><a href="https://www.threads.com/@bennnmichael" rel="me">Threads</a><a href="https://www.instagram.com/bennnmichael" rel="me">Instagram</a><a href="https://github.com/theisegoria/theisegoria.github.io">{'ソース' if ja else 'Source'}</a><a href="https://ko-fi.com/bmhaire" rel="noopener">Ko-fi</a><a href="https://github.com/sponsors/theisegoria" rel="noopener">GitHub Sponsors</a></nav></div></footer>
{FOOT_END}'''
    return nav,foot

def local_links(block):
    keep=[]
    global_routes={'/','/ja/','/index.html','/ja/index.html','/library.html','/ja/library.html','/about.html','/ja/about.html','/projects.html','/ja/projects.html','/sheets/','/ja/sheets/','/software/','/ja/software/','/research/','/ja/research/','https://github.com/theisegoria'}
    for m in re.finditer(r'<a\b[^>]*href=["\']([^"\']*)["\'][^>]*>.*?</a>',block,re.S|re.I):
        href=m[1].replace('https://theisegoria.github.io','')
        if plain(m[0]).lower() in ['en','ja','english','日本語']:continue
        if href in global_routes or href in ['../','../../','#main','#top'] or re.search(r'\bhreflang=|data-language-select=',m[0]):continue
        if href.startswith('/#') or href.startswith('/ja/#'):continue
        keep.append(m[0])
    return '<nav class="ig-page-nav" aria-label="On this page">'+''.join(keep)+'</nav>' if keep else ''

def apply(path,route,known):
    s=path.read_text();ja=japanese(s);title=title_of(s)
    if re.search(r'http-equiv=["\']refresh',s,re.I):return False
    for a,b in [(TOKENS_START,TOKENS_END),(HEAD_START,HEAD_END),(NAV_START,NAV_END),(FOOT_START,FOOT_END)]:s=re.sub(r'\s*'+re.escape(a)+r'.*?'+re.escape(b)+r'\s*', '\n' if a==TOKENS_START else '',s,flags=re.S)
    s=strip_page_fonts(s)
    # Tokens and fonts go first in <head>, after the charset, so every page stylesheet can read them.
    m=re.search(r'<head\b[^>]*>(\s*<meta\b[^>]*charset[^>]*>)?',s,re.I)
    if m:s=s[:m.end()]+'\n'+TOKENS+s[m.end():]
    s=re.sub(r'<a\b[^>]*class=["\']skip["\'][^>]*>.*?</a>','',s,flags=re.S)
    # Replace previous site-only bars, retaining local chapter/PDF actions.
    def old_header(m):
        block=m[0];tag=block.split('>',1)[0]
        eligible=bool(re.search(r'class=["\'](?:site-header|site|bar|sitebar|isegoria-bar)["\']',tag))
        if not re.search(r'\bclass=',tag) and re.search(r'<a\b[^>]*href=["\'](?:/|\.\./)["\']',block):eligible=True
        return local_links(block) if eligible else block
    s=re.sub(r'<header\b[^>]*>.*?</header>',old_header,s,flags=re.S|re.I)
    s=re.sub(r'<nav\b[^>]*class=["\']home-bar["\'][^>]*>.*?</nav>','',s,flags=re.S|re.I)
    s=re.sub(r'<nav><a href="/">(?:←\s*)?Home</a></nav>','',s)
    s=re.sub(r'<nav class="ig-page-nav"[^>]*>.*?</nav>',lambda n:local_links(n[0]),s,flags=re.S)
    alt=None
    for m in re.finditer(r'<link\b[^>]*>',s,re.I):
        if re.search(r'hreflang=["\']'+('en' if ja else 'ja')+r'["\']',m[0]):
            a=re.search(r'href=["\']([^"\']+)',m[0]);alt=a[1] if a else None
    parent=None
    candidate=route.rsplit('/',1)[0]+'/' if not route.endswith('/') else route.rstrip('/').rsplit('/',1)[0]+'/'
    if candidate in known and candidate not in ['/','/ja/'] and known[candidate][1]==ja:parent=(known[candidate][0],candidate)
    if ja:s=s.replace('aria-label="On this page"','aria-label="このページの目次"')
    nav,foot=shell(route,title,ja,alt,parent)
    base_route=route.removeprefix('/ja') if route.startswith('/ja/') else route
    kind='app' if base_route in ['/kef-coda-w/','/carrera-panda/','/neuron-action-potential/','/watch-mechanisms/','/watch-mechanisms/ja/','/monster-tech-correlation/','/bose-lifestyle-ultra-report/3d/','/dualsense-lab/','/uni-writing-lab/','/nicotine-dose-curve/'] else 'embed' if 'srcdoc=' in s or route.endswith(('/curves.html','/selected.html')) else 'editorial'
    fixed=base_route.startswith(('/watch-lab/','/quartz-lab/','/real-time-natural-worlds/','/concerta-catecholamine-model/'))
    def html_attrs(m):
        t=m[0];t=re.sub(r'\sclass=["\']([^"\']*)["\']',lambda c:' class="'+re.sub(r'\big-(?:document|editorial)\b','',c[1]).strip()+'"',t)
        classes='ig-document'+(' ig-editorial' if kind=='editorial' and not fixed else '')
        return re.sub(r'class="([^"]*)"',lambda c:f'class="{c[1]} {classes}"',t) if 'class=' in t else t[:-1]+f' class="{classes}">'
    s=re.sub(r'<html\b[^>]*>',html_attrs,s,count=1,flags=re.I)
    def body_attrs(m):
        t=re.sub(r'\sdata-site-(?:kind|route)="[^"]*"','',m[0]);t=re.sub(r'\sclass="([^"]*)"',lambda c:' class="'+re.sub(r'\big-site\b','',c[1]).strip()+'"',t)
        t=re.sub(r'class="([^"]*)"',lambda c:f'class="{c[1]} ig-site"',t) if 'class=' in t else t[:-1]+' class="ig-site">'
        return t[:-1]+f' data-site-kind="{kind}" data-site-route="{escape(route)}">\n'+nav
    s=re.sub(r'<body\b[^>]*>',body_attrs,s,count=1,flags=re.I)
    head=f'{HEAD_START}\n<link rel="stylesheet" href="/assets/site-shell.css?v={VERSION}">\n<script src="/assets/site-shell.js?v={VERSION}" ></script>\n{HEAD_END}'
    # The synchronous language router must follow the alternate links it reads.
    if re.search(r'<script\b[^>]*src=["\']/assets/lang\.js(?:\?[^"\']*)?["\']',s):
        s=re.sub(r'<script\b[^>]*src=["\']/assets/lang\.js(?:\?[^"\']*)?["\'][^>]*>\s*</script>\s*','',s)
        head='<script src="/assets/lang.js"></script>\n'+head
    s=re.sub(r'</head>',head+'\n</head>',s,count=1,flags=re.I)
    s=re.sub(r'</body>',foot+'\n</body>',s,count=1,flags=re.I)
    # Allow the shared first-party shell in wrapper CSPs without changing iframe sandboxing.
    def csp(m):
        tag=re.sub(r'(script-src|style-src|font-src) (?!\x27self\x27)',r"\1 'self' ",m[0])
        def connect(c):
            sources=c[1].split()
            if ANALYTICS_ORIGIN not in sources:sources.append(ANALYTICS_ORIGIN)
            return 'connect-src '+' '.join(x for x in sources if x!="'none'")
        return re.sub(r'connect-src\s+([^;\"]+)',connect,tag)
    s=re.sub(r'<meta\b[^>]*http-equiv="Content-Security-Policy"[^>]*>',csp,s,flags=re.I)
    # A document opens beside its containing page, keeping the site's navigation available.
    def pdf(m):
        t=m[0]
        if re.search(r'\btarget=|\sdownload[\s>=]|href=["\'](?:/ja)?/pdf/\?',t):return t
        return t[:-1]+' target="_blank" rel="noopener" title="'+('PDF、新しいタブで開く' if ja else 'PDF, opens in a new tab')+'">'
    s=re.sub(r'<a\b[^>]*href=["\'][^"\']*\.pdf(?:[?#][^"\']*)?["\'][^>]*>',pdf,s,flags=re.I)
    s=re.sub(r'(?m)^[ \t]+$', '', s)
    if s!=path.read_text():path.write_text(s);return True
    return False

def main():
    ap=argparse.ArgumentParser();ap.add_argument('--project',type=Path,default=ROOT);ap.add_argument('--prefix',default='/')
    # --only: shell just these pages (for generators that rewrite one page), leaving every other page untouched.
    ap.add_argument('--only',type=Path,nargs='+');args=ap.parse_args()
    files=[p for p in args.project.rglob('*.html') if not any(x in p.parts for x in ['node_modules','.git','dist','.next','.wrangler'])]
    known={route_for(p.relative_to(args.project),args.prefix):(title_of(p.read_text()),japanese(p.read_text())) for p in files}
    targets=[q.resolve() for q in args.only] if args.only else None
    count=sum(apply(p,route_for(p.relative_to(args.project),args.prefix),known) for p in files if targets is None or p.resolve() in targets)
    print(f'{len(files)} HTML pages reviewed; {count} updated; shell {VERSION}')
if __name__=='__main__':main()
