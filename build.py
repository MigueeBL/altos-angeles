"""Arma index.html a partir de src/.

Uso:   python3 build.py
Hace lo mismo que el sitio de la propuesta, y además:
  - usa las fotos en WebP (images/*.webp),
  - carga las tipografías desde fonts/ (sin depender de Google Fonts),
  - agrega carga diferida (lazy) a las fotos que no se ven al abrir la página.
"""
import re, pathlib
ROOT = pathlib.Path(__file__).parent
S = ROOT / 'src'

css = ''.join((S / f'style{i}.css').read_text(encoding='utf-8') for i in (1, 2, 3))
menu = (S / 'menu.json').read_text(encoding='utf-8')
js = ('const MENU=' + menu + ';\n' + (S / 'data.js').read_text(encoding='utf-8')
      + (S / 'views.js').read_text(encoding='utf-8') + (S / 'app.js').read_text(encoding='utf-8'))
html = (S / 'head.html').read_text(encoding='utf-8')

# 1) Tipografías propias en lugar de Google Fonts
FONTS = [('Gloock', 400, 'gloock'), ('Albert Sans', 400, 'albert-sans'), ('Albert Sans', 500, 'albert-sans'),
         ('Albert Sans', 600, 'albert-sans'), ('Albert Sans', 700, 'albert-sans'),
         ('Unbounded', 600, 'unbounded'), ('Unbounded', 700, 'unbounded')]
face = ''.join(
    f"@font-face{{font-family:'{fam}';font-style:normal;font-weight:{w};font-display:swap;"
    f"src:url(fonts/{slug}-latin-{w}-normal.woff2) format('woff2')}}\n"
    for fam, w, slug in FONTS)
html = re.sub(r'<link rel="preconnect"[^>]*>\n?', '', html)
html = re.sub(r'<link rel="stylesheet" href="https://fonts\.googleapis[^>]*>\n?', '', html)
preload = ''.join(
    f'<link rel="preload" href="fonts/{f}" as="font" type="font/woff2" crossorigin>\n'
    for f in ('gloock-latin-400-normal.woff2', 'albert-sans-latin-400-normal.woff2', 'albert-sans-latin-600-normal.woff2'))
html = html.replace('<style>', preload + '<style>', 1)
css = face + css

html = html.replace('__CSS__', css).replace('__JS__', js)

# 2) Fotos en WebP
html = re.sub(r'images/(coctel-sushi|limonada|sushi-atardecer|terraza-atardecer|terraza-dia|terraza-noche)\.jpg',
              r'images/\1.webp', html)

# 3) Carga diferida: todas las fotos menos el logo del encabezado
html = re.sub(r'<img (?!src="\$\{IMG\.logo\}" alt="" width="68")', '<img loading="lazy" decoding="async" ', html)

(ROOT / 'index.html').write_text(html, encoding='utf-8')
print('index.html listo:', len(html) // 1024, 'KB')
