#!/usr/bin/env python3
"""Fetch a source collection and emit a catalog JS file + download images.

Defaults refresh the RO (water-purifier) catalog with a ₹500 markup.
Parts example:
  python3 scripts/import_jetaqua_ro.py --collection parts --out js/catalog-parts.js --window NAND_PARTS_CATALOG --markup 0 --img-dir jetaqua-parts
"""
from __future__ import annotations

import argparse
import json
import re
import ssl
import urllib.request
from html import unescape
from html.parser import HTMLParser
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]

COLOR_HEX = {
    "black": "#1c2430",
    "white": "#f4f7fb",
    "blue": "#1a6cf0",
    "grey": "#8a96a8",
    "gray": "#8a96a8",
    "green": "#2d8a4e",
    "copper": "#b87333",
    "transparent": "#c5ced8",
    "silver": "#c5ced8",
}


class TextExtractor(HTMLParser):
    def __init__(self) -> None:
        super().__init__()
        self.parts: list[str] = []

    def handle_data(self, data: str) -> None:
        t = data.strip()
        if t:
            self.parts.append(t)


def strip_html(html: str) -> str:
    p = TextExtractor()
    p.feed(unescape(html or ""))
    return re.sub(r"\s+", " ", " ".join(p.parts)).strip()


def slugify(s: str) -> str:
    s = s.lower().strip()
    s = re.sub(r"[^a-z0-9]+", "-", s)
    return s.strip("-") or "variant"


def guess_hex(variant_name: str) -> str:
    lower = variant_name.lower()
    for key, hex_val in COLOR_HEX.items():
        if key in lower:
            return hex_val
    return "#8ec0ff"


def shopify_img_local(url: str, width: int = 900) -> str:
    """Shopify CDN: request a reasonable width."""
    if "?" in url:
        base = url.split("?", 1)[0]
    else:
        base = url
    return f"{base}?width={width}"


def download(url: str, dest: Path) -> bool:
    dest.parent.mkdir(parents=True, exist_ok=True)
    if dest.exists() and dest.stat().st_size > 0:
        return True
    try:
        ctx = ssl.create_default_context()
        req = urllib.request.Request(
            url,
            headers={"User-Agent": "NandAqua-Import/1.0"},
        )
        with urllib.request.urlopen(req, context=ctx, timeout=60) as resp:
            data = resp.read()
        if len(data) < 100:
            return False
        dest.write_bytes(data)
        return True
    except Exception as e:
        print(f"  ! failed download {url}: {e}")
        return False


def fetch_collection(collection_url: str) -> list[dict]:
    ctx = ssl.create_default_context()
    req = urllib.request.Request(
        collection_url,
        headers={"User-Agent": "Mozilla/5.0 (compatible; NandAqua-Import/1.0)"},
    )
    with urllib.request.urlopen(req, context=ctx, timeout=60) as resp:
        data = json.loads(resp.read().decode())
    return data.get("products") or []


def variant_prices(variants: list[dict]) -> tuple[int | None, int]:
    prices = [float(v["price"]) for v in variants if v.get("price")]
    compares = [
        float(v["compare_at_price"])
        for v in variants
        if v.get("compare_at_price")
    ]
    sale = int(round(min(prices))) if prices else 0
    mrp = int(round(max(compares))) if compares else None
    return mrp, sale


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--collection", default="water-purifier")
    parser.add_argument("--out", default="js/catalog-ro.js")
    parser.add_argument("--window", default="NAND_RO_CATALOG", dest="window_name")
    parser.add_argument("--markup", type=int, default=500)
    parser.add_argument("--img-dir", default="jetaqua")
    args = parser.parse_args()

    collection_url = (
        f"https://jetaqua.com/collections/{args.collection}/products.json?limit=250"
    )
    out_js = ROOT / args.out
    img_root = ROOT / "assets" / "products" / args.img_dir
    markup = args.markup
    img_prefix = f"assets/products/{args.img_dir}"

    products_raw = fetch_collection(collection_url)
    catalog: list[dict] = []
    failures: list[str] = []

    for p in products_raw:
        handle = p["handle"]
        print(f"Processing {handle}…")
        mrp_orig, sale_orig = variant_prices(p["variants"])
        sale = sale_orig + markup
        mrp = (mrp_orig + markup) if mrp_orig else None

        product_img_dir = img_root / handle
        gallery: list[str] = []
        seen_urls: set[str] = set()

        for img in p.get("images") or []:
            src = img.get("src")
            if not src or src in seen_urls:
                continue
            seen_urls.add(src)
            fname = f"gallery-{img.get('position', len(gallery) + 1)}.jpg"
            rel = f"{img_prefix}/{handle}/{fname}"
            ok = download(shopify_img_local(src), product_img_dir / fname)
            if ok:
                gallery.append(rel)
            else:
                failures.append(f"{handle}: gallery {src}")

        colors: list[dict] = []
        for v in p["variants"]:
            vname = v.get("title") or v.get("option1") or "Default"
            fi = v.get("featured_image") or {}
            src = fi.get("src")
            if src:
                fname = slugify(vname) + ".jpg"
                rel = f"{img_prefix}/{handle}/{fname}"
                download(shopify_img_local(src), product_img_dir / fname)
            else:
                rel = gallery[0] if gallery else ""
            colors.append(
                {
                    "name": vname,
                    "hex": guess_hex(vname),
                    "image": rel,
                }
            )

        if not gallery and colors:
            gallery = [c["image"] for c in colors if c["image"]][:1]

        body_html = p.get("body_html") or ""
        plain = strip_html(body_html)
        short = plain[:180] + ("…" if len(plain) > 180 else "")

        catalog.append(
            {
                "id": handle,
                "name": p["title"],
                "description": short,
                "bodyHtml": body_html,
                "mrp": mrp if mrp and mrp > sale else sale,
                "price": sale,
                "listingMrp": mrp,
                "images": gallery,
                "colors": colors,
            }
        )

    # Clean listingMrp in output — use mrp only when greater than price
    for item in catalog:
        lm = item.pop("listingMrp")
        if lm and lm > item["price"]:
            item["mrp"] = lm
        else:
            item["mrp"] = item["price"]

    out_js.parent.mkdir(parents=True, exist_ok=True)
    lines = [
        f"/* Auto-generated from source {args.collection} collection. Do not edit by hand. */",
        "/* Re-run scripts/import_jetaqua_ro.py to refresh. */",
        "(function () {",
        "  window."
        + args.window_name
        + " = "
        + json.dumps(catalog, ensure_ascii=False, indent=2)
        + ";",
        "})();",
        "",
    ]
    out_js.write_text("\n".join(lines), encoding="utf-8")
    print(f"\nWrote {len(catalog)} products to {out_js}")
    if failures:
        print("Download issues:")
        for f in failures:
            print(" -", f)
    else:
        print("All image downloads succeeded (or were cached).")


if __name__ == "__main__":
    main()