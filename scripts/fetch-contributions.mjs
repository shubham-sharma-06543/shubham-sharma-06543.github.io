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

  const contribOut = {
    username,
    source: 'github-graphql-actions',
    generatedAt: new Date().toISOString(),
    totalContributions: calendar.totalContributions,
    stats: {
      publicRepos: user.publicRepos?.totalCount ?? null,
      privateRepos: user.repositories?.totalCount ?? null,
      restrictedContributions: col.restrictedContributionsCount ?? 0,
      commitContributions: col.totalCommitContributions ?? 0,
      pullRequestContributions: col.totalPullRequestContributions ?? 0,
      issueContributions: col.totalIssueContributions ?? 0,
      repositoryContributions: col.totalRepositoryContributions ?? 0
    },
    weeks: calendar.weeks.map((week) => ({
      contributionDays: week.contributionDays.map((day) => ({
        date: day.date,
        contributionCount: day.contributionCount,
        level: levelMap[day.contributionLevel] ?? 0
      }))
    }))
  };

  const [profile, reposRaw, prsSearch, eventsRaw] = await Promise.all([
    fetchRest(`https://api.github.com/users/${username}`),
    fetchRest(`https://api.github.com/users/${username}/repos?per_page=100&sort=pushed`),
    fetchRest(`https://api.github.com/search/issues?q=author:${username}+type:pr+is:public&sort=created&order=desc&per_page=30`),
    fetchRest(`https://api.github.com/users/${username}/events/public?per_page=30`)
  ]);

  const langTotals = {};
  for (const repo of reposRaw) {
    if (!repo.fork && repo.languages_url) {
      try {
        const langObj = await fetchRest(repo.languages_url);
        for (const [k, v] of Object.entries(langObj)) {
          langTotals[k] = (langTotals[k] || 0) + Number(v || 0);
        }
      } catch (e) {
      }
    }
  }

  const snapshotOut = {
    generatedAt: new Date().toISOString(),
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
    prs: (prsSearch.items || []).map((pr) => ({
      title: pr.title,
      repository_url: pr.repository_url,
      state: pr.state,
      created_at: pr.created_at,
      html_url: pr.html_url,
      pull_request: { merged_at: pr.pull_request?.merged_at || null }
    })),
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
  console.log(`Updated contributions.json (${contribOut.totalContributions}) & github-fallback.json (${snapshotOut.repos.length} repos).`);
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
