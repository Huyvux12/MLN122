import * as THREE from 'three';
import { OutlineEffect } from 'three/addons/effects/OutlineEffect.js';
import { ScreenFx } from '../graphics/post.js';

export class Game {
  constructor(container) {
    this.renderer = new THREE.WebGLRenderer({ antialias: true });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    // giữ màu pastel phẳng đúng như bảng màu — không tone mapping
    this.renderer.toneMapping = THREE.NoToneMapping;
    container.appendChild(this.renderer.domElement);

    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(
      60,
      window.innerWidth / window.innerHeight,
      0.1,
      400
    );

    // viền kiểu inverted-hull — thứ tạo cảm giác "vẽ tay"
    this.outline = new OutlineEffect(this.renderer, {
      defaultThickness: 0.003,
      defaultColor: [0.17, 0.19, 0.22],
    });
    this.fx = new ScreenFx();
    this.updatables = [];

    window.addEventListener('resize', () => {
      this.camera.aspect = window.innerWidth / window.innerHeight;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(window.innerWidth, window.innerHeight);
    });
  }

  start() {
    const clock = new THREE.Clock();
    this.renderer.setAnimationLoop(() => {
      const dt = Math.min(clock.getDelta(), 0.05);
      for (const u of this.updatables) u.update(dt);
      this.outline.render(this.scene, this.camera);
      this.fx.render(this.renderer, dt);
    });
  }
}
