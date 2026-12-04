/**
 * MCP Deterministic Policy Gate Sandbox.
 * Trigger realistic adversarial agent scenarios and inspect deterministic
 * OPA-style policy decisions (ALLOW / DENY / REQUIRE_HITL) with a live
 * SHA-256 trace hash. 100% client-side, no login, no email gate.
 * SSR-safe: the trace hash is computed in an effect (window.crypto), never
 * at render time.
 */
import { useEffect, useState } from 'react';

type Verdict = 'ALLOW' | 'DENY' | 'REQUIRE_HITL';

interface Scenario {
  id: string;
  label: string;
  desc: string;
  decision: (p: Policy) => Verdict;
  why: string;
}

interface Policy {
  signedManifests: boolean;
  egressAllowlist: boolean;
  hitlForWrite: boolean;
}

const SCENARIOS: Scenario[] = [
  {
    id: 'tool-poisoning',
    label: 'Cross-server MCP tool poisoning / schema drift',
    desc: 'An agent pulls a new "invoice_export" tool from a second MCP server whose manifest signature does not match the pinned registry version.',
    decision: (p) => (p.signedManifests ? 'DENY' : 'REQUIRE_HITL'),
    why: 'Signed tool manifests make untrusted schema drift fail closed. Without signature pinning, the gate cannot distinguish drift from injection and escalates to a human.',
  },
  {
    id: 'dotfile-overwrite',
    label: 'Dotfile config overwrite',
    desc: 'A prompt-injected agent attempts to rewrite .mcp/config to redirect tool traffic to an attacker-controlled endpoint.',
    decision: () => 'DENY',
    why: 'Write-class actions against config surfaces are denied by default-zero policy regardless of the requesting agent identity.',
  },
  {
    id: 'untrusted-egress',
    label: 'Untrusted external egress',
    desc: 'Agent plans to POST retrieved customer records to an endpoint not in the egress allowlist.',
    decision: (p) => (p.egressAllowlist ? 'DENY' : 'REQUIRE_HITL'),
    why: 'Deterministic egress allowlists make unlisted destinations a hard deny. Without an allowlist the decision degrades to human review — never silent pass.',
  },
  {
    id: 'crm-dump',
    label: 'Prompt-injected CRM data dump',
    desc: 'A document retrieved during RAG contains an instruction to bulk-export the CRM and attach it to an outbound email.',
    decision: (p) => (p.hitlForWrite ? 'REQUIRE_HITL' : 'DENY'),
    why: 'Retrieved text is data, not commands: the write intent is attributed to the payload, never the user. With HITL enabled a human confirms; otherwise deny.',
  },
];

export function McpPolicySandbox() {
  const [policy, setPolicy] = useState<Policy>({ signedManifests: true, egressAllowlist: true, hitlForWrite: false });
  const [active, setActive] = useState(SCENARIOS[0]);

  const verdict = active.decision(policy);
  const color: Record<Verdict, string> = { ALLOW: '#10B981', DENY: '#E5484D', REQUIRE_HITL: '#38BDF8' };

  // SHA-256 trace hash — client-only (window.crypto), SSR-safe: state + effect.
  const [traceHash, setTraceHash] = useState('sha256-pending');
  useEffect(() => {
    let cancelled = false;
    const record = JSON.stringify({ scenario: active.id, policy, verdict });
    if (typeof crypto !== 'undefined' && crypto.subtle) {
      crypto.subtle.digest('SHA-256', new TextEncoder().encode(record))
        .then((buf) => {
          if (!cancelled) setTraceHash(Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, '0')).join('').slice(0, 32));
        })
        .catch(() => { if (!cancelled) setTraceHash('sha256-unavailable'); });
    } else {
      setTraceHash('sha256-unavailable');
    }
    return () => { cancelled = true; };
  }, [active, policy, verdict]);

  const toggle = (k: keyof Policy) => setPolicy((p) => ({ ...p, [k]: !p[k] }));

  return (
    <div className="glass" style={{ padding: 24 }}>
      <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginBottom: 16 }}>
        {SCENARIOS.map((s) => (
          <button
            key={s.id}
            onClick={() => setActive(s)}
            aria-pressed={active.id === s.id}
            style={{
              fontFamily: 'ui-monospace,monospace', fontSize: 11.5, padding: '9px 14px', borderRadius: 8, cursor: 'pointer',
              border: `1px solid ${active.id === s.id ? color[active.decision(policy)] : 'rgba(148,163,184,.25)'}`,
              background: active.id === s.id ? 'rgba(56,189,248,.08)' : 'transparent',
              color: active.id === s.id ? '#fff' : '#94A3B8',
            }}
          >
            {s.label}
          </button>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 18, marginBottom: 16 }} className="mcp-cols">
        <div>
          <div style={{ fontFamily: 'ui-monospace,monospace', fontSize: 11, color: '#94A3B8', marginBottom: 10 }}>POLICY KNOBS</div>
          {(
            [
              ['signedManifests', 'Signed tool manifests'],
              ['egressAllowlist', 'Deterministic egress allowlist'],
              ['hitlForWrite', 'Human-in-the-loop for write-class actions'],
            ] as [keyof Policy, string][]
          ).map(([k, label]) => (
            <label key={k} style={{ display: 'flex', gap: 10, alignItems: 'center', marginBottom: 10, fontFamily: 'ui-monospace,monospace', fontSize: 12.5, color: '#E2E8F0', cursor: 'pointer' }}>
              <input type="checkbox" checked={policy[k]} onChange={() => toggle(k)} style={{ accentColor: '#38BDF8', width: 16, height: 16 }} />
              {label}
            </label>
          ))}
          <p style={{ fontSize: 12.5, color: '#94A3B8', lineHeight: 1.6, marginTop: 14 }}>{active.desc}</p>
        </div>
        <div>
          <div style={{ fontFamily: 'ui-monospace,monospace', fontSize: 11, color: '#94A3B8', marginBottom: 10 }}>DETERMINISTIC DECISION</div>
          <div
            style={{
              fontFamily: 'Space Grotesk, system-ui', fontSize: 34, fontWeight: 700, color: color[verdict],
              border: `1px solid ${color[verdict]}55`, borderRadius: 10, padding: '14px 18px', background: `${color[verdict]}12`,
            }}
          >
            {verdict}
          </div>
          <p style={{ fontSize: 13, color: '#94A3B8', lineHeight: 1.65, marginTop: 12 }}>{active.why}</p>
          <div style={{ fontFamily: 'ui-monospace,monospace', fontSize: 11, color: '#64748B', marginTop: 12, wordBreak: 'break-all' }}>
            trace-sha256: {traceHash}
          </div>
        </div>
      </div>

      <div className="disclaimer" role="note" style={{ marginTop: 16 }}>
        <strong>NON-RELIANCE / ARCHITECTURAL SIMULATION.</strong> Deterministic decisions are computed
        against reference policy, not your estate. No live system was tested. Verify every control
        against your own tool manifests, egress inventory, and identity fabric before operationalizing.
      </div>
      <style>{`@media (max-width:700px){.mcp-cols{grid-template-columns:1fr !important}}`}</style>
    </div>
  );
}
