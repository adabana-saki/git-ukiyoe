/** Reads one year of public contributions, and when the latest public commits were made. Nothing private. */
import { digest, habits } from './data.mjs';
const post = async (token, query, variables, endpoint = process.env.GITHUB_GRAPHQL_URL || 'https://api.github.com/graphql') => {
  const res = await fetch(endpoint, { method: 'POST', headers: { authorization: `bearer ${token}`, 'content-type': 'application/json', 'user-agent': 'git-ukiyoe' }, body: JSON.stringify({ query, variables }) });
  if (!res.ok) throw new Error(`GitHub answered ${res.status}. Is the token valid?`);
  const { data, errors } = await res.json(); if (!data?.user) throw new Error(errors?.[0]?.message ?? `there is no GitHub user called "${variables.u}"`); return data;
};
export async function gather(user, token, tz = 'UTC') {
  const { user: u } = await post(token, 'query($u:String!){user(login:$u){id login contributionsCollection{contributionCalendar{weeks{contributionDays{date contributionCount}}}} repositories(first:100,ownerAffiliations:OWNER,privacy:PUBLIC,isFork:false,orderBy:{field:PUSHED_AT,direction:DESC}){nodes{name isPrivate pushedAt createdAt primaryLanguage{name}}}}}', { u: user });
  const nodes = u.repositories.nodes.filter((r) => !r.isPrivate), commits = [];
  if (nodes.length) {
    const top = nodes.slice(0, 6), more = await post(token, `query($u:String!,$id:ID!){user(login:$u){id} ${top.map((r, i) => `c${i}:repository(owner:$u,name:${JSON.stringify(r.name)}){defaultBranchRef{target{... on Commit{history(first:50,author:{id:$id}){nodes{committedDate}}}}}}`).join(' ')}}`, { u: u.login, id: u.id }).catch(() => ({}));
    top.forEach((r, i) => { for (const c of more[`c${i}`]?.defaultBranchRef?.target?.history?.nodes ?? []) commits.push({ message: '', repo: r.name, at: c.committedDate }); });
  }
  return digest({ user: u.login, now: new Date().toISOString(), days: u.contributionsCollection.contributionCalendar.weeks.flatMap((w) => w.contributionDays.map((d) => ({ date: d.date, count: d.contributionCount }))), repos: nodes.map((r) => ({ name: r.name, stars: 0, pushed: r.pushedAt, created: r.createdAt, lang: r.primaryLanguage?.name ?? null })), hours: habits(commits, tz).hours });
}
