# DNS & MIGRATION RUNBOOK — github.io → deepanjansaha.com

## Pre-cutover (day 0)
1. Register `deepanjansaha.com` at Cloudflare Registrar. Enable:
   - **Registry Lock** (24h)
   - **Hardware FIDO2 2FA** on registrar account
2. Defensive domains: `deepanjansaha.org`, `drdeepanjansaha.com` → register, keep parked,
   empty SPF (`v=spf1 -all`), CAA restricted to Cloudflare, 301 → apex.
3. DNS (Cloudflare):
   - `@` + `www` → Cloudflare Pages project (CNAME/PROXIED)
   - TXT: SPF `v=spf1 -all` (apex, no mail); `advisory@`/`security@` mailboxes only, via the provider that actually delivers them, with DMARC `p=reject` + MTA-STS once live
   - **DNSSEC**: enabled at registrar, verified at Cloudflare
4. TLS: Cloudflare Universal SSL on apex + www; `www` → apex 301 (single canonical).

## Cross-domain consolidation (the real "zero deletion" mechanism)
In-site path 301s live in `public/_redirects`. Cross-origin 301s:
- `drdeepanjansaha.github.io/*` → `https://deepanjansaha.com/:splat`
  (Cloudflare Pages custom domain / redirect route, or a Pages worker)
- `drdeepanjansaha.com/*`, `deepanjansaha.org/*` → `https://deepanjansaha.com/:splat`
  (Cloudflare Redirect Rules on those zones)
Legacy github.io repo stays published during cutover week as an emergency fallback.

## GSC + IndexNow
1. GSC: add `https://deepanjansaha.com/`, verify via Cloudflare/DNS TXT.
   Submit `sitemap-index.xml`. Legacy property: keep, request "remove legacy property" only after 301s confirmed in Coverage.
2. IndexNow: verification key file at `/.well-known/indexnow-key.txt`; POST urlList after each deploy.
3. Bing: "Submit a site"; Yandex/Google auto-discovery via llms.txt presence.

## Cutover (day 1)
1. Cloudflare Pages: production branch = `main` (post v2.0-release merge).
2. Flip Cloudflare zone DNS for `deepanjansaha.com` to Pages (or first deployment already live).
3. Verify: `curl -IL` apex = 200 + HSTS; legacy domain = 301 → apex; `/standard/` parity = 200.
4. 24h watch: GSC URL Inspection, Cloudflare Analytics, CSP violation reports (add `report-to` later).

## Rollback
See `ROLLBACK_RUNBOOK.md`.
