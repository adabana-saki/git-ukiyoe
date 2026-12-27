/** Invented people, for the gallery and the tests. */
import { rng } from '../src/draw.mjs';
import { digest } from '../src/data.mjs';
export function person(user, gaps, peak, boats, shape = () => 1, { rate = 0.25, end = '2026-12-27' } = {}) {
  const r = rng('sample' + user), last = Date.parse(end + 'T00:00:00Z'), hours = Array(24).fill(peak == null ? 0 : 1); if (peak != null) hours[peak] = 30;
  const days = Array.from({ length: 365 }, (_, i) => ({ date: new Date(last - (364 - i) * 864e5).toISOString().slice(0, 10), count: gaps.some(([a, b]) => i >= a && i <= b) || r() < rate ? 0 : Math.ceil(r(0, 6) * shape(i)) }));
  return digest({ user, now: end + 'T12:00:00Z', days, hours, repos: Array.from({ length: boats }, (_, i) => ({ name: 'r' + i, lang: 'Go', stars: 0, pushed: end + 'T00:00:00Z', created: '2024-01-01T00:00:00Z' })) });
}
export const PEOPLE = { 'octo-crafter': person('octo-crafter', [[150, 200]], 14, 3, (i) => 1 + 2 * Math.max(0, Math.sin(i / 40))), 'moss-fern': person('moss-fern', [[60, 90], [250, 270]], 18, 5, (i) => (i > 280 ? 3 : 1)), 'night-owl': person('night-owl', [], 23, 2, (i) => 1 + Math.abs(Math.cos(i / 25)) * 2), 'early-bird': person('early-bird', [[20, 140]], 6, 1, (i) => (i > 300 ? 4 : 1)) };
