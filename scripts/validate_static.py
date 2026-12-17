"""Check deployable HTML, local links, metadata, and sitemap before publishing."""

from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urlparse
import json
import sys
import xml.etree.ElementTree as ET


ROOT = Path(__file__).resolve().parents[1]
BASE = "https://srir.jp/"


class PageParser(HTMLParser):
    def __init__(self):
        super().__init__()
        self.links = []
        self.lang = None
        self.canonical = None
        self.description = None
        self.alternates = {}
        self.jsonld = []
        self._in_jsonld = False
        self._jsonld_buffer = []
        self._in_title = False
        self.title = ""

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if tag == "html":
            self.lang = attrs.get("lang")
        if tag == "title":
            self._in_title = True
        if tag == "script" and attrs.get("type") == "application/ld+json":
            self._in_jsonld = True
            self._jsonld_buffer = []
        if tag == "meta" and attrs.get("name") == "description":
            self.description = attrs.get("content")
        if tag == "link" and attrs.get("rel") == "canonical":
            self.canonical = attrs.get("href")
        if tag == "link" and attrs.get("rel") == "alternate":
            self.alternates[attrs.get("hreflang")] = attrs.get("href")
        for key in ("href", "src"):
            if attrs.get(key):
                self.links.append(attrs[key])

    def handle_data(self, data):
        if self._in_jsonld:
            self._jsonld_buffer.append(data)
        if self._in_title:
            self.title += data

    def handle_endtag(self, tag):
        if tag == "title":
            self._in_title = False
        if tag == "script" and self._in_jsonld:
            self.jsonld.append("".join(self._jsonld_buffer))
            self._in_jsonld = False


def deployed_url(page):
    rel = page.relative_to(ROOT).as_posix()
    return BASE + ("" if rel == "index.html" else rel.removesuffix("index.html"))


def resolve_local(page, value):
    parsed = urlparse(value)
    if parsed.scheme or parsed.netloc or value.startswith(("#", "mailto:", "tel:")):
        return None
    if parsed.path.startswith("/"):
        target = ROOT / unquote(parsed.path.lstrip("/"))
    else:
        target = page.parent / unquote(parsed.path)
    if target.is_dir():
        target /= "index.html"
    return target.resolve()


def main():
    pages = [ROOT / "index.html", ROOT / "privacy/index.html", *sorted((ROOT / "en").rglob("index.html"))]
    errors = []
    for page in pages:
        parser = PageParser()
        parser.feed(page.read_text(encoding="utf-8"))
        if not parser.lang or not parser.title.strip() or not parser.description:
            errors.append(f"{page}: missing language, title, or description")
        if parser.canonical != deployed_url(page):
            errors.append(f"{page}: canonical {parser.canonical!r} != {deployed_url(page)!r}")
        for raw in parser.jsonld:
            try:
                json.loads(raw)
            except json.JSONDecodeError as exc:
                errors.append(f"{page}: invalid JSON-LD: {exc}")
        if not parser.jsonld:
            errors.append(f"{page}: missing JSON-LD")
        for link in parser.links:
            target = resolve_local(page, link)
            if target is not None and (not target.is_relative_to(ROOT) or not target.is_file()):
                errors.append(f"{page}: broken local link {link!r}")
        if page == ROOT / "index.html" and parser.alternates.get("en") != BASE + "en/":
            errors.append("Japanese homepage has no English alternate")
        if page == ROOT / "en/index.html" and parser.alternates.get("ja") != BASE:
            errors.append("English homepage has no Japanese alternate")

    sitemap = ET.parse(ROOT / "sitemap.xml")
    ns = {"s": "http://www.sitemaps.org/schemas/sitemap/0.9"}
    listed = {node.text for node in sitemap.findall(".//s:loc", ns)}
    expected = {deployed_url(page) for page in pages}
    if listed != expected:
        errors.append(f"sitemap mismatch: missing={expected - listed}, extra={listed - expected}")

    if errors:
        print("\n".join(errors), file=sys.stderr)
        return 1
    print(f"Validated {len(pages)} HTML pages, local links, JSON-LD, and sitemap.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
