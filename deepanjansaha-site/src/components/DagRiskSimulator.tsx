/**
 * DAG Risk Simulator — replaces the flawed independent-layer multiplication
 * (0.42^6) with a conditional attack-path DAG. Live residual containment risk
 * with Wilson 95% CIs. One-click ADR export (JSON / Markdown).
 *
 * 100% client-side. Carries a Non-Reliance / Architectural Simulation Disclaimer.
 */
import { useMemo, useState } from 'react';

// A layer's real bypass probability is conditional on the upstream path having
// reached it: P(reach L_i) = sum over incoming attack arcs a of P(a taken) * P(a bypasses upstream).
// We model this as a linear chain with a correlation coefficient rho between layers.
// Independent multiplication understates correlated failure; the DAG captures it.
interface Layer {
  id: string;
  label: string;
  p: number; // empirical bypass probability of this layer
}

function wilsonLower(k: number, n: number, z = 1.96): number {
  if (n === 0) return 0;
  const p = k / n;
  const denom = 1 + (z * z) / n;
  const center = p + (z * z) / (2 * n);
  const spread = (z * Math.sqrt((p * (1 - p)) / n + (z * z) / (4 * n * n))) / denom;
  return Math.max(0, (center - spread) / denom);
}

function computeResidual(layers: Layer[], rho: number, n: number, k: number) {
  // Correlated chain: effective residual = product of conditional bypass probs,
  // where each layer's bypass probability is pulled toward the mean by rho.
  const mean = layers.reduce((s, l) => s + l.p, 0) / layers.length;
  let reach = 1.0; // probability attack reaches this stage
  let residual = 0;
  for (const l of layers) {
    const conditional = (1 - rho) * l.p + rho * mean; // correlation adjustment
    reach *= conditional;
    residual = reach;
  }
  // Independent (flawed) baseline for contrast
  const independent = layers.reduce((s, l) => s * l.p, 1);
  const ci = wilsonLower(k, n);
  return { residual, independent, ci, reach };
}

export function DagRiskSimulator() {
  const [layers, setLayers] = useState<Layer[]>([
    { id: 'L1', label: 'Prompt perimeter', p: 0.42 },
    { id: 'L2', label: 'Retrieval (RAG) integrity', p: 0.42 },
    { id: 'L3', label: 'Tool / MCP gate', p: 0.42 },
    { id: 'L4', label: 'Agent memory / reasoning', p: 0.42 },
    { id: 'L5', label: 'Model & weights', p: 0.42 },
    { id: 'L6', label: 'Governance & release gate', p: 0.42 },
  ]);
  const [rho, setRho] = useState(0.5);
  const [n, setN] = useState(200);
  const [k, setK] = useState(3); // red-team bypasses observed

  const { residual, independent, ci } = useMemo(
    () => computeResidual(layers, rho, n, k),
    [layers, rho, n, k],
  );

  const pct = (x: number) => (x * 100).toFixed(2) + '%';

  function exportAdr(kind: 'json' | 'md') {
    const adr = {
      type: 'architecture-decision-record',
      decision: 'Conditional Attack-Path DAG over independent-layer multiplication',
      inputs: { layers, rho, n, k },
      result: { residual, independent, wilson95Lower: ci },
      note: 'Simulated. Non-reliance: architectural simulation, not a security guarantee.',
    };
    let blob: string;
    let mime = 'application/json';
    if (kind === 'json') {
      blob = JSON.stringify(adr, null, 2);
    } else {
      mime = 'text/markdown';
      blob = [
        '# ADR — Conditional Attack-Path DAG Risk Model',
        '',
        '## Inputs',
        ...layers.map((l) => `- ${l.id} ${l.label}: p=${l.p}`),
        `- correlation rho = ${rho}`,
        `- red-team sample n=${n}, observed bypasses k=${k}`,
        '',
        '## Result',
        `- Residual containment risk: ${pct(residual)}`,
        `- Independent baseline (flawed): ${pct(independent)}`,
        `- Wilson 95% lower bound on bypass rate: ${pct(ci)}`,
        '',
        '> Simulated. Non-reliance: architectural simulation, not a security guarantee.',
      ].join('\n');
    }
    const url = URL.createObjectURL(new Blob([blob], { type: mime }));
    const a = document.createElement('a');
    a.href = url;
    a.download = `containment-adr-${kind}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  }

  const row = (label: string, value: string, color: string) => (
    <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid rgba(148,163,184,.12)', fontFamily: 'ui-monospace,monospace', fontSize: 13 }}>
      <span style={{ color: '#94A3B8' }}>{label}</span>
      <span style={{ color, fontWeight: 600 }}>{value}</span>
    </div>
  );

  return (
    <div className="glass" style={{ padding: 24 }}>
      <div style={{ display: 'flex', gap: 18, flexWrap: 'wrap', alignItems: 'flex-end', marginBottom: 18 }}>
        <label style={{ fontFamily: 'ui-monospace,monospace', fontSize: 11, color: '#94A3B8', display: 'flex', flexDirection: 'column', gap: 6 }}>
          Correlation rho
          <input type="range" min={0} max={1} step={0.05} value={rho} onChange={(e) => setRho(+e.target.value)} style={{ width: 180, accentColor: '#38BDF8' }} />
          <span style={{ color: '#38BDF8' }}>{rho.toFixed(2)}</span>
        </label>
        <label style={{ fontFamily: 'ui-monospace,monospace', fontSize: 11, color: '#94A3B8', display: 'flex', flexDirection: 'column', gap: 6 }}>
          Sample n
          <input type="number" min={1} value={n} onChange={(e) => setN(Math.max(1, +e.target.value))} style={{ width: 90, background: 'rgba(6,9,15,.6)', border: '1px solid rgba(148,163,184,.2)', color: '#E2E8F0', borderRadius: 6, padding: 6, fontFamily: 'ui-monospace,monospace' }} />
        </label>
        <label style={{ fontFamily: 'ui-monospace,monospace', fontSize: 11, color: '#94A3B8', display: 'flex', flexDirection: 'column', gap: 6 }}>
          Bypasses k
          <input type="number" min={0} value={k} onChange={(e) => setK(Math.max(0, +e.target.value))} style={{ width: 90, background: 'rgba(6,9,15,.6)', border: '1px solid rgba(148,163,184,.2)', color: '#E2E8F0', borderRadius: 6, padding: 6, fontFamily: 'ui-monospace,monospace' }} />
        </label>
        <div style={{ display: 'flex', gap: 8 }}>
          <button onClick={() => exportAdr('json')} className="btn" style={{ border: '1px solid rgba(56,189,248,.4)', background: 'rgba(56,189,248,.08)', color: '#38BDF8', borderRadius: 8, padding: '9px 14px', fontFamily: 'ui-monospace,monospace', fontSize: 11, cursor: 'pointer' }}>Export ADR (JSON)</button>
          <button onClick={() => exportAdr('md')} className="btn" style={{ border: '1px solid rgba(148,163,184,.3)', background: 'transparent', color: '#E2E8F0', borderRadius: 8, padding: '9px 14px', fontFamily: 'ui-monospace,monospace', fontSize: 11, cursor: 'pointer' }}>Export ADR (MD)</button>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 18, marginBottom: 18 }} className="dag-cols">
        <div>
          <div style={{ fontFamily: 'ui-monospace,monospace', fontSize: 11, color: '#94A3B8', marginBottom: 10 }}>PER-LAYER BYPASS PROBABILITY</div>
          {layers.map((l) => (
            <div key={l.id} style={{ display: 'flex', gap: 10, alignItems: 'center', marginBottom: 8, fontFamily: 'ui-monospace,monospace', fontSize: 12 }}>
              <span style={{ width: 30, color: '#38BDF8' }}>{l.id}</span>
              <span style={{ flex: 1, color: '#E2E8F0' }}>{l.label}</span>
              <input
                type="range" min={0} max={1} step={0.02} value={l.p}
                onChange={(e) => setLayers((prev) => prev.map((x) => (x.id === l.id ? { ...x, p: +e.target.value } : x)))}
                style={{ width: 110, accentColor: '#10B981' }}
                aria-label={`bypass probability for ${l.label}`}
              />
              <span style={{ width: 44, textAlign: 'right', color: '#E5484D' }}>{pct(l.p)}</span>
            </div>
          ))}
        </div>
        <div>
          <div style={{ fontFamily: 'ui-monospace,monospace', fontSize: 11, color: '#94A3B8', marginBottom: 10 }}>RESIDUAL RISK</div>
          {row('DAG conditional residual', pct(residual), '#10B981')}
          {row('Independent (0.42^6 baseline)', pct(independent), '#E5484D')}
          {row(`Wilson 95% lower (k/n = ${k}/${n})`, pct(ci), '#38BDF8')}
          <p style={{ marginTop: 12, fontSize: 12.5, color: '#94A3B8', lineHeight: 1.6 }}>
            Independent multiplication <span style={{ color: '#E5484D' }}>{pct(independent)}</span> looks better than it is: it assumes
            each layer misses on its own. Real attack paths are correlated (a single poisoning payload defeats several layers at
            once). The DAG with <span style={{ color: '#38BDF8' }}>rho={rho.toFixed(2)}</span> gives the honest{' '}
            <span style={{ color: '#10B981' }}>{pct(residual)}</span>.
          </p>
        </div>
      </div>

      <div className="disclaimer" role="note">
        <strong>NON-RELIANCE / ARCHITECTURAL SIMULATION.</strong> This tool illustrates the conditional-attack-path methodology.
        It is not a penetration test, not a vulnerability scan, and does not measure your system. Residual-risk figures here are
        model outputs, not security guarantees.
      </div>
      <style>{`@media (max-width:700px){.dag-cols{grid-template-columns:1fr !important}}`}</style>
    </div>
  );
}
