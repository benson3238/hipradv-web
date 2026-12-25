"""Build the Traditional Chinese article pages under /articles/.

Edit content/articles/articles.json (titles, dates, photos) and the matching
<slug>.html fragment, then run from the website root:

    python3 scripts/build_articles.py

Header and footer come from contact/index.html, so shared changes stay in sync.
The script also refreshes the article entries in sitemap.xml. Standard library only.
"""
import html
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SITE = "https://hipradv.com"
SOURCE = ROOT / "content/articles"
ARTICLES = json.loads((SOURCE / "articles.json").read_text(encoding="utf-8"))
INDEX = {
    "title": "CNC 加工技術文章",
    "description": "詢價前常碰到的問題：CNC 加工費用怎麼算、加工圖怎麼看、公差該標多少、車床和銑床怎麼選。由台南永康上元先進整理，用實際零件說明。",
    "lead": "詢價前常碰到的問題，整理成幾篇短文。費用怎麼算、圖怎麼看、公差該標多少，看完再傳圖也不遲。",
}
LINE = '<a class="button line-inquiry" href="https://line.me/R/ti/p/eM1nKwsBaR" target="_blank" rel="noopener noreferrer">LINE 傳圖詢價<svg aria-hidden="true" focusable="false" width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M3 13 13 3M4 3h9v9"/></svg></a>'
esc = lambda text: html.escape(text, quote=True)
NBSP = "\u00a0"


def dump(data):
    return '<script type="application/ld+json">' + json.dumps(data, ensure_ascii=False, separators=(",", ":")) + "</script>"


def shell():
    page = (ROOT / "contact/index.html").read_text(encoding="utf-8")
    analytics = page[page.index("<script async"):page.index('<meta charset="utf-8">')]
    organization = re.search(r'<script type="application/ld\+json">\{"@context":"https://schema.org","@type":\["Organization","LocalBusiness"\].*?</script>', page).group(0)
    header = page[page.index('<a class="skip"'):page.index("<main")]
    footer = page[page.index('<footer class="footer">'):page.index("</body>")]
    styles = {name: re.search(rf'/assets/{name}\?v=[\w-]+', page).group(0) for name in ("v21.css", "responsive.css")}
    return analytics, organization, header, footer, styles


ANALYTICS, ORGANIZATION, HEADER, FOOTER, STYLES = shell()


def page_header(path):
    """Point the language links at the other home pages: articles are in Chinese only."""
    out = HEADER.replace(' aria-current="page"', "").replace('class="header-quote" href="#contact"', 'class="header-quote" href="/contact/"')
    for old, new in (('href="/en/contact/"', 'href="/en/"'), ('href="/jp/contact/"', 'href="/jp/"')):
        assert out.count(old) == 2
        out = out.replace(old, new)
    assert out.count('<a href="/contact/" lang="zh-Hant"') == 2
    out = out.replace('<a href="/contact/" lang="zh-Hant"', f'<a href="{path}" lang="zh-Hant" aria-current="page"')
    current = 'aria-current="page"' if path == "/articles/" else 'aria-current="true"'
    assert out.count('<a href="/articles/">') == 1
    return out.replace('<a href="/articles/">', f'<a href="/articles/" {current}>')


def document(path, title, description, image, alt, kind, structured, body, extra=""):
    return f"""<!doctype html><html lang="zh-Hant"><head>
{ANALYTICS}<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>{esc(title)}</title><meta name="description" content="{esc(description)}"><meta name="theme-color" content="#101a25"><link rel="canonical" href="{SITE}{path}"><link rel="icon" href="/favicon.ico" sizes="16x16 32x32 48x48"><link rel="icon" href="/images/favicon.png?v=2" sizes="192x192" type="image/png"><link rel="apple-touch-icon" href="/apple-touch-icon.png"><link rel="stylesheet" href="{STYLES['v21.css']}"><meta property="og:site_name" content="上元先進"><meta property="og:type" content="{kind}"><meta property="og:title" content="{esc(title)}"><meta property="og:description" content="{esc(description)}"><meta property="og:url" content="{SITE}{path}"><meta property="og:image" content="{SITE}{image}"><meta property="og:image:alt" content="{esc(alt)}"><meta property="og:locale" content="zh_TW">{extra}<meta name="twitter:card" content="summary_large_image">{ORGANIZATION}<script defer src="/assets/v21.js?v=20261225"></script><link rel="stylesheet" href="/assets/service-links.css?v=20261212">{structured}<link rel="stylesheet" href="{STYLES['responsive.css']}"><link rel="stylesheet" href="/assets/articles.css?v=20261225"></head><body class="article-page">{page_header(path)}{body}{FOOTER}</body></html>
"""


def breadcrumb(items, path):
    return dump({"@context": "https://schema.org", "@type": "BreadcrumbList", "@id": f"{SITE}{path}#breadcrumb",
                 "itemListElement": [{"@type": "ListItem", "position": n, "name": name, "item": SITE + url} for n, (name, url) in enumerate(items, 1)]})


def groups(item):
    """Break a title only between its phrases."""
    return "".join(f'<span class="heading-group">{esc(part)}</span>' for part in item["heading"])


def tidy(fragment):
    """Keep a number and its unit on one line."""
    parts = re.split(r"(<svg.*?</svg>|<[^>]+>)", fragment, flags=re.S)
    unit = re.compile(r"(?<=\d) (?=(?:mm|μm|°C|分鐘|小時|分|件|度)(?![A-Za-z]))")
    return "".join(part if part.startswith("<") else unit.sub(NBSP, part) for part in parts)


def build_article(item):
    path = f"/articles/{item['slug']}/"
    date = item["published"][:10]
    stamp = item.get("updated", item["published"])
    body = tidy((SOURCE / f"{item['slug']}.html").read_text(encoding="utf-8").strip())
    heading = groups(item)
    services = "".join(f'<li><a href="{url}">{esc(name)} <span aria-hidden="true">→</span></a></li>' for url, name in item["services"])
    others = "".join(f'<li><a href="/articles/{other["slug"]}/">{esc(other["short"])} <span aria-hidden="true">→</span></a></li>' for other in ARTICLES if other is not item)
    title = f"{item['title']}｜上元先進"
    structured = dump({"@context": "https://schema.org", "@type": "Article", "@id": f"{SITE}{path}#article", "mainEntityOfPage": SITE + path,
                       "headline": item["title"], "description": item["description"], "image": [SITE + item["image"]], "inLanguage": "zh-Hant",
                       "datePublished": item["published"], "dateModified": stamp,
                       "author": {"@type": "Organization", "@id": f"{SITE}/#organization", "name": "上元先進股份有限公司", "url": f"{SITE}/"},
                       "publisher": {"@id": f"{SITE}/#organization"}})
    structured += breadcrumb([("首頁", "/"), ("技術文章", "/articles/"), (item["title"], path)], path)
    extra = f'<meta property="article:published_time" content="{item['published']}"><meta property="article:modified_time" content="{stamp}">'
    small = item["image"].replace(".webp", "-640.webp")
    main = f"""<main id="main"><article><header class="page-top article-top"><div class="wrap"><div class="article-trail"><a href="/">首頁</a><span aria-hidden="true">/</span><a href="/articles/">技術文章</a></div><h1>{heading}</h1><p><time datetime="{date}">{date.replace('-', '/')}</time>　上元先進</p></div></header>
<div class="article"><figure class="article-cover"><img src="{item['image']}" srcset="{small} 640w, {item['image']} 1200w" sizes="(max-width: 820px) calc(100vw - 40px), 780px" alt="{esc(item['alt'])}" width="1200" height="900" fetchpriority="high" decoding="async"></figure>
{body}
<aside class="article-cta"><h2>有圖要估價？</h2><p>傳圖面或照片過來，註明材質、數量和希望交期就可以。</p><div class="article-actions">{LINE}<a class="button" href="/contact/">填詢價表單</a><a class="article-tel" href="tel:+88662316589">06-2316589</a></div></aside></div></article>
<nav class="service-paths" aria-label="相關服務"><div class="wrap"><strong>相關服務</strong><ul>{services}</ul></div></nav><nav class="service-paths" aria-label="其他文章"><div class="wrap"><strong>其他文章</strong><ul>{others}</ul></div></nav></main>"""
    return path, document(path, title, item["description"], item["image"], item["alt"], "article", structured, main, extra)


def build_index():
    path = "/articles/"
    cards = "".join(f"""<li><a href="/articles/{item['slug']}/"><img src="{item['image'].replace('.webp', '-640.webp')}" srcset="{item['image'].replace('.webp', '-640.webp')} 640w, {item['image']} 1200w" sizes="(max-width: 760px) calc(100vw - 40px), (max-width: 1500px) 46vw, 675px" alt="" width="1200" height="900" loading="{'eager' if n < 2 else 'lazy'}" decoding="async"><h2>{groups(item)}</h2><p>{esc(item['summary'])}</p><time datetime="{item['published'][:10]}">{item['published'][:10].replace('-', '/')}</time></a></li>""" for n, item in enumerate(ARTICLES))
    main = f"""<main id="main"><section class="page-top article-top"><div class="wrap"><div class="article-trail"><a href="/">首頁</a><span aria-hidden="true">/</span><span>技術文章</span></div><h1>{INDEX['title']}</h1><p class="article-lead">{INDEX['lead']}</p></div></section><section class="section"><div class="wrap"><ul class="article-list">{cards}</ul></div></section></main>"""
    structured = dump({"@context": "https://schema.org", "@type": "CollectionPage", "@id": f"{SITE}{path}#page", "url": SITE + path, "name": INDEX["title"],
                       "description": INDEX["description"], "inLanguage": "zh-Hant", "publisher": {"@id": f"{SITE}/#organization"},
                       "mainEntity": {"@type": "ItemList", "itemListElement": [{"@type": "ListItem", "position": n, "url": f"{SITE}/articles/{item['slug']}/", "name": item["title"]} for n, item in enumerate(ARTICLES, 1)]}})
    structured += breadcrumb([("首頁", "/"), ("技術文章", path)], path)
    first = ARTICLES[0]
    return path, document(path, "CNC 加工技術文章｜費用、看圖、公差與車銑選擇｜上元先進", INDEX["description"], first["image"], first["alt"], "website", structured, main)


def update_sitemap(entries):
    file = ROOT / "sitemap.xml"
    text = file.read_text(encoding="utf-8")
    text = re.sub(rf"  <url>\n    <loc>{re.escape(SITE)}/articles/[^<]*</loc>.*?</url>\n", "", text, flags=re.S)
    block = "".join(f"  <url>\n    <loc>{SITE}{path}</loc>\n    <lastmod>{stamp}</lastmod>\n" + "".join(f"    <image:image><image:loc>{SITE}{image}</image:loc></image:image>\n" for image in images) + "  </url>\n" for path, stamp, images in entries)
    file.write_text(text.replace("</urlset>", block + "</urlset>"), encoding="utf-8")


def main():
    pages = [build_index()] + [build_article(item) for item in ARTICLES]
    for path, text in pages:
        target = ROOT / path.strip("/") / "index.html"
        target.parent.mkdir(parents=True, exist_ok=True)
        target.write_text(text, encoding="utf-8")
    newest = max(item.get("updated", item["published"]) for item in ARTICLES)
    entries = [("/articles/", newest, [])]
    for item in ARTICLES:
        fragment = (SOURCE / f"{item['slug']}.html").read_text(encoding="utf-8")
        images = [item["image"]] + re.findall(r'<img src="([^"]+)"', fragment)
        entries.append((f"/articles/{item['slug']}/", item.get("updated", item["published"]), images))
    update_sitemap(entries)
    print(f"Built {len(pages)} pages")


if __name__ == "__main__":
    main()
