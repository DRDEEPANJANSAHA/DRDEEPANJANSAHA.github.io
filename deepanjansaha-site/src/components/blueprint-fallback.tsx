/**
 * BlueprintFallback — static SVG architectural blueprint.
 * ZERO three.js imports: safe for SSR and first paint (CLS 0, LCP-safe).
 * This is Frame 0; ContainmentMesh3D upgrades in place only after idle.
 */
export function BlueprintFallback() {
  return (
    <div
      data-containment-blueprint
      style={{ height: '100svh', minHeight: 520, position: 'relative', overflow: 'hidden', background: '#06090F' }}
      aria-label="Static architectural blueprint of an autonomous AI containment boundary"
    >
      <svg viewBox="0 0 1200 800" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }} preserveAspectRatio="xMidYMid slice">
        <defs>
          <radialGradient id="core" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#10B981" stopOpacity="0.5" />
            <stop offset="100%" stopColor="#10B981" stopOpacity="0" />
          </radialGradient>
        </defs>
        <g stroke="rgba(56,189,248,0.25)" strokeWidth="1">
          {Array.from({ length: 9 }).map((_, i) => (
            <line key={`h${i}`} x1={i * 150} y1="0" x2={i * 150} y2="800" />
          ))}
          {Array.from({ length: 6 }).map((_, i) => (
            <line key={`v${i}`} x1="0" y1={i * 150} x2="1200" y2={i * 150} />
          ))}
        </g>
        <polygon points="600,120 940,320 940,520 600,700 260,520 260,320" fill="none" stroke="#E5484D" strokeWidth="1.5" strokeOpacity="0.6" />
        <polygon points="600,240 840,390 840,450 600,600 360,450 360,390" fill="none" stroke="#38BDF8" strokeWidth="1.5" strokeOpacity="0.7" />
        <circle cx="600" cy="400" r="120" fill="url(#core)" />
        <circle cx="600" cy="400" r="120" fill="none" stroke="#10B981" strokeWidth="1.5" />
        <text x="600" y="395" textAnchor="middle" fill="#E2E8F0" fontSize="15" fontFamily="ui-monospace,monospace">TEE CORE</text>
        <text x="600" y="415" textAnchor="middle" fill="#64748B" fontSize="11" fontFamily="ui-monospace,monospace">SHA-256 trace pulse</text>
      </svg>
    </div>
  );
}
