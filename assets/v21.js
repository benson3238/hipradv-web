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
  form.addEventListener('submit',event=>{
    event.preventDefault();
    if(!form.reportValidity())return;
    const data=new FormData(form);
    const fields=[['Contact',data.get('contact')],['Company',data.get('company')],['Email',data.get('email')],['Phone',data.get('phone')],['Requirements',data.get('requirements')]];
    const body=fields.map(([name,value])=>`${name}: ${String(value||'').trim()}`).join('\r\n\r\n');
    window.location.href=`mailto:benson3238@gmail.com?subject=${encodeURIComponent(form.dataset.subject||'Website inquiry')}&body=${encodeURIComponent(body)}`;
  });
});
