# Navigation and service photos

Updated 2026-12-11. Keep About first in every locale: About, Machining, Vacuum bellows welding & sales, Server liquid-cooling bellows, Subassembly, Quality, Contact. The global bellows navigation label is 真空波紋管焊接與買賣 (zh-Hant), Vacuum bellows welding & sales (en), and 真空ベローズ溶接・販売 (ja); keep the original destination `/applications/bellows/` and its localized equivalents.

After regenerating HTML, run from the website root:

```sh
node scripts/update-service-galleries.mjs .
python3 scripts/apply_company_story.py .
```

The update is idempotent. It preserves the first navigation item, the fixture detail pages and the configured related photos (13 turning, 6 milling, 6 semiconductor, 5 fixtures, 5 sheet metal, 7 bellows welding, and 11 on the bellows supply detail page). Gallery pages retain their original main image. The existing assembly text, quality information and original ISO PDF stay in their source files.

The separate server liquid-cooling pages at `/applications/server-liquid-cooling/` and its localized equivalents contain seven original WebP photos (six portrait product configurations and one landscape application illustration). Keep their dedicated gallery, localized titles, language-switcher links, and sitemap entries. Keep their navigation item immediately after vacuum bellows, without adding a duplicate tile to the machining index.

The machining index contains only turning / CNC turn-mill, CNC milling, semiconductor equipment parts, sheet metal welding, and custom fixtures. Keep bellows welding, bellows supply and subassembly tiles out of the machining index in all three languages and the preview. Their independent pages, images, and global navigation remain available.

The current deployed preview uses the same hosted image assets as the main website. Apply equivalent content updates to the preview page map whenever source HTML changes.

Composite-image gallery panels open in the generated `assets/photo-views/` HTML pages. These static views display only the selected quadrant of the existing image at its original 3:2 aspect ratio, without modifying the image or requiring JavaScript. Do not restore `parts-b.webp#panel=…` links: a browser does not crop a raster image from its URL fragment. The generator also updates these links in the preview page map. Photo views are marked `noindex` and excluded from the content-page generator and sitemap.

## Service detail main images

Each of the seven service detail routes in all three languages has one static main image (`figure.tile.service-detail-photo`) in place of the old card linking back to itself. The page's `h1` supplies the service name; do not add the duplicate caption, arrow or self-link again. Keep the image's existing alternative text, dimensions and crop. The retained `tile` class preserves the existing single-image and mobile layout; scoped styles remove the link-like hover effect.

The generator applies this layout to both the published HTML and the corresponding 21 preview entries. Each detail page's main photo grid contains only its own static image. Do not restore the extra turning, milling, fixture or assembly selection cards on the semiconductor page, or the extra service selection card on either bellows page. Their appropriate entries remain available from the homepage, scoped manufacturing index or shared navigation. All configured related photos and their enlargement links are preserved. The turning, milling, semiconductor and sheet metal galleries use the approved 2048 × 1536 WebP originals. The bellows welding gallery uses seven supplied WebP originals (2048 × 1536 or 2048 × 1152). The bellows supply gallery retains its four original photos and references the same seven originals, without duplicating image files. The fixtures gallery uses five supplied photos in WebP format at their source dimensions (2048 × 1536, 1672 × 941, or 1448 × 1086). The other preview entries and its existing header, contact layout and company story remain unchanged.

## Complete company story

Approved complete stories live in `content/company-story/zh-Hant.md`, `en.md` and `ja.md`. Keep the founder's introduction and all six chapters in each language. The story sits below the About hero and before the existing service-area section; the hero includes a `#company-story` entry link.

`apply_company_story.py` uses only Python's standard library. It is idempotent and patches the three About pages and their preview entries. It preserves the preview's existing certification header and short inquiry layout, all other preview entries, and existing mailto handling. Its CSS is scoped to the story and embedded in the preview with explicit markers.

The user-provided image is preserved without editing as `assets/company-story-hydrogen.webp` (2048 × 1536). Story images link directly to the original in a new tab. Do not label this image as a verified test, customer delivery or factory photograph, and do not copy any display values from the image into product specifications. Current copy uses multi-rotor hydrogen UAV and 5 kW-class generator wording, without first/smallest claims.
