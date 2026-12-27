import * as THREE from 'three';

function createStarSpriteTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');
  const grad = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  grad.addColorStop(0, 'rgba(255,255,255,1)');
  grad.addColorStop(0.2, 'rgba(200,245,255,0.85)');
  grad.addColorStop(0.55, 'rgba(0,229,255,0.2)');
  grad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 64, 64);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createStarfield() {
  const group = new THREE.Group();
  const sprite = createStarSpriteTexture();

  const starCount = 1600;
  const positions = new Float32Array(starCount * 3);
  const colors = new Float32Array(starCount * 3);

  const palette = [
    new THREE.Color('#FFFFFF'),
    new THREE.Color('#E0F7FF'),
    new THREE.Color('#7DD3FC'),
    new THREE.Color('#FCD34D'),
  ];

  for (let i = 0; i < starCount; i++) {
    const r = 14 + Math.random() * 48;
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);

    positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
    positions[i * 3 + 2] = r * Math.cos(phi);

    const c = palette[Math.floor(Math.random() * palette.length)];
    colors[i * 3] = c.r;
    colors[i * 3 + 1] = c.g;
    colors[i * 3 + 2] = c.b;
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

  const mat = new THREE.PointsMaterial({
    size: 0.22,
    map: sprite,
    vertexColors: true,
    transparent: true,
    opacity: 0,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });

  const points = new THREE.Points(geo, mat);
  group.add(points);

  // Subtle deep-space nebula haze
  const hazeCanvas = document.createElement('canvas');
  hazeCanvas.width = 512;
  hazeCanvas.height = 512;
  const hctx = hazeCanvas.getContext('2d');
  const hGrad = hctx.createRadialGradient(256, 256, 10, 256, 256, 256);
  hGrad.addColorStop(0, 'rgba(6, 182, 212, 0.16)');
  hGrad.addColorStop(0.45, 'rgba(10, 30, 61, 0.12)');
  hGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  hctx.fillStyle = hGrad;
  hctx.fillRect(0, 0, 512, 512);
  const hazeTex = new THREE.CanvasTexture(hazeCanvas);
  hazeTex.colorSpace = THREE.SRGBColorSpace;

  const hazeMat = new THREE.SpriteMaterial({
    map: hazeTex,
    transparent: true,
    opacity: 0,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const haze = new THREE.Sprite(hazeMat);
  haze.position.set(0, 0, -12);
  haze.scale.set(28, 28, 1);
  group.add(haze);

  return {
    group,
    setOpacity(val) {
      mat.opacity = val * 0.9;
      hazeMat.opacity = val * 0.75;
    },
    update(elapsed) {
      points.rotation.y = elapsed * 0.008;
      points.rotation.x = Math.sin(elapsed * 0.05) * 0.02;
    },
    dispose() {
      geo.dispose();
      mat.dispose();
      sprite.dispose();
      hazeMat.dispose();
      hazeTex.dispose();
    },
  };
}
