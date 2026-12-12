'use strict';
const toggle=document.querySelector('.menu-toggle');
const nav=document.getElementById('navigation');
if(toggle&&nav){
  const close=()=>{nav.classList.remove('open');toggle.setAttribute('aria-expanded','false');};
  toggle.addEventListener('click',()=>{const open=toggle.getAttribute('aria-expanded')!=='true';nav.classList.toggle('open',open);toggle.setAttribute('aria-expanded',String(open));});
  nav.addEventListener('click',event=>{if(event.target.closest('a'))close();});
  document.addEventListener('keydown',event=>{if(event.key==='Escape'&&nav.classList.contains('open')){close();toggle.focus();}});
  window.matchMedia('(min-width:1101px)').addEventListener('change',close);
}
document.querySelectorAll('.inquiry-form').forEach(form=>{
  const language=document.documentElement.lang.toLowerCase();
  const types=language.startsWith('ja')
    ? ['ご相談の種類（任意）','選択してください','CNC加工','半導体製造装置部品','板金・治具','ベローズ溶接','ベローズ購入','サブアッセンブリ','その他']
    : language.startsWith('en')
      ? ['Inquiry type (optional)','Please select','CNC machining','Semiconductor equipment parts','Sheet metal and fixtures','Bellows welding','Bellows supply','Mechanical subassembly','Other']
      : ['需求類型（選填）','請選擇','CNC 加工','半導體設備零件','鈑金與治具','波紋管焊接','波紋管採購','半成品組裝','其他'];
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
    if (/^(en|ja)/.test(language) && types.slice(2).includes(form.dataset.inquiryType)) {
      select.value=form.dataset.inquiryType;
    }
  }
  form.addEventListener('submit',event=>{
    event.preventDefault();
    if(!form.reportValidity())return;
    const data=new FormData(form);
    const names=language.startsWith('ja')
      ? ['お名前','会社名','メールアドレス','電話番号','ご相談の種類','お問い合わせ内容']
      : language.startsWith('en') ? ['Name','Company','Email','Phone','Inquiry type','Project details']
      : ['Contact','Company','Email','Phone','Requirement type','Requirements'];
    const fields=['contact','company','email','phone','type','requirements'].map((key,i)=>[names[i],data.get(key)]);
    const body=fields.map(([name,value])=>`${name}: ${String(value||'').trim()}`).join('\r\n\r\n');
    window.location.href=`mailto:benson@worldwidetw.com?subject=${encodeURIComponent(form.dataset.subject||'Website inquiry')}&body=${encodeURIComponent(body)}`;
  });
});

// Avoid covering inquiry fields or instructions with the duplicate floating CTA.
const floatingInquiry=document.querySelector('a.floating');
const inquirySection=document.querySelector('#contact .inquiry-form')?.closest('#contact');
if(floatingInquiry&&inquirySection&&'IntersectionObserver' in window){
  const inquiryObserver=new IntersectionObserver(([entry])=>{
    floatingInquiry.hidden=entry.isIntersecting;
  });
  inquiryObserver.observe(inquirySection);
}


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
