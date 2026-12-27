/** One woodblock print for one year: the weeks are a mountain range, and the rests are mist. */
import { Pic, N, path, times, rng } from './draw.mjs';

const W = 1000, H = 560, M = 26, IW = W - M * 2, IH = 452, KANJI = '〇一二三四五六七八九';
const SKIES = {
  dawn: { top: '#2c4a73', mid: '#f0b9a0', low: '#f7e6bf', far: '#8f9fb8', near: '#2b4a72', sea: ['#3b6a94', '#1f446e'], sun: ['#c8442b', 0.78, 0.74, 38], ink: '#1b2d4a' },
  day: { top: '#27527f', mid: '#cfe0da', low: '#f3ead2', far: '#8fb0c2', near: '#24507a', sea: ['#2f6592', '#1b3f69'], sun: ['#c8442b', 0.72, 0.24, 34], ink: '#1b2d4a' },
  dusk: { top: '#1f3558', mid: '#dc7748', low: '#f3c77e', far: '#7a6f8c', near: '#27334f', sea: ['#34506f', '#182c47'], sun: ['#b83a24', 0.24, 0.7, 44], ink: '#17223a' },
  night: { top: '#0b1730', mid: '#1c3153', low: '#3d5a7c', far: '#3c5478', near: '#101f3a', sea: ['#1c3357', '#0b1830'], sun: ['#f3ead2', 0.76, 0.2, 30], ink: '#070f20' },
};
export const skyOf = (hour) => (hour == null ? 'day' : hour >= 4 && hour < 8 ? 'dawn' : hour >= 8 && hour < 16 ? 'day' : hour >= 16 && hour < 20 ? 'dusk' : 'night');
/** Quiet runs of `min` days or more, with where they sit in the year. */
export function rests(days, min = 14) {
  const out = []; let from = -1;
  days.forEach((d, i) => { if (!d.count && from < 0) from = i; if ((d.count || i === days.length - 1) && from >= 0) { const to = d.count ? i - 1 : i; if (from > 0 && to - from + 1 >= min) out.push({ from: days[from].date, to: days[to].date, days: to - from + 1, a: from / (days.length - 1), b: to / (days.length - 1) }); from = -1; } });
  return out;
}
export function weeks(days) { const out = []; for (let i = 0; i < days.length; i += 7) out.push(days.slice(i, i + 7).reduce((a, d) => a + d.count, 0)); return out; }
const smooth = (v) => v.map((_, i) => (v[Math.max(0, i - 1)] + v[i] * 2 + v[Math.min(v.length - 1, i + 1)]) / 4);

export function drawPrint(D, opt = {}) {
  const p = new Pic('u'), r = rng('print' + D.user.toLowerCase()), L = opt.L ?? ((a) => a), kind = opt.sky && Object.hasOwn(SKIES, opt.sky) ? opt.sky : skyOf(D.acts ? D.peak : null), S = SKIES[kind];
  const w0 = weeks(D.days), wk = w0.length > 1 ? w0 : [w0[0] ?? 0, w0[0] ?? 0], sm = smooth(smooth(smooth(wk))), max = Math.max(1, ...sm), best = sm.indexOf(Math.max(...sm)), R = rests(D.days, opt.mist ?? 14), sea = M + IH - 118, base = sea + 6;
  const X = (t) => M + IW * t, ridge = (vals, hi, lo, jag, seed) => { const q = rng(seed + D.user), pts = []; vals.forEach((v, i) => { const x = X(i / (vals.length - 1)), y = base - lo - hi * (v / max) ** 0.4; pts.push([x, y]); if (i < vals.length - 1) { const nx = X((i + 0.5) / (vals.length - 1)), ny = base - lo - hi * (((v + vals[i + 1]) / 2) / max) ** 0.4; pts.push([nx, ny + q(2, jag)]); } }); return pts; };
  const far = ridge(sm, 218, 36, 9, 'far'), m0 = D.months.slice(-12).map((m) => m.count), mo = m0.length > 1 ? m0 : [m0[0] ?? 0, m0[0] ?? 0], mmax = Math.max(1, ...mo), nearV = Array.from({ length: 25 }, (_, i) => { const t = (i / 24) * (mo.length - 1), a = Math.floor(t), b = Math.min(mo.length - 1, a + 1); return ((mo[a] * (1 - (t - a)) + mo[b] * (t - a)) / mmax) * max; }), near = ridge(nearV, 86, 6, 12, 'near');
  const poly = (pts) => `M${M} ${base + 4}L` + pts.map((q) => `${N(q[0])} ${N(q[1])}`).join('L') + `L${M + IW} ${base + 4}Z`, top = (pts) => 'M' + pts.map((q) => `${N(q[0])} ${N(q[1])}`).join('L');
  const peak = far[best * 2], [sc, sx, sy, sr] = S.sun;
  p.defs = `<clipPath id="img"><rect x="${M}" y="${M}" width="${IW}" height="${IH}"/></clipPath>
<linearGradient id="sky" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="${S.top}"/><stop offset=".16" stop-color="${S.top}" stop-opacity=".0"/></linearGradient>
<linearGradient id="air" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="${S.mid}"/><stop offset=".25" stop-color="${S.mid}"/><stop offset="1" stop-color="${S.low}"/></linearGradient>
<linearGradient id="far" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="${S.far}"/><stop offset=".55" stop-color="${S.far}"/><stop offset="1" stop-color="${S.low}"/></linearGradient>
<linearGradient id="near" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="${S.near}"/><stop offset="1" stop-color="${S.near}" stop-opacity=".78"/></linearGradient>
<linearGradient id="sea" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="${S.sea[0]}"/><stop offset="1" stop-color="${S.sea[1]}"/></linearGradient>
<pattern id="wave" width="44" height="22" patternUnits="userSpaceOnUse"><g fill="none" stroke="#f3ead2" stroke-width="1.1" opacity=".42"><path d="M0 22a22 22 0 0 1 44 0M6 22a16 16 0 0 1 32 0M12 22a10 10 0 0 1 20 0M-22 11a22 22 0 0 1 44 0M-16 11a16 16 0 0 1 32 0M-10 11a10 10 0 0 1 20 0M22 11a22 22 0 0 1 44 0M28 11a16 16 0 0 1 32 0M34 11a10 10 0 0 1 20 0"/></g></pattern>
<filter id="grain" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".9 .35" numOctaves="2" seed="${Math.floor(r(1, 99))}"/><feColorMatrix values="0 0 0 0 .25  0 0 0 0 .18  0 0 0 0 .1  0 0 0 .9 -.42"/></filter>
<filter id="wood" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".004 .09" numOctaves="2" seed="${Math.floor(r(1, 99))}"/><feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 1.1 -.5"/></filter>`;
  p.css = '.bt{animation:bt 5s ease-in-out infinite alternate}@keyframes bt{from{transform:translateY(0) rotate(-1.5deg)}to{transform:translateY(-3px) rotate(1.5deg)}}.ms{animation:ms 24s ease-in-out infinite alternate}@keyframes ms{from{transform:translateX(-10px)}to{transform:translateX(12px)}}.bd{animation:bd 36s linear infinite}@keyframes bd{from{transform:translateX(-40px)}to{transform:translateX(70px)}}';
  let s = `<rect width="${W}" height="${H}" fill="#efe4c9"/><g clip-path="url(#img)"><rect x="${M}" y="${M}" width="${IW}" height="${IH}" fill="url(#air)"/><rect x="${M}" y="${M}" width="${IW}" height="${IH}" fill="url(#sky)"/>`;
  if (kind === 'night') s += times(46, () => `<circle cx="${N(r(M, M + IW))}" cy="${N(r(M, M + 190))}" r="${N(r(0.6, 1.5))}" fill="#f3ead2" opacity="${N(r(0.4, 0.9))}"/>`);
  s += `<circle cx="${N(X(sx))}" cy="${N(M + IH * sy * 0.62)}" r="${sr}" fill="${sc}"/>`;
  // birds, one for every three days of the run you are on
  s += `<g class="bd" fill="none" stroke="${S.ink}" stroke-width="1.6" stroke-linecap="round" opacity=".8">${times(Math.min(12, Math.ceil(D.streak / 3)), (i) => { const x = X(0.16) + i * 17 + r(-5, 5), y = M + 78 + (i % 4) * 11 + r(-4, 4); return `<path d="M${N(x)} ${N(y)}q4 -5 8 0q4 -5 8 0"/>`; })}</g>`;
  // the far range is the fifty-two weeks; the busiest week wears snow
  s += `<path d="${poly(far)}" fill="url(#far)"/><path d="${top(far)}" fill="none" stroke="${S.ink}" stroke-width="1.3" stroke-linejoin="round" opacity=".7"/>`;
  if (peak) { const h = Math.min(84, (base - peak[1]) * 0.42), a = far[Math.max(0, best * 2 - 3)], b = far[Math.min(far.length - 1, best * 2 + 3)], at = (q, k) => [peak[0] + (q[0] - peak[0]) * k, peak[1] + (q[1] - peak[1]) * k], l = at(a, Math.min(1, h / Math.max(8, a[1] - peak[1]))), rr = at(b, Math.min(1, h / Math.max(8, b[1] - peak[1]))), zy = Math.max(l[1], rr[1]); s += path(`M${N(l[0])} ${N(l[1])}L${N(peak[0])} ${N(peak[1])}L${N(rr[0])} ${N(rr[1])}L${N(peak[0] + (rr[0] - peak[0]) * 0.55)} ${N(zy - h * 0.25)}L${N(peak[0] + (rr[0] - peak[0]) * 0.2)} ${N(zy + h * 0.12)}L${N(peak[0])} ${N(zy - h * 0.3)}L${N(peak[0] + (l[0] - peak[0]) * 0.3)} ${N(zy + h * 0.1)}L${N(peak[0] + (l[0] - peak[0]) * 0.62)} ${N(zy - h * 0.2)}Z`, '#f6f0e0', S.ink, 1, 'stroke-linejoin="round"'); }
  // mist lies over every long rest
  const band = (x1, x2, y, hgt, cls = '') => { const w = Math.max(70, x2 - x1), x = (x1 + x2) / 2 - w / 2; return `<g class="ms" ${cls}><rect x="${N(x)}" y="${N(y)}" width="${N(w)}" height="${hgt}" rx="${hgt / 2}" fill="#f3ead2"/><rect x="${N(x + w * 0.18)}" y="${N(y - hgt * 0.55)}" width="${N(w * 0.5)}" height="${hgt}" rx="${hgt / 2}" fill="#f3ead2"/><rect x="${N(x - w * 0.08)}" y="${N(y + hgt * 0.55)}" width="${N(w * 0.62)}" height="${hgt}" rx="${hgt / 2}" fill="#f3ead2"/></g>`; };
  s += R.map((g, i) => band(X(g.a) - 22, X(g.b) + 22, base - 74 - (i % 2) * 22, 24, `style="animation-delay:${-i * 5}s"`)).join('');
  // the near range is the twelve months
  s += `<path d="${poly(near)}" fill="url(#near)"/><path d="${top(near)}" fill="none" stroke="${S.ink}" stroke-width="1.5" stroke-linejoin="round"/>` + band(X(0.03), X(0.3), base - 20, 14) + band(X(0.62), X(0.95), base - 30, 14, 'style="animation-delay:-9s"');
  // the sea, with a boat for each project you touched this month
  s += `<rect x="${M}" y="${sea}" width="${IW}" height="${M + IH - sea}" fill="url(#sea)"/><rect x="${M}" y="${sea}" width="${IW}" height="${M + IH - sea}" fill="url(#wave)"/><rect x="${M}" y="${sea}" width="${IW}" height="2" fill="#f3ead2" opacity=".5"/>`;
  const boats = Math.min(6, D.repos.filter((q) => q.idle < 30).length);
  s += times(boats, (i) => { const x = X(0.2 + (i * 0.62) / Math.max(1, boats - 1 || 1)) + r(-30, 30), y = sea + 26 + (i % 3) * 26 + r(-4, 4), k = 0.8 + (y - sea) / 160; return `<g transform="translate(${N(x)} ${N(y)}) scale(${N(k)})"><g class="bt" style="animation-delay:${-i * 0.9}s"><path d="M-17 0q17 9 34 0l-5 7h-24z" fill="#3a2a1e" stroke="${S.ink}" stroke-width="1"/><path d="M0 -1v-26" stroke="#3a2a1e" stroke-width="1.6"/><path d="M1.5 -26q13 9 12 21h-12z" fill="#f3ead2" stroke="${S.ink}" stroke-width="1"/></g></g>`; });
  // a pine on the near shore
  const px = M + 74, py = M + IH; let pine = path(`M${px - 60} ${py}q30 -34 58 -30q-8 -70 22 -128q8 -14 20 -22l6 6q-14 12 -20 30q-16 58 -6 112q30 -8 70 32z`, '#3a2a1e', S.ink, 1.2);
  for (const [dx, dy, w] of [[44, -196, 78], [-4, -164, 66], [84, -158, 60], [26, -124, 84], [-30, -98, 58]]) pine += `<g transform="translate(${px + dx} ${py + dy})"><ellipse rx="${w / 2}" ry="13" fill="#2f5a43" stroke="${S.ink}" stroke-width="1.1"/><path d="M${-w / 2 + 8} 2q${w / 4 - 4} -9 ${w / 2 - 8} 0q${w / 4 - 4} -9 ${w / 2 - 8} 0" fill="none" stroke="#7fa37f" stroke-width="1.1" opacity=".8"/></g>`;
  s += pine + `<rect x="${M}" y="${M}" width="${IW}" height="${IH}" filter="url(#wood)" opacity=".1"/></g>`;
  // the cartouche, the seal, the border, the paper
  const year = D.days.at(-1).date.slice(0, 4), kan = [...year].map((c) => KANJI[+c]).join('') + '年', cx = best / Math.max(1, sm.length - 1) > 0.72 ? M + 46 : M + IW - 46;
  s += `<rect x="${cx - 19}" y="${M + 16}" width="38" height="${kan.length * 25 + 18}" fill="#f3ead2" stroke="#b83a24" stroke-width="2.2"/>` + p.t(cx, M + 26, 22, kan, { f: '#1b1b1b', font: 'serif', vertical: true }) + `<rect x="${cx - 15}" y="${M + kan.length * 25 + 46}" width="30" height="30" rx="3" fill="#b83a24"/>` + p.t(cx, M + kan.length * 25 + 69, 21, D.user[0].toUpperCase(), { f: '#f3ead2', font: 'serif', a: 'middle' });
  s += `<rect x="${M}" y="${M}" width="${IW}" height="${IH}" fill="none" stroke="${S.ink}" stroke-width="2.4"/>`;
  const n = R.length, facts = [L(`${D.total.toLocaleString('en-US')} contributions`, `${D.total.toLocaleString('en-US')} コントリビューション`), n ? L(n === 1 ? 'one rest in the mist' : `${n} rests in the mist`, `霧の中の休みが${n}つ`) : L('no mist this year', '霧のない1年'), boats ? L(boats === 1 ? 'one boat out' : `${boats} boats out`, `舟が${boats}そう`) : null, D.acts ? L(`busiest at ${String(D.peak).padStart(2, '0')}:00`, `いちばん動くのは${D.peak}時`) : null].filter(Boolean).join('  ·  ');
  s += p.t(M + 2, M + IH + 38, 24, opt.name || D.user, { f: '#1f1a14', font: 'serif', max: 380 }) + p.t(M + IW - 2, M + IH + 30, 12.5, facts, { f: '#5c4f3c', font: 'sans', a: 'end', max: 540 }) + p.t(M + IW - 2, M + IH + 52, 12, L('The range is your fifty-two weeks. The mist is where you rested.', '山なみは52週。霧は、休んでいたところ。'), { f: '#8b7a60', font: 'serif', a: 'end', max: 540 });
  s += `<rect width="${W}" height="${H}" filter="url(#grain)" opacity=".5"/>`;
  return p.done(s, L(`A woodblock print of ${D.user}'s year: ${facts.replace(/\s+·\s+/g, ', ')}`, `${D.user}の1年の浮世絵：${facts.replace(/\s+·\s+/g, '、')}`), { w: W, h: H, r: 6 });
}
