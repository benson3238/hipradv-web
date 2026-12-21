// Keep inquiries editable. This module never uploads or submits data.
(() => {
  const form = document.querySelector('form.inquiry-form');
  const notes = form?.querySelector('textarea[name="requirements"]');
  const section = form?.closest('#contact');
  if (!section || !notes) return;
  const type = form.querySelector('select[name="type"]');
  if (type && !type.value && form.dataset.inquiryType &&
      Array.from(type.options).some(o => o.value === form.dataset.inquiryType)) {
    type.value = form.dataset.inquiryType;
  }

  const copy = ({
    zh:['需求說明已包含「','」','查看或編輯'],
    en:['Added “','” to your inquiry.','Review or edit'],
    ja:['「','」をお問い合わせ内容に追加しました。','確認・編集']
  })[document.documentElement.lang.slice(0,2)];
  const feedback=document.createElement('div');
  feedback.className='part-feedback';
  feedback.setAttribute('role','status');
  section.querySelector('.contact-intro')?.after(feedback);
  const display = name => {
    if (!copy) return;
    const edit=document.createElement('a');
    if (!notes.id) notes.id='project-notes';
    edit.href='#'+notes.id;
    edit.textContent=copy[2];
    feedback.textContent=copy[0]+name+copy[1];
    feedback.append(edit);
  };
  notes.addEventListener('input',()=>{feedback.textContent='';});
  const go = () => {
    if (location.hash !== '#contact') location.hash = 'contact';
    else section.scrollIntoView({block:'start'});
    section.focus({preventScroll:true});
  };
  for (const button of document.querySelectorAll('.part-use')) {
    const caption = button.closest('figure')?.querySelector('figcaption .part-name');
    if (!caption) continue;
    const reference = button.dataset.reference + caption.textContent.trim().replace(/[：:]$/, "");
    button.hidden = false;
    button.addEventListener('click', () => {
      if (notes.disabled || !notes.isConnected) { go(); return; }
      const lines = notes.value.split('\n');
      if (!lines.some(line => line.trim() === reference)) {
        const updated = notes.value + (notes.value && !notes.value.endsWith('\n') ? '\n' : '') + reference;
        if (notes.maxLength > 0 && updated.length > notes.maxLength) {
          const warning = button.closest('figure').querySelector('.part-warning');
          warning.textContent = button.dataset.full;
          notes.addEventListener('input', () => { warning.textContent = ''; }, {once:true});
          return;
        }
        notes.value = updated;
        notes.dispatchEvent(new Event('input', {bubbles:true}));
      }
      display(caption.textContent.trim().replace(/[：:]$/, ""));
      go();
    });
  }
  const guide=document.querySelector('.part-guide');
  if (guide) guide.hidden=false;
  const success = new MutationObserver(() => {
    if (notes.isConnected) return;
    document.querySelectorAll('.part-use,.part-guide').forEach(el => { el.hidden = true; });
    feedback.remove();
    success.disconnect();
  });
  success.observe(form, {childList:true});
})();
