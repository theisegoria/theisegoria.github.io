"""The equations of an experiment, as HTML. Used by build.py and apply_patches.py.

`formula` in a topic source is either one TeX string or a list. Each item of a list is one equation on its own line:
a TeX string, or (English name, Japanese name, TeX) to set a short plain name beside it. Steps of one derivation, and
the lines of a long equation, go in one item as \\begin{aligned} ... \\end{aligned}, lined up on the relation sign."""
import html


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


def paragraphs(text, esc):
    """Text as <p> blocks, split at blank lines."""
    import re
    return ''.join(f'<p>{esc(s.strip())}</p>' for s in re.split(r'\n\s*\n', text) if s.strip())
