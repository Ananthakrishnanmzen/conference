import gsap from 'gsap';

export function buildMasterTimeline({
  camera,
  bloomPass,
  starfield,
  digitalGlobe,
  text3D,
  orbitalSwoosh,
  svgEl,
  onComplete,
}) {
  const tl = gsap.timeline({
    onComplete: () => {
      onComplete?.();
    },
  });

  // Query SVG elements safely
  const q = (sel) => svgEl?.querySelector(sel);
  const qAll = (sel) => (svgEl ? Array.from(svgEl.querySelectorAll(sel)) : []);

  const whiteBand = q('#seal-white-band');
  const icacetVec = q('#seal-icacet-text');
  const badge11th = q('#seal-11th-badge');
  const chevronLeft = q('#chevron-left');
  const chevronRight = q('#chevron-right');
  const year2027 = q('#seal-2027-text');
  const circuitBranches = qAll('.circuit-branch');
  const circuitNodes = qAll('.circuit-node');
  const outerWhiteRing = q('#seal-outer-white-ring');
  const topClipRect = q('#top-text-clip-rect');
  const bottomClipRect = q('#bottom-text-clip-rect');
  const divLeft = q('#seal-divider-left');
  const divRight = q('#seal-divider-right');
  const hudOuter = q('#seal-hud-outer');
  const hudInner = q('#seal-hud-inner');
  const tickClusters = qAll('.hud-tick-cluster');
  const accentDots = qAll('.hud-accent-dot');
  const glintSweep = q('#seal-glint-sweep');

  // Initial Reset State
  starfield.setOpacity(0);
  text3D.setOrbitalProgress(0);
  text3D.setOpacity(1);
  text3D.flareMat.opacity = 0;
  orbitalSwoosh.setProgress(0);
  digitalGlobe.uniforms.uRevealSweep.value = 1.1;
  bloomPass.strength = 0.3;

  camera.position.set(-1.4, 1.18, 1.35);
  camera.fov = 46;
  camera.updateProjectionMatrix();
  camera.lookAt(0.2, 0.72, -0.35);

  if (svgEl) {
    gsap.set(svgEl, { autoAlpha: 0 });
    gsap.set(whiteBand, { scaleX: 0, opacity: 0 });
    gsap.set(icacetVec, { opacity: 0 });
    gsap.set(badge11th, { scale: 0.7, opacity: 0 });
    gsap.set([chevronLeft, chevronRight], { strokeDasharray: 80, strokeDashoffset: 80, opacity: 0 });
    gsap.set(year2027, { y: 12, opacity: 0 });
    gsap.set(circuitBranches, { strokeDasharray: 120, strokeDashoffset: 120, opacity: 0 });
    gsap.set(circuitNodes, { scale: 0, opacity: 0, transformOrigin: 'center center' });
    gsap.set(outerWhiteRing, { scale: 0.88, opacity: 0 });
    gsap.set([topClipRect, bottomClipRect], { attr: { x: 500, width: 0 } });
    gsap.set([divLeft, divRight], { scale: 0, rotation: -45, opacity: 0 });
    gsap.set(hudOuter, { scale: 1.12, rotation: 28, opacity: 0 });
    gsap.set(hudInner, { scale: 1.12, rotation: -22, opacity: 0 });
    gsap.set(tickClusters, { opacity: 0 });
    gsap.set(accentDots, { opacity: 0 });
    gsap.set(glintSweep, { x: -650, opacity: 0 });
  }

  // ==================== PHASE 0: Pre-Ignition (0.0s - 0.4s) ====================
  const starState = { opacity: 0 };
  tl.to(
    starState,
    {
      opacity: 1,
      duration: 0.4,
      onUpdate: () => starfield.setOpacity(starState.opacity),
    },
    0
  );

  // ==================== PHASE 1: Orbital Horizon Flyover (0.4s - 2.4s) ====================
  const camLook = { x: 0.2, y: 0.72, z: -0.35 };
  tl.to(
    camera.position,
    {
      x: 1.35,
      y: 0.5,
      z: 2.85,
      duration: 2.0,
      ease: 'power2.inOut',
      onUpdate: () => camera.lookAt(camLook.x, camLook.y, camLook.z),
    },
    0.4
  );

  tl.to(
    digitalGlobe.globeMesh.rotation,
    {
      y: '+=0.55',
      duration: 2.0,
      ease: 'none',
    },
    0.4
  );

  tl.to(
    digitalGlobe.uniforms.uRevealSweep,
    {
      value: 0,
      duration: 1.8,
      ease: 'power1.inOut',
    },
    0.5
  );

  // Sunburst Flare peak at 1.2s (controlled bloom: max 0.45)
  tl.to(text3D.flareMat, { opacity: 0.65, duration: 0.55, ease: 'power2.out' }, 0.85);
  tl.to(bloomPass, { strength: 0.45, duration: 0.55, ease: 'power2.out' }, 0.85);
  tl.to(text3D.flareMat, { opacity: 0.16, duration: 0.7, ease: 'power2.inOut' }, 1.45);
  tl.to(bloomPass, { strength: 0.32, duration: 0.7, ease: 'power2.inOut' }, 1.45);

  // ==================== PHASE 2: 3D ICACET Sweeping Swoop (2.0s - 4.4s) ====================
  const textState = { progress: 0 };
  tl.to(
    textState,
    {
      progress: 1,
      duration: 2.25,
      ease: 'power3.inOut',
      onUpdate: () => text3D.setOrbitalProgress(textState.progress),
    },
    2.0
  );

  tl.to(
    camLook,
    {
      x: 0,
      y: 0,
      z: 0,
      duration: 2.1,
      ease: 'power3.out',
    },
    2.1
  );

  tl.to(
    camera.position,
    {
      x: 0,
      y: 0,
      z: 5.4,
      duration: 2.2,
      ease: 'power3.out',
      onUpdate: () => {
        camera.lookAt(camLook.x, camLook.y, camLook.z);
      },
    },
    2.1
  );

  tl.to(
    camera,
    {
      fov: 38,
      duration: 2.2,
      ease: 'power3.out',
      onUpdate: () => camera.updateProjectionMatrix(),
    },
    2.1
  );

  // ==================== PHASE 3: Orbital Swoosh, White Band & Core Lock-In (4.2s - 5.6s) ====================
  const swooshState = { p: 0 };
  tl.to(
    swooshState,
    {
      p: 1,
      duration: 0.9,
      ease: 'expo.out',
      onUpdate: () => orbitalSwoosh.setProgress(swooshState.p),
    },
    4.2
  );

  if (svgEl) {
    tl.set(svgEl, { autoAlpha: 1 }, 4.3);
    tl.to(
      whiteBand,
      { scaleX: 1, opacity: 1, duration: 0.6, ease: 'power3.out' },
      4.32
    );

    // Softened 3D-to-2D cross-fade handoff
    const fade3d = { op: 1 };
    tl.to(
      fade3d,
      {
        op: 0,
        duration: 0.45,
        ease: 'power2.inOut',
        onUpdate: () => text3D.setOpacity(fade3d.op),
      },
      4.38
    );
    tl.to(icacetVec, { opacity: 1, duration: 0.45, ease: 'power2.inOut' }, 4.38);

    // Smooth cinematic settle
    tl.fromTo(
      svgEl,
      { scale: 1.02 },
      { scale: 1, duration: 0.4, ease: 'power2.out' },
      4.45
    );

    // 4.8s: 11TH Hexagon Badge + Gold Chevrons
    tl.to(
      badge11th,
      { scale: 1, opacity: 1, duration: 0.45, ease: 'back.out(1.7)' },
      4.8
    );
    tl.to(
      [chevronLeft, chevronRight],
      { strokeDashoffset: 0, opacity: 1, duration: 0.45, ease: 'power2.out' },
      4.85
    );

    // 5.0s: 2027 Gold Year + Cyan Circuit Branches
    tl.to(
      year2027,
      { y: 0, opacity: 1, duration: 0.45, ease: 'power2.out' },
      5.0
    );
    tl.to(
      circuitBranches,
      { strokeDashoffset: 0, opacity: 1, duration: 0.5, stagger: 0.05, ease: 'power2.out' },
      5.08
    );
    tl.to(
      circuitNodes,
      { scale: 1, opacity: 1, duration: 0.3, stagger: 0.04, ease: 'back.out(2)' },
      5.25
    );

    // ==================== PHASE 4: Outer Seal & Tech HUD Reveal (5.4s - 7.2s) ====================
    tl.to(
      outerWhiteRing,
      { scale: 1, opacity: 1, duration: 0.6, ease: 'power3.out' },
      5.4
    );

    tl.to(
      [topClipRect, bottomClipRect],
      { attr: { x: 60, width: 880 }, duration: 0.75, ease: 'power2.out' },
      5.6
    );

    tl.to(
      [divLeft, divRight],
      { scale: 1, rotation: 0, opacity: 1, duration: 0.45, ease: 'back.out(2)' },
      5.75
    );

    tl.to(
      hudOuter,
      { scale: 1, rotation: 0, opacity: 1, duration: 0.8, ease: 'expo.out' },
      5.8
    );
    tl.to(
      hudInner,
      { scale: 1, rotation: 0, opacity: 1, duration: 0.8, ease: 'expo.out' },
      5.8
    );

    tl.to(
      tickClusters,
      { opacity: 1, duration: 0.25, stagger: 0.04 },
      6.25
    );

    // LED blink twice then lock
    tl.to(accentDots, { opacity: 1, duration: 0.1 }, 6.35);
    tl.to(accentDots, { opacity: 0.15, duration: 0.1 }, 6.48);
    tl.to(accentDots, { opacity: 1, duration: 0.12 }, 6.62);

    // ==================== PHASE 5: Hero Light Sweep & Final Climax (7.2s - 8.2s) ====================
    tl.to(
      glintSweep,
      { x: 1150, opacity: 1, duration: 0.75, ease: 'power2.inOut' },
      7.2
    );
    tl.to(glintSweep, { opacity: 0, duration: 0.15 }, 7.85);
  }

  // Final Bloom Swell (capped <= 0.44)
  tl.to(bloomPass, { strength: 0.44, duration: 0.35, ease: 'power2.out' }, 7.2);
  tl.to(text3D.flareMat, { opacity: 0.48, duration: 0.35, ease: 'power2.out' }, 7.2);
  tl.to(bloomPass, { strength: 0.32, duration: 0.65, ease: 'power2.inOut' }, 7.6);
  tl.to(text3D.flareMat, { opacity: 0.14, duration: 0.65, ease: 'power2.inOut' }, 7.6);

  // Hold cleanly until 8.5s
  tl.to({}, { duration: 0.25 }, 8.25);

  return tl;
}
