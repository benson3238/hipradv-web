'use strict';
const { chromium }=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs');
const site='https://hipradv.com', routes=Array.from(fs.readFileSync('sitemap.xml','utf8').matchAll(/<loc>https:\/\/hipradv\.com([^<]+)<\/loc>/g),m=>m[1]);
const metrics={anchors:0,pages:0,forms:0,attachments:0,phone:0,line:0,failures:0,retries:0,privacy:0};
const groups=['home','manufacturing','cnc_turning','cnc_milling','sheet_metal','fixtures','semiconductor','bellows_supply','bellows_welding','liquid_cooling','assembly','quality','about','contact'];
const labels=new Map([["/",0],["/manufacturing/",1],["/manufacturing/cnc-turning/",2],["/manufacturing/cnc-milling/",3],["/manufacturing/sheet-metal/",4],["/manufacturing/fixtures/",5],["/applications/semiconductor/",6],["/applications/bellows/",7],["/manufacturing/welding/",8],["/applications/server-liquid-cooling/",9],["/assembly/",10],["/quality/",11],["/about/",12],["/contact/",13]]);
const ticket='RFQ-ABCDEF1234567890ABCD';
const delay=ms=>new Promise(r=>setTimeout(r,ms));
const names=['generate_lead','phone_click','line_click'];
const decode=(raw)=>{
 const u=new URL(raw.url()),q=new URLSearchParams(u.search);
 return (raw.postData()||'').split('\n').map(b=>Object.fromEntries([...q,...new URLSearchParams(b)]));
};
async function run(browser,realTag,paths,live=false){
 const ctx=await browser.newContext({serviceWorkers:'block',viewport:{width:realTag?390:1280,height:900}});
 const page=await ctx.newPage(), hits=[],errors=[],remote=[],tagList=[];
 page.on('pageerror',err=>errors.push(err.name));
 let result='ok',attempts=[],testFiles=false;
 await ctx.route('**/*',async route=>{
   const req=route.request(),u=new URL(req.url());
   if(u.origin===site&&req.method()==='GET'){
     if(req.resourceType()==='image'||req.resourceType()==='font')return route.abort();
     const file=u.pathname.slice(1)+(u.pathname.endsWith('/')?'index.html':'');
     if(!fs.existsSync(file))return route.abort();
     if(live&&(file.endsWith('.html')||file.endsWith('.js'))){
       const res=await route.fetch({maxRedirects:0});
       const body=await res.body();
       if(res.status()!==200)errors.push('HTTP '+file);
       if(file.endsWith('.js')&&!body.equals(fs.readFileSync(file)))errors.push('script mismatch '+file);
       if(file.endsWith('.html')&&!body.toString().includes('/assets/v21.js?v=20261212-rfq1'))errors.push('missing revision '+file);
       if(file.endsWith('.html')&&!file.includes('/quality/')&&!file.startsWith('quality/')&&!body.toString().includes('/assets/inquiry.js?v=20261212-rfq1'))errors.push('missing inquiry revision '+file);
       return route.fulfill({response:res,body});
     }
     return route.fulfill({path:file});
   }
   if(u.hostname==='script.google.com'&&req.method()==='POST'){
     const payload=JSON.parse(req.postData());attempts.push(payload.id);
     if(payload.files.length!==Number(testFiles))errors.push('unexpected file count');
     const data=result==='ok'?{ok:true,ticket}:result==='bad'?{ok:true,ticket:'not-a-ticket'}:{ok:false,code:'invalid'};
     if(result==='lost')return route.abort();
     return route.fulfill({status:200,headers:{'access-control-allow-origin':'*','content-type':'application/json'},body:JSON.stringify(data)});
   }
   if(realTag&&u.hostname==='www.googletagmanager.com'&&req.method()==='GET'&&['/gtm.js','/gtag/js','/gtag/destination'].includes(u.pathname)){
     tagList.push(u.pathname);
     return route.continue();
   }
   if(u.pathname.endsWith('/collect')){
     hits.push(...decode(req));
     return route.fulfill({status:204,headers:{'access-control-allow-origin':'*'}});
   }
   if(req.method()!=='GET')remote.push(u.hostname);
   return route.abort();
 });
 const events=()=>page.evaluate(()=>window.dataLayer.filter(e=>e[0]==='event').map(e=>[e[1],e[2]]));
 async function submit(){
   await page.evaluate(()=>{
    const f=document.querySelector('.inquiry-form');
    f.dispatchEvent(new Event('submit',{cancelable:true,bubbles:true}));
    f.dispatchEvent(new Event('submit',{cancelable:true,bubbles:true}));
   });
   await page.locator('form:not([aria-busy]) [role=status]').waitFor({state:'visible',timeout:3500});
 }
 for (const path of paths){
  const base=path.replace(/^\/(jp|en)\//,'/'),lang=path.startsWith('/jp/')?'ja':path.startsWith('/en/')?'en':'zh-Hant';
  const source=base==='/contact/'?site+'/manufacturing/cnc-milling/':'';
  const url=site+path;
  const res=await page.goto(url,{waitUntil:'load',...(source?{referer:source}:{})});
  assert.equal(res.status(),200);console.log("CHECK",path);
  const group=source?'cnc_milling':groups[labels.get(base)];
  if(realTag)await delay(1400);
  await page.evaluate(()=>{
    document.documentElement.style.scrollBehavior='auto';
    window.addEventListener('click',e=>{if(e.target.closest('a.line-inquiry,a[href^="tel:"]'))e.preventDefault()});
  });
  if(live&&!realTag&&base!=='/quality/'){
   const action=page.locator('a.button[href="#contact"]:visible, a.floating:visible').first();
   if(await action.count()){
     await action.click({timeout:4500});
     await page.waitForURL(url+'#contact',{timeout:2500});
     assert.equal(await page.locator('#contact form.inquiry-form').count(),1);
     metrics.anchors++;
   } else if(base==='/applications/bellows/'||base==='/manufacturing/welding/')throw Error('Missing product CTA');
  }
  const expected=[];
  for(const [selector,key] of [['a.line-inquiry','line'],['a[href^="tel:"]','phone']]){
   const links=page.locator(selector);
   for(let i=0;i<await links.count();i++){
    const l=links.nth(i);
    if(!await l.isVisible())continue;
    await l.click({timeout:4000});
    metrics[key]++;expected.push(key+'_click');
   }
  }
  const form=page.locator('form.inquiry-form');
  if(base!=='/quality/'){
   assert.equal(await form.count(),1);
   const cta=page.locator('a.floating');
   const dest=new URL(await cta.getAttribute('href'),url);
   assert.equal(dest.pathname,path);assert.equal(dest.hash,'#contact');
   await page.locator('button[type=submit]').evaluate(el=>el.click());
   assert.equal(attempts.length,0);
   await page.fill('[name=contact]','MOCK_PRIVATE');
   await page.fill('[name=email]','MOCK_PRIVATE@example.invalid');
   await page.fill('[name=phone]','0000000000');
   await page.fill('textarea[name=requirements]','MOCK_PRIVATE');
   await page.check('input[type=checkbox]');
   testFiles=realTag?lang!=='en':metrics.forms%2===0;
   if(testFiles){
    await page.locator('input[type=file]').setInputFiles({name:'MOCK_PRIVATE.pdf',mimeType:'application/pdf',buffer:Buffer.from('%PDF-1.4\n%%EOF')});
    metrics.attachments++;
   }
   if(base==='/manufacturing/welding/'&&!realTag){
    for (result of ['invalid','bad','lost']){
      await submit();assert.deepEqual((await events()).map(e=>e[0]),expected);
      metrics.failures++;
    }
   }
   result='ok';await submit();await page.locator('.rfq-success').waitFor({timeout:3500});
   const n=attempts.length;
   assert.equal(n,base==='/manufacturing/welding/'&&!realTag?4:1);
   assert.equal(new Set(attempts).size,1);
   if(n>1)metrics.retries++;
   await page.evaluate(()=>document.querySelector('form').dispatchEvent(new Event('submit',{cancelable:true,bubbles:true})));
   assert.equal(attempts.length,n);attempts=[];metrics.forms++;expected.push('generate_lead');
  }
  const ev=await events();
  assert.deepEqual(ev.map(e=>e[0]),expected);
  for(const [name,params] of ev){
   assert.equal(params.content_group,group);assert.equal(params.site_language,lang);assert.equal(params.page_location,url);
   assert.equal(params.send_to,'G-4VYP1XPHQF');
   assert.equal(/DO_NOT_LOG|MOCK_PRIVATE|0000000000|RFQ-|example\.invalid/.test(JSON.stringify(params)),false);
   if(name==='generate_lead')assert.equal(params.has_attachment,testFiles?'yes':'no');
  }
  if(realTag){
    await delay(6200);
    const sent=hits.filter(h=>names.includes(h.en));
    console.log('TAG_TEST',JSON.stringify({scripts:tagList,events:hits.map(h=>h.en),matches:sent.map(h=>[h.en,h['ep.content_group'],h['ep.has_attachment']])}));
    assert.equal(hits.filter(h=>h.en==='page_view').length,1);
    assert.deepEqual(sent.map(h=>h.en).sort(),[...expected].sort());
    for(const hit of sent){
      assert.equal(hit.tid,'G-4VYP1XPHQF');assert.equal(hit.dl,url);
      assert.equal(hit['ep.content_group'],group);
      if(hit.en==='generate_lead')assert.equal(hit['ep.has_attachment'],testFiles?'yes':'no');
    }
    assert.ok(!/MOCK_PRIVATE|RFQ-|example\.invalid/.test(JSON.stringify(hits)));
  } else if(base==='/applications/bellows/'){
   await page.evaluate(()=>Object.defineProperty(navigator,'globalPrivacyControl',{configurable:true,value:true}));
   await page.locator('a.line-inquiry').click({timeout:3500});
   assert.deepEqual((await events()).map(e=>e[0]),expected);metrics.privacy++;
  }
  metrics.pages++;
 }
 assert.deepEqual(remote,[]);assert.deepEqual(errors,[]);
 await ctx.close();
}
(async()=>{
 const browser=await chromium.launch({headless:true});
 try{
  assert.equal(routes.length,42);
  await run(browser,false,routes,true);
  console.log('LIVE_OK',JSON.stringify(metrics));
  await Promise.all(['/manufacturing/welding/','/en/manufacturing/cnc-milling/','/jp/applications/bellows/'].map(path=>run(browser,true,[path],true)));
  console.log('CONTACT_QA_PASS');
 }finally{await browser.close()}
})().catch(e=>{console.error(e.stack);process.exitCode=1});
