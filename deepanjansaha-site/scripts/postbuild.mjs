#!/usr/bin/env node
/**
 * postbuild.mjs — runs after `astro build` (npm auto-chains "postbuild").
 *
 * Makes the project fully self-contained so the SAME build works locally and
 * on Cloudflare Pages (one folder, no batch-file steps, no repo-root deps):
 *
 *   1. Copies the preserved Apex detail pages from ./legacy-apex/{apex,apex-cyber}/
 *      into dist/apex/ and dist/apex-cyber/ (the Astro-built hub index.html wins).
 *   2. Normalizes those pages: strip Google-Fonts CDN, remove gmail/whatsapp,
 *      re-point legacy-origin URLs to the sovereign origin.
 *   3. Emits dist/apex-sitemap.xml.
 *
 * If ./legacy-apex is absent (e.g. a fresh clone before the pages are added),
 * it warns and continues — the two hub pages still build and detail pages 404
 * until the legacy pages are committed into the project.
 */
import { readFileSync, writeFileSync, copyFileSync, readdirSync, existsSync, mkdirSync } from 'node:fs';
import { join, resolve } from 'node:path';

const ROOT = resolve(process.cwd());
const ORIGIN = process.env.PUBLIC_SITE_ORIGIN || 'https://deepanjansaha.com';

function distRoot() {
  const primary = join(ROOT, 'dist');
  if (existsSync(join(primary, 'index.html'))) return primary;
  const fallback = join(ROOT, 'dist', 'cloudflare', 'static');
  if (existsSync(join(fallback, 'index.html'))) return fallback;
  return primary;
}
const DIST = distRoot();

const GMAIL_RE = /@gmail\.com/i;
const WA_RE = /\bwa\.me\b|whatsapp/i;

function copyAndNormalize(srcDir, destDir, prefix) {
  if (!existsSync(srcDir)) return { copied: 0, rewritten: 0 };
  mkdirSync(destDir, { recursive: true });
  let copied = 0;
  let rewritten = 0;
  for (const fn of readdirSync(srcDir)) {
    if (!fn.endsWith('.html')) continue;
    if (fn === 'index.html') continue; // keep the Astro-built hub index.html
    const destFile = join(destDir, fn);
    copyFileSync(join(srcDir, fn), destFile);
    copied++;

    let html = readFileSync(destFile, 'utf8');
    let changed = false;
    const b1 = html;
    html = html.replace(/\s*<link[^>]*fonts\.googleapis\.com[^>]*>/gi, '');
    html = html.replace(/\s*<link[^>]*fonts\.gstatic\.com[^>]*>/gi, '');
    if (html !== b1) changed = true;

    const b2 = html;
    html = html.replace(/(href=")https?:\/\/drdeepanjansaha\.github\.io/g, '$1' + ORIGIN);
    html = html.replace(/(src=")https?:\/\/drdeepanjansaha\.github\.io/g, '$1' + ORIGIN);
    if (html !== b2) changed = true;

    const b3 = html;
    html = html.replace(/<a[^>]*href="https:\/\/wa\.me\/[^"]*"[^>]*>.*?<\/a>/gis, '');
    html = html.replace(/<a[^>]*href="https:\/\/whatsapp[^"]*"[^>]*>.*?<\/a>/gis, '');
    html = html.replace(/<a[^>]*href="mailto:[^"]*@gmail\.com"[^>]*>.*?<\/a>/gis, '');
    html = html.replace(/@gmail\.com/gi, 'advisory@deepanjansaha.com');
    html = html.replace(/https:\/\/wa\.me\/\S*/gi, 'https://deepanjansaha.com/advisory/');
    html = html.replace(/\bwa\.me\b/gi, 'deepanjansaha.com');
    html = html.replace(/\bwhatsapp\b/gi, 'advisory');
    if (html !== b3) changed = true;

    if (changed) { writeFileSync(destFile, html, 'utf8'); rewritten++; }
    if (GMAIL_RE.test(html)) console.error(`[postbuild] gmail leak survived: ${prefix}/${fn}`);
    if (WA_RE.test(html)) console.error(`[postbuild] whatsapp leak survived: ${prefix}/${fn}`);
  }
  return { copied, rewritten };
}

const a = copyAndNormalize(join(ROOT, 'legacy-apex', 'apex'), join(DIST, 'apex'), '/apex/');
const b = copyAndNormalize(join(ROOT, 'legacy-apex', 'apex-cyber'), join(DIST, 'apex-cyber'), '/apex-cyber/');

// Emit apex-sitemap.xml
const urls = [];
for (const hub of ['apex', 'apex-cyber']) {
  const dir = join(DIST, hub);
  if (!existsSync(dir)) continue;
  urls.push(`${ORIGIN}/${hub}/`);
  for (const fn of readdirSync(dir)) {
    if (fn.endsWith('.html') && fn !== 'index.html') urls.push(`${ORIGIN}/${hub}/${fn.replace(/\.html$/, '')}`);
  }
}
const today = new Date().toISOString().slice(0, 10);
let sm = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n';
for (const u of urls) sm += `  <url><loc>${u}</loc><lastmod>${today}</lastmod></url>\n`;
sm += '</urlset>\n';
writeFileSync(join(DIST, 'apex-sitemap.xml'), sm, 'utf8');

if (!existsSync(join(ROOT, 'legacy-apex'))) {
  console.warn('[postbuild] WARNING: ./legacy-apex not found — Apex detail pages will 404 until committed. Hubs still built.');
}
console.log(`[postbuild] apex: ${a.copied} copied / ${a.rewritten} normalized; apex-cyber: ${b.copied} copied / ${b.rewritten} normalized; sitemap: ${urls.length} URLs.`);
