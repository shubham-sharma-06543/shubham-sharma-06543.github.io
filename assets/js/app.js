(function () {
  const THEME_KEY = 'shubham_portfolio_theme';
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const SUN_SVG = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>';
  const MOON_SVG = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M21 12.79A9 9 0 1 1 11.21 3a7 7 0 0 0 9.79 9.79z"/></svg>';

  function announce(message) {
    const region = document.getElementById('sr-announcer');
    if (!region) return;
    region.textContent = '';
    window.setTimeout(function () {
      region.textContent = message;
    }, 30);
  }

  function showToast(message) {
    const toast = document.getElementById('app-toast');
    if (toast) {
      toast.textContent = message;
      toast.hidden = false;
      window.clearTimeout(toast._timer);
      toast._timer = window.setTimeout(function () {
        toast.hidden = true;
      }, 2600);
    }
    announce(message);
  }

  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) metaTheme.setAttribute('content', theme === 'light' ? '#f6f3ec' : '#07090c');
    const btn = document.getElementById('theme-toggle');
    if (btn) {
      const isLight = theme === 'light';
      btn.setAttribute('aria-pressed', String(isLight));
      btn.setAttribute('aria-label', isLight ? 'Switch to dark theme' : 'Switch to light theme');
      btn.innerHTML = (isLight ? MOON_SVG : SUN_SVG) + '<span class="theme-label">' + (isLight ? 'Dark' : 'Light') + '</span>';
    }
  }

  function initTheme() {
    const saved = localStorage.getItem(THEME_KEY);
    const initial = saved === 'light' ? 'light' : 'dark';
    applyTheme(initial);
    const btn = document.getElementById('theme-toggle');
    if (btn) {
      btn.addEventListener('click', function () {
        const current = document.documentElement.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
        const next = current === 'light' ? 'dark' : 'light';
        localStorage.setItem(THEME_KEY, next);
        applyTheme(next);
        showToast(next === 'light' ? 'Switched to light theme' : 'Switched to dark theme');
      });
    }
  }

  function setupModalFocus(backdrop, closeCallback) {
    let lastFocused = null;

    function getFocusable() {
      return Array.from(
        backdrop.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])')
      );
    }

    function onKeyDown(e) {
      if (backdrop.hidden) return;
      if (e.key === 'Escape') {
        e.preventDefault();
        close();
        return;
      }
      if (e.key === 'Tab') {
        const items = getFocusable();
        if (!items.length) return;
        const first = items[0];
        const last = items[items.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    }

    function open(triggerEl) {
      lastFocused = triggerEl || document.activeElement;
      backdrop.hidden = false;
      document.addEventListener('keydown', onKeyDown);
      const items = getFocusable();
      if (items.length) items[0].focus();
    }

    function close() {
      backdrop.hidden = true;
      document.removeEventListener('keydown', onKeyDown);
      if (typeof closeCallback === 'function') closeCallback();
      if (lastFocused && typeof lastFocused.focus === 'function') {
        lastFocused.focus();
      }
    }

    backdrop.addEventListener('click', function (e) {
      if (e.target === backdrop) close();
    });

    return { open: open, close: close };
  }

  function initCommandPalette() {
    const backdrop = document.getElementById('cmd-modal');
    if (!backdrop) return;
    const modal = setupModalFocus(backdrop);
    const openBtn = document.getElementById('cmd-open');
    const closeBtn = document.getElementById('cmd-close');
    const input = document.getElementById('cmd-input');
    const list = document.getElementById('cmd-list');
    let selectedIndex = 0;

    function visibleButtons() {
      if (!list) return [];
      return Array.from(list.querySelectorAll('li:not([hidden]) .cmd-item'));
    }

    function escapeText(value) {
      return String(value ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
    }

    function updateActiveHighlight() {
      const btns = visibleButtons();
      btns.forEach(function (el, idx) {
        const active = idx === selectedIndex;
        el.setAttribute('aria-selected', active ? 'true' : 'false');
        if (active) el.scrollIntoView({ block: 'nearest' });
      });
    }

    function filterItems() {
      if (!list || !input) return;
      const q = input.value.trim().toLowerCase();
      Array.from(list.querySelectorAll('[data-cmd-label]')).forEach(function (li) {
        const text = (li.getAttribute('data-cmd-label') || '').toLowerCase();
        li.hidden = q.length > 0 && !text.includes(q);
      });
      selectedIndex = 0;
      updateActiveHighlight();
    }

    function openPalette(triggerEl) {
      if (input) input.value = '';
      filterItems();
      modal.open(triggerEl);
      if (input) input.focus();
    }

    if (openBtn) {
      openBtn.addEventListener('click', function () {
        openPalette(openBtn);
      });
    }

    if (closeBtn) {
      closeBtn.addEventListener('click', modal.close);
    }

    document.addEventListener('keydown', function (e) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (backdrop.hidden) {
          openPalette(document.activeElement);
        } else {
          modal.close();
        }
      }
    });

    if (input) {
      input.addEventListener('input', filterItems);
      input.addEventListener('keydown', function (e) {
        const btns = visibleButtons();
        if (!btns.length) return;
        if (e.key === 'ArrowDown') {
          e.preventDefault();
          selectedIndex = (selectedIndex + 1) % btns.length;
          updateActiveHighlight();
        } else if (e.key === 'ArrowUp') {
          e.preventDefault();
          selectedIndex = (selectedIndex - 1 + btns.length) % btns.length;
          updateActiveHighlight();
        } else if (e.key === 'Enter') {
          e.preventDefault();
          btns[selectedIndex]?.click();
        }
      });
    }

    if (list) {
      list.addEventListener('click', function (e) {
        const btn = e.target.closest('button[data-action], a[href]');
        if (!btn) return;
        const action = btn.getAttribute('data-action');
        if (action === 'toggle-theme') {
          modal.close();
          const themeBtn = document.getElementById('theme-toggle');
          if (themeBtn) themeBtn.click();
        } else if (action === 'copy-email') {
          navigator.clipboard?.writeText('shubham.ss06543@gmail.com');
          modal.close();
          showToast('Email copied: shubham.ss06543@gmail.com');
        } else if (action === 'copy-url') {
          navigator.clipboard?.writeText(window.location.href);
          modal.close();
          showToast('Page link copied');
        } else if (btn.tagName === 'A') {
          modal.close();
        }
      });

      document.querySelectorAll('main section[aria-labelledby]').forEach(function (sec) {
        const lblId = sec.getAttribute('aria-labelledby');
        const heading = lblId ? document.getElementById(lblId) : null;
        if (!heading) return;
        const text = heading.textContent.trim();
        if (!text) return;
        const li = document.createElement('li');
        li.setAttribute('data-cmd-label', 'section ' + escapeText(text));
        li.innerHTML = '<a class="cmd-item" href="#' + escapeText(lblId) + '"><span>Section: ' + escapeText(text) + '</span><span class="kbd">Jump</span></a>';
        list.appendChild(li);
      });

      const shareLi = document.createElement('li');
      shareLi.setAttribute('data-cmd-label', 'copy link share portfolio url');
      shareLi.innerHTML = '<button type="button" class="cmd-item" data-action="copy-url"><span>Copy Current Page URL</span><span class="kbd">Action</span></button>';
      list.appendChild(shareLi);

      document.addEventListener('github:ready', function (e) {
        const repos = e.detail?.data?.repos || [];
        list.querySelectorAll('[data-dynamic-repo]').forEach(function (n) { n.remove(); });
        repos.slice(0, 6).forEach(function (repo) {
          const li = document.createElement('li');
          li.setAttribute('data-dynamic-repo', '1');
          li.setAttribute('data-cmd-label', 'repo github ' + escapeText(repo.name) + ' ' + escapeText(repo.language || ''));
          li.innerHTML = '<a class="cmd-item" href="' + escapeText(repo.html_url) + '" target="_blank" rel="noopener noreferrer"><span>Repo: ' + escapeText(repo.name) + '</span><span class="kbd">GitHub</span></a>';
          list.appendChild(li);
        });
        updateActiveHighlight();
      });
    }
  }

  function initCopyButtons() {
    document.addEventListener('click', function (e) {
      const btn = e.target.closest('[data-copy]');
      if (!btn) return;
      const value = btn.getAttribute('data-copy');
      if (!value) return;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(value).then(function () {
          showToast('Copied: ' + value);
        }).catch(function () {
          showToast('Value: ' + value);
        });
      } else {
        showToast('Value: ' + value);
      }
    });
  }

  function initSpotlightCells() {
    if (prefersReduced || window.matchMedia('(pointer: coarse)').matches) return;
    document.addEventListener('pointermove', function (e) {
      const cell = e.target.closest('.hairline-cell');
      if (!cell) return;
      const rect = cell.getBoundingClientRect();
      cell.style.setProperty('--mx', (e.clientX - rect.left) + 'px');
      cell.style.setProperty('--my', (e.clientY - rect.top) + 'px');
    });
  }

  function initAnimations() {
    if (prefersReduced) return;
    if (window.gsap && window.ScrollTrigger) {
      try {
        window.gsap.registerPlugin(window.ScrollTrigger);
        const heroItems = document.querySelectorAll('.hero-intro > *');
        if (heroItems.length) {
          window.gsap.from(heroItems, {
            y: 16,
            opacity: 0,
            duration: 0.55,
            stagger: 0.06,
            ease: 'power3.out',
            clearProps: 'transform,opacity'
          });
        }
        window.gsap.utils.toArray('[data-reveal]').forEach(function (el) {
          if (el.closest('.hero-stage') && el.classList.contains('hero-intro')) return;
          window.gsap.from(el, {
            y: 18,
            opacity: 0,
            duration: 0.55,
            ease: 'power2.out',
            clearProps: 'transform,opacity',
            scrollTrigger: {
              trigger: el,
              start: 'top 90%',
              once: true
            }
          });
        });
      } catch (err) {
      }
    }
  }

  function initPlatformTabs() {
    const tablist = document.getElementById('platform-tablist');
    if (!tablist) return;
    const tabs = Array.from(tablist.querySelectorAll('[role="tab"]'));

    function activate(tab) {
      tabs.forEach(function (t) {
        const selected = t === tab;
        t.setAttribute('aria-selected', String(selected));
        t.setAttribute('tabindex', selected ? '0' : '-1');
        const panelId = t.getAttribute('aria-controls');
        const panel = panelId ? document.getElementById(panelId) : null;
        if (panel) panel.hidden = !selected;
      });
    }

    tablist.addEventListener('click', function (e) {
      const tab = e.target.closest('[role="tab"]');
      if (tab) activate(tab);
    });

    tablist.addEventListener('keydown', function (e) {
      const idx = tabs.indexOf(document.activeElement);
      if (idx === -1) return;
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        const next = tabs[(idx + 1) % tabs.length];
        activate(next);
        next.focus();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        const prev = tabs[(idx - 1 + tabs.length) % tabs.length];
        activate(prev);
        prev.focus();
      }
    });
  }

  window.PortfolioApp = {
    announce: announce,
    showToast: showToast,
    setupModalFocus: setupModalFocus
  };

  document.addEventListener('DOMContentLoaded', function () {
    initTheme();
    initCommandPalette();
    initCopyButtons();
    initSpotlightCells();
    initPlatformTabs();
    initAnimations();
  });
})();
