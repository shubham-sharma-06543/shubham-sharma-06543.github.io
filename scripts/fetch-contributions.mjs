import fs from 'node:fs';
import path from 'node:path';

const username = process.env.GITHUB_USERNAME || 'shubham-sharma-06543';
const token = process.env.GH_PROFILE_TOKEN || process.env.GITHUB_TOKEN;

if (!token) {
  console.error('GITHUB_TOKEN or GH_PROFILE_TOKEN environment variable is required.');
  process.exit(1);
}

const query = `
  query($login: String!) {
    user(login: $login) {
      repositories(privacy: PRIVATE) {
        totalCount
      }
      publicRepos: repositories(privacy: PUBLIC) {
        totalCount
      }
      contributionsCollection {
        restrictedContributionsCount
        totalCommitContributions
        totalPullRequestContributions
        totalIssueContributions
        totalRepositoryContributions
        contributionCalendar {
          totalContributions
          weeks {
            contributionDays {
              date
              contributionCount
              contributionLevel
            }
          }
        }
      }
    }
  }
`;

const levelMap = {
  NONE: 0,
  FIRST_QUARTILE: 1,
  SECOND_QUARTILE: 2,
  THIRD_QUARTILE: 3,
  FOURTH_QUARTILE: 4
};

const apiHeaders = {
  Authorization: `Bearer ${token}`,
  Accept: 'application/vnd.github+json',
  'User-Agent': 'shubham-portfolio-sync'
};

async function fetchRest(url) {
  const res = await fetch(url, { headers: apiHeaders });
  if (!res.ok) {
    throw new Error(`REST ${url} failed with ${res.status}`);
  }
  return res.json();
}

async function fetchRestSafe(url, fallback) {
  try {
    return await fetchRest(url);
  } catch (e) {
    return fallback;
  }
}

function decodeBase64Utf8(b64) {
  try {
    return Buffer.from(String(b64 || ''), 'base64').toString('utf8');
  } catch (e) {
    return '';
  }
}

function computeInsights(weeks, prs) {
  const days = [];
  for (const w of weeks) {
    for (const d of w.contributionDays || []) {
      days.push(d);
    }
  }

  let longestStreak = 0;
  let running = 0;
  const weekdayTotals = [0, 0, 0, 0, 0, 0, 0];

  for (const d of days) {
    const count = Number(d.contributionCount || 0);
    if (count > 0) {
      running += 1;
      if (running > longestStreak) longestStreak = running;
      const dt = new Date(`${d.date}T00:00:00Z`);
      if (!Number.isNaN(dt.getTime())) {
        weekdayTotals[dt.getUTCDay()] += count;
      }
    } else {
      running = 0;
    }
  }

  let currentStreak = 0;
  for (let i = days.length - 1; i >= 0; i -= 1) {
    const count = Number(days[i].contributionCount || 0);
    if (count > 0) {
      currentStreak += 1;
    } else if (i < days.length - 1) {
      break;
    }
  }

  const weekdayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  let bestDayIdx = 0;
  for (let i = 1; i < 7; i += 1) {
    if (weekdayTotals[i] > weekdayTotals[bestDayIdx]) bestDayIdx = i;
  }

  const externalRepos = new Set();
  let mergedPrs = 0;
  for (const pr of prs) {
    if (pr.pull_request?.merged_at) mergedPrs += 1;
    const repoName = (pr.repository_url || '').split('/repos/')[1] || '';
    if (repoName && !repoName.toLowerCase().startsWith(`${username.toLowerCase()}/`)) {
      externalRepos.add(repoName);
    }
  }

  return {
    currentStreak,
    longestStreak,
    mostActiveWeekday: weekdayNames[bestDayIdx],
    mergedPrs,
    externalReposCount: externalRepos.size
  };
}

async function run() {
  const gqlRes = await fetch('https://api.github.com/graphql', {
    method: 'POST',
    headers: {
      ...apiHeaders,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ query, variables: { login: username } })
  });

  if (!gqlRes.ok) {
    throw new Error(`GitHub GraphQL failed with status ${gqlRes.status}`);
  }

  const payload = await gqlRes.json();
  if (payload.errors?.length) {
    throw new Error(payload.errors.map((e) => e.message).join('; '));
  }

  const user = payload.data?.user;
  const col = user?.contributionsCollection;
  const calendar = col?.contributionCalendar;
  if (!calendar) {
    throw new Error('Contribution calendar missing from response.');
  }

  const weeks = calendar.weeks.map((week) => ({
    contributionDays: week.contributionDays.map((day) => ({
      date: day.date,
      contributionCount: day.contributionCount,
      level: levelMap[day.contributionLevel] ?? 0
    }))
  }));

  const [profile, reposRaw, prsSearch, eventsRaw, gistsRaw] = await Promise.all([
    fetchRest(`https://api.github.com/users/${username}`),
    fetchRest(`https://api.github.com/users/${username}/repos?per_page=100&sort=pushed`),
    fetchRest(`https://api.github.com/search/issues?q=author:${username}+type:pr+is:public&sort=created&order=desc&per_page=30`),
    fetchRest(`https://api.github.com/users/${username}/events/public?per_page=30`),
    fetchRestSafe(`https://api.github.com/users/${username}/gists?per_page=10`, [])
  ]);

  const langTotals = {};
  const repoDetails = {};

  for (const repo of reposRaw) {
    if (!repo.fork && repo.languages_url) {
      const langObj = await fetchRestSafe(repo.languages_url, {});
      for (const [k, v] of Object.entries(langObj || {})) {
        langTotals[k] = (langTotals[k] || 0) + Number(v || 0);
      }
    }

    if (repo.name !== username) {
      const base = `https://api.github.com/repos/${username}/${encodeURIComponent(repo.name)}`;
      const [commits, readmeObj, releases] = await Promise.all([
        fetchRestSafe(`${base}/commits?per_page=5`, []),
        fetchRestSafe(`${base}/readme`, null),
        fetchRestSafe(`${base}/releases?per_page=2`, [])
      ]);

      repoDetails[repo.name] = {
        commits: Array.isArray(commits)
          ? commits.map((c) => ({
              sha: (c.sha || '').slice(0, 7),
              message: (c.commit?.message || '').split('\n')[0],
              date: c.commit?.author?.date || ''
            }))
          : [],
        readme: readmeObj?.content ? decodeBase64Utf8(readmeObj.content).slice(0, 1500) : '',
        releases: Array.isArray(releases)
          ? releases.map((rel) => ({
              tag_name: rel.tag_name || rel.name || 'Release',
              html_url: rel.html_url
            }))
          : []
      };
    }
  }

  const prsList = (prsSearch.items || []).map((pr) => ({
    title: pr.title,
    repository_url: pr.repository_url,
    state: pr.state,
    created_at: pr.created_at,
    html_url: pr.html_url,
    pull_request: { merged_at: pr.pull_request?.merged_at || null }
  }));

  const insights = computeInsights(weeks, prsList);
  const nowIso = new Date().toISOString();

  const contribOut = {
    username,
    source: 'github-graphql-actions',
    generatedAt: nowIso,
    totalContributions: calendar.totalContributions,
    insights,
    stats: {
      publicRepos: user.publicRepos?.totalCount ?? null,
      privateRepos: user.repositories?.totalCount ?? null,
      restrictedContributions: col.restrictedContributionsCount ?? 0,
      commitContributions: col.totalCommitContributions ?? 0,
      pullRequestContributions: col.totalPullRequestContributions ?? 0,
      issueContributions: col.totalIssueContributions ?? 0,
      repositoryContributions: col.totalRepositoryContributions ?? 0
    },
    weeks
  };

  const snapshotOut = {
    generatedAt: nowIso,
    profile: {
      login: profile.login,
      name: profile.name,
      avatar_url: profile.avatar_url,
      public_repos: profile.public_repos,
      followers: profile.followers,
      following: profile.following,
      bio: profile.bio,
      location: profile.location,
      html_url: profile.html_url
    },
    insights,
    languages: langTotals,
    repos: reposRaw.map((r) => ({
      name: r.name,
      description: r.description,
      language: r.language,
      languages_url: r.languages_url,
      topics: Array.isArray(r.topics) ? r.topics : [],
      stargazers_count: r.stargazers_count,
      forks_count: r.forks_count,
      pushed_at: r.pushed_at,
      html_url: r.html_url,
      homepage: r.homepage,
      fork: r.fork
    })),
    repoDetails,
    gists: Array.isArray(gistsRaw)
      ? gistsRaw.map((g) => ({
          id: g.id,
          description: g.description || Object.keys(g.files || {})[0] || 'Code Snippet',
          html_url: g.html_url,
          updated_at: g.updated_at,
          files: Object.keys(g.files || {})
        }))
      : [],
    prs: prsList,
    events: (eventsRaw || []).slice(0, 25).map((ev) => ({
      id: ev.id,
      type: ev.type,
      created_at: ev.created_at,
      repo: { name: ev.repo?.name || '' },
      payload: {
        action: ev.payload?.action || null,
        ref_type: ev.payload?.ref_type || null,
        ref: ev.payload?.ref || null,
        size: ev.payload?.size || null
      }
    }))
  };

  const dataDir = path.resolve(process.cwd(), 'assets/data');
  fs.mkdirSync(dataDir, { recursive: true });
  fs.writeFileSync(path.join(dataDir, 'contributions.json'), `${JSON.stringify(contribOut, null, 2)}\n`, 'utf8');
  fs.writeFileSync(path.join(dataDir, 'github-fallback.json'), `${JSON.stringify(snapshotOut, null, 2)}\n`, 'utf8');

  const today = nowIso.slice(0, 10);
  const sitemapPath = path.resolve(process.cwd(), 'sitemap.xml');
  const urls = [
    'https://shubham-sharma-06543.github.io/',
    'https://shubham-sharma-06543.github.io/arsd-campus/',
    'https://shubham-sharma-06543.github.io/work.html',
    'https://shubham-sharma-06543.github.io/about.html',
    'https://shubham-sharma-06543.github.io/certificates.html',
    'https://shubham-sharma-06543.github.io/contact.html'
  ];
  const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls
    .map((u) => `  <url><loc>${u}</loc><lastmod>${today}</lastmod></url>`)
    .join('\n')}\n</urlset>\n`;
  fs.writeFileSync(sitemapPath, sitemapXml, 'utf8');

  console.log(`Synced contributions (${contribOut.totalContributions}), repos (${snapshotOut.repos.length}), details (${Object.keys(repoDetails).length}), gists (${snapshotOut.gists.length}).`);
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
