# shubham-sharma-06543.github.io

My personal portfolio and project hub — built as a fast static site with semantic HTML, custom CSS, and modular Vanilla JavaScript.

Live site: **[https://shubham-sharma-06543.github.io/](https://shubham-sharma-06543.github.io/)**

## Why I built it this way

I wanted a portfolio that stays up to date on its own without rebuilding or editing HTML every time I push new code. Instead of heavy frameworks or static boilerplate, the site pulls live data directly from GitHub on page load, caches it locally in the browser, and falls back cleanly to a daily-updated snapshot when offline or rate-limited.

## What’s inside

- **5 pages + custom 404** — Home (`index.html`), Work (`work.html`), About (`about.html`), Certificates (`certificates.html`), Contact (`contact.html`), and `404.html`
- **Live GitHub integration** — Profile stats, repositories with conditional demo/topic metadata, authored pull requests (`is:merged`, `open`, external repos), and recent 30-day public events
- **Custom SVG charts** — 16-week contribution velocity area graph, codebase language breakdown donut & bar, and a 52-week contribution heatmap with a modal breakdown by month
- **Device-specific navigation** — Fixed bottom navigation dock on phones, compact top bar on tablets, and full desktop header with a `Ctrl+K` Command Palette that also searches live GitHub repos
- **Light & Dark themes** — Persisted in `localStorage` with pre-paint initialization so switching pages never flashes
- **Hosting-ready** — Includes configs for GitHub Pages (`.nojekyll`), Cloudflare Pages / Netlify (`_headers`), Vercel (`vercel.json`), and Apache (`.htaccess`)

## Project layout

```text
.
├── index.html
├── work.html
├── about.html
├── certificates.html
├── contact.html
├── 404.html
├── manifest.webmanifest
├── robots.txt
├── sitemap.xml
├── assets/
│   ├── favicon.svg
│   ├── css/styles.css
│   ├── data/
│   │   ├── certificates.json
│   │   ├── contributions.json
│   │   └── github-fallback.json
│   ├── images/
│   └── js/
│       ├── app.js
│       ├── certificates.js
│       ├── contact.js
│       ├── github.js
│       └── work.js
├── scripts/fetch-contributions.mjs
└── .github/workflows/update-contributions.yml
```

## Run locally

Any static server works:

```bash
python -m http.server 8080
```

Then open `http://localhost:8080`.

## Automated contribution sync

GitHub’s official contribution calendar (and private contribution counts) requires GraphQL authentication. To keep the static site accurate, `.github/workflows/update-contributions.yml` runs daily on GitHub Actions, executes `scripts/fetch-contributions.mjs`, and updates `assets/data/contributions.json`.

If you want private repository and private contribution totals synced too, add a `GH_PROFILE_TOKEN` secret (`read:user` + `repo` metadata) in **Settings → Secrets and variables → Actions**.

## Contact

- **Email:** [shubham.ss06543@gmail.com](mailto:shubham.ss06543@gmail.com)
- **Instagram:** [@btw.shub.544](https://instagram.com/btw.shub.544)
- **Telegram:** [@shubham-sharma-06543](https://t.me/shubham-sharma-06543)
- **GitHub:** [@shubham-sharma-06543](https://github.com/shubham-sharma-06543)
