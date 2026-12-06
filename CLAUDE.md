# theisegoria.github.io

A static site. No build step: what is committed is what is served. Edit the
HTML directly, commit, push, and GitHub Pages publishes it.

## The home page is the encyclopedia (December 2026)

Ben's call on 7 December 2026: the home pages carry only his bio, the math
encyclopedia (subjects, latest entries), the Ko-fi support panel and the
Selected software cards. Do not add other sections back. The primary nav is
Home, Math encyclopedia, Reference sheets, Software.

Everything else (research write-ups, interactive explainers of devices, books,
Weekly Putnam, Daily Mathematics) stays live at its URL but is **unlisted**:
`tools/unlisted.json` holds those route prefixes (English form; /ja/ matches
too). `update-library.py` leaves them out of the library and therefore out of
search, `site-shell.py` points their breadcrumbs at home, and `audit-site.py`
walks from them so their links are still checked without calling them orphans.

A new non-encyclopedia piece is unlisted by default: `tools/latest.py` no
longer finds a Latest block, so it records the URL in `tools/unlisted.json`
and exits. To bring a piece back, remove it from that file and link it from
somewhere listed. The sections above about Latest, Interactive explainers and
Preoccupations describe the earlier layout.

## Layout

```
index.html            English index
ja/index.html         Japanese index
assets/isegoria.css   The whole site's stylesheet
sitemap.xml           Flat list of every public URL
tools/                Maintenance scripts (see below)
<piece>/index.html    One directory per piece, English
ja/<piece>/index.html Its Japanese edition, where one exists
```

The English index has six sections: **Latest**, Guides for students,
Interactive explainers, Preoccupations, Books, Selected software. Each of the
last five is a subject-ordered catalogue with a count in its label. Latest is
the only one ordered by time.

**Interactive explainers** (`id="interactive"`) holds the labs: a mechanism or
device taken apart and made operable in the browser. **Preoccupations** holds
written research, which may carry figures but is read rather than driven. The
split exists because Preoccupations had grown past twenty entries and the two
kinds of page are read for different reasons. A piece that is mostly prose with
one diagram is a Preoccupation; a piece whose point is the thing you can turn
is Interactive.

## The Latest section

It lives between `<!-- LATEST:START -->` and `<!-- LATEST:END -->` on both
index pages, and holds one featured lead plus four dated rows. It is
hand-maintained, so **anything published to the site has to be promoted into
it**, or the site goes on claiming something older is the newest work.

On both index pages the block sits inside `<div class="latest-row">`, the
left of two columns. The right column is `<aside class="gh-activity">`, which
lives outside the markers so `tools/latest.py` never touches it; it is filled
in the browser by `assets/github-activity.js` from the public GitHub API, with
a static link to github.com/theisegoria as the no-JavaScript fallback.

Do not hand-edit the block. Run:

```
python3 tools/latest.py --lang en \
    --url /some-piece/ \
    --title "Some Piece" \
    --desc "One or two sentences on what it is and why it matters." \
    --tail "English / 日本語" --tail PDF
```

**Latest and its actual section, in one command.** The script does both,
because Latest holds only five things and a piece with no permanent home
vanishes from the site once four newer ones push it off. It:

- puts the new entry at the front as the featured lead
- demotes the old lead into the first row, trimming its description to one
  sentence, since rows read better short
- drops whatever falls past the fourth row
- restamps the section date
- files the piece at the top of a catalogue section and bumps that section's
  count label

`--section` chooses the catalogue section, default `preoccupations`, also
`guides`, `books` or `interactive`. `--section-desc` overrides the card's description if the
trimmed sentence does not read well. `--no-section` skips filing, and is only
right for a sub-page whose parent is already filed. `--dry-run` prints the
Latest block without writing. `--date YYYY-MM-DD` overrides today.

Run it once per language. The two indexes are maintained independently
because not every piece has a Japanese edition, and a Japanese reader should
never be dropped into an English page from the Japanese index.

## Check before pushing

```
python3 tools/check-index.py
```

Verifies that every Latest entry is also filed in a catalogue section, that
every count label matches the number of entries beneath it, and that no
internal link is dead. It exits non-zero on failure. Run it after merging
another session's push, which is when count labels drift.

## The stylesheet is cache-busted

Every page links the stylesheet as `assets/isegoria.css?v=YYYYMMDD`.
Browsers hold the old file otherwise, and a style change then lands on the
server while returning readers see the page rendered against a stylesheet
that has no rules for it. After **any** edit to `assets/isegoria.css`:

```
python3 tools/bump-css.py
```

and commit the stamped pages alongside the stylesheet.

## Bilingual convention

A piece published in both languages needs, on both editions:

- `<link rel="alternate" hreflang="en|ja|x-default">` pointing at each other
- a language switch in the page nav
- an entry in `sitemap.xml` for each URL
- the Japanese edition written in である調 for new pieces; when editing an
  existing Japanese page, match the register it already uses (the math
  encyclopedia topics and several labs are in です・ます調)

Japanese pages use `--f-display: "Hiragino Mincho ProN"` and set
`line-height` around 1.85. Long-form Japanese in LaTeX needs
`\XeTeXlinebreaklocale "ja"`, otherwise nothing wraps.

## Automatic language routing

`assets/lang.js` sends readers to the Japanese edition when the device time
zone is Asia/Tokyo or the browser lists Japanese ahead of English, and to
English otherwise. It only moves pages that declare a counterpart with
`<link rel="alternate" hreflang>`, never redirects crawlers, and any click on
a language link (`a[hreflang]` or `a[data-language-select]`) is remembered in localStorage and overrides
detection. It must be loaded in `<head>` **without** `defer`, after the
alternate links, so the redirect happens before first paint:

```
<script src="/assets/lang.js"></script>
</head>
```

Every new page with an alternate-language edition needs that tag, and its
language switch link needs a `hreflang` (or `data-language-select`) attribute, otherwise a reader's
choice is not remembered and detection bounces them back.

## Other sessions push here

Several Claude sessions work on this repo concurrently. Always
`git fetch origin && git merge origin/main` before touching `index.html`,
`ja/index.html` or `sitemap.xml`; those are the three files that collide.
Merge, never force-push. After a merge, recheck the section count labels,
which are the thing that silently goes wrong.

From a Cowork session the device shell cannot reach GitHub (the proxy
returns 403). Desktop Commander runs natively on macOS and can push.

## House style

No em-dashes in prose. Use a comma, a colon, or a full stop.
Figures are hand-authored SVG using the stylesheet's theme tokens, so they
work in both light and dark. Every long-form piece carries a Sources block
that cites its sources and states what was and was not independently
verified. Do **not** add AI-assistance or AI-translation disclosures, "how this was made"
sections, pipeline write-ups or project plans to any page: Ben answers
provenance questions himself, and the site should read as a person's work,
not as process narration. Removed site-wide on 2026-09-15.

## Visualizations: realism and mathematics

Standing rules for every page: all mathematics is typeset as LaTeX (KaTeX),
never imitated with Unicode; and every visualization, above all every 3D scene,
is as realistic and physically accurate as possible, built as the real object
with real geometry and materials, at an exceptionally high quality bar.
`math-labs/KIT.md` has the details for the encyclopedia kit.

## Shared site navigation

Every HTML entry point uses the generated Isegoria header, breadcrumbs and footer.
The common visual tokens and mobile/theme/language controls live in
`assets/site-shell.css` and `assets/site-shell.js`. Preserve application chart
colours and controls when changing the surrounding site theme.

After adding a page or editing the shell, run:

```
python3 tools/update-library.py
python3 tools/site-shell.py
python3 tools/check-index.py
python3 tools/audit-site.py
```

The generator writes static links, requires no runtime framework, and versions
its CSS/JS by content hash. Do not hand-edit the `ISEGORIA` marker blocks.
The library generator keeps every article and companion page discoverable.

## The library is filtered, and the filter is optional

`library.html` and `ja/library.html` carry a search box and a row of filter
chips above the catalogue. Both are progressive enhancement: the full list is
in the HTML, and `assets/site.js` hides rows only once it loads, so a reader
without JavaScript still gets everything. `tools/update-library.py` writes the
controls, and tags every row with `data-tags` and `data-search`.

Three tags are derived from the page itself rather than declared by hand:
`interactive` when the page ships something the reader can operate (a canvas,
a range input, an app.js, a model-viewer), `pdf` when it links one, and
`bilingual` when it declares an alternate-language edition. If a lab is not
showing up under Interactive, widen the `INTERACTIVE` pattern in that script
rather than tagging the page by hand.

Book chapter pages are deliberately left out of the catalogue: the book's own
contents page lists them, and seven part pages beside it read as clutter.
That exclusion lives in `SUBPAGE` in the same script.

Every catalogue row needs a real `<meta name="description">`, because the card
falls back to "Explore this page" without one. `tools/update-library.py` prints
nothing about this, so check for the placeholder after adding a page.

Separate Pages repositories share the same root assets. Their routes and
metadata live in `tools/project-pages.json`; refresh those entries when adding
a project. Apply `site-shell.py --project PATH --prefix /repository-name/` to
static projects. For Monster's React layout, regenerate `app/site-navigation.tsx`
from `shell()` and update the two shell version URLs before `npm run build:pages`.
Run `audit-site.py --projects PATH` against sibling project checkouts to also
check their HTML and Monster's `dist/client` build. Publish the main site's
shared assets first, then the project pages. Verify the live pages after each
Pages deployment completes.

## Interactive explainers: the lab kit

A 3D or simulation piece ("lab") is scaffolded, never hand-assembled:

```
python3 tools/new-lab.py --slug <slug> --title "..." --desc "..." --title-ja "..." --desc-ja "..."
```

It creates `<slug>/{index.html,lab.js,style.css}` and `ja/<slug>/index.html`
wired to the vendored three.js at `vendor/three/rNNN/` (currently r186; a
new release goes in a sibling directory, the old one stays for pages that
use it) and to `assets/lab-kit/`. `lab-kit.js` owns the renderer
(WebGPURenderer with automatic WebGL 2 fallback, and a static SVG fallback
when there is neither), resize at a capped pixel ratio, pausing when
off-screen or hidden, reduced-motion, theme tokens, context loss and
disposal. A lab's own `lab.js` holds only the scene and the model. Do not
copy a fresh three.js into a piece directory; older pieces that did so are
the reason `vendor/` exists. The `lab-kit` skill has the full workflow.

## Analytics on every page

After adding any HTML entry point or changing `assets/analytics.js`, run:

```
python3 tools/track-pages.py
python3 tools/track-pages.py --check
node --test tests/analytics.test.mjs
```

This adds a deferred, versioned collector without changing custom layouts.
The collector handles PDF links and actual document-language changes, so
custom language controls must set `document.documentElement.lang` when the
language changes. It waits for application initialization before recording
the initial language. Shared-shell loading is a compatibility fallback for
separate project repositories; repeated script execution is guarded.
Tests intercept collection locally. Never send synthetic events to production.

## Vite-built labs (dualsense-lab, uni-writing-lab)

These are React apps whose sources live outside this repo, at
`~/DailyWork/Research/<slug>/`. Their published `index.html` is an empty
`#root`, so the shared header has to be in the **source** `index.html`
(the ISEGORIA marker blocks plus the hreflang alternates), or a rebuild
drops it. Deploy with `rsync -a --delete dist/ <slug>/`, then run the
usual tool chain.

Both carry their two languages in one bundle and pick one from
`<html lang>`, so the Japanese page is the same build with `lang="ja"`
and localised metadata. dualsense-lab's Japanese `index.html` points its
script and stylesheet at `/dualsense-lab/assets/`, and the app resolves
its 6.8 MB model against the bundle URL, so the model is stored once.
Rebuild the Japanese page from `dist/index.html` after every build: its
asset hashes change.

## Library categories must match site-shell categories

`tools/update-library.py` groups pages by `shell.category()`. A category
that `site-shell.py` returns but the library does not list used to drop
every page in it from the library without a word; it now exits with an
error instead. Add a new category to both files together.

`update-library.py`, `site-shell.py` and `track-pages.py` must be run
together and in that order: the last two reorder the same pair of
`<script>` tags, so running one alone rewrites every page.

A generator that rewrites a single page should not run either tool across
the whole site. Both take `--only PATH...` and touch just those pages:
`medical-textbook/mindmaps/build_mindmaps.py` calls them on its own
`index.html` after rebuilding it, because its template carries neither the
shared header nor the analytics tag and CI fails without them.

`audit-site.py` treats an `<iframe src>` as making the embedded page
reachable, and skips `tools/`, whose lab templates are not served pages.
English section count labels are spelled out (`Nineteen · ...`);
`check-index.py` and `latest.py` also read a numeric label, so a digit that
slips in is still checked and gets rewritten to a word on the next run.

## Math encyclopedia

`tools/math-encyclopedia.json` is the one list of encyclopedia entries, in
reading order, each with a group (foundations, analysis, geometry,
applications, physics). `python3 tools/build-math-hub.py` writes the `<main>`
of both hubs from it, so an entry appears once and every group has a jump
link; `--check` reports a stale hub. The kit-built topic pages come from
`math-labs/` (see its README and KIT.md); `math-labs/integrate.py` runs the
hub builder for you. The same JSON drives the Math encyclopedia breadcrumb
and library category.

The home pages also carry a **Latest encyclopedia entries** section, written by
`build-math-hub.py` between `<!-- ENC-LATEST:START -->` and `<!-- ENC-LATEST:END -->`:
the six newest entries by their `added` timestamp in the JSON. `integrate.py`
stamps new kit topics; give a hand-added standalone entry an `added` value too,
or it will never appear there. Do not hand-edit the block.

## Catalogue cards and their thumbnails

An `.index` list turns into a grid of cards wherever its entries carry a
figure (`<span class="th">` as the first child of the link); the rule is
`.index:has(> a > .th)` in `assets/isegoria.css`, so there is no class to add
and `check-index.py` still sees an ordinary `<div class="index">`.

`tools/build-math-hub.py` puts a tile on every encyclopedia card (both hubs,
the home page's subject cards and its Latest encyclopedia entries). The tile is
`assets/thumbs/<slug>.webp` when that file exists, else a plain tile with the
title's first letter. To make or refresh tiles, serve the site on port 8770
and run:

```
node tools/shoot-thumbs.cjs /tmp/thumbs <slug> [<slug> ...]
python3 tools/thumbs.py /tmp/thumbs
python3 tools/build-math-hub.py
```

`shoot-thumbs.cjs` takes the first 3D scene of a kit topic, or its largest 2D
figure. A new topic has no tile until this is run, so do it as part of adding
one. `FACE` in `build-math-hub.py` names the entry whose tile stands for each
subject on the home page.

## Search, jump links and page transitions

All three live in `assets/site-shell.js` and `assets/site-shell.css`, and all
are optional layers over ordinary links.

- **Search** (the header button, `/` or Ctrl/Cmd+K) reads the catalogue from
  `library.html` (or `ja/library.html`) on first use, so anything
  `tools/update-library.py` lists is searchable and there is no second index.
- **Jump links** (`nav.ig-page-nav` with three or more in-page links) stick
  under the header and mark the section in view.
- **Transitions and prefetch**: `@view-transition` gives a short cross-fade
  between pages where the browser supports it, and a speculation-rules block
  prefetches same-site pages on hover. Neither runs inside an iframe, and
  prefetch is skipped when the reader has asked to save data.
