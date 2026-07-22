import * as THREE from 'three';
import { P } from '../graphics/palette.js';
import { toon } from '../graphics/toon.js';
import { GeoBucket } from './bucket.js';
import { addStreets } from './streets.js';
import { addBuilding } from './buildings.js';
import * as props from './props.js';
import { agoraAthens, stoaOfAttalos } from './landmarks.js';
import { lyceumOfAristotle } from './lyceum.js';
import { gardenOfEpicurus, marxLaborQuarter, pnyxAssembly } from './philosophyLandmarks.js';

// Random có seed để bố cục cây cối giữ nguyên giữa các lần chạy
function mulberry32(seed) {
  return function () {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const PI = Math.PI;

export class World {
  constructor(scene) {
    this.colliders = [];
    this.bounds = 64;
    this.spawn = new THREE.Vector3(0, 0, 46);
    this.landmarks = [
      { id: 'agora', title: 'Agora Athens', description: 'Quảng trường của đối thoại công dân và đời sống triết học.', image: '/presentations/agora-athens.jpg', x: 41, z: 2, radius: 8 },
      { id: 'stoa', title: 'Stoa of Attalos', description: 'Hành lang công cộng gợi không gian tranh luận của thành Athens.', image: '/presentations/stoa-attalos.jpg', x: 12, z: 2, radius: 7, zone: { minX: 6, maxX: 19, minZ: -54, maxZ: 54 } },
      { id: 'lyceum', title: 'Lyceum của Aristotle', description: 'Sân học và hành lang đi bộ, nơi tri thức được tìm qua quan sát và đối thoại.', image: '/presentations/lyceum-aristotle.jpg', x: -42, z: 2, radius: 12 },
      { id: 'garden', title: 'Vườn Epicurus', description: 'Không gian tĩnh lặng dành cho tình bạn, sự tiết chế và hạnh phúc giản dị.', image: '/presentations/garden-epicurus.jpg', x: -42, z: 44, radius: 11 },
      { id: 'pnyx', title: 'Pnyx', description: 'Khán đài nghị luận về công lý, dân chủ và trách nhiệm công dân.', image: '/presentations/pnyx-assembly.jpg', x: -42, z: -44, radius: 11 },
      { id: 'marx-labor', title: 'Lao động & phân công', description: 'Từ lao động cụ thể và sự phân công, sản phẩm trở thành một phần của đời sống kinh tế chung.', image: '/presentations/marx-labor.jpg', x: 39, z: 39, radius: 3.1 },
      { id: 'marx-exchange', title: 'Hàng hóa & trao đổi', description: 'Hàng hóa đi vào trao đổi qua giá trị sử dụng và giá trị trao đổi; bàn cân gợi quan hệ quy đổi ấy.', image: '/presentations/marx-commodity-exchange.jpg', x: 44, z: 42, radius: 3.0 },
      { id: 'marx-surplus', title: 'Giá trị thặng dư & tích lũy', description: 'Kho lương gợi câu hỏi: phần giá trị do lao động tạo ra được phân chia và tích lũy như thế nào?', image: '/presentations/marx-surplus-value.jpg', x: 49, z: 43, radius: 3.1 },
    ];

    // trời, sương mù, ánh sáng
    scene.background = new THREE.Color(P.sky);
    scene.fog = new THREE.Fog(P.sky, 80, 240);

    const hemi = new THREE.HemisphereLight(0xdff5f0, 0xb8c69a, 0.65);
    scene.add(hemi);

    const sun = new THREE.DirectionalLight(0xfff1d6, 1.35);
    sun.position.set(40, 70, 25);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    sun.shadow.camera.left = -80;
    sun.shadow.camera.right = 80;
    sun.shadow.camera.top = 80;
    sun.shadow.camera.bottom = -80;
    sun.shadow.camera.near = 5;
    sun.shadow.camera.far = 180;
    sun.shadow.bias = -0.0004;
    sun.shadow.normalBias = 0.6;
    scene.add(sun);
    scene.add(sun.target);

    // mặt đất cỏ
    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(170, 170),
      toon(P.grass, { outline: false })
    );
    ground.rotation.x = -PI / 2;
    ground.receiveShadow = true;
    scene.add(ground);

    // toàn bộ phần tĩnh của thị trấn gom vào một bucket rồi merge
    const bucket = new GeoBucket();
    addStreets(bucket);
    this.#buildings(bucket);
    this.#props(bucket);

    const town = bucket.build();
    scene.add(town);

    this.#clouds(scene, mulberry32(21));
  }

  #buildings(bucket) {
    // Đã xóa tất cả nhà phố cũ để tạo không gian trống (Agora) theo yêu cầu
  }

  #props(bucket) {
    const c = this.colliders;

    // plaza: ghế gỗ + cây cổ kính
    props.bench(bucket, c, 12.5, 33, PI / 2);
    props.bench(bucket, c, 19.5, 36.5, PI);

    // hàng rào cây quanh rìa bản đồ, chừa lối tại các đầu đường
    props.hedge(bucket, c, -35.75, -66, 60.5, 1.4);
    props.hedge(bucket, c, 35.75, -66, 60.5, 1.4);
    props.hedge(bucket, c, -35.75, 66, 60.5, 1.4);
    props.hedge(bucket, c, 35.75, 66, 60.5, 1.4);
    props.hedge(bucket, c, -66, -46.25, 1.4, 39.5);
    props.hedge(bucket, c, -66, 1, 1.4, 37);
    props.hedge(bucket, c, -66, 47.25, 1.4, 37.5);
    props.hedge(bucket, c, 66, -46.25, 1.4, 39.5);
    props.hedge(bucket, c, 66, 1, 1.4, 37);
    props.hedge(bucket, c, 66, 47.25, 1.4, 37.5);

    // Dùng hàng rào cây cổ kính chặn các đầu đường (rìa thế giới) thay cho rào chắn nhựa hiện đại
    props.hedge(bucket, c, 0, -66, 10, 1.4);
    props.hedge(bucket, c, 0, 66, 10, 1.4);
    props.hedge(bucket, c, -66, -22, 1.4, 8);
    props.hedge(bucket, c, 66, -22, 1.4, 8);
    props.hedge(bucket, c, -66, 24, 1.4, 8);
    props.hedge(bucket, c, 66, 24, 1.4, 8);

    // landmark: Thành Agora Athens (đông) + Thành Stoa of Attalos (phía đông)
    agoraAthens(bucket, c, 48, 2, 0, 0.95);
    stoaOfAttalos(bucket, c, 18, 2, 0, 1.0);
    lyceumOfAristotle(bucket, c, -42, 2, 0, 1.0);
    gardenOfEpicurus(bucket, c, -42, 44, 0, 1.0);
    pnyxAssembly(bucket, c, -42, -44, 0, 1.0);
    marxLaborQuarter(bucket, c, 44, 44, 0, 1.0);
  }

  // rải cây & bụi cỏ lên vùng đất trống
  #scatter(bucket, rand) {
    const placed = [];
    const blocked = (x, z) => {
      if (Math.abs(x) < 10) return true; // phố chính
      if (Math.abs(z + 22) < 8.5 || Math.abs(z - 24) < 8.5) return true; // phố ngang
      if (x > 8 && x < 24 && z > 29 && z < 40.5) return true; // plaza
      if (Math.abs(x - 48) < 14 && Math.abs(z - 2) < 11) return true; // Agora Athens
      if (x > 10 && x < 26 && Math.abs(z) < 53) return true; // Stoa of Attalos
      if (x > -54 && x < -30 && z > -13 && z < 17) return true; // Lyceum Aristotle
      if (x > -54 && x < -30 && z > 32 && z < 56) return true; // Garden of Epicurus
      if (x > -54 && x < -30 && z > -56 && z < -32) return true; // Pnyx assembly
      if (x > 32 && x < 56 && z > 32 && z < 56) return true; // Marx labor quarter
      for (const c of this.colliders) {
        if (c.type === 'aabb') {
          if (Math.abs(x - c.x) < c.hx + 1.2 && Math.abs(z - c.z) < c.hz + 1.2) return true;
        } else if ((x - c.x) ** 2 + (z - c.z) ** 2 < (c.r + 1.2) ** 2) return true;
      }
      for (const [px, pz] of placed) {
        if ((x - px) ** 2 + (z - pz) ** 2 < 9) return true;
      }
      return false;
    };

    const drop = (count, fn) => {
      let n = 0, tries = 0;
      while (n < count && tries < 600) {
        tries++;
        const x = (rand() * 2 - 1) * 62;
        const z = (rand() * 2 - 1) * 62;
        if (blocked(x, z)) continue;
        fn(x, z, rand);
        placed.push([x, z]);
        n++;
      }
    };

  }

  // mây phẳng trôi chậm trên trời
  #clouds(scene, rand) {
    this.clouds = [];
    const mat = new THREE.MeshBasicMaterial({ color: P.cloud });
    mat.userData.outlineParameters = { visible: false };
    const blob = new THREE.SphereGeometry(1, 10, 8);

    for (let i = 0; i < 9; i++) {
      const cloud = new THREE.Group();
      const n = 2 + Math.floor(rand() * 2);
      for (let j = 0; j < n; j++) {
        const m = new THREE.Mesh(blob, mat);
        const s = 3.5 + rand() * 3.5;
        m.scale.set(s, s * 0.32, s * 0.62);
        m.position.set(j * s * 1.1 - (n - 1) * s * 0.55, rand() * 1.5, (rand() - 0.5) * 3);
        cloud.add(m);
      }
      cloud.position.set((rand() * 2 - 1) * 120, 42 + rand() * 26, (rand() * 2 - 1) * 120);
      cloud.userData.speed = 0.6 + rand() * 1.2;
      scene.add(cloud);
      this.clouds.push(cloud);
    }
  }

  update(dt) {
    for (const cloud of this.clouds) {
      cloud.position.x += cloud.userData.speed * dt;
      if (cloud.position.x > 140) cloud.position.x = -140;
    }
  }
}
