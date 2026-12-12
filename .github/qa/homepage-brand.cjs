'use strict';
const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs');
const root='https://hipradv.com';
const routes=[...fs.readFileSync('sitemap.xml','utf8').matchAll(/<loc>https:\/\/hipradv\.com([^<]+)<\/loc>/g)].map(m=>m[1]);
const homes=['/','/en/','/jp/'], results=[];
const langRoot=p=>p.startsWith('/en/')?'/en/':p.startsWith('/jp/')?'/jp/':'/';
const destinations=['manufacturing/','manufacturing/sheet-metal/','applications/bellows/','assembly/'];
async function check(browser,width,paths){
 const ctx=await browser.newContext({viewport:{width,height:900},isMobile:width<=680,hasTouch:width<=680});
 await ctx.route(/https:\/\/(?:[^/]+\.)?(?:googletagmanager\.com|google-analytics\.com|doubleclick\.net|analytics\.google\.com)\//,r=>r.abort());
 const p=await ctx.newPage();
 try{for(const path of paths){try{
 const lang=langRoot(path); const isHome=homes.includes(path);
 const res=await p.goto(root+path,{waitUntil:'domcontentloaded',timeout:25000});assert.equal(res.status(),200);
 await p.evaluate(()=>document.fonts.ready);
 assert.equal(await p.locator('nav .home-nav-link').count(),1);
 assert.equal(await p.locator('nav .home-nav-link').getAttribute('href'),lang);
 assert.equal(await p.locator('nav .home-nav-link').getAttribute('aria-current'),isHome?'page':null);
 assert.equal(await p.locator('link[href="/assets/v21.css?v=20261212-home"]').count(),1);
 const measure=await p.evaluate(()=>({width:document.documentElement.clientWidth,scroll:document.documentElement.scrollWidth,header:document.querySelector('.header').getBoundingClientRect().toJSON(),nav:document.querySelector('nav').getBoundingClientRect().toJSON(),brand:document.querySelector('.brand').getBoundingClientRect().toJSON(),langs:document.querySelector('.mobile-languages').getBoundingClientRect().toJSON()}));
 assert.ok(measure.scroll<=measure.width+1,'horizontal overflow '+JSON.stringify(measure));
 if(width>1100){assert.ok(measure.nav.right<=measure.width+1 && measure.nav.bottom<=measure.header.bottom+1 && measure.nav.left>=measure.brand.right-1,'desktop nav overlap '+JSON.stringify(measure));}
 else{await p.locator('.menu-toggle').click();assert.equal(await p.locator('nav').isVisible(),true);assert.equal(await p.locator('nav .home-nav-link').isVisible(),true);await p.locator('.menu-toggle').click();assert.equal(await p.locator('nav').isVisible(),false);assert.equal(await p.locator('.mobile-languages').isVisible(),true);}
 if(isHome){
 const links=p.locator('.home-core-services a');assert.equal(await links.count(),4);
 const actual=await links.evaluateAll(x=>x.map(e=>e.getAttribute('href')));assert.deepEqual(actual,destinations.map(x=>lang+x));
 const layout=await p.evaluate(()=>{let hero=document.querySelector('.hero').getBoundingClientRect(),c=document.querySelector('.hero-content').getBoundingClientRect();return{heroBottom:hero.bottom,contentBottom:c.bottom,links:[...document.querySelectorAll('.home-core-services a')].map(e=>({rect:e.getBoundingClientRect().toJSON(),scroll:e.scrollWidth,client:e.clientWidth})),order:[...document.querySelectorAll('main > section[id]')].map(e=>e.id)}});
 assert.ok(layout.contentBottom<=layout.heroBottom+2,'hero clips '+JSON.stringify(layout));for(const a of layout.links){assert.ok(a.rect.left>=-1&&a.rect.right<=width+1&&a.rect.height>=44&&a.scroll<=a.client+2,'service link overflow '+JSON.stringify(a));}
 assert.deepEqual(layout.order,['services','quality','about','coverage','japan','contact']);assert.equal(await p.locator('#services .tile').count(),8);
 assert.equal(await p.locator('#quality .home-detail-link').getAttribute('href'),lang+'quality/');assert.equal(await p.locator('#about .home-detail-link').getAttribute('href'),lang+'about/');
 assert.equal(await p.locator('.hero .actions a[href="#contact"]').count(),1);
 }
 assert.equal(await p.locator('script[src*="GTM-WGMB8TLT"]').count(),1);
 results.push({ok:true,path,width});console.log('PASS',path,width);
 }catch(e){results.push({ok:false,path,width,error:e.message});console.log('FAIL',path,width,e.message);}}}finally{await ctx.close();}
}
(async()=>{assert.equal(routes.length,42);const browser=await chromium.launch({headless:true});try{await Promise.all([check(browser,390,routes),check(browser,1440,routes),check(browser,320,homes),check(browser,375,homes),check(browser,768,homes),check(browser,1101,homes),check(browser,1250,homes)]);}finally{await browser.close();}const failures=results.filter(x=>!x.ok);console.log('HOMEPAGE_RESULT '+JSON.stringify({checks:results.length,failures}));if(failures.length)process.exitCode=1;})().catch(e=>{console.error(e);process.exitCode=1});
