'use strict';
const {chromium}=require('playwright');
const fs=require('node:fs');
const path=require('node:path');
const assert=require('node:assert/strict');
const root='https://hipradv.com';
const out=path.resolve('qa-results');
fs.mkdirSync(out,{recursive:true});
const results=[];
const tagURL='https://www.googletagmanager.com/gtm.js?id=GTM-WGMB8TLT';
const snippet='\n<script async src="'+tagURL+'"></script>\n<script>\n  window.dataLayer = window.dataLayer || [];\n  function gtag(){dataLayer.push(arguments);}\n  gtag(\'js\', new Date());\n</script>\n';
const prior='5fc4b107d9457018715584fbe1cfc2f93b6c6037';
const installed='4788fb0e9824f1957b63e30634d6c5e0ea7e632b';
const exec=require('node:child_process').execFileSync;
const git=(...args)=>exec('git',args,{encoding:'utf8',maxBuffer:32*1024*1024});
const oldFiles=git('ls-tree','-r','--name-only',prior).trim().split('\n');
const sourceHTML=oldFiles.filter(f=>/\.html?$/i.test(f));
function assertHead(raw,label){
 const head=raw.match(/<head(?:\s[^>]*)?>([\s\S]*?)<\/head\s*>/i)?.[1];
 assert.ok(head,label+' no head');
 assert.ok(head.startsWith(snippet),label+' snippet not exact at head top');
 assert.equal((raw.match(/GTM-WGMB8TLT/g)||[]).length,1,label+' GTM ID count');
 assert.deepEqual([...new Set(raw.match(/\b(?:GTM|G)-[A-Z0-9]{4,}\b/g)||[])],['GTM-WGMB8TLT'],label+' extra ID');
 assert.equal((raw.match(/googletagmanager\.com/g)||[]).length,1,label+' script host count');
}
async function verifySource(){
 await check('exact-only source patch, duplicate scan',async()=>{
  const newFiles=git('ls-tree','-r','--name-only',installed).trim().split('\n');
  assert.deepEqual(newFiles,oldFiles);
  const changed=git('diff','--name-only',prior,installed).trim().split('\n');
  assert.equal(oldFiles.length,179);assert.equal(sourceHTML.length,58);assert.deepEqual(changed,sourceHTML);
  const txt=oldFiles.filter(f=>/\.(html?|css|js|mjs|json|xml|txt|md|py|svg|yml|yaml|toml|ini|conf|webmanifest)$/i.test(f)||!f.split('/').pop().includes('.'));
  assert.equal(txt.length,79);
  for(const f of txt){
   const old=git('show',prior+':'+f);
   assert.ok(!/googletagmanager\.com|GTM-[A-Z0-9]+|\bG-[A-Z0-9]{4,}|google-analytics\.com|gtag\s*\(|dataLayer/i.test(old),'preexisting tag '+f);
   const now=git('show',installed+':'+f);
   if(sourceHTML.includes(f)){
    assert.equal(now,old.replace(/<head(?:\s[^>]*)?>/i,m=>m+snippet),f+' unrelated modification');
    assertHead(now,f);
   }else assert.equal(now,old,f+' nonHTML modified');
  }
  return{allFiles:179,preflightTextFiles:79,html:58,changed:58,unchanged:121,additionalTags:0};
 });
}
async function extraPages(){
 for(const p of ['/assets/photo-views/parts-b-0.html','/assets/photo-views/parts-b-1.html','/assets/photo-views/parts-b-2.html','/preview/']){
  await check('auxiliary live '+p,async()=>{const r=await fetch(root+p,{signal:AbortSignal.timeout(20000)});assert.equal(r.status,200);const raw=await r.text();assertHead(raw,p);return{status:r.status};});
 }
 await check('Google tag script endpoint (no analytics event sent)',async()=>{const r=await fetch(tagURL,{signal:AbortSignal.timeout(20000)});assert.equal(r.status,200);const raw=await r.text();assert.ok(raw.length>100,'unexpected script response');return{http:r.status,bytes:Buffer.byteLength(raw),type:r.headers.get('content-type'),analyticsEventSent:false};});
}
const email='benson@worldwidetw.com';
const retired='benson3238'+'@gmail.com';
const placeholder=/\[待補|［要確認|\[Pending:/i;
const tracked=require('node:child_process').execFileSync('git',['ls-files','-z'],{encoding:'utf8'}).split('\0').filter(f=>f&&!f.startsWith('.github/')&&/\.(?:html?|js|mjs|json|xml|txt|css)$/i.test(f));
const htmlDecode=s=>s.replace(/&amp;/g,'&').replace(/&quot;/g,'"').replace(/&#39;|&apos;/g,"'").replace(/&lt;/g,'<').replace(/&gt;/g,'>');
const localSitemap=fs.readFileSync('sitemap.xml','utf8');
const routes=[...localSitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>new URL(m[1]).pathname);
assert.equal(routes.length,42);assert.equal(new Set(routes).size,42);
const locals=new Map(routes.map(route=>{
 const html=fs.readFileSync(path.join('.',route.slice(1),'index.html'),'utf8');
 const title=htmlDecode(html.match(/<title>([\s\S]*?)<\/title>/)[1]);
 const desc=htmlDecode(html.match(/<meta name="description" content="([^"]*)"/)[1]);
 const schemas=[...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map(m=>JSON.parse(m[1]));
 const images=[...html.matchAll(/<img\b[^>]*>/g)].map(m=>htmlDecode(m[0].match(/\balt="([^"]*)"/)[1]));
 const row=html.match(/<tr><th scope="row">[^<]*(?:行程|travel|ストローク)[^<]*<\/th><td>[\s\S]*?<\/td><\/tr>/i)?.[0];
 const lastRow=row?htmlDecode(row.replace(/<[^>]*>/g,'')):null;
 assert.ok(!html.includes(retired),'retired email in '+route);assert.ok(!placeholder.test(html),'placeholder in '+route);
 const org=schemas.find(x=>x['@type']==='Organization');assert.ok(org&&org.email===email,'source JSON-LD email '+route);
 return [route,{title,desc,schemas,images,lastRow}];
}));
assert.equal(new Set([...locals.values()].map(x=>x.title)).size,42);
assert.equal(new Set([...locals.values()].map(x=>x.desc)).size,42);
async function check(label,fn){
 try{let details=await fn();results.push({label,status:'PASS',details});console.log('PASS',label,JSON.stringify(details));}
 catch(e){results.push({label,status:'FAIL',error:String(e.stack||e)});console.error('FAIL',label,e.message);}
}
function cfDecode(s){let k=parseInt(s.slice(0,2),16),v='';for(let i=2;i<s.length;i+=2)v+=String.fromCharCode(parseInt(s.slice(i,i+2),16)^k);return v;}
async function redirects(){
 for(const p of ['', '/en','/jp']){
  for(const [src,dst] of [['/manufacturing/turn-mill','/manufacturing/cnc-turning/'],['/manufacturing/engineering-plastics','/manufacturing/'],['/manufacturing/automatic-lathe','/manufacturing/'],['/applications','/manufacturing/']]){
   for(const suffix of ['','/','/index.html']){
    let route=p+src+suffix;
    await check('301 '+route,async()=>{let r=await fetch(root+route+'?qa=seo-regression',{redirect:'manual',signal:AbortSignal.timeout(20000)});assert.equal(r.status,301);assert.equal(new URL(r.headers.get('location'),root).href,root+p+dst+'?qa=seo-regression');return{status:r.status,location:r.headers.get('location')};});
   }
  }
 }
}
async function infrastructure(){
 await check('all tracked website source email and placeholder scan',async()=>{const hits=[];for(const file of tracked){const text=fs.readFileSync(file,'utf8');if(text.includes(retired)||placeholder.test(text))hits.push(file);}assert.deepEqual(hits,[]);return{scanned:tracked.length,html:tracked.filter(x=>/\.html?$/i.test(x)).length,oldEmail:0,placeholders:0};});
 await check('live inquiry JavaScript recipient',async()=>{const r=await fetch(root+'/assets/v21.js?v=20261212b',{signal:AbortSignal.timeout(20000)});assert.equal(r.status,200);const raw=await r.text();assert.ok(raw.includes('mailto:'+email));assert.ok(!raw.includes(retired));return{recipient:email};});
 await check('sitemap live',async()=>{const r=await fetch(root+'/sitemap.xml',{signal:AbortSignal.timeout(20000)});assert.equal(r.status,200);const raw=await r.text();const urls=[...raw.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>new URL(m[1]).pathname);assert.deepEqual(urls,routes);assert.equal((raw.match(/<lastmod>2026-12-12<\/lastmod>/g)||[]).length,42);return{urls:urls.length};});
 await check('robots live',async()=>{const r=await fetch(root+'/robots.txt',{signal:AbortSignal.timeout(20000)});assert.equal(r.status,200);const t=await r.text();assert.match(t,/Sitemap:\s*https:\/\/hipradv\.com\/sitemap\.xml/);assert.ok(!/^Disallow:\s*\/\s*$/mi.test(t));return t;});
 await check('CSS live',async()=>{const r=await fetch(root+'/assets/seo-specs.css?v=20261212',{signal:AbortSignal.timeout(20000)});assert.equal(r.status,200);assert.match(await r.text(),/\.seo-specs-table/);return{status:r.status};});
}
async function device(browser,prefix,kind){
 const viewport=kind==='mobile'?{width:390,height:844}:{width:1440,height:900};
 const tag=(prefix.slice(1)||'zh')+'-'+kind;
 const context=await browser.newContext({viewport,isMobile:kind==='mobile',hasTouch:kind==='mobile',deviceScaleFactor:1});
 let tagRequests=0;
 await context.route('https://www.googletagmanager.com/**',async route=>{if(route.request().url()===tagURL){tagRequests++;await route.fulfill({status:200,contentType:'application/javascript',body:'/* GTM blocked for QA; no analytics traffic */'});}else await route.abort();});
 await context.route(/https:\/\/(?:[^/]+\.)?(?:google-analytics\.com|analytics\.google\.com|doubleclick\.net)\//,r=>r.abort());
 const page=await context.newPage();page.setDefaultTimeout(10000);
 const localRoutes=routes.filter(r=>prefix?r.startsWith(prefix+'/'):!/^\/(en|jp)\//.test(r));
 try{
  for(const route of localRoutes){
   await check(tag+' '+route,async()=>{
    tagRequests=0;
    const e=locals.get(route),resp=await page.goto(root+route,{waitUntil:'load',timeout:30000});
    assert.equal(resp.status(),200);
    assertHead(await resp.text(),route);
    assert.equal(tagRequests,1,route+' GTM requested more/less than once');
    const tagState=await page.evaluate(()=>({first:document.head.firstElementChild?.getAttribute('src'),second:document.head.children[1]?.textContent,queue:Array.isArray(window.dataLayer),jsCalls:Array.from(window.dataLayer||[]).filter(x=>x&&x[0]==='js').length}));
    assert.equal(tagState.first,tagURL);assert.ok(tagState.second?.includes("gtag('js', new Date());"));assert.ok(tagState.queue);assert.equal(tagState.jsCalls,1);
    await page.locator('main').waitFor({state:'visible'});
    const d=await page.evaluate(async()=>{
     await document.fonts.ready;
     const imgs=[...document.images];
     imgs.forEach(x=>x.loading='eager');
     const loaded=await Promise.all(imgs.map(async x=>{try{await x.decode();return x.naturalWidth>0;}catch{return false;}}));
     const headings=[...document.querySelectorAll('main h1,main h2,main h3,main h4,main h5,main h6')].map(x=>+x.tagName.slice(1));
     const specs=document.querySelector('.seo-specs-table');
     const faq=[...document.querySelectorAll('.faq details')].map(x=>({q:x.querySelector('summary')?.textContent.trim(),a:x.querySelector('p')?.textContent.trim()}));
     const footer=document.querySelector('footer');
     const rect=footer.getBoundingClientRect();
     const specRect=specs?.getBoundingClientRect();
     return{title:document.title,desc:[...document.querySelectorAll('meta[name=description]')].map(x=>x.content),ogTitle:document.querySelector('meta[property="og:title"]')?.content,ogDesc:document.querySelector('meta[property="og:description"]')?.content,canonical:[...document.querySelectorAll('link[rel=canonical]')].map(x=>x.href),schemas:[...document.querySelectorAll('script[type="application/ld+json"]')].map(x=>JSON.parse(x.textContent)),alt:imgs.map(x=>x.alt),loaded,headings,faq,footer:footer.textContent,body:document.body.innerText,nav:[...document.querySelectorAll('#navigation a[href]')].map(a=>a.getAttribute('href')),width:document.documentElement.clientWidth,scroll:document.documentElement.scrollWidth,footerWidth:rect.width,spec:specs?{rows:[...specs.rows].map(r=>r.textContent),right:specRect.right,left:specRect.left,layout:getComputedStyle(specs).tableLayout}:null,links:[...document.querySelectorAll('a[href]')].filter(a=>/\/manufacturing\/cnc-(milling|turning)\/$/.test(a.getAttribute('href'))&&!a.hasAttribute('lang')).map(a=>({text:a.textContent.trim(),aria:a.getAttribute('aria-label')})),mail:[...document.querySelectorAll('a[href^="mailto:"],a[data-cfemail],a.__cf_email__,a[href*="/cdn-cgi/l/email-protection"]')].map(x=>({href:x.getAttribute('href'),cf:x.getAttribute('data-cfemail')}))};
    });
    assert.equal(d.title,e.title);assert.deepEqual(d.desc,[e.desc]);assert.equal(d.ogTitle,e.title);assert.equal(d.ogDesc,e.desc);assert.deepEqual(d.canonical,[root+route]);
    // Cloudflare email obfuscation may rewrite the visible mail link, not the structured data.
    assert.deepEqual(d.schemas,e.schemas);assert.equal(d.schemas.find(x=>x['@type']==='Organization')?.email,email);assert.ok(!d.body.includes(retired),'retired email visible');assert.ok(!placeholder.test(d.body),'placeholder visible');
    assert.deepEqual(d.alt,e.images);assert.ok(d.alt.every(Boolean));assert.ok(d.loaded.every(Boolean),'image decode failure');
    assert.equal(d.headings.filter(x=>x===1).length,1);assert.ok(d.headings.every((x,i)=>i===0||x<=d.headings[i-1]+1),'heading level skip');
    assert.match(d.footer,/原世構科技/);assert.match(d.footer,/53483238/);
    assert.ok(d.scroll<=d.width+2,'horizontal overflow '+d.scroll+' > '+d.width);
    assert.ok(d.links.every(x=>x.text.replace(/[↗→\s]/g,'').length>0||!!x.aria),'non-descriptive CNC link');
    const isHome=route===prefix+'/',isAbout=route===prefix+'/about/',hasSpecs=[prefix+'/manufacturing/',prefix+'/manufacturing/cnc-milling/',prefix+'/manufacturing/cnc-turning/'].includes(route);
    if(isHome){
     let faq=d.schemas.find(x=>x['@type']==='FAQPage');assert.equal(d.faq.length,6);assert.deepEqual(faq.mainEntity.map(x=>({q:x.name,a:x.acceptedAnswer.text})),d.faq);
     const last=page.locator('.faq details').last();await last.locator('summary').click();assert.ok(await last.evaluate(x=>x.open));
    }
    if(isAbout){assert.equal(d.faq.length,1);assert.match(d.faq[0].a,/53483238/);const details=page.locator('.faq details').last();await details.locator('summary').click();assert.ok(await details.evaluate(x=>x.open));}
    if(hasSpecs){assert.ok(d.spec);assert.equal(d.spec.rows.length,4);assert.equal(d.spec.rows[3],e.lastRow,'live revised specification differs from source');assert.ok(!placeholder.test(d.spec.rows[3]));if(!route.includes('cnc-turning'))assert.match(d.spec.rows[3],/1,100 × 600 × 600 mm/);if(!route.includes('cnc-milling')){assert.match(d.spec.rows[3],/1–51 mm/);assert.match(d.spec.rows[3],/1–26 mm/);assert.match(d.spec.rows[3],/1,500 mm/);}assert.match(d.spec.rows[1],/1300\s*×\s*850\s*×\s*600/);assert.match(d.spec.rows[2],/STEP/);assert.ok(d.spec.left>=-1&&d.spec.right<=d.width+1,'spec table overflow');assert.equal(d.spec.layout,'fixed');await page.locator('.seo-specs').scrollIntoViewIfNeeded();await page.screenshot({path:path.join(out,tag+'-'+route.replace(/\//g,'-')+'specs.png')});}
    const mails=d.mail.map(x=>x.href?.startsWith('mailto:')?x.href.slice(7):x.cf?cfDecode(x.cf):x.href?.includes('#')?cfDecode(x.href.split('#')[1]):'').filter(Boolean);
    if(mails.length)assert.ok(mails.every(x=>x===email),'unexpected email '+mails);
    if(route===prefix+'/applications/semiconductor/'||route===prefix+'/contact/'){assert.ok(d.nav.includes(prefix+'/manufacturing/'));assert.ok(d.nav.includes(prefix+'/contact/'));assert.match(d.footer,/原世構科技/);assert.match(d.footer,/53483238/);}
    if(route===prefix+'/contact/'){
     const f=page.locator('form.inquiry-form').first();await f.scrollIntoViewIfNeeded();await page.locator('a.floating').waitFor({state:'hidden'});assert.equal(await f.evaluate(x=>x.checkValidity()),false);
     await f.locator('[name=contact]').fill('QA - DO NOT SEND');await f.locator('[name=email]').fill('invalid-email');await f.locator('[name=requirements]').fill('QA - DO NOT SEND');assert.ok(await f.locator('[name=email]').evaluate(x=>x.validity.typeMismatch));await f.locator('[name=email]').fill('qa@example.com');assert.equal(await f.evaluate(x=>x.checkValidity()),true);
     assert.equal(await f.locator('select[name=type] option').count(),8);
     // No click on submit, no mail sent.
    }
    if(isHome||isAbout){await page.locator('.faq').scrollIntoViewIfNeeded();await page.screenshot({path:path.join(out,tag+'-'+(isHome?'home':'about')+'-faq.png')});}
    if(isHome&&kind==='mobile'){await page.evaluate(()=>window.scrollTo({top:0,behavior:'instant'}));let toggle=page.locator('.menu-toggle');await toggle.click();assert.equal(await toggle.getAttribute('aria-expanded'),'true');await page.keyboard.press('Escape');assert.equal(await toggle.getAttribute('aria-expanded'),'false');}
    return{gtmRequests:tagRequests,gtmQueueCalls:tagState.jsCalls,images:d.alt.length,headings:d.headings.length,faq:d.faq.length,spec:hasSpecs,width:d.width,scroll:d.scroll,canonical:d.canonical[0],title:d.title};
   });
  }
 }finally{await context.close();}
}
(async()=>{const b=await chromium.launch({headless:true});try{
 await Promise.all([verifySource(),extraPages(),infrastructure(),redirects(),...['','/en','/jp'].flatMap(p=>['mobile','desktop'].map(k=>device(b,p,k)))]);
 }finally{await b.close();fs.writeFileSync(path.join(out,'report.json'),JSON.stringify({site:root,source:'4788fb0e9824f1957b63e30634d6c5e0ea7e632b',results},null,2));const failures=results.filter(x=>x.status==='FAIL');console.log('RESULT',results.length,'checks,',failures.length,'failures');if(failures.length)process.exitCode=1;}
})().catch(e=>{console.error(e);process.exitCode=1;});
