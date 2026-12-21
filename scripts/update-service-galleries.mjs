import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';

const root = path.resolve(process.argv[2] || '.');
const esc = s => s.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;');
// Open composite-image panels in a static, single-photo view. A fragment on a
// raster image cannot crop it, so keep the crop in the display layer instead.
const panelTitles = [
 '夾持治具與配件 | Clamping fixture and components | クランプ治具と関連部品',
 '直管端金屬波紋管 | Metal bellows with straight tube ends | 両端に直管部のある金属ベローズ',
 '法蘭式波紋管 | Flanged bellows | フランジ付きベローズ'
];
const panelView = panel => `/assets/photo-views/parts-b-${panel}.html`;
const panelDir = path.join(root, 'assets/photo-views');
assert(fs.existsSync(path.join(root, 'assets/parts-b.webp')));
fs.mkdirSync(panelDir, {recursive:true});
for (const [panel, title] of panelTitles.entries()) {
 const position = `${panel % 2 ? 'right' : 'left'} ${panel < 2 ? 'top' : 'bottom'}`;
 const html = `<!doctype html>
<html lang="zh-Hant">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex">
<title>${esc(title)} | HiPrime</title>
<style>
html,body{margin:0;background:#101214}
body{min-height:100vh;display:grid;place-items:center}
.photo{width:min(100vw,150vh);aspect-ratio:3/2;background-image:url('../parts-b.webp');background-size:200% 200%;background-position:${position};background-repeat:no-repeat}
@supports(height:100dvh){body{min-height:100dvh}.photo{width:min(100vw,150dvh)}}
</style>
</head>
<body><main class="photo" role="img" aria-label="${esc(title)}"></main></body>
</html>
`;
 fs.writeFileSync(path.join(root, panelView(panel)), html);
}
const style = `.service-gallery{padding:36px 0 64px}.service-gallery h2{font-size:clamp(24px,3vw,34px);margin:0 0 24px}.service-gallery-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:24px}.service-gallery figure{margin:0;min-width:0}.service-gallery .gallery-photo{display:block;aspect-ratio:4/3;overflow:hidden;background:#202326;border:1px solid #cbd1d6;cursor:zoom-in}.gallery-photo img{display:block;width:100%;height:100%;object-fit:contain}.gallery-photo .gallery-panel{display:block;width:100%;height:100%;background-size:200% 200%;background-repeat:no-repeat}.service-gallery figcaption{padding:12px 0;font-size:16px;line-height:1.6}.service-gallery a:focus-visible{outline:3px solid #2c9b85;outline-offset:4px}@media(max-width:640px){.service-gallery{padding:24px 0 40px}.service-gallery-grid{grid-template-columns:1fr;gap:20px}}`;
const detailStyle = `.service-detail-photo .tile-photo{transition:none}.service-detail-photo:hover .tile-photo{filter:none}`;

// A service detail page shows its own main image and configured related photos.
// Service-selection cards belong on the homepage and manufacturing index.
function simplifyServiceDetail(html, route) {
 let replaced = 0;
 const result = html.replace(/<a class="tile" href="([^"]+)">([\s\S]*?)<\/a>/g, (card, href, contents) => {
  if (href !== route) return card;
  const caption = contents.indexOf('<div class="tile-caption">');
  assert(caption > 0 && /<h3>[\s\S]*?<\/h3>/.test(contents.slice(caption)), `Missing service caption: ${route}`);
  replaced++;
  return `<figure class="tile service-detail-photo">${contents.slice(0, caption)}</figure>`;
 });
 assert(replaced <= 1, `Multiple self-linked service cards: ${route}`);
 assert((result.match(/<figure class="tile service-detail-photo">/g) || []).length === 1, `Missing main service image: ${route}`);
 const gridStart = result.indexOf('<div class="photo-grid">');
 const contentsStart = gridStart + '<div class="photo-grid">'.length;
 const gridEnd = result.indexOf('</div></div></section>', contentsStart);
 assert(gridStart >= 0 && gridEnd > contentsStart, `Missing service photo grid: ${route}`);
 const grid = result.slice(contentsStart, gridEnd);
 const images = grid.match(/<figure class="tile service-detail-photo">[\s\S]*?<\/figure>/g) || [];
 assert(images.length === 1, `Expected one service main image: ${route}`);
 const remainder = grid.replace(images[0], '').replace(/<a\b(?=[^>]*\bclass="tile")[^>]*>[\s\S]*?<\/a>/g, '').trim();
 assert(remainder === '', `Unexpected content in service photo grid: ${route}`);
 return result.slice(0, contentsStart) + images[0] + result.slice(gridEnd);
}

const galleryOnlyRoutes = new Set(["manufacturing/cnc-turning/","manufacturing/cnc-milling/","applications/semiconductor/","manufacturing/sheet-metal/","manufacturing/fixtures/","applications/bellows/"]);
function removeRepeatedServicePhoto(html, route, key) {
 if(!galleryOnlyRoutes.has(key)) return simplifyServiceDetail(html,route);
 // Older generated HTML may still contain self-link cards or a static cover.
 // The published detail page should show only its product gallery.
 if(!html.includes('<div class="photo-grid">')) {
  assert(/<section class="section service-gallery"/.test(html), 'Missing gallery: '+route);
  return html;
 }
 const normalized=simplifyServiceDetail(html,route);
 const block=/<section class="section"><div class="wrap"><div class="photo-grid"><figure class="tile service-detail-photo">[\s\S]*?<\/figure><\/div><\/div><\/section>/g;
 assert((normalized.match(block)||[]).length===1,'Unexpected cover section: '+route);
 return normalized.replace(block,'');
}
function filterRepeatedBellowsCovers(html,key) {
 if(key!=='applications/bellows/')return html;
 return html.replace(/<section class="section service-gallery"[\s\S]*?<\/section>/g,g=>g.replace(/<figure><a class="gallery-photo" href="\/assets\/photo-views\/parts-b-[12]\.html"[^>]*>[\s\S]*?<\/figure>/g,''));
}

const photo = (src, zh, en, ja, panel, width, height) => ({src,labels:[zh,en,ja],panel,width,height});
const configs = {
 'manufacturing/cnc-turning/': [
  photo("/images/cnc-turning-20261211-01.webp","滾花螺紋軸套","Knurled threaded sleeve","ローレット加工を施したねじ付きスリーブ"),
  photo("/images/cnc-turning-20261211-02.webp","階梯軸與螺紋套筒","Stepped shafts and threaded sleeves","段付き軸とねじ付きスリーブ"),
  photo("/images/cnc-turning-20261211-03.webp","法蘭內孔檢查","Flange bore inspection","フランジ内径部の検査"),
  photo("/images/cnc-turning-20261211-04.webp","法蘭 CNC 車削","CNC turning of a flanged part","CNC旋盤でのフランジ加工"),
  photo("/images/cnc-turning-20261211-05.webp","階梯式外螺紋法蘭","Stepped flange with external threads","段付きフランジ（おねじ付き）"),
  photo("/images/cnc-turning-20261211-06.webp","法蘭與法蘭式管件","Flanges and flanged pipe fittings","フランジとフランジ付き管継手"),
  photo("/images/cnc-turning-20261211-07.webp","圓筒件車銑複合加工","Mill-turn machining of a slotted cylinder","複合旋盤での円筒部品の溝加工"),
  photo("/images/cnc-turning-20261211-08.webp","小型階梯軸與螺紋接頭","Small stepped parts and threaded fittings","小型の段付き旋削部品とねじ継手"),
  photo("/images/cnc-turning-20261211-09.webp","帶平面和側孔的軸套與接頭","Sleeves and fittings with flats and cross holes","平面と横穴を加工したスリーブと継手"),
  photo("/images/cnc-turning-20261211-10.webp","小型車削件放大檢查","Optical inspection of small turned parts","小型旋削部品の拡大検査"),
  photo("/images/cnc-turning-20261211-11.webp","帶側孔的內螺紋法蘭","Internally threaded flange with side holes","めねじと横穴のあるフランジ"),
  photo("/images/cnc-turning-20261211-12.webp","開槽套筒與法蘭接頭","Slotted sleeves and flanged fittings","溝付きスリーブとフランジ継手"),
  photo("/images/cnc-turning-20261211-13.webp","小徑階梯軸車削","Turning a small stepped shaft","小径の段付き軸の旋削")],
 'manufacturing/cnc-milling/': [
  photo("/images/cnc-milling-20261211-01.webp","工程塑膠銑削件","Milled engineering plastic parts","エンジニアリングプラスチックの切削部品"),
  photo("/images/cnc-milling-20261211-02.webp","銑有長孔與凹腔的板件","Plates with through slots and milled pockets","長穴とポケットを加工したプレート"),
  photo("/images/cnc-milling-20261211-03.webp","多面螺紋孔加工件","Machined blocks with threaded holes on multiple faces","複数の面にねじ穴を加工したブロック"),
  photo("/images/cnc-milling-20261211-04.webp","階梯式深腔銑削件","Parts with deep, stepped pockets","段付きの深いポケットを加工した部品"),
  photo("/images/cnc-milling-20261211-05.webp","長孔支架與階梯塊","Slotted brackets and stepped blocks","長穴付きブラケットと段付きブロック"),
  photo("/images/cnc-milling-20261211-06.webp","銑削框體與長孔底板","Machined frames and slotted baseplates","切削加工したフレームと長穴付きベースプレート")],
 'applications/semiconductor/': [
  photo("/images/semiconductor-20261211-02.webp","多孔流道塊","Manifold blocks with multiple ports","複数のポートを備えたマニホールド"),
  photo("/images/semiconductor-20261211-03.webp","叉形晶圓搬送臂","Fork-style wafer transfer arm","フォーク型のウェーハ搬送アーム"),
  photo("/images/semiconductor-20261211-04.webp","多面開孔的設備腔體","Machined chamber with openings on multiple faces","複数の面に開口部を設けたチャンバー"),
  photo("/images/semiconductor-20261211-05.webp","圓形吸附盤盤面量測","Circular vacuum chuck face inspection","円形真空チャックの吸着面の測定"),
  photo("/images/semiconductor-20261211-06.webp","設備底板與支架","Mounting brackets and baseplates","装置取付用のブラケットとベースプレート"),
  photo("/images/semiconductor-20261211-07.webp","長孔框板","Machined frame plate with through slots","長穴付きのフレームプレート",undefined,1448,1086)],
 'manufacturing/sheet-metal/': [
  photo("/images/sheet-metal-20261211-01.webp","設備用鈑金機箱與外罩","Sheet metal enclosures and covers","装置用の板金筐体とカバー",undefined,2048,1536),
  photo("/images/sheet-metal-20261211-02.webp","帶散熱長孔的焊接機箱","Welded enclosure with ventilation slots","放熱スリットを設けた溶接筐体",undefined,2048,1536),
  photo("/images/sheet-metal-20261211-03.webp","帶隔板的焊接機箱框架","Welded sheet metal chassis with dividers","仕切り板付きの板金溶接シャーシ",undefined,2048,1536),
  photo("/images/sheet-metal-20261211-04.webp","折彎焊接件","Bent and welded sheet metal parts","曲げ・溶接加工を施した部品",undefined,2048,1536),
  photo("/images/sheet-metal-20261211-05.webp","焊接機架與補強板","Welded machine frame with gussets","補強板付きの溶接フレーム",undefined,2048,1536)],
 'manufacturing/fixtures/': [
  photo("/images/fixtures-20261211-01.webp","定位夾持治具","Locating and clamping fixtures","位置決め・クランプ治具",undefined,2048,1536),
  photo("/images/fixtures-20261211-02.webp","多工位夾持治具","Multi-station clamping fixture","複数のワークを固定するクランプ治具",undefined,2048,1536),
  photo("/images/fixtures-20261211-03.webp","滑軌式組裝治具","Assembly fixture with round guide shafts","ガイドシャフト付き組立治具",undefined,2048,1536),
  photo("/images/fixtures-20261211-04.webp","環形定位夾具","Ring-shaped locating fixture","リング状の位置決め治具",undefined,1672,941),
  photo("/images/fixtures-20261211-05.webp","多孔真空吸附盤","Vacuum chuck with suction holes","吸着穴を設けた真空チャック",undefined,1448,1086)],
 'manufacturing/welding/': [
  photo("/images/bellows-welding-20261211-01.webp","兩端附法蘭的長型波紋管","Long bellows with flanges at both ends","両端フランジ付き長尺ベローズ",undefined,2048,1536),
  photo("/images/bellows-welding-20261211-02.webp","兩端為直管的波紋管，波紋段長度各異","Bellows with straight tube ends and varying corrugated lengths","蛇腹部の長さが異なる両端直管形ベローズ",undefined,2048,1536),
  photo("/images/bellows-welding-20261211-03.webp","KF10、KF16、KF25、KF40、KF50 真空法蘭","KF10, KF16, KF25, KF40 and KF50 vacuum flanges","KF真空フランジ（KF10・KF16・KF25・KF40・KF50）",undefined,2048,1152),
  photo("/images/bellows-welding-20261211-04.webp","各種口徑的直管端波紋管","Bellows with straight tube ends in different diameters","直管部の口径が異なるベローズ",undefined,2048,1536),
  photo("/images/bellows-welding-20261211-05.webp","兩端焊接真空法蘭的波紋管","Bellows with a vacuum flange welded to each end","両端に真空フランジを溶接したベローズ",undefined,2048,1536),
  photo("/images/bellows-welding-20261211-06.webp","兩端留有直管段的長型波紋管","Long bellows with straight tube ends","両端に直管部を設けた長尺ベローズ",undefined,2048,1152),
  photo("/images/bellows-welding-20261211-07.webp","不同長度與口徑的法蘭波紋管","Flanged bellows in different lengths and diameters","全長と管径の異なる両端フランジ付きベローズ",undefined,2048,1536)],
 'applications/bellows/': [
  photo("/images/precision-bellows.jpg","不同口徑與端部型式的真空波紋管","Vacuum bellows in various sizes and end configurations","口径と端部形状の異なる真空用ベローズ"),
  photo("/images/mfg-pipe-weld.jpg","法蘭彎管與雙法蘭直管","Flanged elbow assembly and straight pipe with two flanges","フランジ付きエルボ配管と両端フランジ付き直管"),
  photo("/images/bellows-welding-20261211-01.webp","兩端附法蘭的長型波紋管","Long bellows with flanges at both ends","両端フランジ付き長尺ベローズ",undefined,2048,1536),
  photo("/images/bellows-welding-20261211-02.webp","兩端為直管的波紋管，波紋段長度各異","Bellows with straight tube ends and varying corrugated lengths","蛇腹部の長さが異なる両端直管形ベローズ",undefined,2048,1536),
  photo("/images/bellows-welding-20261211-03.webp","KF10、KF16、KF25、KF40、KF50 真空法蘭","KF10, KF16, KF25, KF40 and KF50 vacuum flanges","KF真空フランジ（KF10・KF16・KF25・KF40・KF50）",undefined,2048,1152),
  photo("/images/bellows-welding-20261211-04.webp","各種口徑的直管端波紋管","Bellows with straight tube ends in different diameters","直管部の口径が異なるベローズ",undefined,2048,1536),
  photo("/images/bellows-welding-20261211-05.webp","兩端焊接真空法蘭的波紋管","Bellows with a vacuum flange welded to each end","両端に真空フランジを溶接したベローズ",undefined,2048,1536),
  photo("/images/bellows-welding-20261211-06.webp","兩端留有直管段的長型波紋管","Long bellows with straight tube ends","両端に直管部を設けた長尺ベローズ",undefined,2048,1152),
  photo("/images/bellows-welding-20261211-07.webp","不同長度與口徑的法蘭波紋管","Flanged bellows in different lengths and diameters","全長と管径の異なる両端フランジ付きベローズ",undefined,2048,1536)]
};
const langs = [{prefix:'',i:0,fixture:'客製化治具',heading:'相關照片',zoom:'點擊放大照片'}, {prefix:'en/',i:1,fixture:'Custom fixtures',heading:'Related photos',zoom:'Open full-size photo'}, {prefix:'jp/',i:2,fixture:'専用治具',heading:'関連写真',zoom:'写真を拡大'}];
function filesAt(dir){return fs.readdirSync(dir,{withFileTypes:true}).flatMap(e=>e.name.startsWith('.')||e.name==='preview'||e.name==='photo-views'?[]:e.isDirectory()?filesAt(path.join(dir,e.name)):[path.join(dir,e.name)]);}
for(const lang of langs){
 const src=path.join(root,lang.prefix,'manufacturing/cnc-milling/index.html');
 const dst=path.join(root,lang.prefix,'manufacturing/fixtures/index.html');
 if(!fs.existsSync(dst)){
  let html=fs.readFileSync(src,'utf8');
  const old=html.match(/<h1>(.*?)<\/h1>/s)[1];
  html=html.replaceAll('manufacturing/cnc-milling/','manufacturing/fixtures/').replaceAll(old,lang.fixture);
  html=html.replace(/<div class="tile-photo parts-a panel-1" role="img" aria-label="[^"]*"><\/div>/,`<img class="tile-photo" src="/assets/custom-fixture.webp" width="1672" height="941" alt="${lang.fixture}" style="height:auto;object-fit:contain;display:block">`);
  fs.mkdirSync(path.dirname(dst),{recursive:true});fs.writeFileSync(dst,html);
 }
}

 // Keep the machining index scoped to machining and fixtures; the separate
 // bellows and subassembly service pages and global navigation remain intact.
function scopeMachiningIndex(html, lang) {
 const excluded = new Set(['manufacturing/welding/','applications/bellows/','assembly/'].map(route => '/'+lang.prefix+route));
 html = html.replace(/<a\b[^>]*\bclass="tile"[^>]*>[\s\S]*?<\/a>/g, tile => excluded.has(tile.match(/\bhref="([^"]+)"/)?.[1]) ? '' : tile);
 const localizedCopy = [[["零件加工、焊接、波紋管與組裝詢價。","零件加工、鈑金焊接及客製化治具詢價。"],["零件加工、波紋管焊接與供應、半成品組裝，皆可提供圖面、照片、預估數量與期望交期洽詢。","零件加工、鈑金焊接及客製化治具，皆可提供圖面、照片、預估數量與期望交期洽詢。"]],[["inquiries for machining, welding, bellows and subassembly from","inquiries for machining, sheet metal welding and custom fixtures from"],["for machining, bellows supply and welding, or subassembly inquiries.","for machining, sheet metal welding or custom fixture inquiries."]],[["部品加工、溶接、ベローズ、組立のご相談","部品加工、板金溶接、専用治具のご相談"],["部品加工、ベローズ溶接・供給、組立について、","部品加工、板金溶接、専用治具について、"]]];
 for(const [oldText,newText] of localizedCopy[lang.i]) html=html.replace(oldText,newText);
 return html;
}


const bellowsNavLabels = ["真空波紋管供應與焊接","Vacuum bellows","真空用ベローズ"];
const previousBellowsNavLabels = ["波紋管","Bellows","ベローズ"];
function renameBellowsNav(html,lang){
 const href="/"+lang.prefix+"applications/bellows/";
 let count=0;
 const updated=html.replace(/<nav\b[^>]*id="navigation"[^>]*>[\s\S]*?<\/nav>/g,nav=>nav.replace(/(<a\b[^>]*>)([^<]*)(<\/a>)/g,(whole,start,label,end)=>{
  if(start.match(/\bhref="([^"]+)"/)?.[1]!==href||/\blang=/.test(start))return whole;
  if(label!==previousBellowsNavLabels[lang.i]&&label!==bellowsNavLabels[lang.i])throw Error("Unexpected label "+label);
  count++;return start+bellowsNavLabels[lang.i]+end;
 }));
 if(count!==1)throw Error("Expected exactly one bellows navigation item, got "+count);
 return updated;
}

const coolingRoute='applications/server-liquid-cooling/';
const coolingNavLabels=['伺服器液冷管路','Server cooling','サーバー液冷用ベローズ'];
// Keep the server cooling item adjacent to the vacuum bellows item.
function ensureCoolingNav(html,lang,currentRoute){
 const bellowsHref='/'+lang.prefix+'applications/bellows/';
 const coolingHref='/'+lang.prefix+coolingRoute;
 const active=currentRoute==='/'+lang.prefix+coolingRoute;
 let changed=0;
 const result=html.replace(/<nav\b[^>]*id="navigation"[^>]*>[\s\S]*?<\/nav>/g,nav=>{
  nav=nav.replace(/<a\b[^>]*>[^<]*<\/a>/g,a=>a.match(/\bhref="([^"]+)"/)?.[1]===coolingHref&&!/\blang=/.test(a)?'':a);
  return nav.replace(/<a\b[^>]*>[^<]*<\/a>/g,a=>{
   if(a.match(/\bhref="([^"]+)"/)?.[1]!==bellowsHref||/\blang=/.test(a))return a;
   changed++;
   return (active?a.replace(' aria-current="page"',''):a)+'<a href="'+coolingHref+'"'+(active?' aria-current="page"':'')+'>'+coolingNavLabels[lang.i]+'</a>';
  });
 });
 if(changed!==1)throw Error('Expected one vacuum bellows navigation item, got '+changed);
 return result;
}
function updateTurningCover(html,lang){
 const href="/"+lang.prefix+"manufacturing/cnc-turning/";
 const src="/images/cnc-turning-cover-20261211.webp";
 let matched=0;
 const result=html.replace(/<a\b[^>]*\bclass="tile"[^>]*>[\s\S]*?<\/a>/g,card=>{
  if(card.match(/\bhref="([^"]+)"/)?.[1]!==href)return card;
  matched++;
  const label=card.match(/<h3>([^<]+)<\/h3>/)?.[1];
  if(!label)throw Error("Missing turning caption");
  const pic=card.match(/<div class="tile-photo parts-a panel-0"[^>]*><\/div>|<img class="tile-photo"[^>]*>/);
  if(!pic)throw Error("Missing turning photo");
  const img=`<img class="tile-photo" src="${src}" width="2048" height="1536" alt="${label}" loading="lazy" decoding="async" style="height:auto;object-fit:contain;display:block">`;
  return card.replace(pic[0],()=>img);
 });
 if(matched!==1)throw Error("Expected one turning card, got "+matched);
 return result;
}

function updateMillingCover(html,lang){
 const href="/"+lang.prefix+"manufacturing/cnc-milling/";
 const src="/images/cnc-milling-cover-20261211.jpg";
 let matched=0;
 const result=html.replace(/<a\b[^>]*\bclass="tile"[^>]*>[\s\S]*?<\/a>/g,card=>{
  if(card.match(/\bhref="([^"]+)"/)?.[1]!==href)return card;
  matched++;
  const label=card.match(/<h3>([^<]+)<\/h3>/)?.[1];
  if(!label)throw Error("Missing milling caption");
  const pic=card.match(/<div class="tile-photo parts-a panel-1"[^>]*><\/div>|<img class="tile-photo"[^>]*>/);
  if(!pic)throw Error("Missing milling photo");
  const img=`<img class="tile-photo" src="${src}" width="1152" height="864" alt="${label}" loading="lazy" decoding="async" style="height:auto;object-fit:contain;display:block">`;
  return card.replace(pic[0],()=>img);
 });
 if(matched!==1)throw Error("Expected one milling card, got "+matched);
 return result;
}

let pages=0,galleries=0;
for(const file of filesAt(root).filter(f=>f.endsWith('.html'))){
 let html=fs.readFileSync(file,'utf8');if(html.includes('http-equiv="refresh"'))continue;
 const route=path.relative(root,file).replaceAll('\\','/').replace(/index.html$/,'');
 const lang=langs.find(l=>l.prefix&&route.startsWith(l.prefix))||langs[0];
 html=html.replace(/(<nav\b[^>]*id="navigation"[^>]*>)([\s\S]*?)(<\/nav>)/,(full,start,links,end)=>{
  const target='/'+lang.prefix+'about/';
  const match=[...links.matchAll(/<a\b[^>]*>[\s\S]*?<\/a>/g)].find(m=>m[0].includes(`href="${target}"`));
  assert(match,route);return start+match[0]+links.replace(match[0],'')+end;
 });
 html=html.replaceAll(`href="/${lang.prefix}manufacturing/#fixtures"`,`href="/${lang.prefix}manufacturing/fixtures/"`);
 html=renameBellowsNav(html,lang);
 html=ensureCoolingNav(html,lang,'/'+route);
 html=html.replace(/href="\/assets\/v21\.css(?:\?v=[^"]*)?"/,'href="/assets/v21.css?v=20261211c"');
 const key=route.slice(lang.prefix.length);
 if(key==='manufacturing/') html=scopeMachiningIndex(html,lang);
 if(key===''||key==='manufacturing/') html=updateTurningCover(html,lang);
 if(key===''||key==='manufacturing/') html=updateMillingCover(html,lang);
 if(configs[key]){
  html=removeRepeatedServicePhoto(html,'/'+route,key);
  html=html.replace(/<section class="section service-gallery"[\s\S]*?<\/section>/g,'').replace(/<style data-service-gallery>[\s\S]*?<\/style>/g,'');
  const figures=configs[key].map(p=>{
   assert(fs.existsSync(path.join(root,p.src)),p.src);
   const label=p.labels[lang.i];
   const visual=p.panel===undefined?`<img src="${p.src}" alt="${esc(label)}" width="${p.width??(/\/(?:cnc-(turning|milling)|semiconductor)-20261211-\d+\.webp$/.test(p.src)?2048:1448)}" height="${p.height??(/\/(?:cnc-(turning|milling)|semiconductor)-20261211-\d+\.webp$/.test(p.src)?1536:1086)}" loading="lazy" decoding="async">`:`<span class="gallery-panel" role="img" aria-label="${esc(label)}" style="background-image:url('${p.src}');background-position:${p.panel%2?'right':'left'} ${p.panel<2?'top':'bottom'}"></span>`;
   const href = p.panel === undefined ? p.src : panelView(p.panel);
   return `<figure><a class="gallery-photo" href="${href}" target="_blank" rel="noopener noreferrer" aria-label="${esc(label+' — '+lang.zoom)}">${visual}</a><figcaption>${esc(label)}</figcaption></figure>`;
  }).join('');
  const gallery=`<section class="section service-gallery" aria-labelledby="related-photos"><div class="wrap"><h2 id="related-photos">${lang.heading}</h2><div class="service-gallery-grid">${figures}</div></div></section>`;
  const contact=html.indexOf('<section class="inquiry-cta"');
  const inquiry=contact>=0?contact:html.indexOf('<section class="section contact"');
  assert(inquiry>=0,route);html=html.slice(0,inquiry)+gallery+html.slice(inquiry);
  html=html.replace('</head>',`<style data-service-gallery>${style}${detailStyle}</style></head>`);galleries++;
 }
 fs.writeFileSync(file,html);pages++;
}
let sitemap=fs.readFileSync(path.join(root,'sitemap.xml'),'utf8');
for(const l of langs){const url='https://hipradv.com/'+l.prefix+'manufacturing/fixtures/';if(!sitemap.includes(url))sitemap=sitemap.replace('</urlset>',`<url><loc>${url}</loc></url></urlset>`);}
for(const l of langs){const url='https://hipradv.com/'+l.prefix+coolingRoute;if(!sitemap.includes(url))sitemap=sitemap.replace('</urlset>',`<url><loc>${url}</loc></url></urlset>`);}
fs.writeFileSync(path.join(root,'sitemap.xml'),sitemap);
const previewFile = path.join(root, 'preview/index.html');
if (fs.existsSync(previewFile)) {
 let preview = fs.readFileSync(previewFile, 'utf8');
 for (const panel of panelTitles.keys()) {
  preview = preview.replaceAll(`/assets/parts-b.webp#panel=${panel}`, panelView(panel));
 }
 const pageMap = preview.match(/(const PAGES=)([\s\S]*?)(;\s*const ASSETS=)/);
 assert(pageMap, 'Missing preview page map');
 const pages = JSON.parse(pageMap[2]);
 for (const [route,page] of Object.entries(pages)) {
  const locale=langs.find(l=>l.prefix&&route.startsWith('/'+l.prefix))||langs[0];
  page.body=renameBellowsNav(page.body,locale);
  page.body=ensureCoolingNav(page.body,locale,route);
  if(route==='/'+locale.prefix||route==='/'+locale.prefix+'manufacturing/') page.body=updateTurningCover(page.body,locale);
  if(route==='/'+locale.prefix||route==='/'+locale.prefix+'manufacturing/') page.body=updateMillingCover(page.body,locale);
 }
 for (const lang of langs) {
  const machiningRoute='/'+lang.prefix+'manufacturing/';
  assert(pages[machiningRoute], `Missing preview machining index: ${machiningRoute}`);
  pages[machiningRoute].body=scopeMachiningIndex(pages[machiningRoute].body,lang);
  for (const key of Object.keys(configs)) {
   const route = '/'+lang.prefix+key;
   assert(pages[route], `Missing preview service page: ${route}`);
   pages[route].body = filterRepeatedBellowsCovers(removeRepeatedServicePhoto(pages[route].body, route, key),key);
  }
 }
 preview = preview.replace(pageMap[0], () => pageMap[1]+JSON.stringify(pages)+pageMap[3]);
 preview = preview.replace(/\/\* service-detail-photo:start \*\/[\s\S]*?\/\* service-detail-photo:end \*\//g, '');
 const styleAnchor = preview.includes('/* company-story:start */') ? '/* company-story:start */' : '</style>';
 preview = preview.replace(styleAnchor, `/* service-detail-photo:start */${detailStyle}/* service-detail-photo:end */${styleAnchor}`);
 fs.writeFileSync(previewFile, preview);
}
console.log(JSON.stringify({root,pages,galleries,photosPerGallery:Object.fromEntries(Object.entries(configs).map(([route,photos])=>[route,photos.length])),newFixturePages:3,panelPhotoViews:panelTitles.length}));
