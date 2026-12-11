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
      ? ['Requirement type (optional)','Please select','CNC machining','Semiconductor equipment parts','Sheet metal and fixtures','Bellows welding','Bellows supply','Mechanical subassembly','Other']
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
  }
  form.addEventListener('submit',event=>{
    event.preventDefault();
    if(!form.reportValidity())return;
    const data=new FormData(form);
    const fields=[['Contact',data.get('contact')],['Company',data.get('company')],['Email',data.get('email')],['Phone',data.get('phone')],['Requirement type',data.get('type')],['Requirements',data.get('requirements')]];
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
