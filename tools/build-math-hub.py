#!/usr/bin/env python3
"""Rebuild the <main> of both math encyclopedia hubs, and the Math encyclopedia
and Latest encyclopedia entries sections of both home pages, from
tools/math-encyclopedia.json.

The JSON is the single list of encyclopedia entries: one record per page, in
reading order, each with a group. This script writes the page-contents nav and
one section per group, so an entry appears exactly once and every group has a
jump link. Physics is split into parts (see PHYSICS_PARTS). Everything
outside <main> (head, shell, footer) is left alone.

    python3 tools/build-math-hub.py            # write both hubs
    python3 tools/build-math-hub.py --check    # exit 1 if either hub is stale
"""
import html, json, re, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DATA = json.loads((ROOT / 'tools/math-encyclopedia.json').read_text())

GROUPS = [
    ('foundations', 'Foundations and algebra', '基礎と代数'),
    ('analysis', 'Topology and analysis', '位相と解析'),
    ('geometry', 'Geometry and transformations', '幾何と変換'),
    ('applications', 'Probability, computation, and reference', '確率・計算・参考資料'),
    ('physics', 'Physics', '物理'),
    ('engineering', 'Engineering: machines, devices and flight', '工学：機械・機器・飛行'),
]
# Physics is long enough to read in parts. Each physics entry carries a `part`
# (one of these keys) in the JSON; the hub shows one section per non-empty part,
# in this order, after a short Physics head with jump links. An entry with no or
# an unknown part is listed last under "More physics" and the script warns.
PHYSICS_PARTS = [
    ('mechanics', 'Mechanics and waves', '力学と波動'),
    ('electromagnetism', 'Electromagnetism and optics', '電磁気学と光学'),
    ('thermal', 'Heat and statistical physics', '熱と統計物理'),
    ('fluids', 'Fluids, plasmas and living systems', '流体・プラズマ・生体物理'),
    ('quantum', 'Quantum physics', '量子物理'),
    ('condensed', 'Condensed matter', '物性物理'),
    ('particles', 'Nuclear and particle physics', '原子核と素粒子'),
    ('cosmos', 'Relativity, astrophysics and cosmology', '相対論・宇宙物理・宇宙論'),
    ('methods', 'Methods, computation and the lab', '方法・計算・実験'),
]
PART_OTHER = ('other', 'More physics', 'その他の物理')
ATLAS = [('topology', 'Topology', '位相空間'), ('metric', 'Metric spaces', '距離空間'), ('real', 'Real analysis', '実解析'),
         ('complex', 'Complex analysis', '複素解析'), ('functional', 'Functional analysis', '関数解析')]
PDFS = [('/structure-before-algebra.pdf', 'Structure Before Algebra'), ('/jacobians-wronskians-hessians.pdf', 'Jacobians, Wronskians &amp; Hessians'),
        ('/counting-and-probability.pdf', 'Counting &amp; Probability')]


KOFI = 'https://ko-fi.com/bmhaire'
HEART = '<svg aria-hidden="true" viewBox="0 0 16 16" width="14" height="14"><path d="M8 14.2 1.9 8.4A3.6 3.6 0 0 1 8 3.6a3.6 3.6 0 0 1 6.1 4.8Z" fill="currentColor"/></svg>'


def support_band(ja):
    """The Ko-fi request, as a panel. The same block is hand-placed on the home pages."""
    if ja:
        label, h, p, btn, alt = ('百科事典を応援する', 'この百科事典は無料です。これからも無料のまま続けたいと考えています。',
                                 '広告も、有料の壁も、アカウント登録もありません。項目は日本語と英語で増やし続けています。お役に立てたなら、Ko-fiでご支援いただけると、作り続ける力になります。',
                                 'Ko-fiで応援する', 'GitHub Sponsors で支援する')
    else:
        label, h, p, btn, alt = ('Support the encyclopedia', 'The encyclopedia is free, and I would like to keep it that way.',
                                 'There are no ads, no paywall and no account to make. I keep adding entries, in English and Japanese. If it has been useful to you, a contribution on Ko-fi helps me keep building it.',
                                 'Support on Ko-fi', 'or sponsor on GitHub')
    return (f'<section class="support-band" id="support" aria-labelledby="support-h"><div class="support-text"><p class="label">{label}</p>'
            f'<h2 id="support-h">{h}</h2><p>{p}</p></div><div class="support-actions">'
            f'<a class="btn btn-support btn-lg" href="{KOFI}" rel="noopener">{HEART}<span>{btn}</span></a>'
            f'<a class="support-alt" href="https://github.com/sponsors/theisegoria" rel="noopener">{alt}</a></div></section>')


THUMBS = ROOT / 'assets/thumbs'
# the entry whose figure stands for each subject on the home page
FACE = {'foundations': 'cellular-automata', 'analysis': 'fractal-geometry', 'geometry': 'hyperbolic-geometry',
        'applications': 'complex-systems', 'physics': 'particle-physics', 'engineering': 'bicycles'}


def thumb(e, ja=False):
    """A figure from the page itself when one has been shot into assets/thumbs
    (see tools/shoot-thumbs.cjs), else a plain tile with the title's first
    letter, so the grid stays even."""
    slug = e['route'].strip('/').replace('/', '-')
    if (THUMBS / f'{slug}.webp').exists():
        return f'<span class="th"><img src="/assets/thumbs/{slug}.webp" alt="" width="640" height="400" loading="lazy" decoding="async"></span>'
    return f'<span class="th is-blank" aria-hidden="true">{html.escape((e["title_ja"] if ja else e["title"])[:1])}</span>'


def card(e, ja):
    esc = html.escape
    href = e['route_ja'] if ja else e.get('href', e['route'])
    tail = f'<span class="tail"><span>{esc(e["tail_ja"])}</span></span>' if ja and e.get('tail_ja') else ''
    return (f'<a href="{esc(href)}">{thumb(e, ja)}<span class="t">{esc(e["title_ja" if ja else "title"])}</span>'
            f'<span class="d">{esc(e["description_ja" if ja else "description"])}</span>{tail}</a>')


WORDS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve']


def physics_parts(items):
    """The non-empty physics parts, in PHYSICS_PARTS order, each with its entries
    in JSON reading order. Entries with no or an unknown part go last."""
    keys = {k for k, _, _ in PHYSICS_PARTS}
    parts = [(p, [e for e in items if e.get('part') == p[0]]) for p in PHYSICS_PARTS]
    stray = [e for e in items if e.get('part') not in keys]
    if stray:
        print('warning: physics entries with no known part: ' + ', '.join(e['route'] for e in stray), file=sys.stderr)
        parts.append((PART_OTHER, stray))
    return [(p, es) for p, es in parts if es]


def physics_sections(items, en, j, ja):
    """The Physics head (count and jump links to each part), then one section per part."""
    esc = html.escape
    parts = physics_parts(items)
    n = len(parts)
    links = ' · '.join(f'<a href="#physics-{k}">{esc(pj if ja else pe)}</a>' for (k, pe, pj), _ in parts)
    label = f'{len(items)}件・{n}部' if ja else f'{len(items)} entries in {WORDS[n] if n < len(WORDS) else n} parts'
    note = f'順に読むことも、各部へ直接進むこともできます：{links}' if ja else f'Read in order, or go straight to a part: {links}'
    out = [f'<section class="section" id="physics"><div class="section-head"><h2>{esc(j if ja else en)}</h2>'
           f'<p class="label">{label}</p><p class="section-note">{note}</p></div></section>']
    for (k, pe, pj), es in parts:
        out.append(f'<section class="section" id="physics-{k}"><div class="section-head"><h2>{esc(pj if ja else pe)}</h2>'
                   f'<p class="label">{"物理・" + str(len(es)) + "件" if ja else "Physics · " + str(len(es)) + " entries"}</p></div><div class="index">')
        out += [card(e, ja) for e in es]
        out.append('</div></section>')
    return out


def main_html(ja):
    esc = html.escape
    count = len(DATA)
    graph = '/ja/math-encyclopedia/graph.html' if ja else '/math-encyclopedia/graph.html'
    out = ['<main id="main"><section class="hero encyclopedia-intro"><p class="label">ISEGORIA / MATHEMATICS</p>',
           f'<h1>{"数学百科事典" if ja else "Math encyclopedia"}</h1>',
           '<p class="deck">' + (f'集合から関数空間、そして物理と工学まで。{count}件の解説と実験を分野別に探せます。' if ja else
                                 f'From sets to spaces of functions, and on into physics and engineering. {count} explainers and experiments, by subject.') + '</p>',
           '<div class="hero-actions">'
           f'<a class="btn" href="{graph}">{"つながった知識グラフを開く" if ja else "Open the connected knowledge graph"}</a>'
           f'<a class="btn btn-support" href="{KOFI}" rel="noopener">{HEART}<span>{"Ko-fiで応援する" if ja else "Support on Ko-fi"}</span></a></div>'
           '<p class="support-link">' + ('この百科事典は無料で、広告もありません。' if ja else 'The encyclopedia is free to use, with no ads.') + '</p></section>',
           f'<nav class="ig-page-nav" aria-label="{"このページの目次" if ja else "On this page"}">']
    groups = [g for g in GROUPS if any(e['group'] == g[0] for e in DATA)]
    out += [f'<a href="#{g}">{esc(j if ja else en)}</a>' for g, en, j in groups]
    out.append('</nav>')
    for g, en, j in groups:
        items = [e for e in DATA if e['group'] == g]
        if g == 'physics':
            out += physics_sections(items, en, j, ja)
            continue
        out.append(f'<section class="section" id="{g}"><div class="section-head"><h2>{esc(j if ja else en)}</h2>'
                   f'<p class="label">{len(items)}{"件" if ja else " entries"}</p></div><div class="index">')
        out += [card(e, ja) for e in items]
        out.append('</div>')
        if g == 'analysis':
            base = '/analysis-atlas/?lang=ja' if ja else '/analysis-atlas/'
            links = ' · '.join(f'<a href="{base}#{k}">{esc(jj if ja else ee)}</a>' for k, ee, jj in ATLAS)
            out.append(f'<p>{"解析学アトラスの各レッスン：" if ja else "Jump to an Analysis Atlas lesson: "}{links}</p>')
        out.append('</section>')
    title = 'PDF、新しいタブで開く' if ja else 'PDF, opens in a new tab'
    out.append(f'<section class="section"><div class="section-head"><h2>{"関連する PDF" if ja else "Companion PDFs"}</h2></div>'
               f'<p>{"以下の PDF は英語版です。" if ja else "English-language companions to the interactive guides."}</p><div class="index">')
    out += [f'<a href="{u}" target="_blank" rel="noopener" title="{title}"><span class="t">{t}</span><span class="d">PDF · English</span></a>' for u, t in PDFS]
    out.append('</div></section>' + support_band(ja) + '</main>')
    return ''.join(out)


def home_section(page, ja):
    """The home page's Math encyclopedia section: one card per subject, linking
    into the hub, so it stays current without listing every entry twice."""
    esc = html.escape
    prefix = '/ja' if ja else ''
    cards = []
    groups = [g for g in GROUPS if any(e['group'] == g[0] for e in DATA)]
    for g, en, j in groups:
        items = [e for e in DATA if e['group'] == g]
        names = [re.split('[:：]', e['title_ja' if ja else 'title'])[0].strip() for e in items]
        shown = names[:5]
        if ja:
            d = '・'.join(shown) + (f'ほか{len(names) - len(shown)}件' if len(names) > len(shown) else '')
            d = f'{len(items)}件：' + d
        else:
            rest = len(names) - len(shown)
            d = f'{len(items)} entries: ' + ', '.join(shown) + (f', and {rest} more' if rest else '')
        face = next((e for e in items if e['route'].strip('/') == FACE.get(g)), None) or next((e for e in items if (THUMBS / (e['route'].strip('/').replace('/', '-') + '.webp')).exists()), items[0])
        cards.append(f'<a href="{prefix}/math-encyclopedia/#{g}">{thumb(face, ja)}<span class="t">{esc(j if ja else en)}</span><span class="d">{esc(d)}</span></a>')
    words = ['Zero', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine']
    label = f'{len(groups)}分野・{len(DATA)}件' if ja else f'{words[len(groups)]} subjects · {len(DATA)} entries'
    m = re.search(r'(<section class="section" id="math-encyclopedia">.*?<p class="label">)[^<]*(</p>.*?<div class="index">).*?(\n    </div></section>)', page, re.S)
    if not m:
        sys.exit('home page Math encyclopedia section not found')
    try:
        labs = sum(len(t['labs']) for t in json.loads((ROOT / 'math-labs/content.json').read_text()))
    except (OSError, ValueError, KeyError):
        labs = 0
    stats = (f'<span><b>{len(DATA)}</b>項目</span><span><b>{len(groups)}</b>分野</span>' + (f'<span><b>{labs}</b>の実験</span>' if labs else '') + '<span>答え合わせできる練習問題</span><span>日本語・English</span>') if ja else \
            (f'<span><b>{len(DATA)}</b> entries</span><span><b>{len(groups)}</b> subjects</span>' + (f'<span><b>{labs}</b> experiments</span>' if labs else '') + '<span>practice questions you can check</span><span>English and 日本語</span>')
    note = (('数学・物理・工学の項目を、手で動かせる実験と、三つの難易度の練習問題つきで公開しています。' if ja else
             'Mathematics, physics and engineering, each entry built around experiments you can operate and practice questions at three levels.')
            + f'</p><p class="enc-stats">{stats}</p><p class="enc-actions">'
            + (f'<a class="btn btn-primary" href="/ja/math-encyclopedia/">分野別に見る</a><button class="btn enc-search" type="button" data-open-search><svg aria-hidden="true" viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.7"><circle cx="7" cy="7" r="4.6"/><path d="m10.4 10.4 3.4 3.4" stroke-linecap="round"/></svg><span>項目を検索</span><kbd>/</kbd></button><a class="btn" href="/ja/math-encyclopedia/graph.html">知識グラフ</a><a class="btn" href="/ja/sheets/">参考シート</a>' if ja else
               f'<a class="btn btn-primary" href="/math-encyclopedia/">Browse by subject</a><button class="btn enc-search" type="button" data-open-search><svg aria-hidden="true" viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.7"><circle cx="7" cy="7" r="4.6"/><path d="m10.4 10.4 3.4 3.4" stroke-linecap="round"/></svg><span>Search the entries</span><kbd>/</kbd></button><a class="btn" href="/math-encyclopedia/graph.html">Knowledge graph</a><a class="btn" href="/sheets/">Reference sheets</a>'))
    head = re.sub(r'<p class="section-note">.*?</p>(?:<p class="enc-stats">.*?</p><p class="enc-actions">.*?</p>)?', lambda _: '<p class="section-note">' + note + '</p>', m.group(2), count=1, flags=re.S)
    return page[:m.start()] + m.group(1) + label + head + ''.join(cards) + m.group(3) + page[m.end():]


LATEST_N = 6
MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']


def latest_section(page, ja):
    """The home page's Latest encyclopedia entries: the newest entries by their
    `added` timestamp (set by math-labs/integrate.py when a topic is added),
    written between ENC-LATEST markers just after the Math encyclopedia section."""
    esc = html.escape
    names = {g: re.split('[:：]', j if ja else en)[0] for g, en, j in GROUPS}
    order = {e['route']: i for i, e in enumerate(DATA)}
    newest = sorted((e for e in DATA if e.get('added')), key=lambda e: (e['added'], order[e['route']]), reverse=True)[:LATEST_N]
    cards = []
    for e in newest:
        y, mo, d = (int(x) for x in e['added'][:10].split('-'))
        date = f'{y}年{mo}月{d}日' if ja else f'{d} {MONTHS[mo - 1]} {y}'
        href = e['route_ja'] if ja else e.get('href', e['route'])
        cards.append(f'<a href="{esc(href)}">{thumb(e, ja)}<span class="t">{esc(e["title_ja" if ja else "title"])}</span>'
                     f'<span class="d">{esc(e["description_ja" if ja else "description"])}</span>'
                     f'<span class="tail"><span>{esc(names.get(e["group"], ""))}</span><span>{date}</span></span></a>')
    hub = '/ja/math-encyclopedia/' if ja else '/math-encyclopedia/'
    head = ('<div class="section-head"><h2>' + ('数学百科事典の新着' if ja else 'Latest encyclopedia entries') + '</h2>'
            + '<p class="label">' + ('新しい順' if ja else 'Newest first') + '</p>'
            + '<p class="section-note">' + (f'百科事典に最近加わった項目です。すべての項目は<a href="{hub}">分野別の一覧</a>にもあります。' if ja else
                                            f'The most recent additions to the encyclopedia. Every entry is also filed by subject in the <a href="{hub}">full list</a>.') + '</p></div>')
    block = ('<!-- ENC-LATEST:START --><section class="section" id="encyclopedia-latest">' + head
             + '<div class="index">' + ''.join(cards) + '\n    </div></section><!-- ENC-LATEST:END -->')
    m = re.search(r'<!-- ENC-LATEST:START -->.*?<!-- ENC-LATEST:END -->', page, re.S)
    if m:
        return page[:m.start()] + block + page[m.end():]
    m = re.search(r'<section class="section" id="math-encyclopedia">.*?\n    </div></section>', page, re.S)
    if not m:
        sys.exit('home page Math encyclopedia section not found')
    return page[:m.end()] + '\n  ' + block + page[m.end():]


def rebuild(path, ja):
    s = path.read_text()
    new = re.sub(r'<main id="main">.*?</main>', lambda m: main_html(ja), s, count=1, flags=re.S)
    return s, new


if __name__ == '__main__':
    check = '--check' in sys.argv
    stale = False
    routes = [e['route'] for e in DATA]
    dup = {r for r in routes if routes.count(r) > 1}
    if dup:
        sys.exit(f'duplicate routes in math-encyclopedia.json: {sorted(dup)}')
    jobs = [('math-encyclopedia/index.html', False, rebuild), ('ja/math-encyclopedia/index.html', True, rebuild),
            ('index.html', False, lambda p, ja: (p.read_text(), latest_section(home_section(p.read_text(), ja), ja))),
            ('ja/index.html', True, lambda p, ja: (p.read_text(), latest_section(home_section(p.read_text(), ja), ja)))]
    for rel, ja, fn in jobs:
        p = ROOT / rel
        old, new = fn(p, ja)
        if old != new:
            stale = True
            if not check:
                p.write_text(new)
                print(f'wrote {rel}')
    if check and stale:
        sys.exit('math encyclopedia hub is out of date: run python3 tools/build-math-hub.py')
    print(f'{len(DATA)} entries in {len(GROUPS)} groups')
