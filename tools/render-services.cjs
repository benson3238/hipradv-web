// Run from the repository root. Regenerate the public HTML in place; no runtime fetches.
const fs = require('node:fs');
const assert = require('node:assert/strict');
const services = require('./services.cjs');
const keys = Object.keys(services);
// --check verifies committed markup without writing any pages.
const checkOnly = process.argv.includes('--check');
const output = new Map();

// Match verified photos by file, so a change in carousel order never swaps captions.
const supplyPhotos = {
  'bellows-welding-20261211-03.webp': [
    '圖中是五種口徑的 KF 法蘭。請依設備端的規格選擇公稱口徑，並註明是否需要夾環和中心圈。',
    'Match the nominal flange size to the port on your equipment. Let us know if you also need clamps or centering rings.',
    '写真の5種類のフランジには、それぞれ呼び径が刻印されています。装置側のポートに合う呼び径と、クランプやセンターリングの要否をお知らせください。'
  ],
  'bellows-welding-20261211-02.webp': [
    '兩端直管段的長度會影響安裝。請分別標出左右兩端的直管長度、波紋段長度和安裝總長。使用時若會伸縮，也請標出最短和最長尺寸。',
    'Specify the length of the corrugated section, the straight length at each end and the overall installed length. If the bellows expands or contracts in service, include the full range of travel.',
    '両端の直管部と中央の蛇腹部は、それぞれの長さを図面に明記してください。取付時の全長と、伸縮させる場合は使用時の最短・最長寸法もお知らせください。'
  ],
  'bellows-welding-20261211-04.webp': [
    '同樣標示管徑，可能指內徑，也可能指外徑。請在尺寸旁註明內徑（ID）或外徑（OD），並標出直管端尺寸、配合方式和公差。',
    'Mark each diameter as ID or OD. Specify the dimensions, fit and tolerances for both tube ends.',
    '直管部の口径を比較した写真です。図面には内径・外径の別を明記し、両端の寸法、公差、相手部品とのはめあいをご指定ください。'
  ],
  'bellows-welding-20261211-06.webp': [
    '圖中兩端都留有直管段。請標明各端的外徑、直管段長度和管端加工要求。不同規格請分開列出材質、尺寸和數量。',
    'The straight sections are visible at both ends. Specify the outside diameter, straight length and end preparation at each end. List the material, dimensions and quantity for each configuration.',
    '両端の直管部について、それぞれ外径、長さ、端部の加工内容をご指定ください。複数の仕様がある場合は、材質、寸法、本数を品目ごとにお知らせください。'
  ]
};
const related = {
  'manufacturing/sheet-metal': ['manufacturing/welding','applications/semiconductor'],
  'manufacturing/fixtures': ['manufacturing/sheet-metal'],
  'applications/bellows': ['applications/semiconductor','manufacturing/welding'],
  'manufacturing/welding': ['applications/semiconductor','assembly']
};
const escape = s => s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const block = (id,html) => '<!-- services:'+id+' -->\n'+html+'\n<!-- /services:'+id+' -->';
const schema = obj => '<script type="application/ld+json">'+JSON.stringify(obj).replaceAll('<','\\u003c')+'</script>';
for(const [lang,root] of ['/', '/en/', '/jp/'].entries()){
  const t = (...versions) => versions[lang];
  const file = key => (root+(key?key+'/':'')+'index.html').slice(1);
  const read = key => fs.readFileSync(file(key),'utf8');
  const faq = key => services[key].map(line=>{
    const fields = line.split('|');
    assert.equal(fields.length,6);
    return fields.slice(lang*2,lang*2+2);
  });
  const office = t(
    {streetAddress:'中正二街586號', addressLocality:'台南市永康區'},
    {streetAddress:'No. 586, Zhongzheng 2nd St.', addressLocality:'Yongkang Dist., Tainan City'},
    {streetAddress:'中正二街586号', addressLocality:'台南市永康区'}
  );
  // Retain the legal name and every existing alias. Use only names already
  // published by the site, including the short brand on Japanese pages.
  const alias = t(null, 'HiPrime Advanced Co., Ltd.', '上元先進');
  function businessSchema(tag, raw) {
    const data = JSON.parse(raw);
    if (data['@id'] !== 'https://hipradv.com/#organization') return tag;
    data['@type'] = [...new Set([data['@type']].flat().concat('LocalBusiness'))];
    Object.assign(data.address, office);
    if (alias) data.alternateName = [...new Set([alias].concat(data.alternateName || []))];
    return schema(data);
  }
  const names = Object.fromEntries(keys.map(key=>[key,read(key).match(/<h1[^>]*>(.*?)<\/h1>/)[1]]));
  names['manufacturing/sheet-metal']=t('鈑金加工與焊接','Sheet metal fabrication and assembly','板金加工・溶接');
  names['applications/bellows']=t('真空波紋管與法蘭供應','Stainless steel vacuum bellows and flanges','真空用ベローズ・フランジ');
  const email=t('請用 Email 寄送圖面或照片，並附上材質、數量與希望交期。','Email us your drawings or photos as attachments.','図面や写真はメールに添付してお送りください。');
  const sheetIntro=t(
    '我們依圖製作機台外罩、鈑金機箱、機架和不鏽鋼層架。從折彎、焊接到烤漆和組裝，可由上元統一報價並安排協力廠配合。還沒有展開圖，也可以先用成品圖詢價。',
    'We fabricate custom sheet metal enclosures, chassis, machine frames and stainless steel racks in Taiwan. We coordinate bending, welding, finishing and assembly with our partner shops. Send a finished-part drawing, material grade, sheet thickness and quantity.',
    '装置用の板金筐体やカバー、架台、ステンレス棚を製作します。完成図をもとに、協力会社と連携して曲げ加工、溶接、表面処理、組立まで手配します。お見積もりの際は、図番ごとに材質、板厚、数量をお知らせください。'
  );
  for(const key of ['', ...keys,'quality','about','contact']){
    const source=read(key).replace(/\r\n/g,'\n');
    const mailto=source.match(/<a href="(mailto:[^"]+)"/)?.[1];
    let html=!key ? source : source.replace(/<!-- services:([\w-]+) -->[\s\S]*?<!-- \/services:\1 -->/g,'');
    if(['manufacturing','manufacturing/cnc-turning','manufacturing/cnc-milling','applications/bellows','manufacturing/welding'].includes(key)){
      const stylesheet=source.match(/href="(\/assets\/service-content\.css(?:\?v=[\w-]+)?)"/)?.[1] || '/assets/service-content.css';
      html=html.replace(/(?=<link rel="stylesheet" href="\/assets\/responsive\.css|<\/head>)/,block('styles','<link rel="stylesheet" href="'+stylesheet+'">'));
    }
    if(html.includes('class="inquiry-form"')){
      assert(mailto, 'No direct email link in '+file(key));
      // Native mailto fallback avoids a GET containing form fields if JS is unavailable.
      html=html.replace(/<form class="inquiry-form"(?= data-)/,
        '<form class="inquiry-form" action="'+mailto+'" method="post" enctype="text/plain"')
        .replace('使用 Email 傳送 ↗','開啟詢價郵件 ↗')
        .replace('點擊後開啟您的郵件程式；圖檔可在郵件中附上。','按下按鈕會開啟郵件草稿。請在郵件裡附上圖檔，確認內容後再寄出。');
    }
    // Keep v21.js mailto handling and the existing direct mail link. Disable the optional upload UI.
    html=html.replace(/<script[^>]*src="\/assets\/inquiry\.js[^>]*><\/script>/g,'')
      .replace(/<tr><th scope="row">(?:線上傳圖|Online attachments|添付ファイル|圖面寄送|寄送圖面|Sending drawings|図面の送付)<\/th><td>.*?<\/td><\/tr>/g,()=>{
        assert(mailto, file(key));
        const label=t('Email','Email us','メール');
        const link='<a class="drawing-email" href="'+mailto+'">'+label+'</a>';
        return '<tr><th scope="row">'+t('寄送圖面','Sending drawings','図面の送付')+'</th><td>'+email.replace(label,link)+'</td></tr>';
      })
      .replaceAll('You can attach drawings or photos to your request.',email)
      .replaceAll('図面や写真は下のフォームに添付できます。',email)
      .replaceAll('加工詢價與圖面上傳','加工詢價與圖面寄送')
      .replaceAll('可上傳圖面與照片並註明','請以 Email 附上圖面與照片，並註明')
      .replace(/(<p [^>]*id="assembly-bom"[^>]*>).*?<\/p>/,'$1'+t('請列出自備的零件和要委託上元處理的項目。開啟郵件程式後，可直接附上 BOM。','List the parts you’ll supply and the work you need. Attach your BOM to the email draft.','ご支給品と当社に依頼する作業をご記入ください。部品表はメールソフトが開いてから添付してください。')+'</p>')
      .replace(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g, businessSchema)
      .replaceAll('class="bellows-count">','class="bellows-count" aria-hidden="true">')
      .replace(/(<span class="part-name">[^<]+?)(?:：|: )?<\/span>/g,'$1'+t('：',': ','：')+'</span>');
    // Each homepage now has its own editorial copy, inline links and phrase boundaries.
    if(key==='manufacturing/sheet-metal'||key==='applications/bellows'){
      // Retain the phrase boundaries used for narrow headings when the title is current.
      html=html.replace(/(<h1[^>]*>)(.*?)<\/h1>/,(full,open,title)=>
        title.replace(/<span class="tech-group">|<\/span>/g,'')===names[key] ? full : open+names[key]+'</h1>');
    }
    if(key==='manufacturing/sheet-metal'){
      html=html.replace(/(<h1 id="part-title">.*?<\/h1>)<p>.*?<\/p>/,'$1<p>'+sheetIntro+'</p>')
        .replaceAll('鈑金製作與焊接',names[key]);
    }
    if(key==='applications/bellows'){
      const seen = new Set();
      html=html.replace(/data-photo-note="[^"]+"(?=><img src="\/images\/([^"]+)")/g,(attr,src)=>{
        if(!Object.hasOwn(supplyPhotos,src)) return attr;
        seen.add(src);
        return 'data-photo-note="'+escape(supplyPhotos[src][lang]).replaceAll('"','&quot;')+'"';
      });
      assert.equal(seen.size,Object.keys(supplyPhotos).length,'Recheck the bellows gallery '+file(key));
      html=html.replace('"name":"Vacuum bellows and flanges","item":','"name":"'+names[key]+'","item":');
      const title=t('不鏽鋼真空波紋管與法蘭｜KF、CF、ISO 規格｜上元先進','Stainless Steel Vacuum Bellows | KF, CF and ISO Flanges | HiPrime','真空用ベローズとKF・CF・ISOフランジ｜上元先進');
      html=html.replace(/<title>.*?<\/title>/,'<title>'+title+'</title>').replace(/(property="og:title" content=")[^"]+"/,'$1'+title+'"');
      const photos=[...html.matchAll(/data-photo-note="([^"]+)"><img [^>]*alt="([^"]+)"/g)];
      assert.equal(photos.length,5);
      const list=photos.map(([,note,label])=>'<li><strong>'+label+t('：',' — ','')+'</strong> '+note+'</li>').join('\n');
      html=html.replace(/(<div class="bellows-thumbs".*?<\/div>)/,'$1'+block('photos','<details class="photo-notes"><summary>'+t('一次查看 5 張照片的尺寸說明','See sizing notes for all five photos','写真別の確認事項を見る')+'</summary><ol>'+list+'</ol></details>'));
    }
    if(key==='manufacturing/welding'){
      const title=t('氬焊和雷射焊接怎麼選？','When to use TIG or laser welding for bellows','TIG溶接とレーザー溶接の使い分け');
      const body=t('接頭需要填料或焊接時需要手動控制熔池，可先考慮氬焊。兩側接合面能緊密對合、又要減少局部熱變形時，可評估雷射焊接。實際工法還要看材質、壁厚、接頭間隙和氣密要求。','TIG lets the welder add filler metal and control the weld pool by hand. Laser welding can limit local distortion when the joint fits closely. We check the material, wall thickness, joint gap and sealing requirements before selecting a process.','溶加材が必要な場合や、溶融池の状態を見ながら手作業で溶接する場合は、TIG溶接が適しています。接合面を精度よく突き合わせることができ、熱による局所的な変形を抑えたい場合は、レーザー溶接を検討します。材質や肉厚、継手のすきま、必要な気密性を確認して溶接方法を選びます。');
      html=html.replace('<div class="bellows-choose">','<div class="bellows-choose">'+block('selection','<h2>'+title+'</h2><p>'+body+'</p>'));
    }
    if(related[key]){
      html=html.replace(/<nav class="service-paths".*?<\/nav>/,nav=>{
        const extra=related[key].filter(dest=>!nav.includes('href="'+root+dest+'/"')).map(dest=>'<li><a href="'+root+dest+'/">'+names[dest]+' <span aria-hidden="true">→</span></a></li>');
        return nav.replace('</ul>',extra.join('')+'</ul>');
      });
    }
    if(services[key]){
      const items=faq(key);
      const data={'@context':'https://schema.org','@type':'FAQPage',mainEntity:items.map(([name,text])=>({'@type':'Question',name,acceptedAnswer:{'@type':'Answer',text}}))};
      const content=items.map(([q,a])=>'<details><summary>'+escape(q)+'</summary><p>'+escape(a)+'</p></details>').join('\n');
      const title=t('常見問題','Frequently asked questions','よくあるご質問');
      html=html.replace(/<section [^>]*id="contact"[^>]*>/,tag=>block('faq','<section class="section faq"><div class="wrap narrow"><div class="section-heading"><h2>'+title+'</h2></div>\n'+content+'\n</div></section>\n'+schema(data))+tag);
    }
    // Treat missing or duplicated template slots as errors, even when a partial replacement succeeded.
    const jsonLd=[...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map(m=>JSON.parse(m[1]));
    const businesses=jsonLd.filter(record=>[record['@type']].flat().includes('LocalBusiness'));
    assert.equal(businesses.length,1,file(key));
    const company=businesses[0];
    assert(company.name==='上元先進股份有限公司' && company.taxID==='53483238' && company.telephone==='+88662316589',file(key));
    for(const [field,value] of Object.entries(office)) assert.equal(company.address[field],value,file(key));
    if(alias) assert(company.alternateName.includes(alias),file(key));
    assert(!/data-endpoint|上傳|upload|アップロード|フォームに添付|<input[^>]*type="file"/i.test(html),file(key));
    if(services[key]){
      const faqNodes=jsonLd.filter(x=>x['@type']==='FAQPage');
      assert.equal(faqNodes.length,1,file(key));
      const rows=faqNodes[0].mainEntity;
      assert(rows.length>=3 && rows.length<=5,file(key));
      for(const row of rows){
        assert(html.includes('<summary>'+escape(row.name)+'</summary><p>'+escape(row.acceptedAnswer.text)+'</p>'),file(key));
      }
    }
    if (key.includes('bellows') || key==='manufacturing/welding') {
      assert(html.includes('class="bellows-count" aria-hidden="true"'),file(key));
    }
    if (key==='applications/bellows') assert(html.includes('class="photo-notes"'),file(key));
    if (key==='manufacturing/welding') assert(html.includes('<!-- services:selection -->'),file(key));
    if (['manufacturing','manufacturing/cnc-turning','manufacturing/cnc-milling'].includes(key)) {
      assert(html.includes('class="drawing-email" href="'+mailto+'"'),file(key));
    }
    assert(!/待補|TODO|TBD|coming soon|準備中|工事中/i.test(html),file(key));
    if(!key){
      assert.equal((html.match(/<small>/g)||[]).length,4,file(key));
      assert.equal((html.match(/class="tile-summary"/g)||[]).length,8,file(key));
    }
    if(key==='manufacturing/sheet-metal') assert(html.includes(sheetIntro),file(key));
    if(related[key]){
      const links=html.match(/<nav class="service-paths".*?<\/nav>/)?.[0];
      for(const dest of related[key]) assert(links?.includes('href="'+root+dest+'/"'),file(key));
    }
    if(checkOnly) assert(source===html,'Regenerate '+file(key));
    else if(source!==html) output.set(file(key),html);
  }
}
// Only write after every language has passed the checks above.
for(const [path,html] of output) fs.writeFileSync(path,html);
