#!/usr/bin/env node
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { drawPrint } from './print.mjs';
import { digest } from './data.mjs';
import { gather } from './github.mjs';

const SKY = ['dawn', 'day', 'dusk', 'night'];
const HELP = `git-ukiyoe: a woodblock print of your year. The weeks are mountains, the rests are mist.

  node src/cli.mjs --user <login> [--out dist]

  --user      GitHub login (needs a token in GITHUB_TOKEN)
  --data      read days from a JSON file instead: [{"date":"2026-01-31","count":3}, ...]
  --name      the name written under the print (default: the login)
  --lang      en or ja
  --timezone  where you live, such as Asia/Tokyo. It decides the sky (default UTC)
  --sky       ${SKY.join(', ')} (default: from the hour you work most)
  --mist      how many quiet days in a row bring mist (7 to 90, default 14)
  --out       folder for the picture (default: dist)`;
/** Reads the options and refuses the ones that make no sense, so a typo does not pass quietly. */
export function options(get) {
  const mist = get('mist') ? Number(get('mist')) : 14, sky = get('sky') || undefined, lang = get('lang') || 'en', tz = get('timezone') || 'UTC';
  if (!Number.isInteger(mist) || mist < 7 || mist > 90) throw new Error(`mist must be a whole number from 7 to 90, not "${get('mist')}"`);
  if (sky && !SKY.includes(sky)) throw new Error(`unknown sky "${sky}". Choose from: ${SKY.join(', ')}`);
  if (!['en', 'ja'].includes(lang)) throw new Error(`lang must be en or ja, not "${lang}"`);
  try { new Intl.DateTimeFormat('en', { timeZone: tz }); } catch { throw new Error(`unknown timezone "${tz}". Use a name such as Asia/Tokyo`); }
  return { mist, sky, tz, name: get('name') || undefined, L: (en, ja) => (lang === 'ja' ? ja : en) };
}
async function main() {
  const e = process.env, arg = (k) => { const i = process.argv.indexOf('--' + k); return (i > 0 ? process.argv[i + 1] : undefined) || e['UKIYOE_' + k.toUpperCase()] || undefined; };
  if (process.argv.includes('--help')) return console.log(HELP);
  const user = arg('user'), file = arg('data'), token = e.GITHUB_TOKEN, out = arg('out') || 'dist', opt = options(arg);
  if (!file && !(user && token)) throw new Error('give --user and a token in GITHUB_TOKEN, or --data <file>. See --help.');
  const D = file ? digest({ user: user || 'you', days: JSON.parse(readFileSync(file, 'utf8')) }) : await gather(user, token, opt.tz), svg = drawPrint(D, opt);
  mkdirSync(out, { recursive: true }); writeFileSync(join(out, 'ukiyoe.svg'), svg); console.log(`${join(out, 'ukiyoe.svg')}  ${Math.round(svg.length / 1024)} KB`);
}
if (process.argv[1]?.endsWith('cli.mjs')) main().catch((err) => { console.error('git-ukiyoe: ' + err.message); process.exit(1); });
