#!/usr/bin/env python3
"""Render the Research hub (/research/, /ja/research/) and the RESEARCH block on
both home pages from tools/research.json and the pages themselves.

Titles, descriptions and PDFs are read from each listed page, so the hub cannot
drift from the work it lists. Run tools/site-shell.py afterwards (it adds the
shared header), then update-library.py. --check exits 1 when output is stale.
"""
from pathlib import Path
from html import escape, unescape
from urllib.parse import quote
import json, re, sys, os

ROOT=Path(__file__).resolve().parents[1]
CFG=json.loads((ROOT/'tools/research.json').read_text())
LANGS={'en':('EN','英'),'ja':('JA','日'),'bilingual':('EN · JA','日英')}

def page_file(route,ja=False):
    r=('/ja'+route) if ja else route
    f=ROOT/r.lstrip('/')
    if r.endswith('/'):f=f/'index.html'
    return f if f.exists() else None

def meta(src):
    t=re.search(r'<title\b[^>]*>(.*?)</title>',src,re.S|re.I)
    title=re.sub(r'\s+',' ',unescape(re.sub('<[^>]*>','',t[1]))).strip() if t else ''
    title=re.split(r'\s+[|·]\s+(?:Benjamin|Isegoria|Research Report)|\s+-\s+(?:Isegoria|Research Report|Research Brief|イセゴリア)',title)[0].strip()
    d=re.search(r'<meta\b[^>]*name=["\']description["\'][^>]*content=["\']([^"\']*)',src,re.I)
    desc=unescape(d[1]).strip() if d else ''
    return title,desc

def pdfs_of(route,src):
    out=[]
    for h in re.findall(r'href=["\']([^"\'#?]+\.pdf)',src,re.I):
        if h.startswith(('http://','https://')):
            if not h.startswith('https://theisegoria.github.io/'):continue
            h=h[len('https://theisegoria.github.io'):]
        p=h if h.startswith('/') else (route if route.endswith('/') else route.rsplit('/',1)[0]+'/')+h
        p=os.path.normpath(p)
        if '/mindmaps/' in p:continue
        if not (ROOT/p.lstrip('/')).exists():continue
        if p not in out:out.append(p)
    return out

def lang_of(p):
    s=Path(p).stem.lower()
    if s.endswith('-bilingual'):return 'bilingual'
    if s.endswith('-ja') or s.endswith('-japanese') or s.endswith('_ja'):return 'ja'
    return 'en'

def stem_label(p):
    s=re.sub(r'-(?:bilingual|ja|en|english|japanese)$','',Path(p).stem,flags=re.I)
    return s

def pretty(s):
    s=s.replace('-',' ').replace('_',' ')
    return s[:1].upper()+s[1:]

MONTHS='January February March April May June July August September October November December'.split()
def pdf_name(stem,title,only,ja):
    """A readable name: from pdf_names in research.json, the date of a weekly problem, or the title of the page."""
    n=CFG.get('pdf_names',{}).get(stem)
    if n:return n[1 if ja else 0]
    m=re.fullmatch(r'putnam-weekly-(\d{4})-(\d\d)-(\d\d)-(card|solution)',stem)
    if m:
        y,mo,d,k=m[1],int(m[2]),int(m[3]),m[4]
        return f'{y}年{mo}月{d}日 · {"問題" if k=="card" else "解答"}' if ja else f'{d} {MONTHS[mo-1]} {y} · {"problem" if k=="card" else "solution"}'
    return title if only and title else pretty(stem)

def size(p):
    f=ROOT/p.lstrip('/')
    if not f.exists():return ''
    b=f.stat().st_size
    return f'{b/1e6:.1f} MB' if b>=1e6 else f'{max(1,round(b/1e3))} KB'

def entries():
    groups=[]
    for g in CFG['groups']:
        items=[]
        for r in g['routes']:
            ext=CFG.get('external',{}).get(r)
            if ext:
                items.append(dict(route=r,route_ja=None,en=(ext['title'],ext['description']),ja=None,pdfs=ext.get('pdfs',[]),interactive=ext.get('interactive',False)));continue
            f=page_file(r)
            if not f:sys.exit(f'research.json lists {r}, which has no page')
            s=f.read_text(errors='ignore');en=meta(s)
            fj=page_file(r,True);ja=meta(fj.read_text(errors='ignore')) if fj else None
            pd=pdfs_of(r,s)
            if fj:
                for p in pdfs_of('/ja'+r,fj.read_text(errors='ignore')):
                    if p not in pd:pd.append(p)
            inter=bool(re.search(r'<canvas\b|type="range"|lab-kit|three\.(?:module|webgpu)|app\.js|<model-viewer',s,re.I))
            items.append(dict(route=r,route_ja=('/ja'+r) if fj else None,en=en,ja=ja,pdfs=pd,interactive=inter))
        groups.append((g,items))
    return groups

def pdf_rows(item,ja,title=''):
    by={}
    for p in item['pdfs']:by.setdefault(stem_label(p),[]).append(p)
    rows=[]
    for stem,files in by.items():
        files=sorted(files,key=lambda p:['en','ja','bilingual'].index(lang_of(p)))
        name=pdf_name(stem,title,len(by)==1,ja)
        links=[]
        for p in files:
            l=LANGS[lang_of(p)][1 if ja else 0]
            viewer=('/ja' if ja else '')+'/pdf/?f='+quote(p)+('&amp;t='+quote(title) if title else '')
            sz=size(p)
            links.append(f'<span class="rs-pdf-lang"><b>{l}</b><a href="{viewer}" data-read="{escape(p)}" data-title="{escape(name)}">{"読む" if ja else "Read"}</a>'
                         f'<a href="{escape(p)}" download aria-label="{escape(name)} ({l}) {"ダウンロード" if ja else "download"}">{"ダウンロード" if ja else "Download"}</a>'
                         +(f'<small>{sz}</small>' if sz else '')+'</span>')
        rows.append(f'<div class="rs-pdf"><span class="rs-pdf-name"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 1.5h5.5L13 5v9.5H4z M9.5 1.5V5H13"/></svg>{escape(name)}</span>{"".join(links)}</div>')
    return ''.join(rows)

def card(item,ja):
    if ja and item['ja']:title,desc=item['ja'];href=item['route_ja']
    else:title,desc=item['en'];href=item['route']
    title=title.replace(' — ',': ')
    tags=[]
    if item['interactive']:tags.append('操作できる' if ja else 'Interactive')
    if item['pdfs']:tags.append('PDF')
    if item['route_ja']:tags.append('日英' if ja else 'English · 日本語')
    elif ja:tags.append('英語版')
    search=escape(f"{title} {desc} {item['en'][0]}",quote=True)
    return (f'<article class="rs-card" data-search="{search}"><a class="rs-main" href="{escape(href)}">'
            f'<span class="t">{escape(title)}</span><span class="d">{escape(desc)}</span>'
            f'<span class="tail">'+''.join(f'<span>{escape(t)}</span>' for t in tags)+'</span></a>'
            +(f'<div class="rs-pdfs">{pdf_rows(item,ja,title)}</div>' if item['pdfs'] else '')+'</article>')

def render(ja):
    groups=entries()
    total=sum(len(i) for _,i in groups);npdf=sum(len(x['pdfs']) for _,i in groups for x in i)
    ninter=sum(1 for _,i in groups for x in i if x['interactive'])
    L=(lambda en,j:j) if ja else (lambda en,j:en)
    chips=[f'<button type="button" data-group-filter="all" aria-pressed="true">{L("Everything","すべて")}</button>']
    secs=[]
    for g,items in groups:
        chips.append(f'<button type="button" data-group-filter="{g["id"]}" aria-pressed="false">{escape(g["ja" if ja else "en"])}</button>')
        n=len(items)
        secs.append(f'<section class="section rs-group" id="{g["id"]}" data-group="{g["id"]}"><div class="section-head"><h2>{escape(g["ja" if ja else "en"])}</h2>'
                    f'<p class="label">{n}{"件" if ja else (" piece" if n==1 else " pieces")}</p><p class="section-note">{escape(g["note_ja" if ja else "note_en"])}</p></div>'
                    f'<div class="rs-grid">'+''.join(card(x,ja) for x in items)+'</div></section>')
    home='/ja/' if ja else '/'
    head=f'''<!doctype html>
<html lang="{'ja' if ja else 'en'}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{L('Research','研究')} · Isegoria</title>
<meta name="description" content="{L('Research write-ups, interactive explainers and books by Benjamin Haire, gathered in one place, with every PDF readable in the browser and downloadable.','Benjamin Haire の研究ノート、操作できる解説、書籍をひとつにまとめました。PDF はすべてブラウザで読め、ダウンロードもできます。')}">
<link rel="canonical" href="https://theisegoria.github.io{'/ja' if ja else ''}/research/">
<link rel="alternate" hreflang="en" href="https://theisegoria.github.io/research/">
<link rel="alternate" hreflang="ja" href="https://theisegoria.github.io/ja/research/">
<link rel="alternate" hreflang="x-default" href="https://theisegoria.github.io/research/">
<script src="/assets/lang.js"></script>
<link rel="stylesheet" href="/assets/isegoria.css?v=202612072">
<link rel="stylesheet" href="/assets/research.css?v=20261221">
</head>
<body>
<div class="wrap">
<main id="main">
<section class="hero hero-brief rs-hero"><div class="hero-text">
<p class="label">{L('Research','研究')}</p>
<h1>{L('Everything outside the encyclopedia, in one place.','百科事典の外にあるものを、ひとつの場所に。')}</h1>
<p class="deck">{L('Reviews, models and benchmarks I have written, machines rebuilt to run in the browser, and the long-form books. Every PDF opens in the reader here, and every one can be downloaded.','これまでに書いた総説、モデル、ベンチマーク、ブラウザで動くように組み立て直した機械、そして長編の書籍です。PDF はすべてここのリーダーで開け、すべてダウンロードできます。')}</p>
<p class="enc-stats"><span><b>{total}</b> {L('pieces','件')}</span><span><b>{npdf}</b> PDF</span><span><b>{ninter}</b> {L('interactive','操作できる')}</span><span>{L('English and 日本語','日本語と English')}</span></p>
</div></section>
<section class="controls rs-controls" aria-label="{L('Filter','絞り込み')}"><div class="search-field"><svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="9" cy="9" r="6"/><path d="M13.5 13.5 18 18"/></svg><label class="visually-hidden" for="rs-search">{L('Search research','研究を検索')}</label><input id="rs-search" type="search" autocomplete="off" placeholder="{L('Search titles and descriptions','タイトルと説明を検索')}"></div><div class="filters">{''.join(chips)}</div></section>
<p class="rs-none" hidden>{L('Nothing matches that.','該当するものがありません。')}</p>
{''.join(secs)}
</main>
</div>
<dialog class="rs-reader" aria-label="{L('PDF reader','PDFリーダー')}"><div class="rs-reader-bar"><strong data-reader-title></strong><a data-reader-full href="#">{L('Open full page','全画面で開く')}</a><button type="button" data-reader-close aria-label="{L('Close','閉じる')}">✕</button></div><iframe title="PDF" data-reader-frame></iframe></dialog>
<script src="/assets/research.js?v=1" defer></script>
</body>
</html>
'''
    return head

def home_block(ja):
    groups=entries();total=sum(len(i) for _,i in groups);npdf=sum(len(x['pdfs']) for _,i in groups for x in i)
    base='/ja/research/' if ja else '/research/'
    tiles=''.join(f'<a href="{base}#{g["id"]}"><span class="t">{escape(g["ja" if ja else "en"])}</span><span class="d">{escape(g["note_ja" if ja else "note_en"])}</span><span class="tail"><span>{len(i)}{"件" if ja else " pieces"}</span></span></a>' for g,i in groups)
    if ja:
        head=f'<div class="section-head"><h2><a href="{base}">研究</a></h2><p class="label">{total}件 · PDF {npdf}本</p><p class="section-note">百科事典の外にある総説、モデル、ベンチマーク、機械の解説、書籍をひとつにまとめました。PDF はブラウザで読め、ダウンロードもできます。</p></div>'
    else:
        head=f'<div class="section-head"><h2><a href="{base}">Research</a></h2><p class="label">{total} pieces · {npdf} PDFs</p><p class="section-note">Reviews, models, benchmarks, machines taken apart and the books, gathered in one place. Every PDF reads in the browser and downloads.</p></div>'
    return f'<!-- RESEARCH:START --><section class="section" id="research">{head}<div class="index rs-home">{tiles}</div><p class="label"><a href="{base}">{"研究をすべて見る →" if ja else "All research →"}</a></p></section><!-- RESEARCH:END -->'

def write(path,text,check):
    old=path.read_text() if path.exists() else None
    if old==text:return False
    if check:return True
    path.parent.mkdir(parents=True,exist_ok=True);path.write_text(text);return True

def main():
    check='--check' in sys.argv;stale=[]
    for ja in (False,True):
        p=ROOT/('ja/research/index.html' if ja else 'research/index.html')
        new=render(ja)
        if p.exists():
            # keep the shell site-shell.py added; compare only our own content
            cur=p.read_text()
            body=re.search(r'<main id="main">.*?</main>',new,re.S)[0]
            cur2=re.sub(r'<main id="main">.*?</main>',lambda m:body,cur,count=1,flags=re.S)
            if cur2!=cur:
                stale.append(str(p))
                if not check:p.write_text(cur2)
        else:
            stale.append(str(p))
            if not check:write(p,new,False)
        h=ROOT/('ja/index.html' if ja else 'index.html');s=h.read_text();blk=home_block(ja)
        if '<!-- RESEARCH:START -->' in s:s2=re.sub(r'<!-- RESEARCH:START -->.*?<!-- RESEARCH:END -->',lambda m:blk,s,flags=re.S)
        else:s2=s.replace('<section class="support-band"',blk+'\n  <section class="support-band"',1)
        if s2!=s:
            stale.append(str(h))
            if not check:h.write_text(s2)
    if check and stale:print('stale:',*stale);sys.exit(1)
    print('research hub:',('up to date' if not stale else 'wrote '+', '.join(stale)))
if __name__=='__main__':main()
