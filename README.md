# 上元先進官網 · hipradv-web

三語靜態網站，沿用 `https://hipradv.com` 與原本的 GitHub Pages 部署方式。網頁不需要建置或安裝套件。

## 頁面位置

每種語言有 15 頁，共 45 頁。主選單有七個獨立網頁入口：首頁、關於我們、製造能力、半導體設備零件、產品應用、品質管理、聯絡我們。製造能力總覽有八張分類卡，每張都連到對應的加工詳細頁。

| 頁面 | 繁體中文 | English | 日本語 |
| --- | --- | --- | --- |
| 首頁 | `index.html` | `en/index.html` | `jp/index.html` |
| 關於我們 | `about/index.html` | `en/about/index.html` | `jp/about/index.html` |
| 製造能力 | `manufacturing/index.html` | `en/manufacturing/index.html` | `jp/manufacturing/index.html` |
| CNC 車床加工 | `manufacturing/cnc-turning/index.html` | `en/manufacturing/cnc-turning/index.html` | `jp/manufacturing/cnc-turning/index.html` |
| CNC 三軸銑床加工 | `manufacturing/cnc-milling/index.html` | `en/manufacturing/cnc-milling/index.html` | `jp/manufacturing/cnc-milling/index.html` |
| 車銑複合加工 | `manufacturing/turn-mill/index.html` | `en/manufacturing/turn-mill/index.html` | `jp/manufacturing/turn-mill/index.html` |
| 自動車床與批量零件 | `manufacturing/automatic-lathe/index.html` | `en/manufacturing/automatic-lathe/index.html` | `jp/manufacturing/automatic-lathe/index.html` |
| PEEK 與工程塑膠加工 | `manufacturing/engineering-plastics/index.html` | `en/manufacturing/engineering-plastics/index.html` | `jp/manufacturing/engineering-plastics/index.html` |
| 產品應用 | `applications/index.html` | `en/applications/index.html` | `jp/applications/index.html` |
| 品質管理 | `quality/index.html` | `en/quality/index.html` | `jp/quality/index.html` |
| 聯絡我們 | `contact/index.html` | `en/contact/index.html` | `jp/contact/index.html` |
| 半導體與光電設備零件 | `applications/semiconductor/index.html` | `en/applications/semiconductor/index.html` | `jp/applications/semiconductor/index.html` |
| 焊接與雷射焊接 | `manufacturing/welding/index.html` | `en/manufacturing/welding/index.html` | `jp/manufacturing/welding/index.html` |
| 鈑金加工 | `manufacturing/sheet-metal/index.html` | `en/manufacturing/sheet-metal/index.html` | `jp/manufacturing/sheet-metal/index.html` |
| 精密波紋管 | `applications/bellows/index.html` | `en/applications/bellows/index.html` | `jp/applications/bellows/index.html` |

共用樣式及手機選單位於 `assets/site.css`、`assets/site.js`。語言切換會前往目前頁面的對應語言。

製造能力總覽與八類詳細頁使用 `assets/manufacturing.css`。總覽桌面四欄、平板兩欄、手機單欄；整張分類卡可點選。五類切削加工詳細頁使用選定的產品大圖，文案統一為簡介、設備與製程能力、加工尺寸、加工材料及詢價與圖面重點。半導體頁前四類展開介紹同步說明製程與尺寸確認項目。焊接、鈑金與波紋管保留各自的產品介紹。製造能力不再重複 ZEISS 品質區塊，材料區同時列入金屬、PEEK 與其他工程塑膠。

加工尺寸欄保留各類零件需要確認的外形、長度、孔槽、壁厚與裝夾項目。依使用者要求，網站移除他牌機型範例、未確認尺寸數字、參考說明及外部型錄連結；先前研究資料保留於工作區備份，不作為上元設備規格。取得實際設備資料後再補入確認過的尺寸。

半導體六張卡片均有詳細入口：腔體、法蘭、結構件、搬運零件在原頁展開專屬內容；管路連到焊接頁的管路段落，波紋管連到獨立專頁。

內頁中段不再重複呈現詢價文字與按鈕。各頁原有詢價資料需求集中於最下方聯絡區，搭配聯絡詢價與 Email 入口；加工介紹、相關服務及常見問題先行呈現。

全站三語文案採用短句，分清服務內容、材料與詢價條件。「關於我們」介紹公司角色、服務原則與合作方式；首頁保留導覽摘要；品質管理說明檢驗流程與報告需求。內頁引言避免重述正文，不把照片中的外觀直接當成精度或性能保證。

## 修改與預覽

1. 開始前先在 GitHub Desktop 同步最新版本。
2. 編輯對應 HTML；全站共用文字或連結變更時，需同步三語頁面。
3. 使用本機網頁伺服器預覽（例如編輯器的 Live Server）。請從網站根目錄提供服務；直接雙擊 HTML 無法正確解析以 `/` 開頭的網站網址。
4. 確認桌面及手機畫面、各語言連結、電話與 Email。
5. 完成內容及圖片審閱後，再 Commit / Push 發布。

`CNAME`、`robots.txt` 與 `sitemap.xml` 保留正式網域。新增、刪除頁面時，同步 sitemap、canonical、hreflang 及相關導覽；`lastmod` 僅在頁面實際修改時更新。

## 圖片

五類切削加工使用使用者逐張選定的 `cnc-turning-selected.jpg`、`cnc-three-axis-selected.jpg`、`cnc-turnmill-selected.jpg`、`automatic-lathe-selected.jpg` 與 `peek-selected.jpg`。這些圖由內建影像生成工具製作，不是上元設備或交貨實績的實拍紀錄；不把圖片當作尺寸、公差或生產實績的證明。全站已移除 AI 圖片字樣與相關替代文字，製造相關頁尾保留產品與製程展示參考說明。

焊接主圖 `mfg-pipe-weld.jpg` 已由使用者確認保留。其餘焊接、鈑金及波紋管圖片沿用目前預覽版本，繼續逐張審閱。先前未獲採用的四張 `mfg-` 金屬加工照片及舊 PEEK 群組照已不再被網頁引用。

焊接頁的 `mfg-welded-frame.jpg` 已依使用者要求改為機械鈑金與加工底板，呈現通孔、螺紋孔及減重開口；`mfg-laser-weld.jpg` 依使用者提供的設備外型改為桌上型可傾斜焊接變位機，以夾頭固定圓形工件，未啟動的雷射頭對準管件與端環接縫。桌面扳手與內六角隨意擺放，保留擦拭布與使用痕跡，移除散落螺絲，左後方四層零件盒內放置軸套及小型加工件，無焊接亮點或火花。兩張皆由內建影像工具編輯，三語同步使用新圖與描述，原圖另有備份。

使用者已明確排除兩張機台、表面處理與模組組裝照片（`mfg-lathe`、`mfg-three-axis`、`mfg-finishing`、`mfg-assembly`），這四張沒有加入網站。表面處理與組裝只保留文字介紹。

法蘭、設備結構件及管路三類產品使用使用者提供的六格圖片原檔 `images/semiconductor-reference.png`，透過網頁樣式分別呈現；原檔像素未經重新生成或修改。

真空腔體改用獨立圖片 `images/semiconductor-parts.jpg`：依使用者要求，以六格原圖左上腔體為參考，使用內建影像編輯工具把背景改為一般工廠工作檯、素色牆面與零件架，並移除腔體上緣及側面的螺絲，保留空孔、螺紋孔與法蘭。此圖為產品展示參考，不代表上元實際廠房或交貨實績；原始六格截圖、前版照片與製作紀錄保留。首頁、應用總覽及半導體頁三語同步使用。

截圖來源為 513×686，各格約 226×170 像素。使用者指出晶圓搬運圖呈藍色、波紋管放大模糊後，這兩張改為獨立的 `wafer-handling.jpg` 與 `precision-bellows.jpg`：以所提供圖片為基礎，將搬運支架改為銀色金屬示意，並整理波紋管的清晰度。其來源為影像生成工具修整，不宣稱是高解析度實拍原照或實物細節的精確還原。原截圖完整保留；法蘭、設備結構件及管路仍顯示原圖。

日後取得高解析度原照，可換為獨立圖片並同步調整替代文字與來源標示；仍使用 `.reference-photo` 的區域需檢查裁切位置，避免把截圖中的文字一併顯示。

其他尚未提供原照的工廠、機台、鈑金及部分零件圖片同樣來自影像生成工具，不代表實際廠房、設備品牌、認證或交貨實績。頁面文字描述三軸銑削，未宣稱五軸加工能力。

`cmm-inspection.jpg` 使用使用者提供的 ZEISS WMM850 原始實拍照片，保留完整機台比例，沒有 AI 生成標示。舊 `micrometer-qc.jpg` 千分尺圖已移除，三語首頁與關於我們均改用 ZEISS 照片。

保留原本的 `favicon.png` 與 `line-qr.png`。汽車應用已移除。

替換照片時可維持相同檔名；請使用真正的 JPEG，建議比例 4:3，並同步確認圖片替代文字及來源紀錄。若改用公司實拍照片，確認來源與內容後再更新紀錄。

## 日本投資事業介紹

三語首頁、關於我們及聯絡我們加入「株式会社日本超特急部品（J-SEP）」及地址 `〒629-2534 京都府京丹後市大宮町下常吉181`。投資關係依使用者提供，未描述持股比例或母子公司關係。上元先進的聯絡資料與搜尋引擎公司地址維持台南永康。

公司名稱、地址與加工介紹參考 [日本公司官網](https://j-sep.co.jp/company)、[丹後機械工業協同組合](https://tango-tc.jp/company/763) 及 [中小機構介紹文章](https://seisansei.smrj.go.jp/case/20251014.html)。日本公司設備與交期不作為上元先進的設備或交付保證。

## 上線前內容確認

確認公司聯絡資料、實際加工能力、檢驗方式及可承接範圍。沒有證據的設備規格、公差、認證或特定產業資格，不應寫成保證。搜尋引擎收錄及排名仍取決於搜尋引擎處理與網站後續內容。

## 2026-12-08 三頁視覺更新

依使用者核准的本機預覽，更新繁體中文首頁、製造能力與品質管理三頁。採白底、簡短說明及互通導覽，製造能力保留 CNC 車削、銑削、治具、鈑金、焊接與精密波紋管。其他頁面及英、日文版本保留原內容。

三頁樣式為 assets/home.css；主圖 assets/hero-parts.jpg、焊接與波紋管搭配圖 assets/welding-bellows.jpg 均為內建影像工具產生的展示示意，頁面保留非交貨實績說明。assets/cmm-inspection.jpg 為原使用者提供的 ZEISS WMM850 實拍照片，像素未重新生成。未新增公差、量程、ISO 認證或製程所有權承諾。

正式版移除預覽 noindex 及尚未上線標示，保留三語 canonical/hreflang、公司結構化資料與獨立標題描述；sitemap 僅更新本次修改的三頁日期。
