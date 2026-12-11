'use strict';
const dns = require('node:dns').promises;
const site='https://hipradv.com';
const query='?qa=redirect-check';
const rows=[];
const controls=[];
const mapping=[['/manufacturing/turn-mill/','/manufacturing/cnc-turning/'],['/manufacturing/engineering-plastics/','/manufacturing/'],['/manufacturing/automatic-lathe/','/manufacturing/'],['/applications/','/manufacturing/']];
async function get(url) {
 const response=await fetch(url,{redirect:'manual',signal:AbortSignal.timeout(15000)});
 const record={status:response.status,location:response.headers.get('location'),server:response.headers.get('server'),cfRay:!!response.headers.get('cf-ray')};
 await response.body?.cancel();
 return record;
}
(async()=>{
 for(const prefix of ['','/en','/jp']) for(const [old,dest] of mapping) for(const source of [old,old.slice(0,-1),old+'index.html']){
  const url=site+prefix+source+query,expected=site+prefix+dest+query;
  try{
   const res=await get(url);
   const resolved=res.location?new URL(res.location,url).href:null;
   const pass=res.status===301&&resolved===expected;
   const row={path:prefix+source,status:res.status,location:resolved,expected,pass,cloudflare:res.cfRay||res.server==='cloudflare'};
   rows.push(row);console.log('REDIRECT',JSON.stringify(row));
  }catch(e){rows.push({path:prefix+source,pass:false,error:e.message});console.log('REDIRECT_ERROR',prefix+source,e.message)}
 }
 for(const prefix of ['','/en','/jp']) for(const dest of ['/manufacturing/','/manufacturing/cnc-turning/']){
  try{const c={url:site+prefix+dest,...await get(site+prefix+dest)};controls.push(c.status===200&&!c.location);console.log('CONTROL',JSON.stringify(c));}catch(e){controls.push(false);console.log('CONTROL_ERROR',prefix+dest,e.message);}
 }
 try{console.log('MAIL_MX',JSON.stringify(await dns.resolveMx('hipradv.com')));}catch(e){console.log('MAIL_MX',e.code);}
 console.log('CONTROL_RESULT',JSON.stringify({total:controls.length,pass:controls.filter(Boolean).length}));
 if(rows.length!==36||rows.some(r=>!r.pass)||controls.length!==6||controls.some(x=>!x))process.exitCode=1;
 console.log('REDIRECT_RESULT',JSON.stringify({total:rows.length,exact301:rows.filter(r=>r.pass).length,statusCounts:rows.reduce((o,r)=>(o[r.status??'error']=(o[r.status??'error']||0)+1,o),{})}));
})().catch(e=>{console.error(e);process.exitCode=1});
