# Navigation and service photos

Updated 2026-12-11. Keep About first in every locale: About, Machining, Vacuum bellows welding & sales, Server liquid-cooling bellows, Subassembly, Quality, Contact. The global bellows navigation label is 真空波紋管供應與焊接 (zh-Hant), Vacuum bellows (en), and 真空用ベローズ (ja); keep the original destination `/applications/bellows/` and its localized equivalents.

After regenerating HTML, run from the website root:

```sh
node scripts/update-service-galleries.mjs .
python3 scripts/apply_company_story.py .
```

The update is idempotent. It preserves the first navigation item, the fixture detail pages and the configured related photos (13 turning, 6 milling, 6 semiconductor, 5 fixtures, 5 sheet metal, 7 bellows welding, and 9 on the bellows supply detail page). The five machining detail pages and vacuum bellows page omit their repeated homepage cover and display the related gallery directly after the heading. The former standalone bellows welding page retains its existing layout. The existing assembly text, quality information and original ISO PDF stay in their source files.

The separate server liquid-cooling pages at `/applications/server-liquid-cooling/` and its localized equivalents contain seven original WebP photos (six portrait product configurations and one landscape application illustration). Keep their dedicated gallery, localized titles, language-switcher links, and sitemap entries. Keep their navigation item immediately after vacuum bellows, without adding a duplicate tile to the machining index.

Use `/images/cnc-turning-cover-20261211.webp` for the turning / CNC turn-mill selection tile on the homepage and machining index, in all locales and preview. Keep the full 2048 × 1536 photo visible and do not add it to the turning detail gallery.

Use `/images/cnc-milling-cover-20261211.jpg` for the CNC milling selection tile on the homepage and machining index, in all locales and preview. Preserve the full 1152 × 864 original JPEG photo and leave the six detail-gallery photos unchanged.

The machining index contains only turning / CNC turn-mill, CNC milling, semiconductor equipment parts, sheet metal welding, and custom fixtures. Keep bellows welding, bellows supply and subassembly tiles out of the machining index in all three languages and the preview. Their independent pages, images, and global navigation remain available.

The current deployed preview uses the same hosted image assets as the main website. Apply equivalent content updates to the preview page map whenever source HTML changes.

Composite-image gallery panels open in the generated `assets/photo-views/` HTML pages. These static views display only the selected quadrant of the existing image at its original 3:2 aspect ratio, without modifying the image or requiring JavaScript. Do not restore `parts-b.webp#panel=…` links: a browser does not crop a raster image from its URL fragment. The generator also updates these links in the preview page map. Photo views are marked `noindex` and excluded from the content-page generator and sitemap.

## Service detail main images

The five machining detail routes and the vacuum bellows route are gallery-only after the title; do not reintroduce a homepage cover or self-linking service card. The homepage and machining category retain their selection tiles. The standalone welding route retains its static main image.

The generator applies these route-specific layouts to published HTML and preview entries. Do not restore the extra turning, milling, fixture or assembly selection cards on the semiconductor page, or the extra service selection card on either bellows page. Their appropriate entries remain available from the homepage, scoped manufacturing index or shared navigation. All configured related photos and their enlargement links are preserved. The turning, milling and sheet metal galleries use the approved 2048 × 1536 WebP originals. The semiconductor gallery uses five 2048 × 1536 WebP originals and one 1448 × 1086 WebP converted from the supplied PNG. The bellows welding gallery uses seven supplied WebP originals (2048 × 1536 or 2048 × 1152). The vacuum bellows gallery retains two non-cover original photos and references the same seven supplied originals. Its two composite panels that duplicate homepage tiles are omitted. The fixtures gallery uses five supplied photos in WebP format at their source dimensions (2048 × 1536, 1672 × 941, or 1448 × 1086). The other preview entries and its existing header, contact layout and company story remain unchanged.

## Complete company story

Approved complete stories live in `content/company-story/zh-Hant.md`, `en.md` and `ja.md`. Keep the founder's introduction and all six chapters in each language. The story sits below the About hero and before the existing service-area section; the hero includes a `#company-story` entry link.

`apply_company_story.py` uses only Python's standard library. It is idempotent and patches the three About pages and their preview entries. It preserves the preview's existing certification header and short inquiry layout, all other preview entries, and existing mailto handling. Its CSS is scoped to the story and embedded in the preview with explicit markers.

The two user-provided images are preserved without editing as `assets/company-story-uav-20261215.webp` (2048 × 1536) and `assets/company-story-charging-20261215.webp` (2048 × 1152), replacing the old composite in all three About pages and the preview. The old image remains in the repository for historical rollback, not displayed or indexed on these pages. Story images link directly to the originals in a new tab. The desktop gallery uses equal-height frames with contain sizing; mobile uses each image’s natural ratio. Do not label these images as verified tests, customer deliveries or factory photographs, and do not copy any display values from the images into product specifications. Current copy uses multi-rotor hydrogen UAV and 5 kW-class generator wording, without first/smallest claims.

## Articles

Traditional Chinese only, added 2026-12-25. Titles, dates and photos live in `content/articles/articles.json`, the text in `content/articles/<slug>.html`. After editing, run from the website root:

```sh
python3 scripts/build_articles.py
```

It rebuilds `/articles/` and every article page with the current header and footer from `contact/index.html`, and refreshes their sitemap entries. For a new article, add an entry to the JSON file, a matching fragment and two photos in `images/articles/` (1200 × 900 and a `-640` copy), then add the page to the map in `assets/v21.js` and to the home page list if it should appear there. Add an `updated` time to the JSON entry when the text changes. Worked examples use assumed hours, never quoted prices. Do not name customers or partner shops.

## Lighter photo copies

Since 2026-12-25 the photos on 13 routes in all three languages carry `srcset` and `sizes`, so phones download the 800 or 1200 pixel copies in `images/sized/` and large screens still get the approved originals. Enlargement links point to the originals. The two bellows pages are left out because `assets/bellows.js` swaps the main photo's `src`. When a photo is replaced, make new copies or remove its `srcset`. `update-service-galleries.mjs` does not write these attributes.

## Site icon

`images/favicon.svg` is the drawing: white 上元 on `#101a25`. `images/favicon.png` (192 px), `apple-touch-icon.png` (180 px, square corners) and `favicon.ico` (32 and 48 px from the drawing, 16 px drawn pixel by pixel) come from it. Every page links the ICO, the PNG and the touch icon. Google asks for a stable icon address, so raise `?v=` only when the artwork changes.
