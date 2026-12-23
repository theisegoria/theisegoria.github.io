// The friends area. Documents are encrypted before they reach the repository
// (tools/friends.mjs); this page decrypts them on the reader's device.
const ja=document.documentElement.lang.startsWith('ja');
const T=ja?{bad:'パスワードが違います。',net:'読み込めませんでした。通信を確認して、もう一度お試しください。',old:'このブラウザでは開けません。SafariまたはChromeで開いてください。',none:'まだ準備中です。',work:'確認しています',open:'開く',down:'ダウンロード',back:'一覧に戻る',load:'開いています',empty:'まだ文書はありません。',fail:'この文書を開けませんでした。',page:(i,n)=>`${n}ページ中${i}ページ`}
:{bad:'That password is not right.',net:'The page could not load. Check your connection and try again.',old:'This browser cannot open the page. Try Safari or Chrome.',none:'Nothing has been shared here yet.',work:'Checking',open:'Open',down:'Download',back:'Back to the list',load:'Opening',empty:'No documents yet.',fail:'This document could not be opened.',page:(i,n)=>`Page ${i} of ${n}`};
const $=id=>document.getElementById(id),dec=new TextDecoder(),enc=new TextEncoder();
const un64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const aes=(raw)=>crypto.subtle.importKey('raw',raw,'AES-GCM',false,['decrypt']);
// Every blob is a 12-byte nonce, then AES-256-GCM ciphertext and its tag.
const open=(key,b)=>crypto.subtle.decrypt({name:'AES-GCM',iv:b.slice(0,12)},key,b.slice(12));
const get=async u=>{const r=await fetch(u,{cache:'no-cache'});if(!r.ok)throw Error('net');return r};
const say=t=>{$('fr-msg').textContent=t};
let seq=0;

$('fr-form').addEventListener('submit',async ev=>{
  ev.preventDefault();
  if(!globalThis.crypto?.subtle)return say(T.old);
  const btn=$('fr-go');btn.disabled=true;say(T.work);
  try{
    const r=await fetch('/friends/vault.json',{cache:'no-cache'});if(r.status===404)return say(T.none);if(!r.ok)throw Error('net');
    const v=await r.json();
    const base=await crypto.subtle.importKey('raw',enc.encode($('fr-pw').value.trim().normalize('NFKC')),'PBKDF2',false,['deriveKey']);
    const key=await crypto.subtle.deriveKey({name:'PBKDF2',hash:'SHA-256',salt:un64(v.salt),iterations:v.iterations},base,{name:'AES-GCM',length:256},false,['decrypt']);
    let list;
    try{list=JSON.parse(dec.decode(await open(key,un64(v.index))))}catch{say(T.bad);$('fr-pw').select();return}
    $('fr-pw').value='';say('');$('fr-lock').hidden=true;$('fr-in').hidden=false;show(list);
  }catch{say(T.net)}finally{btn.disabled=false}
});

function size(n){return n<1e6?Math.max(1,Math.round(n/1e3))+' KB':(n/1e6).toFixed(1)+' MB'}
function show(list){
  const ul=$('fr-list');ul.replaceChildren();
  if(!list.length)ul.append(el('li','fr-empty',T.empty));
  for(const d of list){
    const li=el('li'),a=el('div','fr-doc'),b=el('div','fr-acts'),note=el('p','fr-note');note.setAttribute('role','status');
    a.append(el('strong','',d.title),el('span','',[d.name.split('.').pop().toUpperCase(),size(d.size),new Date(d.added+'T00:00').toLocaleDateString(ja?'ja':'en-US',{year:'numeric',month:'long',day:'numeric'})].join(' · ')));
    const act=(label,fn)=>{const x=el('button','btn',label);x.type='button';x.setAttribute('aria-label',label+': '+d.title);x.onclick=async()=>{x.disabled=true;note.textContent=T.load;try{await fn(await bytes(d));note.textContent=''}catch{note.textContent=T.fail}finally{x.disabled=false}};b.append(x)};
    if(viewable(d))act(T.open,b=>view(d,b));
    act(T.down,b=>save(d,b));
    li.append(a,b,note);ul.append(li);
  }
}
const viewable=d=>/^(application\/pdf|image\/(png|jpeg|webp|gif)|text\/(plain|markdown|csv))$/.test(d.type);
const bytes=async d=>new Uint8Array(await open(await aes(un64(d.key)),new Uint8Array(await (await get('/friends/files/'+d.id+'.bin')).arrayBuffer())));
function save(d,b){const a=el('a');a.href=URL.createObjectURL(new Blob([b],{type:d.type}));a.download=d.name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),6e4)}

async function view(d,b){
  const me=++seq,out=$('fr-pages');out.replaceChildren();
  $('fr-title').textContent=d.title;
  if(d.type==='application/pdf')await pdf(b,out,()=>me===seq);
  else if(d.type.startsWith('image/')){const i=el('img');i.alt=d.title;i.src=URL.createObjectURL(new Blob([b],{type:d.type}));out.append(i)}
  else out.append(el('pre','',dec.decode(b)));
  $('fr-in').hidden=true;$('fr-view').hidden=false;$('fr-title').focus();scrollTo(0,0);
}
$('fr-back').addEventListener('click',()=>{seq++;$('fr-pages').replaceChildren();$('fr-view').hidden=true;$('fr-in').hidden=false});

async function pdf(data,out,live){
  const B='/vendor/pdfjs/6.5.438/',p=await import(B+'build/pdf.min.mjs');
  p.GlobalWorkerOptions.workerSrc=B+'build/pdf.worker.min.mjs';
  const doc=await p.getDocument({data,cMapUrl:B+'cmaps/',cMapPacked:true,standardFontDataUrl:B+'standard_fonts/',wasmUrl:B+'wasm/',iccUrl:B+'iccs/'}).promise;
  const first=(await doc.getPage(1)).getViewport({scale:1});
  const seen=new IntersectionObserver(es=>{for(const e of es)if(e.isIntersecting){seen.unobserve(e.target);draw(e.target)}},{rootMargin:'800px'});
  async function draw(c){
    const pg=await doc.getPage(+c.dataset.n);if(!live())return;
    const one=pg.getViewport({scale:1}),w=c.clientWidth||800,vp=pg.getViewport({scale:w*Math.min(2,devicePixelRatio||1)/one.width});
    c.width=vp.width;c.height=vp.height;c.style.aspectRatio=one.width+'/'+one.height;
    await pg.render({canvas:c,canvasContext:c.getContext('2d'),viewport:vp}).promise;
  }
  for(let n=1;n<=doc.numPages;n++){const c=el('canvas');c.dataset.n=n;c.setAttribute('role','img');c.setAttribute('aria-label',T.page(n,doc.numPages));c.style.aspectRatio=first.width+'/'+first.height;out.append(c);seen.observe(c)}
}
