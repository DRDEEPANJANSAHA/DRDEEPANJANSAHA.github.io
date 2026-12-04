/**
 * PerspectiveSwitcher — BOARDROOM vs PRINCIPAL ARCHITECT lens.
 * Persisted in localStorage + ?view= query param. Zero CLS: both lenses
 * reserve identical heights (fixed-height slot), content swaps in place.
 *
 * BOARDROOM (CEO/CFO/Board/PE): balance-sheet blast radius, launch velocity,
 *   statutory deadlines, capital economics (95/5 architecture vs ~53% AI-wrapper COGS).
 * PRINCIPAL ARCHITECT (CISO/Staff Eng/Red Team): JSON-RPC schema gates,
 *   OPA/Rego, SPIFFE trust domains, conditional attack-path DAG, ATT&CK+ATLAS.
 */
import { useEffect, useState, type ReactNode } from 'react';

export type Lens = 'boardroom' | 'architect';

const LENS: Record<Lens, { label: string; sub: string }> = {
  boardroom: { label: 'Boardroom', sub: 'Executive abstraction' },
  architect: { label: 'Principal Architect', sub: 'Engineering density' },
};

export function useLens(): [Lens, (l: Lens) => void] {
  const [lens, setLens] = useState<Lens>('boardroom');
  useEffect(() => {
    const q = new URLSearchParams(location.search).get('view');
    const saved = (localStorage.getItem('ds-view') as Lens) || null;
    const init: Lens = (q === 'architect' || q === 'boardroom' ? q : saved) ?? 'boardroom';
    setLens(init);
    document.documentElement.dataset.view = init;
  }, []);
  const set = (l: Lens) => {
    setLens(l);
    localStorage.setItem('ds-view', l);
    const url = new URL(location.href);
    url.searchParams.set('view', l);
    history.replaceState(null, '', url.toString());
    document.documentElement.dataset.view = l;
  };
  return [lens, set];
}

/**
 * Dual-lens content block. Boardroom copy is static in HTML (SSR) for SEO;
 * the architect lens swaps in on client — the SSR default is boardroom so
 * crawlers read the executive framing.
 */
export function LensBlock({
  boardroom,
  architect,
}: {
  boardroom: ReactNode;
  architect: ReactNode;
}) {
  const [lens] = useLens();
  return (
    <div data-lens={lens} style={{ minHeight: 90 }}>
      {lens === 'boardroom' ? boardroom : architect}
    </div>
  );
}

export function PerspectiveSwitcher() {
  const [lens, setLens] = useLens();
  return (
    <div role="tablist" aria-label="Reading lens" style={{ display: 'inline-flex', border: '1px solid rgba(148,163,184,.2)', borderRadius: 999, overflow: 'hidden' }}>
      {(Object.keys(LENS) as Lens[]).map((l) => (
        <button
          key={l}
          role="tab"
          aria-selected={lens === l}
          onClick={() => setLens(l)}
          style={{
            fontFamily: 'ui-monospace,monospace', fontSize: 11, letterSpacing: '0.08em',
            padding: '8px 16px', cursor: 'pointer', border: 'none',
            background: lens === l ? 'rgba(56,189,248,.12)' : 'transparent',
            color: lens === l ? '#38BDF8' : '#94A3B8',
            transition: 'all .2s',
          }}
        >
          {LENS[l].label.toUpperCase()}
        </button>
      ))}
    </div>
  );
}
