import json
import re
from pathlib import Path
from bs4 import BeautifulSoup

RAW_DIR = Path("data/raw_html")
OUT_DIR = Path("data/goats")
OUT_DIR.mkdir(parents=True, exist_ok=True)

LABEL_MAP = {
    "sire:": ("pedigree", "sire"),
    "sire's sire:": ("pedigree", "sire", "sire"),
    "sire's dam:": ("pedigree", "sire", "dam"),
    "dam:": ("pedigree", "dam"),
    "dam's sire:": ("pedigree", "dam", "sire"),
    "dam's dam:": ("pedigree", "dam", "dam"),
}

def slugify(text: str) -> str:
    return re.sub(r"[^a-z0-9]+", "-", text.lower()).strip("-")

def nearest_image(el):
    nxt = el.find_next("img")
    if nxt:
        return Path(nxt["src"]).name
    return None

def insert(tree, path, value):
    ref = tree
    for key in path[:-1]:
        ref = ref.setdefault(key, {})
    ref[path[-1]] = value

def extract_goat(html_path: Path):
    soup = BeautifulSoup(html_path.read_text(), "html.parser")

    title = soup.title.text.strip()
    goat = {
        "id": slugify(title),
        "name": title,
        "hero_image": None,
        "pedigree": {},
        "source_file": html_path.name
    }

    # hero image = first real image
    hero = soup.find("img")
    if hero:
        goat["hero_image"] = Path(hero["src"]).name

    for h in soup.find_all("h2"):
        text = " ".join(h.get_text().split()).lower()
        for label, path in LABEL_MAP.items():
            if text.startswith(label):
                name = h.get_text().split(":", 1)[-1].strip()
                node = {"name": name}
                img = nearest_image(h)
                if img:
                    node["image"] = img
                insert(goat, path, node)

    return goat

def main():
    index = []

    for html in RAW_DIR.glob("*.html"):
        goat = extract_goat(html)
        out = OUT_DIR / f"{goat['id']}.json"
        out.write_text(json.dumps(goat, indent=2))
        index.append({
            "id": goat["id"],
            "name": goat["name"],
            "file": out.name
        })

    Path("data/index.json").write_text(json.dumps(index, indent=2))

if __name__ == "__main__":
    main()

