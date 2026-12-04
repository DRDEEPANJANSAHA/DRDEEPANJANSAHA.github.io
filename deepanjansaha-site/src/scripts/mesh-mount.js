// Lazy Three.js hydration for the hero.
//
// The kill-switch value (PUBLIC_ENABLE_3D) is rendered into the #mesh3d-gate
// data attribute SERVER-side by index.astro, so this module contains no
// build-time expression injection — it is plain, bundleable JS.
//
// Ships as an external module chunk (CSP: script-src 'self').
// Runs once the DOM is ready; keeps the static blueprint on any failure.

export function mountMesh3D() {
  var gate = document.getElementById('mesh3d-gate');
  if (!gate || gate.getAttribute('data-enabled') !== 'true') return; // 3D off -> blueprint stays
  var mount = document.querySelector('[data-containment-mesh]');
  if (!mount) return;

  var doMount = function () {
    import('../components/ContainmentMesh3D.tsx')
      .then(function (m) {
        m.mountContainmentMesh();
      })
      .catch(function () {
        /* chunk or WebGL failure: keep the static blueprint, zero layout shift */
      });
  };

  if ('requestIdleCallback' in window) {
    requestIdleCallback(doMount, { timeout: 2500 });
  } else {
    setTimeout(doMount, 400);
  }
}

// Self-execute when the document is ready.
if (typeof document !== 'undefined') {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mountMesh3D);
  } else {
    mountMesh3D();
  }
}
