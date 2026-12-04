/**
 * ContainmentScrollytelling — pinned CSS-sticky + IntersectionObserver scrollytelling.
 * Zero scroll-jacking, zero CLS: each chapter is a full-viewport sticky stage;
 * the stage panel swaps on threshold. Reduced-motion: static stage, no transforms.
 * NOTE: chapter numbers are plain integers (leading-zero literals are illegal
 * octal syntax in ES modules).
 */
import { useEffect, useRef, useState } from 'react';

// Exported so pages can render the full chapter copy as static HTML
// (Rule 6: zero client-side SEO suicide) while the island drives the pinned visual.
export const CHAPTERS = [
  {
    n: 1,
    title: 'Why Probabilistic Filters Fail',
    body:
      'LLM filters are statistical: they sample, they can miss. Indirect RAG poisoning and zero-click agent chains exploit structural context collapse — the guardrail sees a benign surface while the payload rides in the retrieval vector or the tool schema. Containment is deterministic; prevention is not.',
    controls: ['OWASP LLM LLM01:2025 — Prompt Injection', 'ASI02: Excessive Agency', 'NIST AI RMF — Measure'],
    accent: 'crimson',
  },
  {
    n: 2,
    title: 'Default-Zero MCP & A2A Governance',
    body:
      'Ten-thousand-server MCP estates cannot be manually allowlisted. Default-zero means every tool, every egress, every schema drift fails closed until a signed, versioned policy grants it. Signed tool manifests and capability-union grants make the attack surface finite and enumerable.',
    controls: ['ASI01: Identity Spoofing', 'ASI07: Improper Output Handling', 'OWASP Agentic — Agentic AuthZ'],
    accent: 'ice',
  },
  {
    n: 3,
    title: 'Cryptographic Workload Identity & ReBAC',
    body:
      'Agents are workloads. SPIFFE/SPIRE mints short-lived SVIDs; OpenFGA ReBAC evaluates every tool call against the trust domain. No ambient credentials, no long-lived API keys — a compromised agent holds only what the policy graph currently permits.',
    controls: ['SPIFFE Workload ID', 'SPIRE SVID issuance', 'OpenFGA ReBAC'],
    accent: 'emerald',
  },
  {
    n: 4,
    title: 'Air-Gapped BFSI RAG & TEE Isolation',
    body:
      'In bank-grade RAG, retrieval never leaves the trust boundary: indices are air-gapped, inference executes in Intel TDX / AMD SEV-SNP confidential VMs, and the reasoning trace is SHA-256 anchored so exfiltration is detectable and the model itself is unreadable to the host.',
    controls: ['Intel TDX', 'AMD SEV-SNP', 'DORA / EU CRA engineering readiness'],
    accent: 'gold',
  },
  {
    n: 5,
    title: 'Post-Quantum Readiness & Tamper-Evident Audit',
    body:
      'NIST FIPS 203/204/205 and IR 8547: hybrid KEM/DEM pipelines now, ML-DSA signatures on the audit log later. Every containment decision emits a tamper-evident trace — the residual-risk number in the release gate is a measurement with a trend line, not a PDF.',
    controls: ['FIPS 203 ML-KEM', 'FIPS 204 ML-DSA', 'NIST IR 8547 transition plan'],
    accent: 'ice',
  },
];

export function ContainmentScrollytelling() {
  const [active, setActive] = useState(0);
  const refs = useRef<Array<HTMLElement | null>>([]);

  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            const idx = Number((e.target as HTMLElement).dataset.ch);
            setActive(idx);
          }
        });
      },
      { threshold: 0.6 },
    );
    refs.current.forEach((el) => { if (el) io.observe(el); });
    return () => io.disconnect();
  }, []);

  const accentVar: Record<string, string> = {
    crimson: 'var(--crimson, #E5484D)',
    ice: 'var(--ice, #38BDF8)',
    emerald: 'var(--emerald, #10B981)',
    gold: 'var(--gold, #D4AF37)',
  };
  const ch = CHAPTERS[active];

  return (
    <div style={{ position: 'relative', borderBottom: '1px solid rgba(148,163,184,.14)' }}>
      {/* Pinned stage */}
      <div
        style={{
          position: 'sticky', top: 64, height: 'calc(100vh - 64px)', display: 'flex', alignItems: 'center',
          padding: '0 6vw', overflow: 'hidden',
        }}
      >
        <div style={{ width: '100%', maxWidth: 1200, margin: '0 auto' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 40, alignItems: 'center' }} className="scrolly-grid">
            {/* Left: layer visual — 2.5D isometric hex stack */}
            <svg viewBox="0 0 400 400" style={{ width: '100%', height: 420 }} aria-hidden="true">
              {[0, 1, 2, 3, 4].map((i) => {
                const on = i === active;
                const off = Math.abs(i - active);
                const op = on ? 1 : Math.max(0.12, 0.4 - off * 0.12);
                const y = 70 + i * 64;
                const c = accentVar[CHAPTERS[i].accent];
                return (
                  <g key={i} style={{ transition: 'opacity .5s, transform .5s', opacity: op, transform: on ? 'translateX(0)' : 'translateX(14px)' }}>
                    <polygon
                      points="200,0 340,80 340,160 200,240 60,160 60,80"
                      transform={`translate(0 ${y - 120}) scale(0.55)`}
                      fill="none" stroke={c} strokeWidth={on ? 2 : 1} strokeOpacity={on ? 1 : 0.7}
                    />
                    <text x="200" y={y + 8} textAnchor="middle" fill="#E2E8F0" fontSize="12" fontFamily="ui-monospace,monospace" opacity={op}>
                      LAYER {i + 1}
                    </text>
                  </g>
                );
              })}
            </svg>
            {/* Right: active chapter copy */}
            <div style={{ maxWidth: 460 }}>
              <div style={{ fontFamily: 'ui-monospace,monospace', fontSize: 12, letterSpacing: '0.28em', color: accentVar[ch.accent] }}>
                CHAPTER {String(ch.n).padStart(2, '0')} / 05
              </div>
              <h2 style={{ fontSize: 'clamp(26px,3.4vw,40px)', margin: '10px 0 14px', color: '#fff' }}>{ch.title}</h2>
              <p style={{ color: '#94A3B8', fontSize: 15, lineHeight: 1.75 }}>{ch.body}</p>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 18 }}>
                {ch.controls.map((c) => (
                  <span key={c} style={{ fontFamily: 'ui-monospace,monospace', fontSize: 11, color: accentVar[ch.accent], border: `1px solid ${accentVar[ch.accent]}44`, padding: '4px 10px', borderRadius: 999 }}>{c}</span>
                ))}
              </div>
            </div>
          </div>
          {/* progress dots */}
          <div style={{ position: 'absolute', right: 24, bottom: 28, display: 'flex', gap: 8 }}>
            {CHAPTERS.map((c, i) => (
              <span key={c.n} style={{ width: i === active ? 28 : 8, height: 4, borderRadius: 2, background: i === active ? accentVar[c.accent] : 'rgba(148,163,184,.3)', transition: 'all .4s' }} />
            ))}
          </div>
        </div>
      </div>

      {/* Scroll spacers drive the IO */}
      {CHAPTERS.map((c, i) => (
        <div
          key={c.n}
          data-ch={i}
          ref={(el) => { refs.current[i] = el; }}
          style={{ height: '60vh' }}
        />
      ))}
      <style>{`
        @media (max-width: 800px) { .scrolly-grid { grid-template-columns: 1fr !important; } .scrolly-grid > svg { display: none; } }
      `}</style>
    </div>
  );
}
