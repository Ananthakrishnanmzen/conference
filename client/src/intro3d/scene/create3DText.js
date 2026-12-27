import * as THREE from 'three';
import { Font } from 'three/examples/jsm/loaders/FontLoader.js';
import { TextGeometry } from 'three/examples/jsm/geometries/TextGeometry.js';
import helvetikerBold from 'three/examples/jsm/fonts/helvetiker_bold.typeface.json';

function createSunburstFlareTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  const grad = ctx.createRadialGradient(128, 128, 2, 128, 128, 128);
  grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
  grad.addColorStop(0.15, 'rgba(224, 247, 255, 0.92)');
  grad.addColorStop(0.35, 'rgba(0, 229, 255, 0.45)');
  grad.addColorStop(0.7, 'rgba(6, 182, 212, 0.1)');
  grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);

  // Subtle horizontal anamorphic streak
  const streak = ctx.createLinearGradient(0, 128, 256, 128);
  streak.addColorStop(0, 'rgba(0,229,255,0)');
  streak.addColorStop(0.5, 'rgba(255,255,255,0.7)');
  streak.addColorStop(1, 'rgba(0,229,255,0)');
  ctx.fillStyle = streak;
  ctx.fillRect(0, 124, 256, 8);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function create3DText() {
  const group = new THREE.Group();
  const font = new Font(helvetikerBold);

  const faceMat = new THREE.MeshStandardMaterial({
    color: '#0A1E3D',
    metalness: 0.75,
    roughness: 0.25,
    transparent: true,
    opacity: 1,
  });

  const bevelMat = new THREE.MeshStandardMaterial({
    color: '#00E5FF',
    emissive: new THREE.Color('#00E5FF'),
    emissiveIntensity: 1.4,
    metalness: 0.9,
    roughness: 0.15,
    transparent: true,
    opacity: 1,
  });

  const chars = ['I', 'C', 'A', 'C', 'E', 'T'];
  const letterGeos = [];
  const letters = [];

  // Target flat X positions centered at 0
  const spacing = 0.28;
  const startX = -((chars.length - 1) * spacing) / 2;

  chars.forEach((ch, idx) => {
    const geo = new TextGeometry(ch, {
      font,
      size: 0.27,
      depth: 0.08,
      curveSegments: 10,
      bevelEnabled: true,
      bevelThickness: 0.035,
      bevelSize: 0.02,
      bevelSegments: 4,
    });
    geo.center();
    letterGeos.push(geo);

    const mesh = new THREE.Mesh(geo, [faceMat, bevelMat]);
    mesh.visible = false;
    group.add(mesh);

    letters.push({
      mesh,
      index: idx,
      targetX: startX + idx * spacing,
    });
  });

  // Sunburst Lens Flare Sprite
  const flareTex = createSunburstFlareTexture();
  const flareMat = new THREE.SpriteMaterial({
    map: flareTex,
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const flareSprite = new THREE.Sprite(flareMat);
  flareSprite.position.set(-0.78, 0.72, 0.45);
  flareSprite.scale.set(1.8, 1.8, 1);
  group.add(flareSprite);

  return {
    group,
    letters,
    flareSprite,
    flareMat,
    // t in [0..1]: sweeps from right orbital limb around front to flat centered alignment
    setOrbitalProgress(t) {
      const clamped = Math.max(0, Math.min(1, t));
      const orbitRadius = 1.65 - clamped * 0.48;

      letters.forEach(({ mesh, index, targetX }) => {
        mesh.visible = clamped > 0.01;
        // Start angle from behind right limb (+1.95 rad) sweeping past front to 0
        const startAngle = 1.95 + index * 0.14;
        const angle = THREE.MathUtils.lerp(startAngle, 0, clamped);

        const ox = Math.sin(angle) * orbitRadius;
        const oz = Math.cos(angle) * orbitRadius;

        mesh.position.x = THREE.MathUtils.lerp(ox, targetX, Math.pow(clamped, 1.8));
        mesh.position.z = THREE.MathUtils.lerp(oz, 1.12, Math.pow(clamped, 1.5));
        mesh.position.y = THREE.MathUtils.lerp(0.18 * Math.sin(angle), 0, clamped);
        mesh.rotation.y = THREE.MathUtils.lerp(angle * 0.75, 0, Math.pow(clamped, 1.6));
      });
    },
    setOpacity(val) {
      faceMat.opacity = val;
      bevelMat.opacity = val;
      letters.forEach(({ mesh }) => {
        mesh.visible = val > 0.01;
      });
    },
    dispose() {
      letterGeos.forEach((g) => g.dispose());
      faceMat.dispose();
      bevelMat.dispose();
      flareMat.dispose();
      flareTex.dispose();
    },
  };
}
