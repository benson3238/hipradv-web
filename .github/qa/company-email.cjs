'use strict';
const fs=require('node:fs');const path=require('node:path');const assert=require('node:assert/strict');const vm=require('node:vm');
const old='benson3238@gmail.com',email='benson@worldwidetw.com',root='https://hipradv.com';
const routes=['/','/about/','/applications/bellows/','/applications/semiconductor/','/applications/server-liquid-cooling/','/assembly/','/contact/','/manufacturing/cnc-milling/','/manufacturing/cnc-turning/','/manufacturing/fixtures/','/manufacturing/','/manufacturing/sheet-metal/','/manufacturing/welding/','/quality/'];
async function run(){
 const results=await Promise.all(['','/en','/jp'].flatMap(prefix=>routes.map(async route=>{
 const url=root+prefix+route;try{const r=await fetch(url,{cache:'no-store',signal:AbortSignal.timeout(20000)});const s=await r.text();assert.equal(r.status,200);assert.ok(!s.includes(old),'old address');assert.ok(s.includes(email),'new address absent');assert.ok(s.includes('/assets/v21.js?v=20261212b'),'wrong script version');if(route!='/quality/'){
 const decodeCf=h=>{if(!/^[0-9a-f]+$/i.test(h)||h.length<4||h.length%2)return '';const k=parseInt(h.slice(0,2),16);let out='';for(let i=2;i<h.length;i+=2)out+=String.fromCharCode(parseInt(h.slice(i,i+2),16)^k);return out;};
 const direct=s.includes('mailto:'+email);
 const codes=[...s.matchAll(/(?:data-cfemail=["']|\/cdn-cgi\/l\/email-protection#)([0-9a-f]+)/gi)].map(m=>decodeCf(m[1]));
 assert.ok(direct||codes.includes(email),'mailto missing; cloudflare encoded addresses='+codes.join(','));
 assert.ok(!codes.includes(old),'old encoded address');
 console.log('MAIL_LINK',url,direct?'direct':'Cloudflare-decoded');
 }console.log('PASS',url);return true}catch(e){console.log('FAIL',url,e.message);return false}
 })));
 const r=await fetch(root+'/assets/v21.js?v=20261212b',{cache:'no-store',signal:AbortSignal.timeout(20000)});const js=await r.text();assert.equal(r.status,200);assert.ok(!js.includes(old));assert.ok(js.includes('mailto:'+email));
 for(const lang of ['zh-Hant','en','ja']){const handlers={};const values={contact:'QA TEST',company:'QA',email:'qa@example.com',phone:'',type:'CNC',requirements:'QA 測試 + & # ?'};const form={querySelector:()=>null,addEventListener:(k,f)=>handlers[k]=f,reportValidity:()=>true,dataset:{subject:'QA TEST'}};const window={location:{href:''}};const document={querySelector:()=>null,getElementById:()=>null,querySelectorAll:()=>[form],documentElement:{lang}};vm.runInNewContext(js,{window,document,FormData:class{get(k){return values[k]}}});handlers.submit({preventDefault(){}});assert.ok(window.location.href.startsWith('mailto:'+email+'?'));assert.ok(decodeURIComponent(window.location.href).includes(values.requirements));console.log('FORM_PASS',lang,'no email sent');}
 console.log('EMAIL_QA_RESULT',JSON.stringify({total:results.length,pass:results.filter(Boolean).length,fail:results.filter(x=>!x).length,formRecipientChecks:3}));if(results.some(x=>!x))process.exitCode=1;
}run().catch(e=>{console.error(e);process.exitCode=1});
