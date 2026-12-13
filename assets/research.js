/* Research hub: filter by subject and text, and read PDFs in a dialog. */
(()=>{
  'use strict';
  const q=document.getElementById('rs-search'),chips=[...document.querySelectorAll('[data-group-filter]')],groups=[...document.querySelectorAll('.rs-group')],none=document.querySelector('.rs-none');
  let group='all';
  const norm=s=>s.normalize('NFKC').toLowerCase();
  function apply(){
    const terms=norm(q?q.value:'').split(/\s+/).filter(Boolean);let shown=0;
    for(const g of groups){
      let n=0;
      for(const c of g.querySelectorAll('.rs-card')){const hit=terms.every(t=>norm(c.dataset.search).includes(t));c.hidden=!hit;if(hit)n++}
      g.hidden=(group!=='all'&&g.dataset.group!==group)||n===0;if(!g.hidden)shown+=n;
    }
    if(none)none.hidden=shown>0;
  }
  for(const c of chips)c.addEventListener('click',()=>{group=c.dataset.groupFilter;chips.forEach(x=>x.setAttribute('aria-pressed',String(x===c)));apply();
    if(group!=='all')history.replaceState(null,'','#'+group);else history.replaceState(null,'',location.pathname)});
  if(q)q.addEventListener('input',apply);
  const h=location.hash.slice(1);const chip=chips.find(c=>c.dataset.groupFilter===h);if(chip){chip.click();requestAnimationFrame(()=>document.getElementById(h)?.scrollIntoView())}
  // Reader dialog. Without JavaScript the Read link opens the full-page reader.
  const dlg=document.querySelector('.rs-reader');if(!dlg||typeof dlg.showModal!=='function')return;
  const frame=dlg.querySelector('[data-reader-frame]'),title=dlg.querySelector('[data-reader-title]'),full=dlg.querySelector('[data-reader-full]');
  document.addEventListener('click',e=>{
    const a=e.target.closest('a[data-read]');if(!a||e.metaKey||e.ctrlKey||e.shiftKey||e.button)return;
    if(innerWidth<640)return; // phones: the full-page reader is the better experience
    e.preventDefault();const file=a.dataset.read,card=a.closest('.rs-card');
    title.textContent=(card?card.querySelector('.t').textContent+' · ':'')+a.dataset.title;
    full.href=a.getAttribute('href');
    frame.src=a.getAttribute('href');dlg.showModal();
  });
  dlg.querySelector('[data-reader-close]').addEventListener('click',()=>dlg.close());
  dlg.addEventListener('click',e=>{if(e.target===dlg)dlg.close()});
  dlg.addEventListener('close',()=>{frame.src='about:blank'});
})();
