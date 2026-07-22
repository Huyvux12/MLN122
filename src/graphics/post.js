import * as THREE from 'three';

// Lớp phủ toàn màn hình: nhiễu hạt (grain) + tối góc (vignette)
// Vẽ đè lên khung hình sau khi render scene — không cần EffectComposer
export class ScreenFx {
  constructor() {
    this.time = 0;
    this.scene = new THREE.Scene();
    this.camera = new THREE.Camera();

    // tam giác phủ toàn màn hình
    const geo = new THREE.BufferGeometry();
    geo.setAttribute(
      'position',
      new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3)
    );

    this.material = new THREE.ShaderMaterial({
      transparent: true,
      depthTest: false,
      depthWrite: false,
      uniforms: {
        uTime: { value: 0 },
      },
      vertexShader: /* glsl */ `
        varying vec2 vUv;
        void main() {
          vUv = position.xy * 0.5 + 0.5;
          gl_Position = vec4(position.xy, 0.0, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        uniform float uTime;
        varying vec2 vUv;

        float hash(vec2 p) {
          p = fract(p * vec2(123.34, 456.21));
          p += dot(p, p + 45.32);
          return fract(p.x * p.y);
        }

        void main() {
          // nhiễu hạt nhấp nháy nhẹ theo thời gian
          float n = hash(gl_FragCoord.xy + vec2(uTime * 61.7, uTime * 83.3));
          float grainA = 0.05;
          vec3 grainC = vec3(n);

          // tối góc màn hình
          float d = distance(vUv, vec2(0.5));
          float vigA = smoothstep(0.5, 0.92, d) * 0.24;
          vec3 vigC = vec3(0.09, 0.11, 0.14);

          // gộp hai lớp thành một màu + alpha
          float a = vigA + grainA * (1.0 - vigA);
          vec3 col = (vigC * vigA + grainC * grainA * (1.0 - vigA)) / max(a, 1e-4);
          gl_FragColor = vec4(col, a);
        }
      `,
    });

    const quad = new THREE.Mesh(geo, this.material);
    quad.frustumCulled = false;
    this.scene.add(quad);
  }

  render(renderer, dt) {
    this.time = (this.time + dt) % 100;
    this.material.uniforms.uTime.value = this.time;
    const autoClear = renderer.autoClear;
    renderer.autoClear = false;
    renderer.render(this.scene, this.camera);
    renderer.autoClear = autoClear;
  }
}
