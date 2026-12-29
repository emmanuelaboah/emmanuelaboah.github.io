"""Offline integrity checks for the static portfolio. Run with Python 3.10+."""

from html import unescape
from html.parser import HTMLParser
import json
from pathlib import Path
import re
from urllib.parse import unquote, urljoin, urlsplit
from urllib.robotparser import RobotFileParser
import xml.etree.ElementTree as ET

ROOT = Path(__file__).resolve().parents[1]
SITE = "https://emmanuelaboah.github.io/"
PAGES = ("index.html", "intro.html", "research.html", "work.html", "honors.html", "projects.html", "writing.html")
ALIASES = {
    "ai.html": "projects.html#ml",
    "hardware.html": "projects.html#hardware",
    "utils/intro.html": "intro.html",
    **{p: "index.html" for p in (
        "misc.html", "elements.html", "generic.html", "site1/index.html",
        "site2/index.html", "site2/generic.html", "site2/elements.html",
    )},
}


class Document(HTMLParser):
    def __init__(self, path):
        super().__init__()
        self.path = path
        self.ids = set()
        self.headings = 0
        self.meta = {}
        self.links = []
        self.redirect = None
        self.text = (ROOT / path).read_text(encoding="utf-8")
        self.feed(self.text)
        self.close()

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if "id" in a:
            assert a["id"] not in self.ids, (self.path, "duplicate id", a["id"])
            self.ids.add(a["id"])
        if tag == "h1":
            self.headings += 1
        if tag == "meta":
            self.meta[a.get("name") or a.get("property")] = a.get("content")
        if a.get("rel") == "canonical":
            self.meta["canonical"] = a["href"]
        if "data-destination" in a:
            self.redirect = a["href"]
        if tag == "img":
            assert all(k in a for k in ("alt", "width", "height")), (self.path, a.get("src"))
        if a.get("target") == "_blank":
            assert "noopener" in a.get("rel", "").split(), (self.path, a.get("href"))
        for key in ("href", "src", "data-src"):
            if a.get(key):
                self.links.append(a[key])
        if "srcset" in a:
            self.links.extend(item.split()[0] for item in a["srcset"].split(","))


def check_url(source, ref, docs, files):
    url = urlsplit(urljoin(SITE + source, ref))
    assert url.scheme in {"https", "mailto"}, (source, "invalid scheme", ref)
    if url.netloc != urlsplit(SITE).netloc:
        return
    target = unquote(url.path).lstrip("/") or "index.html"
    assert target in files, (source, "missing file or incorrect case", ref)
    if url.fragment and target in docs:
        assert unquote(url.fragment) in docs[target].ids, (source, "missing fragment", ref)


def main():
    # A case-insensitive Mac filesystem can hide broken paths on the web server.
    files = {f.relative_to(ROOT).as_posix() for f in ROOT.rglob("*") if f.is_file() and ".git" not in f.parts}
    docs = {p: Document(p) for p in (*PAGES, *ALIASES)}
    canonical = {SITE + ("" if p == "index.html" else p) for p in PAGES}
    sitemap = ET.parse(ROOT / "sitemap.xml")
    urls = [node.text for node in sitemap.iter("{http://www.sitemaps.org/schemas/sitemap/0.9}loc")]
    assert set(urls) == canonical and len(urls) == len(PAGES), "sitemap mismatch"
    robots = RobotFileParser()
    robots.parse((ROOT / "robots.txt").read_text(encoding="utf-8").splitlines())
    assert SITE + "sitemap.xml" in (robots.site_maps() or []), "missing sitemap in robots.txt"

    for name, doc in docs.items():
        for ref in doc.links:
            check_url(name, ref, docs, files)
        if name in ALIASES:
            expected = ALIASES[name]
            assert urljoin(SITE + name, doc.redirect) == SITE + expected, name
            assert "noindex" in doc.meta["robots"], name
            assert f'content="0;url={doc.redirect}"' in doc.text, name
            continue
        assert doc.headings == 1 and {"header", "main", "menu", "footer"} <= doc.ids, name
        assert all(page in doc.links for page in PAGES), (name, "missing navigation link")
        for key in ("robots", "googlebot", "bingbot"):
            directives = re.split(r"[,\s]+", doc.meta.get(key, "").lower())
            assert not {"noindex", "none", "nofollow"}.intersection(directives), (name, key)
        assert not re.search(r"localhost|127\.0\.0\.1|/Users/|file://|data:image|preview-options", doc.text), name
        url = SITE + ("" if name == "index.html" else name)
        for agent in ("*", "Googlebot", "bingbot", "OAI-SearchBot"):
            assert robots.can_fetch(agent, url), (name, "blocked by robots.txt", agent)
        assert "width=device-width" in doc.meta["viewport"], name
        titles = re.findall(r"<title>(.*?)</title>", doc.text, re.S)
        assert len(titles) == 1 and unescape(titles[0]).strip() == doc.meta["og:title"], name
        assert doc.meta["canonical"] == doc.meta["og:url"] == url, name
        assert doc.meta["description"] == doc.meta["og:description"], name
        check_url(name, doc.meta["og:image"], docs, files)
        markup = re.search(r'<script type="application/ld\+json">(.*?)</script>', doc.text, re.S)
        graph = json.loads(markup[1])["@graph"]
        person = next(item for item in graph if item["@type"] == "Person")
        assert person["@id"] == SITE + "#person", name
        check_url(name, person["image"], docs, files)
        page = next(item for item in graph if item["@id"] == url + "#webpage")
        assert page["url"] == url and page["name"] == doc.meta["og:title"], name
        assert page["description"] == doc.meta["description"], name
        if name == "intro.html":
            assert page["@type"] == "ProfilePage" and page["mainEntity"]["@id"] == person["@id"]
        if name == "research.html":
            items = page["mainEntity"]["itemListElement"]
            assert len(items) == doc.text.count('class="paper"'), "publication count"
            assert all(entry["item"]["url"] in doc.links for entry in items), "publication links"

    assert len({docs[p].meta["description"] for p in PAGES}) == len(PAGES)
    assert len({docs[p].meta["og:title"] for p in PAGES}) == len(PAGES)
    assert "google-site-verification" in docs["index.html"].meta
    for sheet in (ROOT / "assets/portfolio").glob("*.css"):
        for ref in re.findall(r'url\([\'"]?([^\'")]+)', sheet.read_text()):
            check_url(sheet.relative_to(ROOT).as_posix(), ref, docs, files)
    print(f"Verified {len(PAGES)} pages, {len(ALIASES)} aliases, internal links, images, metadata and sitemap.")


if __name__ == "__main__":
    main()
