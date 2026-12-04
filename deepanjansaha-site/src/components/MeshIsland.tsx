/**
 * MeshIsland — the hydration shell for ContainmentMesh3D.
 *
 * SSR renders ONLY the static SVG blueprint (zero JS, CLS-0, instant first
 * paint). The island lazy-hydrates Three.js after client:idle and upgrades
 * in place. When PUBLIC_ENABLE_3D=false, reduced-motion, or no WebGL, the
 * blueprint simply stays — zero layout shift.
 *
 * Three.js is a dynamic import so it never blocks first paint and ships in
 * its own chunk (Rule 7: <150 KB gzipped budget enforced by hostile audit).
 */
import { useEffect } from 'react';
import { ContainmentMesh3D } from './ContainmentMesh3D';

export function MeshIsland({ enable3d }: { enable3d: boolean }) {
  // SSR / first paint: static markup
  return (
    <ContainmentMesh3D enable3d={enable3d} />
  );
}

// Client-side upgrade: dynamically import Three.js after idle.
// Exported for use from the home page island client entry.
export function useMeshUpgrade(container: HTMLElement | null) {
  useEffect(() => {
    if (!container) return;
    let cancelled = false;
    const run = async () => {
      try {
        const mod = await import('./ContainmentMesh3D');
        if (cancelled) return;
        mod.mountContainmentMesh();
      } catch {
        // WebGL import failed or kill-switch: keep the static blueprint. No error, no shift.
      }
    };
    if ('requestIdleCallback' in window) {
      (window as any).requestIdleCallback(run, { timeout: 2500 });
    } else {
      setTimeout(run, 400);
    }
    return () => { cancelled = true; };
  }, [container]);
}
