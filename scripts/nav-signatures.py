#!/usr/bin/env python3
"""Per-site nav signature pass: strips the copy-paste border treatment and
gives every clinician's nav a hover/active personality native to its design
world. Idempotent (marker-guarded)."""
import pathlib

SIG = {
"anjali-gupta": """
/* —— nav signature: heritage chapter rules (anjali-gupta) —— */
html .sidebar .chap { border-left: 2px solid transparent; transition: border-color .2s, color .2s, padding-left .2s; }
html .sidebar .chap:hover, html .sidebar .chap.active {
  border-left-color: #C9A96A; padding-left: 14px; color: #6E2B2B; background: transparent;
}
html .sidebar .chap .no { color: #C9A96A; }
""",
"aprajita-khanna": """
/* —— nav signature: sunrise arches (aprajita-khanna) —— */
html .site-header { border-bottom: 1px solid color-mix(in srgb, #2E7D7B 34%, transparent) !important; }
html .site-header .nav-link { border-radius: 14px 14px 0 0; background: transparent; }
html .site-header .nav-link:hover, html .site-header .nav-link.active {
  background: color-mix(in srgb, #2E7D7B 12%, transparent); color: #1F5F5B;
  box-shadow: inset 0 -2px 0 #2E7D7B;
}
""",
"deepak-nandvanshi": """
/* —— nav signature: brass blueprint labels (deepak-nandvanshi) —— */
html .site-header { border-bottom: 1px solid color-mix(in srgb, #D9B36A 55%, transparent) !important; }
html .site-header .nav-link { background: transparent; letter-spacing: .08em; text-transform: uppercase; font-size: .72rem; }
html .site-header .nav-link:hover, html .site-header .nav-link.active {
  background: transparent; color: #B8860B;
  text-decoration: underline; text-decoration-color: #D9B36A; text-underline-offset: 6px; text-decoration-thickness: 2px;
}
""",
"deepali-srivastava": """
/* —— nav signature: woven dashes (deepali-srivastava) —— */
html .site-header { border-bottom: 3px double color-mix(in srgb, #1F5F5B 55%, transparent) !important; }
html .site-header .nav-link { background: transparent; }
html .site-header .nav-link:hover, html .site-header .nav-link.active {
  background: transparent; color: #8E3B46;
  text-decoration: underline; text-decoration-style: dashed; text-decoration-color: #8E3B46; text-underline-offset: 5px;
}
""",
"geeta-pande": """
/* —— nav signature: forecast dots (geeta-pande) —— */
html .site-header { border-bottom: 1px solid color-mix(in srgb, #37474F 30%, transparent) !important; }
html .site-header .nav-link { background: transparent; position: relative; padding-left: 16px; }
html .site-header .nav-link::before {
  content: ""; position: absolute; left: 2px; top: 50%; width: 6px; height: 6px;
  border-radius: 50%; background: #E8853B; transform: translateY(-50%) scale(0); transition: transform .18s ease;
}
html .site-header .nav-link:hover, html .site-header .nav-link.active { background: transparent; color: #B85C1B; }
html .site-header .nav-link:hover::before, html .site-header .nav-link.active::before { transform: translateY(-50%) scale(1); }
""",
"kajal-sharma": """
/* —— nav signature: two-chair underline, softened rules (kajal-sharma) —— */
html .site-header { border-bottom-color: color-mix(in srgb, #7A3B4F 30%, transparent) !important; }
html .site-header .icon-btn { background: transparent; border-color: transparent; }
html .site-header .icon-btn:hover { border-color: #7A3B4F; }
""",
"mehak-arora": """
/* —— nav signature: field-guide scribbles (mehak-arora) —— */
html .site-header { border-bottom: none !important; box-shadow: none !important; }
html .site-header .nav-link { background: transparent; border-radius: 0; }
html .site-header .nav-link:hover, html .site-header .nav-link.active {
  background: transparent; color: #B85C1B;
  text-decoration: underline; text-decoration-style: wavy; text-decoration-color: #E0762E; text-underline-offset: 5px;
}
""",
"namrata-singh": """
/* —— nav signature: turmeric highlighter (namrata-singh) —— */
html .site-header { border-bottom: none !important; }
html .site-header .nav-link { background: transparent; }
html .site-header .nav-link:hover, html .site-header .nav-link.active {
  background: linear-gradient(transparent 62%, rgba(217,164,23,.45) 62%);
  color: #243B2A; border-radius: 0;
}
""",
"neha-nakra": """
/* —— nav signature: report margin-marks (neha-nakra) —— */
html .site-header { border-bottom: 1px solid #2E3440 !important; }
html .site-header .nav-link { background: transparent; position: relative; padding-left: 15px; }
html .site-header .nav-link::before {
  content: "▪"; position: absolute; left: 0; top: 50%; transform: translateY(-50%);
  color: #E0762E; font-size: 10px; opacity: 0; transition: opacity .15s;
}
html .site-header .nav-link:hover, html .site-header .nav-link.active { background: transparent; color: #E0762E; }
html .site-header .nav-link:hover::before, html .site-header .nav-link.active::before { opacity: 1; }
""",
"preeti-upadhyaya": """
/* —— nav signature: porcelain breath (preeti-upadhyaya) —— */
html .site-header { border-bottom: none !important; }
html .site-header .nav-link { background: transparent; letter-spacing: .01em; transition: letter-spacing .25s ease, color .2s; }
html .site-header .nav-link:hover, html .site-header .nav-link.active { background: transparent; color: #44543F; letter-spacing: .07em; }
""",
"priyanka-srivastava": """
/* —— nav signature: copper meridians (priyanka-srivastava) —— */
html .site-header { border-bottom: 1px solid color-mix(in srgb, #C77E3C 45%, transparent) !important; }
html .site-header .nav-link { background: transparent; }
html .site-header .nav-link:hover, html .site-header .nav-link.active {
  background: transparent; color: #8A5A28;
  text-decoration: underline dotted; text-decoration-color: #C77E3C; text-underline-offset: 6px;
}
""",
"sadaf-rais": """
/* —— nav signature: lamplight (sadaf-rais) —— */
html .site-header { border-bottom: none !important; }
html .site-header .nav-link { background: transparent; transition: color .2s, text-shadow .2s; }
html .site-header .nav-link:hover, html .site-header .nav-link.active {
  background: transparent; color: #E3B85C; text-shadow: 0 0 14px rgba(227,184,92,.55);
}
""",
"sarita-chauhan": """
/* —— nav signature: herbarium strokes (sarita-chauhan) —— */
html .site-header { border-bottom: 1px solid color-mix(in srgb, #7A8F6C 40%, transparent) !important; }
html .site-header .nav-link { background: transparent; }
html .site-header .nav-link:hover, html .site-header .nav-link.active {
  background: transparent; color: #5F7040;
  text-decoration: underline; text-decoration-style: wavy; text-decoration-color: #B0684A; text-underline-offset: 5px;
}
""",
"shireen-dargan": """
/* —— nav signature: velvet stage rules (shireen-dargan) —— */
html .site-header { border-bottom: 3px double color-mix(in srgb, #D9B36A 60%, transparent) !important; }
html .site-header .nav-link { background: transparent; }
html .site-header .nav-link:hover, html .site-header .nav-link.active {
  background: transparent; color: #E3B85C; font-style: italic;
}
""",
"shreya-tyagi": """
/* —— nav signature: coral strike (shreya-tyagi) —— */
html .site-header { border-bottom: none !important; }
html .site-header .nav-link { background: transparent; }
html .site-header .nav-link:hover, html .site-header .nav-link.active {
  background: transparent; color: #2A2438;
  text-decoration: line-through; text-decoration-color: #FF6F61; text-decoration-thickness: 2px;
}
""",
"tanya-dixit": """
/* —— nav signature: palette underlines (tanya-dixit) —— */
html .site-header { border-bottom: none !important; }
html .site-header .nav-link { background: transparent; }
html .site-header .nav-link:hover, html .site-header .nav-link.active {
  background: transparent; color: #1F3D5C;
  text-decoration: underline; text-underline-offset: 5px; text-decoration-thickness: 2.5px;
  text-decoration-color: #C6392E;
}
""",
"vineeta-motiani": """
/* —— nav signature: mint signal (vineeta-motiani) —— */
html .topnav { gap: 6px; }
html .topnav .tn-link { border-color: transparent; background: transparent; }
html .topnav .tn-link:hover { background: rgba(123,217,192,.08); color: #7BD9C0; }
html .topnav .tn-link.active { border-color: transparent; background: transparent; color: #7BD9C0; box-shadow: inset 0 -2px 0 #7BD9C0; }
""",
}

MARKER = "nav-signature"
for root in ["/home/kaljit/dev/workspace/websites", "/home/kaljit/dev/workspace/nanonetes/public/therapists"]:
    for slug, css in SIG.items():
        p = pathlib.Path(root) / slug / "style.css"
        if not p.exists():
            print(f"skip {slug} @ {root}")
            continue
        text = p.read_text()
        if MARKER in text:
            print(f"already: {slug} @ {root.split('/')[-1]}")
            continue
        p.write_text(text + css)
        print(f"signed: {slug} @ {root.split('/')[-1]}")
