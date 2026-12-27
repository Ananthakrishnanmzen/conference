import * as THREE from 'three';

export function createOrbitalSwoosh() {
  const group = new THREE.Group();

  // Diagonal elliptical curve wrapping bottom-left (front) -> upper-right (behind globe)
  const points = [];
  const segments = 96;
  const rx = 1.32;
  const ry = 0.42;

  for (let i = 0; i <= segments; i++) {
    const t = (i / segments) * Math.PI * 2;
    const x = Math.cos(t) * rx;
    const z = Math.sin(t) * ry;
    const y = Math.sin(t) * 0.14;
    points.push(new THREE.Vector3(x, y, z));
  }

  const curve = new THREE.CatmullRomCurve3(points, true);
  const tubeGeo = new THREE.TubeGeometry(curve, 128, 0.022, 12, true);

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
        float pulse = 0.8 + 0.25 * sin(vUv.x * 18.0 - uTime * 3.5);
        vec3 cyanCore = mix(vec3(0.0, 0.9, 1.0), vec3(1.0, 1.0, 1.0), 0.45 * pulse);
        float alpha = reveal * uOpacity * (0.75 + 0.25 * pulse);
        if (alpha < 0.02) discard;
        gl_FragColor = vec4(cyanCore * 1.4, alpha);
      }
    `,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });

  const swooshMesh = new THREE.Mesh(tubeGeo, material);
  swooshMesh.rotation.z = THREE.MathUtils.degToRad(34);
  swooshMesh.rotation.x = THREE.MathUtils.degToRad(18);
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
