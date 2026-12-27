/** Turns raw GitHub facts into the numbers the print is made from. */
export function digest(raw) {
  const days = [...raw.days].sort((a, b) => (a.date < b.date ? -1 : 1)), now = raw.now ?? new Date().toISOString();
  if (!days.length) throw new Error('no days to make a print from');
  const total = days.reduce((a, d) => a + d.count, 0), best = days.reduce((a, d) => (d.count > a.count ? d : a), days[0]);
  let run = 0, longest = 0, quiet = 0, silence = 0, seen = false;
  for (const d of days) { if (d.count) { run++; longest = Math.max(longest, run); if (seen) silence = Math.max(silence, quiet); quiet = 0; seen = true; } else { run = 0; quiet++; } }
  if (seen) silence = Math.max(silence, quiet);
  // Today may still be empty without breaking the streak.
  let streak = 0; for (let i = days.length - 1; i >= 0; i--) { if (days[i].count) streak++; else if (i !== days.length - 1) break; }
  const months = []; for (const d of days) { const k = d.date.slice(0, 7), m = months.at(-1); if (m?.key === k) { m.count += d.count; m.days++; } else months.push({ key: k, m: +d.date.slice(5, 7), count: d.count, days: 1 }); }
  if (months.length > 12 && months[0].m === months.at(-1).m) months.shift(); // a year touches the same month twice
  const weekend = days.filter((d) => [0, 6].includes(new Date(d.date + 'T00:00:00Z').getUTCDay())).reduce((a, d) => a + d.count, 0) / (total || 1);
  const repos = (raw.repos ?? []).map((r) => ({ ...r, idle: Math.max(0, Math.floor((Date.parse(now) - Date.parse(r.pushed)) / 864e5)) })).sort((a, b) => a.idle - b.idle);
  const hours = raw.hours ?? Array(24).fill(0), acts = hours.reduce((a, b) => a + b, 0), langs = {};
  for (const r of repos) if (r.lang) langs[r.lang] = (langs[r.lang] ?? 0) + 1;
  const messages = raw.messages ?? [], bytes = {};
  for (const r of repos) for (const [l, v] of r.langs?.length ? r.langs : r.lang ? [[r.lang, 1]] : []) bytes[l] = (bytes[l] ?? 0) + v;
  const mix = Object.entries(bytes).sort((a, b) => b[1] - a[1]);
  return { user: raw.user, now, today: raw.today ?? now.slice(0, 10), days, total, best, longest, streak, silence, months, weekend, repos, hours, acts, night: acts ? hours.slice(0, 5).reduce((a, b) => a + b, 0) / acts : 0, peak: acts ? hours.indexOf(Math.max(...hours)) : null,
    langs: Object.entries(langs).sort((a, b) => b[1] - a[1]).map(([l]) => l), stars: repos.reduce((a, r) => a + r.stars, 0), commit: raw.commit ?? null, star: raw.star ?? null, bedtime: raw.bedtime ?? null, messages, readmeImages: raw.readmeImages ?? null, active: days.filter((d) => d.count).length, metro: raw.metro ?? null, mix, commits: raw.commits ?? [] };
}
/** Hour of day and calendar day where the user lives. */
export function local(iso, tz) {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-CA', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date(iso)).map((q) => [q.type, q.value]));
  return { date: `${p.year}-${p.month}-${p.day}`, hour: +p.hour, minute: +p.minute };
}
/** The start of the last gap of five hours or more, if it begins at night, is a fair guess at bedtime. */
export function guessBedtime(times, tz) {
  const t = [...times].sort().reverse();
  for (let i = 1; i < t.length; i++) { const gap = (Date.parse(t[i - 1]) - Date.parse(t[i])) / 36e5; const l = local(t[i], tz); if (gap >= 5 && gap <= 16 && (l.hour >= 20 || l.hour < 9)) return `${String(l.hour).padStart(2, '0')}:${String(l.minute).padStart(2, '0')}`; }
  return null;
}
export const RISKY = /\b(fix|fixes|fixed|revert|oops|typo|hotfix|bug)\b|修正|直し|戻す/i;
export const LAZY = /\b(wip|tmp|temp|update|updates|misc|stuff|test|minor)\b|とりあえず|仮|更新/i;
/** When and how the commits were written. */
export function habits(commits, tz) { const hours = Array(24).fill(0); for (const c of commits) hours[local(c.at, tz).hour]++; return { hours, messages: commits.map((c) => c.message), bedtime: commits.length > 8 ? guessBedtime(commits.map((c) => c.at), tz) : null }; }
