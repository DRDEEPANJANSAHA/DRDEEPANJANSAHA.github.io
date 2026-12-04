#!/usr/bin/env node
/**
 * Wave 4 QA gate #1: URL parity assertion.
 * Asserts every legacy route in scripts/legacy-routes.json exists in dist/
 * with an HTTP-ready index.html, a valid canonical tag, and non-empty <title> / <h1>.
 * Exits 0 only if all checks pass.
 */
import { readFileSync, existsSync, readdirSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';

const ROOT = resolve(process.cwd());
const DIST = join(ROOT, 'dist');
const LEGACY = JSON.parse(readFileSync(join(ROOT, 'scripts', 'legacy-routes.json'), 'utf8'));

let failures = [];

if (!existsSync(DIST)) {
  console.error('[parity] FATAL: dist/ not found. Run `npm run build` first.');
  process.exit(1);
}

const distDir = join(DIST, 'cloudflare', 'static');

for (const route of LEGACY.routes.filter((r) => r.legacy)) {
  const norm = route.path.replace(/\/+$/, '');
  const candidates = [];
  if (norm === '') candidates.push(join(distDir, 'index.html'));
  else candidates.push(join(distDir, norm.replace(/^\//, ''), 'index.html'));
  // also check non-normalized variants
  candidates.push(join(distDir, norm.replace(/^\//, '') + '.html'));

  const found = candidates.find((c) => existsSync(c));
  if (!found) {
    failures.push(`MISSING: ${route.path} -> no dist page`);
    continue;
  }
  const html = readFileSync(found, 'utf8');
  if (!html.includes('<title>') || !/<title>\s*[^<]/.test(html)) {
    failures.push(`BAD TITLE: ${route.path}`);
  }
  if (!html.includes('<h1')) {
    failures.push(`NO H1: ${route.path}`);
  }
  if (!/<link rel="canonical"[^>]*href="https:\/\//.test(html)) {
    failures.push(`NO CANONICAL: ${route.path}`);
  }
}

if (failures.length) {
  console.error('[parity] FAILED:');
  failures.forEach((f) => console.error('  - ' + f));
  process.exit(1);
}
console.log(`[parity] PASS: all ${LEGACY.routes.filter((r) => r.legacy).length} legacy routes verified in dist/`);
