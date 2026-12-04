#!/usr/bin/env node
/**
 * Wave 4 QA gate #2: hostile audit (12 Ironclad Rules enforcement).
 * Scans dist/ and fails the build on any violation. Exits 0 only when clean.
 */
import { readFileSync, existsSync, readdirSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { gzipSync } from 'node:zlib';

const ROOT = resolve(process.cwd());
const DIST = join(ROOT, 'dist', 'cloudflare', 'static');
const failures = [];

function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    const st = statSync(p);
    if (st.isDirectory()) walk(p, out);
    else if (p.endsWith('.html') || p.endsWith('.js') || p.endsWith('.css')) out.push(p);
    return out;
  }
  return out;
}

if (!existsSync(DIST)) {
  console.error('[hostile] FATAL: dist/ not found. Run `npm run build` first.');
  process.exit(1);
}

const files = walk(DIST);

// Verify the external schema file once (used by the JSON-LD check below).
const externalSchemaPath = join(ROOT, 'public', 'data', 'site-schema.json');
const externalSchemaVerified = existsSync(externalSchemaPath)
  && /disambiguatingDescription/.test(readFileSync(externalSchemaPath, 'utf8'));

for (const file of files) {
  const src = readFileSync(file, 'utf8');
  const rel = file.replace(ROOT + '/', '');

  // (a) bracket placeholders / TBD
  const placeholder = /(\[Phone\]|\[X%\]|\[University|\[Insert|TBD\b)/i;
  if (placeholder.test(src)) failures.push(`PLACEHOLDER: ${rel}`);

  // (b) SAHA31 inside <title>, <h1>, <nav> (primary positioning ban — body-copy artifact reference allowed)
  for (const m of src.matchAll(/<title>[\s\S]*?<\/title>/gi)) {
    if (/SAHA31/i.test(m[0])) failures.push(`SAHA31-IN-TITLE: ${rel}`);
  }
  for (const m of src.matchAll(/<h1[\s\S]*?<\/h1>/gi)) {
    if (/SAHA31/i.test(m[0])) failures.push(`SAHA31-IN-H1: ${rel}`);
  }
  for (const m of src.matchAll(/<nav[\s\S]*?<\/nav>/gi)) {
    if (/SAHA31/i.test(m[0])) failures.push(`SAHA31-IN-NAV: ${rel}`);
  }

  // (c) gmail / whatsapp leakage
  if (/@gmail\.com/i.test(src)) failures.push(`GMAIL-LEAK: ${rel}`);
  if (/wa\.me|whatsapp/i.test(src)) failures.push(`WHATSAPP-LEAK: ${rel}`);

  // (d) external fonts / third-party trackers
  if (/fonts\.googleapis\.com|fonts\.gstatic\.com/i.test(src)) failures.push(`GOOGLE-FONTS: ${rel}`);
  if (/googletagmanager\.com|google-analytics\.com|gtag\.js|clarity\.ms|hotjar|segment\.io|amplitude|facebook\.com\/tr/i.test(src)) {
    failures.push(`TRACKER: ${rel}`);
  }

  // (f) JSON-LD entity disambiguation on citadel HTML pages.
  // Two allowed shapes: (i) inline ld+json containing disambiguatingDescription,
  // or (ii) external src=/data/site-schema.json (CSP: script-src 'self' — no inline scripts).
  // Legacy /apex* pages ship inline JSON-LD from the pre-v2 generator and are
  // governed by their own relaxed CSP rule in public/_headers; excluded here.
  if (file.endsWith('.html') && !file.includes('404') && !/\/apex/.test(rel)) {
    const hasInlineLd = /<script[^>]*application\/ld\+json[^>]*>[^<]*disambiguatingDescription/s.test(src);
    const refsExternalLd = /application\/ld\+json/.test(src) && /src="\/data\/site-schema\.json"/.test(src);
    if (refsExternalLd && !externalSchemaVerified) {
      // verified once below; only record the reference check
      if (!/disambiguatingDescription/.test(readFileSync(join(ROOT, 'public', 'data', 'site-schema.json'), 'utf8'))) {
        failures.push(`NO-DISAMBIGUATION: ${rel} (external schema missing disambiguatingDescription)`);
      }
    } else if (!hasInlineLd && !refsExternalLd) {
      failures.push(`NO-DISAMBIGUATION: ${rel}`);
    }
  }

  // (e) three.js chunk gzip budget (150 KB)
  if (file.endsWith('.js') && /three/i.test(file)) {
    const size = gzipSync(src).length;
    if (size > 150 * 1024) failures.push(`THREE-BUDGET: ${rel} (${(size / 1024).toFixed(1)} KB gz)`);
  }
}

// (f) required static assets at repo level
for (const req of ['public/_headers', 'public/_redirects', 'public/llms.txt', 'public/.well-known/security.txt']) {
  if (!existsSync(join(ROOT, req))) failures.push(`MISSING-ASSET: ${req}`);
}

if (failures.length) {
  console.error('[hostile] AUDIT FAILED:');
  failures.forEach((f) => console.error('  - ' + f));
  process.exit(1);
}
console.log(`[hostile] PASS: ${files.length} files audited, zero violations.`);
