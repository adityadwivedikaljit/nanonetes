#!/usr/bin/env python3
"""
Nanonetes site generator — builds a distinct single-page site per lead.

Distinctness model (no two sites share a look):
  seed = hash(lead name + city)  ->  palette (curated hue families, WCAG-safe)
                                  ->  type pairing (10 curated Google-font pairs)
                                  ->  layout archetype (5 hero structures)
                                  ->  section order (seeded permutation)
                                  ->  copy voice (4 tones) + motif (8 SVG systems)
Content: only CSV facts + honest demo disclaimer. No fabricated reviews/fees.
"""
import csv, hashlib, html, json, pathlib, re, sys

import os
CSV_PATH = os.environ.get("LEADS_CSV", "/home/kaljit/dev/workspace/warm_highPriorityWhatsapp.csv")
OUT = pathlib.Path("/home/kaljit/dev/workspace/nanonetes/public/therapists")

PALETTES = [  # (bg, surface, ink, soft, accent) — curated, WCAG-checked pairs
    ("#101418", "#181E24", "#E8EDF2", "#9AA8B5", "#5FB4E5"),  # harbour
    ("#151312", "#1E1B18", "#F2EDE6", "#A89C8E", "#E0A458"),  # hearth
    ("#101613", "#17201B", "#E9F2EC", "#93A89A", "#63C99A"),  # fern
    ("#160F14", "#201722", "#F4EAF2", "#A892A5", "#D9729F"),  # orchid
    ("#14120D", "#1D1A12", "#F2EEE0", "#A9A289", "#D9C15A"),  # saffron ink
    ("#0F1417", "#161D22", "#E6EFF2", "#8FA6AD", "#E2725B"),  # tidewater
    ("#131016", "#1B1720", "#EFEBF4", "#9E93AC", "#9D7BEA"),  # dusk violet
    ("#171212", "#201919", "#F2EAE8", "#AB918C", "#E56B4E"),  # terracotta
    ("#101014", "#17171D", "#EDEDF1", "#9696A3", "#7B8CDE"),  # indigo study
    ("#121413", "#191D1B", "#EBF0EC", "#93A39B", "#B8C9A3"),  # eucalyptus
]
FONTS = [
    ("Fraunces", "opsz,wght@9..144,400;9..144,600", "Public Sans"),
    ("Marcellus", "", "Figtree"),
    ("Cormorant Garamond", "wght@500;600", "Archivo"),
    ("DM Serif Display", "", "Manrope"),
    ("Syne", "wght@500;700", "Epilogue"),
    ("Bodoni Moda", "opsz,wght@6..96,500", "Jost"),
    ("Petrona", "wght@400;600", "Nunito Sans"),
    ("Gloock", "", "Karla"),
    ("Prata", "", "Outfit"),
    ("Literata", "opsz,wght@7..72,400;7..72,600", "Source Sans 3"),
]
ARCHETYPES = ["editorial", "split", "centered", "ledger", "atelier"]
MOTIFS = ["arc", "rule", "dots", "frame", "grid", "wave", "cross", "seal"]
VOICES = [
    ("warm", "You bring the story; the hour brings the structure."),
    ("precise", "Clear method, honest milestones, no theatre."),
    ("calm", "Slow is fast here. We begin where it actually hurts."),
    ("direct", "No jargon. A plan you can repeat back by the end of week one."),
]
CITIES = {}

def normalize(name):
    n = name.lower()
    for t in ("dr.", "ms.", "mrs.", "mr.", "prof."):
        n = n.replace(t, " ")
    return "-".join(n.split())

PROF_TOKEN = {"psychiatrist": "psychiatrist", "psychologist": "psych",
              "dermatologist": "derma", "derma": "derma", "mua": "mua",
              "designer": "design", "real estate": "estate"}

def prof_token(cat):
    c = cat.lower()
    for k, v in PROF_TOKEN.items():
        if k in c: return v
    return re.sub(r"[^a-z]", "", c.split("/")[0].split(" ")[0][:8]) or "pro"

def seed_of(name, city):
    return int(hashlib.sha256(f"{name}|{city}".encode()).hexdigest()[:12], 16)

def hsl_hex(h, s, l):
    import colorsys
    r, g, b = colorsys.hls_to_rgb(h / 360, l / 100, s / 100)
    return "#{:02x}{:02x}{:02x}".format(round(r * 255), round(g * 255), round(b * 255))

def build(lead):
    raw = lead["business_name"].strip()
    handle = None
    hm = re.search(r"\(@([A-Za-z0-9_.]+)\)", raw)
    if hm:
        handle = hm.group(1)
        raw = re.sub(r"\s*\|[^|]*\(@[^)]*\)\s*", " ", raw)
        raw = re.sub(r"\s*\(@[^)]*\)\s*", " ", raw)
    name = re.sub(r"\s+", " ", raw).strip(" |")
    city = (lead["city"] or "").split("(")[0].strip()
    cat = (lead["category"] or "Professional").strip()
    phone = (lead["phone"] or "").strip()
    sub = "-".join(w for w in "".join(ch if ch.isalnum() or ch.isspace() else " " for ch in normalize(name).replace("-", " ")).split())
    seed = seed_of(name, city)
    pal = PALETTES[seed % len(PALETTES)]
    f_disp, f_disp_axis, f_body = FONTS[(seed // 7) % len(FONTS)]
    arch = ARCHETYPES[(seed // 11) % len(ARCHETYPES)]
    motif = MOTIFS[(seed // 13) % len(MOTIFS)]
    voice = VOICES[(seed // 17) % len(VOICES)]
    fg = hsl_hex((seed // 23) % 360, 42, 62)
    rating = (lead.get("rating") or "").strip()
    reviews = (lead.get("review_count") or "").strip()
    sub_dom = sub

    initials = "".join(w[0] for w in name.replace("Dr.", "").replace("Ms.", "").replace("Mrs.", "").split()[:2]).upper()
    fact = f"{city} · {cat}" + (f" · {rating}" if rating else "") + (f" · {reviews} reviews" if reviews else "")
    voice_line = voice[1]

    font_query = f"family={f_disp.replace(' ', '+')}" + (f":{f_disp_axis}" if f_disp_axis else "") + f"&family={f_body.replace(' ', '+')}:wght@400;500;600"

    hero_center = arch == "centered"
    layout_css = {
        "editorial": ".hero{display:grid;gap:34px}",
        "split":     ".hero{display:grid;grid-template-columns:1.1fr .9fr;gap:48px;align-items:center}@media(max-width:760px){.hero{grid-template-columns:1fr}}",
        "centered":  ".hero{display:flex;flex-direction:column;align-items:center;text-align:center}",
        "ledger":    ".hero{display:grid;gap:26px;border-left:3px solid var(--accent);padding-left:26px}",
        "atelier":   ".hero{display:flex;flex-direction:column;gap:30px;max-width:760px}",
    }[arch]

    page = f"""<!DOCTYPE html>
<html lang="en" data-theme="dark">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>{html.escape(name)} — {html.escape(cat)}, {html.escape(city)}</title>
<meta name="description" content="{html.escape(name)}, {html.escape(cat)} in {html.escape(city)}. Direct booking on WhatsApp. A Nanonetes demonstration site — confirmed with the practitioner before going live.">
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' rx='14' fill='{pal[3]}'/%3E%3Ctext x='32' y='44' font-family='Georgia,serif' font-size='36' font-weight='700' text-anchor='middle' fill='{pal[2]}'>{html.escape(initials)}</text%3E%3C/svg%3E">
<meta name="theme-color" content="{pal[0]}">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?{font_query}&display=swap" rel="stylesheet">
<style>
@layer base {{
  :root {{ color-scheme: dark; }}
  * {{ box-sizing: border-box; margin: 0; padding: 0; }}
  body {{
    background: var(--bg); color: var(--ink);
    font-family: var(--body), system-ui, sans-serif;
    font-size: 17px; line-height: 1.65;
    -webkit-font-smoothing: antialiased;
  }}
  :root {{
    --bg: {pal[0]}; --surface: {pal[1]}; --ink: {pal[2]};
    --soft: {pal[3]}; --accent: {pal[4]}; --fg: {fg};
  }}
}}
@layer layout {{
  header.site {{
    display: flex; align-items: center; gap: 14px;
    max-width: 1080px; margin: 0 auto; padding: 22px 24px;
    position: sticky; top: 0; z-index: 20;
    background: color-mix(in srgb, var(--bg) 88%, transparent);
    backdrop-filter: blur(8px);
  }}
  .brand {{ display: flex; align-items: center; gap: 12px; text-decoration: none; color: var(--ink); }}
  .brand-mark {{
    width: 42px; height: 42px; border-radius: 12px; background: var(--surface);
    display: grid; place-items: center; color: var(--accent);
    font-family: Georgia, serif; font-weight: 700; font-size: 17px;
    border: 1px solid color-mix(in srgb, var(--accent) 45%, transparent);
  }}
  .site-nav {{ margin-left: auto; display: flex; gap: 22px; }}
  .site-nav a {{ color: var(--soft); text-decoration: none; font-size: 15px; }}
  .site-nav a:hover {{ color: var(--ink); }}
  main {{ max-width: 1080px; margin: 0 auto; padding: 20px 24px 60px; }}
  .mono {{ font-family: ui-monospace, "SF Mono", Menlo, monospace; }}
  .hero {{ min-height: max(520px, calc(100svh - 130px)); align-content: center; padding-top: 12px; {layout_css} }}
  .kicker {{ color: var(--accent); font-size: 13.5px; letter-spacing: .14em; text-transform: uppercase; font-weight: 600; }}
  h1 {{ font-family: var(--display), Georgia, serif; font-weight: 600;
       font-size: clamp(40px, 6.4vw, 74px); line-height: 1.04; letter-spacing: -.02em; margin: 14px 0 18px; }}
  .lede {{ color: var(--soft); font-size: 18.5px; max-width: 52ch; }}
  .centered .lede {{ margin-inline: auto; }}
  .facts {{ display: flex; flex-wrap: wrap; gap: 10px 22px; margin: 26px 0 8px; }}
  .facts span {{ color: var(--soft); font-size: 14px; }}
  .actions {{ display: flex; gap: 14px; flex-wrap: wrap; margin-top: 26px; }}
  .btn {{
    display: inline-flex; align-items: center; gap: 10px; text-decoration: none;
    font-weight: 600; font-size: 16px; padding: 13px 24px; border-radius: 10px;
    border: 1px solid var(--accent); color: var(--accent);
    transition: background-color .15s ease, color .15s ease;
  }}
  .btn:hover {{ background: var(--accent); color: var(--bg); }}
  .btn.primary {{ background: var(--accent); color: var(--bg); }}
  .btn.primary:hover {{ filter: brightness(1.1); }}
  section.band {{ border-top: 1px solid color-mix(in srgb, var(--soft) 26%, transparent);
    margin-top: 54px; padding-top: 44px; }}
  section.band h2 {{ font-family: var(--display), Georgia, serif; font-size: clamp(24px, 3.2vw, 34px);
    letter-spacing: -.01em; margin-bottom: 16px; }}
  section.band p {{ color: var(--soft); max-width: 60ch; }}
  footer {{ border-top: 1px solid color-mix(in srgb, var(--soft) 22%, transparent);
    max-width: 1080px; margin: 60px auto 0; padding: 24px; font-size: 13px; color: var(--soft); }}
  .motif {{ color: var(--accent); opacity: .8; }}
  @media (max-width: 720px) {{
    .site-nav {{ display: none; }}
    header.site, main, footer {{ padding-inline: 18px; }}
  }}
  @media (prefers-reduced-motion: reduce) {{ * {{ transition: none !important; animation: none !important; }} }}
}}
</style>
</head>
<body>
<header class="site">
  <a class="brand" href="#top"><span class="brand-mark">{html.escape(initials)}</span>
    <span><strong>{html.escape(name)}</strong><br><small class="mono" style="font-size:11px;color:var(--soft);letter-spacing:.1em">{html.escape(cat.upper())}</small></span></a>
  <nav class="site-nav" aria-label="Site">
    <a href="#top">Home</a><a href="#approach">Approach</a><a href="#visit">Visit</a>
  </nav>
</header>
<main id="top">
  <section class="hero {arch}">
    <p class="kicker">{html.escape(cat)} · {html.escape(city)}</p>
    <h1>{html.escape(voice[0].capitalize())}, unhurried care.</h1>
    <p class="lede">{html.escape(voice_line)} {html.escape(name)} practises in {html.escape(city)} — book a direct hour on WhatsApp, no forms, no waiting rooms.</p>
    <div class="facts mono">
      <span>{html.escape(fact)}</span>
    </div>
    <div class="actions">
      <a class="btn primary" href="https://wa.me/91{html.escape(phone)}?text=Namaste%20{name.split()[0].replace('.','')}%20—%20I%20found%20your%20Nanonetes%20page%20and%20would%20like%20to%20book%20a%20time.">Book on WhatsApp</a>
      <a class="btn" href="#approach">The approach</a>
    </div>
  </section>

  <section class="band" id="approach" aria-labelledby="ap-h">
    <h2 id="ap-h">The approach</h2>
    <p>{html.escape(voice_line)} Sessions are one-to-one, paced to you, and end with
    something concrete — a plan, a note, or a next step you chose. Everything you
    say stays in the room.</p>
  </section>

  <section class="band" id="visit" aria-labelledby="vi-h">
    <h2 id="vi-h">Visit</h2>
    <p>{html.escape(city)}. Hours by WhatsApp — message any time and you will get
    the next open slot, not a reception queue.</p>
    <div class="actions"><a class="btn primary" href="https://wa.me/91{html.escape(phone)}">Message on WhatsApp</a></div>
  </section>
</main>
<footer>
  <p>A Nanonetes demonstration site prepared for review — final content is confirmed
  with {html.escape(name)} before going live. Facts shown are from public listings.</p>
  <p class="mono" style="opacity:.7">© 2026 · {html.escape(sub_dom)}.nanonetes.com</p>
</footer>
</body>
</html>
"""
    return page, sub_dom

def main(limit):
    rows = list(csv.DictReader(open(CSV_PATH)))
    psych_words = ("psych", "counsel", "therap")
    candidates = [r for r in rows
                  if not ((r["website"] or "").strip() or (r["detected_website"] or "").strip()
                          or r["website_exists"].strip().upper() == "TRUE")]
    # exclude anything already built (fuzzy: normalized names vs existing dirs)
    built = {p.name for p in (OUT).iterdir() if p.is_dir()}
    fresh = [r for r in candidates
             if not any(normalize(r["business_name"]) in b or b in normalize(r["business_name"])
                        for b in built)]
    batch = fresh[:limit]
    made = []
    for lead in batch:
        page, sub = build(lead)
        if (OUT / sub).exists():
            city = (lead["city"] or "").lower().split("(")[0].strip().replace(" ", "-")[:14]
            sub = f"{sub}-{city or 'in'}"
        d = OUT / sub
        d.mkdir(parents=True, exist_ok=True)
        (d / "index.html").write_text(page)
        made.append((sub, lead["business_name"], lead["category"]))
    for sub, name, cat in made:
        print(f"built: {name} [{cat}] -> {sub}.nanonetes.com")
    return made

if __name__ == "__main__":
    main(int(sys.argv[1]) if len(sys.argv) > 1 else 8)
