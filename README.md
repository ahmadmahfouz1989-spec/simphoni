# Sįmagination

A rebuilt home for the Arabic writing blog [simph0ni.wordpress.com](https://simph0ni.wordpress.com/): *live, love, write.*

The site is static (HTML, CSS, vanilla JS) and set right to left.

- **Home**: the latest piece, the four collections ("rooms"), a carousel of lines from the texts, recent posts, and posts per year.
- **Rooms**: رسائل (letters), زمن الحرب (war), حكايات (stories), تأمّلات (reflections). Posts are sorted into rooms by hand in `build.py`.
- **Archive**: every post grouped by year with its original publish date, plus filtering by room and full-text search.
- **Reading view**: Naskh body type, quotes set apart, a reading-progress bar, adjustable font size, newer and older links, and related posts.

## Run locally

```sh
cd site && python3 -m http.server 8000
# open http://localhost:8000
```

## Update content

```sh
curl -s "https://public-api.wordpress.com/rest/v1.1/sites/simph0ni.wordpress.com/posts/?number=100&fields=ID,title,date,modified,content,URL,featured_image,comment_count" -o data/posts.json
python3 build.py   # writes site/posts.json and downloads images to site/img/
```

When a new post arrives, add a title keyword for it to `ROOMS` in `build.py`.

The `site/` folder deploys as is to any static host, such as GitHub Pages, Netlify or Cloudflare Pages.
