#!/usr/bin/env python3
"""Main-page length pass:
1. Every chapter (.view.active) gets a full-screen minimum height.
2. Sites with research JSON get a 'practice register' facts band appended
   to the home chapter (palette-agnostic styling, escaped data).
Idempotent via markers."""
import json, re, html as htmllib, pathlib

RESEARCH = pathlib.Path("/home/kaljit/dev/workspace/websites/research")
SITES = ["anjali-gupta","aprajita-khanna","deepak-nandvanshi","deepali-srivastava","geeta-pande",
         "kajal-sharma","mehak-arora","namrata-singh","neha-nakra","preeti-upadhyaya",
         "priyanka-srivastava","sadaf-rais","sarita-chauhan","shireen-dargan","shreya-tyagi",
         "tanya-dixit","vineeta-motiani"]

CSS = """
/* —— main-page length pass: full-screen chapters + practice register —— */
html .view.active { min-height: max(560px, calc(100svh - 96px)); }
.practice-register {
  margin: 64px auto 8px; padding: 26px 24px; max-width: 860px;
  border-block: 1px solid color-mix(in srgb, currentColor 24%, transparent);
}
.practice-register h2 {
  font-family: inherit; font-size: .95rem; font-weight: 600;
  letter-spacing: .12em; text-transform: uppercase; opacity: .6; margin: 0 0 18px;
}
.register-grid {
  display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  gap: 16px 28px; margin: 0;
}
.register-grid dt {
  font-size: .66rem; letter-spacing: .11em; text-transform: uppercase;
  opacity: .55; margin-bottom: 5px;
}
.register-grid dd { margin: 0; font-size: 1.02rem; font-weight: 600; line-height: 1.5; }
.register-grid .register-wide { grid-column: 1 / -1; }
.register-grid .register-wide dd { font-weight: 500; }
.register-src { margin: 18px 0 0; font-size: .78rem; opacity: .5; }
@media (max-width: 560px) { .practice-register { padding: 20px 4px; } }
"""

def esc(s): return htmllib.escape(str(s), quote=True)

def register_html(d):
    rows = []
    if d.get("fee") and "—" not in str(d["fee"]):
        rows.append(("Consultation", d["fee"]))
    if d.get("exp_years"):
        src = str(d.get("exp_src", ""))
        mark = " (as listed)" if "unverified" in src.lower() else ""
        rows.append(("Experience", f"≈ {d['exp_years']} years{mark}"))
    if d.get("rating"):
        rows.append(("Patient feedback", d["rating"]))
    creds = d.get("creds") or []
    if creds:
        rows.append(("Registered as", re.sub(r"\s*\([^)]*\)", "", str(creds[0]))))
    spec = d.get("spec") or []
    if spec:
        rows.append(("Focus areas", " · ".join(str(x) for x in spec[:5])))
    if not rows:
        return None
    cols = []
    wide = rows[-1][0] == "Focus areas" and len(rows) > 1
    for label, value in rows:
        cls = ' class="register-wide"' if (label == "Focus areas") else ""
        cols.append(f"<div{cls}><dt>{esc(label)}</dt><dd>{esc(value)}</dd></div>")
    src = d.get("links", {})
    srcnote = "As listed on " + " · ".join(sorted({k.capitalize() for k in src})) + " — confirm on booking." if src else "As publicly listed — confirm on booking."
    return (f'<section class="practice-register" aria-labelledby="pr-h">\n'
            f'<h2 id="pr-h">The practice, at a glance</h2>\n'
            f'<dl class="register-grid">{"".join(cols)}</dl>\n'
            f'<p class="register-src">{esc(srcnote)}</p>\n</section>')

def insert_before_home_close(html, band):
    start = html.find('<section class="view active"')
    if start < 0:
        start = html.find('<section class="view active "')  # extra attr safety
    if start < 0:
        return None
    depth, i = 0, start
    while i < len(html):
        if html.startswith("<section", i):
            depth += 1; i += 8
        elif html.startswith("</section>", i):
            depth -= 1
            if depth == 0:
                return html[:i] + band + html[i:]
            i += 10
        else:
            i += 1
    return None

for root in ["/home/kaljit/dev/workspace/websites",
             "/home/kaljit/dev/workspace/nanonetes/public/therapists"]:
    tag = root.split("/")[-1]
    for slug in SITES:
        d = pathlib.Path(root) / slug
        css_p, html_p = d / "style.css", d / "index.html"
        if not css_p.exists():
            continue
        css, html = css_p.read_text(), html_p.read_text()
        if "main-page length pass" not in css:
            css_p.write_text(css + CSS)
        data = {}
        rj = RESEARCH / f"{slug}.json"
        if rj.exists():
            try: data = json.load(open(rj))
            except Exception: data = {}
        if "practice-register" not in html:
            band = register_html(data) if data else None
            if band:
                new = insert_before_home_close(html, band)
                if new:
                    html = new
                    html_p.write_text(html)
                    print(f"register+floor: {slug} @ {tag}")
                    continue
                print(f"floor only (no close found): {slug} @ {tag}")
            else:
                print(f"floor only (no research): {slug} @ {tag}")
        else:
            print(f"already: {slug} @ {tag}")
        css_p.write_text(css + "") if "main-page length pass" in css else None
