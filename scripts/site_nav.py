#!/usr/bin/env python3
"""The one public navigation bar.

Every public page on nanonetes.com is rendered with this header: the marketing
guides, the knowledge records and the native instrument/region/brain pages.
It is plain semantic HTML; the menus open with CSS on hover and keyboard focus,
and site-nav.js adds the touch drawer, theme control and scroll shadow.
"""
from html import escape as E
from pathlib import Path

GROUPS = [
    ("instruments", "Instruments", "/platform/instruments/", "The library",
     "Open the instrument library", "Fifty-one protocols, timings and interpretations, unchanged.",
     "/instruments/", [
         ("Overview", "Measure behaviour, one response at a time.", "/platform/instruments/"),
         ("Practice trial", "A flanker example before the real task.", "/platform/instruments/#practice"),
         ("Task directory", "Search by name, family or measurement.", "/platform/instruments/#directory"),
         ("Results & consent", "Private runs, accounts and invitations.", "/platform/instruments/#results"),
     ]),
    ("regions", "Regions", "/platform/regions/", "The dossiers",
     "Read a structure in context", "Coordinates, associations and the evidence trail.",
     "/regions/", [
         ("Overview", "Anatomy, coordinates and evidence.", "/platform/regions/"),
         ("Dossier index", "194 region dossiers with MNI coordinates.", "/platform/regions/#dossiers"),
         ("Coordinates", "What a point in MNI space means.", "/platform/regions/#coordinates"),
         ("Structure or instance", "Keep the side and the identifier.", "/platform/regions/#instances"),
     ]),
    ("brain", "Brain", "/platform/brain/", "The atlas",
     "Open the 3D atlas", "The cortical surface, searchable and interactive.",
     "/brain/", [
         ("Overview", "Phase one of MindLink.", "/platform/brain/"),
         ("Surface views", "Turn the same surface.", "/platform/brain/#views"),
         ("Atlas controls", "Find, isolate and follow a structure.", "/platform/brain/#navigate"),
         ("Landmarks", "Three places to begin.", "/platform/brain/#landmarks"),
     ]),
    ("mindlink", "MindLink", "/platform/mindlink/", "Memory 1",
     "Browse the entity registry", "Canonical identifiers for anatomy and tasks.",
     "/platform/knowledge/?collection=entity", [
         ("Overview", "A path from behaviour to evidence.", "/platform/mindlink/"),
         ("Phase one", "Brain is the public atlas today.", "/platform/mindlink/#phase-one"),
         ("Memory 1", "3,668 canonical entities.", "/platform/mindlink/#memory-one"),
         ("Memory 2", "7,645 indexed sources.", "/platform/mindlink/#memory-two"),
     ]),
    ("studio", "Studio", "/platform/studio/", "My workspace",
     "Open my Studio", "Edit a draft, then decide what visitors see.",
     "https://studio.nanonetes.com/member/", [
         ("Overview", "Publish a practice or lab site.", "/platform/studio/"),
         ("Editing", "From a component to a page.", "/platform/studio/#components"),
         ("Drafts & recovery", "Saving is not publishing.", "/platform/studio/#drafts"),
         ("Domains", "A reserved address is not a published site.", "/platform/studio/#domains"),
     ]),
    ("agents", "Agent Skills & MCP", "/platform/agents/", "The endpoint",
     "Read the developer guide", "Public research tools and scoped draft keys.",
     "/platform/agents/", [
         ("Overview", "MCP and skills for research agents.", "/platform/agents/"),
         ("Public tools", "Search instruments and records.", "/platform/agents/#tools"),
         ("Scoped draft keys", "One site, seven days, no publishing.", "/platform/agents/#drafts"),
         ("Skills", "The actual skill documents.", "/platform/agents/#skills"),
     ]),
    ("pricing", "Pricing", "/platform/pricing/", "The plans",
     "Compare proposed plans", "Free access plus four proposed tiers.",
     "/platform/pricing/", [
         ("Overview", "Five proposed plans. No checkout.", "/platform/pricing/"),
         ("Plans", "Free plus four proposed tiers.", "/platform/pricing/#plans"),
         ("Free access", "What works today.", "/platform/pricing/#free"),
         ("Questions", "Billing and access answers.", "/platform/pricing/#questions"),
     ]),
]

CHEV = ('<svg class="nn-chev" viewBox="0 0 10 10" aria-hidden="true" fill="none" '
        'stroke="currentColor" stroke-width="1.5" stroke-linecap="round" '
        'stroke-linejoin="round"><path d="M2 3.5 5 6.5 8 3.5"/></svg>')
THEME = ('<svg class="nn-sun" aria-hidden="true" width="15" height="15" viewBox="0 0 24 24" fill="none" '
         'stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4.4"/>'
         '<path d="M12 2.5v2.4M12 19.1v2.4M2.5 12h2.4M19.1 12h2.4M4.9 4.9l1.7 1.7M17.4 17.4l1.7 1.7M19.1 4.9l-1.7 1.7M6.6 17.4l-1.7 1.7"/></svg>'
         '<svg class="nn-moon" aria-hidden="true" width="15" height="15" viewBox="0 0 24 24" fill="none" '
         'stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">'
         '<path d="M20.6 14.2A8.6 8.6 0 0 1 9.8 3.4a8.6 8.6 0 1 0 10.8 10.8Z"/></svg>')


def site_nav(active: str = "") -> str:
    """Return the canonical header. `active` is one of the GROUPS keys.

    Each destination is two controls and one panel. The link opens the overview
    and carries the hover menu on wide screens; the button is the accordion
    header in the touch drawer, where a row that navigates away cannot also
    open a group. Only one of the two is ever shown."""
    items = []
    for key, label, href, f_label, f_title, f_desc, f_href, links in GROUPS:
        current = ' aria-current="page"' if key == active else ""
        rows = "".join(
            f'<a class="nn-link" href="{E(href)}"><b>{E(title)}</b><span>{E(desc)}</span></a>'
            for title, desc, href in links
        )
        items.append(
            f'<div class="nn-item" data-nav="{key}">'
            f'<a class="nn-trigger" id="nn-t-{key}" href="{E(href)}"{current}>{E(label)}{CHEV}</a>'
            f'<button class="nn-toggle" type="button" aria-expanded="false" aria-controls="nn-p-{key}">{E(label)}{CHEV}</button>'
            f'<div class="nn-panel" id="nn-p-{key}" role="group" aria-labelledby="nn-t-{key}">'
            f'<div class="nn-links"><p class="nn-group-label">{E(label)}</p>{rows}</div>'
            f'<a class="nn-feature" href="{E(f_href)}">'
            f'<span class="f-label">{E(f_label)}</span><b>{E(f_title)}</b>'
            f'<span>{E(f_desc)}</span><span class="f-arrow" aria-hidden="true">↗</span></a>'
            f'</div></div>'
        )
    return (
        '<header class="nn-head">'
        '<div class="nn-head-in">'
        '<a class="nn-word" href="/">nanonetes</a>'
        '<nav class="nn-main" id="nn-main" aria-label="Primary">' + "".join(items) + "</nav>"
        # The owner's row is not part of the bar. The server fills this slot for
        # a proved admin claim (workers/platform/admin-nav.ts) and leaves it
        # exactly as written for everyone else, so no static page and no browser
        # bundle can name the reserved areas. Keeping the slot in the one
        # declaration every page is stamped from is what makes the fill work
        # everywhere the bar appears.
        "<!--admin-nav--><!--/admin-nav-->"
        '<div class="nn-right">'
        f'<button class="nn-theme" id="theme-toggle" type="button" aria-label="Switch theme">{THEME}</button>'
        '<div class="auth-slot" id="auth-slot"><a class="auth-signin" href="/account/">Sign in</a></div>'
        '<a class="nn-cta" href="https://studio.nanonetes.com/member/">Open Studio</a>'
        '<button class="nn-burger" type="button" aria-expanded="false" aria-controls="nn-main" aria-label="Menu"><span></span></button>'
        "</div></div></header>"
    )


# The text face first (it is the largest thing the bar needs and every line of
# the page waits on it), the label face beside it, then the faces themselves,
# the bar's stylesheet, and its behaviour. One block, used verbatim by every
# page that carries the bar and by the Worker that renders the guides.
SITE_NAV_ASSETS = (
    '<link rel="preload" href="/assets/fonts/googlesansflex-latin.woff2" as="font" type="font/woff2" crossorigin>'
    '<link rel="preload" href="/assets/fonts/spline-sans-mono-400.woff2" as="font" type="font/woff2" crossorigin>'
    '<link rel="stylesheet" href="/assets/fonts/fonts.css">'
    '<link rel="stylesheet" href="/assets/brand/site-nav.css">'
    '<script defer src="/assets/brand/site-nav.js"></script>'
)

# The same faces for a page that keeps its own header (the private consoles).
FONT_ASSETS = SITE_NAV_ASSETS.split('<link rel="stylesheet" href="/assets/brand/site-nav.css">')[0]


# The sign-in module (assets/brand/auth.js) names Google's copy of the Firebase
# SDK. This map answers that name from this origin instead (the Worker serves
# the same files under /platform/sdk), so a native page opens no third-party
# connection to sign in. It must precede every module script; the applier puts
# it at the end of <head>, which is before them.
IMPORTMAP = ('<script type="importmap">{"imports":{"https://www.gstatic.com/firebasejs/10.12.2/":"/platform/sdk/10.12.2/"}}</script>')


# The site mark. A page that names no icon would otherwise answer the
# browser's /favicon.ico request with a 404.
ICON = '<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' viewBox=\'0 0 64 64\'%3E%3Crect width=\'64\' height=\'64\' rx=\'16\' fill=\'%23101014\'/%3E%3Cpath d=\'M19 47V27a13 13 0 0 1 26 0v20\' stroke=\'%23F5F5F1\' stroke-width=\'10\' fill=\'none\' stroke-linecap=\'round\'/%3E%3C/svg%3E">' 


def site_nav_assets() -> str:
    """Head tags every page with the bar needs, in one place."""
    return SITE_NAV_ASSETS


def site_nav_ts() -> str:
    """A generated module so Worker-served pages share the same markup."""
    import json
    return (
        "// Generated by scripts/site_nav.py — do not edit by hand.\n"
        "// The public navigation, shared by every page on nanonetes.com.\n"
        f"export const SITE_NAV = {json.dumps(site_nav())};\n"
        f"export const SITE_NAV_ASSETS = {json.dumps(SITE_NAV_ASSETS)};\n"
    )


if __name__ == "__main__":
    root = Path(__file__).resolve().parents[1]
    (root / "workers/platform/site-nav.generated.ts").write_text(site_nav_ts())
    print("Wrote workers/platform/site-nav.generated.ts")
