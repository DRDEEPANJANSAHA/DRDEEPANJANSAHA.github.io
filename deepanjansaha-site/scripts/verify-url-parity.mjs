#!/usr/bin/env node
/**
 * Wave 4 QA gate #1: URL parity assertion.
 * Asserts every legacy route in scripts/legacy-routes.json exists in the
 * BUILT output.
 *
 * Output-root detection: this project's Cloudflare adapter emits the
 * prerendered static site at <project>/dist/ (NOT dist/cloudflare/static —
 * that subtree holds only the server runtime). We detect the real root so
 * the gate never again checks an empty parallel tree.
 *
 *   - directory routes (/standard/) must have <dist>/standard/index.html
 *   - file routes (/llms.txt, /sitemap.xml) must exist as files
 *   - every HTML page must have a non-empty <title>, an <h1>, and a canonical
 */
import { readFileSync, existsSync } from 'node:fs';
import { join, resolve, sep } from 'node:path';

const ROOT = resolve(process.cwd());
const LEGACY = JSON.parse(readFileSync(join(ROOT, 'scripts', 'legacy-routes.json'), 'utf8'));

function findDistRoot() {
  const primary = join(ROOT, 'dist');
  if (existsSync(join(primary, 'index.html'))) return primary;
  const fallback = join(ROOT, 'dist', 'cloudflare', 'static');
  if (existsSync(join(fallback, 'index.html'))) return fallback;
  return primary; // report against primary; MISSING entries will make it obvious
}

const DIST = findDistRoot();
const routes = LEGACY.routes.filter((r) => r.legacy);
const failures = [];

for (const route of routes) {
  const raw = route.path.replace(/^\/+/, ''); // "standard/" | "llms.txt" | ""
  const isFile = raw.includes('.') && !raw.endsWith('/');

  let target;
  if (raw === '') target = join(DIST, 'index.html');
  else if (isFile) target = join(DIST, raw);
  else target = join(DIST, raw.replace(/\/+$/, ''), 'index.html');

  if (!existsSync(target)) {
    failures.push(`MISSING: ${route.path} -> ${target.replace(ROOT + sep, '')}`);
    continue;
  }
  if (target.endsWith('.html')) {
    const html = readFileSync(target, 'utf8');
    if (!/<title>\s*[^<]/.test(html)) failures.push(`BAD-TITLE: ${route.path}`);
    if (!/<h1[\s>]/.test(html)) failures.push(`NO-H1: ${route.path}`);
    if (!/<link[^>]+rel="canonical"[^>]+href="https:\/\//.test(html)) failures.push(`NO-CANONICAL: ${route.path}`);
  }
}

if (failures.length) {
  console.error(`[parity] checking against ${DIST.replace(ROOT + sep, '')}`);
  console.error('[parity] FAILED:');
  failures.forEach((f) => console.error('  - ' + f));
  process.exit(1);
}
console.log(`[parity] PASS: all ${routes.length} legacy routes verified in ${DIST.replace(ROOT + sep, '')}`);
