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

// Sân học ngoài trời với hành lang chữ L; mặt mở hướng vào sân cho phép
// người chơi đi bộ xuyên suốt công trình, gợi cách giảng dạy peripatetic.
export function lyceumOfAristotle(bucket, colliders, x, z, ry = 0, s = 1) {
  const p = placer(bucket, x, z, ry);
  const stone = P.stone;
  const marb = P.marble;
  const marbD = P.marbleDark;
  const wall = P.wallCream;
  const wood = P.wood;
  const roof = P.roofTerracotta;

  // Nền sân và viền thấp không có collider, giữ khoảng học luôn thông thoáng.
  p(stone, BOX, 0, 0.1 * s, 0, 0, 22 * s, 0.2 * s, 28 * s);
  p(marbD, BOX, 0, 0.23 * s, -13.8 * s, 0, 22.4 * s, 0.12 * s, 0.35 * s);
  p(marbD, BOX, 0, 0.23 * s, 13.8 * s, 0, 22.4 * s, 0.12 * s, 0.35 * s);
  p(marbD, BOX, -10.8 * s, 0.23 * s, 0, 0, 0.35 * s, 0.12 * s, 27.4 * s);
  p(marbD, BOX, 10.8 * s, 0.23 * s, 0, 0, 0.35 * s, 0.12 * s, 27.4 * s);

  const column = (cx, cz) => {
    p(marbD, CYL, cx, 0.48 * s, cz, 0, 0.34 * s, 0.16 * s, 0.34 * s);
    p(marb, CYL, cx, 2.0 * s, cz, 0, 0.22 * s, 3.0 * s, 0.24 * s);
    p(marbD, BOX, cx, 3.62 * s, cz, 0, 0.58 * s, 0.14 * s, 0.58 * s);
    colliders.push({ type: 'circle', x: x + cx, z: z + cz, r: 0.3 * s });
  };

  // Hành lang phía bắc: tường sau, cột, dầm và mái.
  p(wall, BOX, 0, 1.9 * s, -10.6 * s, 0, 19.2 * s, 3.2 * s, 0.38 * s);
  p(marbD, BOX, 0, 3.63 * s, -9.1 * s, 0, 19.8 * s, 0.22 * s, 3.8 * s);
  p(wood, BOX, 0, 3.42 * s, -9.1 * s, 0, 19.4 * s, 0.12 * s, 3.4 * s);
  p(roof, BOX, 0, 3.88 * s, -9.1 * s, 0, 20.2 * s, 0.22 * s, 4.2 * s);
  for (let cx = -8.8; cx <= 8.81; cx += 2.2) column(cx * s, -7.55 * s);
  colliders.push({ type: 'aabb', x, z: z - 10.6 * s, hx: 9.6 * s, hz: 0.3 * s });

  // Hành lang phía tây bắt đầu sau góc bắc để tránh chồng hình học.
  p(wall, BOX, -10.6 * s, 1.9 * s, 1.8 * s, 0, 0.38 * s, 3.2 * s, 19.6 * s);
  p(marbD, BOX, -9.1 * s, 3.63 * s, 1.8 * s, 0, 3.8 * s, 0.22 * s, 20.2 * s);
  p(wood, BOX, -9.1 * s, 3.42 * s, 1.8 * s, 0, 3.4 * s, 0.12 * s, 19.8 * s);
  p(roof, BOX, -9.1 * s, 3.88 * s, 1.8 * s, 0, 4.2 * s, 0.22 * s, 20.6 * s);
  for (let cz = -5.3; cz <= 10.61; cz += 2.25) column(-7.55 * s, cz * s);
  colliders.push({ type: 'aabb', x: x - 10.6 * s, z: z + 1.8 * s, hx: 0.3 * s, hz: 9.8 * s });

  // Bục giảng thấp ở đông nam, kèm ba bậc tạo điểm hội thoại.
  for (let step = 0; step < 3; step++) {
    const width = (5.6 - step * 0.6) * s;
    const depth = (2.8 - step * 0.32) * s;
    p(marbD, BOX, 5.5 * s, (0.22 + step * 0.2) * s, (6.7 - step * 0.18) * s, 0, width, 0.2 * s, depth);
  }
  p(marb, CYL, 5.5 * s, 1.02 * s, 6.5 * s, 0, 0.52 * s, 0.7 * s, 0.52 * s);
  p(wood, BOX, 5.5 * s, 1.42 * s, 6.5 * s, 0, 1.5 * s, 0.12 * s, 0.85 * s);
  colliders.push({ type: 'circle', x: x + 5.5 * s, z: z + 6.5 * s, r: 1.35 * s });

  // Ba bia đá, đặt ở các lối dạo để có thể trở thành điểm học sau này.
  for (const [sx, sz, facing] of [
    [-3.2, 3.0, 0], [-0.3, 8.8, 0], [6.9, -2.2, Math.PI / 2],
  ]) {
    const bx = sx * s;
    const bz = sz * s;
    p(marbD, BOX, bx, 0.28 * s, bz, facing, 0.9 * s, 0.28 * s, 0.65 * s);
    p(marb, BOX, bx, 1.12 * s, bz, facing, 0.92 * s, 1.45 * s, 0.18 * s);
    p(marbD, BOX, bx, 1.88 * s, bz, facing, 1.08 * s, 0.12 * s, 0.28 * s);
    colliders.push({ type: 'circle', x: x + bx, z: z + bz, r: 0.58 * s });
  }

}
