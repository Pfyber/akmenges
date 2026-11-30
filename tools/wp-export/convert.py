"""Convert the WordPress export (REST API JSON + scraped HTML) into Hugo content.
usage: python convert.py <scratch_dir> <site_dir> [--pages]

By default only NEW news posts are added (posts already in content/novice are kept).
With --pages, the pages, gallery data and homepage partial are regenerated too,
which overwrites any edits made to them in the Hugo site."""
import html, json, os, re, sys, unicodedata, urllib.parse

SCR, SITE = sys.argv[1], sys.argv[2]
OVERWRITE_PAGES = "--pages" in sys.argv[3:]
API = os.path.join(SCR, "api")
ORIG = os.path.join(SCR, "orig")
sys.stdout.reconfigure(encoding="utf-8")

def load(name):
    return json.load(open(os.path.join(API, name + ".json"), encoding="utf-8"))

def write(path, text):
    full = os.path.join(SITE, path)
    if not OVERWRITE_PAGES and not path.startswith("content/novice/") and os.path.exists(full):
        print("keeping existing", path)
        return
    os.makedirs(os.path.dirname(full), exist_ok=True)
    with open(full, "w", encoding="utf-8", newline="\n") as f:
        f.write(text)

def q(s):
    """YAML-safe double-quoted string."""
    return json.dumps(s, ensure_ascii=False)

def localize(h):
    """Make absolute links to the site root-relative."""
    h = re.sub(r"https?://(www\.)?akmenges\.si/", "/", h)
    h = h.replace("//akmenges.si/", "/")
    return h

def plain(h):
    return re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]+>", " ", h))).strip()

def ascii_slug(s, n=60):
    s = unicodedata.normalize("NFKD", s)
    s = s.encode("ascii", "ignore").decode().lower()
    s = re.sub(r"[^a-z0-9]+", "-", s).strip("-")
    return s[:n].strip("-")

def inline_css(h):
    """cms-inline-css divs are turned into <style> by JS on the original; do it at build time."""
    return re.sub(
        r'<div class="cms-inline-css" style="display:none" data-css="([^"]*)"></div>',
        lambda m: "<style>" + re.sub(r"\s+", " ", html.unescape(m.group(1))).strip() + "</style>",
        h)

uploads = set()
def collect(h):
    for m in re.findall(r"""/wp-content/uploads/[^"'\s)<>,]+""", h):
        uploads.add(m)

# ---------------------------------------------------------------- media
media = {m["id"]: m for m in load("media")}

def media_info(mid):
    m = media.get(mid)
    if not m:
        return None
    full = localize(m["source_url"])
    sizes = (m.get("media_details") or {}).get("sizes") or {}
    large = localize(sizes["large"]["source_url"]) if "large" in sizes else full
    md = m.get("media_details") or {}
    return dict(full=full, large=large, alt=m.get("alt_text", ""),
                width=md.get("width", ""), height=md.get("height", ""))

# ---------------------------------------------------------------- posts
posts = load("posts")
seen_names = set()
# posts that already exist in the Hugo site (possibly edited) are not overwritten
existing_ids = set()
post_dir = os.path.join(SITE, "content", "novice")
if os.path.isdir(post_dir):
    for fn in os.listdir(post_dir):
        m = re.search(r"^wp_id: (\d+)$", open(os.path.join(post_dir, fn), encoding="utf-8").read(), re.M)
        if m:
            existing_ids.add(int(m.group(1)))
for p in posts:
    if p["id"] in existing_ids:
        continue
    title = html.unescape(p["title"]["rendered"])
    path = urllib.parse.unquote(urllib.parse.urlparse(p["link"]).path)
    date = p["date"]
    excerpt = plain(p["excerpt"]["rendered"]).replace("[…]", "[…]")
    body = localize(p["content"]["rendered"]).strip() + "\n"
    collect(body)
    img = media_info(p["featured_media"])
    base = ascii_slug(title) or str(p["id"])
    name = f"{date[:10]}-{base}"
    if name in seen_names:
        name += f"-{p['id']}"
    seen_names.add(name)
    fm = ["---",
          f"title: {q(title)}",
          f"date: {date}",
          f"lastmod: {p['modified']}",
          f"url: {q(path)}",
          f"summary: {q(excerpt)}",
          'categories: ["Nekategorizirano"]',
          'authors: ["ak_menges"]',
          f"wp_id: {p['id']}"]
    if img:
        uploads.update([img["full"], img["large"]])
        fm += [f"image: {q(img['full'])}",
               f"image_large: {q(img['large'])}",
               f"image_alt: {q(img['alt'])}",
               f"image_width: {img['width'] or 0}",
               f"image_height: {img['height'] or 0}"]
    fm.append("---")
    write(f"content/novice/{name}.html", "\n".join(fm) + "\n" + body)
print("posts:", len(posts))

# ---------------------------------------------------------------- pages (scraped)
def scrape(fname):
    h = open(os.path.join(ORIG, fname), encoding="utf-8").read()
    head, body = h.split("</head>", 1)
    m = re.search(r'<div class="entry-content clearfix">(.*?)</div><!-- \.entry-content -->', body, re.S)
    content = m.group(1) if m else ""
    css = ""
    for sid in [r'<style id="cms-page-dynamic-css"[^>]*>(.*?)</style>',
                r'<style type="text/css" data-type="vc_shortcodes-custom-css">(.*?)</style>']:
        mm = re.search(sid, head, re.S)
        if mm:
            css += mm.group(1)
    body_class = re.search(r'<body class="([^"]*)"', body).group(1)
    pt = re.search(r'id="pagetitle" style="([^"]*)"', body)
    return dict(content=content, css=localize(css), body_class=body_class,
                pagetitle_style=localize(pt.group(1)) if pt else "")

def clean_content(c):
    c = inline_css(localize(c))
    c = "\n".join(line.rstrip() for line in c.strip().splitlines())
    return c + "\n"

pages = {p["slug"]: p for p in load("pages")}
PAGES = [  # slug, scraped file, menu weight
    ("treningi", "treningi.html"),
    ("rekreativna-tekaska-vadba-odrasli", "rekreativna-tekaska-vadba-odrasli.html"),
    ("trainers-grid", "trainers-grid.html"),
    ("about-us-2", "about-us-2.html"),
]
for slug, fname in PAGES:
    s = scrape(fname)
    p = pages[slug]
    title = html.unescape(p["title"]["rendered"])
    content = clean_content(s["content"])
    collect(content); collect(s["css"]); collect(s["pagetitle_style"])
    fm = ["---", f"title: {q(title)}", f"url: \"/{slug}/\"",
          f"body_class: {q(s['body_class'])}",
          f"page_css: {q(s['css'])}",
          f"pagetitle_style: {q(s['pagetitle_style'])}", "---"]
    write(f"content/{slug}.html", "\n".join(fm) + "\n" + content)

# gallery page
g = scrape("gallery.html")
collect(g["css"]); collect(g["pagetitle_style"])
write("content/gallery.html", "\n".join([
    "---", 'title: "Galerija"', 'url: "/gallery/"', 'layout: "gallery"',
    f"body_class: {q(g['body_class'])}", f"page_css: {q(g['css'])}",
    f"pagetitle_style: {q(g['pagetitle_style'])}", "---", ""]))

# gallery data (from the Modula markup)
items = re.findall(
    r'<a href="([^"]+)" rel="jtg-1900" data-caption="([^"]*)" class="tile-inner modula-item-link"></a>.*?'
    r"<img class='pic'[^>]*alt=\"([^\"]*)\" src=\"([^\"]+)\"[^>]*width=\"(\d+)\" height=\"(\d+)\"",
    open(os.path.join(ORIG, "gallery.html"), encoding="utf-8").read(), re.S)
lines = ["# Slike v galeriji (prikazane na naslovni strani in na /gallery/).",
         "# full = velika slika v lightboxu, thumb = kvadratna sličica 600x600.", ""]
for full, cap, alt, thumb, w, h in items:
    full, thumb = localize(full), localize(thumb)
    uploads.update([full, thumb])
    lines += [f"- full: {q(full)}", f"  thumb: {q(thumb)}", f"  alt: {q(html.unescape(alt))}",
              f"  width: {w}", f"  height: {h}"]
write("data/gallery.yaml", "\n".join(lines) + "\n")
print("gallery items:", len(items))

# home page content -> partial with Hugo hooks
home = scrape("index.html")
hc = clean_content(home["content"])
hc = re.sub(r"<div class=\"wpb_revslider_element wpb_content_element\">.*?<!-- END REVOLUTION SLIDER -->\s*</div>",
            '', hc, flags=re.S)  # hero is rendered by layouts/index.html
hc = re.sub(r'(<div id="cms-blog-carousel"[^>]*>).*?(</div>\s*</div><div id="cms-space)',
            r'\1\n{{ partial "news-carousel.html" . }}\n\2', hc, flags=re.S)
hc = re.sub(r"<p><style>#jtg-1900.*?</script></p>\s*</div>",
            '{{ partial "gallery.html" . }}', hc, flags=re.S)
write("layouts/partials/home-content.html", hc)
collect(hc); collect(home["css"])
write("data/home.yaml", f"body_class: {q(home['body_class'])}\npage_css: {q(home['css'])}\n")

# extra assets referenced from the layout / CSS
uploads.update([
    "/wp-content/uploads/2020/05/klubMengesLogo.png",
    "/wp-content/uploads/2020/05/4849-1.jpg",
    "/wp-content/uploads/2020/05/4849-scaled.jpg",
    "/wp-content/uploads/2020/05/cropped-admin-ajax-32x32.png",
    "/wp-content/uploads/2020/05/cropped-admin-ajax-192x192.png",
    "/wp-content/uploads/2020/05/cropped-admin-ajax-180x180.png",
    "/wp-content/uploads/2026/11/triglav-e1794842396884.png",
    "/wp-content/uploads/2026/11/kpl-e1794842663797.png",
    "/wp-content/uploads/2022/03/interblock.svg",
    "/wp-content/uploads/2022/03/hngLogo.jpg",
    "/wp-content/uploads/2022/03/kosec2.jpg",
])
with open(os.path.join(SCR, "upload_urls.txt"), "w", encoding="utf-8") as f:
    for u in sorted(uploads):
        u = urllib.parse.unquote(u).rstrip("\\")
        f.write("https://akmenges.si" + u + "\n")
print("uploads:", len(uploads))
