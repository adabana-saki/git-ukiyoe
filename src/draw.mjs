/** Drawing helpers. Words are drawn as outlines, so the picture needs no fonts. */
export async function loadJson(name) {
  const url = new URL(name, import.meta.url);
  if (url.protocol !== 'file:') return (await fetch(url)).json();
  const { readFile } = await import('node:fs/promises');
  return JSON.parse(await readFile(url, 'utf8'));
}
const FONTS = {};
await Promise.all(['sans', 'serif'].map(async (f) => { FONTS[f] = await loadJson(`fonts/${f}.json`); }));

export const N = (v) => { const r = Math.round(v * 10) / 10; return Object.is(r, -0) ? 0 : r; };
export const times = (k, f) => Array.from({ length: Math.max(0, k) }, (_, i) => f(i)).join('');
export const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '');
export const box = (x, y, w, h, f, r = 0, e = '') => `<rect x="${N(x)}" y="${N(y)}" width="${N(w)}" height="${N(h)}" fill="${f}"${r ? ` rx="${r}"` : ''}${e && ' ' + e}/>`;
export const dot = (x, y, r, f, e = '') => `<circle cx="${N(x)}" cy="${N(y)}" r="${N(r)}" fill="${f}"${e && ' ' + e}/>`;
export const path = (d, f = 'none', s, w, e = '') => (d ? `<path d="${d}" fill="${f}"${s ? ` stroke="${s}" stroke-width="${w}"` : ''}${e && ' ' + e}/>` : '');
export function rng(seed) {
  let h = 2166136261;
  for (const c of String(seed)) { h ^= c.codePointAt(0); h = Math.imul(h, 16777619); }
  return (a = 0, b = 1) => { h = (h + 0x6d2b79f5) | 0; let t = Math.imul(h ^ (h >>> 15), 1 | h); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return a + (((t ^ (t >>> 14)) >>> 0) / 4294967296) * (b - a); };
}
export const pick = (r, list) => list[Math.floor(r() * list.length)];

export function width(s, size, font = 'sans') {
  const F = FONTS[font]; let w = 0;
  for (const c of String(s)) w += (F[c]?.[0] ?? (c.codePointAt(0) < 0x2e80 ? 600 : 1000)) * size / 1000;
  return w;
}
/** Cuts words that would not fit and marks the cut. */
export function fit(s, max, size, font) {
  s = String(s); if (width(s, size, font) <= max) return s;
  let t = [...s]; while (t.length && width(t.join('') + '…', size, font) > max) t.pop();
  return t.join('').trimEnd() + '…';
}
/** A picture under construction. Every letter is defined once and reused. */
export class Pic {
  constructor(id) { this.id = id; this.glyphs = new Map(); this.defs = ''; this.css = ''; }
  t(x, y, size, s, { f = '#fff', font = 'sans', a = 'start', ls = 0, max, vertical = false, e = '' } = {}) {
    s = String(s); if (max) s = fit(s, max, size, font);
    const F = FONTS[font], chars = [...s];
    if (chars.some((c) => !F[c])) {
      const w = width(s, size, font); // a script we carry no letters for: the viewer's own font, held to the width we planned
      return vertical ? `<g fill="${f}">${chars.map((c, i) => `<text x="${N(x)}" y="${N(y + (i + 0.88) * size * 1.08)}" font-size="${size}" text-anchor="middle" font-family="system-ui,sans-serif">${esc(c)}</text>`).join('')}</g>`
        : `<text x="${N(x)}" y="${N(y)}" font-size="${size}" fill="${f}" text-anchor="${a}" font-weight="700" font-family="system-ui,sans-serif"${max ? ` textLength="${N(Math.min(w, max))}" lengthAdjust="spacingAndGlyphs"` : ''} ${e}>${esc(s)}</text>`;
    }
    const k = size / 1000, adv = chars.map((c) => F[c][0] * k + ls), total = adv.reduce((p, q) => p + q, 0) - ls;
    let at = vertical ? y : a === 'middle' ? x - total / 2 : a === 'end' ? x - total : x, out = '';
    chars.forEach((c, i) => {
      const key = font + c; if (F[c][1] && !this.glyphs.has(key)) this.glyphs.set(key, [`${this.id}${this.glyphs.size.toString(36)}`, F[c][1]]);
      if (F[c][1]) out += vertical ? `<use href="#${this.glyphs.get(key)[0]}" transform="translate(${N(x - size / 2)} ${N(at + size * 0.88)}) scale(${+k.toFixed(4)})"/>` : `<use href="#${this.glyphs.get(key)[0]}" transform="translate(${N(at)} ${N(y)}) scale(${+k.toFixed(4)})"/>`;
      at += vertical ? size * 1.08 : adv[i];
    });
    return `<g fill="${f}" ${e}>${out}</g>`;
  }
  done(inner, label, { w = 1000, h = 500, r = 16 } = {}) {
    const g = [...this.glyphs.values()].map(([id, d]) => `<path id="${id}" d="${d}"/>`).join('');
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="${esc(label)}"><title>${esc(label)}</title><style>${this.css}@media(prefers-reduced-motion:reduce){*{animation:none!important}}</style><defs><clipPath id="${this.id}clip"><rect width="${w}" height="${h}" rx="${r}"/></clipPath>${g}${this.defs}</defs><g clip-path="url(#${this.id}clip)">${inner}</g></svg>`;
  }
}
export const MORSE = Object.fromEntries('A.- B-... C-.-. D-.. E. F..-. G--. H.... I.. J.--- K-.- L.-.. M-- N-. O--- P.--. Q--.- R.-. S... T- U..- V...- W.-- X-..- Y-.-- Z--.. 0----- 1.---- 2..--- 3...-- 4....- 5..... 6-.... 7--... 8---.. 9----.'.split(' ').map((s) => [s[0], s.slice(1)]));
