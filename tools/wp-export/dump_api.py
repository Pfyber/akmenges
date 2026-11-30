import json, os, sys, urllib.request, time

OUT = sys.argv[1]
BASE = "https://akmenges.si/wp-json/wp/v2/"
UA = {"User-Agent": "Mozilla/5.0"}
os.makedirs(OUT, exist_ok=True)

def get(url):
    for i in range(5):
        try:
            req = urllib.request.Request(url, headers=UA)
            with urllib.request.urlopen(req, timeout=60) as r:
                return json.loads(r.read().decode("utf-8")), r.headers
        except Exception as e:
            print("retry", url, e)
            time.sleep(2)
    raise SystemExit("failed " + url)

for t in ["posts", "pages", "media", "categories", "tags", "users"]:
    items, page = [], 1
    while True:
        data, h = get(f"{BASE}{t}?per_page=100&page={page}")
        items += data
        total_pages = int(h.get("X-WP-TotalPages", "1"))
        if page >= total_pages:
            break
        page += 1
    with open(os.path.join(OUT, t + ".json"), "w", encoding="utf-8") as f:
        json.dump(items, f, ensure_ascii=False, indent=1)
    print(t, len(items))
