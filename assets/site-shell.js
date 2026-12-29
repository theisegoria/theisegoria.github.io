/* Navigation enhancement is optional: all routes remain ordinary HTML links. */
(()=>{
  'use strict';
  if(document.documentElement.dataset.igShellLoaded)return;
  document.documentElement.dataset.igShellLoaded='true';
  const themeable=document.documentElement.classList.contains('ig-editorial');
  let theme;try{theme=localStorage.getItem('isegoria-theme')}catch{}
  theme=theme==='light'||theme==='dark'?theme:(matchMedia('(prefers-color-scheme:dark)').matches?'dark':'light');
  if(themeable){document.documentElement.dataset.theme=theme;document.documentElement.style.colorScheme=theme}
  if(window.self!==window.top)document.documentElement.classList.add('ig-embedded');
  function ready(){
    if(!document.querySelector('script[data-isegoria-analytics]')&&location.hostname==='theisegoria.github.io'&&window.self===window.top&&!navigator.globalPrivacyControl&&navigator.doNotTrack!=='1'&&window.doNotTrack!=='1'){
      const analytics=document.createElement('script');analytics.src='/assets/analytics.js?v=20260913';analytics.async=true;document.head.append(analytics);
    }
    const header=document.getElementById('ig-header');if(!header)return;
    const menu=header.querySelector('.ig-menu'),nav=header.querySelector('nav');
    if(!menu||!nav)return;
    // Older project releases share these assets but may still have the old header.
    if(!header.querySelector('.ig-header-actions')){
      const actions=document.createElement('div');actions.className='ig-header-actions';
      const language=nav.querySelector('.ig-language');
      if(language)actions.append(language.cloneNode(true));
      actions.append(menu);nav.before(actions);
    }
    const mathJa=document.documentElement.lang.startsWith('ja');
    header.querySelectorAll('a[href="/#guides"],a[href="/ja/#guides"]').forEach(a=>{
      a.href=mathJa?'/ja/math-encyclopedia/':'/math-encyclopedia/';
      a.textContent=mathJa?'数学百科事典':'Math encyclopedia';
    });
    header.dataset.enhanced='';
    const themeButton=header.querySelector('.ig-theme'),ja=document.documentElement.lang.startsWith('ja');
    if(themeable&&themeButton){
      const label=()=>{const dark=document.documentElement.dataset.theme==='dark';themeButton.classList.add('ig-theme-icon');themeButton.innerHTML=dark?'<svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M5.3 18.7l1.6-1.6M17.1 6.9l1.6-1.6"/></svg>':'<svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M20.2 14.6A8.3 8.3 0 0 1 9.4 3.8a8.3 8.3 0 1 0 10.8 10.8Z"/></svg>';themeButton.title=ja?(dark?'ライト表示':'ダーク表示'):(dark?'Light theme':'Dark theme');themeButton.setAttribute('aria-label',ja?(dark?'ライトテーマに切り替える':'ダークテーマに切り替える'):(dark?'Switch to light theme':'Switch to dark theme'))};
      themeButton.hidden=false;label();themeButton.addEventListener('click',()=>{const next=document.documentElement.dataset.theme==='dark'?'light':'dark';document.documentElement.dataset.theme=next;document.documentElement.style.colorScheme=next;try{localStorage.setItem('isegoria-theme',next)}catch{}label()});
    }
    const close=()=>{header.removeAttribute('data-open');menu.setAttribute('aria-expanded','false')};
    menu.addEventListener('click',()=>{const open=!header.hasAttribute('data-open');header.toggleAttribute('data-open',open);menu.setAttribute('aria-expanded',String(open))});
    header.addEventListener('keydown',e=>{if(e.key==='Escape'&&header.hasAttribute('data-open')){close();menu.focus()}});
    nav.addEventListener('click',e=>{if(e.target.closest('a'))close()});
    document.addEventListener('click',e=>{if(!header.contains(e.target))close()});
    matchMedia('(min-width:1261px)').addEventListener('change',close);
    // One language preference shared with lang.js and older guide controls.
    document.addEventListener('click',e=>{const a=e.target.closest?.('a[hreflang]');if(!a)return;const lang=a.hreflang.slice(0,2);if(!['en','ja'].includes(lang))return;try{localStorage.setItem('isegoria:lang',lang);localStorage.setItem('isegoria-language',lang)}catch{}});
    // Matching editions keep the selected chapter or experiment.
    const counterpart=document.querySelector(`link[rel="alternate"][hreflang="${ja?'en':'ja'}"]`);
    if(counterpart){
      const syncLanguageLinks=()=>{const target=new URL(counterpart.href,location.href);target.hash=location.hash;if(location.search)target.search=location.search;header.querySelectorAll('.ig-language').forEach(a=>{a.href=target.pathname+target.search+target.hash})};
      syncLanguageLinks();window.addEventListener('hashchange',syncLanguageLinks);
      header.addEventListener('click',e=>{if(e.target.closest?.('.ig-language'))syncLanguageLinks()},true);
    }
  }
  /* Site-wide search. The catalogue is the library page itself, fetched once on first use, so there is no separate index
     to keep in step. Without JavaScript the Library link in the header does the same job. */
  function search(){
    const header=document.getElementById('ig-header');if(!header||header.querySelector('.ig-search')||window.self!==window.top)return;
    const ja=document.documentElement.lang.startsWith('ja'),t=(en,j)=>ja?j:en,home=ja?'/ja/':'/';
    const button=document.createElement('button');button.className='ig-search';button.type='button';button.setAttribute('aria-haspopup','dialog');
    button.innerHTML='<svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><circle cx="7" cy="7" r="4.6" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M10.5 10.5 14 14" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg><span>'+t('Search','検索')+'</span><kbd>/</kbd>';
    const theme=header.querySelector('nav .ig-theme');if(theme)theme.before(button);else header.querySelector('nav')?.append(button);
    const actions=header.querySelector('.ig-header-actions');let mobile=null;
    if(actions){mobile=button.cloneNode(true);mobile.classList.add('ig-search-compact');mobile.setAttribute('aria-label',t('Search','検索'));actions.prepend(mobile)}
    const dialog=document.createElement('dialog');dialog.className='ig-search-dialog';dialog.setAttribute('aria-label',t('Search this site','サイト内検索'));
    dialog.innerHTML='<form method="dialog" class="ig-search-form"><input type="search" autocomplete="off" spellcheck="false" enterkeyhint="go" placeholder="'+(matchMedia('(max-width:760px)').matches?t('Search every page','すべてのページから探す'):t('Search every page: a topic, a device, a word','すべてのページから探す：分野、機器、ことば'))+'" aria-label="'+t('Search','検索')+'" aria-controls="ig-search-results"><button class="ig-search-close" value="close" aria-label="'+t('Close','閉じる')+'">Esc<svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><path d="m5 5 10 10M15 5 5 15"/></svg></button></form><div class="ig-search-status" role="status"></div><ul id="ig-search-results" role="listbox"></ul><p class="ig-search-foot">'+t('↑ ↓ to move · Enter to open · <a href="'+home+'library.html">Browse the whole library</a>','↑ ↓ で移動 · Enter で開く · <a href="'+home+'library.html">全コンテンツの一覧</a>')+'</p>';
    document.body.append(dialog);
    const input=dialog.querySelector('input'),list=dialog.querySelector('ul'),status=dialog.querySelector('.ig-search-status');
    const quick=[[t('Math encyclopedia','数学百科事典'),t('Every subject, with experiments','すべての分野と実験'),home+'math-encyclopedia/'],[t('Knowledge graph','知識グラフ'),t('How the topics connect','項目どうしのつながり'),home+'math-encyclopedia/graph.html'],[t('Reference sheets','参考シート'),t('Print-and-keep summaries','印刷して手元に置く要約'),home+'sheets/'],[t('Software','ソフトウェア'),t('My open-source projects','オープンソースのプロジェクト'),home+'projects.html'],[t('Library','全コンテンツ'),t('Everything, filterable','すべてを絞り込んで探す'),home+'library.html']];
    let items=null,loading=null,active=0,shown=[];
    const norm=(x)=>x.toLowerCase().normalize('NFKC');
    const load=()=>loading||(loading=fetch(home+'library.html').then((r)=>r.ok?r.text():Promise.reject()).then((html)=>{
      const doc=new DOMParser().parseFromString(html,'text/html');
      items=[...doc.querySelectorAll('a.publication-card[href]')].map((a)=>({href:a.getAttribute('href'),title:a.querySelector('.t')?.textContent||a.textContent,desc:a.querySelector('.d')?.textContent||'',tags:a.dataset.tags||'',hay:norm((a.dataset.search||a.textContent))}));
      items.forEach((it)=>{it.nt=norm(it.title)});
    }).catch(()=>{items=[];status.textContent=t('The catalogue could not be loaded. Use the Library link below.','一覧を読み込めませんでした。下の全コンテンツのリンクをお使いください。')}));
    const render=()=>{
      const q=norm(input.value.trim()),words=q.split(/\s+/).filter(Boolean);
      if(!words.length){shown=quick.map(([title,desc,href])=>({title,desc,href}));status.textContent=t('Places to start','ここから始める')}
      else if(!items){shown=[];status.textContent=t('Loading the catalogue…','一覧を読み込んでいます…')}
      else{
        const scored=[];for(const it of items){let score=0,ok=true;for(const w of words){const inTitle=it.nt.indexOf(w);if(inTitle>=0)score+=inTitle===0?12:it.nt[inTitle-1]===' '?8:5;else if(it.hay.includes(w))score+=1;else{ok=false;break}}if(ok)scored.push([score-it.title.length/400,it])}
        scored.sort((a,b)=>b[0]-a[0]);shown=scored.slice(0,12).map((x)=>x[1]);
        status.textContent=scored.length?t(scored.length+(scored.length===1?' page':' pages'),scored.length+' 件'):t('Nothing matches. Try a shorter word.','一致するページがありません。短いことばで試してください。');
      }
      active=Math.min(active,Math.max(0,shown.length-1));list.replaceChildren();
      shown.forEach((it,i)=>{const li=document.createElement('li');li.setAttribute('role','option');li.id='ig-search-opt-'+i;if(i===active)li.setAttribute('aria-selected','true');const a=document.createElement('a');a.href=it.href;const b=document.createElement('span');b.className='ig-search-title';b.textContent=it.title;a.append(b);if(it.desc){const d=document.createElement('span');d.className='ig-search-desc';d.textContent=it.desc;a.append(d)}if(it.tags&&/interactive/.test(it.tags)){const k=document.createElement('span');k.className='ig-search-tag';k.textContent=t('interactive','操作できる');a.append(k)}li.append(a);list.append(li)});
      input.setAttribute('aria-activedescendant',shown.length?'ig-search-opt-'+active:'');
    };
    const open=(q)=>{if(dialog.open)return;active=0;input.value=typeof q==='string'?q:'';dialog.showModal();render();load().then(render);input.focus()};
    button.addEventListener('click',open);mobile?.addEventListener('click',open);document.addEventListener('click',(e)=>{const t=e.target.closest&&e.target.closest('[data-open-search]');if(t&&t.tagName!=='INPUT'){e.preventDefault();open()}});
    // An inline search field on a page opens the same dialog, carrying over anything already typed.
    document.addEventListener('focusin',(e)=>{const f=e.target;if(f&&f.tagName==='INPUT'&&f.hasAttribute('data-open-search')){const q=f.value;f.value='';f.blur();open(q)}});
    document.addEventListener('input',(e)=>{const f=e.target;if(f&&f.tagName==='INPUT'&&f.hasAttribute('data-open-search')){const q=f.value;f.value='';open(q)}});
    input.addEventListener('input',()=>{active=0;render()});
    dialog.addEventListener('keydown',(e)=>{
      if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();if(!shown.length)return;active=(active+(e.key==='ArrowDown'?1:shown.length-1))%shown.length;render();list.children[active]?.scrollIntoView({block:'nearest'})}
      else if(e.key==='Enter'&&e.target===input){e.preventDefault();const it=shown[active];if(it)location.href=it.href}
    });
    dialog.addEventListener('click',(e)=>{if(e.target===dialog)dialog.close()});
    document.addEventListener('keydown',(e)=>{
      if(e.defaultPrevented||dialog.open)return;const el=e.target,typing=el&&(el.isContentEditable||/^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName));
      if((e.key==='/'&&!typing&&!e.ctrlKey&&!e.metaKey&&!e.altKey)||((e.key==='k'||e.key==='K')&&(e.metaKey||e.ctrlKey))){e.preventDefault();open()}
    });
  }
  /* Instant navigation: ask the browser to fetch a same-site page when a link is hovered or touched. Browsers without the
     Speculation Rules API ignore the block. PDFs, downloads and other origins are left alone. */
  function speculate(){
    if(!HTMLScriptElement.supports?.('speculationrules')||window.self!==window.top||navigator.connection?.saveData)return;
    const rules=document.createElement('script');rules.type='speculationrules';
    rules.textContent=JSON.stringify({prefetch:[{where:{and:[{href_matches:'/*'},{not:{href_matches:'/*.pdf'}},{not:{href_matches:'/*.zip'}},{not:{selector_matches:'[download],[target=_blank],[rel~=nofollow]'}}]},eagerness:'moderate'}]});
    document.head.append(rules);
  }
  /* Jump links on long pages stay in view under the header and mark the section being read. */
  function spy(){
    // The sticky jump menu, or a page's own contents rail (nav[data-spy]) on pages without one.
    const nav=document.querySelector('nav.ig-page-nav')||document.querySelector('nav[data-spy]');if(!nav||window.self!==window.top)return;
    const rail=!nav.classList.contains('ig-page-nav');
    const pairs=[...nav.querySelectorAll('a[href^="#"]')].map((a)=>[a,document.getElementById(decodeURIComponent(a.hash.slice(1)))]).filter((p)=>p[1]);
    if(pairs.length<3||!('IntersectionObserver' in window))return;
    const header=document.getElementById('ig-header'),root=document.documentElement;
    const size=()=>root.style.setProperty('--ig-header-h',(header?header.offsetHeight:0)+'px');size();addEventListener('resize',size);
    if(!rail)root.classList.add('ig-spy');
    const visible=new Set();let current=null;
    const mark=()=>{const first=pairs.find((p)=>visible.has(p[1]));const next=first?first[0]:current;if(next===current)return;current=next;pairs.forEach(([a])=>{if(a===current)a.setAttribute('aria-current','true');else a.removeAttribute('aria-current')});if(current&&nav.scrollWidth>nav.clientWidth)nav.scrollTo({left:current.offsetLeft-nav.clientWidth/2+current.offsetWidth/2,behavior:'smooth'})};
    const io=new IntersectionObserver((entries)=>{for(const e of entries){if(e.isIntersecting)visible.add(e.target);else visible.delete(e.target)}mark()},{rootMargin:'-22% 0px -55% 0px'});
    pairs.forEach((p)=>io.observe(p[1]));
  }
  // Same-site PDF links open in the site's reader, which also offers the download.
  // A link with a download attribute, or inside [data-pdf-raw], keeps the raw file.
  function pdfs(){
    const p=location.pathname;if(/^\/(?:ja\/)?pdf\//.test(p))return;
    const viewer=(document.documentElement.lang||'').startsWith('ja')?'/ja/pdf/':'/pdf/';
    for(const a of document.querySelectorAll('a[href]')){
      if(a.hasAttribute('download')||a.closest('[data-pdf-raw]')||a.dataset.pdfSrc)continue;
      let u;try{u=new URL(a.getAttribute('href'),location.href)}catch{continue}
      if(u.origin!==location.origin||!/\.pdf$/i.test(u.pathname))continue;
      a.dataset.pdfSrc=u.pathname;const h=document.querySelector('main h1,h1');const t=(h?h.textContent:document.title.split(' · ')[0]).replace(/\s+/g,' ').trim().slice(0,140);
      a.href=viewer+'?f='+encodeURIComponent(u.pathname)+(t?'&t='+encodeURIComponent(t):'')+(u.hash||'');
    }
  }
  // A hairline under the header once the page has scrolled; a fading edge on jump menus only when they overflow.
  function chrome(){
    const root=document.documentElement,mark=()=>root.classList.toggle('ig-scrolled',scrollY>4);
    mark();addEventListener('scroll',mark,{passive:true});
    const navs=[...document.querySelectorAll('nav.ig-page-nav')];if(!navs.length)return;
    const fit=()=>navs.forEach(n=>n.toggleAttribute('data-overflow',n.scrollWidth>n.clientWidth+1&&n.scrollLeft+n.clientWidth<n.scrollWidth-4));
    fit();addEventListener('resize',fit);navs.forEach(n=>n.addEventListener('scroll',fit,{passive:true}));
  }
  // Long display equations on pages with their own KaTeX: broken over several lines when one does not fit the screen.
  function mathFit(){
    let on=false;const look=()=>{if(on||!window.katex)return;const wide=[...document.querySelectorAll('.katex-display')].some((e)=>!e.closest('[data-tex]')&&(e.scrollWidth>e.clientWidth+1||e.querySelector('.katex-html')?.getBoundingClientRect().width>e.clientWidth+1));if(!wide)return;on=true;const x=document.createElement('script');x.src='/assets/math-fit.js?v=4';document.head.append(x)};
    addEventListener('load',()=>[0,600,2000].forEach((t)=>setTimeout(look,t)));addEventListener('resize',look);document.addEventListener('toggle',()=>setTimeout(look,60),true);
  }
  /* Phone: a table that would scroll sideways becomes stacked rows, each value beside its column heading. */
  function tables(){
    const m=matchMedia('(max-width:760px)');
    const heads=(t)=>{const r=t.tHead?t.tHead.rows[t.tHead.rows.length-1]:t.rows[0];return r&&r.cells.length>1?[...r.cells]:null};
    const fit=()=>{for(const t of document.querySelectorAll('main table')){
      if(!m.matches){t.classList.remove('ig-stack');continue}
      if(t.classList.contains('ig-stack')||!t.getClientRects().length||t.closest('.katex,[data-no-stack]')||t.querySelector('[rowspan]:not([rowspan="1"])'))continue;
      let e=t,wide=t.getBoundingClientRect().right>innerWidth+2;while(!wide&&e&&e!==document.body){wide=e.scrollWidth>e.clientWidth+2&&/auto|scroll|hidden|clip/.test(getComputedStyle(e).overflowX);e=e.parentElement}
      const h=wide&&heads(t);if(!h)continue;const row=h[0].parentElement;row.classList.add('ig-stack-head');
      for(const r of t.rows){if(r===row)continue;let i=0;for(const c of r.cells){const n=c.colSpan,k=i;i+=n;if(c.dataset.label!==undefined)continue;c.dataset.label=n>=h.length?'':h.slice(k,k+n).map((x)=>x.textContent.trim().replace(/\s+/g,' ')).join(', ');if(c.childNodes.length>1){const d=document.createElement('div');d.append(...c.childNodes);c.append(d)}c.setAttribute('role',c.tagName==='TH'?'rowheader':'cell')}r.setAttribute('role','row')}
      t.setAttribute('role','table');t.classList.add('ig-stack');
    }};
    fit();addEventListener('load',()=>setTimeout(fit,300));addEventListener('resize',fit);document.addEventListener('toggle',()=>setTimeout(fit,30),true);
  }
  // Phone: no running text under 13 px on the older pages. Labels placed over a drawing keep their size.
  function legible(){
    if(!matchMedia('(max-width:760px)').matches||document.querySelector('.math-wrap'))return;
    for(const e of document.querySelectorAll('main *')){
      if(e.style.fontSize||!e.firstChild||![...e.childNodes].some((n)=>n.nodeType===3&&n.data.trim())||e.closest('svg,canvas,.katex,.ig-canvas-math,script,style,sup,sub,[data-keep-size]'))continue;
      if(parseFloat(getComputedStyle(e).fontSize)>=13)continue;
      let a=e,over=false;while(a&&a.tagName!=='MAIN'){if(/absolute|fixed/.test(getComputedStyle(a).position)){over=true;break}a=a.parentElement}
      if(!over)e.style.fontSize='13px';
    }
  }
  /* A reader who is following a course (assets/courses.js) gets its bar on the course's entry pages. Nobody else loads it. */
  function course(){
    if(!localStorage.getItem('isegoria.course')||window.self!==window.top||document.querySelector('script[src^="/assets/courses.js"]'))return;
    const s=document.createElement('script');s.src='/assets/courses.js';document.head.append(s);
  }
  /* A formula is an inline box, and browsers allow a line break after a box even before a comma. So the last piece of an
     inline formula and the punctuation behind it share a no-wrap <ig-tie>. A long formula still breaks between its own
     pieces: <ig-run> holds its first pieces beside the tie. Runs on every formula, whichever script typeset it. */
  function tie(){
    const END=/^(?:[,.;:!?)\]}'’”"%…\/、。，．：；！？）］｝」』】〕〉》・ー％\u2010\u2011\u2013-]*['’\/\u2010\u2011-][A-Za-z](?![A-Za-z])|[,.;:!?)\]}'’”"%…\/、。，．：；！？）］｝」』】〕〉》・ー％\u2010\u2011\u2013-]+|(?:st|nd|rd|th|s)(?![A-Za-z]))/;
    const OFF='.katex-display,.ig-latex-display,.pr-mw,.ig-canvas-math,svg',WRAP=/^(SPAN|EM|STRONG|B|I|A|VAR|LABEL|SMALL|MARK)$/,made=new WeakMap();
    const after=(e)=>{let n=e.nextSibling;while(n&&((n.nodeType===3&&!n.data)||n.nodeType===8))n=n.nextSibling;while(n&&n.nodeType===1&&n.matches('.ig-math-copy'))n=n.firstChild;return n&&n.nodeType===3?n:null};
    const undo=(w)=>{const {unit,mark}=made.get(w);w.before(unit,mark);w.remove()};
    function one(k){
      for(let w;(w=k.closest('ig-run,ig-tie'));){if(w.parentElement?.matches('ig-run'))w=w.parentElement;const d=made.get(w);if(!d||d.k===k||d.last===k)return;undo(w)}
      if(k.closest(OFF))return;
      let u=k;while(u.parentElement&&WRAP.test(u.parentElement.tagName)&&u.parentElement.childNodes.length===1)u=u.parentElement;
      let n=after(u);if(!u.nextSibling&&/^(EM|STRONG|B|I)$/.test(u.parentElement?.tagName))n=after(u.parentElement);const m=n&&END.exec(n.data);if(!m||u.querySelectorAll('.katex').length>1)return;
      const mark=document.createTextNode(m[0]),t=document.createElement('ig-tie'),pieces=k.querySelectorAll('.katex-html>.base');t.setAttribute('data-ig-no-math','');n.data=n.data.slice(m[0].length);
      if(pieces.length<2||k.querySelector('.katex-html>:not(.base)')){u.before(t);t.append(u,mark);made.set(t,{unit:u,mark,k});return}
      const r=document.createElement('ig-run'),last=u.cloneNode(true);for(const e of [last,...last.querySelectorAll('[id]')])e.removeAttribute('id');
      last.querySelector('.katex-mathml')?.remove();last.querySelector('.katex-html').replaceChildren(pieces[pieces.length-1]);
      if(u.matches('.ig-latex'))r.className='ig-latex-run';u.before(r);t.append(last,mark);r.append(u,t);made.set(r,{unit:u,mark,k,last:last.matches('.katex')?last:last.querySelector('.katex')});
    }
    const o=new MutationObserver((list)=>{
      const seen=new Set();for(const c of list)for(const n of c.addedNodes)if(n.nodeType===1&&n.namespaceURI==='http://www.w3.org/1999/xhtml'){if(n.matches('.katex'))seen.add(n);else for(const k of n.getElementsByClassName('katex'))seen.add(k)}
      if(!seen.size)return;for(const k of seen)if(k.isConnected)try{one(k)}catch{}o.takeRecords();
    });
    o.observe(document.documentElement,{childList:true,subtree:true});
  }
  if(/[?&]tie=1\b/.test(location.search))try{tie()}catch{}
  function start(){ready();addEventListener('load',()=>{legible();setTimeout(legible,900)});try{mathFit()}catch{}try{tables()}catch{}try{chrome()}catch{}try{pdfs()}catch{}try{search()}catch{}try{speculate()}catch{}try{spy()}catch{}try{course()}catch{}}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
})();
