/* Shubham Sharma — site behaviour. No libraries.
   1. theme toggle (remembered, defaults to the dark design)
   2. small-screen navigation
   3. quiet reveal on scroll, off when the reader asked for less motion
   4. live release details for ARSD Campus: version, date, size and the
      newest APK download link, read from GitHub's public releases API
   5. copy-email button, footer year                                     */
(function () {
  'use strict';

  var root = document.documentElement;

  /* ---- 1. theme ---- */
  var STORE = 'shubham_portfolio_theme';
  try {
    if (localStorage.getItem(STORE) === 'light') root.setAttribute('data-theme', 'light');
  } catch (e) {}

  function themeButton() {
    var btn = document.querySelector('[data-theme-toggle]');
    if (!btn) return;
    var label = btn.querySelector('[data-theme-label]');
    function paint() {
      var light = root.getAttribute('data-theme') === 'light';
      btn.setAttribute('aria-pressed', String(light));
      btn.setAttribute('aria-label', light ? 'Switch to dark theme' : 'Switch to light theme');
      if (label) label.textContent = light ? 'Dark' : 'Light';
    }
    btn.addEventListener('click', function () {
      var light = root.getAttribute('data-theme') === 'light';
      if (light) root.removeAttribute('data-theme');
      else root.setAttribute('data-theme', 'light');
      try { localStorage.setItem(STORE, light ? 'dark' : 'light'); } catch (e) {}
      paint();
    });
    paint();
  }

  /* ---- 2. navigation ---- */
  function nav() {
    var btn = document.querySelector('[data-nav-toggle]');
    var list = document.getElementById('site-nav');
    if (!btn || !list) return;
    btn.addEventListener('click', function () {
      var open = btn.getAttribute('aria-expanded') === 'true';
      btn.setAttribute('aria-expanded', String(!open));
      list.classList.toggle('is-open', !open);
    });
    list.addEventListener('click', function (ev) {
      if (ev.target.tagName === 'A') {
        btn.setAttribute('aria-expanded', 'false');
        list.classList.remove('is-open');
      }
    });
  }

  /* ---- 3. reveal ---- */
  function reveal() {
    var items = document.querySelectorAll('[data-reveal]');
    if (!items.length) return;
    var quiet = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (quiet || !('IntersectionObserver' in window)) {
      items.forEach(function (el) { el.classList.add('is-in'); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in');
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.06 });
    items.forEach(function (el) { io.observe(el); });
  }

  /* ---- 4. live release ---- */
  var REPO = 'shubham-sharma-06543/ARSD-Campus';
  var FIXED_NAME = 'ARSD-Campus-latest.apk';
  var RELEASES_PAGE = 'https://github.com/' + REPO + '/releases/latest';

  function bytes(n) {
    if (!n) return '';
    return (n / 1000000).toFixed(1) + ' MB';
  }
  function day(iso) {
    if (!iso) return '';
    var d = new Date(iso);
    if (isNaN(d)) return '';
    return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
  }

  function applyRelease(rel) {
    var assets = (rel && rel.assets) || [];
    var fixed = assets.filter(function (a) { return a.name === FIXED_NAME; })[0];
    var apk = fixed || assets.filter(function (a) { return /\.apk$/i.test(a.name); })[0];
    var sums = assets.filter(function (a) { return /^SHA256SUMS\.txt$/i.test(a.name); })[0];

    document.querySelectorAll('[data-download]').forEach(function (el) {
      el.href = apk ? apk.browser_download_url : RELEASES_PAGE;
      if (apk) el.setAttribute('download', '');
    });
    document.querySelectorAll('[data-sums]').forEach(function (el) {
      el.href = sums ? sums.browser_download_url : RELEASES_PAGE;
    });
    document.querySelectorAll('[data-version]').forEach(function (el) {
      el.textContent = rel.tag_name ? rel.tag_name.replace(/^v/, '') : '';
    });
    document.querySelectorAll('[data-released]').forEach(function (el) {
      el.textContent = day(rel.published_at);
    });
    document.querySelectorAll('[data-size]').forEach(function (el) {
      el.textContent = apk ? bytes(apk.size) : '';
    });
    document.querySelectorAll('[data-release-link]').forEach(function (el) {
      el.href = rel.html_url || RELEASES_PAGE;
    });
    document.querySelectorAll('[data-release-notes]').forEach(function (el) {
      if (rel.name) el.textContent = rel.name;
    });
  }

  function liveRelease() {
    if (!document.querySelector('[data-download],[data-version]')) return;
    if (!window.fetch) return;
    fetch('https://api.github.com/repos/' + REPO + '/releases/latest', {
      headers: { Accept: 'application/vnd.github+json' }
    })
      .then(function (r) { if (!r.ok) throw new Error('http ' + r.status); return r.json(); })
      .then(applyRelease)
      .catch(function () {
        /* The static links point at the permanent releases/latest path, so the
           download still lands on the newest build. Say plainly that the
           version details did not load rather than showing a stale one. */
        document.querySelectorAll('[data-version]').forEach(function (el) {
          el.textContent = 'latest release';
        });
        document.querySelectorAll('[data-size],[data-released]').forEach(function (el) {
          el.textContent = '';
        });
      });
  }


  /* ---- 4b. GitHub numbers the repository keeps up to date ---- */
  function githubNumbers() {
    var targets = document.querySelectorAll('[data-stat]');
    if (!targets.length || !window.fetch) return;
    fetch('/assets/data/contributions.json', { cache: 'no-cache' })
      .then(function (r) { if (!r.ok) throw new Error('http ' + r.status); return r.json(); })
      .then(function (d) {
        var map = {
          contributions: d.totalContributions,
          'merged-prs': d.insights && d.insights.mergedPrs,
          streak: d.insights && d.insights.longestStreak
        };
        document.querySelectorAll('[data-stat]').forEach(function (el) {
          var v = map[el.getAttribute('data-stat')];
          if (v || v === 0) el.textContent = String(v);
        });
        var asof = document.querySelector('[data-stats-asof]');
        if (asof && d.generatedAt) {
          asof.textContent = 'Last updated ' + day(d.generatedAt);
        }
      })
      .catch(function () {
        document.querySelectorAll('[data-stat]').forEach(function (el) {
          el.textContent = 'GitHub';
        });
      });
  }

  /* ---- 5. small helpers ---- */
  function copyEmail() {
    document.querySelectorAll('[data-copy-email]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var email = btn.getAttribute('data-copy-email');
        var status = document.querySelector('[data-copy-status]');
        var done = function (ok) {
          if (status) status.textContent = ok ? 'Email address copied.' : 'Copy failed. The address is written above.';
          btn.textContent = ok ? 'Copied' : 'Copy failed';
          window.setTimeout(function () { btn.textContent = 'Copy email'; }, 2400);
        };
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(email).then(function () { done(true); }, function () { done(false); });
        } else {
          done(false);
        }
      });
    });
  }

  function year() {
    document.querySelectorAll('[data-year]').forEach(function (el) {
      el.textContent = String(new Date().getFullYear());
    });
  }

  function start() {
    themeButton(); nav(); reveal(); liveRelease(); githubNumbers(); copyEmail(); year();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
