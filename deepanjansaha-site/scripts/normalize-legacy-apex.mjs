#!/usr/bin/env node
/**
 * normalize-legacy-apex.mjs
 * Rewrites the carried apex/ + apex-cyber/ detail pages so they pass the
 * hostile audit AND fit the sovereign citadel. Idempotent, no Python.
 *
 *   1. Strip Google Fonts CDN <link> tags (Rule 12: zero external font hosts)
 *   2. Replace personal gmail + WhatsApp contact with the enterprise
 *      advisory email (Rule 4: no gmail / wa.me in public UI)
 *   3. Re-point legacy-origin URLs to the sovereign origin (Rule 10)
 *   4. Emit <dist>/apex-sitemap.xml (referenced by sitemap-index.xml)
 *
 * Output-root detection: this project's Cloudflare adapter emits the
 * prerendered static site at <project>/dist/ (dist/cloudflare/ holds only
 * the server runtime). We detect the dir that actually contains index.html
 * so we rewrite the real site, not an empty parallel tree.
 */
import { readFileSync, writeFileSync, readdirSync, existsSync } from 'node:fs';
import { join, resolve } from 'node:path';

const ROOT = resolve(process.cwd());

function findDistRoot() {
  const primary = join(ROOT, 'dist');
  if (existsSync(join(primary, 'index.html'))) return primary;
  const fallback = join(ROOT, 'dist', 'cloudflare', 'static');
  if (existsSync(join(fallback, 'index.html'))) return fallback;
  return primary;
}
const DIST = findDistRoot();
const ORIGIN = process.env.PUBLIC_SITE_ORIGIN || 'https://deepanjansaha.com';

if (!existsSync(join(DIST, 'index.html'))) {
  console.error('[apex-normalize] FATAL: no built output with index.html at ' + DIST + '. Build first.');
  process.exit(1);
}

const GMAIL_RE = /@gmail\.com/i;
const WA_RE = /\bwa\.me\b|whatsapp/i;

function processDir(dir, urlPrefix) {
  if (!existsSync(dir)) return 0;
  let n = 0;
  for (const fn of readdirSync(dir)) {
    if (!fn.endsWith('.html')) continue;
    const p = join(dir, fn);
    let html = readFileSync(p, 'utf8');
    let changed = false;

    // 1. remove Google Fonts links + preconnects (font family names remain as CSS fallbacks)
    const before = html;
    html = html.replace(/\s*<link[^>]*fonts\.googleapis\.com[^>]*>/gi, '');
    html = html.replace(/\s*<link[^>]*fonts\.gstatic\.com[^>]*>/gi, '');
    if (html !== before) changed = true;

    // 2. re-point legacy-origin URLs to the sovereign origin
    const before2 = html;
    html = html.replace(/(href=")https?:\/\/drdeepanjansaha\.github\.io/g, '$1' + ORIGIN);
    html = html.replace(/(src=")https?:\/\/drdeepanjansaha\.github\.io/g, '$1' + ORIGIN);
    if (html !== before2) changed = true;

    // 3. gmail / whatsapp -> enterprise advisory channel
    const before3 = html;
    html = html.replace(/<a[^>]*href="https:\/\/wa\.me\/[^"]*"[^>]*>.*?<\/a>/gis, '');
    html = html.replace(/<a[^>]*href="https:\/\/whatsapp[^"]*"[^>]*>.*?<\/a>/gis, '');
    html = html.replace(/<a[^>]*href="mailto:[^"]*@gmail\.com"[^>]*>.*?<\/a>/gis, '');
    html = html.replace(/@gmail\.com/gi, 'advisory@deepanjansaha.com');
    html = html.replace(/https:\/\/wa\.me\/\S*/gi, 'https://deepanjansaha.com/advisory/');
    html = html.replace(/\bwa\.me\b/gi, 'deepanjansaha.com');
    html = html.replace(/\bwhatsapp\b/gi, 'advisory');
    if (html !== before3) changed = true;

    if (changed) {
      writeFileSync(p, html, 'utf8');
      n++;
    }

    // final guard: no forbidden strings may remain
    if (GMAIL_RE.test(html)) console.error(`[apex-normalize] LEAK gmail in ${urlPrefix}/${fn}`);
    if (WA_RE.test(html)) console.error(`[apex-normalize] LEAK whatsapp in ${urlPrefix}/${fn}`);
  }
  return n;
}

const changedApex = processDir(join(DIST, 'apex'), '/apex/');
const changedCyber = processDir(join(DIST, 'apex-cyber'), '/apex-cyber/');

// 4. emit apex-sitemap.xml (all detail pages + the two hubs) into the real dist root
const urls = [];
for (const hub of ['apex', 'apex-cyber']) {
  const dir = join(DIST, hub);
  if (!existsSync(dir)) continue;
  urls.push(`${ORIGIN}/${hub}/`);
  for (const fn of readdirSync(dir)) {
    if (fn.endsWith('.html') && fn !== 'index.html') {
      urls.push(`${ORIGIN}/${hub}/${fn.replace(/\.html$/, '')}`);
    }
  }
}
const today = new Date().toISOString().slice(0, 10);
let sm = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n';
for (const u of urls) sm += `  <url><loc>${u}</loc><lastmod>${today}</lastmod></url>\n`;
sm += '</urlset>\n';
writeFileSync(join(DIST, 'apex-sitemap.xml'), sm, 'utf8');

console.log(`[apex-normalize] dist root: ${DIST.replace(ROOT + '\\', '').replace(ROOT + '/', '')}`);
console.log(`[apex-normalize] apex: ${changedApex} rewritten, apex-cyber: ${changedCyber} rewritten, sitemap: ${urls.length} URLs -> apex-sitemap.xml`);
