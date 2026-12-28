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
    ('physiology', 'Physiology: how the body works', '生理学：体のしくみ'),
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
PART_OTHER = ('other', 'More', 'その他')
# Every other subject is split the same way; each entry's `part` in the JSON is one of these keys.
GROUP_PARTS = {
    'foundations': [
        ('logic', 'Logic, sets and computation', '論理・集合・計算'),
        ('linear', 'Linear algebra', '線形代数'),
        ('groups', 'Groups and symmetry', '群と対称性'),
        ('rings', 'Rings, fields and modules', '環・体・加群'),
        ('numbers', 'Number theory', '数論'),
        ('combinatorics', 'Graphs and combinatorics', 'グラフと組合せ'),
    ],
    'analysis': [
        ('calculus', 'Calculus', '微積分'),
        ('real', 'Real analysis and measure', '実解析と測度'),
        ('functional', 'Function spaces and Fourier analysis', '関数空間とフーリエ解析'),
        ('complex', 'Complex analysis and special functions', '複素解析と特殊関数'),
        ('equations', 'Differential equations', '微分方程式'),
    ],
    'geometry': [
        ('classical', 'Classical geometry', '古典幾何'),
        ('topology', 'Topology', '位相幾何'),
        ('differential', 'Curves, surfaces and manifolds', '曲線・曲面・多様体'),
        ('algebraic', 'Algebraic and convex geometry', '代数幾何と凸幾何'),
    ],
    'applications': [
        ('probability', 'Probability', '確率'),
        ('statistics', 'Statistics and learning', '統計と学習'),
        ('decisions', 'Information, optimization and systems', '情報・最適化・システム'),
        ('numerical', 'Numerical methods and reference', '数値計算と参考資料'),
    ],
    'engineering': [
        ('home', 'At home', '家の中'),
        ('electronics', 'Electronics and sound', '電子機器と音'),
        ('vehicles', 'Vehicles and transport', '乗り物'),
        ('flight', 'Flight and space', '飛行と宇宙'),
        ('machines', 'Machines, structures and power', '機械・構造・動力'),
    ],
    'physiology': [
        ('cells', 'Cells, nerve and muscle', '細胞・神経・筋'),
        ('circulation', 'Heart and circulation', '心臓と循環'),
        ('breathing', 'Breathing and blood gases', '呼吸と血液ガス'),
        ('fluids', 'Kidney and body fluids', '腎臓と体液'),
        ('control', 'Digestion, hormones and control', '消化・ホルモン・調節'),
    ],
    'physics': PHYSICS_PARTS,
}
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
        'applications': 'complex-systems', 'physics': 'particle-physics', 'engineering': 'bicycles', 'physiology': 'electrocardiogram'}


def thumb(e, ja=False):
    """A figure from the page itself when one has been shot into assets/thumbs
    (see tools/shoot-thumbs.cjs), else a plain tile with the title's first
    letter, so the grid stays even."""
    slug = e['route'].strip('/').replace('/', '-')
    if (THUMBS / f'{slug}.webp').exists():
        # A dark-theme shot of the same figure, when there is one, shows in the dark theme (see .th-dark in isegoria.css).
        dark = (f'<img class="th-dark" src="/assets/thumbs/{slug}-dark.webp" alt="" width="640" height="400" loading="lazy" decoding="async">'
                if (THUMBS / f'{slug}-dark.webp').exists() else '')
        return (f'<span class="th"><img class="th-light" src="/assets/thumbs/{slug}.webp" alt="" width="640" height="400" loading="lazy" decoding="async">'
                f'{dark}</span>')
    return f'<span class="th is-blank" aria-hidden="true">{html.escape((e["title_ja"] if ja else e["title"])[:1])}</span>'


def card(e, ja):
    esc = html.escape
    href = e['route_ja'] if ja else e.get('href', e['route'])
    tail = f'<span class="tail"><span>{esc(e["tail_ja"])}</span></span>' if ja and e.get('tail_ja') else ''
    return (f'<a href="{esc(href)}">{thumb(e, ja)}<span class="t">{esc(e["title_ja" if ja else "title"])}</span>'
            f'<span class="d">{esc(e["description_ja" if ja else "description"])}</span>{tail}</a>')


WORDS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve']


def group_parts(g, items):
    """The non-empty parts of a subject, each with its entries in JSON reading order; stray entries last."""
    known = GROUP_PARTS[g]
    parts = [(p, [e for e in items if e.get('part') == p[0]]) for p in known]
    stray = [e for e in items if e.get('part') not in {k for k, _, _ in known}]
    if stray:
        print(f'warning: {g} entries with no known part: ' + ', '.join(e['route'] for e in stray), file=sys.stderr)
        parts.append((PART_OTHER, stray))
    return [(p, es) for p, es in parts if es]


CHEVRON = '<svg class="fold-mark" width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M3 5.8 8 10.6l5-4.8"/></svg>'


def group_section(g, items, en, j, ja, extra=''):
    """One subject: a heading with its count, then short subgroups. Both levels are <details open>, so every entry is
    there without JavaScript and on a wide screen; on a phone HUB_JS closes them."""
    esc = html.escape
    num = lambda n: f'{n}件' if ja else f'{n} entries' if n != 1 else '1 entry'
    out = [f'<details class="section is-rows fold" id="{g}" open><summary class="section-head"><h2>{esc(j if ja else en)}</h2><span class="label">{num(len(items))}</span>{CHEVRON}</summary>']
    for (k, pe, pj), es in group_parts(g, items):
        out.append(f'<details class="subsection fold" id="{g}-{k}" open><summary class="section-head"><h3>{esc(pj if ja else pe)}</h3><span class="label">{num(len(es))}</span>{CHEVRON}</summary><div class="index">')
        out += [card(e, ja) for e in es]
        out.append('</div></details>')
    return out + [extra, '</details>']


# Phone: subjects and subgroups start closed, a link to one opens it, and Back returns to the same open sections and
# the same place. On a wide screen everything is open and the headings are plain headings.
HUB_JS = r"""<script>(function(){var F=[].slice.call(document.querySelectorAll('details.fold')),m=matchMedia('(max-width:760px)'),K='isegoria:hub:'+location.pathname;
function get(){try{return JSON.parse(sessionStorage.getItem(K)||'null')}catch(e){return null}}function put(){try{sessionStorage.setItem(K,JSON.stringify({open:F.filter(function(d){return d.open}).map(function(d){return d.id}),y:Math.round(scrollY)}))}catch(e){}}
function show(id){var d=id&&document.getElementById(id);if(!d)return false;for(var e=d;e;e=e.parentElement)if(e.matches&&e.matches('details.fold'))e.open=true;return d}
function set(){if(!m.matches){F.forEach(function(d){d.open=true});return}var n=performance.getEntriesByType&&performance.getEntriesByType('navigation')[0],back=n&&n.type!=='navigate',s=back&&get();F.forEach(function(d){d.open=!!(s&&s.open.indexOf(d.id)>=0)});var t=show(decodeURIComponent(location.hash.slice(1)));
if(s){try{history.scrollRestoration='manual'}catch(e){}var go=function(){scrollTo({top:s.y,behavior:'instant'})};go();requestAnimationFrame(go);addEventListener('load',go,{once:true})}else if(t)requestAnimationFrame(function(){t.scrollIntoView()})}
set();m.addEventListener('change',set);addEventListener('hashchange',function(){var t=show(decodeURIComponent(location.hash.slice(1)));if(t)t.scrollIntoView()});
document.addEventListener('click',function(e){var u=e.target.closest&&e.target.closest('summary');if(u&&!m.matches&&u.parentElement.matches('.fold'))e.preventDefault()});addEventListener('pagehide',put);document.addEventListener('visibilitychange',put)})();</script>"""


def main_html(ja):
    esc = html.escape
    count = len(DATA)
    graph = '/ja/math-encyclopedia/graph.html' if ja else '/math-encyclopedia/graph.html'
    courses = '/ja/math-encyclopedia/courses/' if ja else '/math-encyclopedia/courses/'
    # Page head: h1, lede, then a real search field and the graph link on one line. Ko-fi lives in the panel at the bottom.
    search_label = '百科事典を検索' if ja else 'Search the encyclopedia'
    out = ['<main id="main"><section class="hero encyclopedia-intro">',
           f'<h1>{"数学百科事典" if ja else "Math encyclopedia"}</h1>',
           '<p class="lede">' + (f'集合から関数空間、そして物理、工学、生理学まで。{count}件の解説と実験を分野別に探せます。' if ja else
                                 f'From sets to spaces of functions, and on into physics, engineering and physiology. {count} explainers and experiments, by subject.') + '</p>',
           '<div class="hub-tools"><label class="hub-search"><svg aria-hidden="true" viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="7" cy="7" r="4.6"/><path d="m10.4 10.4 3.4 3.4" stroke-linecap="round"/></svg>'
           f'<input type="search" data-open-search placeholder="{search_label}" aria-label="{search_label}" autocomplete="off"><kbd aria-hidden="true">/</kbd></label>'
           f'<a class="hub-graph" href="{courses}">{"コース" if ja else "Courses"} &rarr;</a>'
           f'<a class="hub-graph" href="{graph}">{"知識グラフ" if ja else "Knowledge graph"} &rarr;</a></div></section>',
           f'<nav class="ig-page-nav math-hub-nav" aria-label="{"このページの目次" if ja else "On this page"}">']
    groups = [g for g in GROUPS if any(e['group'] == g[0] for e in DATA)]
    out += [f'<a href="#{g}">{esc(j if ja else en)}</a>' for g, en, j in groups]
    out.append('</nav>')
    for g, en, j in groups:
        items = [e for e in DATA if e['group'] == g]
        extra = ''
        if g == 'analysis':
            base = '/analysis-atlas/?lang=ja' if ja else '/analysis-atlas/'
            links = ' · '.join(f'<a href="{base}#{k}">{esc(jj if ja else ee)}</a>' for k, ee, jj in ATLAS)
            extra = f'<p>{"解析学アトラスの各レッスン：" if ja else "Jump to an Analysis Atlas lesson: "}{links}</p>'
        out += group_section(g, items, en, j, ja, extra)
    out.append(HUB_JS)
    title = 'PDF、新しいタブで開く' if ja else 'PDF, opens in a new tab'
    out.append(f'<section class="section is-rows"><div class="section-head"><h2>{"関連する PDF" if ja else "Companion PDFs"}</h2></div>'
               f'<p>{"以下の PDF は英語版です。" if ja else "English-language companions to the interactive guides."}</p><div class="index">')
    out += [f'<a href="{u}" target="_blank" rel="noopener" title="{title}"><span class="t">{t}</span><span class="d">PDF · English</span></a>' for u, t in PDFS]
    out.append('</div></section>' + support_band(ja) + '</main>')
    return ''.join(out)


def home_section(page, ja):
    """The home page's Math encyclopedia section: one line with the count, then one
    tile per subject (figure, title, one line), linking into the hub."""
    esc = html.escape
    prefix = '/ja' if ja else ''
    cards = []
    groups = [g for g in GROUPS if any(e['group'] == g[0] for e in DATA)]
    for g, en, j in groups:
        items = [e for e in DATA if e['group'] == g]
        names = [re.split('[:：]', e['title_ja' if ja else 'title'])[0].strip() for e in items]
        more = len(names) > 3
        d = ('・'.join(names[:3]) + ('ほか' if more else '')) if ja else (', '.join(names[:3]) + (', and more' if more else ''))
        face = next((e for e in items if e['route'].strip('/') == FACE.get(g)), None) or next((e for e in items if (THUMBS / (e['route'].strip('/').replace('/', '-') + '.webp')).exists()), items[0])
        cards.append(f'<a href="{prefix}/math-encyclopedia/#{g}">{thumb(face, ja)}<span class="t">{esc(j if ja else en)}</span><span class="d">{esc(d)}</span></a>')
    n = len(groups)
    note = (f'{len(DATA)}の項目を{n}つの分野で公開しています。どの項目も、自分で操作できる実験を中心に組み立てています。' if ja else
            f'{len(DATA)} entries in {WORDS[n] if n < len(WORDS) else n} subjects, each built around experiments you can operate.')
    hub = f'{prefix}/math-encyclopedia/'
    block = (f'<section class="section is-tiles" id="math-encyclopedia"><div class="section-head"><h2><a href="{hub}">{"数学百科事典" if ja else "Math encyclopedia"}</a></h2>'
             f'<p class="section-note">{note}</p></div><div class="index">' + ''.join(cards) + '\n    </div></section>')
    m = re.search(r'<section class="section[^"]*" id="math-encyclopedia">.*?\n    </div></section>', page, re.S)
    if not m:
        sys.exit('home page Math encyclopedia section not found')
    return page[:m.start()] + block + page[m.end():]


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
                     f'<span class="m">{esc(names.get(e["group"], ""))} · {date}</span></a>')
    hub = '/ja/math-encyclopedia/' if ja else '/math-encyclopedia/'
    # Part of the encyclopedia block on the home page: six list rows, then one link to the hub.
    head = '<div class="section-head"><h3>' + ('新着の項目' if ja else 'Newest entries') + '</h3></div>'
    more = f'<p class="more"><a href="{hub}">' + ('百科事典のすべての項目' if ja else 'All encyclopedia entries') + ' &rarr;</a></p>'
    block = ('<!-- ENC-LATEST:START --><section class="section is-rows section-follow" id="encyclopedia-latest">' + head
             + '<div class="index">' + ''.join(cards) + '\n    </div>' + more + '</section><!-- ENC-LATEST:END -->')
    m = re.search(r'<!-- ENC-LATEST:START -->.*?<!-- ENC-LATEST:END -->', page, re.S)
    if m:
        return page[:m.start()] + block + page[m.end():]
    m = re.search(r'<section class="section[^"]*" id="math-encyclopedia">.*?\n    </div></section>', page, re.S)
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
