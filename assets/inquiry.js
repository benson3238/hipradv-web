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
  const text = {
    "zh": {
      "choose": "選擇圖面或照片",
      "more": "加入其他檔案",
      "error": "無法加入這批檔案。請重新選擇，或略過這次選取。",
      "size": "檔案合計超過 5 MB，請改選較小的檔案。",
      "count": "最多可附 3 個檔案，請減少數量。",
      "invalid": "請檢查檔案格式、檔名或內容，移除空白檔案後再試。",
      "unique": "檔名重複，請改名後再加入。",
      "remove": "移除",
      "read": "無法讀取附件。請重新選擇檔案。",
      "receipt": "隨信寄出的附件數量"
    },
    "en": {
      "choose": "Choose drawings or photos",
      "more": "Add files",
      "error": "These files were not added. Choose again or discard this selection.",
      "size": "The files exceed 5 MB in total. Choose smaller files.",
      "count": "You can attach up to 3 files.",
      "invalid": "Check the file names, formats and contents. Remove any empty files.",
      "unique": "Two files have the same name. Rename one before adding it.",
      "remove": "Remove",
      "read": "We couldn’t read an attachment. Please select the files again.",
      "receipt": "Attachments sent"
    },
    "ja": {
      "choose": "図面・写真を選ぶ",
      "more": "ファイルを追加",
      "error": "追加できませんでした。選び直すか、今回の選択を取り消してください。",
      "size": "合計5 MBを超えています。ファイルのサイズを小さくしてください。",
      "count": "添付できるファイルは3件までです。",
      "invalid": "ファイル名、形式、内容をご確認ください。空のファイルは添付できません。",
      "unique": "同じファイル名があります。名前を変更してから追加してください。",
      "remove": "削除",
      "read": "ファイルを読み込めませんでした。もう一度選択してください。",
      "receipt": "送信したファイル数"
    }
  }[lang];

  const allowed = ['pdf', 'step', 'stp', 'dxf', 'dwg', 'jpg', 'jpeg', 'png'];
  const maxBytes = 5 * 1024 * 1024;
  function fileProblem(files) {
    if (files.length > 3) return text.count;
    const seen = new Set();
    let total = 0;
    for (const {name, size} of files) {
      const key = name.toLowerCase();
      if (size < 8 || name.length > 150 || name.trim() !== name || name.startsWith('.') ||
          !key.includes('.') || !allowed.includes(key.split('.').pop()) ||
          /[\\/:*?"<>|\x00-\x1f\x7f\u2028\u2029\u202a-\u202e\u2066-\u2069]/.test(name) ||
          /\.(?:exe|bat|cmd|js|vbs|ps1|scr|msi|lnk|hta|html?|svg|com|zip)\./i.test(name)) return text.invalid;
      if (seen.has(key)) return text.unique;
      seen.add(key);
      total += size;
    }
    return total > maxBytes ? text.size : '';
  }

  function encodeFile(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = reader.onabort = () => reject(Error('file'));
      reader.onload = () => {
        const data = reader.result.split(',')[1];
        if (!data) return reject(Error('file'));
        resolve({name:file.name, data});
      };
      reader.readAsDataURL(file);
    });
  }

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
    const panel = form.querySelector('.rfq-files');
    const files = [];
    let selectionError = '';
    if (panel && window.FileReader) {
      // Only enable selection after the direct submission handler is ready.
      const picker = document.createElement('input');
      picker.type = 'file';
      picker.multiple = true;
      picker.accept = allowed.map(ext => '.' + ext).join(',');
      picker.hidden = true;
      panel.append(picker);
      const choose = panel.querySelector('.rfq-choose');
      const label = choose.querySelector('span');
      const list = panel.querySelector('ul');
      const warning = panel.querySelector('[role="alert"]');
      const discard = panel.querySelector('.rfq-discard');

      function renderFiles(problem = '') {
        selectionError = problem;
        warning.textContent = problem ? problem + ' ' + text.error : '';
        discard.hidden = !problem;
        label.textContent = files.length ? text.more : text.choose;
        choose.disabled = files.length >= 3;
        list.replaceChildren();
        files.forEach((file, i) => {
          const li = document.createElement('li');
          const info = document.createElement('span');
          const name = document.createElement('bdi');
          name.textContent = file.name;
          info.append(name, ' · ' + Math.ceil(file.size / 1024) + ' KB');
          const remove = document.createElement('button');
          remove.type = 'button';
          remove.textContent = text.remove;
          remove.setAttribute('aria-label', text.remove + ' ' + file.name);
          remove.addEventListener('click', () => {
            if (busy) return;
            files.splice(i, 1);
            id = '';
            status.textContent = '';
            renderFiles();
            choose.focus();
          });
          li.append(info, remove);
          list.append(li);
        });
      }

      choose.addEventListener('click', () => picker.click());
      discard.addEventListener('click', () => { renderFiles(); choose.focus(); });
      picker.addEventListener('change', () => {
        if (busy || !picker.files.length) return;
        const incoming = Array.from(picker.files);
        picker.value = '';
        const problem = fileProblem(files.concat(incoming));
        if (!problem) {
          files.push(...incoming);
          id = '';
        }
        status.textContent = '';
        renderFiles(problem);
      });
      panel.hidden = false;
      choose.disabled = false;
    }

    const readyLabel = button.textContent;
    form.addEventListener('input', event => {
      if (busy || sent || event.target.type === 'file') return;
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
      if (selectionError) {
        panel.querySelector('.rfq-discard').focus();
        return;
      }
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
      const timer = setTimeout(() => controller.abort(), files.length ? 105000 : 45000);
      try {
        if (files.length) {
          try {
            payload.files = await Promise.all(files.map(encodeFile));
          } catch (error) {
            status.textContent = text.read;
            return;
          }
        }
        const response = await fetch(endpoint, {
          method:'POST', headers:{'Content-Type':'text/plain;charset=utf-8'},
          body:JSON.stringify(payload), credentials:'omit', referrerPolicy:'no-referrer', signal:controller.signal
        });
        if (!response.ok) throw Error('Delivery unconfirmed');
        const result = await response.json();
        const countMatches = result.fileCount === files.length ||
          (!files.length && result.fileCount === undefined);
        if (result.ok === true && countMatches && /^RFQ-[A-F0-9]{20}$/.test(result.ticket)) {
          sent = true;
          const number = document.createElement('strong');
          number.dir = 'ltr';
          number.textContent = result.ticket;
          status.className = 'full rfq-success';
          status.replaceChildren(copy.success, document.createElement('br'), number);
          if (files.length) {
            status.append(document.createElement('br'), text.receipt + ' ' + files.length);
          }
          form.reset();
          form.replaceChildren(status);
          form.dispatchEvent(new CustomEvent('hiprime:received', {detail:files.length > 0}));
        } else {
          status.textContent = result.code === 'invalid_files' ? text.invalid :
            result.code === 'invalid' ? copy.invalid :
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
