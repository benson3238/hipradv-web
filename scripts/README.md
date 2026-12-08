# Navigation and service photos

Updated 2026-12-09. Keep About first in every locale: About, Machining, Bellows, Subassembly, Quality, Contact.

After regenerating HTML, run from the website root:

```sh
node scripts/update-service-galleries.mjs .
```

The update is idempotent. It preserves the first navigation item, the fixture detail pages and four related photos on each machining and bellows detail page. Gallery pages retain their original main image. The existing assembly text, quality information and original ISO PDF stay in their source files.

The current deployed preview uses the same hosted image assets as the main website. Apply equivalent content updates to the preview page map whenever source HTML changes.
