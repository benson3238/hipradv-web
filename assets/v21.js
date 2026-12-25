'use strict';
const toggle=document.querySelector('.menu-toggle');
const nav=document.getElementById('navigation');
if(toggle&&nav){
  const close=()=>{nav.classList.remove('open');toggle.setAttribute('aria-expanded','false');};
  toggle.addEventListener('click',()=>{const open=toggle.getAttribute('aria-expanded')!=='true';nav.classList.toggle('open',open);toggle.setAttribute('aria-expanded',String(open));});
  document.querySelector('.header-quote')?.addEventListener('click',close);
  document.addEventListener('click',event=>{
    if(nav.classList.contains('open') && !event.target.closest('.header')) close();
  });
  nav.addEventListener('click',event=>{if(event.target.closest('a'))close();});
  document.addEventListener('keydown',event=>{if(event.key==='Escape'&&nav.classList.contains('open')){close();toggle.focus();}});
  window.matchMedia('(min-width:1101px)').addEventListener('change',close);
}
document.querySelectorAll('.inquiry-form').forEach(form=>{
  const language=document.documentElement.lang.toLowerCase();
  const types=language.startsWith('ja')
    ? ['ご相談の分野（任意）','お選びください','CNC精密加工','半導体製造装置部品','特注治具','板金加工・溶接','真空用ベローズの購入','ベローズ溶接・ヘリウムリーク試験','サーバー液冷用配管','装置ユニット組立','その他']
    : language.startsWith('en')
      ? ['Service (optional)','Select a service','CNC machining','Semiconductor equipment parts','Custom fixtures','Sheet metal fabrication and welding','Vacuum bellows','Bellows welding and helium leak testing','Server liquid cooling lines','Equipment subassemblies','Other']
      : ['詢價項目（選填）','請選擇詢價項目','CNC 加工','半導體設備零件','客製化治具','鈑金加工與焊接','真空波紋管採購','波紋管焊接與氦氣測漏','伺服器液冷管路','設備半成品組裝','其他'];
  const requirement=form.querySelector('[name="requirements"]');
  if(requirement&&!form.querySelector('[name="type"]')){
    const label=document.createElement('label');
    label.className='full';
    label.append(document.createTextNode(types[0]));
    const select=document.createElement('select');
    select.name='type';
    types.slice(1).forEach((text,index)=>{
      const option=document.createElement('option');
      option.value=index===0?'':text;
      option.textContent=text;
      select.append(option);
    });
    label.append(select);
    requirement.closest('label').before(label);
    if (types.slice(2).includes(form.dataset.inquiryType)) {
      select.value=form.dataset.inquiryType;
    }
  }
});

// The public mailbox stays usable as a mailto link if clipboard access is unavailable.
document.querySelectorAll('.direct-info .copy-email').forEach(button=>{
  const address=button.parentElement.querySelector('a[href^="mailto:"]');
  const feedback=button.parentElement.querySelector('[role="status"]');
  if (!address || !feedback || !navigator.clipboard?.writeText) return;
  button.hidden=false;
  let expire;
  button.addEventListener('click',async ()=>{
    clearTimeout(expire);
    try{
      await navigator.clipboard.writeText(address.textContent.trim());
      feedback.textContent=button.dataset.copied;
    }catch{
      const selection=window.getSelection();
      if(selection){
        const range=document.createRange();
        range.selectNodeContents(address);
        selection.removeAllRanges();
        selection.addRange(range);
      }
      feedback.textContent=button.dataset.fail;
    }
    expire=setTimeout(()=>{feedback.textContent='';},5000);
  });
});

// Count the contact action on this page. Never forward form values or URLs supplied by a visitor.
(() => {
  if (location.origin !== 'https://hipradv.com') return;
  const pages = new Map([
    ['/', 'home'], ['/manufacturing/', 'manufacturing'],
    ['/manufacturing/cnc-turning/', 'cnc_turning'], ['/manufacturing/cnc-milling/', 'cnc_milling'],
    ['/manufacturing/sheet-metal/', 'sheet_metal'], ['/manufacturing/fixtures/', 'fixtures'],
    ['/applications/semiconductor/', 'semiconductor'], ['/applications/bellows/', 'bellows_supply'],
    ['/manufacturing/welding/', 'bellows_welding'], ['/applications/server-liquid-cooling/', 'liquid_cooling'],
    ['/assembly/', 'assembly'], ['/quality/', 'quality'], ['/about/', 'about'], ['/contact/', 'contact'], ['/articles/', 'articles'],
    ['/articles/cnc-machining-cost/', 'article_cost'], ['/articles/machining-drawing-symbols/', 'article_drawing'],
    ['/articles/cnc-machining-tolerance/', 'article_tolerance'], ['/articles/turning-milling-turn-mill/', 'article_turn_mill']
  ]);
  const section = path => pages.get(path.replace(/^\/(en|jp)\//, '/'));
  const current = section(location.pathname);
  if (!current) return;
  const language = location.pathname.startsWith('/jp/') ? 'ja' :
    location.pathname.startsWith('/en/') ? 'en' : 'zh-Hant';
  // If a product led directly to Contact, keep it as the group without storing browsing history.
  let group = current, referrer = '';
  if (document.referrer) {
    try {
      const ref = new URL(document.referrer);
      const previous = ref.origin === location.origin && section(ref.pathname);
      if (previous) {
        referrer = ref.origin + ref.pathname;
        if (current === 'contact') group = previous;
      }
    } catch { /* No usable referrer. */ }
  }
  function count(name, attached) {
    try {
      if (typeof window.gtag !== 'function' || navigator.globalPrivacyControl === true ||
          navigator.doNotTrack === '1' || window.doNotTrack === '1') return;
      const params = {
        send_to: 'G-4VYP1XPHQF',
        page_location: location.origin + location.pathname,
        page_referrer: referrer,
        content_group: group,
        site_language: language
      };
      if (name === 'generate_lead') {
        params.lead_source = 'website';
        params.has_attachment = attached ? 'yes' : 'no';
      }
      window.gtag('event', name, params);
    } catch { /* Analytics must never affect a contact or its receipt. */ }
  }
  document.addEventListener('click', event => {
    if (!event.isTrusted || event.defaultPrevented || event.button !== 0) return;
    const link = event.target.closest?.('a[href]');
    if (!link) return;
    if (link.matches('.line-inquiry') && link.origin === 'https://line.me') count('line_click');
    else if (link.protocol === 'tel:') count('phone_click');
  });
  for (const form of document.querySelectorAll('form.inquiry-form')) {
    form.addEventListener('hiprime:received', event => {
      count('generate_lead', event.detail === true);
    }, { once: true });
  }
})();
