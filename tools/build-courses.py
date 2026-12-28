#!/usr/bin/env python3
"""Build the course pages of the encyclopedia from tools/courses.json.

A course is an ordered path through existing entries. The JSON holds the courses
(track, level, texts, what each one needs, and units of entry routes in teaching
order); titles, descriptions and figures come from tools/math-encyclopedia.json,
and the practice sets of each entry are read from its own page.

It writes /math-encyclopedia/courses/ (the list), one page per course, their
Japanese editions, courses.json (read by assets/courses.js on entry pages) and
any missing sitemap URL. Order is checked against the prerequisites in
math-labs/graph.js: an entry may not come before something it builds on. A
prerequisite that no earlier step or needed course covers is named on the step.
"loose" in the JSON lists prerequisites the entry's own page does not ask for.

    python3 tools/build-courses.py            # write the pages
    python3 tools/build-courses.py --check    # exit 1 if a page is stale

New pages still need the shared shell and analytics: see CLAUDE.md, Courses.
"""
import hashlib, html, importlib.util, json, re, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SITE = 'https://theisegoria.github.io'
spec = importlib.util.spec_from_file_location('hub', ROOT / 'tools/build-math-hub.py')
hub = importlib.util.module_from_spec(spec)
spec.loader.exec_module(hub)
ENTRY = {e['route']: e for e in hub.DATA}
SRC = json.loads((ROOT / 'tools/courses.json').read_text())
COURSES, LOOSE = SRC['courses'], SRC.get('loose', {})
BY_ID = {c['id']: c for c in COURSES}
BASE = '/math-encyclopedia/courses/'
esc = html.escape

TRACKS = [('mathematics', 'Mathematics', '数学'), ('physics', 'Physics', '物理')]
LEVELS = [('start', 'Start here', 'まずここから'), ('core', 'Core courses', '基幹コース'), ('further', 'Further courses', '発展コース')]


def die(msg):
    sys.exit('build-courses: ' + msg)


def steps(c):
    return [r for u in c['units'] for r in u['entries']]


def prereqs():
    """PREREQ from the knowledge graph, as routes."""
    m = re.search(r"const PREREQ = \{(.*?)\n  \};", (ROOT / 'math-labs/graph.js').read_text(), re.S)
    if not m:
        die('PREREQ not found in math-labs/graph.js')
    return {f'/{k}/': [f'/{x}/' for x in re.findall(r"'([^']+)'", v)] for k, v in re.findall(r"'([^']+)':\s*\[([^\]]*)\]", m[1])}


def closure(cid, seen=None):
    seen = set() if seen is None else seen
    for n in BY_ID[cid]['needs']:
        if n not in seen:
            seen.add(n)
            closure(n, seen)
    return seen


def practice(route):
    """The practice sets on an entry's page, by id."""
    p = ROOT / (route.strip('/') + ('/index.html' if route.endswith('/') else ''))
    return list(dict.fromkeys(re.findall(r'data-practice="([^"]+)"', p.read_text())))


def validate(pre):
    """Check the data; return {(course, route): [prerequisites from outside the course]}."""
    out, done = {}, set()
    if len(BY_ID) != len(COURSES):
        die('duplicate course id')
    for c in COURSES:
        es = steps(c)
        if c['track'] not in {t[0] for t in TRACKS} or c['level'] not in {l[0] for l in LEVELS}:
            die(f"{c['id']}: unknown track or level")
        if len(set(es)) != len(es):
            die(f"{c['id']}: an entry appears twice")
        for r in es + c['work'] + [c['face']]:
            if r not in ENTRY:
                die(f"{c['id']}: {r} is not in math-encyclopedia.json")
        for n in c['needs']:
            if n not in done:
                die(f"{c['id']}: needs {n}, which is not an earlier course")
        done.add(c['id'])
        covered = {r for i in closure(c['id']) for r in steps(BY_ID[i])}
        at = {r: k for k, r in enumerate(es)}
        for k, r in enumerate(es):
            extra = []
            for a in pre.get(r, []):
                if at.get(a, -1) > k:
                    die(f"{c['id']}: {r} comes before {a}, which it builds on")
                if a not in at and a not in covered and a not in LOOSE.get(r, []) and a in ENTRY:
                    extra.append(a)
            out[c['id'], r] = extra
    return out


def short(e, ja):
    return re.split('[:：]', e['title_ja' if ja else 'title'])[0].strip()


def href(e, ja):
    return e['route_ja'] if ja else e.get('href', e['route'])


def course_url(c, ja):
    return ('/ja' if ja else '') + BASE + c['id'] + '/'


def ver(rel):
    return hashlib.sha256((ROOT / rel).read_bytes()).hexdigest()[:10]


def page(path, title, desc, main, ja, body=''):
    """A bare page; site-shell.py and track-pages.py add the shared head, header and footer."""
    stamp = re.search(r'isegoria\.css\?v=(\d+)', (ROOT / 'math-encyclopedia/index.html').read_text())[1]
    en, jp = SITE + BASE + path, SITE + '/ja' + BASE + path
    return (f'<!doctype html><html lang="{"ja" if ja else "en"}"><head><meta charset="utf-8">'
            f'<meta name="viewport" content="width=device-width,initial-scale=1"><title>{esc(title)} · Isegoria</title>'
            f'<meta name="description" content="{esc(desc)}"><link rel="stylesheet" href="/assets/isegoria.css?v={stamp}">'
            f'<link rel="stylesheet" href="/assets/courses.css?v={ver("assets/courses.css")}"><link rel="icon" href="/assets/favicon.svg">'
            f'<link rel="canonical" href="{jp if ja else en}">\n<link rel="alternate" hreflang="en" href="{en}">\n'
            f'<link rel="alternate" hreflang="ja" href="{jp}">\n<link rel="alternate" hreflang="x-default" href="{en}">'
            f'<script src="/assets/lang.js"></script><script defer src="/assets/courses.js?v={ver("assets/courses.js")}"></script>'
            f'</head><body><div class="wrap">{main}</div></body></html>\n')


def links(items):
    return ''.join(f'<li><a href="{esc(u)}">{esc(t)}</a></li>' for u, t in items)


def step_row(c, r, ja, sets, extra):
    e = ENTRY[r]
    ids = sets[r]
    n = len(ids)
    bits = []
    if n:
        word = f'練習問題{n}組' if ja else f'{n} practice set' + ('' if n == 1 else 's')
        bits.append(f'<span class="step-practice">{word}</span>')
    if extra:
        names = ('、' if ja else ', ').join(f'<a href="{esc(href(ENTRY[a], ja))}">{esc(short(ENTRY[a], ja))}</a>' for a in extra)
        bits.append(f'<span class="step-extra">{"このコースの外の前提：" if ja else "Also builds on "}{names}</span>')
    mark = f'「{short(e, ja)}」を完了にする' if ja else f'Mark {short(e, ja)} as done'
    return (f'<li class="step" data-entry="{esc(r)}" data-sets="{esc(" ".join(ids))}">'
            f'<a class="step-link" href="{esc(href(e, ja))}">{hub.thumb(e, ja)}<span class="t">{esc(e["title_ja" if ja else "title"])}</span>'
            f'<span class="d">{esc(e["description_ja" if ja else "description"])}</span></a>'
            f'<p class="step-meta">{"".join(bits)}</p>'
            f'<button class="step-mark" type="button" aria-pressed="false" aria-label="{esc(mark)}" hidden>'
            '<svg viewBox="0 0 28 28" width="28" height="28" aria-hidden="true"><circle cx="14" cy="14" r="12.5"/><path d="m8.5 14.5 3.8 3.8 7.4-8"/></svg></button></li>')


def course_page(c, ja, sets, extra):
    k = '_ja' if ja else ''
    es = steps(c)
    total = sum(len(sets[r]) for r in es)
    first = ENTRY[es[0]]
    out = [f'<main id="main" data-course="{c["id"]}"><section class="hero course-head"><h1>{esc(c["title" + k])}</h1>'
           f'<p class="lede">{esc(c["description" + k])}</p>']
    if c['needs']:
        names = ('、' if ja else ', ').join(f'<a href="{course_url(BY_ID[n], ja)}">{esc(BY_ID[n]["title" + k])}</a>' for n in c['needs'])
        out.append(f'<p class="course-needs">{"先に学ぶとよいコース：" if ja else "Take first: "}{names}</p>')
    else:
        out.append(f'<p class="course-needs">{"先に学ぶコースはありません。" if ja else "No earlier course is needed."}</p>')
    count = f'{len(es)}項目・練習問題{total}組' if ja else f'{len(es)} entries, {total} practice sets'
    out.append('<div class="course-progress"><div class="course-bar" hidden><span></span></div>'
               f'<p class="course-count" aria-live="polite">{count}</p>'
               f'<a class="btn course-go" href="{esc(href(first, ja))}">{"最初の項目へ：" if ja else "Start: "}{esc(short(first, ja))}</a></div>'
               '<p class="course-note" hidden>' +
               ('項目は、印をつけるか、すべての練習問題の組で一問ずつ正解すると完了になります。進み具合はこの端末のこのブラウザにだけ保存されます。' if ja else
                'An entry is done when you tick it, or when you have answered one question correctly in each of its practice sets. Your progress is kept only in this browser on this device.')
               + '</p></section>')
    n = 1
    for u in c['units']:
        out.append(f'<section class="section course-unit"><div class="section-head"><h2>{esc(u["title" + k])}</h2></div>'
                   f'<p class="unit-note">{esc(u["note" + k])}</p><ol class="steps" start="{n}" style="--from:{n - 1}">')
        out += [step_row(c, r, ja, sets, extra[c['id'], r]) for r in u['entries']]
        out.append('</ol></section>')
        n += len(u['entries'])
    if c['work']:
        out.append(f'<section class="section is-rows course-work"><div class="section-head"><h2>{"実物で見る" if ja else "See it at work"}</h2></div>'
                   f'<p class="unit-note">{"このコースの考え方が使われている機械や装置です。進み具合には数えません。" if ja else "Machines and devices that run on the ideas in this course. They do not count toward your progress."}</p><div class="index">')
        out += [hub.card(ENTRY[r], ja) for r in c['work']]
        out.append('</div></section>')
    after = [(course_url(x, ja), x['title' + k]) for x in COURSES if c['id'] in x['needs']]
    out.append(f'<section class="section course-after"><div class="section-head"><h2>{"次のコース" if ja else "Where it leads"}</h2></div><ul class="course-links">'
               + links(after + [(('/ja' if ja else '') + BASE, 'すべてのコース' if ja else 'All courses')]) + '</ul></section></main>')
    # The course's name is a plain noun, so the page title says what kind of page it is.
    title = f'{c["title" + k]}のコース' if ja else f'{c["title"]}: a course'
    return page(c['id'] + '/', title, c['description' + k], ''.join(out), ja)


def index_page(ja):
    k = '_ja' if ja else ''
    used = {r for c in COURSES for r in steps(c)}
    title = 'コース' if ja else 'Courses'
    lede = (f'百科事典の項目を、学ぶ順に並べました。{len(COURSES)}のコースで{len(used)}項目を扱います。' if ja else
            f'The encyclopedia in teaching order: {len(COURSES)} courses through {len(used)} of its entries.')
    out = [f'<main id="main" data-course-index><section class="hero course-head"><h1>{title}</h1><p class="lede">{lede}</p>'
           '<p class="course-resume" hidden></p></section>']
    for t, en, jp in TRACKS:
        mine = [c for c in COURSES if c['track'] == t]
        out.append(f'<section class="section is-rows" id="{t}"><div class="section-head"><h2>{jp if ja else en}</h2>'
                   f'<span class="label">{len(mine)}{"コース" if ja else " courses"}</span></div>')
        for l, len_, ljp in LEVELS:
            cs = [c for c in mine if c['level'] == l]
            if not cs:
                continue
            out.append(f'<div class="subsection"><div class="section-head"><h3>{ljp if ja else len_}</h3></div><div class="index">')
            for c in cs:
                n = len(steps(c))
                out.append(f'<a href="{course_url(c, ja)}" data-course-row="{c["id"]}">{hub.thumb(ENTRY[c["face"]], ja)}<span class="t">{esc(c["title" + k])}</span>'
                           f'<span class="d">{esc(c["description" + k])}</span><span class="m">{n}{"項目" if ja else " entries"}</span></a>')
            out.append('</div></div>')
        out.append('</section>')
    out.append('</main>')
    desc = ('数学と物理のコース一覧です。百科事典の項目を学ぶ順にたどり、進み具合を確かめられます。' if ja else
            'Courses in mathematics and physics: encyclopedia entries in teaching order, with your progress kept in your browser.')
    return page('', title, desc, ''.join(out), ja)


def data_json(sets):
    used = list(dict.fromkeys(r for c in COURSES for r in steps(c)))
    return json.dumps({
        'entries': {r: {'h': [href(ENTRY[r], False), href(ENTRY[r], True)], 't': [short(ENTRY[r], False), short(ENTRY[r], True)], 'p': sets[r]} for r in used},
        'courses': {c['id']: {'t': [c['title'], c['title_ja']], 'e': steps(c)} for c in COURSES}}, ensure_ascii=False, separators=(',', ':')) + '\n'


def mains(s):
    """What this script owns in a page that the shell has already been through."""
    head = re.findall(r'<title>.*?</title>|<meta name="description"[^>]*>|/assets/courses\.(?:css|js)\?v=\w+', s, re.S)
    m = re.search(r'<main id="main".*?</main>', s, re.S)
    # site-shell.py may add attributes to nothing inside <main> here, so the block compares as written.
    return head, m and m[0]


def main():
    check = '--check' in sys.argv
    extra = validate(prereqs())
    sets = {r: practice(r) for r in {r for c in COURSES for r in steps(c)}}
    files = {}
    for ja in (False, True):
        root = ('ja/' if ja else '') + BASE.strip('/') + '/'
        files[root + 'index.html'] = index_page(ja)
        for c in COURSES:
            files[root + c['id'] + '/index.html'] = course_page(c, ja, sets, extra)
    files[BASE.strip('/') + '/courses.json'] = data_json(sets)
    stale = []
    for rel, new in files.items():
        p = ROOT / rel
        old = p.read_text() if p.exists() else ''
        if (old == new) if rel.endswith('.json') else (old and mains(old) == mains(new)):
            continue
        stale.append(rel)
        if not check:
            p.parent.mkdir(parents=True, exist_ok=True)
            p.write_text(new)
    sm = ROOT / 'sitemap.xml'
    s = sm.read_text()
    add = [u for rel in files if rel.endswith('.html') for u in [f'{SITE}/{rel[:-10]}'] if f'<loc>{u}</loc>' not in s]
    if add:
        stale.append('sitemap.xml')
        if not check:
            sm.write_text(s.replace('</urlset>', ''.join(f'  <url><loc>{u}</loc></url>\n' for u in add) + '</urlset>'))
    if check and stale:
        die('out of date, run python3 tools/build-courses.py: ' + ', '.join(stale[:5]))
    used = {r for c in COURSES for r in steps(c)}
    print(f'{len(COURSES)} courses, {sum(len(steps(c)) for c in COURSES)} steps through {len(used)} entries; {len(stale)} files written')
    # Every entry of the pure subjects should sit in a course; machines belong under "See it at work".
    out = [r for r, e in ENTRY.items() if r not in used and e['group'] != 'engineering' and r != '/sheets/']
    if out:
        print('in no course: ' + ', '.join(out))


if __name__ == '__main__':
    main()
