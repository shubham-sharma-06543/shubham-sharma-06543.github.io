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

for (const hf of fs.readdirSync('.').filter((f) => f.endsWith('.html'))) {
  const raw = fs.readFileSync(hf, 'utf8');
  for (const m of raw.matchAll(/(?:href|src)="([^"]+)"/g)) {
    const ref = m[1].split('#')[0];
    if (!ref || /^(https?:|mailto:|#)/.test(ref)) continue;
    if (!fs.existsSync(ref)) {
      throw new Error(`Missing local asset in ${hf}: ${ref}`);
    }
  }
}

console.log('All site checks passed.');
