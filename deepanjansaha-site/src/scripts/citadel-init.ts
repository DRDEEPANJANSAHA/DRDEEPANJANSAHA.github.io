// Global UI init for the citadel: paper-mode toggle + reading-lens switch.
// Imported by the layout (<script>import '../scripts/citadel-init.ts'</script>)
// so Astro bundles it into an external hashed chunk — CSP: script-src 'self',
// zero inline vanilla scripts. Runs client-side only (chunk is browser-only).

function init() {
  if (typeof document === 'undefined') return;

  // 1) paper-mode toggle (persisted)
  const b = document.getElementById('paperToggle');
  if (b) {
    if (localStorage.getItem('ds-paper') === '1') document.body.classList.add('paper');
    b.addEventListener('click', () => {
      const on = document.body.classList.toggle('paper');
      localStorage.setItem('ds-paper', on ? '1' : '0');
    });
  }

  // 2) reading lens (?view=boardroom|architect, persisted, synced to ?view)
  const q = new URLSearchParams(location.search);
  const v = q.get('view');
  if (v === 'boardroom' || v === 'architect') localStorage.setItem('ds-view', v);
  const root = document.documentElement;
  root.dataset.view = localStorage.getItem('ds-view') || 'boardroom';

  const sync = (active: string) =>
    document.querySelectorAll('[data-lens-btn]').forEach((x) => {
      (x as HTMLElement).setAttribute('aria-pressed', String((x as HTMLElement).dataset.lensBtn === active));
    });
  sync(root.dataset.view);

  document.querySelectorAll('[data-lens-btn]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const nv = (btn as HTMLElement).dataset.lensBtn!;
      root.dataset.view = nv;
      localStorage.setItem('ds-view', nv);
      const u = new URL(location.href);
      u.searchParams.set('view', nv);
      history.replaceState(null, '', u.pathname + u.search);
      sync(nv);
    });
  });
}

init();
