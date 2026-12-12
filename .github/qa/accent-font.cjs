'use strict';
const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),{execFileSync}=require('node:child_process');
const root='https://hipradv.com', prior='5e9381a44a597d9afc95b65cede1091333dcb4a9', current='c23bd21fabfd50e879377ec7a784f7b47322aba2';
const git=(...args)=>execFileSync('git',args,{encoding:'utf8',maxBuffer:20*1024*1024});
const oldCss=git('show',prior+':assets/v21.css'),newCss=git('show',current+':assets/v21.css');
const routes=[...fs.readFileSync('sitemap.xml','utf8').matchAll(/<loc>https:\/\/hipradv\.com([^<]+)<\/loc>/g)].map(m=>m[1]);
const sel='main .eyebrow,main .regions span,main .company-story .story-chapter-number,main .quality-specs dt,main .assembly-copy .assembly-benefit';
const results=[];let count=0;
async function run(browser,width,paths){
 const ctx=await browser.newContext({viewport:{width,height:900},isMobile:width<=680,hasTouch:width<=680});
 await ctx.route(/https:\/\/(?:[^/]+\.)?(?:googletagmanager\.com|google-analytics\.com|doubleclick\.net|analytics\.google\.com)\//,r=>r.abort());
 const p=await ctx.newPage();
 try{for(const path of paths){try{
 const res=await p.goto(root+path,{waitUntil:'domcontentloaded',timeout:25000});assert.equal(res.status(),200);
 await p.evaluate(()=>document.fonts.ready);
 const get=()=>p.evaluate(s=>[...document.querySelectorAll(s)].map(e=>({text:e.textContent.trim(),font:parseFloat(getComputedStyle(e).fontSize),color:getComputedStyle(e).color,rect:{x:e.getBoundingClientRect().x,right:e.getBoundingClientRect().right},scroll:e.scrollWidth,client:e.clientWidth})),sel);
 const after=await get();
 const layout=await p.evaluate(()=>({width:document.documentElement.clientWidth,scroll:document.documentElement.scrollWidth,header:document.querySelector('.mobile-languages')?.getBoundingClientRect().width,hero:[...document.querySelectorAll('.hero')].map(e=>{const r=e.getBoundingClientRect(),c=e.querySelector('.hero-content')?.getBoundingClientRect();return {bottom:r.bottom,contentBottom:c?.bottom}})}));
 const css=await p.evaluate(()=>[...document.querySelectorAll('link[rel=stylesheet]')].map(e=>e.getAttribute('href')));assert.ok(css.includes('/assets/v21.css?v=20261212-accent2'));
 const original=await p.evaluate(old=>{const s=[...document.styleSheets].find(s=>s.href?.includes('/assets/v21.css?'));s.disabled=true;const st=document.createElement('style');st.id='qa-before';st.textContent=old;document.head.prepend(st);return true;},oldCss);
 const before=await get();
 assert.equal(after.length,before.length);assert.ok(after.length>0);
 for(let i=0;i<after.length;i++){assert.equal(after[i].text,before[i].text);assert.equal(after[i].color,before[i].color);assert.ok(Math.abs(after[i].font-2*before[i].font)<0.1,JSON.stringify({before:before[i],after:after[i]}));assert.ok(after[i].rect.x>=-1&&after[i].rect.right<=width+1,'label overflow '+after[i].text);assert.ok(after[i].scroll<=after[i].client+2,'text overflow '+after[i].text);}
 assert.ok(layout.scroll<=layout.width+1,'horizontal overflow '+JSON.stringify(layout));for(const h of layout.hero)assert.ok(h.contentBottom<=h.bottom+2,'hero overflow '+JSON.stringify(h));
 count+=after.length;results.push({ok:true,path,width,labels:after.length,example:after[0].text,before:before[0].font,after:after[0].font});console.log('PASS',path,width,after.length,before[0].font+'→'+after[0].font);
 }catch(e){results.push({ok:false,path,width,error:e.message});console.error('FAIL',path,width,e.message);}}}finally{await ctx.close();}
}
(async()=>{assert.equal(routes.length,42);assert.ok(newCss.startsWith(oldCss));const paths=git('diff','--name-only',prior,current).trim().split('\n');assert.equal(paths.length,43);for(const f of paths.filter(x=>x.endsWith('.html'))){assert.equal(git('show',current+':'+f).replace('/assets/v21.css?v=20261212-accent2','/assets/v21.css?v=20261212-lang1'),git('show',prior+':'+f));}
 const browser=await chromium.launch({headless:true});try{await Promise.all([run(browser,390,routes),run(browser,1440,routes),run(browser,320,routes.filter(x=>/^(\/|\/en\/|\/jp\/|\/(?:en\/|jp\/)?(?:about|quality|assembly)\/)$/.test(x)))]);}finally{await browser.close();}
 const fails=results.filter(x=>!x.ok);console.log('ACCENT_RESULT '+JSON.stringify({checks:results.length,labels:count,failures:fails}));if(fails.length)process.exitCode=1;
})().catch(e=>{console.error(e);process.exitCode=1});
