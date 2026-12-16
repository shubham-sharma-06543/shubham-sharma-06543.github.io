import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const jsonFiles = [
  'assets/data/certificates.json',
  'assets/data/contributions.json',
  'assets/data/github-fallback.json',
  'manifest.webmanifest',
  'vercel.json'
];

for (const jf of jsonFiles) {
  JSON.parse(fs.readFileSync(jf, 'utf8'));
}

for (const dir of ['assets/js', 'scripts']) {
  for (const f of fs.readdirSync(dir)) {
    if (f.endsWith('.js') || f.endsWith('.mjs')) {
      execFileSync(process.execPath, ['--check', path.join(dir, f)]);
    }
  }
}

const htmlFiles = [];
for (const dir of ['.', 'arsd-campus']) {
  for (const f of fs.readdirSync(dir)) {
    if (f.endsWith('.html')) htmlFiles.push(path.join(dir, f));
  }
}

for (const hf of htmlFiles) {
  const raw = fs.readFileSync(hf, 'utf8');
  for (const m of raw.matchAll(/(?:href|src)="([^"]+)"/g)) {
    const ref = m[1].split('#')[0].split('?')[0];
    if (!ref || /^(https?:|mailto:|tel:|#|data:)/.test(ref)) continue;
    // Root-relative links ("/assets/css/site.css") are served from the site root,
    // which is this repository's root.
    let local = ref.startsWith('/') ? ref.slice(1) : ref;
    if (local === '') local = 'index.html';
    if (local.endsWith('/')) local = `${local}index.html`;
    if (!fs.existsSync(local)) {
      throw new Error(`Missing local asset in ${hf}: ${ref}`);
    }
  }
}

console.log('All site checks passed.');
