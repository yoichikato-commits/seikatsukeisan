#!/usr/bin/env python3
"""src/pages/*.html（先頭にメタ情報）から docs/ を生成する（GitHub Pages は docs/ を公開）。
使い方: python3 src/build.py   （リポジトリのルートで実行）
"""
import html, json, os, re, shutil, sys, datetime
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from icons import ICONS, LOGO_MARK, FAVICON, HERO

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, "src")
OUT = os.path.join(ROOT, "docs")
DOMAIN = "https://seikatsukeisan.com"
SITE_NAME = "生活計算"
SITE_TAGLINE = "暮らしの「いくら？」「どれくらい？」がすぐわかる"

# AdSense（全ページの head に入れるコードと ads.txt に使う。審査中・掲載中は消さないこと）
ADSENSE_PUB = "pub-3403629819444922"
ADSENSE_HEAD = (f'<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-{ADSENSE_PUB}" '
                'crossorigin="anonymous"></script>')

# お問い合わせ用のメールアドレス（サイト専用のものを用意して入れる）
CONTACT_EMAIL = "yayau201610@gmail.com"


def parse(path):
    text = open(path, encoding="utf-8").read()
    m = re.match(r"---\n(.*?)\n---\n(.*)", text, re.S)
    meta = {}
    for line in m.group(1).splitlines():
        k, v = line.split(":", 1)
        meta[k.strip()] = v.strip()
    meta["body"] = m.group(2)
    meta["order"] = int(meta.get("order", "100"))
    return meta


CATS = [("ceremony", "お祝い・冠婚葬祭のお金", "お返しやご祝儀、香典など、迷いやすい金額の目安"),
        ("home", "暮らし・DIY", "部屋づくりや買い物の量をまとめて計算"),
        ("pet", "ペット・生きもの", "ごはんの量や水槽の準備に")]


def tool_card(x, rel):
    return (f'<a class="tool" href="{rel}{x["path"]}">{ICONS.get(x.get("icon", ""), "")}'
            f'<div><b>{html.escape(x["short"])}</b><span>{html.escape(x["summary"])}</span></div></a>')


def page(meta, pages):
    p = meta["path"]  # "" (top) or "okaeshi/"
    depth = p.count("/")
    rel = "../" * depth
    url = DOMAIN + "/" + p
    title = meta["title"] if p == "" else meta["title"] + "｜" + SITE_NAME
    tools = [x for x in pages if x.get("tool") == "yes"]
    body = meta["body"].replace("{{REL}}", rel)
    body = body.replace("{{CONTACT_EMAIL}}", html.escape(CONTACT_EMAIL.replace("@", " ＠ ")) + "（＠を半角の@に変えて送信してください）" if CONTACT_EMAIL else "（準備中）")
    # 楽天ボタンの文言を1つにまとめる（左にR、右に矢印）
    body = re.sub(r'(<a class="shop"[^>]*>)(.*?)</a>', lambda m: m.group(1) + '<span class="t">' + m.group(2) + '</span></a>', body, flags=re.S)
    head = ""
    if p != "":
        h1 = re.search(r"<h1>(.*?)</h1>\s*", body, re.S)
        lead = re.search(r'<p class="lead">(.*?)</p>\s*', body, re.S)
        if h1 and meta.get("tool") == "yes":
            body = body.replace(h1.group(0), "", 1)
            if lead:
                body = body.replace(lead.group(0), "", 1)
            crumb = f'<p class="crumb"><a href="{rel}">{SITE_NAME}</a> ＞ {html.escape(meta.get("short", meta["title"]))}</p>'
            head = (f'<div class="tool-head"><div class="in">{ICONS.get(meta.get("icon", ""), "")}<div>{crumb}'
                    f'<h1>{h1.group(1)}</h1>' + (f'<p class="lead">{lead.group(1)}</p>' if lead else "") + '</div></div></div>')
    if "{{HERO}}" in body:
        body = body.replace("{{HERO}}", HERO)
    if "{{TOOL_LIST}}" in body:
        secs = ""
        for key, name, desc in CATS:
            items = "".join(tool_card(x, rel) for x in tools if x.get("cat") == key)
            if items:
                secs += f'<section class="sec" id="{key}"><h2>{name}</h2><p>{desc}</p><div class="tools">{items}</div></section>'
        body = body.replace("{{TOOL_LIST}}", secs)
    related = ""
    if meta.get("tool") == "yes":
        same = [x for x in tools if x["path"] != p and x.get("cat") == meta.get("cat")]
        other = [x for x in tools if x["path"] != p and x.get("cat") != meta.get("cat")]
        items = "".join(tool_card(x, rel) for x in (same + other)[:6])
        related = f'<section class="related"><h2>あわせて使いたい計算ツール</h2><div class="tools">{items}</div></section>'
    pr = '<p class="prline">本ページはプロモーション（楽天アフィリエイト）を含みます</p>' if meta.get("pr") == "yes" else ""
    robots = '<meta name="robots" content="noindex">' if meta.get("noindex") == "yes" else ""
    og_image = ""
    if meta.get("og_image"):
        og_image = (f'<meta property="og:image" content="{DOMAIN}/assets/{meta["og_image"]}">\n'
                    '<meta property="og:image:width" content="1200">\n<meta property="og:image:height" content="630">\n'
                    f'<meta property="og:image:alt" content="{html.escape(meta["og_image_alt"])}">\n'
                    '<meta name="twitter:card" content="summary_large_image">\n')
    foot_tools = "".join(f'<a href="{rel}{x["path"]}">{html.escape(x["short"])}</a>' for x in tools)
    main_open = "" if p == "" else '<div class="wrap">'
    main_close = "" if p == "" else "</div>"
    if p == "":
        body = body.replace("<!--WRAP-->", '<div class="wrap">').replace("<!--/WRAP-->", "</div>")
    return f"""<!DOCTYPE html>
<html lang="ja">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{html.escape(title)}</title>
<meta name="description" content="{html.escape(meta['description'])}">
<link rel="canonical" href="{url}">
{robots}
<meta property="og:title" content="{html.escape(title)}">
<meta property="og:description" content="{html.escape(meta['description'])}">
<meta property="og:type" content="website">
<meta property="og:url" content="{url}">
<meta property="og:site_name" content="{SITE_NAME}">
{og_image}<meta name="theme-color" content="#2346b0">
<link rel="icon" href="{rel}favicon.svg" type="image/svg+xml">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Zen+Kaku+Gothic+New:wght@700;900&display=swap">
<link rel="stylesheet" href="{rel}assets/style.css">
{ADSENSE_HEAD}
</head>
<body>
<header class="site-header"><div class="in"><a class="logo" href="{rel}">{LOGO_MARK}<span><b>生活計算</b><small>暮らしの「いくら？」がすぐわかる</small></span></a>
<nav><a href="{rel}#ceremony">お祝い・冠婚葬祭</a><a class="opt" href="{rel}#home">暮らし</a><a class="opt" href="{rel}#pet">ペット</a></nav></div></header>
{pr}{head}
{main_open}
{body}
{related}
{main_close}
<footer><div class="in">
<div><a class="logo" href="{rel}">{LOGO_MARK}<span><b>生活計算</b><small>seikatsukeisan.com</small></span></a>
<p>暮らしの中で迷いやすい金額や量を、すぐに計算できる無料ツール集です。</p></div>
<div><h3>計算ツール</h3>{foot_tools}</div>
<div><h3>サイトについて</h3><a href="{rel}about/">運営者情報</a><a href="{rel}privacy/">プライバシーポリシー</a><a href="{rel}contact/">お問い合わせ</a></div>
</div>
<p class="copy">当サイトは楽天アフィリエイトを利用しています。© {SITE_NAME}</p>
</footer>
<script src="{rel}assets/common.js"></script>
{meta.get('script_tag', '')}
</body>
</html>
"""


def main():
    pages = sorted((parse(os.path.join(SRC, "pages", f)) for f in os.listdir(os.path.join(SRC, "pages")) if f.endswith(".html")), key=lambda x: x["order"])
    if os.path.exists(OUT):
        shutil.rmtree(OUT)
    shutil.copytree(os.path.join(SRC, "assets"), os.path.join(OUT, "assets"))
    for m in pages:
        if m.get("script"):
            m["script_tag"] = f'<script src="{"../" * m["path"].count("/")}assets/{m["script"]}"></script>'
        d = os.path.join(OUT, m["path"])
        os.makedirs(d, exist_ok=True)
        open(os.path.join(d, "index.html"), "w", encoding="utf-8").write(page(m, pages))
    today = datetime.date.today().isoformat()
    urls = "".join(f"<url><loc>{DOMAIN}/{m['path']}</loc><lastmod>{today}</lastmod></url>" for m in pages if m.get("noindex") != "yes")
    open(os.path.join(OUT, "sitemap.xml"), "w").write(f'<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">{urls}</urlset>\n')
    open(os.path.join(OUT, "robots.txt"), "w").write(f"User-agent: *\nAllow: /\nSitemap: {DOMAIN}/sitemap.xml\n")
    open(os.path.join(OUT, "ads.txt"), "w").write(f"google.com, {ADSENSE_PUB}, DIRECT, f08c47fec0942fa0\n")
    open(os.path.join(OUT, "CNAME"), "w").write("seikatsukeisan.com\n")
    open(os.path.join(OUT, "favicon.svg"), "w").write(FAVICON)
    # Google Search Console の所有権確認ファイル（消さないこと）
    open(os.path.join(OUT, "google27a73de6ef0da83b.html"), "w").write("google-site-verification: google27a73de6ef0da83b.html")
    open(os.path.join(OUT, ".nojekyll"), "w").write("")
    print("built", len(pages), "pages ->", OUT)


if __name__ == "__main__":
    main()
