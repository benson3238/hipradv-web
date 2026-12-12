(() => {
  const form = document.querySelector('.inquiry-form[data-inquiry-type]');
  const select = form?.querySelector('select[name="type"]');
  if (select && !select.value && Array.from(select.options).some(o => o.value === form.dataset.inquiryType)) {
    select.value = form.dataset.inquiryType;
  }
  const gallery = document.querySelector('.bellows-gallery');
  if (!gallery) return;
  const zoom = gallery.querySelector('.bellows-zoom');
  const main = zoom.querySelector('img');
  const caption = gallery.querySelector('.bellows-caption');
  const counter = gallery.querySelector('.bellows-count');
  const photoNote = gallery.querySelector('.bellows-photo-note');
  const referenceButton = gallery.querySelector('.bellows-reference');
  const warning = gallery.querySelector('.bellows-warning');
  const notes = form?.querySelector('textarea[name="requirements"]');
  const section = form?.closest('#contact');
  const links = Array.from(gallery.querySelectorAll('.bellows-thumbs a'));
  links.forEach((link, index) => {
    link.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.button !== 0) return;
      event.preventDefault();
      const label = link.querySelector('img').alt;
      zoom.href = link.href;
      zoom.setAttribute('aria-label', label + ' — ' + zoom.title);
      main.src = link.href;
      main.alt = label;
      caption.textContent = label;
      if (photoNote) photoNote.textContent = link.dataset.photoNote || '';
      if (warning) warning.textContent = '';
      counter.textContent = (index + 1) + ' / ' + links.length;
      links.forEach(item => item.removeAttribute('aria-current'));
      link.setAttribute('aria-current', 'true');
    });
    link.addEventListener('keydown', event => {
      const step = event.key === 'ArrowLeft' ? -1 : event.key === 'ArrowRight' ? 1 : 0;
      if (!step) return;
      event.preventDefault();
      const next = links[(index + step + links.length) % links.length];
      next.focus();
      next.click();
    });
  });
  // Copy the selected photo's label only; never upload or submit an inquiry.
  if (referenceButton && notes && section) {
    referenceButton.hidden = false;
    const feedback = document.createElement('div');
    feedback.className = 'bellows-reference-feedback';
    feedback.setAttribute('role', 'status');
    section.querySelector('.contact-intro')?.after(feedback);
    notes.addEventListener('input', () => {
      feedback.textContent = '';
      if (warning) warning.textContent = '';
    });
    referenceButton.addEventListener('click', () => {
      if (!notes.isConnected || notes.disabled) return;
      const label = caption.textContent.trim();
      if (!label) return;
      const reference = referenceButton.dataset.reference + label;
      if (!notes.value.split('\n').some(line => line.trim() === reference)) {
        const updated = notes.value + (notes.value && !notes.value.endsWith('\n') ? '\n' : '') + reference;
        if (notes.maxLength > 0 && updated.length > notes.maxLength) {
          if (warning) warning.textContent = referenceButton.dataset.full;
          return;
        }
        notes.value = updated;
        notes.dispatchEvent(new Event('input', {bubbles:true}));
      }
      if (!notes.id) notes.id = 'project-notes';
      const edit = document.createElement('a');
      edit.href = '#' + notes.id;
      edit.textContent = referenceButton.dataset.edit;
      feedback.textContent = referenceButton.dataset.added + label;
      feedback.append(edit);
      if (location.hash !== '#contact') location.hash = 'contact';
      else section.scrollIntoView({block:'start'});
      section.focus({preventScroll:true});
    });
    const observer = new MutationObserver(() => {
      if (notes.isConnected) return;
      referenceButton.hidden = true;
      feedback.remove();
      observer.disconnect();
    });
    observer.observe(form, {childList:true});
  }
})();
