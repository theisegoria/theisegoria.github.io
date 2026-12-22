'use strict';
(()=>{
const TAU=2*Math.PI;
const seq=(n,f)=>Array.from({length:n},(_,i)=>f(i));
function rank2(matrix){if(!matrix.length)return 0;const a=matrix.map(r=>r.slice());let k=0;for(let j=0;j<a[0].length&&k<a.length;j++){let r=a.findIndex((row,i)=>i>=k&&row[j]);if(r<0)continue;[a[k],a[r]]=[a[r],a[k]];for(let i=0;i<a.length;i++)if(i!==k&&a[i][j])for(let q=j;q<a[i].length;q++)a[i][q]^=a[k][q];k++;}return k;}
function homology(v,edges,faces){const d1=seq(v,i=>edges.map(e=>Number(e.includes(i))));const d2=edges.map(e=>faces.map(f=>Number(e.every(i=>f.includes(i)))));const r1=rank2(d1),r2=rank2(d2);return [v-r1,edges.length-r1-r2,faces.length-r2];}
const gcd=(a,b)=>b?gcd(b,a%b):a;
function betaDensity(x,a,b){if((x===0&&a>1)||(x===1&&b>1))return 0;let log=0;for(let k=1;k<a+b;k++)log+=Math.log(k);for(let k=1;k<a;k++)log-=Math.log(k);for(let k=1;k<b;k++)log-=Math.log(k);return Math.exp(log+(a===1?0:(a-1)*Math.log(x))+(b===1?0:(b-1)*Math.log(1-x)));}
function logistic(r,x,n){const out=[x];for(let i=0;i<n;i++){x=r*x*(1-x);out.push(x);}return out;}
function ode(h){let t=0,a=1,b=1;const e=[[0,1]],r=[[0,1]];while(t<2-1e-12){const dt=Math.min(h,2-t),z=-5*dt;a*=1+z;b*=1+z+z*z/2+z**3/6+z**4/24;t+=dt;e.push([t,a]);r.push([t,b]);}return {e,r};}
function interpolation(n,cheb){const xs=seq(n+1,j=>cheb?Math.cos(j*Math.PI/n):-1+2*j/n),ys=xs.map(x=>1/(1+25*x*x)),w=xs.map((x,i)=>1/xs.reduce((a,y,j)=>i===j?a:a*(x-y),1));const f=x=>{let num=0,den=0;for(let i=0;i<=n;i++){if(Math.abs(x-xs[i])<1e-12)return ys[i];const q=w[i]/(x-xs[i]);num+=q*ys[i];den+=q;}return num/den;};return {xs,ys,f};}
window.MathLabs={rank2,homology,betaDensity,logistic,ode,interpolation,gcd};

/*HELPERS-END*/
const VERSION=document.body.dataset.v||'20261028';
const Lab=window.Lab;
const defs=window.LabDefs=window.LabDefs||{};
const sections=[...document.querySelectorAll('[data-lab]')];
const topic=document.body.dataset.topic;
const params=new URLSearchParams(location.search);

/* Controls: numeric sliders, and segmented choices when an input carries data-options. */
function enhance(section){
 for(const input of section.querySelectorAll('.controls input')){
  const label=input.closest('label');label.classList.add('lab-control');
  const out=label.querySelector('output');
  const key=section.id+'.'+input.dataset.key;
  if(params.has(key)){const x=Number(params.get(key));if(Number.isFinite(x))input.value=String(Math.min(Number(input.max),Math.max(Number(input.min),x)));}
  if(input.dataset.options){
   let opts=[];try{opts=JSON.parse(input.dataset.options);}catch(e){}
   label.classList.add('is-choice');input.hidden=true;if(out)out.hidden=true;
   const seg=document.createElement('span');seg.className='lab-seg';seg.setAttribute('role','radiogroup');
   opts.forEach((o,i)=>{const b=document.createElement('button');b.type='button';b.textContent=Array.isArray(o)?o[Lab.ja?1:0]:o;b.dataset.value=String(Number(input.min)+i*Number(input.step||1));b.setAttribute('role','radio');b.addEventListener('click',()=>{input.value=b.dataset.value;input.dispatchEvent(new Event('input',{bubbles:true}));});seg.appendChild(b);});
   label.appendChild(seg);
  }
  const paint=()=>{dockSync(input);const lo=Number(input.min),hi=Number(input.max),x=Number(input.value);label.style.setProperty('--fill',hi>lo?((x-lo)/(hi-lo)*100).toFixed(1)+'%':'0%');if(out)out.textContent=formatValue(input);label.querySelectorAll('.lab-seg button').forEach(b=>b.setAttribute('aria-checked',String(b.dataset.value===input.value)));};
  input.__paint=paint;paint();
  input.addEventListener('input',()=>{paint();const url=new URL(location.href);url.searchParams.set(key,input.value);history.replaceState(null,'',url);syncLanguages();run(section);});
 }
}
function formatValue(input){const x=Number(input.value),st=Number(input.step)||1;const d=st>=1?0:Math.min(4,Math.ceil(-Math.log10(st)-1e-9));return x.toFixed(d).replace('-','−');}
function values(section){const v={};section.querySelectorAll('.controls input').forEach(e=>{v[e.dataset.key]=Number(e.value);});return v;}
function ctxFor(section){
 if(section.__ctx)return section.__ctx;
 const host=section.querySelector('.plot'),out=section.querySelector('.readout');host.setAttribute('data-ig-no-math','');out.setAttribute('data-ig-no-math','');
 const ctx={section,host,out,id:section.dataset.lab,T:Lab.T,ja:Lab.ja,Lab,state:{},
  set(key,value,silent){const input=section.querySelector(`.controls input[data-key="${key}"]`);if(!input)return;const lo=Number(input.min),hi=Number(input.max),st=Number(input.step)||0;let x=Math.min(hi,Math.max(lo,value));if(st)x=lo+Math.round((x-lo)/st)*st;input.value=String(Number(x.toFixed(6)));input.__paint?.();const url=new URL(location.href);url.searchParams.set(section.id+'.'+key,input.value);history.replaceState(null,'',url);syncLanguages();if(!silent)run(section);},
  readout(items,note){Lab.readout(out,items,note);},
  redraw(){run(section);},
  width(){return host.clientWidth||section.clientWidth||640;}};
 section.__ctx=ctx;return ctx;
}
function wipe(s){const c=ctxFor(s);try{c.state.__v3?.dispose?.();}catch(e){}c.state.__v3=null;c.host.replaceChildren();}
function run(section){
 const def=defs[section.dataset.lab];if(!def)return;
 const ctx=ctxFor(section),v=values(section);
 if(!def.persist&&!def.three)ctx.host.replaceChildren();
 try{def.render(ctx,v);}catch(err){console.error(section.dataset.lab,err);ctx.host.replaceChildren();const p=document.createElement('p');p.className='lab-error';p.textContent=Lab.T('This experiment could not be drawn.','この実験を描画できませんでした。');ctx.host.append(p);}
 captionsBelow(ctx.host);
 ctx.host.setAttribute('aria-label',section.querySelector('h2').textContent+'. '+(ctx.out.textContent||''));
}
/* A caption goes under its figure, so the figure comes first. Labs may write it before the figure; it is moved once. */
function captionsBelow(host){
 host.querySelectorAll('.lab-cap:not([data-below])').forEach(c=>{c.dataset.below='';const f=c.nextElementSibling;if(f&&!f.matches('.lab-cap,.lab-anim,p'))f.after(c);});
}
function tools(section){
 const bar=document.createElement('div');bar.className='lab-tools';
 const reset=document.createElement('button');reset.type='button';reset.textContent=Lab.T('Reset','リセット');
 const copy=document.createElement('button');copy.type='button';copy.textContent=Lab.T('Copy link','リンクをコピー');
 const status=document.createElement('span');status.className='lab-status';status.setAttribute('role','status');
 reset.addEventListener('click',()=>{const url=new URL(location.href);section.querySelectorAll('.controls input').forEach(input=>{input.value=input.defaultValue;input.__paint?.();url.searchParams.delete(section.id+'.'+input.dataset.key);});history.replaceState(null,'',url);const ctx=ctxFor(section);if(defs[section.dataset.lab]?.persist||defs[section.dataset.lab]?.three)wipe(section);ctx.state.anim?.stop?.();ctx.state={};run(section);syncLanguages();});
 copy.addEventListener('click',async()=>{const url=new URL(location.href);url.hash=section.id;try{await navigator.clipboard.writeText(url.href);status.textContent=Lab.T('Copied','コピーしました');}catch(e){status.textContent=Lab.T('Copy the address bar instead','アドレスバーからコピーしてください');}setTimeout(()=>{status.textContent='';},2200);});
 bar.append(reset,copy,status);section.querySelector('.controls').after(bar);
}
function syncLanguages(){document.querySelectorAll('a[hreflang]').forEach(a=>{try{const u=new URL(a.href);u.search=location.search;u.hash=location.hash;a.href=u.href;}catch(e){}});}
function renderTex(){for(const node of document.querySelectorAll('[data-tex]')){if(window.katex&&!node.dataset.done){try{window.katex.render(node.dataset.tex,node,{displayMode:true,throwOnError:false});node.dataset.done='1';}catch(e){}}}}
function start(){
 sections.forEach(s=>{enhance(s);tools(s);s.__getCtx=()=>ctxFor(s);});
 loadPractice();
 const go=()=>{sections.forEach(run);};
 const io=new IntersectionObserver(es=>{es.forEach(e=>{if(e.isIntersecting&&!e.target.__drawn){e.target.__drawn=true;run(e.target);}});},{rootMargin:'400px'});
 sections.forEach(s=>io.observe(s));
 Lab.onTheme(()=>sections.forEach(s=>{if(s.__drawn){if(defs[s.dataset.lab]?.persist||defs[s.dataset.lab]?.three)wipe(s);run(s);}}));
 let lastW=document.querySelector('.math-wrap').clientWidth,timer;
 new ResizeObserver(es=>{const w=Math.round(es[0].contentRect.width);if(Math.abs(w-lastW)<2)return;lastW=w;clearTimeout(timer);timer=setTimeout(()=>sections.forEach(s=>{if(s.__drawn){const d=defs[s.dataset.lab];if(d?.three&&!ctxFor(s).state.__v3fallback&&!d.resize2d)return;if(d?.persist||d?.three)wipe(s);run(s);}}),120);}).observe(document.querySelector('.math-wrap'));
 syncLanguages();window.addEventListener('hashchange',syncLanguages);
 try{contentsBar();shortRelated();dock();}catch(e){console.error(e);}
 renderTex();window.addEventListener('load',renderTex);
 void go;
}
/* Phone: the contents list becomes a slim bar under the header that names the experiment in view. */
const phone=matchMedia('(max-width:760px)');
function contentsBar(){
 const nav=document.querySelector('.lesson-toc');if(!nav||!sections.length)return;
 const links=[...nav.querySelectorAll('ol a')],n=links.length;
 const b=document.createElement('button');b.type='button';b.className='toc-bar';b.setAttribute('aria-expanded','false');
 b.innerHTML='<span class="n"></span><span class="h"></span><svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M2.5 5 7 9.5 11.5 5"/></svg>';
 const num=b.querySelector('.n'),head=b.querySelector('.h');nav.prepend(b);nav.classList.add('is-bar');
 const ol=nav.querySelector('ol');ol.id=ol.id||'toc-list';b.setAttribute('aria-controls',ol.id);
 const open=on=>{nav.toggleAttribute('data-open',on);b.setAttribute('aria-expanded',String(on));};
 let at=-2;
 const paint=()=>{const line=innerHeight*.4;let i=-1;sections.forEach((s,k)=>{if(s.getBoundingClientRect().top<line)i=k;});if(i===at)return;at=i;
  num.textContent=i<0?Lab.T(`${n} experiments`,`実験 ${n} 件`):Lab.T(`${i+1} of ${n}`,`${i+1} / ${n}`);head.textContent=i<0?Lab.T('In this entry','この項目の内容'):links[i].textContent.replace(/\s+/g,' ');
  links.forEach((a,k)=>k===i?a.setAttribute('aria-current','true'):a.removeAttribute('aria-current'));};
 b.addEventListener('click',()=>open(!nav.hasAttribute('data-open')));
 nav.addEventListener('click',e=>{const a=e.target.closest('ol a');if(!a)return;open(false);settleAt(document.getElementById(a.hash.slice(1)));});
 if(location.hash)settleAt(document.getElementById(location.hash.slice(1)));
 document.addEventListener('click',e=>{if(!nav.contains(e.target))open(false);});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.hasAttribute('data-open')){open(false);b.focus();}});
 onScroll(()=>{if(phone.matches)paint();});
}
/* Figures are drawn as they come near, so the page above a jump target can grow after the jump. Draw what lies above
   first, then hold the target in place until the page is still or the reader takes over. */
function settleAt(sec){
 const k=sections.indexOf(sec);if(k<0)return;let live=true;const stop=()=>{live=false;};
 ['wheel','touchstart','keydown','pointerdown'].forEach(t=>addEventListener(t,stop,{once:true,passive:true}));
 sections.slice(0,k+1).forEach(s=>{if(!s.__drawn){s.__drawn=true;run(s);}});
 const hold=()=>{if(live)sec.scrollIntoView({behavior:'instant',block:'start'});};
 requestAnimationFrame(hold);[150,500,1200,2500].forEach(t=>setTimeout(hold,t));setTimeout(stop,2600);
}
const scrollers=[];let ticking=false;
function onScroll(fn){if(!scrollers.length){const go=()=>{if(ticking)return;ticking=true;requestAnimationFrame(()=>{ticking=false;scrollers.forEach(f=>f());});};addEventListener('scroll',go,{passive:true});addEventListener('resize',go);}scrollers.push(fn);fn();}
/* Phone: three related entries, the rest on request. */
function shortRelated(){
 const ul=document.querySelector('.related');if(!ul||ul.children.length<4)return;ul.classList.add('is-short');
 const b=document.createElement('button');b.type='button';b.className='related-more';b.setAttribute('data-ig-no-math','');b.textContent=Lab.T(`More (${ul.children.length-3})`,`もっと見る（${ul.children.length-3}）`);
 const show=()=>{b.hidden=!phone.matches||!ul.classList.contains('is-short');};b.addEventListener('click',()=>{ul.classList.remove('is-short');show();ul.children[3].querySelector('a')?.focus();});ul.after(b);phone.addEventListener('change',show);show();
}
/* Phone: while a figure is in view and its controls are still below the screen, one control at a time stays at the bottom of
   the screen. It drives the page's own inputs, so there is one state. */
let dockEl=null,docked=null;const dockAt=new Map();
function dockSync(input){if(docked&&docked.input===input)docked.paint();}
function dock(){
 dockEl=document.createElement('div');dockEl.className='lab-dock';dockEl.setAttribute('role','group');dockEl.setAttribute('aria-label',Lab.T('Controls for the figure in view','表示中の図の操作'));document.querySelector('.math-wrap').append(dockEl);
 const chevron=d=>`<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="${d}"/></svg>`;
 const mount=(sec,k)=>{
  const inputs=[...sec.querySelectorAll('.controls input')];k=(k+inputs.length)%inputs.length;dockAt.set(sec,k);const input=inputs[k],label=input.closest('label');
  const name=[...label.childNodes].filter(x=>!(x.matches&&x.matches('output,input,.lab-seg'))).map(x=>x.cloneNode(true));
  dockEl.replaceChildren();const row=document.createElement('div');row.className='row';const nm=document.createElement('span');nm.className='name';nm.append(...name);const out=document.createElement('output');out.setAttribute('data-ig-no-math','');
  row.append(nm,out);
  if(inputs.length>1)for(const [d,step,en,ja] of [['M10 3 5 8l5 5',-1,'Previous control','前の操作'],['M6 3l5 5-5 5',1,'Next control','次の操作']]){const b=document.createElement('button');b.type='button';b.className='step';b.innerHTML=chevron(d);b.setAttribute('aria-label',Lab.T(en,ja));b.addEventListener('click',()=>mount(sec,k+step));row.append(b);}
  dockEl.append(row);const box=document.createElement('div');box.className='lab-control';let paint;
  if(input.dataset.options){const seg=label.querySelector('.lab-seg').cloneNode(true);seg.querySelectorAll('button').forEach(b=>b.addEventListener('click',()=>{input.value=b.dataset.value;input.dispatchEvent(new Event('input',{bubbles:true}));}));box.append(seg);
   paint=()=>seg.querySelectorAll('button').forEach(b=>b.setAttribute('aria-checked',String(b.dataset.value===input.value)));}
  else{const r=document.createElement('input');r.type='range';r.min=input.min;r.max=input.max;r.step=input.step;r.setAttribute('aria-label',nm.textContent.trim());r.addEventListener('input',()=>{input.value=r.value;input.dispatchEvent(new Event('input',{bubbles:true}));});box.append(r);
   paint=()=>{r.value=input.value;const lo=Number(input.min),hi=Number(input.max);box.style.setProperty('--fill',((Number(input.value)-lo)/(hi-lo)*100).toFixed(1)+'%');out.textContent=formatValue(input);};}
  dockEl.append(box);docked={sec,input,paint};paint();
 };
 const update=()=>{
  if(!phone.matches){dockEl.removeAttribute('data-on');return;}
  // On from the moment one whole figure clears the bar until the first real control does, so the bar does not cover the
  // figure it drives. A lab may stack several figures; the bar stays while the reader moves down them.
  const floor=innerHeight-(dockEl.offsetHeight||112),was=dockEl.hasAttribute('data-on')&&docked&&docked.sec;let hit=null;
  for(const s of sections){const c=s.querySelector('.controls label'),q=s.querySelector('.plot');if(!c||!q)continue;const a=c.getBoundingClientRect(),b=q.getBoundingClientRect();if(b.top>floor||b.bottom<innerHeight*.3||a.top+48<=floor)continue;
   const clear=[...q.querySelectorAll('svg,canvas')].some(f=>{const r=f.getBoundingClientRect();return r.height>90&&r.bottom<=floor&&r.bottom>140;});if(clear||(was===s&&b.top<120)){hit=s;break;}}
  if(!hit){dockEl.removeAttribute('data-on');return;}
  if(!docked||docked.sec!==hit)mount(hit,dockAt.get(hit)||0);dockEl.setAttribute('data-on','');
 };
 onScroll(update);
}
function loadPractice(){if(!topic||!document.querySelector('[data-practice]'))return;const q=document.createElement('script');q.src=`/math-labs/questions/${topic}.js?v=${VERSION}`;q.onload=()=>{const go=()=>window.Practice?.mountAll();if(window.Practice)go();else window.addEventListener('load',go);};document.head.appendChild(q);}
if(topic){const sc=document.createElement('script');sc.src=`/math-labs/topics/${topic}.js?v=${VERSION}`;sc.onload=start;sc.onerror=start;document.head.appendChild(sc);}else start();
})();
