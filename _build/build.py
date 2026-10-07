# -*- coding: utf-8 -*-
"""Збирає index.html (uk) і en/index.html + юридичні сторінки. Запуск: python3 _build/build.py"""
import json, os, math, random
from content import UK, EN, REQ
from legal import LEGAL

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
V = "6"
LOGO_W, LOGO_H = 154, 38

ICON = {
 "tg":   '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 3 3 10.5l6.5 2.3L12 20l3.2-4.6L20 19z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M9.5 12.8 21 3" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
 "wa":   '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20l1.3-4A8 8 0 1 1 8 18.7z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><circle cx="8.6" cy="12" r="1.1" fill="currentColor"/><circle cx="12" cy="12" r="1.1" fill="currentColor"/><circle cx="15.4" cy="12" r="1.1" fill="currentColor"/></svg>',
 "call": '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 4h3.5l1.8 4.5-2.3 1.4a11 11 0 0 0 6.1 6.1l1.4-2.3L20 15.5V19a1.5 1.5 0 0 1-1.6 1.5A16 16 0 0 1 3.5 5.6 1.5 1.5 0 0 1 5 4z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>',
}

def spark(seed, direction):
    random.seed(seed); n = 14; pts = []
    for i in range(n):
        t = i / (n - 1)
        base = 0.85 - 0.65 * t if direction == "up" else 0.2 + 0.6 * t
        y = base + random.uniform(-0.07, 0.07)
        pts.append((round(t * 300, 1), round(8 + max(0.04, min(0.96, y)) * 64, 1)))
    line = "M" + " L".join(f"{x} {y}" for x, y in pts)
    area = line + f" L300 80 L0 80 Z"
    return line, area, pts[-1]

def head(t, pre, extra_alt=True):
    alt = ''
    if extra_alt:
        alt = ('<link rel="alternate" hreflang="uk" href="https://meshkor.io/">\n'
               '<link rel="alternate" hreflang="en" href="https://meshkor.io/en/">\n'
               '<link rel="alternate" hreflang="x-default" href="https://meshkor.io/">\n')
    return f'''<!doctype html>
<html lang="{t['lang']}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
'''

def page(t):
    p = t["pre"]
    ld = {"@context":"https://schema.org","@type":"ProfessionalService","name":"MESHKOR","url":t["canonical"],
          "logo":"https://meshkor.io/assets/logo.svg","image":"https://meshkor.io/assets/"+t["og_img"],"description":t["ld_desc"],
          "telephone":"+380931847449","areaServed":["UA","EU"],"priceRange":t["ld_price"],
          "address":{"@type":"PostalAddress","addressLocality":"Odesa","addressCountry":"UA"},"sameAs":["https://t.me/amithaver"]}
    faq_ld = {"@context":"https://schema.org","@type":"FAQPage","mainEntity":[{"@type":"Question","name":q,"acceptedAnswer":{"@type":"Answer","text":a}} for q,a in t["faq"]]}
    nav = "".join(f'<a href="{h}">{l}</a>' for h,l in t["nav"])
    lang_sw = (f'<div class="lang" role="group" aria-label="Language">'
               f'<span aria-current="true">{t["cur_lab"]}</span><a href="{t["other"]}" hreflang="{"en" if t["lang"]=="uk" else "uk"}" lang="{"en" if t["lang"]=="uk" else "uk"}">{t["other_lab"]}</a></div>')
    facts = "".join(f"<li>{f}</li>" for f in t["facts"])
    mq = "".join(f"<span>{w}</span><i>✦</i>" for w in t["mq"]) * 2
    svc = "".join(f'<a class="svc-r" href="#contact" data-v="{k}"><span class="n">0{i+1}</span><span class="t">{n}</span><span class="d">{d}</span><span class="p">{pr}</span><span class="ar">↗</span></a>'
                  for i,(k,n,d,pr) in enumerate(t["svc"]))
    a = t["pv_ad"]; an = t["pv_an"]; se = t["pv_seo"]
    an_rows = "".join(f"<p><span>{x}</span><span>{y}</span></p>" for x,y in an[1])
    pv = f'''<div class="pv" id="pv" aria-hidden="true">
    <div class="pv-i" data-v="ads"><div class="pv-ad"><small>{a[0]}</small><b>{a[1]}</b><span>{a[2]}</span><em>{a[3]}</em></div></div>
    <div class="pv-i" data-v="an"><div class="pv-an"><b>{an[0]}</b>{an_rows}<div class="bars"><i style="--w:62%"></i><i style="--w:86%"></i><i style="--w:100%" class="r"></i></div></div></div>
    <div class="pv-i" data-v="web"><div class="pv-web"><div class="b"></div><div class="h"><i></i><i></i><em></em></div><div class="img"></div><div class="c"><i></i><i></i><i></i></div></div></div>
    <div class="pv-i" data-v="seo"><div class="pv-seo"><div class="q">{se[0]}</div><p>{se[1]}</p></div></div>
  </div>'''
    def _num(to,pr,sf,lab):
        sm, vp = (pr.split("|")+[""])[:2] if "|" in pr else ("", pr)
        top = f'<small class="num-p">{sm}</small>' if sm else '<small class="num-p">&nbsp;</small>'
        return f'<div class="num">{top}<b data-to="{to}" data-pre="{vp}" data-suf="{sf}">{vp}{to}{sf}</b><span>{lab}</span></div>'
    nums = "".join(_num(*x) for x in t["nums"])
    cases = ""
    for i,(tag,title,metric,was,now,dirn,bul) in enumerate(t["cases"]):
        line, area, last = spark(i*7+3, dirn)
        lis = "".join(f"<li>{b}</li>" for b in bul)
        cases += f'''<article class="cs-card">
        <div class="cs-tag">{tag}</div><h3>{title}</h3>
        <div class="cs-met"><span class="cs-ml">{metric}</span>
          <div class="cs-v"><span class="was"><small>{t["cs_was"]}</small>{was}</span><span class="arr">→</span><span class="now"><small>{t["cs_now"]}</small>{now}</span></div></div>
        <svg class="spark" viewBox="0 0 300 80" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="sg{i}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FF3B2F" stop-opacity=".35"/><stop offset="1" stop-color="#FF3B2F" stop-opacity="0"/></linearGradient></defs><path class="ar" d="{area}" fill="url(#sg{i})"/><path class="ln" d="{line}" pathLength="1"/><circle cx="{last[0]}" cy="{last[1]}" r="4"/></svg>
        <ul>{lis}</ul></article>'''
    cmp = "".join(f'<div class="cmp-r"><span class="cmp-k">{k}</span><span class="cmp-a"><i>✕</i>{x}</span><span class="cmp-b"><i>✓</i>{y}</span></div>' for k,x,y in t["cmp"])
    steps = "".join(f'<li><span class="k">{k}</span><h3>{h}</h3><p>{d}</p></li>' for k,h,d in t["steps"])
    prices = ""
    for cls,k,h,v,sm,lis,btn,bcls in t["prices"]:
        ul = "".join(f"<li>{x}</li>" for x in lis)
        prices += f'<div class="pc {cls} tilt"><span class="k">{k}</span><h3>{h}</h3><b class="v">{v}{f"<small>{sm}</small>" if sm else ""}</b><ul>{ul}</ul><a class="btn {bcls} mag" href="#contact">{btn}</a></div>'
    faq = "".join(f'<details class="fq"><summary><span>{q}</span><i aria-hidden="true"></i></summary><div class="fq-a"><p>{a}</p></div></details>' for q,a in t["faq"])
    chips = "".join(f'<button type="button" aria-pressed="{"true" if i==0 else "false"}">{c}</button>' for i,c in enumerate(t["chips"]))
    ms = "".join(f'<button type="button" data-m="{k}" aria-pressed="{"true" if k=="tg" else "false"}">{l}</button>' for k,l in t["ms"])
    tiles = "".join(f'''<a class="tile" href="{href}" data-k="{k}"{' target="_blank" rel="noopener"' if href.startswith("http") else ''}>
        <span class="tile-ic">{ICON[k]}</span><span class="tile-t"><b>{name}</b><small>{sub}</small></span><span class="tile-go" aria-hidden="true">↗</span></a>''' for k,href,name,sub in t["tiles"])
    cc = "".join(f'<option value="{v}">{l}</option>' for v,l in [("UA","🇺🇦 +380"),("PL","🇵🇱 +48"),("DE","🇩🇪 +49"),("NL","🇳🇱 +31"),("CZ","🇨🇿 +420"),("GB","🇬🇧 +44"),("US","🇺🇸 +1"),("OT","🌐 "+t["f_other"])])
    logo_img = f'<img src="{p}assets/logo.svg" alt="MESHKOR" width="{LOGO_W}" height="{LOGO_H}">'

    return f'''<!doctype html>
<html lang="{t['lang']}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>{t['title']}</title>
<meta name="description" content="{t['desc']}">
<link rel="canonical" href="{t['canonical']}">
<link rel="alternate" hreflang="uk" href="https://meshkor.io/">
<link rel="alternate" hreflang="en" href="https://meshkor.io/en/">
<link rel="alternate" hreflang="x-default" href="https://meshkor.io/">
<meta property="og:type" content="website">
<meta property="og:locale" content="{t['locale']}">
<meta property="og:title" content="{t['og_title']}">
<meta property="og:description" content="{t['og_desc']}">
<meta property="og:url" content="{t['canonical']}">
<meta property="og:image" content="https://meshkor.io/assets/{t['og_img']}">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#0E1116">
<link rel="icon" href="{p}assets/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="{p}assets/avatar-512.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@1,500;1,600&family=Geologica:wght@300;400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap">
<link rel="stylesheet" href="{p}assets/style.css?v={V}">
<script>document.documentElement.classList.add('js')</script>
<script type="application/ld+json">{json.dumps(ld, ensure_ascii=False)}</script>
<script type="application/ld+json">{json.dumps(faq_ld, ensure_ascii=False)}</script>
</head>
<body>
<div class="pre" id="pre" aria-hidden="true"><div class="pre-in"><img src="{p}assets/logo.svg" alt="" class="pre-logo"><div class="pre-bar"><i id="preBar"></i></div><span class="pre-n" id="preN">0</span></div></div>
<canvas id="flow" aria-hidden="true"></canvas>
<div class="prog" id="prog" aria-hidden="true"></div>
<div class="grain" aria-hidden="true"></div>
<div class="cur" id="cur" aria-hidden="true"><i></i><b></b></div>
<div class="toast" id="toast" role="status" aria-live="polite"></div>

<header class="top" id="top">
  <a href="#hero" class="logo" aria-label="MESHKOR">{logo_img}</a>
  <nav class="tnav" aria-label="Menu">{nav}</nav>
  <span class="soon"><i></i>{t['soon']}</span>
  {lang_sw}
  <a class="btn sm mag" href="#contact">{t['talk']}</a>
</header>

<main>
<section class="hero" id="hero">
  <canvas id="globe" aria-hidden="true"></canvas>
  <div class="hero-shade"></div>
  <div class="hero-in">
    <p class="eb">{t['eb']}</p>
    <h1 class="h1 split">{t['h1']}</h1>
    <p class="lead fade-up">{t['lead']}</p>
    <div class="cta fade-up">
      <a class="btn acc mag" href="#contact">{t['cta1']} <span>→</span></a>
      <a class="btn ghost mag" href="https://t.me/amithaver" target="_blank" rel="noopener">Telegram</a>
      <a class="btn ghost mag" href="https://wa.me/380931847449" target="_blank" rel="noopener">WhatsApp</a>
    </div>
    <ul class="facts fade-up">{facts}</ul>
  </div>
  <a href="#services" class="scroll-hint" aria-label="{t['scroll']}"><span></span></a>
</section>

<div class="mq" aria-hidden="true"><div class="mq-t" id="mq">{mq}</div></div>

<section class="sec" id="services">
  <div class="wrap">
    <p class="lab">{t['svc_lab']}</p>
    <h2 class="h2 split">{t['svc_h']}</h2>
    <div class="svc" id="svc">{svc}</div>
  </div>
  {pv}
</section>

<section class="sec stmt-w"><div class="wrap"><p class="stmt" id="stmt">{t['stmt']}</p></div></section>

<section class="sec nums-w"><div class="wrap nums">{nums}</div></section>

<section class="sec calc-w" id="calc">
  <div class="wrap calc">
    <div class="calc-l">
      <p class="lab">{t['calc_lab']}</p>
      <h2 class="h2 split">{t['calc_h']}</h2>
      <p class="muted">{t['calc_p']}</p>
      <div class="rg"><label for="cBud">{t['calc_b']}</label><output id="cBudV"></output><input type="range" id="cBud" min="300" max="30000" step="100" value="3000"></div>
      <div class="rg"><label for="cWaste">{t['calc_w']}</label><output id="cWasteV"></output><input type="range" id="cWaste" min="5" max="60" step="1" value="25"></div>
    </div>
    <div class="calc-r">
      <span class="k">{t['calc_out']}</span>
      <b class="calc-big" id="cOut">0</b><span class="calc-mo">{t['calc_mo']}</span>
      <div class="calc-bar"><i id="cBar"></i></div>
      <p class="calc-yr"><b id="cYear">0</b> {t['calc_yr']}</p>
      <p class="muted small">{t['calc_note']}</p>
      <a class="btn acc mag" href="#contact">{t['calc_cta']} <span>→</span></a>
    </div>
  </div>
</section>

<section class="sec cs-w" id="cases">
  <div class="wrap cs-top">
    <div><p class="lab">{t['cs_lab']}</p><h2 class="h2 split">{t['cs_h']}</h2><p class="cs-note">{t['cs_note']}</p></div>
    <div class="cs-nav"><button type="button" id="csPrev" aria-label="{t['cs_prev']}">←</button><button type="button" id="csNext" aria-label="{t['cs_next']}">→</button></div>
  </div>
  <div class="cs-track" id="csT">{cases}</div>
  <div class="wrap"><div class="cs-bar"><i id="csBar"></i></div></div>
</section>

<section class="sec" id="why">
  <div class="wrap">
    <p class="lab">{t['cmp_lab']}</p>
    <h2 class="h2 split">{t['cmp_h']}</h2>
    <div class="cmp" id="cmp"><div class="cmp-r cmp-h"><span></span><span class="cmp-a">{t['cmp_a']}</span><span class="cmp-b">{t['cmp_b']}</span></div>{cmp}</div>
  </div>
</section>

<section class="sec" id="how">
  <div class="wrap how">
    <div class="how-l"><p class="lab">{t['how_lab']}</p><h2 class="h2 split">{t['how_h']}</h2><p class="muted">{t['how_p']}</p></div>
    <ol class="steps" id="steps"><span class="steps-line"><i id="stepsFill"></i></span>{steps}</ol>
  </div>
</section>

<section class="sec" id="price">
  <div class="wrap">
    <p class="lab">{t['pr_lab']}</p>
    <h2 class="h2 split">{t['pr_h']}</h2>
    <div class="prices">{prices}</div>
    <p class="muted small">{t['pr_note']}</p>
  </div>
</section>

<section class="sec" id="faq">
  <div class="wrap faq">
    <div><p class="lab">{t['faq_lab']}</p><h2 class="h2 split">{t['faq_h']}</h2></div>
    <div class="fqs">{faq}</div>
  </div>
</section>

<section class="sec contact" id="contact">
  <canvas id="cta-mesh" aria-hidden="true"></canvas>
  <div class="wrap">
    <p class="lab">{t['ct_lab']}</p>
    <h2 class="giant split">{t['ct_h']}</h2>
    <div class="ct">
      <form id="lead" class="form" novalidate>
        <div class="chips" role="group" aria-label="{t['chips_aria']}">{chips}</div>
        <div class="f"><label for="fName">{t['f_name']}</label><input id="fName" name="name" autocomplete="name" required><span class="err"></span></div>
        <div class="f"><label for="fPhone">{t['f_phone']}</label>
          <div class="ph"><select id="fCc" aria-label="{t['f_cc']}">{cc}</select><input id="fPhone" type="tel" inputmode="numeric" autocomplete="tel-national" required></div><span class="err"></span></div>
        <div class="f"><label>{t['f_where']}</label>
          <div class="ms" role="group" aria-label="{t['f_msg_aria']}">{ms}</div>
          <div id="msgWrap"><input id="fMsg" aria-label="{t['f_tg']}" placeholder="@username"></div><span class="err"></span></div>
        <input type="text" name="company" tabindex="-1" autocomplete="off" aria-hidden="true" class="hp">
        <div class="f"><label for="fSite">{t['f_site']}</label><input id="fSite" name="site" placeholder="company.com"></div>
        <button class="btn acc big mag" type="submit"><span class="bt">{t['f_submit']}</span><span>→</span></button>
        <p class="consent">{t['consent']}</p>
      </form>
      <div class="done" id="done" hidden>
        <b>{t['done_b']}</b><p>{t['done_p']}</p>
        <div class="cta"><a class="btn acc mag" href="https://t.me/amithaver" target="_blank" rel="noopener">Telegram</a><a class="btn ghost mag" href="https://wa.me/380931847449" target="_blank" rel="noopener">WhatsApp</a></div>
      </div>
      <aside class="direct"><p class="lab">{t['direct']}</p><div class="tiles">{tiles}</div></aside>
    </div>
  </div>
</section>
</main>

<footer class="foot">
  <div class="wrap foot-in">
    <img src="{p}assets/logo.svg" alt="MESHKOR" width="{LOGO_W}" height="{LOGO_H}">
    <p>{t['foot_p']}</p>
    <div class="foot-l"><a href="privacy.html">{t['privacy']}</a><a href="terms.html">{t['terms']}</a><a href="{t['other']}" lang="{"en" if t["lang"]=="uk" else "uk"}">{"English" if t["lang"]=="uk" else "Українська"}</a></div>
    <p class="req">{REQ}</p>
  </div>
</footer>

<script src="https://cdn.jsdelivr.net/npm/lenis@1.1.13/dist/lenis.min.js" defer></script>
<script src="{p}assets/app.js?v={V}" defer></script>
</body>
</html>
'''

def legal_page(t, key, fname, body, title, robots="noindex,follow"):
    p = t["pre"]
    return f'''<!doctype html>
<html lang="{t['lang']}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{title} — MESHKOR</title><meta name="robots" content="{robots}">
<link rel="icon" href="{p}assets/favicon.svg" type="image/svg+xml">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@1,500&family=Geologica:wght@300;400;500;600&family=JetBrains+Mono:wght@400&display=swap">
<link rel="stylesheet" href="{p}assets/style.css?v={V}"></head><body>
<header class="top sc"><a href="./" class="logo" aria-label="MESHKOR"><img src="{p}assets/logo.svg" alt="MESHKOR" width="{LOGO_W}" height="{LOGO_H}"></a><a class="btn sm" href="./#contact" style="margin-left:auto">{t['talk']}</a></header>
<main class="legal"><p class="lab">MESHKOR</p><h1>{title}</h1>{body}</main>
<footer class="foot"><div class="wrap foot-in"><img src="{p}assets/logo.svg" alt="MESHKOR" width="{LOGO_W}" height="{LOGO_H}"><p>{t['foot_p']}</p><div class="foot-l"><a href="privacy.html">{t['privacy']}</a><a href="terms.html">{t['terms']}</a></div><p class="req">{REQ}</p></div></footer>
</body></html>
'''

for t, out in ((UK, "index.html"), (EN, "en/index.html")):
    path = os.path.join(ROOT, out); os.makedirs(os.path.dirname(path), exist_ok=True)
    open(path, "w").write(page(t))
    sub = "" if t is UK else "en/"
    L = LEGAL[t["lang"]]
    open(os.path.join(ROOT, sub + "privacy.html"), "w").write(legal_page(t, "privacy", "privacy.html", L["privacy"], t["privacy"]))
    open(os.path.join(ROOT, sub + "terms.html"), "w").write(legal_page(t, "terms", "terms.html", L["terms"], t["terms"]))

# 404 with absolute paths
nf = legal_page(UK, "404", "404.html", LEGAL["uk"]["404"], "Сторінку не знайдено").replace('href="./"', 'href="/"').replace('href="./#contact"', 'href="/#contact"').replace('href="privacy.html"','href="/privacy.html"').replace('href="terms.html"','href="/terms.html"').replace('="assets/','="/assets/')
open(os.path.join(ROOT, "404.html"), "w").write(nf)

open(os.path.join(ROOT, "sitemap.xml"), "w").write('''<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
  <url><loc>https://meshkor.io/</loc><lastmod>2026-10-08</lastmod><xhtml:link rel="alternate" hreflang="uk" href="https://meshkor.io/"/><xhtml:link rel="alternate" hreflang="en" href="https://meshkor.io/en/"/></url>
  <url><loc>https://meshkor.io/en/</loc><lastmod>2026-10-08</lastmod><xhtml:link rel="alternate" hreflang="uk" href="https://meshkor.io/"/><xhtml:link rel="alternate" hreflang="en" href="https://meshkor.io/en/"/></url>
</urlset>
''')
print("built")
