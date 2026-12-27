"""Rebuilds src/fonts/*.json: the outlines of every character the print can write. Needs fonttools and brotli."""
import glob, json, sys
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
root = sys.argv[1]  # a node_modules folder holding the @fontsource packages
jp = {c for f in glob.glob('src/*.mjs') for c in open(f, encoding='utf8').read() if ord(c) > 0x2e7f}
want = {chr(c) for c in range(32, 127)} | set('…·×–—‘’“”éèüöäñçåøß') | jp
for key, (pkg, weight) in {'serif': ('shippori-mincho', '700'), 'sans': ('zen-kaku-gothic-new', '700')}.items():
    out = {}
    for f in sorted(glob.glob(f'{root}/@fontsource/{pkg}/files/*-{weight}-normal.woff2')):
        t = TTFont(f); cm = t.getBestCmap(); k = 1000 / t['head'].unitsPerEm; gs = t.getGlyphSet()
        for ch in want - set(out):
            if ord(ch) in cm:
                g = gs[cm[ord(ch)]]; p = SVGPathPen(gs, ntos=lambda v: str(int(round(v)))); g.draw(TransformPen(p, (k, 0, 0, -k, 0, 0))); out[ch] = [round(g.width * k), p.getCommands()]
    json.dump(dict(sorted(out.items())), open(f'src/fonts/{key}.json', 'w', encoding='utf8'), ensure_ascii=False, separators=(',', ':'))
    print(key, len(out), 'missing', ''.join(sorted(want - set(out))))
