import { useEffect, useRef, useState, useCallback } from 'react';
import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';

import { createStarfield } from '../intro3d/scene/createStarfield';
import { createDigitalGlobe } from '../intro3d/scene/createDigitalGlobe';
import { create3DText } from '../intro3d/scene/create3DText';
import { createOrbitalSwoosh } from '../intro3d/scene/createOrbitalSwoosh';
import ConferenceSealSVG from '../intro3d/overlay/ConferenceSealSVG';
import { buildMasterTimeline } from '../intro3d/animation/masterTimeline';
import { soundEngine } from '../intro3d/audio/soundEngine';

export default function CinematicIntro3D({
  standalone = false,
  onAnimationComplete,
}) {
  const containerRef = useRef(null);
  const svgRef = useRef(null);
  const timelineRef = useRef(null);
  const rootGroupRef = useRef(null);
  const isCompletedRef = useRef(false);
  const audioUnlockedRef = useRef(false);

  const [svgSize, setSvgSize] = useState(560);
  const [fadingOut, setFadingOut] = useState(false);

  const triggerExit = useCallback(() => {
    if (standalone) return;
    setFadingOut(true);
    setTimeout(() => {
      onAnimationComplete?.();
    }, 600);
  }, [standalone, onAnimationComplete]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return undefined;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#020712');

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 120);

    const composer = new EffectComposer(renderer);
    composer.addPass(new RenderPass(scene, camera));
    const bloomPass = new UnrealBloomPass(
      new THREE.Vector2(width, height),
      0.3,
      0.45,
      0.86
    );
    composer.addPass(bloomPass);
    composer.addPass(new OutputPass());

    const ambientLight = new THREE.AmbientLight('#0B1E3D', 0.6);
    scene.add(ambientLight);

    const keyLight = new THREE.DirectionalLight('#E0F7FF', 3.5);
    keyLight.position.set(-4, 3.5, 2.5);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight('#00E5FF', 2.5);
    rimLight.position.set(4, 1.5, -3.5);
    scene.add(rimLight);

    const goldFill = new THREE.PointLight('#F5A623', 0.8, 12);
    goldFill.position.set(0, -1.8, 2.6);
    scene.add(goldFill);

    const starfield = createStarfield();
    scene.add(starfield.group);

    const rootGroup = new THREE.Group();
    rootGroupRef.current = rootGroup;
    scene.add(rootGroup);

    const digitalGlobe = createDigitalGlobe();
    rootGroup.add(digitalGlobe.group);

    const text3D = create3DText();
    rootGroup.add(text3D.group);

    const orbitalSwoosh = createOrbitalSwoosh();
    rootGroup.add(orbitalSwoosh.group);

    const syncLayout = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      composer.setSize(w, h);
      bloomPass.setSize(w, h);

      const scaleFactor = w < h ? w / h : 1;
      rootGroup.scale.setScalar(scaleFactor);

      const vHeight = 2 * 5.4 * Math.tan(THREE.MathUtils.degToRad(38 / 2));
      const globeDiameterPx = ((2.0 * scaleFactor) / vHeight) * h;
      const computedSvgSize = Math.min(w * 0.94, globeDiameterPx / 0.516);
      setSvgSize(Math.round(computedSvgSize));
    };

    syncLayout();

    let resizeTimer;
    const handleResize = () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(syncLayout, 60);
    };
    window.addEventListener('resize', handleResize);

    const tl = buildMasterTimeline({
      camera,
      bloomPass,
      starfield,
      digitalGlobe,
      text3D,
      orbitalSwoosh,
      svgEl: svgRef.current,
      onComplete: () => {
        isCompletedRef.current = true;
        if (!standalone) {
          setTimeout(() => {
            triggerExit();
          }, 450);
        }
      },
    });
    timelineRef.current = tl;

    if (prefersReduced) {
      tl.progress(1);
    }

    // Unlock and start sound synchronized to the exact current animation second on first touch/click
    const handleFirstInteraction = async () => {
      if (audioUnlockedRef.current || isCompletedRef.current) return;
      const started = await soundEngine.unlockAndPlayFrom(() =>
        timelineRef.current ? timelineRef.current.time() : 0
      );
      if (started) {
        audioUnlockedRef.current = true;
      }
    };

    window.addEventListener('pointerdown', handleFirstInteraction, { passive: true });
    window.addEventListener('touchend', handleFirstInteraction, { passive: true });
    window.addEventListener('click', handleFirstInteraction, { passive: true });
    window.addEventListener('keydown', handleFirstInteraction, { passive: true });

    const targetTilt = { x: 0, y: 0 };
    const handleMouseMove = (e) => {
      if (!isCompletedRef.current) return;
      const nx = (e.clientX / window.innerWidth - 0.5) * 2;
      const ny = (e.clientY / window.innerHeight - 0.5) * 2;
      targetTilt.y = THREE.MathUtils.degToRad(nx * 4);
      targetTilt.x = THREE.MathUtils.degToRad(-ny * 4);
    };
    window.addEventListener('mousemove', handleMouseMove);

    const clock = new THREE.Clock();
    let rafId = 0;

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const dt = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.getElapsedTime();

      starfield.update(elapsed);
      digitalGlobe.update(dt, elapsed);
      orbitalSwoosh.update(elapsed);

      if (isCompletedRef.current) {
        digitalGlobe.globeMesh.rotation.y += dt * 0.08;
        rootGroup.rotation.y = THREE.MathUtils.lerp(
          rootGroup.rotation.y,
          targetTilt.y,
          0.06
        );
        rootGroup.rotation.x = THREE.MathUtils.lerp(
          rootGroup.rotation.x,
          targetTilt.x,
          0.06
        );
      }

      composer.render();
    };
    animate();

    return () => {
      clearTimeout(resizeTimer);
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('pointerdown', handleFirstInteraction);
      window.removeEventListener('touchend', handleFirstInteraction);
      window.removeEventListener('click', handleFirstInteraction);
      window.removeEventListener('keydown', handleFirstInteraction);
      window.removeEventListener('mousemove', handleMouseMove);
      tl.kill();
      soundEngine.stopAll();
      starfield.dispose();
      digitalGlobe.dispose();
      text3D.dispose();
      orbitalSwoosh.dispose();
      composer.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [standalone, triggerExit]);

  return (
    <div
      className={`fixed inset-0 z-50 bg-[#020712] overflow-hidden select-none transition-opacity duration-[600ms] ease-out ${
        fadingOut ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      <div ref={containerRef} className="absolute inset-0 w-full h-full" />

      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
        <div
          style={{ width: `${svgSize}px`, height: `${svgSize}px` }}
          className="relative flex items-center justify-center"
        >
          <ConferenceSealSVG ref={svgRef} className="w-full h-full" />
        </div>
      </div>
    </div>
  );
}
