#!/usr/bin/env python3
"""The platform's sitemap — every public Nanonetes route, nothing else.

This is a machine-facing document: an HTML index for people who need the shape
of the site, and sitemap.xml for crawlers. It carries no visual chrome on
purpose. Navigation, identity and the owner's row belong to the bar
(scripts/site_nav.py, workers/platform/admin-nav.ts); repeating them here would
be a second copy to keep in step, and a sitemap's job is semantics.

What is IN: the company's public surfaces — the apex, the seven guides, the
brain (atlas, regions, instruments, dossiers), the knowledge library and the
data policy.

What is OUT, and why:
  * Client and brand websites. They are isolated offerings, not company pages;
    they are not listed here and no client name appears.
  * The owner's doors (admin, crm, mail). Listing them would disclose reserved
    areas to everyone who reads this page — the opposite of the rule that the
    server decides who is an admin.
  * Private surfaces (/workspace): noindex, and not a destination anyone should
    arrive at from a public index.
  * Dead or duplicate spellings. Every entry is the canonical form that answers
    200: /brain-dossiers/<name> (Pages 308s the .html form), /regions/<id>/,
    /instruments/<id>/. /studio/ 308s to the Studio host, so it is not repeated.

Run: python3 scripts/build-sitemap.py
"""
from html import escape as E
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
PUBLIC = ROOT / "public"
APEX = "https://nanonetes.com"


def published(pattern: str, *, dirs: bool = False) -> list[str]:
    """The names actually on disk — the sitemap never invents a route."""
    return [p.name for p in sorted(PUBLIC.glob(pattern)) if p.is_dir() == dirs and p.name != "index.html"]


# ── the company's own pages ────────────────────────────────────────────────
# One entry per public surface, in the order a reader would meet them: what the
# company is, what it measures, what it maps, then the terms of using it.
CORE: list[tuple[str, str, str]] = [
    (f"{APEX}/", "Nanonetes — Neurotech & psytech", "The company, its instruments, the atlas and the evidence."),

    (f"{APEX}/platform/instruments/", "Instruments", "The instrument library: protocols, timings and interpretations."),
    (f"{APEX}/platform/regions/", "Regions", "Reading a structure in context: coordinates, associations, evidence."),
    (f"{APEX}/platform/brain/", "Brain", "Phase one of MindLink: the cortical surface, searchable and interactive."),
    (f"{APEX}/platform/mindlink/", "MindLink", "A path from behaviour to evidence."),
    (f"{APEX}/platform/studio/", "Studio", "Publish a practice or lab site; saving is not publishing."),
    (f"{APEX}/platform/agents/", "Agent Skills & MCP", "Public research tools and scoped draft keys."),
    (f"{APEX}/platform/pricing/", "Pricing", "Free access plus four proposed tiers. No checkout."),

    (f"{APEX}/brain/", "Brain atlas (application)", "The 3D atlas as it runs."),
    (f"{APEX}/battery/", "Battery", "Run and compare instruments."),
    (f"{APEX}/regions/", "Region index", "Every brain region the atlas names."),
    (f"{APEX}/instruments/", "Instrument index", "Every instrument the platform hosts."),
    (f"{APEX}/brain-dossiers/", "Region dossiers", "The published dossier for each structure."),

    (f"{APEX}/platform/knowledge/", "Knowledge library", "Memory 1 entities and Memory 2 sources, searchable."),
    (f"{APEX}/papers-dashboard", "Papers dashboard", "The neuroimaging literature the atlas cites."),
    (f"{APEX}/region-bars", "Region activation bars", "Per-region measures, side by side."),
    (f"{APEX}/region-context", "Region context explorer", "A region with the material around it."),
    (f"{APEX}/solid-view", "Solid mesh viewer", "The surface meshes the atlas renders."),
    (f"{APEX}/voxel-cloud", "Voxel cloud", "The voxel render behind the atlas."),

    (f"{APEX}/platform/privacy/", "Data and sharing", "What is kept, who can read it, how to withdraw."),
    (f"{APEX}/account/", "Account and sign-in", "One sign-in for the whole company."),
    (f"{APEX}/sitemap/", "Sitemap", "This page."),
]

REGIONS = published("regions/*", dirs=True)
INSTRUMENTS = published("instruments/*", dirs=True)
DOSSIERS = published("brain-dossiers/*.html", dirs=False)

TOTAL = len(CORE) + len(REGIONS) + len(INSTRUMENTS) + len(DOSSIERS)


def row(url: str, title: str, note: str) -> str:
    return f'<li><a href="{E(url)}">{E(title)}</a> — <span>{E(note)}</span></li>\n'


def section(heading: str, items: list[str], note: str = "") -> str:
    if not items:
        return ""
    head = f"<section>\n<h2>{E(heading)} <small>({len(items)})</small></h2>\n"
    if note:
        head += f"<p>{E(note)}</p>\n"
    return head + "<ul>\n" + "".join(items) + "</ul>\n</section>\n"


def main() -> None:
    # 1. sitemap.xml — crawled, so only canonical public URLs.
    xml = ['<?xml version="1.0" encoding="UTF-8"?>', '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">']
    for url, _title, _note in CORE:
        xml.append(f"  <url><loc>{E(url)}</loc></url>")
    for r in REGIONS:
        xml.append(f"  <url><loc>{APEX}/regions/{r}/</loc></url>")
    for i in INSTRUMENTS:
        xml.append(f"  <url><loc>{APEX}/instruments/{i}/</loc></url>")
    for d in DOSSIERS:
        xml.append(f"  <url><loc>{APEX}/brain-dossiers/{d[:-5]}</loc></url>")
    xml.append("</urlset>\n")
    (PUBLIC / "sitemap.xml").write_text("\n".join(xml))

    # 2. the HTML index — semantics only, no chrome.
    core = [row(u, t, n) for u, t, n in CORE]
    regions = [row(f"{APEX}/regions/{r}/", r, "brain region") for r in REGIONS]
    instruments = [row(f"{APEX}/instruments/{i}/", i, "instrument") for i in INSTRUMENTS]
    dossiers = [row(f"{APEX}/brain-dossiers/{d[:-5]}", d[:-5], "region dossier") for d in DOSSIERS]

    page = (
        "<!doctype html>\n<html lang=\"en\">\n<head>\n<meta charset=\"utf-8\">\n"
        "<meta name=\"viewport\" content=\"width=device-width, initial-scale=1\">\n"
        "<title>Nanonetes — sitemap</title>\n"
        f"<meta name=\"description\" content=\"Every public page on nanonetes.com: {TOTAL} routes.\">\n"
        f"<link rel=\"canonical\" href=\"{APEX}/sitemap/\">\n"
        "</head>\n<body>\n"
        "<h1>Nanonetes sitemap</h1>\n"
        f"<p>{TOTAL} public routes. Client websites are published at their own addresses and are not listed here. "
        "Machine-readable: <a href=\"/sitemap.xml\">sitemap.xml</a>.</p>\n"
        + section("Company and platform", core)
        + section("Brain regions", regions, "One page per structure the atlas names.")
        + section("Instruments", instruments, "One page per hosted instrument.")
        + section("Region dossiers", dossiers, "The published dossier for each structure.")
        + "</body>\n</html>\n"
    )
    (PUBLIC / "sitemap" / "index.html").write_text(page)
    print(
        f"sitemap: {TOTAL} routes ({len(CORE)} company, {len(REGIONS)} regions, "
        f"{len(INSTRUMENTS)} instruments, {len(DOSSIERS)} dossiers)"
    )


if __name__ == "__main__":
    main()
