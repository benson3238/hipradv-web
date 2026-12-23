// Only the public Apps Script web app URL belongs here. The recipient is fixed on the server.
(() => {
  'use strict';
  const endpoint = 'https://script.google.com/macros/s/AKfycbxVWPPX8J1JSZgcrjxviMLhNosMI724x9itZmqfECZdUKaZUab8-uunUJ3AvVi70Bw5/exec';
  const lang = document.documentElement.lang.slice(0, 2);
  const copy = {
    zh: {
      sending: '正在送出詢價，請稍候…',
      success: '詢價已送出。請保留詢價編號',
      invalid: '請確認聯絡人、電子信箱及需求說明均已正確填寫。',
      busy: '目前無法寄送。已保留填寫內容，請稍後重試或改用 LINE 聯絡。',
      unknown: '尚未確認寄送結果。請保留此頁，稍後重試或來電確認。'
    },
    en: {
      sending: 'Sending your request…',
      success: 'Request sent. Keep this reference number',
      invalid: 'Check your name, email address and project details.',
      busy: 'We couldn’t send your request. Your entries are still here. Try again later or contact us on LINE.',
      unknown: 'We couldn’t confirm delivery. Keep this page open and retry later, or call us to check.'
    },
    ja: {
      sending: '送信しています。しばらくお待ちください。',
      success: '送信しました。お問い合わせの際はこちらの受付番号をお知らせください。',
      invalid: 'お名前、メールアドレス、お問い合わせ内容をご確認ください。',
      busy: '現在送信できません。入力内容は保持されています。時間をおいて再度お試しいただくか、LINEでご連絡ください。',
      unknown: '送信結果を確認できません。このページを閉じずに、しばらくしてから再度お試しいただくか、お電話でご確認ください。'
    }
  }[lang];
  const configured = /^https:\/\/script\.google\.com\/macros\/s\/[A-Za-z0-9_-]{30,}\/exec$/.test(endpoint);
  const limits = {contact:100, company:150, email:254, phone:50, type:100, requirements:4000};

  for (const form of document.querySelectorAll('form.inquiry-form')) {
    const button = form.querySelector('button[type="submit"]');
    const status = form.querySelector('.rfq [role="status"]');
    let busy = false, sent = false, id = '';
    // Even if an older site script is cached, submitting must never open an email client.
    form.addEventListener('submit', submit, true);
    if (!configured || !copy || !button || !status || !window.fetch ||
        !window.crypto?.getRandomValues || !window.AbortController) continue;

    for (const [key, max] of Object.entries(limits)) {
      const field = form.elements.namedItem(key);
      if (field && field.tagName !== 'SELECT') field.maxLength = max;
    }
    const readyLabel = button.textContent;
    form.addEventListener('input', event => {
      if (busy || sent) return;
      id = '';
      status.textContent = '';
      event.target.setCustomValidity?.('');
    });
    status.textContent = '';
    button.disabled = false;

    async function submit(event) {
      event.preventDefault();
      event.stopImmediatePropagation();
      if (!configured || button?.disabled !== false || busy || sent || !form.reportValidity()) return;
      const data = new FormData(form);
      const payload = {service:'hiprime-inquiry-v1', lang, website:String(data.get('website') || '')};
      for (const key of Object.keys(limits)) payload[key] = String(data.get(key) || '').trim();
      for (const key of ['contact', 'email', 'requirements']) {
        if (!payload[key] || (key === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(payload.email))) {
          const field = form.elements.namedItem(key);
          field.setCustomValidity(copy.invalid);
          field.reportValidity();
          return;
        }
      }
      // Reuse the same ID if the server sent the message but its response was lost.
      if (!id) id = Array.from(crypto.getRandomValues(new Uint8Array(16)), n => n.toString(16).padStart(2, '0')).join('');
      payload.id = id;
      busy = true;
      const active = Array.from(form.elements).filter(el => !el.disabled);
      active.forEach(el => { el.disabled = true; });
      form.setAttribute('aria-busy','true');
      button.textContent = copy.sending;
      status.textContent = '';
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 45000);
      try {
        const response = await fetch(endpoint, {
          method:'POST', headers:{'Content-Type':'text/plain;charset=utf-8'},
          body:JSON.stringify(payload), credentials:'omit', referrerPolicy:'no-referrer', signal:controller.signal
        });
        if (!response.ok) throw Error('Delivery unconfirmed');
        const result = await response.json();
        if (result.ok === true && /^RFQ-[A-F0-9]{20}$/.test(result.ticket)) {
          sent = true;
          const number = document.createElement('strong');
          number.dir = 'ltr';
          number.textContent = result.ticket;
          status.className = 'full rfq-success';
          status.replaceChildren(copy.success, document.createElement('br'), number);
          form.reset();
          form.replaceChildren(status);
          form.dispatchEvent(new CustomEvent('hiprime:received', {detail:false}));
        } else {
          status.textContent = result.code === 'invalid' ? copy.invalid :
            ['busy', 'unavailable'].includes(result.code) ? copy.busy : copy.unknown;
        }
      } catch (error) {
        if (!sent) status.textContent = copy.unknown;
      } finally {
        clearTimeout(timer);
        form.removeAttribute('aria-busy');
        if (!sent) {
          active.forEach(el => { el.disabled = false; });
          button.textContent = readyLabel;
          busy = false;
        }
        status.focus();
      }
    }
  }
})();
