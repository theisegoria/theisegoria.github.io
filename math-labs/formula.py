"""One experiment as HTML: its text, figure, controls and equations. Used by build.py and apply_patches.py.

`formula` in a topic source is either one TeX string or a list. Each item of a list is one equation on its own line:
a TeX string, or (English name, Japanese name, TeX) to set a short plain name beside it. Steps of one derivation, and
the lines of a long equation, go in one item as \\begin{aligned} ... \\end{aligned}, lined up on the relation sign."""
import html, json, re


def equations(formula):
    """[(en, ja, tex), ...] whichever way the source wrote it."""
    if isinstance(formula, str):
        return [('', '', formula)]
    out = []
    for q in formula:
        if isinstance(q, str):
            out.append(('', '', q))
        elif len(q) == 3 and all(isinstance(x, str) for x in q):
            out.append(tuple(q))
        else:
            raise SystemExit(f'formula item must be a TeX string or (en, ja, tex): {q!r}')
    if not out:
        raise SystemExit('formula list is empty')
    return out


def formula_html(formula, lang):
    qs = equations(formula)
    esc = lambda s: html.escape(s, quote=True)
    if len(qs) == 1 and not qs[0][0]:
        return f'<div class="formula" data-tex="{esc(qs[0][2])}"></div>'
    rows = ''.join('<div class="eq">' + (f'<p class="eq-name">{esc(q[lang])}</p>' if q[0] else '') + f'<div class="eq-tex" data-tex="{esc(q[2])}"></div></div>' for q in qs)
    return f'<div class="formula{" has-names" if any(q[0] for q in qs) else ""}">{rows}</div>'


def split_body(text):
    """(opening paragraph, "Try this" line, [the rest]). Paragraphs are separated by blank lines; the one that starts
    with "Try: " or "試す：" is the line above the figure."""
    parts = [x.strip() for x in re.split(r'\n\s*\n', text) if x.strip()]
    tries = [x for x in parts if re.match(r'Try: |試す：', x)]
    rest = [x for x in parts if x not in tries]
    if len(tries) > 1 or not rest:
        raise SystemExit(f'body needs an opening paragraph and at most one Try line: {text[:80]!r}')
    return rest[0], re.sub(r'^(Try: |試す：)', '', tries[0]) if tries else '', rest[1:]


def experiment_html(l, lang, num):
    """Opening idea, "Try this", figure, readouts, controls, the rest of the argument, equations, notes, practice, source."""
    esc = html.escape; ja = lang == 1; i = l['id']
    title = esc(re.sub(r'^\s*\d+\s*[.)．]\s*', '', l['title'][lang]))
    controls = ''.join(f'<label>{esc(a[2 if ja else 1])} <output for="{i}-{a[0]}">{a[6]}</output><input id="{i}-{a[0]}" data-key="{a[0]}" type="range" min="{a[3]}" max="{a[4]}" step="{a[5]}" value="{a[6]}"'
                       + (f' data-options="{esc(json.dumps(a[7], ensure_ascii=False), quote=True)}"' if len(a) > 7 and a[7] else '') + '></label>' for a in l['params'])
    lead, attempt, rest = split_body(l['body'][lang])
    note = lambda en, j, x: f'<aside class="note"><p class="label">{j if ja else en}</p><p>{esc(x[lang])}</p></aside>'
    return (f'<section class="experiment" id="{i}" data-lab="{i}"><div class="section-head"><p class="label">{"実験" if ja else "Experiment"} {num}</p><h2>{title}</h2></div>'
            f'<p class="lead-in">{esc(lead)}</p>'
            + (f'<p class="try"><span class="try-label">{"試してみる" if ja else "Try this"}</span> {esc(attempt)}</p>' if attempt else '')
            + f'<div class="plot" role="img" aria-label="{title}"></div><p class="readout" aria-live="polite"></p><div class="controls">{controls}</div>'
            + ''.join(f'<p>{esc(x)}</p>' for x in rest) + formula_html(l['formula'], lang)
            + f'<div class="notes">{note("Worked example", "計算例", l["example"])}{note("Watch out", "注意点", l["caution"])}</div>'
            f'<div class="practice" data-practice="{i}"><details><summary>{esc(l["question"][lang])}</summary><p>{esc(l["answer"][lang])}</p></details></div>'
            f'<a class="source" href="{l["url"]}">{"参考文献" if ja else "Reference"}: {esc(l["source"])}</a></section>')
