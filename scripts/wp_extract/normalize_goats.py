#!/usr/bin/env python3
import json
from pathlib import Path

INPUT_DIR = Path("data/raw_goats")
OUTPUT_DIR = Path("data/goats")

OUTPUT_DIR.mkdir(parents=True, exist_ok=True)

def normalize_goat(raw):
    out = {
        "slug": raw.get("slug"),
        "title": raw.get("title"),
        "hero_image": None,
        "pedigree": {},
        "gallery": [],
        "notes": ""
    }

    # Hero image
    if raw.get("unclassified_images"):
        out["hero_image"] = raw["unclassified_images"][0]
        out["gallery"] = raw["unclassified_images"][1:]

    # Pedigree roles
    for role_key, role in raw.get("roles", {}).items():
        label = role.get("label", "")
        name = label.split(":", 1)[1].strip() if ":" in label else label

        out["pedigree"][role_key] = {
            "relationship": label.split(":", 1)[0],
            "name": name,
            "image": role["images"][0] if role.get("images") else None
        }

    return out


def main():
    for path in INPUT_DIR.glob("*.json"):
        with path.open() as f:
            raw = json.load(f)

        normalized = normalize_goat(raw)

        out_path = OUTPUT_DIR / path.name
        with out_path.open("w") as f:
            json.dump(normalized, f, indent=2)

        print(f"✔ normalized {path.name}")


if __name__ == "__main__":
    main()
