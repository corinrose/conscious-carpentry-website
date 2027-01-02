
from pathlib import Path
import html
import json
import re
import urllib.parse

PHOTOS_DIR = Path("photos")
INDEX_FILE = Path("index.html")
EXTS = {".jpg", ".jpeg", ".png", ".webp", ".avif", ".gif"}

# Matches "01 - Title", "01_Title", or "01. Title" (leaves "3-Season" alone)
PREFIX_RE = re.compile(r"^(\d+)(?:\s+-\s+|[_.]\s*)")

def parse_name(name: str):
    m = PREFIX_RE.match(name)
    if m:
        num = int(m.group(1))
        clean = name[m.end():].strip() or name
        return (0, num, clean.lower()), clean
    return (1, 0, name.lower()), name

def photo_sort_key(path: Path):
    stem = path.stem
    if stem.lower() == "cover":
        return (-1, 0, ""), ""
    if stem.isdigit():
        return (0, int(stem), ""), ""
    return parse_name(stem)

PHOTOS_DIR.mkdir(exist_ok=True)

entries = sorted(
    (p for p in PHOTOS_DIR.iterdir() if not p.name.startswith(".")),
    key=lambda p: parse_name(p.name if p.is_dir() else p.stem)[0],
)

figures = []
total_photos = 0

for entry in entries:
    if entry.is_dir():
        proj_images = sorted(
            (
                p for p in entry.iterdir()
                if p.is_file() and not p.name.startswith(".") and p.suffix.lower() in EXTS
            ),
            key=lambda p: photo_sort_key(p)[0],
        )
        if not proj_images:
            continue

        _, project_title = parse_name(entry.name)
        items = []
        for i, img in enumerate(proj_images):
            src = f"photos/{urllib.parse.quote(entry.name)}/{urllib.parse.quote(img.name)}"
            _, subtitle = photo_sort_key(img)

            if len(proj_images) == 1:
                cap = f"{project_title} — {subtitle}" if subtitle else project_title
            elif subtitle:
                cap = f"{project_title} — {subtitle} ({i + 1} / {len(proj_images)})"
            else:
                cap = f"{project_title} ({i + 1} / {len(proj_images)})"

            items.append({"src": src, "cap": cap})

        cover_src = items[0]["src"]
    elif entry.is_file() and entry.suffix.lower() in EXTS:
        _, project_title = parse_name(entry.stem)
        cover_src = f"photos/{urllib.parse.quote(entry.name)}"
        items = [{"src": cover_src, "cap": project_title}]
    else:
        continue

    total_photos += len(items)
    title_esc = html.escape(project_title)
    album_attr = html.escape(json.dumps(items), quote=True)
    badge = (
        f'        <span class="album-badge">{len(items)} photos</span>\n'
        if len(items) > 1
        else ""
    )

    figures.append(
        f'      <figure data-album="{album_attr}">\n'
        f'        <img src="{cover_src}" alt="{title_esc}" loading="lazy">\n'
        f'{badge}'
        f'        <figcaption>{title_esc}</figcaption>\n'
        f'      </figure>'
    )

gallery_html = "\n".join(figures)
count_text = f"{len(figures)} {'project' if len(figures) == 1 else 'projects'}"

content = INDEX_FILE.read_text(encoding="utf-8")
content = re.sub(
    r"<!-- GALLERY:START -->.*?<!-- GALLERY:END -->",
    lambda _: f"<!-- GALLERY:START -->\n{gallery_html}\n      <!-- GALLERY:END -->",
    content,
    flags=re.DOTALL,
)
content = re.sub(
    r"<!-- COUNT:START -->.*?<!-- COUNT:END -->",
    lambda _: f"<!-- COUNT:START -->{count_text}<!-- COUNT:END -->",
    content,
    flags=re.DOTALL,
)

INDEX_FILE.write_text(content, encoding="utf-8")
print(f"Updated index.html with {len(figures)} projects ({total_photos} photos).")
