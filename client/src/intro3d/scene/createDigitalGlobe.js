import * as THREE from 'three';

// Approximate continent polygons in [lon (-180..180), lat (-90..90)]
const CONTINENT_POLYGONS = [
  // North America
  [
    [-168, 65], [-145, 70], [-125, 71], [-95, 70], [-78, 62], [-64, 54],
    [-68, 44], [-76, 35], [-81, 25], [-90, 29], [-97, 26], [-96, 18],
    [-84, 10], [-79, 8], [-88, 14], [-105, 20], [-115, 31], [-124, 42],
    [-130, 54], [-150, 60], [-165, 60],
  ],
  // Greenland
  [
    [-55, 76], [-32, 82], [-18, 76], [-24, 68], [-44, 60], [-54, 66],
  ],
  // South America
  [
    [-78, 10], [-65, 11], [-50, 2], [-35, -6], [-38, -16], [-48, -26],
    [-58, -38], [-66, -52], [-73, -54], [-75, -40], [-71, -22], [-80, -5],
  ],
  // Europe
  [
    [-10, 36], [4, 44], [-4, 52], [6, 54], [10, 58], [18, 69], [32, 70],
    [45, 66], [52, 56], [42, 46], [28, 41], [18, 40], [10, 44], [2, 39],
  ],
  // Africa
  [
    [-17, 15], [-6, 35], [12, 34], [32, 31], [43, 12], [51, 12], [44, -2],
    [40, -14], [34, -26], [20, -35], [14, -22], [10, -4], [2, 5], [-10, 6],
  ],
  // Asia + India
  [
    [32, 42], [50, 42], [60, 56], [75, 68], [105, 74], [140, 70], [170, 66],
    [160, 54], [142, 46], [130, 38], [122, 30], [108, 20], [103, 2],
    [98, 16], [88, 22], [80, 10], [77, 8], [72, 20], [62, 25], [48, 29], [36, 34],
  ],
  // Australia
  [
    [114, -22], [130, -12], [142, -11], [153, -25], [148, -38], [135, -34], [116, -34],
  ],
  // Antarctica
  [
    [-180, -72], [-120, -74], [-60, -68], [0, -70], [60, -69], [120, -72], [180, -72],
    [180, -88], [-180, -88],
  ],
];

function pointInPoly(lon, lat, poly) {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const xi = poly[i][0];
    const yi = poly[i][1];
    const xj = poly[j][0];
    const yj = poly[j][1];
    const intersect =
      yi > lat !== yj > lat && lon < ((xj - xi) * (lat - yi)) / (yj - yi + 1e-9) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

function isLand(lon, lat) {
  for (const poly of CONTINENT_POLYGONS) {
    if (pointInPoly(lon, lat, poly)) return true;
  }
  return false;
}

function generateProceduralGlobeTextures() {
  const width = 2048;
  const height = 1024;

  // Base diffuse canvas
  const baseCanvas = document.createElement('canvas');
  baseCanvas.width = width;
  baseCanvas.height = height;
  const bctx = baseCanvas.getContext('2d');

  const oceanGrad = bctx.createLinearGradient(0, 0, 0, height);
  oceanGrad.addColorStop(0, '#06152E');
  oceanGrad.addColorStop(0.5, '#0B3563');
  oceanGrad.addColorStop(1, '#06152E');
  bctx.fillStyle = oceanGrad;
  bctx.fillRect(0, 0, width, height);

  // Emissive circuit + dot-matrix canvas
  const emCanvas = document.createElement('canvas');
  emCanvas.width = width;
  emCanvas.height = height;
  const ectx = emCanvas.getContext('2d');
  ectx.fillStyle = '#000000';
  ectx.fillRect(0, 0, width, height);

  // Halftone dot-matrix continents
  const stepX = 12;
  const stepY = 12;
  const nodes = [];

  for (let py = 12; py < height - 12; py += stepY) {
    const lat = 90 - (py / height) * 180;
    for (let px = 6; px < width; px += stepX) {
      const lon = (px / width) * 360 - 180;
      if (isLand(lon, lat)) {
        bctx.fillStyle = '#134E7A';
        bctx.beginPath();
        bctx.arc(px, py, 3.2, 0, Math.PI * 2);
        bctx.fill();

        // Mix glowing cyan circuit dots with warm golden city-light clusters (Universal-style)
        const isCity = Math.random() < 0.22 && Math.abs(lat) < 62;
        ectx.fillStyle = isCity ? '#FCD34D' : '#22D3EE';
        ectx.beginPath();
        ectx.arc(px, py, isCity ? 2.8 : 2.2, 0, Math.PI * 2);
        ectx.fill();

        if (Math.random() < 0.045 && Math.abs(lat) < 68) {
          nodes.push({ x: px, y: py });
        }
      }
    }
  }

  // PCB circuit traces & solder nodes over continents
  ectx.strokeStyle = '#00E5FF';
  ectx.lineWidth = 2.0;
  for (let i = 0; i < nodes.length - 1; i++) {
    const a = nodes[i];
    const b = nodes[i + 1];
    const dist = Math.hypot(b.x - a.x, b.y - a.y);
    if (dist > 20 && dist < 190) {
      const midX = a.x + (b.x - a.x) * 0.55;
      ectx.beginPath();
      ectx.moveTo(a.x, a.y);
      ectx.lineTo(midX, a.y);
      ectx.lineTo(b.x, b.y);
      ectx.stroke();

      ectx.fillStyle = '#FFFFFF';
      ectx.beginPath();
      ectx.arc(a.x, a.y, 3.5, 0, Math.PI * 2);
      ectx.fill();
    }
  }

  const baseTex = new THREE.CanvasTexture(baseCanvas);
  baseTex.colorSpace = THREE.SRGBColorSpace;
  baseTex.wrapS = THREE.RepeatWrapping;

  const emTex = new THREE.CanvasTexture(emCanvas);
  emTex.colorSpace = THREE.SRGBColorSpace;
  emTex.wrapS = THREE.RepeatWrapping;

  return { baseTex, emTex };
}

export function createDigitalGlobe() {
  const group = new THREE.Group();
  const radius = 1.0;

  const { baseTex, emTex } = generateProceduralGlobeTextures();

  // Layer 1: Core Sphere with pulsing circuit shader hook
  const uniforms = {
    uPulseTime: { value: 0 },
    uRevealSweep: { value: 0 },
  };

  const coreGeo = new THREE.SphereGeometry(radius, 64, 64);
  const coreMat = new THREE.MeshStandardMaterial({
    map: baseTex,
    emissiveMap: emTex,
    emissive: new THREE.Color('#22D3EE'),
    emissiveIntensity: 1.15,
    roughness: 0.45,
    metalness: 0.25,
  });

  coreMat.onBeforeCompile = (shader) => {
    shader.uniforms.uPulseTime = uniforms.uPulseTime;
    shader.uniforms.uRevealSweep = uniforms.uRevealSweep;

    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
         varying vec2 vGlobeUv;`
      )
      .replace(
        '#include <uv_vertex>',
        `#include <uv_vertex>
         vGlobeUv = uv;`
      );

    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
         uniform float uPulseTime;
         uniform float uRevealSweep;
         varying vec2 vGlobeUv;`
      )
      .replace(
        '#include <emissivemap_fragment>',
        `#include <emissivemap_fragment>
         float wave = 0.65 + 0.55 * sin(vGlobeUv.x * 18.0 - uPulseTime * 2.8 + vGlobeUv.y * 6.0);
         float sweepMask = smoothstep(uRevealSweep + 0.12, uRevealSweep - 0.12, vGlobeUv.x);
         totalEmissiveRadiance *= (0.45 + 0.75 * sweepMask) * wave;`
      );
  };

  const globeMesh = new THREE.Mesh(coreGeo, coreMat);
  globeMesh.rotation.z = THREE.MathUtils.degToRad(15);
  group.add(globeMesh);

  // Layer 2: Wireframe Meridian Cage
  const wireGeo = new THREE.SphereGeometry(radius * 1.008, 28, 18);
  const wireMat = new THREE.MeshBasicMaterial({
    color: '#00E5FF',
    wireframe: true,
    transparent: true,
    opacity: 0.18,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const wireMesh = new THREE.Mesh(wireGeo, wireMat);
  globeMesh.add(wireMesh);

  // Layer 3: Fresnel Atmospheric Rim Glow
  const atmosGeo = new THREE.SphereGeometry(radius * 1.12, 64, 64);
  const atmosphereMat = new THREE.ShaderMaterial({
    uniforms: {
      uGlowColor: { value: new THREE.Color('#00E5FF') },
      uIntensity: { value: 1.0 },
    },
    vertexShader: `
      varying vec3 vNormal;
      varying vec3 vViewPosition;
      void main() {
        vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
        vNormal = normalize(normalMatrix * normal);
        vViewPosition = -mvPosition.xyz;
        gl_Position = projectionMatrix * mvPosition;
      }
    `,
    fragmentShader: `
      uniform vec3 uGlowColor;
      uniform float uIntensity;
      varying vec3 vNormal;
      varying vec3 vViewPosition;
      void main() {
        vec3 viewDir = normalize(vViewPosition);
        float fresnel = pow(1.0 - abs(dot(vNormal, viewDir)), 3.2);
        gl_FragColor = vec4(uGlowColor, fresnel * 0.85 * uIntensity);
      }
    `,
    transparent: true,
    blending: THREE.AdditiveBlending,
    side: THREE.BackSide,
    depthWrite: false,
  });
  const atmosMesh = new THREE.Mesh(atmosGeo, atmosphereMat);
  group.add(atmosMesh);

  // Layer 4: 300 Orbiting Data Particles
  const pCount = 300;
  const pPositions = new Float32Array(pCount * 3);
  for (let i = 0; i < pCount; i++) {
    const pr = 1.08 + Math.random() * 0.38;
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    pPositions[i * 3] = pr * Math.sin(phi) * Math.cos(theta);
    pPositions[i * 3 + 1] = pr * Math.sin(phi) * Math.sin(theta);
    pPositions[i * 3 + 2] = pr * Math.cos(phi);
  }
  const pGeo = new THREE.BufferGeometry();
  pGeo.setAttribute('position', new THREE.BufferAttribute(pPositions, 3));
  const pMat = new THREE.PointsMaterial({
    color: '#7DD3FC',
    size: 0.024,
    transparent: true,
    opacity: 0.75,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const particles = new THREE.Points(pGeo, pMat);
  group.add(particles);

  return {
    group,
    globeMesh,
    coreMat,
    atmosphereMat,
    uniforms,
    particles,
    update(dt, elapsed) {
      uniforms.uPulseTime.value = elapsed;
      particles.rotation.y += dt * 0.14;
      particles.rotation.x = Math.sin(elapsed * 0.4) * 0.06;
    },
    dispose() {
      coreGeo.dispose();
      coreMat.dispose();
      baseTex.dispose();
      emTex.dispose();
      wireGeo.dispose();
      wireMat.dispose();
      atmosGeo.dispose();
      atmosphereMat.dispose();
      pGeo.dispose();
      pMat.dispose();
    },
  };
}
