'use strict';
const { chromium } = require('playwright');
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const root = 'https://hipradv.com';
const output = path.resolve('qa-results');
fs.mkdirSync(output, { recursive: true });
const results = [];
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));
async function check(label, fn) {
  try {
    const details = await fn();
    const item = { label, status: 'PASS', details: details ?? null };
    results.push(item); console.log('PASS', label, JSON.stringify(item.details));
    return true;
  } catch (error) {
    results.push({ label, status: 'FAIL', details: String(error.message || error) });
    console.error('FAIL', label, error.message || error);
    return false;
  }
}
async function open(page, route) {
  const response = await page.goto(root + route, { waitUntil: 'domcontentloaded', timeout: 25000 });
  assert.equal(response?.status(), 200);
  await page.locator('main').waitFor({ state: 'visible', timeout: 10000 });
  await page.evaluate(() => document.fonts.ready);
  const images = await page.evaluate(async () => {
    const all = [...document.images];
    all.forEach(img => img.loading = 'eager');
    return Promise.all(all.map(async img => {
      try { await img.decode(); return {src:img.currentSrc||img.src, ok:img.naturalWidth>0}; }
      catch { return {src:img.currentSrc||img.src, ok:false}; }
    }));
  });
  assert.deepEqual(images.filter(img=>!img.ok), [], 'Image decode failures');
  return images.length;
}
async function screenshot(page, name, fullPage = false) {
  await page.screenshot({ path: path.join(output, name + '.png'), fullPage, timeout: 20000 });
}
(async () => {
 const browser = await chromium.launch({ headless: true });
 try {
  for (const [lang, prefix] of [['zh',''], ['en','/en'], ['ja','/jp']]) {
   for (const [device, viewport] of [['mobile',{width:390,height:844}],['desktop',{width:1440,height:900}]]) {
    const tag = lang + '-' + device;
    const context = await browser.newContext({viewport, isMobile:device==='mobile', hasTouch:device==='mobile', deviceScaleFactor:1});
    const page = await context.newPage();
    page.setDefaultTimeout(8000);
    await check(tag+' homepage layout and navigation', async () => {
      await open(page, prefix+'/');
      const floating = page.locator('a.floating');
      await floating.waitFor({state:'visible'});
      await screenshot(page, tag+'-home');
      await page.locator('#contact').scrollIntoViewIfNeeded();
      await floating.waitFor({state:'hidden'});
      await page.evaluate(()=>window.scrollTo({top:0,behavior:'instant'}));
      await floating.waitFor({state:'visible'});
      const sizes = await page.evaluate(() => ({ width: document.documentElement.clientWidth, scroll: document.documentElement.scrollWidth }));
      assert.ok(sizes.scroll <= sizes.width + 2, 'Horizontal overflow '+JSON.stringify(sizes));
      const nav = page.locator('#navigation');
      const toggle = page.locator('.menu-toggle');
      if(device==='mobile'){
        await toggle.click(); assert.equal(await toggle.getAttribute('aria-expanded'),'true'); assert.ok(await nav.isVisible());
        await screenshot(page, tag+'-menu');
        await page.keyboard.press('Escape'); assert.equal(await toggle.getAttribute('aria-expanded'),'false'); assert.ok(!(await nav.isVisible()));
        await toggle.click(); await nav.locator('a[href="'+prefix+'/manufacturing/"]').click();
        await page.waitForURL('**'+prefix+'/manufacturing/');
        assert.ok(await page.locator('h1').isVisible());
        assert.equal(await page.locator('.menu-toggle').getAttribute('aria-expanded'),'false');
      } else {
        assert.ok(await nav.isVisible()); assert.ok(!(await toggle.isVisible()));
        await nav.locator('a[href="'+prefix+'/manufacturing/"]').click();
        await page.waitForURL('**'+prefix+'/manufacturing/');
        assert.ok(await page.locator('h1').isVisible());
      }
      return sizes;
    });
    await check(tag+' contact page native validation and form', async () => {
      await open(page,prefix+'/contact/');
      const f = page.locator('form.inquiry-form').first();
      await f.scrollIntoViewIfNeeded();
      await page.locator('a.floating').waitFor({state:'hidden'});
      await screenshot(page,tag+'-contact');
      assert.equal(await f.locator('select[name=type] option').count(),8);
      assert.equal(await f.evaluate(el => el.checkValidity()),false);
      await f.locator('[name=contact]').fill('QA TEST - DO NOT SEND');
      await f.locator('[name=email]').fill('invalid-email');
      await f.locator('[name=requirements]').fill('QA 測試 + & # ?');
      assert.equal(await f.locator('[name=email]').evaluate(el=>el.validity.typeMismatch),true);
      await f.locator('[name=email]').fill('qa@example.com');
      assert.equal(await f.evaluate(el => el.checkValidity()),true);
      assert.ok(await page.locator('a[href="mailto:benson3238@gmail.com"]').first().isVisible());
      const qr = page.locator('img[src$="line-qr.png"]').first();
      await qr.scrollIntoViewIfNeeded();
      await qr.evaluate(img=>img.decode());
      assert.ok(await qr.evaluate(img=>img.naturalWidth>0));
      // Verify native field handling without submitting an inquiry or starting a mail client.
      return { valid: true, invalidEmailBlocked:true, options:8, recipient:'configured existing Gmail', qrLoaded:true, submission:'not sent' };
    });
    await check(tag+' product image actual popup', async () => {
      await open(page,prefix+'/manufacturing/cnc-milling/');
      const gallery = page.locator('.gallery-photo').first();
      const href = await gallery.getAttribute('href'); assert.ok(href);
      const img = gallery.locator('img');
      await gallery.scrollIntoViewIfNeeded(); await img.evaluate(el=>el.decode());
      await screenshot(page,tag+'-gallery');
      const [popup] = await Promise.all([page.waitForEvent('popup'), gallery.click()]);
      await popup.waitForLoadState('domcontentloaded');
      assert.equal(new URL(popup.url()).pathname,new URL(href,root).pathname);
      assert.ok(await popup.locator('img').first().evaluate(el=>el.naturalWidth>0));
      await popup.close();
      return { href };
    });
    const remaining = ['/about/','/manufacturing/','/manufacturing/cnc-turning/','/manufacturing/sheet-metal/','/manufacturing/fixtures/','/manufacturing/welding/','/applications/semiconductor/','/applications/bellows/','/applications/server-liquid-cooling/','/assembly/','/quality/'];
    for(const route of remaining){
      const slug=route.split('/').filter(Boolean).join('-');
      await check(tag+' '+route+' full-page layout and image decode', async()=>{
        const imageCount=await open(page,prefix+route);
        const sizes=await page.evaluate(()=>({width:document.documentElement.clientWidth,scroll:document.documentElement.scrollWidth}));
        assert.ok(sizes.scroll<=sizes.width+2,'Horizontal overflow '+JSON.stringify(sizes));
        const gallery=page.locator('.gallery-photo, .story-image-link');
        const count=await gallery.count();
        if(count>0){
          const link=gallery.first(), href=await link.getAttribute('href');
          await link.scrollIntoViewIfNeeded();
          const [popup]=await Promise.all([page.waitForEvent('popup'),link.click()]);
          try {
            await popup.waitForLoadState('domcontentloaded');
            assert.equal(new URL(popup.url()).pathname,new URL(href,root).pathname);
            assert.ok(await popup.locator('img').first().evaluate(async el=>{await el.decode();return el.naturalWidth>0;}));
          } finally {await popup.close();}
        }
        if(device==='mobile'&&['/about/','/quality/','/applications/server-liquid-cooling/'].includes(route)){
          await page.evaluate(()=>window.scrollTo({top:0,behavior:'instant'}));
          await screenshot(page,tag+'-'+slug);
        }
        return {images:imageCount,galleryLinks:count,firstPopupChecked:count>0,...sizes};
      });
    }
    await context.close();
   }
  }
 } finally {
  await browser.close();
  fs.writeFileSync(path.join(output,'report.json'),JSON.stringify({site:root,results},null,2));
  const failures = results.filter(x=>x.status==='FAIL');
  console.log('RESULT',results.length,'checks,',failures.length,'failures');
  if(failures.length)process.exitCode=1;
 }
})().catch(error=>{console.error(error);process.exitCode=1;});
