// Independent frontend module. No endpoint = leave the approved email form intact.
(() => {
  const endpoint = document.currentScript?.dataset.endpoint || '';
  if (!/^https:\/\/script\.google\.com\/macros\/s\/[A-Za-z0-9_-]{30,}\/exec$/.test(endpoint) ||
      !window.fetch || !window.crypto?.getRandomValues || !window.AbortController) return;
  const lang = document.documentElement.lang.slice(0,2);
  const copy = {
    zh: ['圖面或照片（選填）','最多 3 個檔案，合計 5 MB。機密圖面請先聯絡確認傳送方式。','我有權提供這些資料，同意上元先進為評估及回覆詢價而收存聯絡資料與附件。','送出詢價','送件中，請勿關閉頁面…','已收到詢價，案件編號','請核對聯絡資料、附件格式及大小。','暫時無法確認收件。請保留此頁，稍後重試或來電確認。','重新選擇檔案會取代原本的附件。','清除附件'],
    en: ['Drawings or photos (optional)','Up to 3 files, 5 MB total. Contact us before sending confidential drawings.','I am authorized to share these details and agree that HiPrime may store my contact information and attachments to assess and respond to this inquiry.','Submit inquiry','Sending… Please keep this page open.','Inquiry received. Reference','Check your contact details, file formats and sizes.','Receipt unconfirmed. Keep this page open and retry later, or call us to confirm.','Choosing files again replaces the current selection.','Remove files'],
    ja: ['図面・写真（任意）','合計5 MBまで、最大3件。機密図面は送付前にご相談ください。','情報を提供する権限があり、上元先進が見積りの検討・回答のために連絡先と添付ファイルを保管することに同意します。','見積りを依頼する','送信中です。このページを閉じないでください。','受け付けました。受付番号','連絡先、ファイル形式、容量をご確認ください。','受付を確認できません。このページを閉じずに再度お試しいただくか、お電話でお問い合わせください。','再選択すると添付ファイルが入れ替わります。','添付を解除']
  }[lang];
  if (!copy) return;
  const read = file => new Promise((resolve,reject) => {
    const reader = new FileReader();
    reader.onerror = reader.onabort = () => reject(Error('file'));
    reader.onload = () => resolve({name:file.name,data:reader.result.split(',')[1]});
    reader.readAsDataURL(file);
  });
  for (const form of document.querySelectorAll('form.inquiry-form')) {
    const old = form.querySelector('button[type=submit]')?.closest('.full');
    if (!old) continue;
    const newBox = document.createElement('div');
    newBox.className='full rfq';
    newBox.innerHTML='<label>'+copy[0]+'<input type="file" multiple accept=".pdf,.stp,.step,.dxf,.dwg,.png,.jpg,.jpeg" aria-describedby="rfq-help"></label>'+
      '<p id="rfq-help">PDF · STEP / STP · DXF / DWG · JPG / PNG<br>'+copy[1]+'</p>'+
      '<div hidden class="rfq-list"><ul></ul><p>'+copy[8]+'</p><button type="button">'+copy[9]+'</button></div>'+
      '<label class="rfq-agree"><input type="checkbox" required><span>'+copy[2]+'</span></label>'+
      '<input type="text" hidden name="website" tabindex="-1" autocomplete="off">'+
      '<button type="submit" class="button">'+copy[3]+'</button><p role="status" tabindex="-1"></p>';
    const input=newBox.querySelector('[type=file]'), agree=newBox.querySelector('[type=checkbox]');
    const status=newBox.querySelector('[role=status]');
    const list=newBox.querySelector('.rfq-list');
    const current=()=>Array.from(input.files);
    const valid=files=>files.length<=3 && files.every(f=>f.size>=8 && f.name.length<=160 && /\.(pdf|stp|step|dxf|dwg|png|jpe?g)$/i.test(f.name)) &&
      files.reduce((n,f)=>n+f.size,0)<=5242880;
    input.onchange=()=>{
      const files=current(); list.hidden=!files.length;
      const ul=list.querySelector('ul');ul.textContent='';
      files.forEach(f=>{const li=document.createElement('li');li.textContent=f.name;ul.append(li);});
      input.setCustomValidity(valid(files)?'':copy[6]); status.textContent=input.validationMessage;
    };
    list.querySelector('button').onclick=()=>{input.value='';input.onchange();input.focus();};
    let busy=false, received=false, id='';
    const fieldLimits={contact:100,company:150,email:254,phone:50,requirements:4000};
    for (const k in fieldLimits) if (form.elements[k]) form.elements[k].maxLength=fieldLimits[k];
    form.addEventListener('input',()=>{if(!busy) id='';});
    form.addEventListener('submit',async e=>{
      e.preventDefault();e.stopImmediatePropagation();
      if(busy || received || !form.reportValidity()) return;
      const files=current();
      if(!valid(files)){status.textContent=copy[6];return;}
      const data=new FormData(form);
      if(!id)id=Array.from(crypto.getRandomValues(new Uint8Array(16)),n=>n.toString(16).padStart(2,'0')).join('');
      const payload={id,v:1,lang,agree:agree.checked};
      for(const k of ['contact','email','company','phone','type','requirements','website'])payload[k]=String(data.get(k)||'').trim();
      busy=true;
      const active=Array.from(form.elements).filter(el=>!el.disabled);
      active.forEach(el=>el.disabled=true);
      form.setAttribute('aria-busy','true');status.textContent=copy[4];
      const controller=new AbortController(), timer=setTimeout(()=>controller.abort(),90000);
      try {
        payload.files=await Promise.all(files.map(read));
        const response=await fetch(endpoint,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify(payload),credentials:'omit',referrerPolicy:'no-referrer',signal:controller.signal});
        if(!response.ok) throw Error('response');
        const result=await response.json();
        if(result.ok===true && /^RFQ-[A-F0-9]{20}$/.test(result.ticket)){
          received=true;
          form.reset();form.textContent='';status.className='full rfq-success';
          status.textContent=copy[5]+' '+result.ticket;form.append(status);
          // Notify the site only after a validated server receipt. No request or ticket data.
          try { form.dispatchEvent(new CustomEvent('hiprime:received', {detail:files.length>0})); } catch {}
        }else status.textContent=result.code==='invalid'?copy[6]:copy[7];
      } catch {status.textContent=copy[7];}
      finally {
        clearTimeout(timer);form.removeAttribute('aria-busy');
        active.forEach(el=>el.disabled=false);busy=false;status.focus();
      }
    },true);
    old.replaceWith(newBox);
  }
})();
