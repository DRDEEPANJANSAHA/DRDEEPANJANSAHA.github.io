/**
 * ContainmentMesh3D — SSR-safe hero shell + client mount.
 *
 * SSR / first paint: renders ONLY the static SVG blueprint (no three.js import
 * at module level — the module stays out of the first-paint bundle graph).
 *
 * mountContainmentMesh(): browser-only, dynamically imports 'three' and
 * upgrades the [data-containment-mesh] node in place (zero layout shift).
 *
 * Degrade conditions (keep the blueprint, no error):
 *   - PUBLIC_ENABLE_3D=false (page-level gating, no mount call)
 *   - prefers-reduced-motion: reduce
 *   - no WebGL context
 *   - three.js chunk fails to load
 *
 * Perf invariants: DPR capped at min(devicePixelRatio, 2); render loop
 * auto-paused off-screen via IntersectionObserver; procedural geometry only.
 */
import type { WebGLRenderer } from 'three';

type THREE = typeof import('three');

// SSR-safe shell: three-free. The home page mounts this with client:load and
// calls mountContainmentMesh after idle — the static SVG already painted.
export function ContainmentMesh3D({ enable3d = true }: { enable3d?: boolean }) {
  if (!enable3d) return <BlueprintShell />;
  return (
    <div
      data-containment-mesh
      style={{ height: '100svh', minHeight: 520, position: 'relative', background: '#06090F' }}
      aria-label="Autonomous AI containment boundary — interactive 3D topology (blueprint shown until 3D hydrates)"
    >
      <StaticBlueprint />
    </div>
  );
}

export function BlueprintShell() {
  return (
    <div
      data-containment-blueprint
      style={{ height: '100svh', minHeight: 520, position: 'relative', overflow: 'hidden', background: '#06090F' }}
      aria-label="Static architectural blueprint of an autonomous AI containment boundary"
    >
      <StaticBlueprint />
    </div>
  );
}

function StaticBlueprint() {
  return (
    <svg
      data-blueprint-svg
      viewBox="0 0 1200 800"
      style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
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
  );
}

// ---- Browser-only mount (never called during SSR) ----------------------------

export async function mountContainmentMesh(): Promise<void> {
  const container = document.querySelector<HTMLElement>('[data-containment-mesh]');
  if (!container) return;

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let gl: WebGLRenderingContext | null = null;
  try {
    gl = document.createElement('canvas').getContext('webgl2') || document.createElement('canvas').getContext('webgl');
  } catch {
    gl = null;
  }
  if (reduced || !gl) return; // blueprint stays — CLS 0, no error

  let THREE: THREE;
  try {
    THREE = await import('three');
  } catch {
    return; // chunk failed — blueprint stays
  }

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2)); // DPR cap
  renderer.setSize(container.clientWidth, container.clientHeight);

  // Remove the static blueprint (already painted) and insert the canvas in place.
  const svg = container.querySelector('[data-blueprint-svg]');
  if (svg) svg.remove();
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(50, container.clientWidth / container.clientHeight, 0.1, 100);
  camera.position.set(0, 0, 7);

  const group = new THREE.Group();
  scene.add(group);
  group.add(buildPerimeter(THREE));
  group.add(buildGate(THREE));
  const core = new THREE.Mesh(
    new THREE.IcosahedronGeometry(1.1, 1),
    new THREE.MeshBasicMaterial({ color: 0x10b981, wireframe: true, transparent: true, opacity: 0.85 }),
  );
  group.add(core);

  let running = true;
  let raf = 0;
  const pointer = { x: 0, y: 0 };

  function onResize() {
    camera.aspect = container!.clientWidth / container!.clientHeight;
    camera.updateProjectionMatrix();
    renderer!.setSize(container!.clientWidth, container!.clientHeight);
    renderer!.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  }
  window.addEventListener('resize', onResize);

  function onPointer(e: PointerEvent) {
    const r = container!.getBoundingClientRect();
    pointer.x = ((e.clientX - r.left) / r.width - 0.5) * 0.6;
    pointer.y = ((e.clientY - r.top) / r.height - 0.5) * 0.6;
  }
  window.addEventListener('pointermove', onPointer, { passive: true });

  function tick() {
    if (!running) return;
    const t = performance.now() * 0.0004;
    group.rotation.y = t * 0.3;
    core.rotation.y = t * 0.8;
    group.rotation.x += (pointer.y - group.rotation.x) * 0.04;
    group.rotation.z += (pointer.x - group.rotation.z) * 0.04;
    renderer!.render(scene, camera);
    raf = requestAnimationFrame(tick);
  }

  const io = new IntersectionObserver(
    (entries) => {
      const visible = entries[0].isIntersecting;
      if (visible && !running) {
        running = true;
        raf = requestAnimationFrame(tick);
      } else if (!visible && running) {
        running = false;
        cancelAnimationFrame(raf);
      }
    },
    { threshold: 0.05 },
  );
  io.observe(container);

  raf = requestAnimationFrame(tick);
}

function buildPerimeter(THREE: THREE) {
  const g = new THREE.Group();
  const curve = new THREE.CatmullRomCurve3(
    [
      new THREE.Vector3(3.4, 1.2, 0),
      new THREE.Vector3(2.2, -2.6, 1.4),
      new THREE.Vector3(-2.8, -1.6, -1.2),
      new THREE.Vector3(-1.4, 2.4, -1.8),
      new THREE.Vector3(3.4, 1.2, 0),
    ],
    true,
  );
  const tube = new THREE.TubeGeometry(curve, 200, 0.03, 8, true);
  g.add(new THREE.Mesh(tube, new THREE.MeshBasicMaterial({ color: 0xe5484d, transparent: true, opacity: 0.55 })));
  const dotGeo = new THREE.SphereGeometry(0.05, 8, 8);
  const dotMat = new THREE.MeshBasicMaterial({ color: 0xe5484d });
  const count = 60;
  const inst = new THREE.InstancedMesh(dotGeo, dotMat, count);
  const m = new THREE.Matrix4();
  for (let i = 0; i < count; i++) {
    const p = curve.getPointAt(i / count);
    m.setPosition(p);
    inst.setMatrixAt(i, m);
  }
  g.add(inst);
  return g;
}

function buildGate(THREE: THREE) {
  const g = new THREE.Group();
  for (let ring = 0; ring < 3; ring++) {
    const r = 1.4 + ring * 0.6;
    const geo = new THREE.TorusGeometry(r, 0.05, 8, 6);
    g.add(
      new THREE.Mesh(
        geo,
        new THREE.MeshBasicMaterial({
          color: ring === 1 ? 0x10b981 : 0x38bdf8,
          transparent: true,
          opacity: ring === 1 ? 0.5 : 0.4,
        }),
      ),
    );
  }
  return g;
}
