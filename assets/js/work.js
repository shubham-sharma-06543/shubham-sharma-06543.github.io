(function () {
  let currentData = null;
  let repoFilter = 'all';
  let repoQuery = '';
  let prFilter = 'all';

  function updateCountsAndRenderRepos() {
    const target = document.getElementById('work-repos-grid');
    if (!target || !currentData) return;

    const filtered = (currentData.repos || []).filter(function (repo) {
      if (repo.name === window.PortfolioGitHub.USERNAME) return false;
      if (repoFilter === 'original' && repo.fork) return false;
      if (repoFilter === 'forks' && !repo.fork) return false;
      if (repoFilter === 'python' && (repo.language || '').toLowerCase() !== 'python') return false;
      if (repoQuery) {
        const hay = ((repo.name || '') + ' ' + (repo.description || '') + ' ' + (repo.language || '') + ' ' + (repo.topics || []).join(' ')).toLowerCase();
        if (!hay.includes(repoQuery)) return false;
      }
      return true;
    });

    window.PortfolioGitHub.renderRepos(filtered, target);
    const countEl = document.getElementById('repo-count-label');
    if (countEl) {
      const totalVisible = (currentData.repos || []).filter(function (r) { return r.name !== window.PortfolioGitHub.USERNAME; }).length;
      countEl.textContent = 'Showing ' + filtered.length + ' of ' + totalVisible + ' repositories';
    }
  }

  function updatePrsRender() {
    const target = document.getElementById('work-prs-list');
    if (!target || !currentData) return;
    const username = window.PortfolioGitHub.USERNAME.toLowerCase();

    const filtered = (currentData.prs || []).filter(function (pr) {
      const status = window.PortfolioGitHub.getPrStatus(pr);
      const repoFull = window.PortfolioGitHub.parseRepoName(pr.repository_url).toLowerCase();
      const isExternal = !repoFull.startsWith(username + '/');
      if (prFilter === 'merged') return status === 'merged';
      if (prFilter === 'open') return status === 'open';
      if (prFilter === 'external') return isExternal;
      return true;
    });

    window.PortfolioGitHub.renderPrs(filtered, target);
    const countEl = document.getElementById('pr-count-label');
    if (countEl) {
      countEl.textContent = 'Showing ' + filtered.length + ' pull request' + (filtered.length === 1 ? '' : 's');
    }
  }

  function bindFilterGroup(groupId, onSelect) {
    const group = document.getElementById(groupId);
    if (!group) return;
    group.addEventListener('click', function (e) {
      const btn = e.target.closest('button[data-filter]');
      if (!btn) return;
      group.querySelectorAll('button[data-filter]').forEach(function (b) {
        b.setAttribute('aria-pressed', b === btn ? 'true' : 'false');
      });
      onSelect(btn.getAttribute('data-filter'));
    });
  }

  document.addEventListener('github:ready', function (e) {
    currentData = e.detail.data;
    updateCountsAndRenderRepos();
    updatePrsRender();
  });

  document.addEventListener('DOMContentLoaded', function () {
    if (window.PortfolioGitHubData) {
      currentData = window.PortfolioGitHubData;
      updateCountsAndRenderRepos();
      updatePrsRender();
    }

    const searchInput = document.getElementById('repo-search');
    if (searchInput) {
      searchInput.addEventListener('input', function () {
        repoQuery = searchInput.value.trim().toLowerCase();
        updateCountsAndRenderRepos();
      });
    }

    bindFilterGroup('repo-filter-group', function (val) {
      repoFilter = val;
      updateCountsAndRenderRepos();
      window.PortfolioApp?.announce('Filtered repositories: ' + val);
    });

    bindFilterGroup('pr-filter-group', function (val) {
      prFilter = val;
      updatePrsRender();
      window.PortfolioApp?.announce('Filtered pull requests: ' + val);
    });

    const refreshBtn = document.getElementById('gh-refresh-btn');
    if (refreshBtn) {
      refreshBtn.addEventListener('click', async function () {
        refreshBtn.disabled = true;
        refreshBtn.textContent = 'Syncing...';
        const bundle = await window.PortfolioGitHub.fetchLiveBundle(true);
        currentData = bundle.data;
        const calendar = await window.PortfolioGitHub.fetchContributionCalendar(currentData.events, currentData.prs, true);
        window.PortfolioCalendarData = calendar;
        window.PortfolioGitHub.renderProfile(currentData.profile, bundle.source, calendar, currentData.prs);
        updateCountsAndRenderRepos();
        updatePrsRender();
        const eventsEl = document.querySelector('[data-gh-events]');
        if (eventsEl) window.PortfolioGitHub.renderEvents(currentData.events, eventsEl, 10);
        document.querySelectorAll('[data-gh-languages]').forEach(function (el) {
          window.PortfolioGitHub.renderLanguagesChart(currentData.languages, el);
        });
        document.querySelectorAll('[data-gh-velocity]').forEach(function (el) {
          window.PortfolioGitHub.renderVelocityChart(calendar, el);
        });
        document.querySelectorAll('[data-gh-heatmap]').forEach(function (el) {
          window.PortfolioGitHub.renderHeatmap(calendar, el);
        });
        refreshBtn.disabled = false;
        refreshBtn.textContent = 'Refresh GitHub';
        window.PortfolioApp?.showToast('GitHub data refreshed (' + bundle.source + ')');
      });
    }
  });
})();
