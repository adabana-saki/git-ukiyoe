import test from 'node:test';
import assert from 'node:assert/strict';
import { drawPrint, rests, weeks, skyOf } from '../src/print.mjs';
import { digest } from '../src/data.mjs';
import { options } from '../src/cli.mjs';
import { PEOPLE, person } from '../scripts/sample.mjs';
const ja = (a, b) => b, days = (f, n = 365) => Array.from({ length: n }, (_, i) => ({ date: new Date(Date.parse('2025-12-28') + i * 864e5).toISOString().slice(0, 10), count: f(i) })), who = (f, n, more) => digest({ user: 'x', now: '2026-12-27T10:00:00Z', days: days(f, n), ...more });
function wellFormed(svg, what) {
  assert.match(svg, /^<svg xmlns=/, what); assert.doesNotMatch(svg, /NaN|undefined|Infinity|\[object|>null</, what); assert.doesNotMatch(svg, /<script|https?:\/\/(?!www\.w3\.org)/, what); const st = [];
  for (const m of svg.matchAll(/<(\/?)([a-zA-Z]+)((?:"[^"]*"|[^">])*?)(\/?)>/g)) { if (m[1]) assert.equal(st.pop(), m[2], what); else if (!m[4]) st.push(m[2]); } assert.deepEqual(st, [], what);
  const ids = [...svg.matchAll(/ id="([^"]+)"/g)].map((m) => m[1]); assert.equal(new Set(ids).size, ids.length, what + ': repeated id'); for (const m of svg.matchAll(/(?:href="#|url\(#)([^")]+)/g)) assert.ok(ids.includes(m[1]), `${what}: #${m[1]} is missing`); assert.ok(svg.length < 200_000, `${what} is ${svg.length} bytes`);
}
test('rests, weeks and skies', () => {
  const r = rests(days((i) => +!(i < 50 || (i >= 100 && i < 120) || (i >= 200 && i < 206)))); assert.equal(r.length, 1, 'the time before the first commit is not a rest'); assert.deepEqual([r[0].days, r[0].from, r[0].to], [20, '2026-04-07', '2026-04-26']); assert.ok(r[0].a < r[0].b && r[0].a > 0.2 && r[0].b < 0.4);
  assert.equal(rests(days((i) => +!(i >= 100 && i < 113))).length, 0); assert.equal(rests(days((i) => +!(i >= 100 && i < 113)), 10).length, 1); assert.equal(rests(days((i) => +(i < 300))).length, 1, 'a rest that is still going counts'); assert.deepEqual(rests(days(() => 0)), []);
  assert.deepEqual(weeks(days((i) => i, 15)), [21, 70, 14]); assert.deepEqual([3, 4, 7, 8, 15, 16, 19, 20, 23, 0, null].map(skyOf), ['night', 'dawn', 'dawn', 'day', 'day', 'dusk', 'dusk', 'night', 'night', 'night', 'day']);
});
test('every print is a sound picture, in both languages', () => {
  const odd = { ...PEOPLE, nasty: person('</title><script>x</script>', [[100, 140]], 3, 2), nothing: who(() => 0), brandNew: who(() => 1, 1), twoDays: who(() => 1, 2), oneDay: who((i) => +(i === 200)), daily: who(() => 900), noHours: person('nohours', [[50, 90]], null, 0), fleet: person('fleet', [], 12, 40), longName: person('a'.repeat(39), [[20, 40]], 9, 1) };
  for (const [k, D] of Object.entries(odd)) for (const L of [undefined, ja]) { const svg = drawPrint(D, { L }); wellFormed(svg, k); assert.doesNotMatch(svg.replace(/<title>[^<]*<\/title>/, ''), /<script/, k); }
  for (const [k, D] of Object.entries(PEOPLE)) for (const L of [undefined, ja]) assert.doesNotMatch(drawPrint(D, { L }), /<text/, `${k}: our own words are outlines`);
});
test('the print says what happened', () => {
  assert.match(drawPrint(PEOPLE['moss-fern']), /aria-label="A woodblock print of moss-fern's year: [\d,]+ contributions, 2 rests in the mist, 5 boats out, busiest at 18:00"/); assert.match(drawPrint(PEOPLE['night-owl']), /no mist this year/); assert.match(drawPrint(PEOPLE['moss-fern'], { L: ja }), /霧の中の休みが2つ/);
  assert.equal(drawPrint(PEOPLE['early-bird']), drawPrint(PEOPLE['early-bird']), 'the same year always makes the same print'); assert.notEqual(drawPrint(PEOPLE['early-bird'], { sky: 'night' }), drawPrint(PEOPLE['early-bird'])); assert.notEqual(drawPrint(PEOPLE['moss-fern'], { mist: 25 }), drawPrint(PEOPLE['moss-fern']));
  const boats = (s) => (s.match(/class="bt"/g) ?? []).length; assert.equal(boats(drawPrint(PEOPLE['moss-fern'])), 5); assert.equal(boats(drawPrint(person('fleet', [], 12, 40))), 6, 'never more than six boats'); assert.equal(boats(drawPrint(who(() => 1))), 0);
  assert.doesNotMatch(drawPrint(person('nohours', [], null, 1)), /busiest at/); assert.match(drawPrint(PEOPLE['octo-crafter'], { name: 'Octo & Co <3' }), /<svg/);
});
test('options', () => {
  const get = (o) => (k) => o[k]; assert.equal(options(get({})).mist, 14); assert.equal(options(get({ mist: '30', sky: 'dusk', lang: 'ja', timezone: 'Asia/Tokyo' })).L('a', 'b'), 'b');
  for (const bad of [{ mist: '3' }, { mist: 'x' }, { mist: '14.5' }, { mist: '91' }, { sky: 'noon' }, { sky: 'constructor' }, { lang: 'fr' }, { timezone: 'Mars/Olympus' }]) assert.throws(() => options(get(bad)), /mist|sky|lang|timezone/, JSON.stringify(bad));
});
