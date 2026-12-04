(function () {
  const INLINE_CERTS = [
    {
      id: 'divyaability-tech-lead',
      title: 'Digital Technology Lead — Web Platforms & Servers',
      issuer: 'DivyaAbility Foundation (divyaability.org)',
      category: 'leadership',
      date: '2025 — Present',
      status: 'Active Role',
      credentialRef: 'Public Website, LMS, CMS, Booking Portal & Server Setup',
      repoUrl: 'https://divyaability.org',
      image: 'assets/images/platform-workspace.jpg',
      summary: 'Led front-end design, PHP and MySQL back-end development, database design, and deployment for the public website, learning platform, content management, and scribe booking. Also prepared a full-stack web development curriculum from first HTML pages to APIs and deployment.',
      skills: ['PHP', 'MySQL', 'LMS & CMS', 'Booking Systems', 'Server Deployment']
    },
    {
      id: 'fullstack-curriculum-author',
      title: 'Full-Stack Web Development Curriculum',
      issuer: 'DivyaAbility Foundation',
      category: 'curriculum',
      date: '2025 — Present',
      status: 'Curriculum Author',
      credentialRef: 'End-to-End Web Development Syllabus',
      repoUrl: 'https://divyaability.org',
      image: 'assets/images/curriculum-study.jpg',
      summary: 'Prepared a structured full-stack web development curriculum taking beginners from building their first web pages to working with APIs and deploying applications.',
      skills: ['HTML & CSS', 'JavaScript', 'APIs', 'Backend & Databases', 'Deployment']
    },
    {
      id: 'whatsnap-oss-contributor',
      title: 'Open-Source Desktop UI & Core Features Contributor',
      issuer: 'GitHub — aryanchoudharypro/whatSnap',
      category: 'opensource',
      date: '2026',
      status: '18+ Merged PRs',
      credentialRef: 'Public Merged Pull Requests on GitHub',
      repoUrl: 'https://github.com/search?q=author%3Ashubham-sharma-06543+type%3Apr+is%3Amerged',
      image: '',
      summary: 'Redesigned top menus, settings sidebar, chat privacy controls, and scheduled messaging flows with fast keyboard navigation in a native Windows desktop app.',
      skills: ['Desktop UI', 'Keyboard Workflows', 'State Management', 'Open Source']
    },
    {
      id: 'arsd-du-ba-polsci',
      title: 'B.A. (Hons.) Political Science',
      issuer: 'Atma Ram Sanatan Dharma College, University of Delhi',
      category: 'academic',
      date: 'Ongoing',
      status: 'Pursuing',
      credentialRef: 'Undergraduate Degree Program',
      repoUrl: '',
      image: '',
      summary: 'Studying governance, public institutions, and analytical writing alongside full-stack web development and freelance client projects.',
      skills: ['Research', 'Communication', 'Project Management']
    }
  ];

  let allItems = INLINE_CERTS;
  let activeCategory = 'all';
  let certModal = null;

  function esc(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function renderGrid() {
    const grid = document.getElementById('cert-grid');
    if (!grid) return;
    const filtered = activeCategory === 'all'
      ? allItems
      : allItems.filter(function (item) { return item.category === activeCategory; });

    const countEl = document.getElementById('cert-count');
    if (countEl) {
      countEl.textContent = 'Showing ' + filtered.length + ' of ' + allItems.length + ' verified entries';
    }

    if (!filtered.length) {
      grid.innerHTML = '<p class="muted">No entries in this category yet.</p>';
      return;
    }

    grid.innerHTML = filtered.map(function (item) {
      const skillsHtml = (item.skills || []).map(function (s) {
        return '<span class="tag">' + esc(s) + '</span>';
      }).join('');

      const thumbHtml = item.image
        ? '<div class="visual-frame" style="margin-bottom:4px;"><img src="' + esc(item.image) + '" alt="' + esc(item.title) + '" loading="lazy"></div>'
        : '';

      const linkHtml = item.repoUrl
        ? '<a class="btn btn-secondary btn-sm" href="' + esc(item.repoUrl) + '" target="_blank" rel="noopener noreferrer">View Link</a>'
        : '';

      return (
        '<article class="card repo-card">' +
          thumbHtml +
          '<div class="project-meta">' +
            '<span class="pill pill-accent mono">' + esc(item.status) + '</span>' +
            '<span class="mono muted" style="font-size:0.78rem;">' + esc(item.date) + '</span>' +
          '</div>' +
          '<div>' +
            '<h3>' + esc(item.title) + '</h3>' +
            '<p class="muted" style="margin-top:4px;font-weight:600;font-size:0.9rem;">' + esc(item.issuer) + '</p>' +
          '</div>' +
          '<p class="muted" style="font-size:0.92rem;">' + esc(item.summary) + '</p>' +
          '<div class="tag-row">' + skillsHtml + '</div>' +
          '<div class="repo-actions">' +
            '<button type="button" class="btn btn-primary btn-sm" data-cert-open="' + esc(item.id) + '">Details</button>' +
            linkHtml +
          '</div>' +
        '</article>'
      );
    }).join('');
  }

  function openCertModal(item, triggerEl) {
    const titleEl = document.getElementById('cert-modal-title');
    const bodyEl = document.getElementById('cert-modal-body');
    if (!titleEl || !bodyEl || !certModal) return;

    titleEl.textContent = item.title;
    bodyEl.innerHTML =
      (item.image ? '<div class="visual-frame"><img src="' + esc(item.image) + '" alt="' + esc(item.title) + '"></div>' : '') +
      '<p class="mono pill pill-amber" style="width:fit-content;">' + esc(item.issuer) + ' · ' + esc(item.date) + '</p>' +
      '<p><strong>Reference:</strong> ' + esc(item.credentialRef) + '</p>' +
      '<p class="muted">' + esc(item.summary) + '</p>' +
      '<div class="tag-row">' + (item.skills || []).map(function (s) { return '<span class="tag">' + esc(s) + '</span>'; }).join('') + '</div>' +
      (item.repoUrl
        ? '<div class="repo-actions"><a class="btn btn-primary btn-sm" href="' + esc(item.repoUrl) + '" target="_blank" rel="noopener noreferrer">Open Link</a></div>'
        : '');

    certModal.open(triggerEl);
  }

  async function initCertificates() {
    const grid = document.getElementById('cert-grid');
    if (!grid) return;

    try {
      const res = await fetch('assets/data/certificates.json');
      if (res.ok) {
        const json = await res.json();
        if (Array.isArray(json.items) && json.items.length) {
          allItems = json.items;
        }
      }
    } catch (e) {
    }

    const backdrop = document.getElementById('cert-modal');
    const closeBtn = document.getElementById('cert-modal-close');
    if (backdrop && window.PortfolioApp) {
      certModal = window.PortfolioApp.setupModalFocus(backdrop);
      if (closeBtn) closeBtn.addEventListener('click', certModal.close);
    }

    const filterGroup = document.getElementById('cert-filter-group');
    if (filterGroup) {
      filterGroup.addEventListener('click', function (e) {
        const btn = e.target.closest('button[data-filter]');
        if (!btn) return;
        filterGroup.querySelectorAll('button[data-filter]').forEach(function (b) {
          b.setAttribute('aria-pressed', b === btn ? 'true' : 'false');
        });
        activeCategory = btn.getAttribute('data-filter') || 'all';
        renderGrid();
        window.PortfolioApp?.announce('Filtered credentials: ' + activeCategory);
      });
    }

    grid.addEventListener('click', function (e) {
      const btn = e.target.closest('[data-cert-open]');
      if (!btn) return;
      const id = btn.getAttribute('data-cert-open');
      const found = allItems.find(function (x) { return x.id === id; });
      if (found) openCertModal(found, btn);
    });

    renderGrid();
  }

  document.addEventListener('DOMContentLoaded', initCertificates);
})();
