#!/usr/bin/env node
// Manage the encrypted friends area. The password is asked for in the terminal
// and is never written to a file.
//   node tools/friends.mjs init                     start an empty area
//   node tools/friends.mjs add FILE "Title"         encrypt and add a document
//   node tools/friends.mjs list
//   node tools/friends.mjs remove ID
//   node tools/friends.mjs passwd                   new password, everything re-encrypted
// Keep the original documents OUTSIDE this repository: it is public.
import {webcrypto as wc,randomBytes} from 'node:crypto';
import {readFileSync,writeFileSync,existsSync,mkdirSync,rmSync,statSync,realpathSync} from 'node:fs';
import {basename,extname,join,resolve,sep} from 'node:path';
const ROOT=realpathSync(new URL('..',import.meta.url).pathname.replace(/%20/g,' ')),DIR=join(ROOT,'friends'),V=join(DIR,'vault.json'),F=join(DIR,'files');
const IT=600000,b64=b=>Buffer.from(b).toString('base64'),un=s=>Buffer.from(s,'base64');
const die=m=>{console.error(m);process.exit(1)};
const TYPES={'.pdf':'application/pdf','.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg','.webp':'image/webp','.gif':'image/gif','.txt':'text/plain','.md':'text/markdown','.csv':'text/csv'};
const norm=p=>p.trim().normalize('NFKC');
function ask(q){
  if(!process.stdin.isTTY){ask.l??=readFileSync(0,'utf8').split('\n');return Promise.resolve(norm(ask.l.shift()??''))}
  return new Promise(ok=>{process.stdout.write(q);let s='';const i=process.stdin;i.setRawMode(true);i.resume();i.setEncoding('utf8');
    const on=k=>{for(const c of k){if(c==='\u0003')process.exit(1);if(c==='\r'||c==='\n'){i.setRawMode(false);i.pause();i.off('data',on);process.stdout.write('\n');return ok(norm(s))}if(c==='\u007f')s=s.slice(0,-1);else s+=c}};i.on('data',on)})}
async function fresh(){const p=await ask('New password: ');if(!p)die('No password given.');if(p!==await ask('Again: '))die('The two passwords differ.');
  if(p.length<14)console.warn('Warning: this is short. The encrypted files are public, so anyone can guess at them offline. Four or more random words are much safer.');return p}
const derive=async(p,salt,it)=>wc.subtle.deriveKey({name:'PBKDF2',hash:'SHA-256',salt,iterations:it},await wc.subtle.importKey('raw',Buffer.from(p),'PBKDF2',false,['deriveKey']),{name:'AES-GCM',length:256},false,['encrypt','decrypt']);
const raw=k=>wc.subtle.importKey('raw',k,'AES-GCM',false,['encrypt','decrypt']);
const seal=async(k,d)=>{const iv=randomBytes(12);return Buffer.concat([iv,Buffer.from(await wc.subtle.encrypt({name:'AES-GCM',iv},k,d))])};
const unseal=async(k,b)=>Buffer.from(await wc.subtle.decrypt({name:'AES-GCM',iv:b.subarray(0,12)},k,b.subarray(12)));
async function write(p,list){const salt=randomBytes(16);writeFileSync(V,JSON.stringify({v:1,iterations:IT,salt:b64(salt),index:b64(await seal(await derive(p,salt,IT),Buffer.from(JSON.stringify(list))))})+'\n')}
async function read(p){if(!existsSync(V))die('No friends area yet. Run init first.');const v=JSON.parse(readFileSync(V,'utf8'));try{return JSON.parse((await unseal(await derive(p,un(v.salt),v.iterations),un(v.index))).toString())}catch{die('That password is not right.')}}
const path=id=>join(F,id+'.bin');
async function put(data){const id=randomBytes(12).toString('hex'),key=randomBytes(32);writeFileSync(path(id),await seal(await raw(key),data));return{id,key:b64(key)}}
const [cmd,a,title]=process.argv.slice(2);mkdirSync(F,{recursive:true});
if(cmd==='init'){if(existsSync(V))die('The friends area already exists. Use passwd to change its password.');await write(await fresh(),[]);console.log('Ready.')}
else if(cmd==='add'){if(!a||!title)die('Usage: add FILE "Title"');const src=realpathSync(resolve(a));if(src.startsWith(ROOT+sep))die('This file is inside the public repository. Move it elsewhere first.');
  if(statSync(src).size>95e6)die('GitHub refuses files over 100 MB.');const p=await ask('Password: '),l=await read(p),data=readFileSync(src);
  const n=new Date(),day=[n.getFullYear(),n.getMonth()+1,n.getDate()].map(x=>String(x).padStart(2,'0')).join('-');
  l.unshift({...await put(data),title,name:basename(src),type:TYPES[extname(src).toLowerCase()]??'application/octet-stream',size:data.length,added:day});await write(p,l);console.log(`Added "${title}". Commit friends/ to publish it.`)}
else if(cmd==='list'){for(const d of await read(await ask('Password: ')))console.log(d.id,d.added,d.title,`(${d.name})`)}
else if(cmd==='remove'){const p=await ask('Password: '),l=await read(p),d=l.find(x=>x.id===a);if(!d)die('No document has that id. Run list.');rmSync(path(d.id),{force:true});await write(p,l.filter(x=>x!==d));console.log(`Removed "${d.title}". Older copies stay in git history.`)}
else if(cmd==='passwd'){const l=await read(await ask('Current password: ')),p=await fresh(),out=[],old=[];for(const d of l){const data=await unseal(await raw(un(d.key)),readFileSync(path(d.id)));out.push({...d,...await put(data)});old.push(d.id)}await write(p,out);old.forEach(i=>rmSync(path(i)));console.log('Password changed. The old one still opens copies in git history.')}
else die('Commands: init, add FILE "Title", list, remove ID, passwd');
