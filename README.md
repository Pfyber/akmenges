# Atletski klub Mengeš – Hugo site

A static copy of https://akmenges.si/ (formerly WordPress with the "Fitben" theme), rebuilt with [Hugo](https://gohugo.io/) so it can be hosted for free.
It uses the original theme CSS, fonts, images and URLs, so it looks and behaves like the WordPress site.
All 296 news posts and every page linked from the menu are included.

## Run it locally

1. Install Hugo **extended**, version 0.170 or newer.
   - Windows: `winget install Hugo.Hugo.Extended`
   - macOS: `brew install hugo`
2. In this folder, run:

   ```
   hugo server
   ```

3. Open http://localhost:1313/

## Writing news in the browser (Pages CMS)

1. Go to https://pagescms.org and click **Sign in with GitHub**.
2. Open the `akmenges` repository (the first time, GitHub asks to install the Pages CMS app on it).
3. Click **Novice → Add**, fill in the title, date, picture and text, and click **Save**.
   Optional: **Galerija** (several pictures, shown as a clickable grid under the text) and **YouTube videi** (paste YouTube links; each shows as a player).

The post is live about 2 minutes later; the old version of the site stays online meanwhile.
The editor is configured in `.pages.yml`. It saves posts to `content/novice/cms/` and pictures to `static/slike/`.
The 296 posts imported from WordPress are intentionally not shown in the editor; edit those directly on GitHub if needed.

## Common edits

| What | Where |
|---|---|
| Add a news post | `hugo new content novice/my-post-title.md`, then edit the new file in `content/novice/`. Put images in `static/slike/` and reference them as `/slike/name.jpg`. Set `image:` in the front matter for the featured image. |
| Edit an old news post | `content/novice/YYYY-MM-DD-....html` (HTML exported from WordPress) |
| Edit a page (Treningi, Trenerji, Info, …) | `content/<page>.html` |
| Edit the homepage text | `layouts/partials/home-content.html` |
| Gallery images | `data/gallery.yaml` |
| Sponsors | `data/sponsors.yaml` |
| Menu, Facebook link, copyright text | `hugo.toml` |
| Extra CSS | `static/css/akmenges.css` |

New posts get WordPress-style URLs automatically (`/2026/12/01/post-title/`), and the homepage "ZADNJE NOVICE" slider shows the 4 newest posts.

## Free hosting

The site works both at a domain root (`akmenges.si`) and in a sub-folder (`pfyber.github.io/akmenges/`).
`canonifyURLs` in `hugo.toml` turns every link that starts with `/` into a full address based on `baseURL`,
and the GitHub workflow passes the correct address automatically. For other hosts, build with
`hugo --baseURL https://your-address/`.

### Option A: GitHub Pages (recommended)

1. Create a GitHub repository and push this folder to the `main` branch.
2. In the repository, go to **Settings → Pages → Build and deployment → Source** and choose **GitHub Actions**.
   The included workflow (`.github/workflows/hugo.yml`) builds and publishes the site on every push.
3. Under **Settings → Pages → Custom domain**, enter `akmenges.si` and enable **Enforce HTTPS**.
4. At the domain registrar, point the DNS records to GitHub Pages:
   - `A` records for `akmenges.si`: `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`
   - `CNAME` record for `www`: `<github-username>.github.io`

### Option B: Netlify

Connect the repository in Netlify. The build settings are read from `netlify.toml`. Then add `akmenges.si` as a custom domain.

> Note: `static/wp-content/uploads/2026/04/VN-Medulina-2026.mp4` is 62 MB.
> GitHub (100 MB limit) and Netlify accept it, but **Cloudflare Pages does not** (25 MB per file).
> Compress the video, or upload it to YouTube and embed it, if you choose Cloudflare.

## What changed from the WordPress version

- The "Slider Revolution" hero image is now plain HTML/CSS with the same layout and animation.
- Comments are not included. Every post had 0 comments, and the comment counter was hidden on the original anyway.
- Search is not included. The search icon was hidden on the original.
- Unused leftover pages from the theme demo (shop, cart, pricing plans, contact-us, …) are not included, since nothing linked to them.
- The RSS feed is at `/novice/index.xml` (WordPress used `/feed/`).

## Re-importing from WordPress

As long as the WordPress site is online, newer posts can be imported again with the scripts in `tools/wp-export/` (Python 3, no extra packages):

```
python tools/wp-export/dump_api.py  <work>/api                # download posts/pages/media JSON
# save the HTML of these pages into <work>/orig/ as: index.html, treningi.html,
#   rekreativna-tekaska-vadba-odrasli.html, trainers-grid.html, about-us-2.html, gallery.html
python tools/wp-export/convert.py   <work> .                  # adds only NEW posts (add --pages to also regenerate pages)
python tools/wp-export/mirror.py    static <work>/upload_urls.txt   # download the images
```
