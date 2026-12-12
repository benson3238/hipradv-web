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
})();
