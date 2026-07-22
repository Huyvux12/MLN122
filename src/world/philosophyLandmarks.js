import * as THREE from 'three';
import { P } from '../graphics/palette.js';
import { compose } from './bucket.js';

const BOX = new THREE.BoxGeometry(1, 1, 1);
const CYL = new THREE.CylinderGeometry(1, 1, 1, 12);

function placer(bucket, x, z, ry) {
  const world = compose(x, 0, z, ry);
  return (color, geo, lx, ly, lz, lry = 0, sx = 1, sy = 1, sz = 1) =>
    bucket.add(color, geo, world.clone().multiply(compose(lx, ly, lz, lry, sx, sy, sz)));
}

// Vườn kín giản dị cho trường phái Epicurus: cổng mở, đài nước và lối dạo.
export function gardenOfEpicurus(bucket, colliders, x, z, ry = 0, s = 1) {
  const p = placer(bucket, x, z, ry);
  const stone = P.stone;
  const marb = P.marble;
  const marbD = P.marbleDark;

  p(stone, BOX, 0, 0.1 * s, 0, 0, 22 * s, 0.2 * s, 20 * s);
  // Tường vườn: mở cổng phía đông, không phủ collider qua lối vào.
  p(P.wallTan, BOX, 0, 1.1 * s, -9.4 * s, 0, 21.2 * s, 2.0 * s, 0.45 * s);
  p(P.wallTan, BOX, 0, 1.1 * s, 9.4 * s, 0, 21.2 * s, 2.0 * s, 0.45 * s);
  p(P.wallTan, BOX, -10.2 * s, 1.1 * s, 0, 0, 0.45 * s, 2.0 * s, 19.2 * s);
  p(P.wallTan, BOX, 10.2 * s, 1.1 * s, -5.4 * s, 0, 0.45 * s, 2.0 * s, 7.4 * s);
  p(P.wallTan, BOX, 10.2 * s, 1.1 * s, 5.4 * s, 0, 0.45 * s, 2.0 * s, 7.4 * s);
  colliders.push({ type: 'aabb', x, z: z - 9.4 * s, hx: 10.6 * s, hz: 0.32 * s });
  colliders.push({ type: 'aabb', x, z: z + 9.4 * s, hx: 10.6 * s, hz: 0.32 * s });
  colliders.push({ type: 'aabb', x: x - 10.2 * s, z, hx: 0.32 * s, hz: 9.6 * s });
  colliders.push({ type: 'aabb', x: x + 10.2 * s, z: z - 5.4 * s, hx: 0.32 * s, hz: 3.7 * s });
  colliders.push({ type: 'aabb', x: x + 10.2 * s, z: z + 5.4 * s, hx: 0.32 * s, hz: 3.7 * s });

  // Cổng đá nhỏ phía đông.
  for (const gateZ of [-1.7, 1.7]) {
    p(marb, CYL, 10.2 * s, 1.45 * s, gateZ * s, 0, 0.3 * s, 2.6 * s, 0.3 * s);
    p(marbD, CYL, 10.2 * s, 2.82 * s, gateZ * s, 0, 0.42 * s, 0.16 * s, 0.42 * s);
    colliders.push({ type: 'circle', x: x + 10.2 * s, z: z + gateZ * s, r: 0.38 * s });
  }
  p(marb, BOX, 10.2 * s, 3.0 * s, 0, 0, 0.8 * s, 0.28 * s, 4.2 * s);

  // Lối dạo hình dấu cộng dẫn đến đài nước thấp giữa vườn.
  p(marb, BOX, 0, 0.22 * s, 0, 0, 17.2 * s, 0.06 * s, 1.15 * s);
  p(marb, BOX, 0, 0.22 * s, 0, 0, 1.15 * s, 0.06 * s, 15.2 * s);
  p(marbD, CYL, 0, 0.33 * s, 0, 0, 1.55 * s, 0.3 * s, 1.55 * s);
  p(P.mirrorGlass, CYL, 0, 0.5 * s, 0, 0, 1.22 * s, 0.06 * s, 1.22 * s);
  p(marb, CYL, 0, 0.88 * s, 0, 0, 0.3 * s, 0.8 * s, 0.3 * s);
  colliders.push({ type: 'circle', x, z, r: 1.55 * s });

  // Hai ghế đá đơn giản quay về đài nước.
  for (const [bx, bz, facing] of [[-4.6, -2.7, 0.55], [4.6, 2.7, -2.59]]) {
    p(P.wood, BOX, bx * s, 0.48 * s, bz * s, facing, 2.0 * s, 0.12 * s, 0.52 * s);
    p(P.wood, BOX, bx * s, 0.82 * s, (bz - Math.cos(facing) * 0.24) * s, facing, 2.0 * s, 0.42 * s, 0.08 * s);
    colliders.push({ type: 'circle', x: x + bx * s, z: z + bz * s, r: 0.85 * s });
  }

  // Cây được quy hoạch hẳn trong vườn, cách xa tường và lối dạo.
}

// Pnyx: không gian nghị luận ngoài trời với các bậc đá hướng về bục phát biểu.
export function pnyxAssembly(bucket, colliders, x, z, ry = 0, s = 1) {
  const p = placer(bucket, x, z, ry);
  const stone = P.stone;
  const marb = P.marble;
  const marbD = P.marbleDark;

  p(stone, BOX, 0, 0.1 * s, 0, 0, 22 * s, 0.2 * s, 22 * s);
  // Năm dãy bậc xếp về phía bắc; mỗi tầng ngắn hơn để gợi khán đài quạt.
  for (let row = 0; row < 5; row++) {
    const width = (18 - row * 1.3) * s;
    const depth = 2.1 * s;
    const y = (0.25 + row * 0.34) * s;
    const rz = (6.8 - row * 2.0) * s;
    p(marbD, BOX, 0, y, rz, 0, width, 0.34 * s, depth);
    p(marb, BOX, 0, y + 0.2 * s, rz, 0, width - 0.35 * s, 0.06 * s, depth - 0.2 * s);
    colliders.push({ type: 'aabb', x, z: z + rz, hx: width / 2, hz: depth / 2 });
  }

  // Bema (bục diễn thuyết) ở chân khán đài.
  p(marbD, BOX, 0, 0.28 * s, -5.4 * s, 0, 4.8 * s, 0.42 * s, 3.0 * s);
  p(marb, BOX, 0, 0.58 * s, -5.4 * s, 0, 4.2 * s, 0.18 * s, 2.5 * s);
  p(marbD, CYL, 0, 1.08 * s, -5.4 * s, 0, 0.52 * s, 0.72 * s, 0.52 * s);
  p(P.wood, BOX, 0, 1.47 * s, -5.4 * s, 0, 1.45 * s, 0.12 * s, 0.82 * s);
  colliders.push({ type: 'circle', x, z: z - 5.4 * s, r: 1.25 * s });

  // Hai bia ghi chủ đề tranh luận, ở hai bên bema.
  for (const sx of [-4.2, 4.2]) {
    p(marbD, BOX, sx * s, 0.22 * s, -5.2 * s, 0, 0.9 * s, 0.22 * s, 0.62 * s);
    p(marb, BOX, sx * s, 1.05 * s, -5.2 * s, 0, 0.85 * s, 1.4 * s, 0.16 * s);
    colliders.push({ type: 'circle', x: x + sx * s, z: z - 5.2 * s, r: 0.55 * s });
  }
}

// Ergasterion + Horreum: xưởng thủ công và kho lương gợi kinh tế chính trị.
// Ba điểm học nằm ở bàn xưởng, sân cân hàng và cửa kho; lối đi giữa chúng mở.
export function marxLaborQuarter(bucket, colliders, x, z, ry = 0, s = 1) {
  const p = placer(bucket, x, z, ry);
  const stone = P.stone;
  const marb = P.marble;
  const marbD = P.marbleDark;
  const wall = P.wallTan;
  const wood = P.wood;
  const roof = P.roofTerracotta;

  // Sân đá chung, không collider để người chơi di chuyển giữa ba trạm.
  p(stone, BOX, 0, 0.1 * s, 0, 0, 22 * s, 0.2 * s, 22 * s);
  p(marbD, BOX, 0, 0.22 * s, -10.8 * s, 0, 22.4 * s, 0.1 * s, 0.3 * s);
  p(marbD, BOX, 0, 0.22 * s, 10.8 * s, 0, 22.4 * s, 0.1 * s, 0.3 * s);

  // Xưởng mở phía tây: tường sau, ba cột, mái che và bàn thao tác.
  p(wall, BOX, -5.2 * s, 1.8 * s, -8.2 * s, 0, 8.4 * s, 3.2 * s, 0.38 * s);
  p(wall, BOX, -9.2 * s, 1.8 * s, -5.3 * s, 0, 0.38 * s, 3.2 * s, 6.2 * s);
  p(roof, BOX, -5.2 * s, 3.72 * s, -5.2 * s, 0, 8.9 * s, 0.24 * s, 6.5 * s);
  p(wood, BOX, -5.2 * s, 3.48 * s, -5.2 * s, 0, 8.4 * s, 0.12 * s, 6.0 * s);
  colliders.push({ type: 'aabb', x: x - 5.2 * s, z: z - 8.2 * s, hx: 4.2 * s, hz: 0.3 * s });
  colliders.push({ type: 'aabb', x: x - 9.2 * s, z: z - 5.3 * s, hx: 0.3 * s, hz: 3.1 * s });
  for (const [cx, cz] of [[-8.5, -2.2], [-5.2, -2.2], [-1.9, -2.2]]) {
    p(marbD, CYL, cx * s, 0.42 * s, cz * s, 0, 0.33 * s, 0.16 * s, 0.33 * s);
    p(marb, CYL, cx * s, 1.9 * s, cz * s, 0, 0.2 * s, 3.0 * s, 0.22 * s);
    p(marbD, BOX, cx * s, 3.52 * s, cz * s, 0, 0.55 * s, 0.12 * s, 0.55 * s);
    colliders.push({ type: 'circle', x: x + cx * s, z: z + cz * s, r: 0.3 * s });
  }
  // Bàn lao động và các vật liệu thô.
  p(wood, BOX, -5.3 * s, 0.82 * s, -4.7 * s, 0, 3.0 * s, 0.18 * s, 1.35 * s);
  p(wood, BOX, -6.35 * s, 0.4 * s, -4.7 * s, 0, 0.16 * s, 0.82 * s, 0.16 * s);
  p(wood, BOX, -4.25 * s, 0.4 * s, -4.7 * s, 0, 0.16 * s, 0.82 * s, 0.16 * s);
  p(marbD, BOX, -6.1 * s, 1.05 * s, -4.7 * s, 0, 0.65 * s, 0.25 * s, 0.45 * s);
  p(marbD, CYL, -4.55 * s, 1.05 * s, -4.7 * s, 0, 0.28 * s, 0.25 * s, 0.28 * s);
  colliders.push({ type: 'aabb', x: x - 5.3 * s, z: z - 4.7 * s, hx: 1.55 * s, hz: 0.75 * s });

  // Sân trao đổi giữa khu: bàn cân đá, quả cân và amphora hàng hóa.
  p(marb, BOX, -0.2 * s, 0.28 * s, -1.9 * s, 0, 4.6 * s, 0.18 * s, 3.4 * s);
  p(marbD, CYL, -0.2 * s, 0.65 * s, -1.9 * s, 0, 0.42 * s, 0.75 * s, 0.42 * s);
  p(wood, BOX, -0.2 * s, 1.1 * s, -1.9 * s, 0, 3.1 * s, 0.12 * s, 0.16 * s);
  for (const sx of [-1.2, 1.2]) {
    p(marbD, CYL, (-0.2 + sx) * s, 0.98 * s, -1.9 * s, 0, 0.28 * s, 0.12 * s, 0.28 * s);
  }
  for (const [ax, az, scale] of [[-2.5, -0.7, 0.55], [2.1, -0.9, 0.6], [2.7, -2.9, 0.48]]) {
    p(P.wallCream, CYL, ax * s, 0.48 * scale * s, az * s, 0, 0.28 * scale * s, 0.82 * scale * s, 0.28 * scale * s);
    p(marbD, CYL, ax * s, 0.95 * scale * s, az * s, 0, 0.2 * scale * s, 0.12 * scale * s, 0.2 * scale * s);
    colliders.push({ type: 'circle', x: x + ax * s, z: z + az * s, r: 0.34 * scale * s });
  }
  colliders.push({ type: 'circle', x: x - 0.2 * s, z: z - 1.9 * s, r: 1.62 * s });

  // Kho lương phía đông: ba mặt kín, mặt nam có cửa mở để vào sân hàng hóa.
  p(wall, BOX, 5.7 * s, 1.95 * s, 8.1 * s, 0, 7.2 * s, 3.5 * s, 0.42 * s);
  p(wall, BOX, 2.3 * s, 1.95 * s, 4.2 * s, 0, 0.42 * s, 3.5 * s, 8.2 * s);
  p(wall, BOX, 9.1 * s, 1.95 * s, 4.2 * s, 0, 0.42 * s, 3.5 * s, 8.2 * s);
  // Hai đoạn tường mặt trước, chừa khoảng cửa rộng ở giữa.
  p(wall, BOX, 3.45 * s, 1.95 * s, 0.3 * s, 0, 1.9 * s, 3.5 * s, 0.42 * s);
  p(wall, BOX, 7.95 * s, 1.95 * s, 0.3 * s, 0, 1.9 * s, 3.5 * s, 0.42 * s);
  p(roof, BOX, 5.7 * s, 3.78 * s, 4.2 * s, 0, 7.8 * s, 0.25 * s, 8.8 * s);
  p(wood, BOX, 5.7 * s, 3.52 * s, 4.2 * s, 0, 7.3 * s, 0.12 * s, 8.3 * s);
  colliders.push({ type: 'aabb', x: x + 5.7 * s, z: z + 8.1 * s, hx: 3.6 * s, hz: 0.32 * s });
  colliders.push({ type: 'aabb', x: x + 2.3 * s, z: z + 4.2 * s, hx: 0.32 * s, hz: 4.1 * s });
  colliders.push({ type: 'aabb', x: x + 9.1 * s, z: z + 4.2 * s, hx: 0.32 * s, hz: 4.1 * s });
  colliders.push({ type: 'aabb', x: x + 3.45 * s, z: z + 0.3 * s, hx: 0.95 * s, hz: 0.32 * s });
  colliders.push({ type: 'aabb', x: x + 7.95 * s, z: z + 0.3 * s, hx: 0.95 * s, hz: 0.32 * s });
  // Khung cửa gỗ và các kiện hàng ở sâu trong kho.
  for (const gx of [4.8, 6.6]) {
    p(wood, BOX, gx * s, 1.65 * s, 0.35 * s, 0, 0.16 * s, 2.7 * s, 0.16 * s);
    colliders.push({ type: 'circle', x: x + gx * s, z: z + 0.35 * s, r: 0.2 * s });
  }
  p(wood, BOX, 5.7 * s, 3.05 * s, 0.35 * s, 0, 2.1 * s, 0.18 * s, 0.2 * s);
  for (const [cx, cz, h] of [[4.2, 5.1, 0.8], [5.8, 5.8, 1.15], [7.3, 4.8, 0.7]]) {
    p(wood, BOX, cx * s, (0.28 + h / 2) * s, cz * s, 0, 1.15 * s, h * s, 1.0 * s);
    colliders.push({ type: 'aabb', x: x + cx * s, z: z + cz * s, hx: 0.58 * s, hz: 0.5 * s });
  }
}
