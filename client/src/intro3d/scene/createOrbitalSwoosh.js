import * as THREE from 'three';

export function createOrbitalSwoosh() {
  const group = new THREE.Group();

  // Diagonal orbital ring wrapping from bottom-left (front) to upper-right (behind globe)
  const points = [];
  const segments = 128;
  const rx = 1.24;
  const rz = 1.16;

  for (let i = 0; i <= segments; i++) {
    const t = (i / segments) * Math.PI * 2;
    const x = Math.cos(t) * rx;
    const z = Math.sin(t) * rz;
    const y = Math.sin(t) * 0.08;
    points.push(new THREE.Vector3(x, y, z));
  }

  const curve = new THREE.CatmullRomCurve3(points, true);
  const tubeGeo = new THREE.TubeGeometry(curve, 160, 0.026, 14, true);

  const uniforms = {
    uProgress: { value: 0 },
    uTime: { value: 0 },
    uOpacity: { value: 1 },
  };

  const material = new THREE.ShaderMaterial({
    uniforms,
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform float uProgress;
      uniform float uTime;
      uniform float uOpacity;
      varying vec2 vUv;
      void main() {
        float reveal = smoothstep(uProgress, uProgress - 0.08, vUv.x);
        float pulse = 0.85 + 0.18 * sin(vUv.x * 16.0 - uTime * 3.0);
        vec3 cyanCore = mix(vec3(0.05, 0.82, 0.96), vec3(0.85, 0.98, 1.0), 0.35 * pulse);
        float alpha = reveal * uOpacity * (0.82 + 0.18 * pulse);
        if (alpha < 0.02) discard;
        gl_FragColor = vec4(cyanCore * 1.15, alpha);
      }
    `,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });

  const swooshMesh = new THREE.Mesh(tubeGeo, material);
  // Tilted diagonally: bottom-left in front (+Z), upper-right behind (-Z)
  swooshMesh.rotation.x = THREE.MathUtils.degToRad(56);
  swooshMesh.rotation.y = THREE.MathUtils.degToRad(-28);
  swooshMesh.rotation.z = THREE.MathUtils.degToRad(32);
  group.add(swooshMesh);

  return {
    group,
    material,
    uniforms,
    setProgress(p) {
      uniforms.uProgress.value = p;
    },
    update(elapsed) {
      uniforms.uTime.value = elapsed;
    },
    dispose() {
      tubeGeo.dispose();
      material.dispose();
    },
  };
}
