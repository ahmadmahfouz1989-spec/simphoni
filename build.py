#!/usr/bin/env python3
"""Build site/posts.json and site/img/ from the WordPress export in data/posts.json.

Refresh the source first with:
  curl -s "https://public-api.wordpress.com/rest/v1.1/sites/simph0ni.wordpress.com/posts/?number=100&fields=ID,title,date,modified,content,URL,featured_image,comment_count" -o data/posts.json
"""
import html, json, os, re, subprocess, urllib.request

ROOT = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(ROOT, "data", "posts.json")
OUT = os.path.join(ROOT, "site")
IMG = os.path.join(OUT, "img")

# Curated collections: every post belongs to one room; "also" lists a second.
ROOMS = {
    "letters": ["الأشرار يكسبون", "كلّ الطرق لا تؤدي", "عن الفقد", "من رسائل الإنسان", "عزيزي اللامُبالي",
                "للمرّةِ الأخيرة", "عزيزي الكارثة", "عزيزي سابقاً", "في محاولةٍ للتّخطي", "الى أشيائي الضائعة",
                "عزيزي مؤقّتاً", "ولا آتي إليك", "رسالةٌ الى أُمي", "لأنّني أُحبّك", "الى أولئك الّذين",
                "كما لو أنّك لم تكن", "الى صديقي",
                "جميلة والوحش", "في انتهاء الأشياء", "الى أن تستيقظَ"],
    "war": ["لأنّ شيئاً لم يعد", "عُد يا لحناً", "أغداً ألقاك", "عبرنا ولم نعبر", "رحلة الى القمر"],
    "stories": ["عدالةُ الملائكة", "في فيء عقدة", "الطريق الأصفر", "خيطٌ رفيع", "فرصة ضائعة", "خمسُ دقائق",
                "على أملِ أُمنية", "عالمٌ", "١٢:١٢", "ما بعد الكارثة",
                "على حافة الهاوية", "في هذا اليوم", "بفعلِ ثقة"],
    "thoughts": ["الهدوءُ هُراءٌ", "كلامٌ فارغ", "غرباء ولكن", "الإثنين السيّئة", "كم كنتُ حرّاً", "يوماً ما", "على بُعدِ شارعين", "لا تصغي لأحد"],
}
ALSO = {"الى أشيائي الضائعة": "war", "عزيزي سابقاً": "war", "عزيزي الكارثة": "war", "للمرّةِ الأخيرة": "war"}


def room_of(title):
    for room, keys in ROOMS.items():
        if any(k in title for k in keys):
            return room
    raise SystemExit(f"No room for: {title}")


def also_of(title):
    return [r for k, r in ALSO.items() if k in title]


def fetch_image(url, name):
    path = os.path.join(IMG, name)
    if not os.path.exists(path):
        raw = path + ".src"
        base = url.split("?")[0]
        for u in (base + "?w=1200", url, base):
            try:
                urllib.request.urlretrieve(u, raw)
                break
            except Exception:
                pass
        else:
            print("image missing:", url)
            return ""
        subprocess.run(["sips", "-s", "format", "jpeg", "-s", "formatOptions", "72", "-Z", "1100", raw, "--out", path],
                       check=True, capture_output=True)
        os.remove(raw)
    return "img/" + name


def clean(content):
    """Keep paragraphs, line breaks and emphasis; drop WordPress markup."""
    body = re.sub(r"<figure.*?</figure>", "", content, flags=re.S)
    paras = []
    for m in re.finditer(r"<p[^>]*>(.*?)</p>", body, flags=re.S):
        inner = m.group(1)
        inner = re.sub(r"<br\s*/?>", "\n", inner)
        inner = re.sub(r"<(?!/?(em|strong|b|i)\b)[^>]+>", "", inner)
        inner = re.sub(r"<(/?)(\w+)[^>]*>", r"<\1\2>", inner)
        text = html.unescape(re.sub(r"<[^>]+>", "", inner)).strip()
        if not text or text in {"\xa0"}:
            continue
        inner = html.unescape(inner).strip()
        inner = html.escape(inner, quote=False)
        inner = re.sub(r"&lt;(/?)(em|strong|b|i)&gt;", r"<\1\2>", inner).replace("\n", "<br>")
        quote = bool(re.fullmatch(r"[\s\-]*[“\"«].+[”\"»][\s.!؟]*", text, flags=re.S)) and len(text) < 400
        paras.append({"h": inner, "q": quote})
    return paras


def main():
    os.makedirs(IMG, exist_ok=True)
    posts = json.load(open(SRC))["posts"]
    out = []
    for p in posts:
        title = html.unescape(p["title"]).strip()
        title = re.sub(r"\s+", " ", title)
        imgs = re.findall(r'src="(https://simph0ni\.wordpress\.com/wp-content/uploads/[^"]+)"', p["content"])
        lead = p.get("featured_image") or (imgs[0] if imgs else "")
        img = ""
        if lead:
            stem = re.sub(r"[^\w.-]", "-", lead.split("/uploads/")[1].split("?")[0])
            img = fetch_image(lead, stem.rsplit(".", 1)[0] + ".jpg")
        paras = clean(p["content"])
        plain = " ".join(html.unescape(re.sub(r"<[^>]+>", " ", x["h"])) for x in paras)
        words = len(plain.split())
        lines = [m.strip() for m in re.findall(r"[“«]([^”»]{40,190})[”»]", plain)]
        out.append({
            "id": f"p{p['ID']}",
            "title": title,
            "date": p["date"][:10],
            "room": room_of(title),
            "also": also_of(title),
            "img": img,
            "words": words,
            "min": max(1, round(words / 180)),
            "lines": lines[:3],
            "comments": p.get("comment_count", 0),
            "url": p["URL"],
            "body": paras,
        })
    out.sort(key=lambda x: x["date"], reverse=True)
    with open(os.path.join(OUT, "posts.json"), "w") as f:
        json.dump(out, f, ensure_ascii=False, separators=(",", ":"))
    counts = {r: sum(1 for x in out if x["room"] == r) for r in ROOMS}
    print(len(out), "posts", counts, sum(len(x["lines"]) for x in out), "quotes")


if __name__ == "__main__":
    main()
