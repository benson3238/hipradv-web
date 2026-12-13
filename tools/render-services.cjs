// Run from the repository root. Regenerate the public HTML in place; no runtime fetches.
const fs = require('node:fs');
const assert = require('node:assert/strict');
const services = require('./services.cjs');
const keys = Object.keys(services);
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
  for(const key of ['', ...keys,'quality','about','contact']){
    let html=read(key).replace(/<!-- services:([\w-]+) -->[\s\S]*?<!-- \/services:\1 -->/g,'');
    // Keep v21.js mailto handling and the existing direct mail link. Disable the optional upload UI.
    html=html.replace(/<script[^>]*src="\/assets\/inquiry\.js[^>]*><\/script>/g,'')
      .replace(/<tr><th scope="row">(?:線上傳圖|Online attachments|添付ファイル)<\/th><td>.*?<\/td><\/tr>/g,
        '<tr><th scope="row">'+t('圖面寄送','Sending drawings','図面の送付')+'</th><td>'+email+'</td></tr>')
      .replaceAll('You can attach drawings or photos to your request.',email)
      .replaceAll('図面や写真は下のフォームに添付できます。',email)
      .replaceAll('加工詢價與圖面上傳','加工詢價與圖面寄送')
      .replaceAll('可上傳圖面與照片並註明','請以 Email 附上圖面與照片，並註明')
      .replace(/(<p [^>]*id="assembly-bom"[^>]*>).*?<\/p>/,'$1'+t('請在需求說明列出自備零件與委託項目。零件清單可隨 Email 附上。','List the parts you supply and the work requested. You can attach your BOM in the email.','支給品と依頼範囲をご記入ください。部品表はメールに添付できます。')+'</p>')
      .replace('"@type":"Organization","@id":"https://hipradv.com/#organization"', '"@type":["Organization","LocalBusiness"],"@id":"https://hipradv.com/#organization"')
      .replaceAll('class="bellows-count">','class="bellows-count" aria-hidden="true">')
      .replace(/(<span class="part-name">[^<]+?)(?:：|: )?<\/span>/g,'$1'+t('：',': ','：')+'</span>')
      .replace(/\/assets\/parts.js\?v=[^"]+/g,'/assets/parts.js?v=20261213-separator');
    if(!key){
      const headline=t('台南 CNC 精密加工・波紋管焊接・設備半成品組裝','Precision CNC machining, bellows welding and equipment subassembly in Tainan','台南のCNC精密加工・ベローズ溶接・装置のサブアッセンブリ');
      html=html.replace(/<h1>(.*?)<\/h1>(?:<p class="service-motto">(.*?)<\/p>)?/,(_,old,motto)=>
        '<h1>'+headline+'</h1><p class="service-motto">'+(motto||old.replace('<span>',t('','. ','、')).replace('</span>',''))+'</p>')
        .replace(/<div class="home-core-services".*?<\/div>/,group=>group.replace(/<a href="([^"]+)">(?:<div>)?([^<]+)(?:<small>.*?<\/small><\/div>)?<span/g,
          (_,href,label)=>'<a href="'+href+'"><div>'+label+'<small>'+escape(highlights[href.slice(root.length,-1)])+'</small></div><span'))
        .replace(/(<a class="tile"[^>]*href="([^"]+)"[^>]*>.*?<div class="tile-caption">.*?<\/div>)(?:<p class="tile-summary">.*?<\/p>)?<\/a>/g,
          (_,tile,href)=>tile+'<p class="tile-summary">'+summary(href)+'</p></a>')
        .replace('</head>',block('home-style','<style>.home-page .hero h1{max-width:100%;text-wrap:balance;overflow-wrap:break-word}.home-page .service-motto{font-size:clamp(17px,1.5vw,22px);line-height:1.5;margin:0 0 12px;color:#fff}.home-core-services small{display:block;font-size:13px;font-weight:400;line-height:1.55;margin-top:5px;color:#eef9f7}.home-page .tile-summary{margin:12px 0 0;color:#354c5c;font-size:15px;line-height:1.65}@media(max-width:600px){.home-page .home-core-services{grid-template-columns:1fr}}</style>')+'</head>');
    }
    if(key==='manufacturing/sheet-metal'||key==='applications/bellows'){
      html=html.replace(/(<h1[^>]*>).*?<\/h1>/,'$1'+names[key]+'</h1>');
    }
    if(key==='applications/bellows'){
      const title=names[key]+t('｜成型式、焊接式波紋管｜上元先進',' | KF, CF and ISO | HiPrime Taiwan','｜成形・溶接ベローズ｜上元先進');
      html=html.replace(/<title>.*?<\/title>/,'<title>'+title+'</title>').replace(/(property="og:title" content=")[^"]+"/,'$1'+title+'"');
      const photos=[...html.matchAll(/data-photo-note="([^"]+)"><img [^>]*alt="([^"]+)"/g)];
      assert.equal(photos.length,5);
      const list=photos.map(([,note,label])=>'<li><strong>'+label+t('：',': ','：')+'</strong> '+note+'</li>').join('\n');
      html=html.replace(/(<div class="bellows-thumbs".*?<\/div>)/,'$1'+block('photos','<details class="photo-notes"><summary>'+t('查看全部照片說明','View all photo captions','全写真の説明を見る')+'</summary><ol>'+list+'</ol></details><style>.photo-notes{margin:1em 0;line-height:1.65;font-size:15px}.photo-notes summary{cursor:pointer;color:#11685f}.photo-notes ol{padding-inline-start:1.6em}.photo-notes li{margin-block:.65em}</style>'));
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
    assert(html.includes('LocalBusiness')&&!/data-endpoint|上傳|upload|アップロード/i.test(html),file(key));
    assert(!services[key]||html.includes('FAQPage'),file(key));
    fs.writeFileSync(file(key),html);
  }
}
