(function () {
  const USERNAME = 'shubham-sharma-06543';
  const CACHE_KEY = 'shubham_gh_cache_v3';
  const RATELIMIT_KEY = 'shubham_gh_ratelimit_until';
  const CACHE_TTL_MS = 15 * 60 * 1000;
  const SNAPSHOT_FRESH_MS = 12 * 60 * 60 * 1000;

  const LANG_COLORS = {
    JavaScript: '#f1e05a',
    TypeScript: '#3178c6',
    Python: '#3572A5',
    PHP: '#4F5D95',
    HTML: '#e34c26',
    CSS: '#563d7c',
    'C++': '#f34b7d',
    C: '#555555',
    Rust: '#dea584',
    Go: '#00ADD8',
    Shell: '#89e051',
    Java: '#b07219'
  };

  const FALLBACK_INLINE = {
    profile: {
      login: 'shubham-sharma-06543',
      name: 'Shubham Sharma',
      avatar_url: 'https://avatars.githubusercontent.com/u/166599656?v=4',
      public_repos: 6,
      followers: 6,
      following: 4,
      bio: 'Student & Programmer | Building things, learning every day.',
      location: 'India',
      html_url: 'https://github.com/shubham-sharma-06543'
    },
    languages: {
      HTML: 54000,
      JavaScript: 32000,
      CSS: 24000,
      Python: 19000
    },
    repos: [
      {
        name: 'storemate',
        description: 'An accessible, terminal-based retail POS & inventory management system built with Python and MySQL, featuring cart billing, automated GST, and sales analytics.',
        language: 'Python',
        topics: [],
        stargazers_count: 0,
        forks_count: 0,
        pushed_at: '2026-10-14T03:09:45Z',
        html_url: 'https://github.com/shubham-sharma-06543/storemate',
        homepage: null,
        fork: false
      },
      {
        name: 'file-transfer-system',
        description: 'A file transfer system built with Python and Flask that allows users to send files over the internet using secure link-based uploads.',
        language: 'HTML',
        topics: [],
        stargazers_count: 0,
        forks_count: 0,
        pushed_at: '2026-05-02T08:54:32Z',
        html_url: 'https://github.com/shubham-sharma-06543/file-transfer-system',
        homepage: null,
        fork: false
      },
      {
        name: 'whatSnap',
        description: 'A native, blazing fast, whatsapp client for windows.',
        language: null,
        topics: [],
        stargazers_count: 0,
        forks_count: 0,
        pushed_at: '2026-12-03T06:35:46Z',
        html_url: 'https://github.com/shubham-sharma-06543/whatSnap',
        homepage: null,
        fork: true
      },
      {
        name: 'evvdroid',
        description: 'Eloquence text-to-speech engine for Android and Wear OS, built on openevv',
        language: null,
        topics: [],
        stargazers_count: 0,
        forks_count: 0,
        pushed_at: '2026-10-12T16:13:21Z',
        html_url: 'https://github.com/shubham-sharma-06543/evvdroid',
        homepage: null,
        fork: true
      }
    ],
    prs: [],
    events: []
  };

  function escapeHtml(value) {
    return String(value ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatDateShort(iso) {
    if (!iso) return 'Unknown date';
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return 'Unknown date';
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  }

  function formatRelative(iso) {
    if (!iso) return '';
    const d = new Date(iso);
    const diffMs = Date.now() - d.getTime();
    const mins = Math.floor(diffMs / 60000);
    if (mins < 1) return 'Just now';
    if (mins < 60) return mins + 'm ago';
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return hrs + 'h ago';
    const days = Math.floor(hrs / 24);
    if (days < 30) return days + 'd ago';
    return formatDateShort(iso);
  }

  function isValidHttpUrl(str) {
    if (!str || typeof str !== 'string') return false;
    const trimmed = str.trim();
    if (!trimmed) return false;
    try {
      const normalized = /^https?:\/\//i.test(trimmed) ? trimmed : 'https://' + trimmed;
      const u = new URL(normalized);
      return u.protocol === 'http:' || u.protocol === 'https:';
    } catch (e) {
      return false;
    }
  }

  function normalizeUrl(str) {
    const trimmed = str.trim();
    return /^https?:\/\//i.test(trimmed) ? trimmed : 'https://' + trimmed;
  }

  function readCache() {
    try {
      const raw = localStorage.getItem(CACHE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (!parsed || !parsed.timestamp || !parsed.data) return null;
      if (Date.now() - parsed.timestamp > CACHE_TTL_MS) return null;
      return parsed.data;
    } catch (e) {
      return null;
    }
  }

  function writeCache(data) {
    try {
      localStorage.setItem(CACHE_KEY, JSON.stringify({ timestamp: Date.now(), data: data }));
    } catch (e) {
    }
  }

  function isRateLimited() {
    try {
      const until = Number(localStorage.getItem(RATELIMIT_KEY) || 0);
      return until > Date.now();
    } catch (e) {
      return false;
    }
  }

  function markRateLimited() {
    try {
      localStorage.setItem(RATELIMIT_KEY, String(Date.now() + 30 * 60 * 1000));
    } catch (e) {
    }
  }

  function isFreshIso(iso, maxAgeMs) {
    if (!iso) return false;
    const t = Date.parse(iso);
    return !Number.isNaN(t) && (Date.now() - t) < maxAgeMs;
  }

  async function fetchJson(url) {
    const opts = { headers: { Accept: 'application/vnd.github+json' } };
    if (typeof AbortSignal !== 'undefined' && typeof AbortSignal.timeout === 'function') {
      opts.signal = AbortSignal.timeout(8000);
    }
    const res = await fetch(url, opts);
    if (res.status === 403 || res.status === 429) {
      markRateLimited();
    }
    if (!res.ok) throw new Error('HTTP ' + res.status);
    return res.json();
  }

  async function loadFallbackSnapshot() {
    try {
      const res = await fetch('assets/data/github-fallback.json');
      if (res.ok) return await res.json();
    } catch (e) {
    }
    return null;
  }

  async function fetchLanguagesMap(repos) {
    const totals = {};
    const originals = (repos || []).filter(function (r) { return !r.fork && r.languages_url; }).slice(0, 12);
    await Promise.all(originals.map(async function (repo) {
      try {
        const langObj = await fetchJson(repo.languages_url);
        Object.keys(langObj || {}).forEach(function (key) {
          totals[key] = (totals[key] || 0) + Number(langObj[key] || 0);
        });
      } catch (e) {
      }
    }));
    return totals;
  }

  async function fetchLiveBundle(forceRefresh) {
    if (!forceRefresh) {
      const cached = readCache();
      if (cached) return { data: cached, source: 'cached' };
    }

    const snapshot = await loadFallbackSnapshot();
    if (!forceRefresh && snapshot && isFreshIso(snapshot.generatedAt, SNAPSHOT_FRESH_MS)) {
      writeCache(snapshot);
      return { data: snapshot, source: 'synced' };
    }

    if (isRateLimited()) {
      return { data: snapshot || FALLBACK_INLINE, source: 'snapshot' };
    }

    try {
      const results = await Promise.all([
        fetchJson('https://api.github.com/users/' + USERNAME),
        fetchJson('https://api.github.com/users/' + USERNAME + '/repos?per_page=100&sort=pushed'),
        fetchJson('https://api.github.com/search/issues?q=author:' + USERNAME + '+type:pr+is:public&sort=created&order=desc&per_page=30'),
        fetchJson('https://api.github.com/users/' + USERNAME + '/events/public?per_page=30')
      ]);

      const repos = Array.isArray(results[1]) ? results[1] : [];
      const languages = await fetchLanguagesMap(repos);

      const data = {
        profile: results[0],
        repos: repos,
        prs: Array.isArray(results[2]?.items) ? results[2].items : [],
        events: Array.isArray(results[3]) ? results[3] : [],
        languages: Object.keys(languages).length ? languages : (snapshot?.languages || FALLBACK_INLINE.languages)
      };
      writeCache(data);
      return { data: data, source: 'live' };
    } catch (err) {
      return { data: snapshot || FALLBACK_INLINE, source: 'snapshot' };
    }
  }

  function convertJogruberToWeeks(payload) {
    const list = Array.isArray(payload?.contributions) ? payload.contributions : [];
    const weeks = [];
    for (let i = 0; i < list.length; i += 7) {
      const slice = list.slice(i, i + 7);
      weeks.push({
        contributionDays: slice.map(function (d) {
          return {
            date: d.date,
            contributionCount: Number(d.count || 0),
            level: Number(d.level || 0)
          };
        })
      });
    }
    return {
      username: USERNAME,
      source: 'github-live-calendar',
      totalContributions: Number(payload?.total?.lastYear || 0),
      stats: null,
      weeks: weeks
    };
  }

  async function fetchContributionCalendar(events, prs, forceRefresh) {
    let localCal = null;
    try {
      const res = await fetch('assets/data/contributions.json');
      if (res.ok) localCal = await res.json();
    } catch (e) {
    }

    if (!forceRefresh && localCal && Array.isArray(localCal.weeks) && isFreshIso(localCal.generatedAt, SNAPSHOT_FRESH_MS)) {
      return localCal;
    }

    try {
      const liveRes = await fetch('https://github-contributions-api.jogruber.de/v4/' + USERNAME + '?y=last');
      if (liveRes.ok) {
        const livePayload = await liveRes.json();
        const cal = convertJogruberToWeeks(livePayload);
        if (localCal && localCal.stats) {
          cal.stats = localCal.stats;
        }
        return cal;
      }
    } catch (e) {
    }

    if (localCal && Array.isArray(localCal.weeks)) {
      return localCal;
    }

    return buildGeneratedCalendar(events, prs);
  }

  function levelFromCount(c) {
    if (c <= 0) return 0;
    if (c <= 2) return 1;
    if (c <= 5) return 2;
    if (c <= 9) return 3;
    return 4;
  }

  function buildGeneratedCalendar(events, prs) {
    const map = {};
    (prs || []).forEach(function (pr) {
      const key = (pr.created_at || '').slice(0, 10);
      if (key) map[key] = (map[key] || 0) + 2;
    });
    (events || []).forEach(function (ev) {
      const key = (ev.created_at || '').slice(0, 10);
      if (key) map[key] = (map[key] || 0) + 1;
    });

    const end = new Date();
    const start = new Date(end);
    start.setDate(start.getDate() - 364);
    while (start.getDay() !== 0) start.setDate(start.getDate() - 1);

    const weeks = [];
    let total = 0;
    const cursor = new Date(start);
    while (cursor <= end) {
      const days = [];
      for (let i = 0; i < 7; i += 1) {
        if (cursor <= end) {
          const iso = cursor.toISOString().slice(0, 10);
          const count = map[iso] || 0;
          total += count;
          days.push({ date: iso, contributionCount: count, level: levelFromCount(count) });
        }
        cursor.setDate(cursor.getDate() + 1);
      }
      weeks.push({ contributionDays: days });
    }

    return {
      username: USERNAME,
      source: 'live-events-fallback',
      totalContributions: total,
      stats: null,
      weeks: weeks
    };
  }

  function computeCalendarMetrics(calendar) {
    const days = [];
    (calendar.weeks || []).forEach(function (w) {
      (w.contributionDays || []).forEach(function (d) {
        days.push(d);
      });
    });

    let bestDay = { date: '', contributionCount: 0 };
    let currentStreak = 0;
    let longestStreak = 0;
    let activeDays = 0;

    days.forEach(function (d) {
      if (d.contributionCount > 0) {
        activeDays += 1;
        currentStreak += 1;
        if (currentStreak > longestStreak) longestStreak = currentStreak;
        if (d.contributionCount >= bestDay.contributionCount) bestDay = d;
      } else {
        currentStreak = 0;
      }
    });

    return {
      total: Number(calendar.totalContributions || 0),
      activeDays: activeDays,
      longestStreak: longestStreak,
      bestDay: bestDay
    };
  }

  function renderProfile(profile, source, calendar, prs) {
    const containers = document.querySelectorAll('[data-gh-profile]');
    if (!containers.length || !profile) return;

    const portraitSrc = 'assets/images/my_photo.jpg';
    const portraitAlt = 'Portrait of Shubham Sharma, full-stack web developer and website designer, wearing a dark purple button-up shirt against a warm brown studio backdrop.';
    const name = escapeHtml(profile.name || profile.login || 'Shubham Sharma');
    const login = escapeHtml(profile.login || USERNAME);
    const bio = escapeHtml(profile.bio || 'Full-stack web developer building fast websites and web apps.');
    const url = escapeHtml(profile.html_url || 'https://github.com/' + USERNAME);
    const reposCount = Number(profile.public_repos ?? 0);
    const followers = Number(profile.followers ?? 0);
    const totalContribs = calendar ? Number(calendar.totalContributions || 0) : null;
    const mergedCount = Array.isArray(prs) ? prs.filter(function (p) { return getPrStatus(p) === 'merged'; }).length : null;
    const privRepos = calendar?.stats?.privateRepos;
    const privContribs = calendar?.stats?.restrictedContributions;

    const privateLine = (privRepos !== null && privRepos !== undefined) || (privContribs !== null && privContribs !== undefined)
      ? '<div class="tag-row">' +
          (privRepos !== null && privRepos !== undefined ? '<span class="pill mono">Private Repos: ' + Number(privRepos) + '</span>' : '') +
          (privContribs !== null && privContribs !== undefined ? '<span class="pill mono">Private Contributions: ' + Number(privContribs) + '</span>' : '') +
        '</div>'
      : '';

    containers.forEach(function (el) {
      el.innerHTML =
        '<div class="panel-bar">' +
          '<span class="panel-dots" aria-hidden="true"><span></span><span></span><span></span></span>' +
          '<span>github.com/' + login + '</span>' +
        '</div>' +
        '<div class="panel-body">' +
          '<div class="portrait-stage">' +
            '<div class="portrait-frame">' +
              '<img class="portrait-img" src="' + portraitSrc + '" alt="' + escapeHtml(portraitAlt) + '" loading="eager">' +
              '<span class="portrait-chip"><span class="status-dot" aria-hidden="true"></span><span>Open to Work</span></span>' +
            '</div>' +
            '<div>' +
              '<h3>' + name + '</h3>' +
              '<a class="mono muted" style="font-size:0.84rem;" href="' + url + '" target="_blank" rel="noopener noreferrer">@' + login + '</a>' +
              '<p class="muted" style="font-size:0.9rem;margin-top:6px;">' + bio + '</p>' +
            '</div>' +
          '</div>' +
          '<div class="telemetry-strip">' +
            '<div class="telemetry-cell"><span class="telemetry-num">' + (totalContribs !== null ? totalContribs : reposCount) + '</span><span class="telemetry-label">' + (totalContribs !== null ? 'Contributions' : 'Public Repos') + '</span></div>' +
            '<div class="telemetry-cell"><span class="telemetry-num">' + reposCount + '</span><span class="telemetry-label">Public Repos</span></div>' +
            '<div class="telemetry-cell"><span class="telemetry-num">' + (mergedCount !== null ? mergedCount : followers) + '</span><span class="telemetry-label">' + (mergedCount !== null ? 'Merged PRs' : 'Followers') + '</span></div>' +
          '</div>' +
          privateLine +
          '<div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;">' +
            '<a class="btn btn-secondary btn-sm" href="' + url + '" target="_blank" rel="noopener noreferrer">Open GitHub Profile</a>' +
            '<span class="pill pill-accent mono">' + (source === 'live' ? 'Live GitHub API' : source === 'synced' ? 'Auto-Synced' : source === 'cached' ? 'Live Cached' : 'Synced Snapshot') + '</span>' +
          '</div>' +
        '</div>';
    });
  }

  function renderVelocityChart(calendar, containerEl) {
    if (!containerEl || !calendar || !Array.isArray(calendar.weeks)) return;
    const recentWeeks = calendar.weeks.slice(-16);
    const weeklyTotals = recentWeeks.map(function (w) {
      const sum = (w.contributionDays || []).reduce(function (acc, d) { return acc + Number(d.contributionCount || 0); }, 0);
      const label = w.contributionDays && w.contributionDays[0] ? w.contributionDays[0].date : '';
      return { sum: sum, label: label };
    });

    const maxVal = Math.max(4, Math.max.apply(null, weeklyTotals.map(function (x) { return x.sum; })));
    const width = 480;
    const height = 140;
    const padX = 12;
    const padY = 16;
    const usableW = width - padX * 2;
    const usableH = height - padY * 2;

    const points = weeklyTotals.map(function (item, idx) {
      const x = padX + (weeklyTotals.length > 1 ? (idx / (weeklyTotals.length - 1)) * usableW : usableW / 2);
      const y = padY + usableH - (item.sum / maxVal) * usableH;
      return { x: Number(x.toFixed(1)), y: Number(y.toFixed(1)), sum: item.sum, label: item.label };
    });

    const linePath = points.map(function (p, i) { return (i === 0 ? 'M' : 'L') + p.x + ' ' + p.y; }).join(' ');
    const areaPath = linePath + ' L' + points[points.length - 1].x + ' ' + (height - padY) + ' L' + points[0].x + ' ' + (height - padY) + ' Z';
    const recentSum = weeklyTotals.reduce(function (a, b) { return a + b.sum; }, 0);
    const dotsHtml = points.map(function (p) {
      return '<circle cx="' + p.x + '" cy="' + p.y + '" r="3.5" fill="var(--amber)"><title>' + p.sum + ' contributions (week of ' + formatDateShort(p.label) + ')</title></circle>';
    }).join('');

    containerEl.innerHTML =
      '<div class="chart-header">' +
        '<div><h3>16-Week Contribution Velocity</h3><p class="muted" style="font-size:0.84rem;">Weekly commit, PR, and repository momentum</p></div>' +
        '<span class="pill pill-accent mono">' + recentSum + ' in last 16 wks</span>' +
      '</div>' +
      '<svg class="spark-svg" viewBox="0 0 ' + width + ' ' + height + '" role="img" aria-label="Area graph showing ' + recentSum + ' contributions across the last 16 weeks, peaking at ' + maxVal + ' contributions in a week.">' +
        '<defs><linearGradient id="velGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="var(--accent)" stop-opacity="0.38"/><stop offset="100%" stop-color="var(--accent)" stop-opacity="0.02"/></linearGradient></defs>' +
        '<path d="' + areaPath + '" fill="url(#velGrad)"/>' +
        '<path class="spark-line-anim" d="' + linePath + '" fill="none" stroke="var(--accent)" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>' +
        dotsHtml +
      '</svg>' +
      '<div class="repo-stats"><span>Peak week: ' + maxVal + ' contributions</span><span>Window: Last 16 weeks</span></div>';
  }

  function renderLanguagesChart(languages, containerEl) {
    if (!containerEl) return;
    const entries = Object.keys(languages || {}).map(function (k) {
      return { name: k, bytes: Number(languages[k] || 0) };
    }).filter(function (e) { return e.bytes > 0; }).sort(function (a, b) { return b.bytes - a.bytes; });

    if (!entries.length) {
      containerEl.innerHTML = '<p class="muted">Language breakdown unavailable right now.</p>';
      return;
    }

    const totalBytes = entries.reduce(function (acc, e) { return acc + e.bytes; }, 0);
    const top = entries.slice(0, 6);

    const barSegments = top.map(function (e) {
      const pct = ((e.bytes / totalBytes) * 100).toFixed(1);
      const color = LANG_COLORS[e.name] || '#9aa4b4';
      return '<span style="width:' + pct + '%;background:' + color + ';" title="' + escapeHtml(e.name) + ' ' + pct + '%"></span>';
    }).join('');

    const r = 34;
    const circumference = 2 * Math.PI * r;
    let offset = 0;
    const circles = top.map(function (e) {
      const fraction = e.bytes / totalBytes;
      const dash = fraction * circumference;
      const color = LANG_COLORS[e.name] || '#9aa4b4';
      const svg = '<circle cx="46" cy="46" r="' + r + '" fill="none" stroke="' + color + '" stroke-width="11" stroke-dasharray="' + dash.toFixed(2) + ' ' + circumference.toFixed(2) + '" stroke-dashoffset="' + (-offset).toFixed(2) + '" transform="rotate(-90 46 46)"/>';
      offset += dash;
      return svg;
    }).join('');

    const legendItems = top.map(function (e) {
      const pct = ((e.bytes / totalBytes) * 100).toFixed(1);
      const color = LANG_COLORS[e.name] || '#9aa4b4';
      return '<li><span><span class="lang-dot" style="background:' + color + '" aria-hidden="true"></span>' + escapeHtml(e.name) + '</span><span class="mono muted">' + pct + '%</span></li>';
    }).join('');

    const srSummary = top.map(function (e) {
      return e.name + ' ' + ((e.bytes / totalBytes) * 100).toFixed(1) + '%';
    }).join(', ');

    containerEl.innerHTML =
      '<div class="chart-header">' +
        '<div><h3>GitHub Codebase Languages</h3><p class="muted" style="font-size:0.84rem;">Live byte distribution across public original repos</p></div>' +
        '<span class="pill mono">' + top.length + ' Languages</span>' +
      '</div>' +
      '<div class="lang-stacked-bar" aria-hidden="true">' + barSegments + '</div>' +
      '<div class="donut-row">' +
        '<svg width="92" height="92" viewBox="0 0 92 92" role="img" aria-label="Language breakdown: ' + escapeHtml(srSummary) + '">' + circles + '</svg>' +
        '<ul class="lang-legend" style="flex:1;min-width:170px;">' + legendItems + '</ul>' +
      '</div>';
  }

  function buildRepoCardHtml(repo) {
    const hasDesc = Boolean(repo.description && repo.description.trim());
    const hasLang = Boolean(repo.language && repo.language.trim());
    const hasTopics = Array.isArray(repo.topics) && repo.topics.length > 0;
    const hasDemo = isValidHttpUrl(repo.homepage);
    const langColor = hasLang ? (LANG_COLORS[repo.language] || '#9aa4b4') : '';

    const topicsHtml = hasTopics
      ? '<div class="tag-row">' + repo.topics.slice(0, 5).map(function (t) {
          return '<span class="tag">#' + escapeHtml(t) + '</span>';
        }).join('') + '</div>'
      : '';

    const demoBtn = hasDemo
      ? '<a class="btn btn-primary btn-sm" href="' + escapeHtml(normalizeUrl(repo.homepage)) + '" target="_blank" rel="noopener noreferrer">Live Demo</a>'
      : '';

    const forkPill = repo.fork ? '<span class="pill">Fork</span>' : '';

    return (
      '<article class="card repo-card">' +
        '<div class="repo-top">' +
          '<h3 class="repo-title">' + escapeHtml(repo.name) + '</h3>' +
          forkPill +
        '</div>' +
        (hasDesc ? '<p class="muted" style="font-size:0.9rem;">' + escapeHtml(repo.description) + '</p>' : '') +
        topicsHtml +
        '<div class="repo-stats">' +
          (hasLang ? '<span><span class="lang-dot" style="background:' + langColor + '" aria-hidden="true"></span>' + escapeHtml(repo.language) + '</span>' : '') +
          '<span>Stars: ' + Number(repo.stargazers_count || 0) + '</span>' +
          '<span>Forks: ' + Number(repo.forks_count || 0) + '</span>' +
          '<span>Pushed ' + escapeHtml(formatRelative(repo.pushed_at)) + '</span>' +
        '</div>' +
        '<div class="repo-actions">' +
          '<a class="btn btn-secondary btn-sm" href="' + escapeHtml(repo.html_url) + '" target="_blank" rel="noopener noreferrer">Source Code</a>' +
          '<button type="button" class="btn btn-ghost btn-sm" data-inspect-repo="' + escapeHtml(repo.name) + '">Inspect</button>' +
          demoBtn +
        '</div>' +
      '</article>'
    );
  }

  function renderRepos(repos, targetEl, limit) {
    if (!targetEl) return;
    const sorted = (repos || []).filter(function (r) {
      return r.name !== USERNAME;
    }).sort(function (a, b) {
      if (Boolean(a.fork) !== Boolean(b.fork)) return a.fork ? 1 : -1;
      return new Date(b.pushed_at || 0) - new Date(a.pushed_at || 0);
    });
    const list = typeof limit === 'number' ? sorted.slice(0, limit) : sorted;
    if (!list.length) {
      targetEl.innerHTML = '<p class="muted">No matching repositories found.</p>';
      return;
    }
    targetEl.innerHTML = list.map(buildRepoCardHtml).join('');
  }

  function parseRepoName(repoApiUrl) {
    if (!repoApiUrl) return 'repository';
    const parts = repoApiUrl.split('/repos/');
    return parts[1] || repoApiUrl;
  }

  function getPrStatus(pr) {
    if (pr.pull_request && pr.pull_request.merged_at) return 'merged';
    if (pr.state === 'open') return 'open';
    return 'closed';
  }

  function renderPrs(prs, targetEl, limit) {
    if (!targetEl) return;
    const list = typeof limit === 'number' ? (prs || []).slice(0, limit) : (prs || []);
    if (!list.length) {
      targetEl.innerHTML = '<li class="pr-item"><p class="muted">No pull requests matched this filter.</p></li>';
      return;
    }
    targetEl.innerHTML = list.map(function (pr) {
      const status = getPrStatus(pr);
      const repoFull = parseRepoName(pr.repository_url);
      const isExternal = !repoFull.toLowerCase().startsWith(USERNAME.toLowerCase() + '/');
      const statusLabel = status === 'merged' ? 'Merged' : status === 'open' ? 'Open' : 'Closed';
      const statusClass = status === 'merged' ? 'status-merged' : status === 'open' ? 'status-open' : 'status-closed';

      return (
        '<li class="pr-item">' +
          '<div class="pr-top">' +
            '<a class="pr-title" href="' + escapeHtml(pr.html_url) + '" target="_blank" rel="noopener noreferrer">' + escapeHtml(pr.title) + '</a>' +
            '<span class="status-badge ' + statusClass + '">' + statusLabel + '</span>' +
          '</div>' +
          '<div class="repo-stats">' +
            '<span>' + escapeHtml(repoFull) + '</span>' +
            (isExternal ? '<span class="pill pill-amber">External Repo</span>' : '') +
            '<span>' + escapeHtml(formatDateShort(pr.created_at)) + '</span>' +
          '</div>' +
        '</li>'
      );
    }).join('');
  }

  function describeEvent(ev) {
    const repo = ev.repo?.name || 'repository';
    const type = ev.type;
    if (type === 'PushEvent') {
      const count = ev.payload?.size || ev.payload?.commits?.length || 1;
      return 'Pushed ' + count + ' commit' + (count === 1 ? '' : 's') + ' to ' + repo;
    }
    if (type === 'PullRequestEvent') {
      const action = ev.payload?.action || 'updated';
      return action.charAt(0).toUpperCase() + action.slice(1) + ' a pull request in ' + repo;
    }
    if (type === 'CreateEvent') {
      const refType = ev.payload?.ref_type || 'branch';
      return 'Created ' + refType + (ev.payload?.ref ? ' (' + ev.payload.ref + ')' : '') + ' in ' + repo;
    }
    if (type === 'IssuesEvent') {
      const action = ev.payload?.action || 'updated';
      return action.charAt(0).toUpperCase() + action.slice(1) + ' an issue in ' + repo;
    }
    if (type === 'ForkEvent') return 'Forked ' + repo;
    if (type === 'WatchEvent') return 'Starred ' + repo;
    return type.replace('Event', '') + ' on ' + repo;
  }

  function renderEvents(events, targetEl, limit) {
    if (!targetEl) return;
    const list = typeof limit === 'number' ? (events || []).slice(0, limit) : (events || []);
    if (!list.length) {
      targetEl.innerHTML = '<li class="activity-item"><p class="muted">No public GitHub events in the last 30 days.</p></li>';
      return;
    }
    targetEl.innerHTML = list.map(function (ev) {
      const repo = ev.repo?.name || '';
      const repoUrl = repo ? 'https://github.com/' + repo : 'https://github.com/' + USERNAME;
      return (
        '<li class="activity-item">' +
          '<div class="activity-top">' +
            '<a class="pr-title" href="' + escapeHtml(repoUrl) + '" target="_blank" rel="noopener noreferrer">' + escapeHtml(describeEvent(ev)) + '</a>' +
            '<span class="mono muted">' + escapeHtml(formatRelative(ev.created_at)) + '</span>' +
          '</div>' +
        '</li>'
      );
    }).join('');
  }

  function ensureHeatmapModal() {
    let backdrop = document.getElementById('heatmap-modal');
    if (backdrop) return backdrop;

    backdrop = document.createElement('div');
    backdrop.id = 'heatmap-modal';
    backdrop.className = 'modal-backdrop';
    backdrop.setAttribute('role', 'dialog');
    backdrop.setAttribute('aria-modal', 'true');
    backdrop.setAttribute('aria-labelledby', 'heatmap-modal-title');
    backdrop.hidden = true;
    backdrop.innerHTML =
      '<div class="modal-dialog">' +
        '<div class="modal-head">' +
          '<div>' +
            '<h2 id="heatmap-modal-title" style="font-size:1.22rem;">Daily Contribution Breakdown</h2>' +
            '<p id="heatmap-modal-sub" class="muted" style="font-size:0.84rem;"></p>' +
          '</div>' +
          '<button type="button" id="heatmap-modal-close" class="btn btn-ghost btn-sm" aria-label="Close daily breakdown">Close</button>' +
        '</div>' +
        '<div id="heatmap-modal-stats" class="telemetry-strip"></div>' +
        '<div>' +
          '<label for="heat-month-select" style="display:block;font-weight:600;font-size:0.86rem;margin-bottom:6px;">Filter by Month</label>' +
          '<select id="heat-month-select" class="select"></select>' +
        '</div>' +
        '<ul id="heatmap-modal-list" class="activity-list" style="max-height:320px;overflow-y:auto;"></ul>' +
      '</div>';

    document.body.appendChild(backdrop);
    return backdrop;
  }

  function openHeatmapDialog(calendar, triggerEl) {
    const backdrop = ensureHeatmapModal();
    const subEl = document.getElementById('heatmap-modal-sub');
    const statsEl = document.getElementById('heatmap-modal-stats');
    const selectEl = document.getElementById('heat-month-select');
    const listEl = document.getElementById('heatmap-modal-list');
    const closeBtn = document.getElementById('heatmap-modal-close');

    const metrics = computeCalendarMetrics(calendar);
    const allDays = [];
    (calendar.weeks || []).forEach(function (w) {
      (w.contributionDays || []).forEach(function (d) {
        allDays.push(d);
      });
    });

    const months = [];
    const seenMonths = {};
    allDays.slice().reverse().forEach(function (d) {
      const ym = d.date.slice(0, 7);
      if (!seenMonths[ym]) {
        seenMonths[ym] = true;
        const label = new Date(d.date + 'T00:00:00').toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
        months.push({ value: ym, label: label });
      }
    });

    if (subEl) {
      subEl.textContent = metrics.total + ' contributions across ' + metrics.activeDays + ' active days in the last year.';
    }

    if (statsEl) {
      statsEl.innerHTML =
        '<div class="telemetry-cell"><span class="telemetry-num">' + metrics.total + '</span><span class="telemetry-label">Total</span></div>' +
        '<div class="telemetry-cell"><span class="telemetry-num">' + metrics.activeDays + '</span><span class="telemetry-label">Active Days</span></div>' +
        '<div class="telemetry-cell"><span class="telemetry-num">' + metrics.bestDay.contributionCount + '</span><span class="telemetry-label">Peak Day</span></div>';
    }

    if (selectEl) {
      selectEl.innerHTML =
        '<option value="active">All Active Days (' + metrics.activeDays + ')</option>' +
        months.map(function (m) {
          return '<option value="' + escapeHtml(m.value) + '">' + escapeHtml(m.label) + '</option>';
        }).join('');
    }

    function renderList(filterVal) {
      if (!listEl) return;
      const rows = allDays.slice().reverse().filter(function (d) {
        if (filterVal === 'active') return d.contributionCount > 0;
        return d.date.slice(0, 7) === filterVal;
      });

      if (!rows.length) {
        listEl.innerHTML = '<li class="activity-item"><p class="muted">No recorded contributions in this period.</p></li>';
        return;
      }

      listEl.innerHTML = rows.map(function (d) {
        return (
          '<li class="activity-item">' +
            '<div class="activity-top">' +
              '<span>' + escapeHtml(formatDateShort(d.date)) + '</span>' +
              '<span class="pill ' + (d.contributionCount > 0 ? 'pill-accent' : '') + ' mono">' + d.contributionCount + ' contribution' + (d.contributionCount === 1 ? '' : 's') + '</span>' +
            '</div>' +
          '</li>'
        );
      }).join('');
    }

    if (selectEl) {
      selectEl.onchange = function () {
        renderList(selectEl.value);
      };
    }

    renderList('active');

    if (!backdrop._modalCtrl && window.PortfolioApp) {
      backdrop._modalCtrl = window.PortfolioApp.setupModalFocus(backdrop);
      if (closeBtn) closeBtn.addEventListener('click', backdrop._modalCtrl.close);
    }

    if (backdrop._modalCtrl) {
      backdrop._modalCtrl.open(triggerEl);
    } else {
      backdrop.hidden = false;
    }
  }

  function renderHeatmap(calendar, containerEl) {
    if (!containerEl || !calendar || !Array.isArray(calendar.weeks)) return;
    const metrics = computeCalendarMetrics(calendar);

    const monthLabels = [];
    let lastMonth = '';
    calendar.weeks.forEach(function (w) {
      const first = w.contributionDays && w.contributionDays[0];
      if (!first) return;
      const m = new Date(first.date + 'T00:00:00').toLocaleDateString('en-US', { month: 'short' });
      if (m !== lastMonth) {
        monthLabels.push(m);
        lastMonth = m;
      }
    });

    const cellsHtml = calendar.weeks.map(function (week) {
      return week.contributionDays.map(function (day) {
        const tip = day.contributionCount + ' contribution' + (day.contributionCount === 1 ? '' : 's') + ' on ' + formatDateShort(day.date);
        return '<span class="heat-cell" data-level="' + day.level + '" title="' + escapeHtml(tip) + '"></span>';
      }).join('');
    }).join('');

    const privBadge = calendar.stats?.restrictedContributions !== null && calendar.stats?.restrictedContributions !== undefined
      ? '<span class="pill mono">Private: ' + Number(calendar.stats.restrictedContributions) + '</span>'
      : '';

    containerEl.innerHTML =
      '<div class="chart-header" style="margin-bottom:10px;">' +
        '<div><h3>' + metrics.total + ' Contributions in the Last Year</h3><p class="muted" style="font-size:0.84rem;">Active days: ' + metrics.activeDays + ' · Longest streak: ' + metrics.longestStreak + 'd · Peak day: ' + metrics.bestDay.contributionCount + ' (' + formatDateShort(metrics.bestDay.date) + ')</p></div>' +
        '<div class="tag-row">' + privBadge + '<button type="button" class="btn btn-secondary btn-sm" data-open-heatmap-dialog>Inspect Daily Calendar</button></div>' +
      '</div>' +
      '<div class="heatmap-shell" aria-hidden="true">' +
        '<div class="heatmap-months">' + monthLabels.map(function (m) { return '<span>' + escapeHtml(m) + '</span>'; }).join('') + '</div>' +
        '<div class="heatmap-grid">' + cellsHtml + '</div>' +
      '</div>' +
      '<div class="heatmap-footer">' +
        '<span class="mono muted" style="font-size:0.78rem;">Hover any square or open Daily Calendar for month-by-month counts</span>' +
        '<div class="heat-legend" aria-hidden="true">' +
          '<span>Less</span>' +
          '<span class="heat-swatch" style="background:var(--heat-0)"></span>' +
          '<span class="heat-swatch" style="background:var(--heat-1)"></span>' +
          '<span class="heat-swatch" style="background:var(--heat-2)"></span>' +
          '<span class="heat-swatch" style="background:var(--heat-3)"></span>' +
          '<span class="heat-swatch" style="background:var(--heat-4)"></span>' +
          '<span>More</span>' +
        '</div>' +
      '</div>';

    const openBtn = containerEl.querySelector('[data-open-heatmap-dialog]');
    if (openBtn) {
      openBtn.addEventListener('click', function () {
        openHeatmapDialog(calendar, openBtn);
      });
    }
  }

  function renderInsights(data, calendar, containerEl) {
    if (!containerEl) return;
    const metrics = computeCalendarMetrics(calendar);
    const ins = data?.insights || calendar?.insights || {};
    const currentStreak = Number(ins.currentStreak || 0);
    const longestStreak = Number(ins.longestStreak || metrics.longestStreak || 0);
    const activeDay = ins.mostActiveWeekday || 'Active';
    const mergedCount = Number(ins.mergedPrs ?? (data?.prs || []).filter(function (p) { return getPrStatus(p) === 'merged'; }).length);

    containerEl.innerHTML =
      '<div class="proof-cell"><span class="proof-value">' + currentStreak + 'd</span><span class="proof-label">Current Streak</span></div>' +
      '<div class="proof-cell"><span class="proof-value">' + longestStreak + 'd</span><span class="proof-label">Longest Streak</span></div>' +
      '<div class="proof-cell"><span class="proof-value">' + escapeHtml(activeDay) + '</span><span class="proof-label">Most Active Day</span></div>' +
      '<div class="proof-cell"><span class="proof-value">' + mergedCount + ' Merged</span><span class="proof-label">Open-Source PRs</span></div>';
  }

  function renderGists(gists, sectionEl, listEl) {
    if (!sectionEl || !listEl) return;
    if (!Array.isArray(gists) || !gists.length) {
      sectionEl.hidden = true;
      return;
    }
    sectionEl.hidden = false;
    listEl.innerHTML = gists.slice(0, 6).map(function (g) {
      return (
        '<li class="activity-item">' +
          '<div class="activity-top">' +
            '<a class="pr-title" href="' + escapeHtml(g.html_url) + '" target="_blank" rel="noopener noreferrer">' + escapeHtml(g.description) + '</a>' +
            '<span class="mono muted">' + escapeHtml(formatRelative(g.updated_at)) + '</span>' +
          '</div>' +
        '</li>'
      );
    }).join('');
  }

  async function initGitHubSections() {
    const needsGh = document.querySelector('[data-gh-profile], [data-gh-repos], [data-gh-prs], [data-gh-events], [data-gh-heatmap], [data-gh-velocity], [data-gh-languages], [data-gh-insights], [data-gh-gists]');
    if (!needsGh) return;

    const bundle = await fetchLiveBundle(false);
    const data = bundle.data;
    const calendar = await fetchContributionCalendar(data.events, data.prs);

    renderProfile(data.profile, bundle.source, calendar, data.prs);

    document.querySelectorAll('[data-gh-repos]').forEach(function (el) {
      const limitAttr = el.getAttribute('data-limit');
      const limit = limitAttr ? Number(limitAttr) : undefined;
      renderRepos(data.repos, el, limit);
    });

    document.querySelectorAll('[data-gh-prs]').forEach(function (el) {
      const limitAttr = el.getAttribute('data-limit');
      const limit = limitAttr ? Number(limitAttr) : undefined;
      renderPrs(data.prs, el, limit);
    });

    document.querySelectorAll('[data-gh-events]').forEach(function (el) {
      const limitAttr = el.getAttribute('data-limit');
      const limit = limitAttr ? Number(limitAttr) : undefined;
      renderEvents(data.events, el, limit);
    });

    document.querySelectorAll('[data-gh-heatmap]').forEach(function (el) {
      renderHeatmap(calendar, el);
    });

    document.querySelectorAll('[data-gh-velocity]').forEach(function (el) {
      renderVelocityChart(calendar, el);
    });

    document.querySelectorAll('[data-gh-languages]').forEach(function (el) {
      renderLanguagesChart(data.languages, el);
    });

    document.querySelectorAll('[data-gh-insights]').forEach(function (el) {
      renderInsights(data, calendar, el);
    });

    const gistsSection = document.getElementById('gists-section');
    const gistsList = document.querySelector('[data-gh-gists]');
    renderGists(data.gists, gistsSection, gistsList);

    window.PortfolioGitHubData = data;
    window.PortfolioCalendarData = calendar;
    document.dispatchEvent(new CustomEvent('github:ready', { detail: { data: data, calendar: calendar, source: bundle.source } }));
  }

  window.PortfolioGitHub = {
    USERNAME: USERNAME,
    fetchLiveBundle: fetchLiveBundle,
    fetchContributionCalendar: fetchContributionCalendar,
    renderProfile: renderProfile,
    renderRepos: renderRepos,
    renderPrs: renderPrs,
    renderEvents: renderEvents,
    renderHeatmap: renderHeatmap,
    renderVelocityChart: renderVelocityChart,
    renderLanguagesChart: renderLanguagesChart,
    getPrStatus: getPrStatus,
    parseRepoName: parseRepoName,
    escapeHtml: escapeHtml
  };

  function ensureRepoModal() {
    let backdrop = document.getElementById('repo-inspector-modal');
    if (backdrop) return backdrop;

    backdrop = document.createElement('div');
    backdrop.id = 'repo-inspector-modal';
    backdrop.className = 'modal-backdrop';
    backdrop.setAttribute('role', 'dialog');
    backdrop.setAttribute('aria-modal', 'true');
    backdrop.setAttribute('aria-labelledby', 'repo-modal-title');
    backdrop.hidden = true;
    backdrop.innerHTML =
      '<div class="modal-dialog">' +
        '<div class="modal-head">' +
          '<div>' +
            '<h2 id="repo-modal-title" style="font-size:1.25rem;">Repository Inspector</h2>' +
            '<p id="repo-modal-sub" class="muted mono" style="font-size:0.82rem;"></p>' +
          '</div>' +
          '<button type="button" id="repo-modal-close" class="btn btn-ghost btn-sm" aria-label="Close repository inspector">Close</button>' +
        '</div>' +
        '<div id="repo-modal-body" style="display:grid;gap:14px;"></div>' +
      '</div>';

    document.body.appendChild(backdrop);
    return backdrop;
  }

  function decodeBase64Utf8(b64) {
    try {
      const cleaned = String(b64 || '').replace(/\s+/g, '');
      const binary = atob(cleaned);
      const bytes = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i += 1) {
        bytes[i] = binary.charCodeAt(i);
      }
      return new TextDecoder('utf-8').decode(bytes);
    } catch (e) {
      return '';
    }
  }

  async function openRepoInspector(repoName, triggerEl) {
    const backdrop = ensureRepoModal();
    const titleEl = document.getElementById('repo-modal-title');
    const subEl = document.getElementById('repo-modal-sub');
    const bodyEl = document.getElementById('repo-modal-body');
    const closeBtn = document.getElementById('repo-modal-close');

    if (!backdrop._modalCtrl && window.PortfolioApp) {
      backdrop._modalCtrl = window.PortfolioApp.setupModalFocus(backdrop);
      if (closeBtn) closeBtn.addEventListener('click', backdrop._modalCtrl.close);
    }

    const repos = window.PortfolioGitHubData?.repos || [];
    const repoMeta = repos.find(function (r) { return r.name === repoName; });

    if (titleEl) titleEl.textContent = repoName;
    if (subEl) subEl.textContent = USERNAME + '/' + repoName;
    if (bodyEl) bodyEl.innerHTML = '<div class="skeleton" aria-hidden="true"></div><p class="muted">Fetching latest commits and README from GitHub...</p>';

    if (backdrop._modalCtrl) {
      backdrop._modalCtrl.open(triggerEl);
    } else {
      backdrop.hidden = false;
    }

    const preSynced = window.PortfolioGitHubData?.repoDetails?.[repoName];
    const cacheKey = 'shubham_repo_inspect_' + repoName;
    let details = preSynced || null;
    if (!details) {
      try {
        const cached = sessionStorage.getItem(cacheKey);
        if (cached) details = JSON.parse(cached);
      } catch (e) {
      }
    }

    if (!details) {
      if (isRateLimited()) {
        details = { commits: [], readme: '', releases: [] };
      } else {
        const base = 'https://api.github.com/repos/' + USERNAME + '/' + encodeURIComponent(repoName);
        const [commitsRes, readmeRes, releasesRes] = await Promise.allSettled([
          fetchJson(base + '/commits?per_page=5'),
          fetchJson(base + '/readme'),
          fetchJson(base + '/releases?per_page=2')
        ]);

        details = {
          commits: commitsRes.status === 'fulfilled' && Array.isArray(commitsRes.value) ? commitsRes.value : [],
          readme: readmeRes.status === 'fulfilled' && readmeRes.value?.content ? decodeBase64Utf8(readmeRes.value.content) : '',
          releases: releasesRes.status === 'fulfilled' && Array.isArray(releasesRes.value) ? releasesRes.value : []
        };
        if (details.commits.length || details.readme) {
          try {
            sessionStorage.setItem(cacheKey, JSON.stringify(details));
          } catch (e) {
          }
        }
      }
    }

    const commitsHtml = details.commits.length
      ? '<ul class="activity-list">' + details.commits.map(function (c) {
          const msg = (c.message || c.commit?.message || '').split('\n')[0];
          const sha = (c.sha || '').slice(0, 7);
          const date = c.date || c.commit?.author?.date || '';
          return '<li class="activity-item"><div class="activity-top"><span>' + escapeHtml(msg) + '</span><span class="mono muted">' + escapeHtml(sha) + ' · ' + escapeHtml(formatRelative(date)) + '</span></div></li>';
        }).join('') + '</ul>'
      : '<p class="muted">Commit log unavailable right now.</p>';

    const releasesHtml = details.releases.length
      ? '<div><h3 style="font-size:0.96rem;margin-bottom:8px;">Releases</h3><div class="tag-row">' + details.releases.map(function (rel) {
          return '<a class="btn btn-secondary btn-sm" href="' + escapeHtml(rel.html_url) + '" target="_blank" rel="noopener noreferrer">' + escapeHtml(rel.tag_name || rel.name || 'Release') + '</a>';
        }).join('') + '</div></div>'
      : '';

    const readmeSnippet = details.readme
      ? details.readme.slice(0, 1100) + (details.readme.length > 1100 ? '\n...' : '')
      : (repoMeta?.description || 'No README available for this repository.');

    if (bodyEl) {
      bodyEl.innerHTML =
        (repoMeta?.description ? '<p class="muted">' + escapeHtml(repoMeta.description) + '</p>' : '') +
        releasesHtml +
        '<div><h3 style="font-size:0.96rem;margin-bottom:8px;">Recent Commits</h3>' + commitsHtml + '</div>' +
        '<div><h3 style="font-size:0.96rem;margin-bottom:8px;">README Preview</h3><pre class="telemetry-cell mono" style="white-space:pre-wrap;font-size:0.78rem;max-height:220px;overflow-y:auto;border:1px solid var(--border);border-radius:var(--radius-md);margin:0;">' + escapeHtml(readmeSnippet) + '</pre></div>' +
        '<div class="repo-actions">' +
          '<a class="btn btn-primary btn-sm" href="' + escapeHtml(repoMeta?.html_url || ('https://github.com/' + USERNAME + '/' + repoName)) + '" target="_blank" rel="noopener noreferrer">Open on GitHub</a>' +
          (isValidHttpUrl(repoMeta?.homepage) ? '<a class="btn btn-secondary btn-sm" href="' + escapeHtml(normalizeUrl(repoMeta.homepage)) + '" target="_blank" rel="noopener noreferrer">Live Demo</a>' : '') +
        '</div>';
    }
  }

  document.addEventListener('click', function (e) {
    const btn = e.target.closest('[data-inspect-repo]');
    if (!btn) return;
    const repoName = btn.getAttribute('data-inspect-repo');
    if (repoName) openRepoInspector(repoName, btn);
  });

  document.addEventListener('DOMContentLoaded', initGitHubSections);
})();
