#!/usr/bin/env python3
"""build.py — one-shot generator for Apex 100 + Cyber 100 problem-statement libraries.
Discovers all topics-*.jsonl automatically, builds two separate hubs,
injects both into the main page, rebuilds sitemap + indexnow.
Every page includes full contact details.
"""
import json, os, re, sys, glob
from datetime import date

REPO = os.environ.get("REPO", r"C:\Users\sahad\DRDEEPANJANSAHA.github.io")
DOMAIN = os.environ.get("SITE_ORIGIN", "https://deepanjansaha.com")  # canonical root
KEY = "4f2a9c1e7b3d46f8a0c5e2d917b6f3a8"
TODAY = date.today().isoformat()
BASE = os.path.dirname(os.path.abspath(__file__))
TOPICS_DIR = os.path.join(BASE, "topics")

# Contact block — included on every page (deep pages + hubs)
CONTACT_BLOCK = (
    '<div class="cta">'
    '<h3>Book the engagement that kills this, measured</h3>'
    '<p style="margin-bottom:14px">'
    'Dr. Deepanjan Saha — Chief AI Security Red Team Principal &amp; Chief Cybersecurity Architect (CAISO). '
    '15+ years · 47+ CVEs · 200+ pentests · 12 patents. '
    'Delivered as the release gate — a residual-risk number with a trend line, not a PDF.</p>'
    '<div class="row">'
    '<span>👤 <a href="https://www.linkedin.com/in/1deep/" rel="noopener noreferrer" target="_blank">LinkedIn: /in/1deep</a></span>'
    '<span>✉️ <a href="mailto:advisory@deepanjansaha.com">advisory@deepanjansaha.com</a></span>'
    '<span>🌐 <a href="https://deepanjansaha.com/" rel="noopener noreferrer" target="_blank">deepanjansaha.com</a></span>'
    '</div></div>'
)

# Family metadata
FAM_META = {
    "direct":   ("Direct & Prompt",      "L1 · perimeter"),
    "indirect": ("Indirect & Retrieval", "L2/L4 · RAG + memory"),
    "agentic":  ("Agentic & Tool Layer", "L3 · MCP + tool calls"),
    "model":    ("Model & Weights",     "L4 · fine-tunes + quants"),
    "eval":     ("Evals & Economics",   "L5 · guardrails + cost"),
    "meta":     ("Governance & Meta",   "L6 · release gate + meta-loop"),
}
FAM_ORDER = ["direct", "indirect", "agentic", "model", "eval", "meta"]

CSS = (":root{--cyan:#00f0ff;--magenta:#ff00a8;--green:#00ff88;--bg:#030308;--text:#e0e0e8;--mono:'Courier New',ui-monospace,monospace}"
"*{margin:0;padding:0;box-sizing:border-box}body{background:var(--bg);color:var(--text);font-family:'Segoe UI',system-ui,sans-serif;line-height:1.7;overflow-x:hidden}"
".wrap{max-width:880px;margin:0 auto;padding:70px 6vw 90px}"
".band{height:4px;background:linear-gradient(90deg,var(--cyan),var(--magenta));margin-bottom:34px}"
"h1{font-weight:100;font-size:clamp(28px,4.6vw,46px);letter-spacing:-1px;line-height:1.12;margin-bottom:14px}"
"h1 em{font-style:normal;color:var(--cyan);text-shadow:0 0 24px rgba(0,240,255,.45)}"
".kick{font-family:var(--mono);font-size:11px;letter-spacing:3px;color:var(--magenta);text-transform:uppercase;margin-bottom:24px}"
".kick .no{color:var(--cyan)}"
"h2{font-weight:200;font-size:22px;margin:32px 0 10px}h2 .n{font-family:var(--mono);color:var(--cyan);font-size:12px;margin-right:10px}"
"p{margin-bottom:14px;color:#c4c8d4}p b,li b{color:var(--text)}"
".tag{font-family:var(--mono);font-size:11px;letter-spacing:1px;color:var(--green);border:1px solid rgba(0,255,136,.3);padding:3px 9px;display:inline-block;margin-bottom:18px}"
".ctl{border:1px solid rgba(0,240,255,.22);background:rgba(0,240,255,.04);padding:16px 18px;margin:18px 0}.ctl .h{font-family:var(--mono);font-size:10px;letter-spacing:2px;color:var(--cyan);text-transform:uppercase;margin-bottom:8px}"
".faqs .q{border:1px solid rgba(0,240,255,.15);padding:13px 15px;margin:10px 0}.faqs .q h3{font-weight:600;color:var(--cyan);font-size:14px;margin-bottom:6px;font-family:var(--mono)}.faqs .q p{margin:0;font-size:14px}"
".cta{border:1px solid rgba(255,0,168,.35);background:rgba(255,0,168,.05);padding:22px 24px;margin:38px 0}.cta h3{font-weight:300;font-size:18px;margin-bottom:10px;color:#fff}.cta a{color:var(--cyan);text-decoration:none}.cta .row{display:flex;gap:18px;flex-wrap:wrap;font-family:var(--mono);font-size:13px}"
".nav{display:flex;gap:12px;flex-wrap:wrap;margin:30px 0;font-family:var(--mono);font-size:12px}.nav a{color:#889;text-decoration:none;border:1px solid rgba(255,255,255,.12);padding:6px 12px}.nav a:hover{color:var(--cyan);border-color:var(--cyan)}"
".foot{margin-top:46px;padding-top:16px;border-top:1px solid rgba(0,240,255,.2);font-family:var(--mono);font-size:10px;letter-spacing:2px;color:#556}"
".toc-card{font-family:var(--mono);font-size:12px;color:var(--cyan);border:1px solid rgba(0,240,255,.25);padding:8px 12px;display:inline-block;margin:4px 6px 4px 0;text-decoration:none}"
".contact-bar{font-family:var(--mono);font-size:12px;border:1px solid rgba(0,240,255,.18);background:rgba(0,240,255,.03);padding:12px 16px;margin:18px 0;line-height:2}"
".contact-bar a{color:var(--cyan);text-decoration:none}"
"@media(max-width:1024px){.wrap{padding:50px 5vw 70px}.cta .row{gap:12px;font-size:12px}}"
"@media(max-width:768px){.wrap{padding:40px 4vw 60px}.band{margin-bottom:24px}"
"h1{font-size:clamp(24px,5.5vw,36px)}h2{font-size:20px}"
".cta{padding:18px 16px;margin:28px 0}.cta h3{font-size:16px}"
".cta .row{flex-direction:column;gap:10px}.cta .row span{display:block;padding:10px 0;border-bottom:1px solid rgba(255,255,255,.06)}.cta .row span:last-child{border-bottom:none}"
".nav{flex-direction:column;gap:8px}.nav a{display:block;text-align:center;padding:12px 16px;font-size:13px;border-radius:4px}"
".contact-bar{font-size:11px;line-height:1.8;padding:10px 12px}.contact-bar br{display:none}.contact-bar a{display:inline-block;margin:2px 0}"
".faqs .q{padding:10px 12px}.faqs .q h3{font-size:13px}"
".stats-grid{grid-template-columns:1fr 1fr !important;gap:12px !important}"
".toc-card{font-size:11px !important;padding:6px 10px !important}}"
"@media(max-width:480px){.wrap{padding:32px 3.5vw 50px}"
".kick{font-size:10px;letter-spacing:2px}.tag{font-size:10px;padding:2px 7px}"
".cta .row span{font-size:11px}.nav a{font-size:12px;padding:10px 14px}"
".stats-grid{grid-template-columns:1fr !important;gap:10px !important}"
".toc-card{font-size:10px !important;padding:5px 8px !important;margin:3px 4px 3px 0 !important}"
"h1{font-size:22px}h2{font-size:18px}p{font-size:14px}}"
"@media(min-width:1800px){.wrap{max-width:1100px}}")

PAGE = """<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<TITLE>
<DESC>
<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1">
<CANON>
<meta property="og:title" content="{TITLE_OG}">
<meta property="og:description" content="{DESC_OG}">
<meta property="og:url" content="{CANON}">
<meta property="og:type" content="article">
<meta property="og:site_name" content="Deepanjan Saha — AI Security & Cybersecurity">
<meta name="twitter:card" content="summary">
<ARTICLE_JSON>
<FAQ_JSON>
<style>__CSS__</style>
</head>
<body>
<div class="wrap">
<div class="band"></div>
<div class="kick">APEX 100 · {LIB_LABEL} · <span class="no">#{I:03d}</span> · {FAM} — {LAYER}</div>
<h1><em>{TITLE}</em></h1>
<span class="tag">{FAM} · {LAYER}</span>
<p>{P}</p>
<h2><span class="n">01</span>Control Architecture</h2>
<div class="ctl"><div class="h">How it is defended</div><p>{C}</p></div>
<h2><span class="n">02</span>Why It Breaks Naive Defenses</h2>
<p>{P2}</p>
<div class="contact-bar">
👤 <strong>Dr. Deepanjan Saha</strong> · Chief AI Security Red Team Principal &amp; Chief Cybersecurity Architect (CAISO) · 15+ yrs · 47+ CVEs · 200+ pentests · 12 patents
<br>✉️ <a href="mailto:advisory@deepanjansaha.com">advisory@deepanjansaha.com</a> · 🔗 <a href="https://www.linkedin.com/in/1deep/">LinkedIn</a> · 🌐 <a href="https://deepanjansaha.com/">deepanjansaha.com</a>
</div>
<div class="cta">
<h3>Book the engagement that kills this, measured</h3>
<p style="margin-bottom:14px">Dr. Deepanjan Saha — Chief AI Security Red Team Principal &amp; Chief Cybersecurity Architect. 15+ years · 47+ CVEs · 200+ pentests · 12 patents. Delivered as the release gate — a residual-risk number with a trend line, not a PDF.</p>
<div class="row">
<span>✉️ <a href="mailto:advisory@deepanjansaha.com" rel="noopener noreferrer" target="_blank">advisory@deepanjansaha.com</a></span>
<span>🔗 <a href="https://www.linkedin.com/in/1deep/" rel="noopener noreferrer" target="_blank">LinkedIn</a></span>
</div>
</div>
<div class="faqs">
<h2><span class="n">03</span>FAQ</h2>
<div class="q"><h3>{Q}</h3><p>{A}</p></div>
<div class="q"><h3>How do you defend against {TITLE_Q}?</h3><p>{C2}</p></div>
</div>
<div class="nav">
<a href="index/">← {LIB_LABEL} Hub</a>
<a href="../ai-security-architecture/">AI Security Architecture</a>
<a href="../cybersecurity-architecture/">Cybersecurity Architecture</a>
<a href="../standard/">The 6-Layer Standard</a>
<a href="../">Coverage Map</a>
</div>
<div class="foot">DR. DEEPANJAN SAHA · CHIEF AI SECURITY RED TEAM PRINCIPAL &amp; CHIEF CYBERSECURITY ARCHITECT · {LIB_LABEL_UPPER} · EST. 2010 · 47+ CVEs · 200+ PENTESTS · 12 PATENTS</div>
</div>
</body>
</html>
"""

def esc(s): return s.replace("&","&amp;").replace("<","&lt;").replace(">","&gt;").replace('"',"&quot;")
def jsonld(o): return '<script type="application/ld+json">'+json.dumps(o,separators=(",",":"))+'</script>'

def load_topics():
    """Discover and load all topics-*.jsonl files, return dict keyed by library name."""
    libs = {}
    for f in sorted(glob.glob(os.path.join(TOPICS_DIR, "topics-*.jsonl"))):
        fname = os.path.basename(f)
        if "cyber" in fname:
            lib_key = "cyber"
            lib_label = "AI-Driven Cybersecurity"
            lib_label_upper = "AI-DRIVEN CYBERSECURITY"
        else:
            lib_key = "apex"
            lib_label = "AI Security Red Teaming"
            lib_label_upper = "AI SECURITY RED TEAM"
        if lib_key not in libs:
            libs[lib_key] = {"label": lib_label, "label_upper": lib_label_upper, "topics": []}
        for line in open(f, encoding="utf-8"):
            line = line.strip()
            if not line: continue
            try:
                d = json.loads(line)
                d["_lib"] = lib_key
                libs[lib_key]["topics"].append(d)
            except json.JSONDecodeError:
                print(f"  [warn] bad JSONL line in {fname}: {line[:60]}")
    for lib in libs.values():
        lib["topics"].sort(key=lambda x: int(x.get("i", 0)))
    return libs

def page_html(t, lib_label, lib_label_upper):
    fam = t.get("fam", "direct")
    label, layer = FAM_META.get(fam, (fam, "L?"))
    i = int(t.get("i", 0))
    title = t["t"]
    p = t["p"]; c = t["c"]; q = t["q"]; a = t["a"]
    p2 = p + " " + c
    canon = f"{DOMAIN}/apex/{t['slug']}" if t.get("_lib") == "apex" else f"{DOMAIN}/apex-cyber/{t['slug']}"
    title_full = f"{title} — Apex 100 #{i} | Dr. Deepanjan Saha"
    desc = f"{title}. {p} Defense: {c}"[:300]
    article = {"@context":"https://schema.org","@type":"Article","headline":title,
        "author":{"@type":"Person","name":"Dr. Deepanjan Saha","jobTitle":"Chief AI Security Red Team Principal & Chief Cybersecurity Architect","url":DOMAIN},
        "dateModified":TODAY,"about":label,"mainEntityOfPage":canon}
    faq = {"@context":"https://schema.org","@type":"FAQPage","mainEntity":[
        {"@type":"Question","name":q,"acceptedAnswer":{"@type":"Answer","text":a}},
        {"@type":"Question","name":f"How do you defend against {title}?",
         "acceptedAnswer":{"@type":"Answer","text":c}}]}
    h = (PAGE
        .replace("__CSS__", CSS)
        .replace("<TITLE>", f'<title>{esc(title_full)}</title>')
        .replace("<DESC>", f'<meta name="description" content="{esc(desc)}">')
        .replace("<CANON>", f'<link rel="canonical" href="{canon}">')
        .replace("<ARTICLE_JSON>", jsonld(article))
        .replace("<FAQ_JSON>", jsonld(faq))
        .replace("{TITLE_OG}", esc(title))
        .replace("{DESC_OG}", esc(desc))
        .replace("{LIB_LABEL}", lib_label)
        .replace("{LIB_LABEL_UPPER}", lib_label_upper)
        .replace("{I:03d}", f"{i:03d}")
        .replace("{FAM}", label)
        .replace("{LAYER}", layer)
        .replace("{TITLE}", esc(title))
        .replace("{TITLE_Q}", esc(title.lower()))
        .replace("{P}", esc(p))
        .replace("{P2}", esc(p2))
        .replace("{C}", esc(c))
        .replace("{C2}", esc(c))
        .replace("{Q}", esc(q))
        .replace("{A}", esc(a)))
    return canon, h, label

def hub_html(topics, lib_label, lib_label_upper, hub_dir):
    groups = {f: [t for t in topics if t.get("fam","")==f] for f in FAM_ORDER}
    fams = ""
    for f in FAM_ORDER:
        if f not in groups or not groups[f]: continue
        label, layer = FAM_META[f]; items = groups[f]
        anchor = f.replace("-", "_")
        links = "".join(
            f'<li><a href="{t["slug"]}">#{int(t["i"]):03d} · {esc(t["t"])}</a> — {esc(t["q"])}</li>'
            for t in items)
        fams += (f'<section id="fam-{anchor}"><h2 style="font-weight:200;font-size:24px;margin:34px 0 8px;color:#fff">'
                 f'<span style="font-family:var(--mono);color:var(--cyan);font-size:13px">{layer}</span> · {label} '
                 f'<span style="font-family:var(--mono);color:var(--green);font-size:12px">({len(items)})</span></h2>'
                 f'<ul style="margin:0 0 18px 20px;color:#c4c8d4;font-size:14px;line-height:1.9">{links}</ul></section>')
    famcards = "".join(
        f'<a href="#fam-{f.replace("-","_")}" class="toc-card">{FAM_META[f][0]} ({len(groups.get(f,[]))})</a>'
        for f in FAM_ORDER if f in groups and groups[f])
    doc = (
        '<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0">'
        f'<title>{lib_label_upper}: Top 100 AI Security Problem Statements | Dr. Deepanjan Saha</title>'
        f'<meta name="description" content="The {lib_label}: 100 apex-level problem statements — each with its control architecture, measured defense, and FAQ. Organized by attack family, mapped to SAHA31 six-layer model.">'
        '<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1">'
        f'<link rel="canonical" href="{DOMAIN}/{hub_dir}/">'
        '<meta property="og:title" content="Apex 100 — '+lib_label+' Problem Statements">'
        f'<meta property="og:url" content="{DOMAIN}/{hub_dir}/"><meta property="og:type" content="article">'
        + jsonld({"@context":"https://schema.org","@type":"Article","headline":f"{lib_label_upper}: Top 100 AI Security Problem Statements",
                  "author":{"@type":"Person","name":"Dr. Deepanjan Saha","url":DOMAIN},"dateModified":TODAY,"mainEntityOfPage":f"{DOMAIN}/{hub_dir}/"})
        + f'<style>{CSS}</style></head><body><div class="wrap"><div class="band"></div>'
        f'<div class="kick">{lib_label_upper}</div>'
        '<div class="stats-grid" style="display:grid;grid-template-columns:repeat(4,1fr);gap:16px;margin:22px 0 32px">'
        '<div style="text-align:center;padding:16px 8px;border:1px solid rgba(0,240,255,.18);background:rgba(0,240,255,.03);border-radius:6px"><div style="font-family:\'Orbitron\',monospace;font-size:clamp(22px,3vw,36px);font-weight:800;background:linear-gradient(135deg,#00f0ff,#8b5cf6);-webkit-background-clip:text;-webkit-text-fill-color:transparent;background-clip:text">15+</div><div style="font-size:10px;color:#667;letter-spacing:2px;text-transform:uppercase;margin-top:6px">Years Experience</div></div>'
        '<div style="text-align:center;padding:16px 8px;border:1px solid rgba(0,240,255,.18);background:rgba(0,240,255,.03);border-radius:6px"><div style="font-family:\'Orbitron\',monospace;font-size:clamp(22px,3vw,36px);font-weight:800;background:linear-gradient(135deg,#00f0ff,#8b5cf6);-webkit-background-clip:text;-webkit-text-fill-color:transparent;background-clip:text">200+</div><div style="font-size:10px;color:#667;letter-spacing:2px;text-transform:uppercase;margin-top:6px">Pentest Engagements</div></div>'
        '<div style="text-align:center;padding:16px 8px;border:1px solid rgba(0,240,255,.18);background:rgba(0,240,255,.03);border-radius:6px"><div style="font-family:\'Orbitron\',monospace;font-size:clamp(22px,3vw,36px);font-weight:800;background:linear-gradient(135deg,#00f0ff,#8b5cf6);-webkit-background-clip:text;-webkit-text-fill-color:transparent;background-clip:text">47+</div><div style="font-size:10px;color:#667;letter-spacing:2px;text-transform:uppercase;margin-top:6px">CVEs Discovered</div></div>'
        '<div style="text-align:center;padding:16px 8px;border:1px solid rgba(0,240,255,.18);background:rgba(0,240,255,.03);border-radius:6px"><div style="font-family:\'Orbitron\',monospace;font-size:clamp(22px,3vw,36px);font-weight:800;background:linear-gradient(135deg,#00f0ff,#8b5cf6);-webkit-background-clip:text;-webkit-text-fill-color:transparent;background-clip:text">12</div><div style="font-size:10px;color:#667;letter-spacing:2px;text-transform:uppercase;margin-top:6px">Patents Filed</div></div>'
        '</div>'
        '<h1><em>Apex 100</em>: Top AI Security Problem Statements</h1>'
        '<p class="ctl" style="border:1px solid rgba(0,240,255,.22);background:rgba(0,240,255,.04);padding:16px 18px">'
        'The 100 highest-leverage problem statements in enterprise AI security — organized by attack family, each with its control architecture and measured defense. '
        'Every entry maps to the SAHA31 six-layer model and the 8-check release gate.</p>'
        f'<div style="margin:22px 0">{famcards}</div>'
        + fams
        + '<div class="contact-bar">'
        '👤 <strong>Dr. Deepanjan Saha</strong> · Chief AI Security Red Team Principal &amp; Chief Cybersecurity Architect (CAISO) · 15+ yrs · 47+ CVEs · 200+ pentests · 12 patents'
        '<br>✉️ <a href="mailto:advisory@deepanjansaha.com">advisory@deepanjansaha.com</a> · 🔗 <a href="https://www.linkedin.com/in/1deep/">LinkedIn</a> · 🌐 <a href="https://deepanjansaha.com/">deepanjansaha.com</a>'
        '</div>'
        + CONTACT_BLOCK
        + '<div class="nav"><a href="../ai-security-architecture/">AI Security Architecture</a>'
        '<a href="../cybersecurity-architecture/">Cybersecurity Architecture</a>'
        '<a href="../standard/">The 6-Layer Standard</a><a href="../">Coverage Map</a></div>'
        '<div class="foot">DR. DEEPANJAN SAHA · CHIEF AI SECURITY RED TEAM PRINCIPAL &amp; CHIEF CYBERSECURITY ARCHITECT · '+lib_label_upper+' · EST. 2010</div>'
        '</div></body></html>')
    return doc

def emit_apex_sitemap():
    """Write apex-sitemap.xml (all deep pages + 2 hubs) to REPO/.
       Referenced by public/sitemap-index.xml."""
    entries = []
    for hub_dir in ("apex", "apex-cyber"):
        hub_path = os.path.join(REPO, hub_dir)
        if not os.path.isdir(hub_path):
            continue
        entries.append(f"{DOMAIN}/{hub_dir}/")
        for fn in sorted(os.listdir(hub_path)):
            if fn.endswith(".html") and fn != "index.html":
                entries.append(f"{DOMAIN}/{hub_dir}/{fn[:-5]}")
    with open(os.path.join(REPO, "apex-sitemap.xml"), "w", encoding="utf-8") as f:
        f.write('<?xml version="1.0" encoding="UTF-8"?>\n'
                '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n')
        for u in entries:
            f.write(f'  <url><loc>{u}</loc><lastmod>{TODAY}</lastmod></url>\n')
        f.write('</urlset>\n')
    return len(entries)

def main_nav_block(lib_key, lib_label, topics):
    """Discoverable block injected into the main index.html."""
    hub_dir = "apex" if lib_key == "apex" else "apex-cyber"
    famcards = " ".join(
        f'<a href="{hub_dir}/index.html#{f.replace("-","_")}" class="toc-card">'
        f'{FAM_META[f][0].upper()} ({len([t for t in topics if t.get("fam")==f])})</a>'
        for f in FAM_ORDER if any(t.get("fam")==f for t in topics))
    return (
        f'<!-- {lib_key.upper()}100:START -->'
        '<section class="wrap" style="border:1px solid rgba(0,240,255,.2);background:rgba(0,240,255,.03);padding:24px;margin-top:0">'
        f'<div style="font-family:\'Courier New\',monospace;font-size:11px;letter-spacing:3px;color:#ff00a8;text-transform:uppercase;margin-bottom:10px">'
        f'{lib_label.upper()} · THE PROBLEM-STATEMENT LIBRARY</div>'
        '<div style="font-weight:200;font-size:22px;color:#e0e0e8;margin-bottom:10px">'
        f'Top 100 AI Security Problem Statements — {lib_label}</div>'
        '<p style="color:#c4c8d4;font-size:14px;margin-bottom:14px">'
        f'Every apex-level AI security break, its control architecture, and the measured defense — organized by attack family and wired into the SAHA31 six-layer release gate.</p>'
        f'<div class="toc-card" style="display:block;margin-bottom:14px;text-align:center;font-size:13px">{famcards}</div>'
        f'<a href="{hub_dir}/index.html" style="font-family:\'Courier New\',monospace;font-size:12px;color:#00f0ff;border:1px solid rgba(0,240,255,.4);padding:7px 14px;text-decoration:none;display:inline-block">'
        f'Open the full {lib_label} Apex 100 →</a>'
        '</section>'
        f'<!-- {lib_key.upper()}100:END -->')

def main():
    if not os.path.isdir(REPO):
        print(f"REPO NOT FOUND: {REPO}"); sys.exit(1)

    libs = load_topics()
    total_pages = sum(len(v["topics"]) for v in libs.values())
    print(f"[build] loaded {len(libs)} libraries, {total_pages} total topics")

    # Base URLs (category pages + llms files)
    base_urls = [
        DOMAIN + "/", DOMAIN + "/ai-security-architecture/", DOMAIN + "/cybersecurity-architecture/",
        DOMAIN + "/standard/", DOMAIN + "/mcp-security/", DOMAIN + "/rag-defense/",
        DOMAIN + "/ai-red-teaming/", DOMAIN + "/zero-trust/",
        DOMAIN + "/llms.txt", DOMAIN + "/llms-full.txt",
    ]
    all_urls = list(base_urls)

    # Process each library
    for lib_key, lib in libs.items():
        topics = lib["topics"]
        if not topics:
            print(f"  [warn] {lib_key}: no topics found, skipping"); continue

        hub_dir = "apex" if lib_key == "apex" else "apex-cyber"
        out_dir = os.path.join(REPO, hub_dir)
        os.makedirs(out_dir, exist_ok=True)

        print(f"  [{lib_key}] writing {len(topics)} pages -> {hub_dir}/")

        # Deep pages
        for t in topics:
            canon, html, _ = page_html(t, lib["label"], lib["label_upper"])
            slug = t["slug"] + ".html"
            with open(os.path.join(out_dir, slug), "w", encoding="utf-8") as fh:
                fh.write(html)
            all_urls.append(canon)

        # Hub page
        hub_path = os.path.join(out_dir, "index.html")
        with open(hub_path, "w", encoding="utf-8") as fh:
            fh.write(hub_html(topics, lib["label"], lib["label_upper"], hub_dir))
        all_urls.append(DOMAIN + f"/{hub_dir}/")
        print(f"  [{lib_key}] hub written: {hub_dir}/index.html ({len(topics)} entries)")

    # Apex sitemap (deep pages + hubs) — referenced by public/sitemap-index.xml
    n_apex = emit_apex_sitemap()
    print(f"[build] apex-sitemap.xml written ({n_apex} URLs)")

    # Sitemap
    sm = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
    for u in all_urls:
        pri = "0.95" if (u.endswith("/") or "/apex/" in u or "/apex-cyber/" in u) else "0.9"
        sm += f'  <url><loc>{u}</loc><lastmod>{TODAY}</lastmod><changefreq>weekly</changefreq><priority>{pri}</priority></url>\n'
    sm += '</urlset>\n'
    with open(os.path.join(REPO, "sitemap.xml"), "w", encoding="utf-8") as fh:
        fh.write(sm)
    print(f"[build] sitemap.xml written ({len(all_urls)} URLs)")

    # IndexNow payload (host = live canonical origin, derived from DOMAIN)
    host = DOMAIN.split("https://", 1)[-1]
    with open(os.path.join(REPO, "indexnow.json"), "w", encoding="utf-8") as fh:
        json.dump({"host":host,"key":KEY,"urlList":all_urls}, fh)
    print(f"[build] indexnow.json written ({len(all_urls)} URLs)")

    # Inject discoverable blocks into main index.html
    idx = os.path.join(REPO, "index.html")
    if os.path.exists(idx):
        with open(idx, encoding="utf-8") as fh:
            cur = fh.read()
        for lib_key in ["apex", "cyber"]:
            if lib_key not in libs or not libs[lib_key]["topics"]: continue
            lib = libs[lib_key]
            block = main_nav_block(lib_key, lib["label"], lib["topics"])
            marker_start = f"<!-- {lib_key.upper()}100:START -->"
            marker_end = f"<!-- {lib_key.upper()}100:END -->"
            s, e = cur.find(marker_start), cur.find(marker_end)
            if s != -1 and e != -1:
                cur = cur[:s] + block + cur[e + len(marker_end):]
            elif "</body>" in cur:
                cur = cur.replace("</body>", block + "\n</body>", 1)
        with open(idx, "w", encoding="utf-8") as fh:
            fh.write(cur)
        print(f"[build] injected {len(libs)} discoverable blocks into index.html")
    else:
        print("[build] WARN: no index.html found to inject")

    lib_info = ', '.join(f"{k} ({len(v['topics'])} pages)" for k, v in libs.items())
    print(f"\n[build] DONE: {total_pages} deep pages + {len(libs)} hubs + sitemap({len(all_urls)}) + indexnow")
    print(f"[build] Libraries: {lib_info}")
    print("[build] Next: git add -A && git commit && git push  (build-apex.bat does this)")

if __name__ == "__main__":
    main()
