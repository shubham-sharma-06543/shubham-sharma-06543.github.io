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

async function run() {
  const response = await fetch('https://api.github.com/graphql', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
      'User-Agent': 'shubham-portfolio-sync'
    },
    body: JSON.stringify({ query, variables: { login: username } })
  });

  if (!response.ok) {
    throw new Error(`GitHub GraphQL failed with status ${response.status}`);
  }

  const payload = await response.json();
  if (payload.errors?.length) {
    throw new Error(payload.errors.map((e) => e.message).join('; '));
  }

  const user = payload.data?.user;
  const col = user?.contributionsCollection;
  const calendar = col?.contributionCalendar;
  if (!calendar) {
    throw new Error('Contribution calendar missing from response.');
  }

  const output = {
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

  const outPath = path.resolve(process.cwd(), 'assets/data/contributions.json');
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, `${JSON.stringify(output, null, 2)}\n`, 'utf8');
  console.log(`Updated ${outPath} (${output.totalContributions} total, ${output.stats.restrictedContributions} private).`);
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
