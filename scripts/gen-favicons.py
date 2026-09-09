#!/usr/bin/env python3
"""Generate per-clinician SVG favicons (first letter of first name, site palette)
and inject <link rel="icon"> into each index.html. Idempotent."""
import re, os, pathlib

# slug -> (letter, bg, letter color)  — palettes follow each site's design world
SITES = {
    "anjali-gupta":       ("A", "#6E2B2B", "#F3E7D3"),
    "aprajita-khanna":    ("A", "#2E7D7B", "#F6F2E8"),
    "deepak-nandvanshi":  ("D", "#4A3428", "#D9B36A"),
    "deepali-srivastava": ("D", "#1F5F5B", "#EFE3CE"),
    "geeta-pande":        ("G", "#37474F", "#E8853B"),
    "kajal-sharma":       ("K", "#7A3B4F", "#F7EFE6"),
    "mehak-arora":        ("M", "#C96F2E", "#FFF6EC"),
    "namrata-singh":      ("N", "#D9A417", "#243B2A"),
    "neha-nakra":         ("N", "#23262B", "#E8C87A"),
    "preeti-upadhyaya":   ("P", "#8FA98F", "#FBFAF6"),
    "priyanka-srivastava":("P", "#1E3A5F", "#C77E3C"),
    "sadaf-rais":         ("S", "#2C3357", "#E3B85C"),
    "sarita-chauhan":     ("S", "#7A8F6C", "#F7F3E8"),
    "shireen-dargan":     ("S", "#7A1F2B", "#D9B36A"),
    "shreya-tyagi":       ("S", "#4B3A6E", "#FF6F61"),
    "tanya-dixit":        ("T", "#204A6E", "#F2E8D5"),
    "vineeta-motiani":    ("V", "#14201D", "#7BD9C0"),
}

def favicon_svg(letter, bg, fg):
    return f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
<rect width="64" height="64" rx="14" fill="{bg}"/>
<text x="32" y="45" font-family="Georgia, 'Times New Roman', serif" font-size="40" font-weight="700"
      text-anchor="middle" fill="{fg}">{letter}</text>
</svg>
'''

def inject(head, slug, letter, bg, fg):
    if 'rel="icon"' in head:
        return head, False
    tag = (f'  <link rel="icon" type="image/svg+xml" href="favicon.svg">\n'
           f'  <meta name="theme-color" content="{bg}">\n')
    # insert right after the viewport meta if present, else after charset
    if 'name="viewport"' in head:
        new = re.sub(r'(<meta name="viewport"[^>]*>\n)', r"\1" + tag, head, count=1)
    else:
        new = head.replace("<head>", "<head>\n" + tag, 1)
    return new, new != head

roots = ["/home/kaljit/dev/workspace/websites",
         "/home/kaljit/dev/workspace/nanonetes/public/therapists"]

for root in roots:
    print(f"== {root} ==")
    for slug, (letter, bg, fg) in SITES.items():
        site = pathlib.Path(root) / slug
        if not (site / "index.html").exists():
            print(f"  skip (missing): {slug}")
            continue
        (site / "favicon.svg").write_text(favicon_svg(letter, bg, fg))
        html = (site / "index.html").read_text()
        head_end = html.find("</head>")
        head, body = html[:head_end], html[head_end:]
        new_head, changed = inject(head, slug, letter, bg, fg)
        if changed:
            (site / "index.html").write_text(new_head + body)
            print(f"  favicon + link: {slug} [{letter}]")
        else:
            print(f"  favicon written (link already present): {slug}")
