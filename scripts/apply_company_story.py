#!/usr/bin/env python3
"""Publish the localized company profile on the three About pages and preview."""

from __future__ import annotations

import argparse
import hashlib
import html
import json
import re
from pathlib import Path

STORY_START = "<!-- company-story:start -->"
STORY_END = "<!-- company-story:end -->"
CSS_START = "/* company-story:start */"
CSS_END = "/* company-story:end */"
PDF = "/documents/HiPrime-Company-Profile-2026-ZH.pdf"
ISO = "/documents/iso-9001-2015-ARES-TW-I2603039Q.pdf"
LINE = "https://line.me/ti/p/eM1nKwsBaR"
EMAIL = "benson@worldwidetw.com"
LOCALES = {
    "zh-Hant": {
        "route": "/about/", "prefix": "", "name": "上元先進股份有限公司", "focus": "精密加工與製造整合",
        "address": "台南市永康區中正二街 586 號", "phone": "06-2316-589",
        "download": "下載公司型錄", "language": "繁中", "contact": "傳圖詢價",
        "read": "讀創辦人的話", "info": "供應商資料", "services": "加工實例",
        "quality": "品質檢驗", "energy": "崇瀚動能",
    },
    "en": {
        "route": "/en/about/", "prefix": "/en", "name": "HiPrime Advanced Co., Ltd.", "focus": "Precision Machining & Integration",
        "address": "No. 586, Zhongzheng 2nd St., Yongkang Dist., Tainan, Taiwan", "phone": "+886 6 231 6589",
        "download": "Download company profile", "language": "Traditional Chinese", "contact": "Request a quote",
        "read": "Founder’s note", "info": "Supplier details", "services": "Machining",
        "quality": "Inspection", "energy": "CHONEX",
    },
    "ja": {
        "route": "/jp/about/", "prefix": "/jp", "name": "上元先進股份有限公司", "focus": "精密加工と一貫生産",
        "address": "台湾 台南市永康区中正二街586号", "phone": "+886 6 231 6589",
        "download": "会社案内をダウンロード", "language": "繁体字中国語", "contact": "図面で見積依頼",
        "read": "創業者の言葉", "info": "会社情報", "services": "加工事例",
        "quality": "品質検査", "energy": "崇瀚動能",
    },
}

# Dimensions of the original embedded images. No resampling or external assets.
SIZES = {
    "cover": (1800, 1013), "founder": (1400, 788), "origin": (871, 1306),
    "turning": (1762, 992), "partners": (840, 473), "sheet-metal": (1396, 1047),
    "bellows": (1402, 788), "components": (902, 676), "gas-panel": (679, 679),
    "wafer-heater": (1398, 787), "inspection": (1008, 566), "iso": (435, 630),
    "uav": (736, 552), "charger": (981, 552), "fuel-cell": (1500, 843),
    "h2-5000": (1388, 1040), "integration": (1402, 788), "semiconductor": (1400, 788),
    "milestones": (1402, 789), "line": (358, 358),
}
PHOTO = re.compile(r"!\[(.+?)\]\((/images/profile-2026-([a-z0-9-]+)\.(?:jpg|png))\)")
esc = html.escape


def photo(block: str) -> str:
    caption, src, key = PHOTO.fullmatch(block).groups()
    width, height = SIZES[key]
    loading = 'fetchpriority="high"' if key == "cover" else 'loading="lazy" decoding="async"'
    image = f'<img src="{src}" width="{width}" height="{height}" alt="{esc(caption)}" {loading}>'
    if key == "cover":
        return image
    dest = {"iso": ISO, "line": LINE}.get(key, src)
    return (f'<figure class="profile-figure photo-{key}">'
            f'<a href="{dest}" target="_blank" rel="noopener">{image}</a>'
            f'<figcaption>{esc(caption)}</figcaption></figure>')


def table(block: str, title: str) -> str:
    rows = [[esc(cell.strip()) for cell in row.strip("|").split("|")] for row in block.splitlines()]
    head, separator, *data = rows
    if not data or any(len(row) != len(head) for row in rows) or any(s != "---" for s in separator):
        raise ValueError(f"Invalid table: {title}")
    columns = "".join(f'<th scope="col">{cell}</th>' for cell in head)
    lines = []
    for first, *cells in data:
        values = "".join(f'<td data-label="{label}">{cell}</td>' for label, cell in zip(head[1:], cells))
        lines.append(f'<tr><th scope="row">{first}</th>{values}</tr>')
    return (f'<table class="profile-data cols-{len(head)}" aria-label="{esc(title)}">'
            f'<thead><tr>{columns}</tr></thead><tbody>{"".join(lines)}</tbody></table>')


def render_blocks(blocks: list[str], title: str) -> str:
    result = []
    for b in blocks:
        if b.startswith("#### "):
            title = b[5:]
            result.append(f'<h3>{esc(title)}</h3>')
        elif b.startswith("|"):
            result.append(table(b, title))
        elif b.startswith("> "):
            result.append(f'<p class="profile-quote">{esc(b[2:])}</p>')
        elif b.startswith("*") and b.endswith("*"):
            result.append(f'<p class="profile-note">{esc(b[1:-1])}</p>')
        else:
            result.append(f'<p>{esc(b)}</p>')
    return "".join(result)


def actions(labels: dict[str, str], size: str, version: str) -> str:
    return (f'<div class="profile-actions"><a class="profile-download" href="{PDF}?v={version}" '
            f'download="HiPrime-Company-Profile-2026-ZH.pdf" type="application/pdf" hreflang="zh-Hant">'
            f'<span>{labels["download"]} ↓</span><small>PDF · {labels["language"]} · {size} MB</small></a>'
            f'<a class="profile-contact" href="#contact">{labels["contact"]} ↗</a></div>')


def render_profile(root: Path, locale: str, labels: dict[str, str]) -> tuple[str, str, str]:
    source = (root / "content/company-story" / f"{locale}.md").read_text(encoding="utf-8")
    cover, *pages = re.split(r"(?m)^## ", source.strip())
    title, subtitle, tagline, lead = cover.strip().split("\n\n")
    pictures = PHOTO.findall(source)
    if len(pages) != 15 or [key for _, _, key in pictures] != list(SIZES):
        raise ValueError(f"Incomplete profile: {locale}")
    for src in [PDF, ISO] + [src for _, src, _ in pictures]:
        if not (root / src.lstrip("/")).is_file():
            raise FileNotFoundError(src)
    catalog = (root / PDF.lstrip("/")).read_bytes()
    version = hashlib.sha256(catalog).hexdigest()[:10]
    buttons = actions(labels, f"{len(catalog) / 1_000_000:.1f}", version)
    split = {"zh-Hant": "到一座", "en": "to a Generator", "ja": "一台の"}[locale]
    heading = esc(title[2:]).replace(split, "<br>" + split, 1)
    prefix = labels["prefix"]
    parts = [
        '<section class="profile-cover" id="about"><div class="profile-front">',
        '<div class="profile-intro"><p class="profile-kicker">HIPRIME ADVANCED　/　2010 — 2026</p>',
        f'<h1>{heading}</h1><p class="profile-sub">{esc(subtitle)}</p>',
        f'<p class="profile-tag">{esc(tagline)}</p>{buttons}',
        f'<div class="profile-jump"><a href="#company-story">{labels["read"]} ↓</a>'
        f'<a href="#company-summary">{labels["info"]} ↓</a></div></div>',
        f'<div class="profile-photo">{photo(lead)}<p>{labels["name"]}<small>{labels["focus"]}</small></p></div></div></section>',
        STORY_START, '<div class="company-story" id="company-story">',
    ]
    for number, page in enumerate(pages, 2):
        label, title, *blocks = page.strip().split("\n\n")
        if not title.startswith("### "):
            raise ValueError(f"Missing heading on page {number}")
        title = title[4:]
        images = [photo(b) for b in blocks if PHOTO.fullmatch(b)]
        text = [b for b in blocks if not PHOTO.fullmatch(b)]
        ident = "company-story-title" if number == 2 else f"company-story-chapter-{number - 1}"
        wide = number in (5, 8, 10, 11, 12, 14)
        divider = len(text)
        if wide:
            divider = next((i for i, b in enumerate(text) if b.startswith(("#### ", "|"))), len(text))
        page_heading = esc(title)
        if number == 16 and locale != "en":
            page_heading = page_heading.replace("。", "。<wbr>", 1)
        parts.extend([
            f'<section class="profile-page profile-p{number}" aria-labelledby="{ident}">',
            '<div class="profile-inner">',
            f'<div class="profile-pair{" profile-wide" if wide else ""}">',
            '<div class="profile-text">',
            f'<p class="profile-kicker"><span>{number:02}</span>{esc(label)}</p>',
            f'<h2 id="{ident}">{page_heading}</h2>',
            render_blocks(text[:divider], title),
        ])
        if number == 16:
            parts.append(f'<address><b>{labels["name"]}</b><br>{labels["address"]}<br>'
                         f'<a href="tel:+88662316589">{labels["phone"]}</a> · '
                         f'<a href="mailto:{EMAIL}">{EMAIL}</a><br><a href="{prefix}/">hipradv.com</a></address>{buttons}')
        parts.append(f'</div><div class="profile-photos">{"".join(images)}</div></div>')
        if divider < len(text):
            parts.append(f'<div class="profile-tables">{render_blocks(text[divider:], title)}</div>')
        parts.append('</div></section>')
    parts.extend([
        f'<div class="profile-links"><a href="{prefix}/manufacturing/">{labels["services"]} ↗</a>',
        f'<a href="{prefix}/quality/">{labels["quality"]} ↗</a>',
        f'<a href="https://cnxpwr.com/" target="_blank" rel="noopener">{labels["energy"]} ↗</a></div>',
        '</div>', STORY_END,
    ])
    return "".join(parts), pictures[0][1], esc(pictures[0][0])


def apply_body(body: str, profile: str) -> str:
    cover = re.search(r'<section\b[^>]*\bid="about"[^>]*>', body)
    if not cover or body.count(STORY_END) != 1 or body.index(STORY_END) < cover.start():
        raise ValueError("About cover or story boundary missing")
    return body[:cover.start()] + profile + body[body.index(STORY_END) + len(STORY_END):]


def replace_json_assignment(document: str, name: str, update) -> str:
    marker = f"const {name}="
    start = document.index(marker) + len(marker)
    value, consumed = json.JSONDecoder().raw_decode(document[start:])
    update(value)
    encoded = json.dumps(value, ensure_ascii=False, separators=(",", ":"))
    return document[:start] + encoded + document[start + consumed:]


def write_if_changed(path: Path, value: str) -> bool:
    previous = path.read_bytes().decode("utf-8")
    if previous == value:
        return False
    path.write_bytes(value.encode("utf-8"))
    return True


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("root", nargs="?", type=Path, default=Path(__file__).resolve().parents[1])
    args = parser.parse_args()
    root = args.root.resolve()
    changed: list[str] = []
    css = (root / "assets/company-story.css").read_text(encoding="utf-8").strip()
    version = hashlib.sha256(css.encode()).hexdigest()[:10]
    stylesheet = f"/assets/company-story.css?v={version}"
    profiles = {code: render_profile(root, code, labels) for code, labels in LOCALES.items()}
    for locale, labels in LOCALES.items():
        profile, image, alt = profiles[locale]
        path = root / labels["route"].strip("/") / "index.html"
        document = path.read_bytes().decode("utf-8")
        document = re.sub(r'<link\b[^>]*href="/assets/company-story\.css[^"<>]*"[^>]*>', "", document)
        document = document.replace("</head>", f'<link rel="stylesheet" href="{stylesheet}"></head>', 1)
        for prop, value in (("og:image", "https://hipradv.com" + image), ("og:image:alt", alt)):
            document = re.sub(f'<meta property="{prop}" content="[^"]*">', f'<meta property="{prop}" content="{value}">', document)
        if write_if_changed(path, apply_body(document, profile)):
            changed.append(path.relative_to(root).as_posix())

    preview_path = root / "preview/index.html"
    if preview_path.exists():
        preview = preview_path.read_bytes().decode("utf-8")

        def update_pages(pages):
            for locale, labels in LOCALES.items():
                page = pages[labels["route"]]
                page["body"] = apply_body(page["body"], profiles[locale][0])
                page["styles"] = [stylesheet if s.startswith("/assets/company-story.css") else s for s in page["styles"]]

        preview = replace_json_assignment(preview, "PAGES", update_pages)
        style = f"{CSS_START}\n{css}\n{CSS_END}"
        preview = re.sub(re.escape(CSS_START) + r".*?" + re.escape(CSS_END), lambda _: style, preview, flags=re.S)
        if write_if_changed(preview_path, preview):
            changed.append("preview/index.html")
    print(json.dumps({"updated": changed, "complete_stories": len(profiles)}, ensure_ascii=False))


if __name__ == "__main__":
    main()
