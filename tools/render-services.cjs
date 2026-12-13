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
    '圖中法蘭由小到大排列，環面上可見 KF 標示。詢價時請提供設備端的公稱口徑與配對規格，並說明是否需要夾環或中心圈。',
    'The flanges are arranged by size, with KF markings on their faces. Specify the nominal size and mating connection on your equipment, and whether you need a clamp or centering ring.',
    '小さい順に並んだフランジの端面に、KFの刻印が見えます。装置側の呼び径と相手側の規格、クランプやセンターリングの要否をお知らせください。'
  ],
  'bellows-welding-20261211-02.webp': [
    '照片上下排列的波紋管，兩端都是直管，中間波紋段的長度各不相同。請分別標出兩端直管長度、波紋段長度及安裝總長。如需伸縮，請提供工作範圍。',
    'Each bellows has straight ends and a corrugated section of a different length. Mark the length of each end, the corrugated section and the installed assembly. If movement is required, specify the working range.',
    '上下に並ぶベローズは両端が直管で、中央の波形部の長さが異なります。両端の直管長、波形部の長さ、取付全長を図面に明記し、伸縮が必要な場合は使用範囲もお知らせください。'
  ],
  'bellows-welding-20261211-04.webp': [
    '從斜前方可看出各支波紋管的管口大小和直管端外形。請註明圖面標示的是內徑或外徑，並提供直管端尺寸、配合方式與公差。',
    'This angled view shows the different openings and the shape of the plain ends. Identify each diameter as inside or outside and specify the end dimensions, fit and tolerances.',
    '斜め前から見た写真で、管口の大きさと直管端の形状を比較できます。内径・外径の区別、直管端の寸法、はめあい条件、公差を明記してください。'
  ],
  'bellows-welding-20261211-06.webp': [
    '多支波紋管並排，可比較兩端直管與中央波紋段的銜接位置。若要同時詢問多種規格，請分列各款尺寸、數量、材質及端部加工要求。',
    'The side-by-side view shows where each straight end meets the corrugated section. For multiple sizes, list dimensions, quantity, material and end preparation separately for each item.',
    '並べたベローズの両端を見比べると、直管部から波形部に切り替わる位置が分かります。複数の仕様を照会する場合は、寸法、数量、材質、端部加工の要件を品目ごとにお知らせください。'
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
  const highlights = {
    'manufacturing': t('車削、銑削與治具製作可依圖評估。','Send drawings for turning, milling or fixture work.','旋削・フライス加工・治具製作を図面から検討します。'),
    'manufacturing/sheet-metal': t('從板件折彎到箱體與框架焊接。','Request bent panels, welded enclosures or frames.','板曲げから筐体・フレームの溶接まで対応します。'),
    'applications/bellows': t('可選成型式或焊接式，搭配真空法蘭。','Choose formed or welded bellows with vacuum flanges.','成形・溶接ベローズと真空フランジを選べます。'),
    assembly: t('依組裝圖或 BOM 確認分工。','Define the scope with an assembly drawing or BOM.','組立図や部品表で分担を確認します。')
  };
  const summary = href => escape(faq(href.slice(root.length,-1))[0][1]);
  const names = Object.fromEntries(keys.map(key=>[key,read(key).match(/<h1[^>]*>(.*?)<\/h1>/)[1]]));
  names['manufacturing/sheet-metal']=t('鈑金加工與焊接','Sheet metal fabrication and welding','板金加工・溶接');
  names['applications/bellows']=t('真空波紋管與法蘭供應','Vacuum bellows and flange supply','真空ベローズ・フランジの販売');
  const email=t('點擊 Email 開啟本機郵件程式，請在郵件中附上圖面或照片。','Click Email to open your email app, then attach drawings or photos.','メールアドレスをクリックするとメールソフトが開きます。図面や写真はメールに添付してください。');
  const sheetIntro=t(
    '上元整合自有設備與協力資源，依不鏽鋼層架、設備外殼或機架的成品圖，評估折彎、焊接、表面處理與組裝。請分列各款的材質、板厚及需求數量，方便確認加工安排。',
    'We combine in-house equipment with partner resources for stainless steel racks, machine enclosures and frames. We review your finished-part drawing for bending, welding, finishing and assembly. Please list the material, sheet thickness and quantity for each design.',
    'ステンレス棚、装置カバー、架台の製作では、自社設備と協力先の設備を組み合わせ、完成図に基づいて曲げ・溶接・表面処理・組立の範囲を検討します。品目ごとに材質、板厚、必要数量をお知らせください。'
  );
  for(const key of ['', ...keys,'quality','about','contact']){
    const source=read(key);
    const mailto=source.match(/<a href="(mailto:[^"]+)"/)?.[1];
    let html=source.replace(/<!-- services:([\w-]+) -->[\s\S]*?<!-- \/services:\1 -->/g,'');
    if(!key || ['manufacturing','manufacturing/cnc-turning','manufacturing/cnc-milling','applications/bellows','manufacturing/welding'].includes(key)){
      html=html.replace('</head>',block('styles','<link rel="stylesheet" href="/assets/service-content.css">')+'</head>');
    }
    if(html.includes('class="inquiry-form"')){
      assert(mailto, 'No direct email link in '+file(key));
      // Native mailto fallback avoids a GET containing form fields if JS is unavailable.
      html=html.replace(/<form class="inquiry-form"(?= data-)/,
        '<form class="inquiry-form" action="'+mailto+'" method="post" enctype="text/plain"')
        .replace('使用 Email 傳送 ↗','開啟郵件程式 ↗')
        .replace('點擊後開啟您的郵件程式；圖檔可在郵件中附上。','請在郵件程式中附上圖檔，確認內容後按「寄出」。');
    }
    // Keep v21.js mailto handling and the existing direct mail link. Disable the optional upload UI.
    html=html.replace(/<script[^>]*src="\/assets\/inquiry\.js[^>]*><\/script>/g,'')
      .replace(/<tr><th scope="row">(?:線上傳圖|Online attachments|添付ファイル|圖面寄送|Sending drawings|図面の送付)<\/th><td>.*?<\/td><\/tr>/g,()=>{
        assert(mailto, file(key));
        const label=t('Email','Email','メールアドレス');
        const link='<a class="drawing-email" href="'+mailto+'">'+label+'</a>';
        return '<tr><th scope="row">'+t('圖面寄送','Sending drawings','図面の送付')+'</th><td>'+email.replace(label,link)+'</td></tr>';
      })
      .replaceAll('You can attach drawings or photos to your request.',email)
      .replaceAll('図面や写真は下のフォームに添付できます。',email)
      .replaceAll('加工詢價與圖面上傳','加工詢價與圖面寄送')
      .replaceAll('可上傳圖面與照片並註明','請以 Email 附上圖面與照片，並註明')
      .replace(/(<p [^>]*id="assembly-bom"[^>]*>).*?<\/p>/,'$1'+t('請在需求說明列出自備零件與委託項目。零件清單可隨 Email 附上。','List the parts you supply and the work requested. You can attach your BOM in the email.','支給品と依頼範囲をご記入ください。部品表はメールに添付できます。')+'</p>')
      .replace(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g, businessSchema)
      .replaceAll('class="bellows-count">','class="bellows-count" aria-hidden="true">')
      .replace(/(<span class="part-name">[^<]+?)(?:：|: )?<\/span>/g,'$1'+t('：',': ','：')+'</span>')
      .replace(/\/assets\/parts.js\?v=[^"]+/g,'/assets/parts.js?v=20261213-separator');
    if(!key){
      // Mark boundaries without changing the text content or inserting hard breaks.
      const headline=t('台南 CNC 精密加工・波紋管焊接・設備半成品組裝','Precision CNC machining, bellows welding and equipment subassembly in Tainan','台南のCNC精密加工・ベローズ溶接・装置のサブアッセンブリ');
      const units=headline.split('・');
      const heading=units.length===1?headline:units.map(x=>'<span class="service-term">'+x+'</span>').join('<span class="term-divider">・</span>');
      html=html.replace(/\/assets\/v21\.js\?v=[^"]+/g,'/assets/v21.js?v=20261213-home')
        .replace(/<h1>(.*?)<\/h1>(?:<p class="service-motto">(.*?)<\/p>)?/,(_,old,motto)=>
        '<h1>'+heading+'</h1><p class="service-motto">'+(motto||old.replace('<span>',t('','. ','、')).replace('</span>',''))+'</p>')
        .replace(/<div class="home-core-services".*?<\/div>(?=<div class="actions">)/,group=>group.replace(/<a href="([^"]+)">(?:<div>)?([^<]+)(?:<small>.*?<\/small><\/div>)?<span/g,
          (_,href,label)=>'<a href="'+href+'"><div>'+label+'<small>'+escape(highlights[href.slice(root.length,-1)])+'</small></div><span'))
        .replace(/(<a class="tile"[^>]*href="([^"]+)"[^>]*>.*?<div class="tile-caption">.*?<\/div>)(?:<p class="tile-summary">.*?<\/p>)?<\/a>/g,
          (_,tile,href)=>tile+'<p class="tile-summary">'+summary(href)+'</p></a>');
    }
    if(key==='manufacturing/sheet-metal'||key==='applications/bellows'){
      html=html.replace(/(<h1[^>]*>).*?<\/h1>/,'$1'+names[key]+'</h1>');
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
      const title=names[key]+t('｜成型式、焊接式波紋管｜上元先進',' | KF, CF and ISO | HiPrime Taiwan','｜成形・溶接ベローズ｜上元先進');
      html=html.replace(/<title>.*?<\/title>/,'<title>'+title+'</title>').replace(/(property="og:title" content=")[^"]+"/,'$1'+title+'"');
      const photos=[...html.matchAll(/data-photo-note="([^"]+)"><img [^>]*alt="([^"]+)"/g)];
      assert.equal(photos.length,5);
      const list=photos.map(([,note,label])=>'<li><strong>'+label+t('：',': ','：')+'</strong> '+note+'</li>').join('\n');
      html=html.replace(/(<div class="bellows-thumbs".*?<\/div>)/,'$1'+block('photos','<details class="photo-notes"><summary>'+t('查看全部照片說明','View all photo captions','全写真の説明を見る')+'</summary><ol>'+list+'</ol></details>'));
    }
    if(key==='manufacturing/welding'){
      const title=t('氬焊與雷射焊接怎麼選','How to choose between TIG and laser welding','TIG溶接とレーザー溶接の選び方');
      const body=t('接頭需要填料或手動調整熔池時，可先評估氬焊。若接合面能緊密對準，且希望減少局部熱變形，可評估雷射焊接。選擇時還要確認材質、壁厚、接頭間隙與密封要求。','Consider TIG welding when the joint needs filler metal or manual control of the weld pool. Laser welding may suit close-fitting joints where limiting thermal distortion matters. Check the material, wall thickness, joint gap and sealing requirements before choosing.','溶加材を使う場合や溶融池を手作業で調整する場合は、TIG溶接が候補です。接合面を精密に合わせられ、熱変形を抑えたい場合はレーザー溶接を検討します。材質、肉厚、継手の隙間、気密性の要件も確認します。');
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
