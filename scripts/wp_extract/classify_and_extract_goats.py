import json
import re
from pathlib import Path
from bs4 import BeautifulSoup, NavigableString, Tag

INPUT_DIR = Path("exported_archive_pages")
OUTPUT_DIR = Path("data/goats_raw")

OUTPUT_DIR.mkdir(parents=True, exist_ok=True)

ROLE_MAP = {
    "sire's sire": "sire_sire",
    "sire's dam": "sire_dam",
    "sire:": "sire",
    "dam's sire": "dam_sire",
    "dam's dam": "dam_dam",
    "dam:": "dam",
}

def normalize_heading(text: str):
    text = re.sub(r"\s+", " ", text.lower()).strip()
    for key, role in ROLE_MAP.items():
        if key in text:
            return role
    return None

def extract_goat(html_path: Path):
    soup = BeautifulSoup(html_path.read_text(encoding="utf-8"), "html.parser")

    goat = {
        "slug": html_path.stem,
        "title": soup.title.string.strip() if soup.title else html_path.stem,
        "roles": {},
        "unclassified_images": [],
        "unclassified_text": []
    }

    current_role = None

    for node in soup.body.descendants:
        if isinstance(node, Tag):
            if node.name in ("h1", "h2", "h3", "h4", "h5", "h6"):
                heading_text = node.get_text(separator=" ").strip()
                role = normalize_heading(heading_text)
                if role:
                    goat["roles"].setdefault(role, {
                        "label": heading_text,
                        "text": [],
                        "images": []
                    })
                    current_role = role
                else:
                    current_role = None

            elif node.name == "img":
                src = node.get("src")
                if not src:
                    continue
                if current_role:
                    goat["roles"][current_role]["images"].append(src)
                else:
                    goat["unclassified_images"].append(src)

        elif isinstance(node, NavigableString):
            text = node.strip()
            if not text:
                continue
            if current_role:
                goat["roles"][current_role]["text"].append(text)
            else:
                goat["unclassified_text"].append(text)

    return goat

def main():
    for html_file in INPUT_DIR.glob("*.html"):
        goat_data = extract_goat(html_file)
        out_file = OUTPUT_DIR / f"{html_file.stem}.json"
        out_file.write_text(json.dumps(goat_data, indent=2), encoding="utf-8")
        print(f"Extracted {html_file.name}")

if __name__ == "__main__":
    main()
