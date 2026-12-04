# ROLLBACK RUNBOOK — < 2 Minutes to Legacy Baseline

Pre-conditions: Wave 0 tag `v1.0-legacy-baseline` exists and legacy repo (github.io) still builds.

## 1. Kill the v2 site at the edge (instant, no git)
Cloudflare Pages → project → latest deployment → **Roll back** to previous version,
OR flip DNS for `deepanjansaha.com` back to the github.io proxy target.
301s from legacy domains keep working either way.

## 2. Disable 3D (zero-risk degradation first)
If the issue is WebGL/perf, don't roll back — flip the kill-switch:
```
# Cloudflare Pages → Project Settings → Environment Variables
PUBLIC_ENABLE_3D = false
```
Redeploy. Hero renders the static SVG blueprint. Lighthouse/CLS stay clean.

## 3. Full git rollback (feature branch only — never main)
```
git checkout feat/v2-sovereign-citadel
git reset --hard v2.0-wave<N>   # N = last good wave tag
```
Merge to main is gated: only after `npm run build && node scripts/verify-url-parity.mjs && node scripts/hostile-site-audit.mjs` all exit 0.

## 4. Verify legacy still serves
- `curl -I https://drdeepanjansaha.github.io/standard/` → 200
- `curl -I https://deepanjansaha.com/` → expected status for the state you want
- GSC: no mass 404 spike (old URLs 301 → .com, never 404)

## What must NOT happen
- Never `git push --force` to `main`.
- Never delete `backup/legacy-github-io-pre-v2` or tag `v1.0-legacy-baseline`.
- Never point the .com DNS at a v2 deployment that failed hostile audit.
