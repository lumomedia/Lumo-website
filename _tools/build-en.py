#!/usr/bin/env python3
"""Builds en/index.html from index.html, so the English page has its own URL that Google can index.

Run from the site folder after any change to index.html:  python3 _tools/build-en.py
Greek stays the source of truth: every element with data-en gets its English text as content,
and keeps the Greek in data-el, so the page still works the same with JavaScript on.
"""
import html, os, re, sys

root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
src = open(os.path.join(root, "index.html"), encoding="utf-8").read()
s = src
attr = lambda v: html.escape(v, quote=True)

# 1. Text: <tag ... data-en="EN" ...>GREEK</tag>  ->  <tag ... data-en="EN" data-el="GREEK" ...>EN</tag>
pat = re.compile(r'<(\w+)(\s[^>]*?\bdata-en="([^"]*)"[^>]*)>(.*?)</\1>', re.S)
def swap(m):
    tag, attrs, en, el = m.group(1), m.group(2), m.group(3), m.group(4)
    if re.search(r'<%s[\s>]' % tag, el):
        sys.exit(f"nested <{tag}> inside a data-en element, fix the script: {el[:80]}")
    return f'<{tag}{attrs} data-el="{attr(el)}">{html.unescape(en)}</{tag}>'
s, n = pat.subn(swap, s)

# 2. Alt texts
def swap_alt(m):
    tag = m.group(0)
    el = re.search(r'\balt="([^"]*)"', tag).group(1)
    en = re.search(r'\bdata-en-alt="([^"]*)"', tag).group(1)
    tag = tag.replace(f'alt="{el}"', f'alt="{en}" data-el-alt="{el}"', 1)
    return tag
s = re.sub(r'<img\b[^>]*\bdata-en-alt="[^"]*"[^>]*>', swap_alt, s)

# 3. Relative URLs move one folder up
s = re.sub(r'\b(href|src)="(?!#|https?:|mailto:|tel:|/|data:)([^"]+)"', lambda m: f'{m.group(1)}="../{m.group(2)}"', s)
s = re.sub(r'\bsrcset="([^"]+)"', lambda m: 'srcset="' + ", ".join("../" + p.strip() for p in m.group(1).split(",")) + '"', s)

# 4. Head, title, language link
rep = [
    ('<html lang="el"', '<html lang="en"'),
    ("<title>Lumo · Οθόνες στα ταξί της Αθήνας</title>", "<title>Lumo · Screens in Athens taxis</title>"),
    ('content="Η Lumo είναι δίκτυο οθονών μέσα στα ταξί της Αθήνας. Η διαφήμισή σου παίζει μόνο όταν υπάρχει επιβάτης."',
     'content="Lumo is a network of screens inside Athens taxis. Your ad plays only when a passenger is there."'),
    ('content="Lumo · Κάθε διαδρομή, μια βιτρίνα."', 'content="Lumo · Every ride, a shop window."'),
    ('content="Οθόνες 12,2″ στα ταξί της Αθήνας. Η διαφήμισή σου παίζει μόνο όταν υπάρχει επιβάτης."',
     'content="12.2-inch screens in Athens taxis. Your ad plays only when a passenger is there."'),
    ('<meta property="og:url" content="https://lumomedia.gr/">', '<meta property="og:url" content="https://lumomedia.gr/en/">'),
    ('<meta property="og:locale" content="el_GR">\n  <meta property="og:locale:alternate" content="en_GB">',
     '<meta property="og:locale" content="en_GB">\n  <meta property="og:locale:alternate" content="el_GR">'),
    ('<link rel="canonical" href="https://lumomedia.gr/">', '<link rel="canonical" href="https://lumomedia.gr/en/">'),
    ('<a class="icon-btn" href="../en/" hreflang="en" lang="en" id="lang" aria-label="English"><svg><use href="#flag-gb"/></svg></a>',
     '<a class="icon-btn" href="../" hreflang="el" lang="el" id="lang" aria-label="Ελληνικά"><svg><use href="#flag-gr"/></svg></a>'),
    ('aria-label="Κάθε διαδρομή, μια βιτρίνα.">Κάθε διαδρομή, μια βιτρίνα.</h1>',
     'aria-label="Every ride, a shop window.">Every ride, a shop window.</h1>'),
    ('<a class="skip" href="#who"', '<a class="skip" href="#who"'),
    ('href="../privacy.html"', 'href="../privacy.html#en"'),
]
for a, b in rep:
    if a not in s:
        sys.exit(f"not found, update the script: {a[:70]}")
    s = s.replace(a, b)

os.makedirs(os.path.join(root, "en"), exist_ok=True)
open(os.path.join(root, "en", "index.html"), "w", encoding="utf-8").write(s)
print(f"en/index.html written: {n} texts in English")
