/* Language: the home page opens in the reader's language; every other page opens in the language that was shared.
 *
 * GitHub Pages serves static files, so the signals are read in the browser, with no network request:
 *   1. the device time zone: Asia/Tokyo means the device is set to Japan time
 *   2. the browser's language list: Japanese ahead of English means a Japanese reader, wherever they are
 *
 * Rules:
 *   - Only / and /ja/ move a reader. Anywhere else a link opens exactly as it was shared, and a reader whose
 *     language is the other one gets a one-line banner with a link to that edition.
 *   - A reader's own choice wins. Clicking any language link is remembered.
 *   - A page with no edition in the other language does nothing. Crawlers are never redirected.
 *
 * This file is loaded in <head> without defer, so a redirect happens before the first paint.
 */
(function () {
  'use strict';
  var KEY = 'isegoria:lang';

  function store(v) { try { localStorage.setItem(KEY, v); localStorage.setItem('isegoria-language', v); } catch (e) {} }
  function read() { try { return localStorage.getItem(KEY) || localStorage.getItem('isegoria-language'); } catch (e) { return null; } }

  // Remember explicit choices from any language link on any page.
  document.addEventListener('click', function (e) {
    var a = e.target && e.target.closest
      ? e.target.closest('a[hreflang], a[data-language-select]') : null;
    if (!a) return;
    var l = String(a.getAttribute('hreflang') || a.getAttribute('data-language-select'))
      .slice(0, 2).toLowerCase();
    if (l === 'ja' || l === 'en') store(l);
  }, true);

  var here = (document.documentElement.lang || 'en').slice(0, 2).toLowerCase();
  var other = here === 'ja' ? 'en' : 'ja';
  var alt = document.querySelector('link[rel="alternate"][hreflang="' + other + '"]');
  if (!alt || !alt.href) return;                       // no counterpart published

  var counterpart = new URL(alt.href, location.href);
  if (location.search) counterpart.search = location.search;
  if (!counterpart.hash && location.hash) counterpart.hash = location.hash;
  var counterpartHref = counterpart.hostname === 'theisegoria.github.io' ? counterpart.pathname + counterpart.search + counterpart.hash : counterpart.href;

  var ua = navigator.userAgent || '';
  if (navigator.webdriver ||
      /bot|crawl|spider|slurp|mediapartners|facebookexternalhit|embedly|preview|lighthouse|pagespeed/i.test(ua)) return;

  var home = /^\/(?:ja\/)?(?:index\.html)?$/.test(location.pathname);
  var saved = read();
  if (saved === here || saved === 'dismissed') return; // chose this language
  if (saved === other && home) { location.replace(counterpartHref); return; }

  // Signal 1: time zone.
  var tz = '';
  try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) {}
  var inJapan = tz === 'Asia/Tokyo' || tz === 'Japan';

  // Signal 2: whichever of Japanese or English comes first in the browser's list.
  var prefs = (navigator.languages && navigator.languages.length)
    ? navigator.languages : [navigator.language || 'en'];
  var reads = null;
  for (var i = 0; i < prefs.length; i++) {
    var p = String(prefs[i]).slice(0, 2).toLowerCase();
    if (p === 'ja' || p === 'en') { reads = p; break; }
  }

  var target = (inJapan || reads === 'ja') ? 'ja' : 'en';
  if (target !== here && home && !saved) { location.replace(counterpartHref); return; }

  // Staying put. Offer the other edition to a reader who chose it before, or whose browser prefers it.
  if (saved !== other && reads !== other) return;

  try { if (sessionStorage.getItem(KEY + ':quiet')) return; } catch (e) {}
  function banner() {
    var copy = other === 'ja'
      ? { msg: 'このページは日本語でも読めます。', go: '日本語で読む', off: '閉じる' }
      : { msg: 'This page is also available in English.', go: 'Read in English', off: 'Dismiss' };

    var css = document.createElement('style');
    css.textContent =
      '.lang-notice{border-bottom:1px solid var(--line-firm,#c9c1b4);background:var(--paper-sunk,#f3f0e9);' +
      'font-family:var(--sans,ui-sans-serif,system-ui,sans-serif);font-size:.8125rem;color:var(--ink-soft,#5d574f)}' +
      '.lang-notice>div{width:min(68rem,100% - clamp(2.5rem,10vw,8rem));margin-inline:auto;' +
      'display:flex;gap:1rem 1.5rem;align-items:center;flex-wrap:wrap;padding:.1rem 0}' +
      '.lang-notice p{margin:0;flex:1 1 auto}' +
      '.lang-notice a{color:var(--c-accent,#8a4b26);text-decoration:underline;text-underline-offset:.2em}' +
      '.lang-notice a:hover{color:var(--accent,#8a4b26)}' +
      '.lang-notice :is(a,button){min-height:44px;display:inline-flex;align-items:center}.lang-notice button{background:none;border:0;padding:0;cursor:pointer;color:var(--ink-faint,#736c62);' +
      'font:inherit;text-decoration:underline;text-underline-offset:.2em}' +
      '.lang-notice button:hover{color:var(--ink,#1b1917)}';
    document.head.appendChild(css);

    var bar = document.createElement('aside');
    bar.className = 'lang-notice';
    bar.setAttribute('aria-label', other === 'ja' ? '言語' : 'Language');
    bar.lang = other;

    var inner = document.createElement('div');
    var msg = document.createElement('p'); msg.textContent = copy.msg;
    var a = document.createElement('a'); a.href = counterpartHref; a.textContent = copy.go + ' →'; a.hreflang = other;
    var b = document.createElement('button'); b.type = 'button'; b.textContent = copy.off;
    b.addEventListener('click', function () { try { sessionStorage.setItem(KEY + ':quiet', '1'); } catch (e) {} bar.remove(); });

    inner.appendChild(msg); inner.appendChild(a); inner.appendChild(b);
    bar.appendChild(inner);
    document.body.insertBefore(bar, document.body.firstChild);
  }

  if (document.body) banner();
  else document.addEventListener('DOMContentLoaded', banner);
})();
