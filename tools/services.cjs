// Run node tools/render-services.cjs from the repo root. Static output also works without JS.
// Each group has three rows: question/answer pairs for zh, en and ja.
// The first answer doubles as the service summary on the homepage.
module.exports = {
// Materials follow the original list in each locale's manufacturing page.
// Use the corresponding full sentence from its About page verbatim.
'manufacturing': [
'可詢問哪些加工項目？|可依圖評估 CNC 車削、銑削、鈑金焊接及治具製作。|Which processes can I request?|We review drawings for CNC turning, milling, sheet metal fabrication, welding and fixtures.|どのような加工を相談できますか？|図面に基づき、CNC旋削・フライス加工、板金・溶接、治具製作を検討します。',
'可加工哪些材質？|加工材質涵蓋 64 鈦（Ti-6Al-4V）、不鏽鋼（303／304／316／440C／630）、鋁合金（6061／7075）、銅材、碳鋼／鉻鉬鋼，以及 POM／PTFE／PEEK。|Which materials can you machine?|Materials include Ti-6Al-4V titanium, stainless steel (303/304/316/440C/630), aluminium alloys (6061/7075), copper materials, carbon and chromium-molybdenum steels, and POM/PTFE/PEEK.|どのような材質に対応していますか？|対応材質は64チタン（Ti-6Al-4V）、ステンレス鋼（SUS303／SUS304／SUS316／SUS440C／SUS630）、アルミニウム合金（A6061／A7075）、銅材、炭素鋼／クロムモリブデン鋼、POM／PTFE／PEEKです。鋼種・合金番号はJIS表記で、相当材を含みます。',
'可以詢問工程塑膠加工嗎？|可以，請註明需要 POM、PTFE 或 PEEK 等材質。|Can I request machined plastic parts?|Yes. Specify the material, such as POM, PTFE or PEEK.|樹脂加工も相談できますか？|はい。POM、PTFE、PEEKなどの材質をご指定ください。'],
'manufacturing/cnc-turning': [
'哪些零件可詢問車削？|可依圖加工軸套、階梯軸、螺紋法蘭與管路接頭。|Which parts can be turned?|We machine sleeves, stepped shafts, threaded flanges and pipe fittings to your drawings.|どんな旋削部品を依頼できますか？|図面に基づき、ブッシュ、段付き軸、ねじ込みフランジ、配管継手を加工します。',
'何時可評估車銑複合加工？|同一工件有徑向孔、平面或偏心特徵時，可一併評估。|When should I consider turn-mill machining?|We can assess turn-mill machining for parts with cross holes, flats or off-centre features.|複合加工を検討するのはどんな場合ですか？|同じ部品に径方向の穴、平面部、偏心部がある場合です。',
'法蘭圖要標哪些尺寸？|請標示配合內徑、法蘭厚度與螺栓孔分布圓直徑。|What should a flange drawing show?|Mark the mating bore diameter, flange thickness and bolt circle diameter.|フランジ図面には何を記載しますか？|はめあい部の内径、フランジ厚さ、ボルト穴のピッチ円直径を明記してください。',
'孔徑公差最小能做到多少？|孔徑公差最小可達 0.001 mm，實際依圖面、材質、孔徑尺寸與量測條件確認。|How tight can a hole tolerance be?|Hole tolerance can be as tight as 0.001 mm. We confirm it against the drawing, material, hole size and measurement conditions.|穴公差はどこまで対応できますか？|穴公差は最小 0.001 mm まで対応可能です。図面、材質、穴径、測定条件に応じて確認します。',
'平面度能做到多少？|依圖面、材質與尺寸大小判斷。|What flatness can you achieve?|We judge flatness against the drawing, material and part size.|平面度はどこまで対応できますか？|図面、材質、寸法に応じて判断します。'],
'manufacturing/cnc-milling': [
'哪些工件可評估銑削？|設備底板、腔體、支架及治具零件可依圖評估銑削。|Which parts can you mill?|We review drawings for equipment baseplates, chambers, brackets and fixture components.|どんな部品のフライス加工を相談できますか？|装置用ベースプレート、チャンバー、ブラケット、治具部品の図面をもとに加工を検討します。',
'多面加工或斜孔怎麼評估？|可依圖面特徵，結合自有設備與協力資源評估四軸或五軸加工。|How do you assess parts with angled holes or multiple faces?|We review the geometry and plan four- or five-axis milling using our own equipment and manufacturing partners.|多面加工や斜め穴にはどう対応しますか？|図面の形状を確認し、自社設備と協力先を活用して4軸・5軸加工を検討します。',
'深腔要標哪些尺寸？|請標示腔深、內角半徑及底部保留厚度。|What dimensions matter for a deep pocket?|Specify pocket depth, inside corner radius and remaining floor thickness.|深いポケットの必要寸法は何ですか？|深さ、内隅の半径、底部の残り厚さをご指定ください。',
'孔徑公差最小能做到多少？|孔徑公差最小可達 0.001 mm，實際依圖面、材質、孔徑尺寸與量測條件確認。|How tight can a hole tolerance be?|Hole tolerance can be as tight as 0.001 mm. We confirm it against the drawing, material, hole size and measurement conditions.|穴公差はどこまで対応できますか？|穴公差は最小 0.001 mm まで対応可能です。図面、材質、穴径、測定条件に応じて確認します。',
'平面度能做到多少？|依圖面、材質與尺寸大小判斷。|What flatness can you achieve?|We judge flatness against the drawing, material and part size.|平面度はどこまで対応できますか？|図面、材質、寸法に応じて判断します。'],
'manufacturing/sheet-metal': [
'設備外殼可委託哪些工序？|可依外殼或框架成品圖評估折彎、焊接、表面處理與組裝。|Which operations can I request for an enclosure?|We review enclosure and frame drawings for bending, welding, finishing and assembly.|装置カバーの製作では、どの工程を依頼できますか？|カバーやフレームの完成図から、曲げ・溶接・表面処理・組立の範囲を確認します。',
'多款箱體如何詢價？|各款請分列圖號、材質、板厚與數量。|How do I request a quote for several enclosure designs?|List the drawing number, material, sheet thickness and quantity for each design.|複数の筐体をまとめて見積依頼できますか？|種類ごとに図番、材質、板厚、数量をお知らせください。',
'散熱孔要如何標示？|請標出孔徑或開孔尺寸、孔距、接頭開孔位置與外觀面。|What should I mark for a vented panel?|Show vent sizes, spacing, connector cutout positions and visible surfaces.|放熱穴の図面には何を記載しますか？|開口寸法、穴の間隔、コネクタ用開口の位置、外観面を明記してください。',
'可以做哪些表面處理？|請在圖面或需求中註明表面處理種類與規格（例如烤漆），上元協調後段處理並確認外觀與驗收條件。|Which surface treatments can I request?|State the finish and its specification on the drawing or in your request, such as a baked paint finish. We coordinate the finishing step and confirm appearance and acceptance conditions.|どのような表面処理を依頼できますか？|図面または依頼内容に表面処理の種類と仕様（例：塗装）を明記してください。後工程を調整し、外観と検収条件を確認します。',
'鈑金件的尺寸如何確認？|成品尺寸、孔位與折彎依圖面確認，可使用 ZEISS WMM850 三次元量測；量測項目請在詢價時指定。|How are sheet metal part dimensions checked?|Finished dimensions, hole positions and bends are checked against the drawing. A ZEISS WMM850 coordinate measuring machine is available; please specify the features to measure when you request a quote.|板金部品の寸法はどう確認しますか？|完成寸法、穴位置、曲げは図面に基づいて確認します。ZEISS WMM850 三次元測定機を使用でき、測定項目はお見積り時にご指定ください。'],
'manufacturing/fixtures': [
'可以洽詢哪些治具？|可依工件與作業流程評估定位、夾持、組裝或檢測治具。|What types of fixtures can you quote?|We assess locating, clamping, assembly and inspection fixtures based on your workpiece and process.|どのような治具の製作を依頼できますか？|ワークと作業手順に合わせ、位置決め・クランプ・組立・検査用の治具を検討します。',
'沒有治具圖也能詢價嗎？|可先提供工件圖與現場照片，說明要固定或檢查的部位。|Can I start without a fixture drawing?|Send a part drawing and workplace photos. Identify the areas to hold or inspect.|治具図面がなくても相談できますか？|ワーク図と現場写真を添え、固定箇所や検査箇所をお知らせください。',
'滑軌式治具要說明哪些動作？|請標示滑動方向、行程、停止位置與裝卸空間。|What should I specify for a sliding fixture?|Show the direction of travel, stroke, stop positions and loading clearance.|スライド治具にはどんな情報が必要ですか？|移動方向、ストローク、停止位置、着脱スペースをご指定ください。',
'治具報價需要提供什麼？|請提供工件圖與現場照片，並標明定位基準、夾持方式、檢測項目及允收條件，也請說明是否有樣件。|What do you need to quote a fixture?|Send a part drawing and workplace photos, mark the locating datums, clamping method, inspection items and acceptance conditions, and tell us whether a sample part is available.|治具の見積りに必要な情報は？|ワーク図面と現場写真をお送りいただき、位置決め基準、クランプ方式、検査項目、合否条件、サンプルの有無をお知らせください。',
'治具材質如何選擇？|依治具用途選用，常見有 A5052 鋁合金、MIC-6 鑄鋁板、S45C／S50C 及 FC250 鑄鐵，可依工件與使用方式討論。|How do I choose a fixture material?|The choice depends on the fixture use. Common options are A5052 aluminum alloy, MIC-6 cast aluminum plate, S45C/S50C and FC250 cast iron; we can discuss them against your part and operation.|治具の材質はどう選びますか？|治具の用途に応じて選定します。一般的には A5052 アルミニウム合金、MIC-6 アルミ鋳造板、S45C／S50C、FC250 鋳鉄があり、ワークと使い方に応じてご相談いただけます。'],
'applications/semiconductor': [
'可詢問哪些半導體設備零件？|可依圖評估晶圓載台、搬送機構件、腔體零件與流道塊。|Which semiconductor equipment parts can you quote?|We review drawings for wafer stages, transfer components, chamber parts and manifold blocks.|どのような半導体製造装置部品の加工を依頼できますか？|ウェーハステージ、搬送機構部品、チャンバー部品、マニホールドなどの加工を図面に基づいて検討します。',
'詢價時要說明零件的用途嗎？|請說明設備內的安裝位置與配合功能。|What application details should I include?|Describe where the part is installed and how it interfaces with adjacent components.|用途の説明は必要ですか？|装置内の取付位置と相手部品との関係をお知らせください。',
'吸附盤平面度要如何指定？|請在圖面圈出有效接觸區與平面度量測範圍。|How should I specify flatness on a vacuum chuck?|Mark the working contact area and the region to measure for flatness.|吸着盤の平面度はどう指定しますか？|有効接触面と平面度の測定範囲を図面に示してください。',
'公差與平面度能做到多少？|孔徑公差最小可達 0.001 mm，平面度依圖面、材質與尺寸大小判斷。|What tolerance and flatness can you achieve?|Hole tolerance can be as tight as 0.001 mm. Flatness is judged against the drawing, material and part size.|公差と平面度はどこまで対応できますか？|穴公差は最小 0.001 mm まで対応可能です。平面度は図面、材質、寸法に応じて判断します。',
'真空腔體可以做氦氣測漏嗎？|可以。使用 ULVAC HELIOT 711 氦氣測漏儀，允收漏率依客戶圖面及技術規範確認。|Can you helium leak test vacuum chambers?|Yes. We use a ULVAC HELIOT 711 helium leak detector, and the acceptable leak rate follows your drawing and technical specification.|真空チャンバーのヘリウムリーク試験は可能ですか？|可能です。ULVAC HELIOT 711 ヘリウムリークディテクタを使用し、許容リークレートはお客様の図面・技術仕様に基づいて確認します。'],
'applications/bellows': [
'波紋管可單獨採購嗎？|成型式與焊接式真空波紋管可單獨採購，也可搭配法蘭。|Can I order bellows separately?|Formed and welded vacuum bellows are available separately or with flanges.|ベローズ単体で購入できますか？|成形・溶接ベローズは単体でもフランジ付きでもご相談いただけます。',
'搭配法蘭要提供什麼？|請說明兩端的 KF、CF 或 ISO 規格與公稱口徑。|What flange details do you need?|Specify the KF, CF or ISO connection and nominal size at each end.|フランジの指定方法は？|両端それぞれの規格（KF・CF・ISO）と呼び径をお知らせください。',
'不確定管型時怎麼辦？|可先附上零件全貌與兩端近照。|What if I am unsure of the type?|Send a photo of the whole part and close-ups of both ends.|形式が分からない場合は？|部品全体の写真と両端の拡大写真をお送りください。',
'波紋管可以做氦氣測漏嗎？|可以。使用 ULVAC HELIOT 711 氦氣測漏儀，允收漏率依客戶圖面及技術規範確認。|Can bellows be helium leak tested?|Yes. We use a ULVAC HELIOT 711 helium leak detector, and the acceptable leak rate follows your drawing and technical specification.|ベローズのヘリウムリーク試験は可能ですか？|可能です。ULVAC HELIOT 711 ヘリウムリークディテクタを使用し、許容リークレートはお客様の図面・技術仕様に基づいて確認します。',
'波紋管可以選哪些材質？|供應 SUS304、SUS316 及 SUS316L 不鏽鋼，詢價時請說明使用條件與需求。|Which materials are available for bellows?|We supply SUS304, SUS316 and SUS316L stainless steel. Please describe the operating conditions and requirements when you request a quote.|ベローズの材質は何が選べますか？|SUS304、SUS316、SUS316L のステンレス鋼を供給しています。お見積り時に使用条件とご要望をお知らせください。'],
'manufacturing/welding': [
'波紋管可焊接哪些部位？|可依接合圖評估波紋管與真空法蘭、直管端或管件的焊接。|Which bellows joints can you weld?|We review drawings for welds between bellows and vacuum flanges, tube ends or fittings.|ベローズとどのような部品の溶接を依頼できますか？|ベローズと真空フランジ、直管端、管継手との溶接を図面に基づいて検討します。',
'可否沿用舊法蘭只換管身？|不承接沿用舊法蘭的換管維修。整組換新可提供原件尺寸或圖面。|Can I reuse old flanges and replace just the bellows?|We do not reuse old flanges for repairs. Send the original dimensions or drawing for a complete replacement.|旧フランジを再利用して管だけ交換できますか？|旧フランジを再利用する修理は承っていません。一式交換の場合は現品寸法や図面をお送りください。',
'焊後總長如何標註？|請指定量測起點、終點、單位及公差。|How should I specify the length after welding?|Mark both measurement endpoints, the units and the tolerance.|溶接後の全長はどう指定しますか？|測定の始点と終点、単位、公差を明記してください。',
'氦氣測漏使用什麼設備？|使用 ULVAC HELIOT 711 氦氣測漏儀，可採真空噴氦法或吸槍法；允收漏率依客戶圖面及技術規範確認。|What equipment do you use for helium leak testing?|We use a ULVAC HELIOT 711 helium leak detector, with the vacuum helium spray or sniffing method. The acceptable leak rate follows your drawing and technical specification.|ヘリウムリーク試験にはどの装置を使いますか？|ULVAC HELIOT 711 ヘリウムリークディテクタを使用し、真空ヘリウムスプレー法またはスニッフィング法で試験します。許容リークレートはお客様の図面・技術仕様に基づいて確認します。'],
'applications/server-liquid-cooling': [
'液冷管路可詢問哪些組件？|可依管路配置評估金屬波紋管、金屬編織軟管與接頭組件。|Which liquid cooling components can I request?|We review routing drawings for metal bellows, braided metal hoses and fittings.|液冷配管にはどのような部品を使えますか？|配管経路に合わせて、金属ベローズ、金属製ブレードホース、継手部品を検討します。',
'兩端接頭朝向不同怎麼辦？|請在圖面標示兩端方向與安裝角度。|What if the ends face different directions?|Mark each fitting orientation and the installation angle on the drawing.|両端の向きが違う場合は？|両端の継手の向きと取付角度を図面に示してください。',
'U 型管路要提供哪些尺寸？|請提供中心線間距、安裝外形與彎曲半徑。|What dimensions matter for a U-shaped route?|Provide centerline spacing, the installation envelope and bend radius.|U字配管に必要な寸法は？|中心線間の距離、取付スペースの外形、曲げ半径をお知らせください。'],
'assembly': [
'可以自備部分零件嗎？|可由客戶提供部分零件，上元配合加工、代購標準件及組裝。|Can I supply some of the parts?|You can supply parts and ask us to machine others, source standard components and assemble the module.|部品の一部を支給できますか？|支給品を使った組立が可能です。部品加工や標準品の調達もご相談いただけます。',
'如何確認分工？|請在組裝圖或 BOM 區分客供件、委製件與代購件。|How do we assign sourcing responsibilities?|Identify customer-supplied, made-to-order and purchased parts on the assembly drawing or BOM.|分担はどう指定しますか？|組立図や部品表で支給品、製作品、調達品を区別してください。',
'交付前的檢查要如何指定？|請提供安裝基準、滑軌行程及需要確認的作動項目。|How do I specify pre-delivery checks?|List mounting datums, slide travel and the movements to check.|納入前の確認事項は？|取付基準、スライドのストローク、動作確認項目をお知らせください。',
'可以從打樣開始嗎？|可以。從打樣、小量試作到批次供應，依下一道工序確認模組交付時的組裝狀態。|Can I start with a prototype?|Yes. From prototypes and small trial runs to batch supply, we confirm the assembly state at delivery against your next process.|試作から始められますか？|はい。試作・少量から量産までの供給に対応し、次工程に合わせて納品時の組立状態を確認します。',
'組裝後會做哪些檢查？|依 ISO 9001:2015 品質管理系統及專案要求安排量測、組裝檢查與功能測試，確認需隨貨提供的紀錄。|What checks are done after assembly?|Under our ISO 9001:2015 quality management system and your project requirements, we arrange measurement, assembly checks and functional tests, and confirm the records to ship with the parts.|組立後にどのような検査をしますか？|ISO 9001:2015 品質マネジメントシステムと案件の要求に基づき、測定、組立検査、機能試験を手配し、納品時に添付する記録を確認します。']
};
