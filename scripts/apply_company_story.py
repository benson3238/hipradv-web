#!/usr/bin/env python3
"""Add the approved complete company story to the three About pages and preview.

Uses only the Python standard library. Run after regenerating the site HTML.
The Markdown sources support headings, paragraphs, bold, italics and local service links.
"""

from __future__ import annotations

import argparse
import html
import json
import re
from pathlib import Path

STORY_START = "<!-- company-story:start -->"
STORY_END = "<!-- company-story:end -->"
ENTRY_START = "<!-- company-story:entry -->"
ENTRY_END = "<!-- /company-story:entry -->"
CSS_START = "/* company-story:start */"
CSS_END = "/* company-story:end */"
STYLESHEET = "/assets/company-story.css?v=20261215-h2-gallery"
IMAGE_ASSETS = (
    ("uav", "/assets/company-story-uav-20261215.webp", 2048, 1536),
    ("charging", "/assets/company-story-charging-20261215.webp", 2048, 1152),
)

LOCALES = {
    "zh-Hant": {
        "path": "about/index.html", "route": "/about/", "prefix": "",
        "eyebrow": "上元的故事", "entry": "讀創辦人的話 ↓",
        "uav_alt": "多軸氫能無人機", "uav_label": "在新分頁查看多軸氫能無人機圖片",
        "charging_alt": "氫能移動充電設備", "charging_label": "在新分頁查看氫能移動充電設備圖片",
        "image_action": "看大圖 ↗",
        "next": "加工實例和檢驗設備請看上元的介紹。氫能發電機和無人機的資料請見崇瀚官網。",
        "manufacturing": "加工實例 ↗", "quality": "檢驗設備與報告 ↗",
        "energy": "前往崇瀚動能官網 ↗",
    },
    "en": {
        "path": "en/about/index.html", "route": "/en/about/", "prefix": "/en",
        "eyebrow": "Our story", "entry": "Our founder’s story ↓",
        "uav_alt": "Hydrogen-powered multirotor drone", "uav_label": "View the hydrogen-powered drone in a new tab",
        "charging_alt": "Hydrogen-powered mobile charging station", "charging_label": "View the mobile charging station in a new tab",
        "image_action": "Enlarge image ↗",
        "next": "See how we make and inspect parts at HiPrime, or visit CHONEX for hydrogen power systems.",
        "manufacturing": "Machining services ↗", "quality": "Quality and inspection ↗",
        "energy": "Visit CHONEX ↗",
    },
    "ja": {
        "path": "jp/about/index.html", "route": "/jp/about/", "prefix": "/jp",
        "eyebrow": "上元先進の歩み", "entry": "創業者の話を読む ↓",
        "uav_alt": "水素を動力源とするマルチローター型ドローン", "uav_label": "水素ドローンの拡大画像を新しいタブで開く",
        "charging_alt": "水素発電を利用した移動式充電設備", "charging_label": "移動式充電設備の拡大画像を新しいタブで開く",
        "image_action": "画像を拡大 ↗",
        "next": "上元先進の加工事例と検査体制をご紹介します。水素発電設備については、崇瀚動能のサイトをご覧ください。",
        "manufacturing": "加工事例を見る ↗", "quality": "品質管理・検査体制 ↗",
        "energy": "崇瀚動能（CHONEX）へ ↗",
    },
}


def inline(text: str) -> str:
    text = html.escape(text, quote=True)
    text = re.sub(r"\[([^\]]+)\]\((/(?:(?:en|jp)/)?[a-z0-9-]+(?:/[a-z0-9-]+)*/)\)", r'<a href="\2">\1</a>', text)
    text = re.sub(r"\*\*(.+?)\*\*", r"<strong>\1</strong>", text)
    return re.sub(r"(?<!\*)\*([^*]+)\*(?!\*)", r"<em>\1</em>", text)


def parse_story(path: Path) -> tuple[str, str, list[str], list[tuple[str, list[str]]]]:
    blocks = re.split(r"\n\s*\n", path.read_text(encoding="utf-8").strip())
    if len(blocks) < 4 or not blocks[0].startswith("# "):
        raise ValueError(f"Missing story title: {path}")
    title = blocks[0][2:].strip()
    byline = blocks[1].strip().strip("*")
    intro: list[str] = []
    chapters: list[tuple[str, list[str]]] = []
    for block in blocks[2:]:
        if block.startswith("## "):
            chapters.append((block[3:].strip(), []))
        elif block.startswith("#"):
            raise ValueError(f"Unexpected heading in {path}: {block}")
        elif chapters:
            chapters[-1][1].append(block.replace("\n", " "))
        else:
            intro.append(block.replace("\n", " "))
    if len(intro) != 2 or len(chapters) != 6:
        raise ValueError(f"Expected two introduction paragraphs and six chapters: {path}")
    # The localized sources include the published equipment and service details.
    counts = [3, 5, 4, 4, 7, 5]
    if [len(paras) for _, paras in chapters] != counts:
        raise ValueError(f"Incomplete story paragraphs: {path}")
    return title, byline, intro, chapters


def render_gallery(labels: dict[str, str]) -> str:
    parts = ['<div class="story-gallery">']
    for key, image, width, height in IMAGE_ASSETS:
        alt = html.escape(labels[f"{key}_alt"], quote=True)
        label = html.escape(labels[f"{key}_label"], quote=True)
        parts.extend([
            '<figure class="story-figure">',
            f'<a class="story-image-link" href="{image}" target="_blank" rel="noopener noreferrer" aria-label="{label}">',
            f'<img src="{image}" width="{width}" height="{height}" alt="{alt}" loading="lazy" decoding="async">',
            f'<span class="story-image-open" aria-hidden="true">{html.escape(labels["image_action"])}</span></a>',
            f'<figcaption>{alt}</figcaption></figure>',
        ])
    parts.append('</div>')
    return "".join(parts)


HEADING_GROUPS = {
    '從一張零件圖到一台氫能發電機': ('從一張零件圖', '到一台氫能發電機'),
    '剛開始，先把手上這張圖做好': ('剛開始，', '先把手上這張圖做好'),
    '零件加工好了，什麼時候能交貨？': ('零件加工好了，', '什麼時候能交貨？'),
    '換我們自己畫整台設備的圖': ('換我們自己畫', '整台設備的圖'),
    '世構改名為上元，氫能事業交給崇瀚': ('世構改名為上元，', '氫能事業交給崇瀚'),
    '現在台南廠接哪些工作？': ('現在台南廠', '接哪些工作？'),
    '一枚の図面から、水素発電機の開発へ': ('一枚の図面から、', '水素発電機の開発へ'),
    '台南で「世構科技」を創業': ('台南で', '「世構科技」を創業'),
    '表面処理から検査、出荷まで': ('表面処理から', '検査、出荷まで'),
    '自分たちの製品をつくりたい': ('自分たちの製品を', 'つくりたい'),
    '上元先進への社名変更と崇瀚の設立': ('上元先進への', '社名変更と', '崇瀚の設立'),
    '台南の工場で今、手がけていること': ('台南の工場で今、', '手がけていること'),
    '三つの社名を振り返って': ('三つの社名を', '振り返って'),
    'How our machine shop came to build a hydrogen-powered generator': ('How our ', 'machine shop ', 'came to ', 'build a ', 'hydrogen-powered ', 'generator'),
}


def heading_html(text: str) -> str:
    """Keep meaningful phrases together in narrow heading columns."""
    if text not in HEADING_GROUPS:
        return inline(text)
    return "".join(
        f'<span class="heading-group">{inline(part.rstrip())}</span>' + (" " if part.endswith(" ") else "")
        for part in HEADING_GROUPS[text]
    )


def render_story(root: Path, locale: str, labels: dict[str, str]) -> str:
    title, byline, intro, chapters = parse_story(root / "content/company-story" / f"{locale}.md")
    separator = "：" if "：" in title else ": "
    if separator in title:
        main, subtitle = title.split(separator, 1)
        title_html = f'{heading_html(main)}<span class="story-subtitle">{inline(subtitle)}</span>'
    else:
        title_html = inline(title)
    paragraphs = "".join(f"<p>{inline(paragraph)}</p>" for paragraph in intro)
    parts = [
        STORY_START,
        '<section class="section company-story" id="company-story" aria-labelledby="company-story-title">',
        '<div class="wrap story-shell">',
        '<header class="story-heading"><div class="story-topline">',
        f'<p class="eyebrow">{html.escape(labels["eyebrow"])}</p>',
        f'<p class="story-byline">{inline(byline)}</p></div>',
        f'<h2 id="company-story-title">{title_html}</h2></header>',
        f'<div class="story-intro">{paragraphs}</div>',
        render_gallery(labels),
        '<div class="story-chapters">',
    ]
    for index, (heading, copy) in enumerate(chapters, 1):
        heading_id = f"company-story-chapter-{index}"
        parts.extend([
            f'<section class="story-chapter" aria-labelledby="{heading_id}">',
            '<div class="story-chapter-heading">',
            f'<span class="story-chapter-number" aria-hidden="true">{index:02d}</span>',
            f'<h3 id="{heading_id}">{heading_html(heading)}</h3></div>',
            '<div class="story-chapter-copy">',
        ])
        for paragraph in copy:
            highlight = ' class="story-highlight"' if index == 3 and paragraph.startswith("**") and "2026" in paragraph else ""
            if index == 5 and "](/" in paragraph:
                highlight = ' class="about-service-links"'
            parts.append(f'<p{highlight}>{inline(paragraph)}</p>')
        parts.append("</div></section>")
    prefix = labels["prefix"]
    parts.extend([
        '</div><div class="story-links">',
        f'<p>{html.escape(labels["next"])}</p><div class="actions">',
        f'<a class="button" href="{prefix}/manufacturing/">{html.escape(labels["manufacturing"])}</a>',
        f'<a class="button story-secondary" href="{prefix}/quality/">{html.escape(labels["quality"])}</a>',
        f'<a class="button story-secondary" href="https://cnxpwr.com/" target="_blank" rel="noopener noreferrer">{html.escape(labels["energy"])}</a>',
        '</div></div></div></section>',
        STORY_END,
    ])
    return "".join(parts)


def apply_body(body: str, story: str, labels: dict[str, str]) -> str:
    body, existing = re.subn(re.escape(STORY_START) + r".*?" + re.escape(STORY_END), lambda _: story, body, flags=re.S)
    body = re.sub(re.escape(ENTRY_START) + r".*?" + re.escape(ENTRY_END), "", body, flags=re.S)
    coverage = re.search(r'<section\b[^>]*\bid="coverage"[^>]*>', body)
    if not coverage:
        raise ValueError(f'No coverage section: {labels["route"]}')
    if not existing:
        body = body[:coverage.start()] + story + body[coverage.start():]
    entry = f'{ENTRY_START}<a class="button ghost story-entry" href="#company-story">{html.escape(labels["entry"])}</a>{ENTRY_END}'
    action_pattern = r'(<section\b[^>]*class="hero about-hero".*?<div class="actions">)(.*?)(</div>)'
    body, count = re.subn(action_pattern, lambda match: match[1] + match[2] + entry + match[3], body, count=1, flags=re.S)
    if count != 1:
        raise ValueError(f'No About hero actions: {labels["route"]}')
    return body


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
    stories = {}
    for locale, labels in LOCALES.items():
        story = render_story(root, locale, labels)
        stories[locale] = story
        path = root / labels["path"]
        document = path.read_bytes().decode("utf-8")
        document = re.sub(r'<link\b[^>]*href="/assets/company-story\.css[^"<>]*"[^>]*>', "", document)
        document = document.replace("</head>", f'<link rel="stylesheet" href="{STYLESHEET}"></head>', 1)
        document = apply_body(document, story, labels)
        if write_if_changed(path, document):
            changed.append(labels["path"])
    preview_path = root / "preview/index.html"
    if preview_path.exists():
        preview = preview_path.read_bytes().decode("utf-8")
        def update_pages(pages):
            for locale, labels in LOCALES.items():
                route = labels["route"]
                pages[route]["body"] = apply_body(pages[route]["body"], stories[locale], labels)
        preview = replace_json_assignment(preview, "PAGES", update_pages)
        preview = re.sub(re.escape(CSS_START) + r".*?" + re.escape(CSS_END), "", preview, flags=re.S)
        css = (root / "assets/company-story.css").read_text(encoding="utf-8").strip()
        preview = preview.replace("</style>", f"{CSS_START}\n{css}\n{CSS_END}</style>", 1)
        if write_if_changed(preview_path, preview):
            changed.append("preview/index.html")
    print(json.dumps({"updated": changed, "complete_stories": len(stories)}, ensure_ascii=False))


if __name__ == "__main__":
    main()
