import * as THREE from 'three';

function createSunburstFlareTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  const grad = ctx.createRadialGradient(128, 128, 2, 128, 128, 128);
  grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
  grad.addColorStop(0.14, 'rgba(254, 243, 199, 0.95)');
  grad.addColorStop(0.32, 'rgba(245, 166, 35, 0.45)');
  grad.addColorStop(0.55, 'rgba(56, 189, 248, 0.22)');
  grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);

  const streak = ctx.createLinearGradient(0, 128, 256, 128);
  streak.addColorStop(0, 'rgba(56,189,248,0)');
  streak.addColorStop(0.5, 'rgba(255,250,235,0.85)');
  streak.addColorStop(1, 'rgba(56,189,248,0)');
  ctx.fillStyle = streak;
  ctx.fillRect(0, 124, 256, 8);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Procedurally constructs geometric sans-serif 2D Shapes for I, C, A, E, T
 * so ExtrudeGeometry requires zero external font JSON files.
 */
function buildLetterShape(ch) {
  const s = new THREE.Shape();
  switch (ch) {
    case 'I': {
      s.moveTo(-0.045, -0.14);
      s.lineTo(0.045, -0.14);
      s.lineTo(0.045, 0.14);
      s.lineTo(-0.045, 0.14);
      s.closePath();
      break;
    }
    case 'C': {
      s.moveTo(0.11, 0.085);
      s.lineTo(0.055, 0.14);
      s.lineTo(-0.055, 0.14);
      s.lineTo(-0.11, 0.085);
      s.lineTo(-0.11, -0.085);
      s.lineTo(-0.055, -0.14);
      s.lineTo(0.055, -0.14);
      s.lineTo(0.11, -0.085);
      s.lineTo(0.05, -0.045);
      s.lineTo(0.025, -0.075);
      s.lineTo(-0.035, -0.075);
      s.lineTo(-0.048, -0.055);
      s.lineTo(-0.048, 0.055);
      s.lineTo(-0.035, 0.075);
      s.lineTo(0.025, 0.075);
      s.lineTo(0.05, 0.045);
      s.closePath();
      break;
    }
    case 'A': {
      s.moveTo(-0.125, -0.14);
      s.lineTo(-0.035, 0.14);
      s.lineTo(0.035, 0.14);
      s.lineTo(0.125, -0.14);
      s.lineTo(0.058, -0.14);
      s.lineTo(0.04, -0.075);
      s.lineTo(-0.04, -0.075);
      s.lineTo(-0.058, -0.14);
      s.closePath();

      const hole = new THREE.Path();
      hole.moveTo(-0.025, -0.02);
      hole.lineTo(0.025, -0.02);
      hole.lineTo(0.0, 0.075);
      hole.closePath();
      s.holes.push(hole);
      break;
    }
    case 'E': {
      s.moveTo(-0.105, -0.14);
      s.lineTo(0.105, -0.14);
      s.lineTo(0.105, -0.08);
      s.lineTo(-0.04, -0.08);
      s.lineTo(-0.04, -0.028);
      s.lineTo(0.085, -0.028);
      s.lineTo(0.085, 0.028);
      s.lineTo(-0.04, 0.028);
      s.lineTo(-0.04, 0.08);
      s.lineTo(0.105, 0.08);
      s.lineTo(0.105, 0.14);
      s.lineTo(-0.105, 0.14);
      s.closePath();
      break;
    }
    case 'T': {
      s.moveTo(-0.035, -0.14);
      s.lineTo(0.035, -0.14);
      s.lineTo(0.035, 0.08);
      s.lineTo(0.115, 0.08);
      s.lineTo(0.115, 0.14);
      s.lineTo(-0.115, 0.14);
      s.lineTo(-0.115, 0.08);
      s.lineTo(-0.035, 0.08);
      s.closePath();
      break;
    }
    default:
      break;
  }
  return s;
}

export function create3DText() {
  const group = new THREE.Group();

  const faceMat = new THREE.MeshStandardMaterial({
    color: '#CBD5E1',
    metalness: 0.9,
    roughness: 0.14,
    transparent: true,
    opacity: 1,
  });

  const bevelMat = new THREE.MeshStandardMaterial({
    color: '#F5A623',
    emissive: new THREE.Color('#00E5FF'),
    emissiveIntensity: 0.42,
    metalness: 0.92,
    roughness: 0.15,
    transparent: true,
    opacity: 1,
  });

  const chars = ['I', 'C', 'A', 'C', 'E', 'T'];
  const letterGeos = [];
  const letters = [];

  const spacing = 0.205;
  const startX = -((chars.length - 1) * spacing) / 2;

  chars.forEach((ch, idx) => {
    const shape = buildLetterShape(ch);
    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: 0.065,
      bevelEnabled: true,
      bevelThickness: 0.026,
      bevelSize: 0.015,
      bevelSegments: 4,
    });
    geo.center();
    letterGeos.push(geo);

    const mesh = new THREE.Mesh(geo, [faceMat, bevelMat]);
    mesh.scale.setScalar(0.79);
    mesh.visible = false;
    group.add(mesh);

    letters.push({
      mesh,
      index: idx,
      targetX: startX + idx * spacing,
    });
  });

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
    setOrbitalProgress(t) {
      const clamped = Math.max(0, Math.min(1, t));
      // Dramatic Universal-style close-up skim past the camera at mid-swoop (t ~ 0.45)
      const closeUpLift = Math.sin(clamped * Math.PI) * 0.85;
      const orbitRadius = 1.55 - clamped * 0.43 + closeUpLift * 0.35;

      letters.forEach(({ mesh, index, targetX }) => {
        mesh.visible = clamped > 0.01;
        const startAngle = 1.32 + index * 0.11;
        const angle = THREE.MathUtils.lerp(startAngle, 0, clamped);

        const ox = Math.sin(angle) * orbitRadius;
        const oz = Math.cos(angle) * orbitRadius;

        mesh.position.x = THREE.MathUtils.lerp(ox, targetX, Math.pow(clamped, 1.8));
        mesh.position.z = THREE.MathUtils.lerp(oz, 1.12, Math.pow(clamped, 1.5)) + closeUpLift * 0.6;
        mesh.position.y = THREE.MathUtils.lerp(0.22 * Math.sin(angle), -0.02, clamped);
        mesh.rotation.y = THREE.MathUtils.lerp(angle * 0.32, 0, Math.pow(clamped, 1.5));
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
