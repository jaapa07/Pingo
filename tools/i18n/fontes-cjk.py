#!/usr/bin/env python3
"""
Folhas de letras japonesas e chinesas (docs/I18N.md). Lê a Fusion Pixel Font (OFL 1.1, TakWolf) dos pacotes do npm
@fontsource/fusion-pixel-{10,12}px-proportional-{jp,sc} e gera só os caracteres usados pelo catálogo:
  public/assets/ui/cjk-{ja,zh}-{8,12}.png   (branco sobre transparente; a cor entra por máscara CSS)
  src/ui/gerado/cjk-{ja,zh}.json            (ordem dos glifos e larguras)
Uso: pip install fonttools brotli pillow; python3 tools/i18n/fontes-cjk.py <pasta com os pacotes extraídos>
"""
import sys, json, glob, os, io
from fontTools.ttLib import TTFont
from PIL import Image, ImageDraw, ImageFont
RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), '../..')); PASTA = sys.argv[1]
latinos = set(json.load(open(f'{RAIZ}/src/ui/gerado/kit.json'))['fontes']['8']['glifos'])
FIXOS = '日本語简体中文、。，！？「」『』“”（）：；ー・々〜'
for lingua, regiao in (('ja', 'jp'), ('zh', 'sc')):
    usados = set(FIXOS)
    for f in glob.glob(f'{RAIZ}/src/i18n/{lingua}/*.json'):
        for v in json.load(open(f)).values(): usados |= set(v)
    letras = sorted(c for c in usados if c not in latinos and ord(c) > 32)
    meta = {'letras': ''.join(letras), 'cols': 48, 'tam': {}}
    for tam, px in ((8, 10), (12, 12)):
        fontes = []
        for g in ('extra', 'latin'):
            tt = TTFont(glob.glob(f'{PASTA}/{px}px-proportional-{regiao}/package/files/*-{g}-400-normal.woff2')[0])
            tt.flavor = None; b = io.BytesIO(); tt.save(b); b.seek(0)
            fontes.append((set(tt.getBestCmap()), ImageFont.truetype(b, px), px - 2))
        cel = px + 2; cols = meta['cols']; img = Image.new('L', (cols * cel, -(-len(letras) // cols) * cel)); larg = []
        for i, c in enumerate(letras):
            f, asc = next(((f, a) for s, f, a in fontes if ord(c) in s), (None, 0))
            if f is None: sys.exit(f'{lingua}: a fonte de {px}px não tem {c!r}')
            g = Image.new('1', (cel, cel)); d = ImageDraw.Draw(g); d.fontmode = '1'; d.text((0, asc), c, font=f, fill=1, anchor='ls')
            img.paste(g.convert('L'), (i % cols * cel, i // cols * cel)); larg.append(round(f.getlength(c)))
        rgba = Image.new('LA', img.size, 255); rgba.putalpha(img)
        rgba.save(f'{RAIZ}/public/assets/ui/cjk-{lingua}-{tam}.png', optimize=True)
        meta['tam'][str(tam)] = {'cel': cel, 'larg': ''.join(chr(48 + w) for w in larg)}
    json.dump(meta, open(f'{RAIZ}/src/ui/gerado/cjk-{lingua}.json', 'w'), ensure_ascii=False); print(lingua, len(letras), 'letras')
