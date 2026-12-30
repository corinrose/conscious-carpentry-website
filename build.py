from pathlib import Path
import html
import re
import urllib.parse

PHOTOS_DIR = Path("photos")
INDEX_FILE = Path("index.html")
EXTS = {".jpg", ".jpeg", ".png", ".webp", ".avif", ".gif"}

def natural_key(path: Path):
    return [int(s) if s.isdigit() else s.lower() for s in re.split(r"(\d+)", path.name)]

PHOTOS_DIR.mkdir(exist_ok=True)

images = sorted(
    (
        p for p in PHOTOS_DIR.iterdir()
        if p.is_file() and not p.name.startswith(".") and p.suffix.lower() in EXTS
    ),
    key=natural_key,
)

figures = []
for img in images:
    src = f"photos/{urllib.parse.quote(img.name)}"
    title = html.escape(img.stem)
    figures.append(
        f'      <figure>\n'
        f'        <img src="{src}" alt="{title}" loading="lazy">\n'
        f'        <figcaption>{title}</figcaption>\n'
        f'      </figure>'
    )

gallery_html = "\n".join(figures)
count_text = f"{len(images)} {'photo' if len(images) == 1 else 'photos'}"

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
print(f"Updated index.html with {count_text}.")
