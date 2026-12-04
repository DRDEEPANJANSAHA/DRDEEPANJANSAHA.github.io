#!/usr/bin/env node
/**
 * Wave 4 QA gate #2: hostile audit (12 Ironclad Rules enforcement).
 * Scans the BUILT output and fails on any violation. Exits 0 only when clean.
 *
 * Output-root detection: the Cloudflare adapter emits the prerendered site at
 * <project>/dist/ (dist/cloudflare/ holds only the server runtime). We detect
 * the dir that actually contains index.html so we scan the real site.
 *
 * Legacy Apex detail pages (dist/apex/*.html, dist/apex-cyber/*.html) are
 * preserved pre-v2 generator output: they intentionally do NOT carry the
 * citadel JSON-LD graph, so they are exempt from the disambiguation check.
 * The two Astro-built hub index pages still require it.
 */
import { readFileSync, existsSync, readdirSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { gzipSync } from 'node:zlib';

const ROOT = resolve(process.cwd());

function findDistRoot() {
  const primary = join(ROOT, 'dist');
  if (existsSync(join(primary, 'index.html'))) return primary;
  const fallback = join(ROOT, 'dist', 'cloudflare', 'static');
  if (existsSync(join(fallback, 'index.html'))) return fallback;
  return primary;
}
const DIST = findDistRoot();

const failures = [];

function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    const st = statSync(p);
    if (st.isDirectory()) walk(p, out);
    else if (p.endsWith('.html') || p.endsWith('.js') || p.endsWith('.css')) out.push(p);
  }
  return out;
}

if (!existsSync(DIST) || !existsSync(join(DIST, 'index.html'))) {
  console.error(`[hostile] FATAL: no built output with index.html at ${DIST}. Build first.`);
  process.exit(1);
}

const files = walk(DIST);

// Verify the external schema once (used by the JSON-LD reference check).
const extSchemaPath = join(ROOT, 'public', 'data', 'site-schema.json');
const extSchemaHasDisambig = existsSync(extSchemaPath) &&
  /disambiguatingDescription/.test(readFileSync(extSchemaPath, 'utf8'));

const relOf = (file) => file.slice(ROOT.length).replace(/\\/g, '/');

for (const file of files) {
  const src = readFileSync(file, 'utf8');
  const rel = relOf(file);

  // Legacy Apex detail pages (NOT the hub index.html): exempt from disambiguation.
  const isApexDetail =
    (/\/apex\//.test(rel) || /\/apex-cyber\//.test(rel)) && !rel.endsWith('/index.html');

  // (a) bracket placeholders / TBD
  if (/(\[Phone\]|\[X%\]|\[University|\[Insert|TBD\b)/i.test(src)) failures.push(`PLACEHOLDER: ${rel}`);

  // (b) SAHA31 in <title>/<h1>/<nav> only (primary positioning ban)
  for (const m of src.matchAll(/<title>[\s\S]*?<\/title>/gi)) if (/SAHA31/i.test(m[0])) failures.push(`SAHA31-IN-TITLE: ${rel}`);
  for (const m of src.matchAll(/<h1[\s\S]*?<\/h1>/gi)) if (/SAHA31/i.test(m[0])) failures.push(`SAHA31-IN-H1: ${rel}`);
  for (const m of src.matchAll(/<nav[\s\S]*?<\/nav>/gi)) if (/SAHA31/i.test(m[0])) failures.push(`SAHA31-IN-NAV: ${rel}`);

  // (c) gmail / whatsapp leakage (all pages, including legacy)
  if (/@gmail\.com/i.test(src)) failures.push(`GMAIL-LEAK: ${rel}`);
  if (/\bwa\.me\b|whatsapp/i.test(src)) failures.push(`WHATSAPP-LEAK: ${rel}`);

  // (d) external font hosts / third-party trackers
  if (/fonts\.googleapis\.com|fonts\.gstatic\.com/i.test(src)) failures.push(`GOOGLE-FONTS: ${rel}`);
  if (/googletagmanager\.com|google-analytics\.com|gtag\.js|clarity\.ms|hotjar|segment\.io|amplitude|facebook\.com\/tr/i.test(src)) {
    failures.push(`TRACKER: ${rel}`);
  }

  // (f) JSON-LD entity disambiguation on citadel HTML pages (legacy apex detail exempt)
  if (file.endsWith('.html') && !rel.includes('404') && !isApexDetail) {
    const inlineOk = /<script[^>]*application\/ld\+json[\s\S]*?disambiguatingDescription/s.test(src);
    const extRef = /application\/ld\+json/.test(src) && /src="\/data\/site-schema\.json"/.test(src);
    if (!inlineOk && !(extRef && extSchemaHasDisambig)) failures.push(`NO-DISAMBIGUATION: ${rel}`);
  }

  // (e) three.js chunk gzip budget (150 KB)
  if (file.endsWith('.js') && /three|WebGLRenderer|InstancedMesh/.test(src)) {
    const size = gzipSync(src).length;
    if (size > 150 * 1024) failures.push(`THREE-BUDGET: ${rel} (${(size / 1024).toFixed(1)} KB gz)`);
  }
}

// (g) required static assets at repo level
for (const req of ['public/_headers', 'public/_redirects', 'public/llms.txt', 'public/.well-known/security.txt']) {
  if (!existsSync(join(ROOT, req))) failures.push(`MISSING-ASSET: ${req}`);
}

if (failures.length) {
  console.error(`[hostile] scanned ${files.length} files in ${relOf(join(DIST, '')) || DIST}`);
  console.error('[hostile] AUDIT FAILED:');
  failures.forEach((f) => console.error('  - ' + f));
  process.exit(1);
}
console.log(`[hostile] PASS: ${files.length} files audited, zero violations.`);
