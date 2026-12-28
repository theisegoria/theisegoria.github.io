/* Courses: progress on the course pages, and a slim bar on entry pages while a reader follows a course.
   Everything is kept in localStorage: isegoria.course is the course being followed, isegoria.courses.done holds the
   entries ticked by hand ({route: true|false}), and practice results come from math-labs/practice.js
   (isegoria.practice.stats.<id>). An entry is done when it is ticked, or when every practice set on it has a correct
   answer; an explicit untick wins. Without storage or JavaScript the course pages are plain ordered lists. */
(() => {
  'use strict';
  const ja = document.documentElement.lang.startsWith('ja'), L = ja ? 1 : 0, T = (en, jp) => (ja ? jp : en);
  const BASE = '/math-encyclopedia/courses/', home = (ja ? '/ja' : '') + BASE;
  const read = (k) => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } };
  const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } };
  const DONE = 'isegoria.courses.done', NOW = 'isegoria.course';
  const right = (id) => ((read('isegoria.practice.stats.' + id) || {}).right || 0) > 0;
  const state = (route, sets) => {
    const mark = (read(DONE) || {})[route], got = sets.filter(right).length;
    return { got, done: typeof mark === 'boolean' ? mark : sets.length > 0 && got === sets.length };
  };
  const toggle = (route, sets) => { const all = read(DONE) || {}; all[route] = !state(route, sets).done; write(DONE, all); };
  const storage = write('isegoria.courses.test', 1); try { localStorage.removeItem('isegoria.courses.test'); } catch (e) { /* off */ }
  const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text) n.textContent = text; return n; };
  // the page is stale after Back, or when another tab has changed something
  const watch = (paint) => { addEventListener('pageshow', paint); addEventListener('storage', paint); document.addEventListener('visibilitychange', paint); paint(); };

  function coursePage(main) {
    const id = main.dataset.course, steps = [...main.querySelectorAll('.step')];
    const go = main.querySelector('.course-go'), bar = main.querySelector('.course-bar'), count = main.querySelector('.course-count');
    const name = (s) => s.querySelector('.t').textContent.split(/[:：]/)[0].trim();
    main.addEventListener('click', (e) => { if (e.target.closest('.step-link, .course-go')) write(NOW, id); });
    if (!storage) return;
    main.querySelector('.course-note').hidden = false; bar.hidden = false;
    steps.forEach((s) => {
      s.sets = s.dataset.sets.split(' ').filter(Boolean);
      const b = s.querySelector('.step-mark'); b.hidden = false;
      b.addEventListener('click', () => { toggle(s.dataset.entry, s.sets); paint(); });
    });
    function paint() {
      let done = 0, next = null, touched = false;
      for (const s of steps) {
        const x = state(s.dataset.entry, s.sets), p = s.querySelector('.step-practice');
        s.querySelector('.step-mark').setAttribute('aria-pressed', String(x.done));
        if (p) { p.dataset.all ||= p.textContent; p.textContent = x.got ? T(`${x.got} of ${s.sets.length} practice sets answered`, `練習問題${s.sets.length}組中${x.got}組に正解`) : p.dataset.all; p.classList.toggle('is-some', x.got > 0); }
        if (x.done) done++; else next ||= s;
        touched ||= x.done || x.got > 0;
        s.classList.remove('is-next');
      }
      bar.style.setProperty('--done', String(done / steps.length));
      count.dataset.all ||= count.textContent;
      count.textContent = !touched ? count.dataset.all : next ? T(`${done} of ${steps.length} entries done`, `${steps.length}項目中${done}項目が完了`) : T(`All ${steps.length} entries done`, `全${steps.length}項目が完了`);
      const to = next || steps[0]; if (next && touched) next.classList.add('is-next');
      go.href = to.querySelector('.step-link').getAttribute('href');
      go.textContent = (!next ? T('Go through it again: ', 'もう一度学ぶ：') : touched ? T('Continue: ', '続きから：') : T('Start: ', '最初の項目へ：')) + name(to);
    }
    watch(paint);
  }

  const load = () => fetch(BASE + 'courses.json').then((r) => (r.ok ? r.json() : Promise.reject(r.status)));

  function indexPage(main) {
    if (!storage) return;
    load().then((d) => watch(() => {
      for (const a of main.querySelectorAll('[data-course-row]')) {
        const es = d.courses[a.dataset.courseRow]?.e || [], xs = es.map((r) => state(r, d.entries[r].p)), n = xs.filter((x) => x.done).length, m = a.querySelector('.m');
        m.textContent = n || xs.some((x) => x.got) ? T(`${n} of ${es.length} done`, `${es.length}項目中${n}項目完了`) : T(`${es.length} entries`, `${es.length}項目`);
      }
      const id = read(NOW), c = d.courses[id], p = main.querySelector('.course-resume'); p.hidden = !c; if (!c) return;
      const r = c.e.find((x) => !state(x, d.entries[x].p).done), course = el('a', '', c.t[L]); course.href = home + id + '/';
      p.replaceChildren(T('You are following ', '受講中のコース：'), course);
      if (r) { const next = el('a', '', d.entries[r].t[L]); next.href = d.entries[r].h[L]; p.append(T('. Next: ', '。次の項目：'), next); }
    })).catch(() => {});
  }

  function entryPage(id) {
    const strip = (p) => p.replace(/index\.html$/, ''), here = strip(location.pathname);
    load().then((d) => {
      const c = d.courses[id]; if (!c) return;
      const at = c.e.findIndex((r) => d.entries[r].h.some((h) => strip(h.split('?')[0]) === here)); if (at < 0) return;
      const route = c.e[at], e = d.entries[route], nextRoute = c.e[at + 1], next = nextRoute && d.entries[nextRoute], paints = [];
      if (!document.querySelector('link[href^="/assets/courses.css"]')) { const l = el('link'); l.rel = 'stylesheet'; l.href = '/assets/courses.css'; document.head.append(l); }
      const build = (end) => {
        const nav = el('nav', 'cbar' + (end ? ' is-end' : '')); nav.setAttribute('aria-label', end ? T('Course, end of entry', 'コース（項目の終わり）') : T('Course', 'コース')); nav.setAttribute('data-ig-no-math', '');
        const name = el('a', 'cb-name', c.t[L]); name.href = home + id + '/';
        const done = el('button', 'cb-done'); done.type = 'button';
        done.innerHTML = '<svg viewBox="0 0 22 22" width="20" height="20" aria-hidden="true"><circle cx="11" cy="11" r="9.5"/><path d="m6.8 11.4 2.9 2.9 5.6-6"/></svg>'; done.append(T('Done', '完了'));
        done.addEventListener('click', () => { toggle(route, e.p); paints.forEach((f) => f()); });
        paints.push(() => done.setAttribute('aria-pressed', String(state(route, e.p).done)));
        const to = el('a', 'cb-next', next ? T('Next: ', '次：') + next.t[L] : T('End of the course', 'コースの終わり')); to.href = next ? next.h[L] : home + id + '/';
        nav.append(name, el('span', 'cb-at', T(`${at + 1} of ${c.e.length}`, `${at + 1} / ${c.e.length}`)), done, to);
        if (!end) {
          const x = el('button', 'cb-close'); x.type = 'button'; x.setAttribute('aria-label', T('Stop following this course', 'このコースの表示をやめる'));
          x.innerHTML = '<svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><path d="m3 3 10 10M13 3 3 13"/></svg>';
          x.addEventListener('click', () => { try { localStorage.removeItem(NOW); } catch (err) { /* off */ } document.querySelectorAll('.cbar').forEach((n) => n.remove()); });
          nav.append(x);
        }
        return nav;
      };
      const crumb = document.getElementById('ig-breadcrumb'); if (!crumb) return;
      crumb.after(build(false));
      const turn = document.querySelector('main .turn'); if (turn) turn.before(build(true)); else document.getElementById('ig-footer')?.before(build(true));
      document.addEventListener('submit', () => setTimeout(() => paints.forEach((f) => f())));
      watch(() => paints.forEach((f) => f()));
    }).catch(() => {});
  }

  function start() {
    const page = document.querySelector('[data-course]'), index = document.querySelector('[data-course-index]');
    if (page?.matches('main')) coursePage(page);
    else if (index) indexPage(index);
    else if (storage && read(NOW)) entryPage(read(NOW));
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
