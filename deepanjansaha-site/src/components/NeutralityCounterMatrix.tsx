/**
 * NeutralityCounterMatrix — counter-positioning ("Switzerland" posture) vs four
 * competitor archetypes. Deliberately archetype-based (no named vendors) to
 * eliminate defamation/FUD surface. Filterable by concern dimension.
 * All claims are structural, not "we're #1" marketing.
 */
import { useState } from 'react';

type Dim = 'conflict' | 'depth' | 'margin' | 'trust';

const DIMS: { id: Dim; label: string }[] = [
  { id: 'conflict', label: 'Structural Conflict' },
  { id: 'depth', label: 'Architectural Depth' },
  { id: 'margin', label: 'Economics' },
  { id: 'trust', label: 'Trust Surface' },
];

interface Archetype {
  name: string;
  tag: string;
  position: string;
  cells: Record<Dim, string>;
}

const ARCHETYPES: Archetype[] = [
  {
    name: 'Single-Cloud Hyperscalers',
    tag: 'vendor',
    position: 'Sell the model, the cloud, and the audit of their own stack.',
    cells: {
      conflict: 'Structural: self-auditing across multi-cloud and rival models is out of scope for their P&L.',
      depth: 'Deep, but scoped to their own platform; cross-vendor and air-gapped BFSI work is not their center of gravity.',
      margin: 'Capital-subsidized; economics invert for the customer post-commit.',
      trust: 'One vendor owns inference, identity, and evidence — single point of capture.',
    },
  },
  {
    name: 'Legacy Seat/Appliance Cyber Titans',
    tag: 'legacy',
    position: 'Renewal-locked estates, kernel-brittle agents, slideware "AI" claims.',
    cells: {
      conflict: 'Post-M&A renewal hikes and renewal-locked pricing; value moves to support, not outcomes.',
      depth: 'Strong SOC discipline, weak on LLM/agentic attack surfaces; drivers brittle on modern estates.',
      margin: 'High-gross-margin renewals, low marginal innovation — slideware AI claims, not containment math.',
      trust: 'Opaque upgrade paths; SBOM/VEX readiness often retrofitted, not native.',
    },
  },
  {
    name: 'Prompt-Wrapper AI Startups',
    tag: 'wrapper',
    position: 'Probabilistic filters in front of rented intelligence.',
    cells: {
      conflict: 'No proprietary containment: filters collapse under indirect injection and zero-click chains.',
      depth: 'Thin: prompt hygiene, not deterministic policy, identity, or hardware isolation.',
      margin: 'Roughly 53% of COGS is rented LLM inference; filter miss = rework, not resilience.',
      trust: 'The "moat" is a prompt file; verifiable depth is scarce on audit.',
    },
  },
  {
    name: 'FOMO EdTech / Directory Marketers',
    tag: 'directory',
    position: 'Certification urgency and lead magnets over architectural work.',
    cells: {
      conflict: 'Selling anxiety, not containment: zero public code, zero reproducible artifacts.',
      depth: 'Checklist literacy without policy engines, identity, or TEE work — depth stops at slides.',
      margin: 'Volume-based; outcome uncorrelated with residual-risk reduction.',
      trust: 'Dark-pattern urgency destroys the trust surface it claims to build.',
    },
  },
];

export function NeutralityCounterMatrix() {
  const [dim, setDim] = useState<Dim>('conflict');
  return (
    <div>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 18 }}>
        {DIMS.map((d) => (
          <button
            key={d.id}
            onClick={() => setDim(d.id)}
            style={{
              fontFamily: 'ui-monospace,monospace', fontSize: 11, letterSpacing: '0.06em',
              padding: '7px 14px', borderRadius: 999, cursor: 'pointer',
              border: `1px solid ${dim === d.id ? '#38BDF8' : 'rgba(148,163,184,.2)'}`,
              background: dim === d.id ? 'rgba(56,189,248,.1)' : 'transparent',
              color: dim === d.id ? '#38BDF8' : '#94A3B8',
            }}
            aria-pressed={dim === d.id}
          >
            {d.label.toUpperCase()}
          </button>
        ))}
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 14 }}>
        {ARCHETYPES.map((a) => (
          <article key={a.name} className="glass" style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <strong style={{ color: '#fff', fontSize: 14, fontFamily: 'Space Grotesk, system-ui' }}>{a.name}</strong>
              <span style={{ fontFamily: 'ui-monospace,monospace', fontSize: 10, color: '#64748B' }}>{a.tag}</span>
            </div>
            <p style={{ fontSize: 12.5, color: '#94A3B8', margin: 0 }}>{a.position}</p>
            <div style={{ fontSize: 13, color: '#E2E8F0', lineHeight: 1.6, marginTop: 4 }}>
              <span style={{ fontFamily: 'ui-monospace,monospace', fontSize: 10, color: '#38BDF8', letterSpacing: '0.1em', display: 'block', marginBottom: 6 }}>
                {DIMS.find((d) => d.id === dim)!.label.toUpperCase()}
              </span>
              {a.cells[dim]}
            </div>
          </article>
        ))}
      </div>
      <p style={{ marginTop: 14, fontSize: 12.5, color: '#64748B', fontFamily: 'ui-monospace,monospace' }}>
        Posture: strict neutrality. We hold no vendor equity and sell no seats — only a measured, verifiable containment
        architecture you own. Archetypes are structural, not names; name-and-shame creates defamation surface we don't take.
      </p>
    </div>
  );
}
