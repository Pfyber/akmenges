"""Mirror akmenges.si URLs into a static dir, keeping the URL path.
usage: python mirror.py <static_dir> <url_list_file>
CSS files are scanned for url(...) references, which are fetched too."""
import os, re, sys, time, urllib.request, urllib.parse
from concurrent.futures import ThreadPoolExecutor

STATIC = sys.argv[1]
urls = [u.strip() for u in open(sys.argv[2], encoding="utf-8") if u.strip()]
UA = {"User-Agent": "Mozilla/5.0"}
HOST = "akmenges.si"
seen, failed = set(), []

def local_path(url):
    p = urllib.parse.urlparse(url)
    path = urllib.parse.unquote(p.path)
    return os.path.join(STATIC, *path.lstrip("/").split("/"))

def fetch(url):
    url = url.split("#")[0]
    p = urllib.parse.urlparse(url)
    if p.netloc != HOST:
        return []
    clean = urllib.parse.urlunparse(p._replace(query="", fragment=""))
    if clean in seen:
        return []
    seen.add(clean)
    dest = local_path(clean)
    if not os.path.exists(dest):
        # re-quote the path so non-ascii names work
        q = urllib.parse.quote(urllib.parse.unquote(p.path), safe="/%")
        req_url = f"https://{HOST}{q}"
        for i in range(4):
            try:
                req = urllib.request.Request(req_url, headers=UA)
                with urllib.request.urlopen(req, timeout=120) as r:
                    data = r.read()
                break
            except Exception as e:
                if getattr(e, "code", None) == 404 or i == 3:
                    failed.append((clean, str(e)))
                    return []
                time.sleep(2)
        os.makedirs(os.path.dirname(dest), exist_ok=True)
        with open(dest, "wb") as f:
            f.write(data)
    if dest.endswith(".css"):
        css = open(dest, encoding="utf-8", errors="replace").read()
        out = []
        for ref in re.findall(r"url\(\s*['\"]?([^'\")]+)['\"]?\s*\)", css):
            if ref.startswith("data:"):
                continue
            out.append(urllib.parse.urljoin(clean, ref))
        return out
    return []

queue = list(urls)
with ThreadPoolExecutor(8) as ex:
    while queue:
        results = list(ex.map(fetch, queue))
        queue = [u for r in results for u in r]

print("fetched/seen:", len(seen), "failed:", len(failed))
for u, e in failed:
    print("FAIL", u, e)
