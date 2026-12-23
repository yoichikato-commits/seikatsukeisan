#!/usr/bin/env python3
"""src/pages/*.html（先頭にメタ情報）から docs/ を生成する（GitHub Pages は docs/ を公開）。
使い方: python3 src/build.py   （リポジトリのルートで実行）
"""
import html, json, os, re, shutil, sys, datetime

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, "src")
OUT = os.path.join(ROOT, "docs")
DOMAIN = "https://seikatsukeisan.com"
SITE_NAME = "生活計算"
SITE_TAGLINE = "暮らしの「いくら？」「どれくらい？」がすぐわかる"

# AdSense審査に通ったら、ここに <script ...adsbygoogle...> の1行を入れて再ビルドする
ADSENSE_HEAD = ""

# お問い合わせ用のメールアドレス（サイト専用のものを用意して入れる）
CONTACT_EMAIL = ""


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


def page(meta, pages):
    p = meta["path"]  # "" (top) or "okaeshi/"
    depth = p.count("/")
    rel = "../" * depth
    url = DOMAIN + "/" + p
    title = meta["title"] if p == "" else meta["title"] + "｜" + SITE_NAME
    pr = '<p class="pr">本ページはプロモーション（楽天アフィリエイト）を含みます</p>' if meta.get("pr") == "yes" else ""
    crumb = "" if p == "" else f'<p class="crumb"><a href="{rel}">{SITE_NAME}</a> ＞ {html.escape(meta.get("short", meta["title"]))}</p>'
    related = ""
    if meta.get("tool") == "yes":
        others = [x for x in pages if x.get("tool") == "yes" and x["path"] != p]
        links = "".join(f'<a href="{rel}{x["path"]}">{html.escape(x["short"])}</a>' for x in others)
        related = f'<div class="card related"><h2>ほかの計算ツール</h2>{links}</div>'
    body = meta["body"].replace("{{REL}}", rel)
    body = body.replace("{{CONTACT_EMAIL}}", html.escape(CONTACT_EMAIL.replace("@", " ＠ ")) + "（＠を半角の@に変えて送信してください）" if CONTACT_EMAIL else "（準備中）")
    if "{{TOOL_LIST}}" in body:
        items = "".join(
            f'<a class="tool" href="{x["path"]}"><b>{html.escape(x["short"])}</b><span>{html.escape(x["summary"])}</span></a>'
            for x in pages if x.get("tool") == "yes")
        body = body.replace("{{TOOL_LIST}}", f'<div class="tools">{items}</div>')
    robots = '<meta name="robots" content="noindex">' if meta.get("noindex") == "yes" else ""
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
<link rel="stylesheet" href="{rel}assets/style.css">
{ADSENSE_HEAD}
</head>
<body>
<header class="site-header"><div class="in"><a class="logo" href="{rel}">生活<span>計算</span></a><nav><a href="{rel}">ツール一覧</a><a href="{rel}about/">運営者情報</a></nav></div></header>
<div class="wrap">
{pr}{crumb}
{body}
{related}
</div>
<footer>
<p><a href="{rel}about/">運営者情報</a><a href="{rel}privacy/">プライバシーポリシー</a><a href="{rel}contact/">お問い合わせ</a></p>
<p>当サイトは楽天アフィリエイトを利用しています。</p>
<p>© {SITE_NAME}（seikatsukeisan.com）</p>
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
    open(os.path.join(OUT, "CNAME"), "w").write("seikatsukeisan.com\n")
    print("built", len(pages), "pages ->", OUT)


if __name__ == "__main__":
    main()
