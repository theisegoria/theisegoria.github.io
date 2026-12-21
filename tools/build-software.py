#!/usr/bin/env python3
"""Render /software/ (+ /ja/software/) and the SOFTWARE block on both home pages
from tools/software.json (curated: groups, names, descriptions in both languages)
and tools/software-github.json (stars, releases, update dates).

  python3 tools/build-software.py --fetch   # refresh GitHub data with `gh`, then build
  python3 tools/build-software.py           # build from the cached data
  python3 tools/build-software.py --check   # exit 1 when output is stale
Run tools/site-shell.py afterwards.
"""
from pathlib import Path
from html import escape
import json, re, subprocess, sys, datetime

ROOT=Path(__file__).resolve().parents[1]
CFG=json.loads((ROOT/'tools/software.json').read_text())
CACHE=ROOT/'tools/software-github.json'
OWNER='theisegoria'

def fetch():
    out=subprocess.run(['gh','repo','list',OWNER,'--limit','200','--visibility','public','--json',
        'name,description,primaryLanguage,stargazerCount,pushedAt,latestRelease,isFork'],capture_output=True,text=True,check=True).stdout
    data={r['name']:dict(stars=r['stargazerCount'],pushed=r['pushedAt'][:10],language=(r['primaryLanguage'] or {}).get('name'),
            release=(r['latestRelease'] or {}).get('tagName'),released=((r['latestRelease'] or {}).get('publishedAt') or '')[:10]) for r in json.loads(out)}
    CACHE.write_text(json.dumps(dict(fetched=datetime.date.today().isoformat(),repos=data),indent=1,sort_keys=True)+'\n')

def info(item):
    G=json.loads(CACHE.read_text())['repos'] if CACHE.exists() else {}
    names=[item['repo']]+item.get('also',[])
    rs=[G[n] for n in names if n in G]
    main=G.get(item['repo'],{})
    rel=max(((r['released'],r['release'],n) for n,r in ((n,G[n]) for n in names if n in G) if r.get('release')),default=None)
    return dict(stars=sum(r['stars'] for r in rs),pushed=max((r['pushed'] for r in rs),default=''),
                source=bool(main.get('language')),release=rel)

def month(d,ja):
    if not d:return ''
    y,m,_=d.split('-')
    return f'{y}年{int(m)}月' if ja else datetime.date(int(y),int(m),1).strftime('%b %Y')

def card(item,ja,compact=False):
    i=info(item);repo=f'https://github.com/{OWNER}/{item["repo"]}'
    href=item.get('page') or repo
    if ja and item.get('page'):href='/ja'+item['page'] if (ROOT/('ja'+item['page'])).exists() else item['page']
    tail=[f'<span>{escape(item["platform"])}</span>']
    if i['release']:tail.append(f'<span>{escape(i["release"][1])}</span>')
    if i['stars']:tail.append(f'<span>★ {i["stars"]}</span>')
    if i['pushed']:tail.append(f'<span>{"更新" if ja else "Updated"} {month(i["pushed"],ja)}</span>')
    links=[]
    if i['release']:links.append(f'<a href="https://github.com/{OWNER}/{i["release"][2]}/releases/latest">{"ダウンロード" if ja else "Download"}</a>')
    if i['source']:links.append(f'<a href="{repo}">{"ソースコード" if ja else "Source"}</a>')
    elif not i['release']:links.append(f'<a href="{repo}">GitHub</a>')
    if item.get('page'):links.append(f'<a href="{escape(href)}">{"このサイトで見る" if ja else "On this site"}</a>')
    return (f'<article class="sw-card"><a class="sw-main" href="{escape(href)}"><span class="t">{escape(item["name"])}</span>'
            f'<span class="d">{escape(item["ja" if ja else "en"])}</span><span class="tail">{"".join(tail)}</span></a>'
            f'<div class="sw-links">{"".join(links)}</div></article>')

def all_items():
    return {it['repo']:it for g in CFG['groups'] for it in g['items']}

def page(ja):
    L=(lambda e,j:j) if ja else (lambda e,j:e)
    n=sum(len(g['items']) for g in CFG['groups'])
    secs=''.join(f'<section class="section" id="{g["id"]}"><div class="section-head"><h2>{escape(g["ja" if ja else "en"])}</h2><p class="label">{len(g["items"])}{"件" if ja else ""}</p>'
                 +(f'<p class="section-note">{escape(g["note_ja" if ja else "note_en"])}</p>' if g.get('note_en') else '')+
                 f'</div><div class="sw-grid">'+''.join(card(it,ja) for it in g['items'])+'</div></section>' for g in CFG['groups'])
    jump=''.join(f'<a href="#{g["id"]}">{escape(g["ja" if ja else "en"])}</a>' for g in CFG['groups'])
    fetched=json.loads(CACHE.read_text())['fetched'] if CACHE.exists() else ''
    return f'''<!doctype html>
<html lang="{'ja' if ja else 'en'}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{L('Software','ソフトウェア')} · Isegoria</title>
<meta name="description" content="{L('Apps and tools by Benjamin Haire: native Mac tools for game development, materials, haptics and research, with downloads and source on GitHub.','Benjamin Haire のアプリとツール。ゲーム開発、マテリアル、触覚、研究のための Mac ネイティブのツールを、ダウンロードと GitHub のソースとともに。')}">
<link rel="canonical" href="https://theisegoria.github.io{'/ja' if ja else ''}/software/">
<link rel="alternate" hreflang="en" href="https://theisegoria.github.io/software/">
<link rel="alternate" hreflang="ja" href="https://theisegoria.github.io/ja/software/">
<link rel="alternate" hreflang="x-default" href="https://theisegoria.github.io/software/">
<script src="/assets/lang.js"></script>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Newsreader:ital,opsz,wght@0,6..72,300..600;1,6..72,300..600&family=Inter:wght@400;500&display=swap">
<link rel="stylesheet" href="/assets/isegoria.css?v=202612072">
<link rel="stylesheet" href="/assets/research.css?v=20261221">
</head>
<body>
<div class="wrap">
<nav class="ig-page-nav" aria-label="On this page">{jump}</nav>
<main id="main">
<section class="hero hero-brief"><div class="hero-text">
<p class="label">{L('Software','ソフトウェア')}</p>
<h1>{L('Tools I build and give away.','自分で作って、公開しているツール。')}</h1>
<p class="deck">{L('Most of what I write is native Mac software for making games: neural characters, materials, lighting and terrain, plus the controller, audio and research tools around them. Each project links to its download and, where it is open source, its code on GitHub.','書くものの多くは、ゲーム制作のための Mac ネイティブのソフトウェアです。ニューラルなキャラクター、マテリアル、ライティング、地形と、その周りのコントローラ、オーディオ、研究のためのツール。各プロジェクトから、ダウンロードと、オープンソースのものは GitHub のコードへ進めます。')}</p>
<p class="enc-stats"><span><b>{n}</b> {L('projects','プロジェクト')}</span><span>macOS · iOS · CLI · MCP</span><span><a href="https://github.com/{OWNER}" rel="me">github.com/{OWNER}</a></span></p>
</div></section>
<!-- SOFTWARE-PAGE:START -->{secs}<p class="label sw-fetched">{L('Release and update details from GitHub, ','リリースと更新の情報は GitHub より（')}{fetched}{L('.','時点）。')}</p><!-- SOFTWARE-PAGE:END -->
</main>
</div>
</body>
</html>
'''

def home_block(ja):
    items=all_items();feat=[items[r] for r in CFG['featured']]
    n=sum(len(g['items']) for g in CFG['groups']);base='/ja/software/' if ja else '/software/'
    head=(f'<div class="section-head"><h2><a href="{base}">ソフトウェア</a></h2><p class="label">{n}のプロジェクト</p><p class="section-note">ゲーム制作、マテリアル、触覚、研究のために作って公開しているツール。ダウンロードと GitHub のソースへ。</p></div>' if ja else
          f'<div class="section-head"><h2><a href="{base}">Software</a></h2><p class="label">{n} projects</p><p class="section-note">Tools I build and give away, mostly native Mac apps for making games, with downloads and source on GitHub.</p></div>')
    more=(f'<p class="label"><a href="{base}">すべてのソフトウェア →</a> · <a href="https://github.com/{OWNER}" rel="me">GitHub のプロフィール →</a></p>' if ja else
          f'<p class="label"><a href="{base}">All software →</a> · <a href="https://github.com/{OWNER}" rel="me">My GitHub profile →</a></p>')
    return f'<!-- SOFTWARE:START --><section class="section" id="software">{head}<div class="sw-grid">'+''.join(card(it,ja) for it in feat)+f'</div>{more}</section><!-- SOFTWARE:END -->'

def main():
    if '--fetch' in sys.argv:fetch()
    check='--check' in sys.argv;stale=[]
    for ja in (False,True):
        p=ROOT/('ja/software/index.html' if ja else 'software/index.html');new=page(ja)
        if p.exists():
            cur=p.read_text();blk=re.search(r'<!-- SOFTWARE-PAGE:START -->.*?<!-- SOFTWARE-PAGE:END -->',new,re.S)[0]
            cur2=re.sub(r'<!-- SOFTWARE-PAGE:START -->.*?<!-- SOFTWARE-PAGE:END -->',lambda m:blk,cur,flags=re.S)
            if cur2!=cur:stale.append(str(p));(None if check else p.write_text(cur2))
        else:
            stale.append(str(p))
            if not check:p.parent.mkdir(parents=True,exist_ok=True);p.write_text(new)
        h=ROOT/('ja/index.html' if ja else 'index.html');s=h.read_text();blk=home_block(ja)
        if '<!-- SOFTWARE:START -->' in s:s2=re.sub(r'<!-- SOFTWARE:START -->.*?<!-- SOFTWARE:END -->',lambda m:blk,s,flags=re.S)
        else:s2=re.sub(r'<section class="section" id="software">.*?</section>',lambda m:blk,s,count=1,flags=re.S)
        if s2!=s:stale.append(str(h));(None if check else h.write_text(s2))
    if check and stale:print('stale:',*stale);sys.exit(1)
    print('software:',('up to date' if not stale else 'wrote '+', '.join(stale)))
if __name__=='__main__':main()
