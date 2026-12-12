'use strict';
const { chromium } = require('playwright');
const target = 'https://hipradv.com/';
(async () => {
 const browser = await chromium.launch({headless:true});
 let context;
 try {
  context = await browser.newContext({viewport:{width:1440,height:900},serviceWorkers:'block'});
  const initialCookies=(await context.cookies()).length;
  const page=await context.newPage();
  const requests=[],tagLoads=[],errors=[];
  const requestMap=new Map();
  page.on('request',r=>{
   const u=new URL(r.url());
   if(u.hostname==='www.googletagmanager.com'&&u.pathname==='/gtm.js') {
    tagLoads.push({id:u.searchParams.get('id'),status:null});
    requestMap.set(r,tagLoads.at(-1));
   }
   if(/(?:^|\.)google-analytics\.com$/.test(u.hostname)&&/\/(?:g|j)?\/?collect\/?$/.test(u.pathname)) {
    const query=u.searchParams;
    const body=r.postData()||'';
    const eventLines=body?body.split('\n'):[null];
    const events=eventLines.map(line=>{
     const p=new URLSearchParams(line||'');
     const v=k=>p.get(k)||query.get(k);
     return {measurementId:v('tid'),event:v('en'),pageLocation:v('dl')?new URL(v('dl')).origin+new URL(v('dl')).pathname:null};
    });
    const row={endpoint:u.hostname+u.pathname,events,status:null};
    requests.push(row);requestMap.set(r,row);
   }
  });
  page.on('response',r=>{const row=requestMap.get(r.request());if(row)row.status=r.status();});
  page.on('requestfailed',r=>{const row=requestMap.get(r);if(row)row.failure=r.failure()?.errorText||'failed';});
  page.on('pageerror',e=>errors.push(String(e.message).slice(0,200)));
  const started=new Date().toISOString();
  const response=await page.goto(target,{waitUntil:'domcontentloaded',timeout:30000});
  await page.waitForTimeout(15000);
  const state=await page.evaluate(()=>({location:location.origin+location.pathname,tagElements:[...document.scripts].filter(s=>s.src.includes('googletagmanager.com/gtm.js')).length,queueExists:Array.isArray(window.dataLayer),eventNames:(window.dataLayer||[]).map(x=>x?.event||((x?.[0]==='event')?x[1]:x?.[0])).filter(v=>typeof v==='string')}));
  const ended=new Date().toISOString();
  const views=requests.flatMap(r=>r.events.map(e=>({...e,http:r.status,failure:r.failure||null}))).filter(e=>e.event==='page_view');
  const result={started,ended,initialCookies,navigations:1,http:response?.status(),state,tagLoads,analyticsRequests:requests,pageViews:views,pageViewCount:views.length,successfulPageViewCount:views.filter(v=>v.http>=200&&v.http<300).length,pageErrors:errors.length};
  console.log('GA4_SINGLE_VISIT_RESULT '+JSON.stringify(result));
 } finally {if(context)await context.close();await browser.close();}
})().catch(e=>{console.error('GA4_SINGLE_VISIT_ERROR '+String(e.message||e));process.exitCode=1;});
