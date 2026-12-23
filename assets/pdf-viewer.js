// The site's PDF reader. Usage: /pdf/?f=/some/file.pdf (or /ja/pdf/?f=...).
// Only PDFs served from this site are opened. Pages render lazily as they
// scroll into view, with a selectable text layer; the original file is always
// one click away for downloading.
import * as pdfjs from '/vendor/pdfjs/6.5.438/build/pdf.min.mjs';
const BASE='/vendor/pdfjs/6.5.438/';
pdfjs.GlobalWorkerOptions.workerSrc=BASE+'build/pdf.worker.min.mjs';

const ja=(document.documentElement.lang||'').startsWith('ja');
const T=ja?{loading:'PDFを読み込んでいます',bad:'このアドレスでは開けるPDFが指定されていません。',fail:'このPDFを表示できませんでした。ファイルをダウンロードして開いてください。',download:'ダウンロード',open:'元のファイル',back:'戻る',page:'ページ',of:'/',fit:'幅に合わせる',zin:'拡大',zout:'縮小',prev:'前のページ',next:'次のページ',pages:n=>n+'ページ'}
              :{loading:'Loading the PDF',bad:'This address does not name a PDF on this site.',fail:'This PDF could not be displayed here. Download it and open it instead.',download:'Download',open:'Original file',back:'Back',page:'Page',of:'of',fit:'Fit to width',zin:'Zoom in',zout:'Zoom out',prev:'Previous page',next:'Next page',pages:n=>n+(n===1?' page':' pages')};

const root=document.querySelector('[data-pdfv]');
const params=new URLSearchParams(location.search);
let file=params.get('f')||'';
try{file=new URL(file,location.origin).pathname}catch{file=''}
const embedded=window.self!==window.top;
// The friends area hands over a document it has just decrypted, as a blob on
// this origin, through its own window. Nothing about it goes in the address.
let handed=null;
if(embedded&&params.get('d')==='parent')try{const h=window.parent.isegoriaDocument;if(h&&h.url.startsWith('blob:'+location.origin+'/'))handed=h}catch{}
if(handed)file=handed.url;
const valid=!!handed||(/^\/[^?#]*\.pdf$/i.test(file)&&!file.includes('..')&&!file.startsWith('//'));

const icon=d=>`<svg viewBox="0 0 20 20" aria-hidden="true">${d}</svg>`;
const I={back:icon('<path d="M12 4 6 10l6 6"/>'),prev:icon('<path d="M5 12l5-5 5 5"/>'),next:icon('<path d="M5 8l5 5 5-5"/>'),minus:icon('<path d="M5 10h10"/>'),plus:icon('<path d="M5 10h10M10 5v10"/>'),fit:icon('<path d="M3 7V4h3M17 7V4h-3M3 13v3h3M17 13v3h-3"/>'),down:icon('<path d="M10 3v10M6 9l4 4 4-4M4 16h12"/>'),ext:icon('<path d="M11 4h5v5M16 4l-7 7M14 12v4H4V6h4"/>')};

function prettyName(p){return decodeURIComponent(p.split('/').pop()).replace(/\.pdf$/i,'').replace(/[-_](?:bilingual|en|ja|english|japanese)$/i,'').replace(/[-_]+/g,' ').replace(/\b\w/,c=>c.toUpperCase())}
const langTag=(()=>{const s=file.toLowerCase();if(/[-_]bilingual\.pdf$/.test(s))return ja?'日英対訳':'English and Japanese';if(/[-_](ja|japanese)\.pdf$/.test(s))return ja?'日本語':'Japanese';return ''})();
const given=(handed?handed.title:params.get('t')||'').slice(0,200);
const fileName=(handed?handed.name:decodeURIComponent(file.split('/').pop()||'document.pdf')).replace(/[&<>"]/g,c=>'&#'+c.charCodeAt(0)+';');

// Keep the language switch on the same document.
const lang=document.querySelector('#ig-header .ig-language');
if(lang&&valid&&!handed)lang.href=(ja?'/pdf/':'/ja/pdf/')+'?f='+encodeURIComponent(file);

let backHref=ja?'/ja/':'/';
try{const r=new URL(document.referrer);if(r.origin===location.origin&&!r.pathname.match(/^\/(ja\/)?pdf\//))backHref=r.pathname+r.search+r.hash}catch{}

root.innerHTML=`<div class="pdfv-bar" role="toolbar" aria-label="PDF">
 ${embedded?'':`<a class="pdfv-btn pdfv-hide-sm" href="${backHref}" title="${T.back}">${I.back}<span>${T.back}</span></a>`}
 <div class="pdfv-title"><strong data-title></strong><span data-sub>${fileName}</span></div>
 <div class="pdfv-group"><button type="button" data-prev title="${T.prev}" aria-label="${T.prev}">${I.prev}</button><label class="pdfv-hide-sm" style="display:flex;align-items:center;gap:5px;padding:0 4px"><span class="visually-hidden">${T.page}</span><input class="pdfv-page-input" data-page inputmode="numeric" value="1" aria-label="${T.page}"></label><span class="pdfv-count" data-count>${T.of} –</span><button type="button" data-next title="${T.next}" aria-label="${T.next}">${I.next}</button></div>
 <div class="pdfv-group"><button type="button" data-zout title="${T.zout}" aria-label="${T.zout}">${I.minus}</button><span class="pdfv-zoom" data-zoom>100%</span><button type="button" data-zin title="${T.zin}" aria-label="${T.zin}">${I.plus}</button><button type="button" data-fit title="${T.fit}" aria-label="${T.fit}" class="pdfv-hide-sm">${I.fit}</button></div>
 <a class="pdfv-btn pdfv-hide-sm" href="${valid?file:'#'}" target="_blank" rel="noopener" title="${T.open}">${I.ext}</a>
 <a class="pdfv-btn pdfv-primary" href="${valid?file:'#'}" download="${fileName}">${I.down}<span class="pdfv-dl-label">${T.download}</span></a>
</div><div class="pdfv-pages" data-pages><div class="pdfv-status" data-status><p>${T.loading}</p><div class="pdfv-progress"><i data-bar></i></div></div></div>`;

const $=s=>root.querySelector(s);
$('[data-title]').textContent=given||prettyName(file||'PDF');
const pagesEl=$('[data-pages]'),status=$('[data-status]');
function fail(msg){pagesEl.innerHTML=`<div class="pdfv-status"><p>${msg}</p>${valid?`<p><a class="pdfv-btn pdfv-primary" href="${file}" download="${fileName}">${I.down}<span>${T.download}</span></a></p>`:''}</div>`;root.querySelectorAll('.pdfv-group button').forEach(b=>b.disabled=true)}
if(!valid){fail(T.bad);throw new Error('no pdf')}

let doc,scale=1,fitMode=true,base={w:612,h:792},slots=[],current=1;
const dpr=()=>Math.min(window.devicePixelRatio||1,2.5);
const task=pdfjs.getDocument({url:file,cMapUrl:BASE+'cmaps/',cMapPacked:true,standardFontDataUrl:BASE+'standard_fonts/',wasmUrl:BASE+'wasm/',iccUrl:BASE+'iccs/',isEvalSupported:false,enableXfa:false});
task.onProgress=p=>{if(p.total){const b=$('[data-bar]');if(b)b.style.width=Math.min(100,100*p.loaded/p.total)+'%'}};
try{doc=await task.promise}catch(e){console.error(e);fail(T.fail);throw e}

const n=doc.numPages;
$('[data-count]').textContent=`${T.of} ${n}`;
try{const meta=await doc.getMetadata();const t=(meta.info&&meta.info.Title||'').trim();if(!given&&t&&!/^(untitled|microsoft word|document)/i.test(t)&&!/\.(tex|dvi|pdf)$/i.test(t))$('[data-title]').textContent=t}catch{}
if(!handed)document.title=$('[data-title]').textContent+' · '+(ja?'PDF':'PDF reader')+' · Isegoria';
$('[data-sub]').textContent=[langTag,T.pages(n),handed?handed.name:fileName].filter(Boolean).join(' · ');

const first=await doc.getPage(1);const v1=first.getViewport({scale:1});base={w:v1.width,h:v1.height};
status.remove();
for(let i=1;i<=n;i++){const d=document.createElement('div');d.className='pdfv-page';d.dataset.page=i;d.innerHTML=`<span class="pdfv-num">${i}</span>`;pagesEl.append(d);slots.push({el:d,size:null,state:0,task:null})}

function fitScale(){const w=Math.min(pagesEl.clientWidth-(innerWidth<640?12:40),Math.max(880,Math.min(1100,innerHeight*1.05)));return Math.max(.25,Math.min(4,w/base.w))}
function layout(){
  for(const s of slots){const sz=s.size||base;s.el.style.width=Math.floor(sz.w*scale)+'px';s.el.style.height=Math.floor(sz.h*scale)+'px'}
  $('[data-zoom]').textContent=Math.round(scale*100)+'%';
}
async function render(s){
  if(s.state)return;s.state=1;const i=+s.el.dataset.page;
  try{
    const page=await doc.getPage(i);const vp1=page.getViewport({scale:1});
    if(!s.size||s.size.w!==vp1.width||s.size.h!==vp1.height){s.size={w:vp1.width,h:vp1.height};s.el.style.width=Math.floor(vp1.width*scale)+'px';s.el.style.height=Math.floor(vp1.height*scale)+'px'}
    const at=scale,vp=page.getViewport({scale:at});
    let ratio=dpr();const maxPx=16e6;if(vp.width*vp.height*ratio*ratio>maxPx)ratio=Math.sqrt(maxPx/(vp.width*vp.height));
    const c=document.createElement('canvas');c.width=Math.floor(vp.width*ratio);c.height=Math.floor(vp.height*ratio);
    s.task=page.render({canvas:c,canvasContext:c.getContext('2d'),viewport:vp,transform:ratio!==1?[ratio,0,0,ratio,0,0]:null});
    await s.task.promise;
    if(at!==scale||s.state!==1){return}
    const tl=document.createElement('div');tl.className='textLayer';tl.style.setProperty('--total-scale-factor',at);tl.style.setProperty('--scale-factor',at);
    s.el.querySelectorAll('canvas,.textLayer').forEach(x=>x.remove());
    s.el.prepend(c);s.el.append(tl);s.el.classList.add('is-rendered');s.state=2;
    try{await new pdfjs.TextLayer({textContentSource:page.streamTextContent(),container:tl,viewport:vp}).render()}catch{}
  }catch(e){if(e&&e.name!=='RenderingCancelledException'){console.error(e)}s.state=0}
}
const io=new IntersectionObserver(es=>{for(const e of es)if(e.isIntersecting)render(slots[+e.target.dataset.page-1])},{root:null,rootMargin:'1200px 0px'});
slots.forEach(s=>io.observe(s.el));
// Current page: the one nearest the top of the viewport.
const spy=new IntersectionObserver(es=>{let best=null;for(const e of es)if(e.isIntersecting&&(!best||e.intersectionRatio>best.intersectionRatio))best=e;if(best){current=+best.target.dataset.page;const inp=$('[data-page]');if(document.activeElement!==inp)inp.value=current;$('[data-prev]').disabled=current<=1;$('[data-next]').disabled=current>=n}},{threshold:[.15,.5,.85]});
slots.forEach(s=>spy.observe(s.el));

function setScale(next,keep=true){
  next=Math.max(.25,Math.min(5,next));if(Math.abs(next-scale)<.001)return;
  const anchor=keep?slots[current-1].el:null,off=anchor?(scrollY-(anchor.getBoundingClientRect().top+scrollY))/scale:0;
  scale=next;for(const s of slots){if(s.task)try{s.task.cancel()}catch{}s.state=0;s.el.classList.remove('is-rendered')}
  layout();
  if(anchor)scrollTo({top:anchor.getBoundingClientRect().top+scrollY+off*scale});
  for(const s of slots){const r=s.el.getBoundingClientRect();if(r.bottom>-1200&&r.top<innerHeight+1200)render(s)}
}
function go(i){i=Math.max(1,Math.min(n,i));const bar=root.querySelector('.pdfv-bar').getBoundingClientRect().bottom;scrollTo({top:slots[i-1].el.getBoundingClientRect().top+scrollY-bar-12,behavior:'smooth'})}
scale=fitScale();layout();
$('[data-zin]').onclick=()=>{fitMode=false;setScale(scale*1.2)};
$('[data-zout]').onclick=()=>{fitMode=false;setScale(scale/1.2)};
$('[data-fit]').onclick=()=>{fitMode=true;setScale(fitScale())};
$('[data-prev]').onclick=()=>go(current-1);$('[data-next]').onclick=()=>go(current+1);
$('[data-prev]').disabled=true;$('[data-next]').disabled=n<=1;
$('[data-page]').addEventListener('change',e=>{const v=parseInt(e.target.value,10);if(v)go(v)});
let rt;addEventListener('resize',()=>{clearTimeout(rt);rt=setTimeout(()=>{if(fitMode)setScale(fitScale())},150)});
addEventListener('keydown',e=>{if(e.target.matches('input,textarea'))return;if((e.ctrlKey||e.metaKey)&&(e.key==='='||e.key==='+')){e.preventDefault();fitMode=false;setScale(scale*1.2)}else if((e.ctrlKey||e.metaKey)&&e.key==='-'){e.preventDefault();fitMode=false;setScale(scale/1.2)}else if(e.key==='PageDown'&&!e.shiftKey&&e.altKey){go(current+1)}});
const hash=location.hash.match(/page=(\d+)/);if(hash)requestAnimationFrame(()=>go(+hash[1]));
