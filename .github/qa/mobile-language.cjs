'use strict';
const {chromium}=require('playwright'),fs=require('node:fs'),assert=require('node:assert/strict'),{execFileSync}=require('node:child_process');
const root='https://hipradv.com', prior='4788fb0e9824f1957b63e30634d6c5e0ea7e632b', current='5e9381a44a597d9afc95b65cede1091333dcb4a9';
const routes=[...fs.readFileSync('sitemap.xml','utf8').matchAll(/<loc>https:\/\/hipradv\.com([^<]+)<\/loc>/g)].map(m=>m[1]);
const git=(...args)=>execFileSync('git',args,{encoding:'utf8',maxBuffer:20*1024*1024});
fs.mkdirSync('qa-results',{recursive:true});
const results=[];
async function check(name,fn){try{const value=await fn();results.push({name,pass:true,value});console.log('PASS',name,JSON.stringify(value));}catch(e){results.push({name,pass:false,error:String(e.stack||e)});console.error('FAIL',name,e.message);}}
const suffix=p=>p.replace(/^\/(?:en|jp)\//,'/');
const prefix=p=>p.startsWith('/en/')?'/en':p.startsWith('/jp/')?'/jp':'';
const expected=p=>['','/en','/jp'].map(l=>l+suffix(p));
async function contextFor(browser,width){const c=await browser.newContext({viewport:{width,height:850},isMobile:width<=680,hasTouch:width<=680,deviceScaleFactor:1});await c.route(/https:\/\/(?:[^/]+\.)?(?:googletagmanager\.com|google-analytics\.com|doubleclick\.net|analytics\.google\.com)\//,r=>r.abort());return c;}
async function pageCheck(page,p,width,click=false,shot=false){
 const r=await page.goto(root+p,{waitUntil:'domcontentloaded',timeout:25000});assert.equal(r.status(),200);await page.evaluate(()=>document.fonts.ready);const data=await page.evaluate(()=>{
 const h=document.querySelector('.header'),mobile=h.querySelector('.mobile-languages'),nav=h.querySelector('#navigation'),brand=h.querySelector('.brand'),toggle=h.querySelector('.menu-toggle');
 const box=e=>{let r=e.getBoundingClientRect();return{x:r.x,y:r.y,w:r.width,h:r.height,right:r.right,bottom:r.bottom}};
 const visible=e=>getComputedStyle(e).display!=='none'&&e.getClientRects().length>0;
 const links=[...mobile.querySelectorAll('a')];
 return {header:box(h),brand:box(brand),toggle:box(toggle),mobile:box(mobile),showMobile:visible(mobile),showToggle:visible(toggle),showNav:visible(nav),showDesktopLang:visible(nav.querySelector('.languages')),links:links.map(e=>({text:e.textContent,href:e.getAttribute('href'),current:e.getAttribute('aria-current'),visible:visible(e),box:box(e),color:getComputedStyle(e).color,border:getComputedStyle(e).borderBottomColor})),desktopLinks:[...nav.querySelectorAll('.languages a')].map(e=>({text:e.textContent,href:e.getAttribute('href')})),viewport:document.documentElement.clientWidth,title:document.title,canonical:document.querySelector('link[rel=canonical]').href,tag:document.querySelectorAll('head script[src*="GTM-WGMB8TLT"]').length};
 });
 assert.equal(data.canonical,root+p);assert.equal(data.tag,1);assert.deepEqual(data.links.map(x=>x.href),expected(p));assert.deepEqual(data.links.map(x=>x.text),['繁中','EN','日本語']);assert.equal(data.links.filter(x=>x.current==='page').length,1);assert.equal(data.links.find(x=>x.current==='page').href,p);assert.equal(data.viewport,width);assert.deepEqual(data.desktopLinks.map(x=>x.href),expected(p));assert.deepEqual(data.desktopLinks.map(x=>x.text),['繁','EN','日']);
 if(width<=1100){
  assert.ok(data.showMobile&&data.showToggle&&!data.showNav);assert.ok(!data.showDesktopLang);
  const active=data.links.find(x=>x.current==='page');assert.equal(active.color,active.border);
  for(const x of data.links){assert.ok(x.visible&&x.box.w>=43.5&&x.box.h>=43.5,JSON.stringify(x));assert.ok(x.box.x>=0&&x.box.right<=width+1,'language link outside viewport');}
  assert.ok(data.brand.x>=0&&data.toggle.right<=width+1);
  const overlap=(a,b)=>Math.min(a.right,b.right)-Math.max(a.x,b.x)>1&&Math.min(a.bottom,b.bottom)-Math.max(a.y,b.y)>1;
  assert.ok(!overlap(data.brand,data.mobile)&&!overlap(data.mobile,data.toggle)&&!overlap(data.brand,data.toggle),'header overlap');
  if(width<=380)assert.ok(data.mobile.y>=data.brand.bottom-1,'expected two rows');
  else assert.ok(data.mobile.y<data.brand.bottom,'expected single row');
  if(click){await page.locator('.menu-toggle').click();assert.equal(await page.locator('.menu-toggle').getAttribute('aria-expanded'),'true');assert.ok(await page.locator('#navigation').isVisible());assert.ok(await page.locator('.mobile-languages').isVisible());assert.ok(!(await page.locator('#navigation .languages').isVisible()));await page.keyboard.press('Escape');assert.equal(await page.locator('.menu-toggle').getAttribute('aria-expanded'),'false');}
 }else{assert.ok(!data.showMobile&&!data.showToggle&&data.showNav&&data.showDesktopLang);}
 if(shot)await page.screenshot({path:'qa-results/'+(prefix(p).slice(1)||'zh')+'-'+width+'.png'});
 return {path:p,width,language:prefix(p)||'zh',row:width<=380?2:width<=1100?1:'desktop',title:data.title};
}
(async()=>{const b=await chromium.launch({headless:true});try{
 await check('source exact scoped diff',async()=>{const paths=git('diff','--name-only',prior,current).trim().split('\n');assert.equal(paths.length,43);const h=routes.map(p=>p.slice(1)+'index.html').sort();assert.deepEqual(paths.filter(x=>x.endsWith('.html')).sort(),h);assert.ok(paths.includes('assets/v21.css'));for(const f of h){const a=git('show',prior+':'+f),n=git('show',current+':'+f);const restored=n.replace(/<div class="mobile-languages" role="group" aria-label="[^"]+">[\s\S]*?<\/div>/,'').replace('/assets/v21.css?v=20261212-lang1','/assets/v21.css?v=20261211c');assert.equal(restored,a,f);}assert.ok(git('show',current+':assets/v21.css').startsWith(git('show',prior+':assets/v21.css')));return{html:42,css:1,unchanged:136};});
 const groups=['','/en','/jp'];
 await Promise.all(groups.map(async l=>{const c=await contextFor(b,390);const page=await c.newPage();try{for(const p of routes.filter(x=>prefix(x)===l))await check('mobile page '+p,()=>pageCheck(page,p,390));await check('actual same-page language navigation '+l,async()=>{const p=l+'/manufacturing/cnc-milling/';await page.goto(root+p,{waitUntil:'domcontentloaded'});const target=(l==='/en'?'/jp':'/en')+'/manufacturing/cnc-milling/';await Promise.all([page.waitForURL(root+target),page.locator('.mobile-languages a[href="'+target+'"]').click()]);assert.equal(await page.locator('.mobile-languages a[aria-current=page]').getAttribute('href'),target);return{from:p,to:target};});}finally{await c.close();}}));
 await Promise.all(groups.map(async l=>{for(const w of [320,375,390,414,768,1100,1101,1440]){const c=await contextFor(b,w);try{const p=await c.newPage();await check('responsive '+(l||'zh')+' '+w,()=>pageCheck(p,l+'/',w,true,[320,390,1440].includes(w)));}finally{await c.close();}}}));
 }finally{await b.close();fs.writeFileSync('qa-results/report.json',JSON.stringify(results,null,2));const fail=results.filter(x=>!x.pass);console.log('RESULT '+results.length+' checks, '+fail.length+' failures');if(fail.length)process.exitCode=1;}})().catch(e=>{console.error(e);process.exitCode=1});
