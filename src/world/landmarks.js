import * as THREE from 'three';
import { P } from '../graphics/palette.js';
import { compose } from './bucket.js';

const BOX = new THREE.BoxGeometry(1, 1, 1);
const CYL = new THREE.CylinderGeometry(1, 1, 1, 12);
const CONE = new THREE.ConeGeometry(1, 1, 10);
const SPH = new THREE.SphereGeometry(1, 12, 9);

function placer(bucket, x, z, ry) {
  const world = compose(x, 0, z, ry);
  return (color, geo, lx, ly, lz, lry = 0, sx = 1, sy = 1, sz = 1, lrx = 0, lrz = 0, opts) =>
    bucket.add(color, geo, world.clone().multiply(compose(lx, ly, lz, lry, sx, sy, sz, lrx, lrz)), opts);
}

// ─── Tháp Eiffel ─────────────────────────────────────────────────────────────
// Mô hình toon primitive: 4 chân chéo + 3 đài + cột đỉnh, cao ~20 đơn vị.
export function eiffelTower(bucket, colliders, x, z, ry = 0, s = 1) {
  const p = placer(bucket, x, z, ry);
  const iron = P.iron;
  const dark = P.ironDark;
  const lite = P.metal;

  // đế đá vuông
  p(P.stone, BOX, 0, 0.12 * s, 0, 0, 8.2 * s, 0.24 * s, 8.2 * s);

  // 4 chân tháp — taper từ base → đài 1
  const legs = [
    [1, 1], [1, -1], [-1, 1], [-1, -1],
  ];
  for (const [sx, sz] of legs) {
    // chân dưới (rộng)
    p(iron, BOX, sx * 2.6 * s, 2.4 * s, sz * 2.6 * s, 0, 0.55 * s, 4.8 * s, 0.55 * s);
    // xà chéo chân (gợi lattice) - Thêm tham số thứ 10 (lrx) để nghiêng chéo thực sự và đồng bộ góc xoay Y (lry)
    p(dark, BOX, sx * 1.9 * s, 1.6 * s, sz * 1.9 * s, Math.PI / 4 * sx * sz, 0.18 * s, 2.8 * s, 0.18 * s, Math.PI / 4);
    p(dark, BOX, sx * 1.9 * s, 3.0 * s, sz * 1.9 * s, Math.PI / 4 * sx * sz, 0.18 * s, 2.4 * s, 0.18 * s, -Math.PI / 4);
  }

  // vòng xà ngang giữa các chân (tầng thấp)
  for (const y of [1.4, 3.2]) {
    p(dark, BOX, 0, y * s, 2.5 * s, 0, 5.2 * s, 0.16 * s, 0.16 * s);
    p(dark, BOX, 0, y * s, -2.5 * s, 0, 5.2 * s, 0.16 * s, 0.16 * s);
    p(dark, BOX, 2.5 * s, y * s, 0, 0, 0.16 * s, 0.16 * s, 5.2 * s);
    p(dark, BOX, -2.5 * s, y * s, 0, 0, 0.16 * s, 0.16 * s, 5.2 * s);
  }

  // đài 1 (platform thấp)
  p(iron, BOX, 0, 5.0 * s, 0, 0, 5.4 * s, 0.35 * s, 5.4 * s);
  p(lite, BOX, 0, 5.25 * s, 0, 0, 5.0 * s, 0.12 * s, 5.0 * s);
  // lan can đài 1
  p(dark, BOX, 0, 5.55 * s, 2.55 * s, 0, 5.1 * s, 0.28 * s, 0.1 * s);
  p(dark, BOX, 0, 5.55 * s, -2.55 * s, 0, 5.1 * s, 0.28 * s, 0.1 * s);
  p(dark, BOX, 2.55 * s, 5.55 * s, 0, 0, 0.1 * s, 0.28 * s, 5.1 * s);
  p(dark, BOX, -2.55 * s, 5.55 * s, 0, 0, 0.1 * s, 0.28 * s, 5.1 * s);

  // thân giữa: 4 cột hẹp hơn
  for (const [sx, sz] of legs) {
    p(iron, BOX, sx * 1.35 * s, 8.2 * s, sz * 1.35 * s, 0, 0.4 * s, 6.0 * s, 0.4 * s);
    // Căn chỉnh góc xoay Y theo đường chéo và nghiêng dọc trục X
    p(dark, BOX, sx * 1.0 * s, 7.0 * s, sz * 1.0 * s, Math.PI / 4 * sx * sz, 0.14 * s, 2.2 * s, 0.14 * s, Math.PI / 5);
    p(dark, BOX, sx * 1.0 * s, 9.0 * s, sz * 1.0 * s, Math.PI / 4 * sx * sz, 0.14 * s, 2.0 * s, 0.14 * s, -Math.PI / 5);
  }
  // xà ngang thân giữa
  for (const y of [6.6, 8.8]) {
    p(dark, BOX, 0, y * s, 1.3 * s, 0, 2.8 * s, 0.14 * s, 0.14 * s);
    p(dark, BOX, 0, y * s, -1.3 * s, 0, 2.8 * s, 0.14 * s, 0.14 * s);
    p(dark, BOX, 1.3 * s, y * s, 0, 0, 0.14 * s, 0.14 * s, 2.8 * s);
    p(dark, BOX, -1.3 * s, y * s, 0, 0, 0.14 * s, 0.14 * s, 2.8 * s);
  }

  // đài 2
  p(iron, BOX, 0, 11.35 * s, 0, 0, 3.0 * s, 0.3 * s, 3.0 * s);
  p(lite, BOX, 0, 11.55 * s, 0, 0, 2.7 * s, 0.1 * s, 2.7 * s);
  p(dark, BOX, 0, 11.8 * s, 1.4 * s, 0, 2.85 * s, 0.22 * s, 0.08 * s);
  p(dark, BOX, 0, 11.8 * s, -1.4 * s, 0, 2.85 * s, 0.22 * s, 0.08 * s);
  p(dark, BOX, 1.4 * s, 11.8 * s, 0, 0, 0.08 * s, 0.22 * s, 2.85 * s);
  p(dark, BOX, -1.4 * s, 11.8 * s, 0, 0, 0.08 * s, 0.22 * s, 2.85 * s);

  // đỉnh tháp (taper) - Hạ tâm Y từ 14.4 xuống 14.25 và tăng chiều cao từ 5.4 lên 5.7 để triệt tiêu khoảng hở
  for (const [sx, sz] of legs) {
    p(iron, BOX, sx * 0.55 * s, 14.25 * s, sz * 0.55 * s, 0, 0.28 * s, 5.7 * s, 0.28 * s);
  }
  for (const y of [12.8, 14.6, 16.2]) {
    const w = y < 14 ? 1.3 : y < 16 ? 0.9 : 0.55;
    p(dark, BOX, 0, y * s, w * 0.45 * s, 0, w * s, 0.12 * s, 0.12 * s);
    p(dark, BOX, 0, y * s, -w * 0.45 * s, 0, w * s, 0.12 * s, 0.12 * s);
    p(dark, BOX, w * 0.45 * s, y * s, 0, 0, 0.12 * s, 0.12 * s, w * s);
    p(dark, BOX, -w * 0.45 * s, y * s, 0, 0, 0.12 * s, 0.12 * s, w * s);
  }

  // đài quan sát đỉnh
  p(iron, BOX, 0, 17.2 * s, 0, 0, 1.35 * s, 0.22 * s, 1.35 * s);
  p(lite, BOX, 0, 17.38 * s, 0, 0, 1.15 * s, 0.08 * s, 1.15 * s);

  // cột ăng-ten + đỉnh
  p(dark, CYL, 0, 18.6 * s, 0, 0, 0.1 * s, 2.4 * s, 0.1 * s);
  p(P.accentYellow, SPH, 0, 19.9 * s, 0, 0, 0.18 * s, 0.18 * s, 0.18 * s);
  p(dark, CONE, 0, 20.25 * s, 0, 0, 0.12 * s, 0.45 * s, 0.12 * s);

  // vòm trang trí giữa 4 chân (gợi vòm đáy Eiffel)
  p(lite, BOX, 0, 3.6 * s, 0, 0, 4.2 * s, 0.2 * s, 0.2 * s);
  p(lite, BOX, 0, 3.6 * s, 0, 0, 0.2 * s, 0.2 * s, 4.2 * s);

  // collider: 4 chân (xóa bỏ collider AABB ở tâm để người chơi có thể chạy xuyên dưới gầm tháp)
  for (const [sx, sz] of legs) {
    colliders.push({ type: 'circle', x: x + sx * 2.6 * s, z: z + sz * 2.6 * s, r: 0.55 * s });
  }
}

// ─── Thành Agora Athens ──────────────────────────────────────────────────────
// Sân đá + đền Doric (Hephaisteion-style) + stoa cột + bàn thờ giữa.
export function agoraAthens(bucket, colliders, x, z, ry = 0, s = 1) {
  const p = placer(bucket, x, z, ry);
  const marb = P.marble;
  const marbD = P.marbleDark;
  const stone = P.stone;
  const wood = P.wood;
  const roof = P.roofTerracotta;

  // nền plaza đá
  p(stone, BOX, 0, 0.08 * s, 0, 0, 22 * s, 0.16 * s, 16 * s);
  // viền đá tối quanh sân
  p(marbD, BOX, 0, 0.18 * s, 7.9 * s, 0, 22.4 * s, 0.12 * s, 0.35 * s);
  p(marbD, BOX, 0, 0.18 * s, -7.9 * s, 0, 22.4 * s, 0.12 * s, 0.35 * s);
  p(marbD, BOX, 10.9 * s, 0.18 * s, 0, 0, 0.35 * s, 0.12 * s, 15.5 * s);
  p(marbD, BOX, -10.9 * s, 0.18 * s, 0, 0, 0.35 * s, 0.12 * s, 15.5 * s);

  // vỉa đá lát giữa (đường đi)
  p(marb, BOX, 0, 0.12 * s, 0, 0, 3.2 * s, 0.05 * s, 14 * s);
  p(marb, BOX, 0, 0.12 * s, 0, 0, 20 * s, 0.05 * s, 2.4 * s);

  // ── Đền Doric (bắc, quay vào sân) ──
  const templeZ = -4.8 * s;
  // bục đền (stylobate 2 bậc)
  p(marbD, BOX, 0, 0.16 * s, templeZ, 0, 10.2 * s, 0.32 * s, 6.8 * s);
  p(stone, BOX, 0, 0.38 * s, templeZ, 0, 9.8 * s, 0.14 * s, 6.4 * s);
  p(marb, BOX, 0, 0.53 * s, templeZ, 0, 9.4 * s, 0.16 * s, 6.0 * s);

  // cột Doric 2 hàng × 5
  const colR = 0.23 * s;
  const colH = 3.15 * s;
  const colY = 0.61 * s + colH / 2;
  const colXs = [-3.8, -2.28, -0.76, 0.76, 2.28, 3.8].map((v) => v * s);
  const colZs = [templeZ - 2.25 * s, templeZ + 2.25 * s];
  for (const cz of colZs) {
    for (const cx of colXs) {
      // thân cột (taper nhẹ)
      p(marb, CYL, cx, colY, cz, 0, colR * 0.85, colH, colR);
      // đế cột
      p(marbD, CYL, cx, 0.7 * s, cz, 0, colR * 1.25, 0.18 * s, colR * 1.25);
      // đầu cột (capital)
      p(marb, CYL, cx, 0.61 * s + colH + 0.08 * s, cz, 0, colR * 1.35, 0.16 * s, colR * 1.35);
      p(marbD, BOX, cx, 0.61 * s + colH + 0.2 * s, cz, 0, colR * 2.45, 0.1 * s, colR * 2.45);
      colliders.push({ type: 'circle', x: x + cx, z: z + cz, r: colR * 1.1 });
    }
  }

  // Hai cạnh dọc hoàn thiện hàng cột bao quanh (peripteros), không lặp các góc.
  for (const cx of [-3.8 * s, 3.8 * s]) {
    for (const cz of [-1.1 * s, 0, 1.1 * s]) {
      const zCol = templeZ + cz;
      p(marbD, CYL, cx, 0.7 * s, zCol, 0, colR * 1.25, 0.18 * s, colR * 1.25);
      p(marb, CYL, cx, colY, zCol, 0, colR * 0.85, colH, colR);
      p(marb, CYL, cx, 0.61 * s + colH + 0.08 * s, zCol, 0, colR * 1.35, 0.16 * s, colR * 1.35);
      p(marbD, BOX, cx, 0.61 * s + colH + 0.2 * s, zCol, 0, colR * 2.45, 0.1 * s, colR * 2.45);
      colliders.push({ type: 'circle', x: x + cx, z: z + zCol, r: colR * 1.1 });
    }
  }

  // tường cella (phòng trong đền)
  p(P.wallCream, BOX, 0, 1.92 * s, templeZ, 0, 5.25 * s, 2.62 * s, 2.7 * s);
  // cửa đền
  p(P.frame, BOX, 0, 1.62 * s, templeZ + 1.38 * s, 0, 1.35 * s, 2.1 * s, 0.08 * s);
  p(wood, BOX, 0, 1.57 * s, templeZ + 1.43 * s, 0, 1.12 * s, 1.94 * s, 0.04 * s);

  // architrave + frieze
  const entY = 0.61 * s + colH + 0.34 * s;
  p(marb, BOX, 0, entY, templeZ, 0, 9.7 * s, 0.38 * s, 6.3 * s);
  // triglyphs giả trên frieze
  for (let i = -4; i <= 4; i++) {
    p(marbD, BOX, i * 1.0 * s, entY + 0.29 * s, templeZ + 2.92 * s, 0, 0.22 * s, 0.38 * s, 0.12 * s);
    p(marbD, BOX, i * 1.0 * s, entY + 0.29 * s, templeZ - 2.92 * s, 0, 0.22 * s, 0.38 * s, 0.12 * s);
  }

  // mái + fronton (pediment) mặt trước/sau
  const roofY = entY + 0.56 * s;
  p(marb, BOX, -2.3 * s, roofY + 0.25 * s, templeZ, 0, 5.1 * s, 0.18 * s, 6.55 * s, 0, 0.16);
  p(marb, BOX, 2.3 * s, roofY + 0.25 * s, templeZ, 0, 5.1 * s, 0.18 * s, 6.55 * s, 0, -0.16);
  p(marbD, BOX, 0, roofY + 0.66 * s, templeZ, 0, 0.34 * s, 0.2 * s, 6.6 * s);
  // Fronton bậc thấp, tạo silhouette tam giác từ xa mà vẫn dùng GeoBucket.
  for (const face of [-1, 1]) {
    const pedimentZ = templeZ + face * 3.15 * s;
    p(marb, BOX, 0, roofY + 0.08 * s, pedimentZ, 0, 9.2 * s, 0.24 * s, 0.18 * s);
    p(marb, BOX, 0, roofY + 0.35 * s, pedimentZ, 0, 6.5 * s, 0.26 * s, 0.18 * s);
    p(marb, BOX, 0, roofY + 0.6 * s, pedimentZ, 0, 3.1 * s, 0.24 * s, 0.18 * s);
  }

  colliders.push({ type: 'aabb', x, z: z + templeZ, hx: 2.7 * s, hz: 1.45 * s });

  // ── Stoa (hàng cột + mái) phía nam ──
  const stoaZ = 5.6 * s;
  p(marbD, BOX, 0, 0.22 * s, stoaZ, 0, 18 * s, 0.2 * s, 3.2 * s);
  p(marb, BOX, 0, 0.4 * s, stoaZ, 0, 17.4 * s, 0.16 * s, 2.8 * s);

  const stoaColXs = [-7.5, -5.5, -3.5, -1.5, 0.5, 2.5, 4.5, 6.5, 7.5].map((v) => v * s);
  // hàng cột trước
  for (const cx of stoaColXs) {
    const h = 2.6 * s;
    p(marb, CYL, cx, 0.4 * s + h / 2, stoaZ + 0.9 * s, 0, 0.2 * s, h, 0.22 * s);
    p(marbD, CYL, cx, 0.5 * s, stoaZ + 0.9 * s, 0, 0.28 * s, 0.16 * s, 0.28 * s);
    p(marb, BOX, cx, 0.4 * s + h + 0.1 * s, stoaZ + 0.9 * s, 0, 0.5 * s, 0.12 * s, 0.5 * s);
    colliders.push({ type: 'circle', x: x + cx, z: z + stoaZ + 0.9 * s, r: 0.28 * s });
  }
  // tường sau stoa
  p(marb, BOX, 0, 1.7 * s, stoaZ - 1.0 * s, 0, 17.2 * s, 2.4 * s, 0.35 * s);
  // mái stoa
  p(roof, BOX, 0, 3.2 * s, stoaZ, 0, 18.2 * s, 0.22 * s, 3.4 * s);
  p(wood, BOX, 0, 2.95 * s, stoaZ, 0, 17.6 * s, 0.12 * s, 3.0 * s);
  colliders.push({ type: 'aabb', x, z: z + stoaZ - 1.0 * s, hx: 8.8 * s, hz: 0.4 * s });

  // ── Bàn thờ trung tâm ──
  p(marbD, BOX, 0, 0.35 * s, 0.8 * s, 0, 2.2 * s, 0.4 * s, 2.2 * s);
  p(marb, BOX, 0, 0.75 * s, 0.8 * s, 0, 1.6 * s, 0.4 * s, 1.6 * s);
  p(marbD, CYL, 0, 1.15 * s, 0.8 * s, 0, 0.55 * s, 0.35 * s, 0.55 * s);
  // ngọn lửa trang trí
  p(P.accentOrange, CONE, 0, 1.65 * s, 0.8 * s, 0, 0.28 * s, 0.55 * s, 0.28 * s);
  p(P.accentYellow, CONE, 0, 1.75 * s, 0.8 * s, 0, 0.14 * s, 0.35 * s, 0.14 * s);
  colliders.push({ type: 'circle', x, z: z + 0.8 * s, r: 1.1 * s });

  // ── 2 bức tượng nhỏ 2 bên lối vào ──
  for (const sx of [-4.5, 4.5]) {
    const bx = sx * s;
    const bz = 2.2 * s;
    p(marbD, CYL, bx, 0.35 * s, bz, 0, 0.45 * s, 0.4 * s, 0.45 * s);
    p(marb, CYL, bx, 1.2 * s, bz, 0, 0.22 * s, 1.2 * s, 0.22 * s); // thân
    p(marb, SPH, bx, 2.0 * s, bz, 0, 0.28 * s, 0.32 * s, 0.28 * s); // đầu
    p(marbD, BOX, bx, 1.5 * s, bz, 0, 0.9 * s, 0.15 * s, 0.35 * s); // tay ngang
    colliders.push({ type: 'circle', x: x + bx, z: z + bz, r: 0.5 * s });
  }

  // ── Cổng propylaea đơn giản phía đông ──
  const gateX = 9.5 * s;
  for (const oz of [-1.4, 1.4]) {
    p(marb, CYL, gateX, 1.5 * s, oz * s, 0, 0.32 * s, 2.6 * s, 0.35 * s);
    p(marbD, BOX, gateX, 2.9 * s, oz * s, 0, 0.7 * s, 0.2 * s, 0.7 * s);
    colliders.push({ type: 'circle', x: x + gateX, z: z + oz * s, r: 0.4 * s });
  }
  p(marb, BOX, gateX, 3.15 * s, 0, 0, 1.0 * s, 0.3 * s, 3.6 * s);
  p(roof, BOX, gateX, 3.5 * s, 0, 0, 1.3 * s, 0.25 * s, 4.0 * s);

  // vài cây olive quanh rìa (gợi không khí Địa Trung Hải)
}

// ─── Thành Stoa of Attalos ──────────────────────────────────────────────────
// Hành lang hai tầng cực kỳ tráng lệ. Mặt tiền hướng cột quay về phía Tây (local -x).
export function stoaOfAttalos(bucket, colliders, x, z, ry = 0, s = 1) {
  const p = placer(bucket, x, z, ry);
  const stone = P.stone;
  const marb = P.marble;
  const marbD = P.marbleDark;
  const wall = P.wallCream;
  const wood = P.wood;
  const frame = P.frame;
  const roof = P.roofTerracotta;
  const blueAccent = P.wallTeal; // Dải màu trang trí xanh ngọc

  // 1. Bệ đá (Stylobate) 3 tầng bậc cấp
  // Tầng dưới cùng (rộng nhất)
  p(stone, BOX, -0.2 * s, 0.1 * s, 0, 0, 12.4 * s, 0.2 * s, 102.0 * s);
  // Tầng giữa
  p(stone, BOX, 0, 0.25 * s, 0, 0, 12.0 * s, 0.15 * s, 101.0 * s);
  // Tầng trên cùng làm nền
  p(marbD, BOX, 0, 0.35 * s, 0, 0, 11.6 * s, 0.1 * s, 100.0 * s);
  // Gạch lát sàn tầng trệt
  p(marb, BOX, 0, 0.42 * s, 0, 0, 11.2 * s, 0.05 * s, 99.6 * s);

  // 2. Tường sau và các phòng (Shops)
  // Tường sau cùng ở x = 5.2 * s (cao 8.8 * s)
  p(wall, BOX, 5.2 * s, 4.8 * s, 0, 0, 0.4 * s, 8.8 * s, 99.6 * s);
  // Dựng tường ngăn phía trước ở x = 0.4 * s (chia làm các phân đoạn có chừa khoảng trống cho cửa)
  const shopCount = 21;
  const roomW = 96.0 / shopCount;

  // A. Lớp dầm tường phía trên cửa (Lintel walls)
  for (let i = 0; i < shopCount; i++) {
    const cz = (-48.0 + (i + 0.5) * roomW) * s;
    // Phần tường phía trên cửa tầng trệt (từ y=2.3 đến y=4.8, cao 2.5)
    p(wall, BOX, 0.4 * s, 3.55 * s, cz, 0, 0.4 * s, 2.5 * s, 1.4 * s);
    // Phần tường phía trên cửa lầu 2 (từ y=7.15 đến y=8.8, cao 1.65)
    p(wall, BOX, 0.4 * s, 7.975 * s, cz, 0, 0.4 * s, 1.65 * s, 1.4 * s);
  }

  // B. Các phân đoạn tường đứng giữa các cửa (Full-height wall segments)
  for (let i = 0; i <= shopCount; i++) {
    let cz_wall, lenZ;
    if (i === 0) {
      // Phân đoạn tường rìa đầu Bắc
      lenZ = (0.5 * roomW - 0.7) * s;
      cz_wall = (-48.0 * s) + lenZ / 2;
    } else if (i === shopCount) {
      // Phân đoạn tường rìa đầu Nam
      lenZ = (0.5 * roomW - 0.7) * s;
      cz_wall = (48.0 * s) - lenZ / 2;
    } else {
      // Các phân đoạn tường giữa các gian phòng
      lenZ = (roomW - 1.4) * s;
      cz_wall = (-48.0 + i * roomW) * s;
    }
    p(wall, BOX, 0.4 * s, 4.8 * s, cz_wall, 0, 0.4 * s, 8.8 * s, lenZ);
  }

  // Dựng 22 bức tường ngăn vách giữa 21 căn phòng chạy dọc theo chiều dài (Z)
  // Chiều dài từ -48 đến 48 (Z-span = 96). Mỗi phòng rộng 4.57 đơn vị.
  for (let i = 0; i <= shopCount; i++) {
    const cz = (-48.0 + i * roomW) * s;
    // Tường ngăn phòng (nối tường sau và tường trước)
    p(wall, BOX, 2.8 * s, 4.8 * s, cz, 0, 4.4 * s, 8.8 * s, 0.24 * s);
  }

  // Cửa của các phòng (ở mặt x = 0.4 * s): 21 cửa tầng trệt và 21 cửa tầng 2
  for (let i = 0; i < shopCount; i++) {
    const cz = (-48.0 + (i + 0.5) * roomW) * s;
    // Cửa tầng trệt: Khung cửa trắng rộng 1.4 * s
    p(frame, BOX, 0.38 * s, 1.5 * s, cz, 0, 0.1 * s, 2.2 * s, 1.4 * s);
    // Hai cánh cửa gỗ mở hé vào trong (xoay quanh Y góc 0.5 và -0.5 rad)
    p(wood, BOX, 0.44 * s, 1.45 * s, cz - 0.3 * s, 0.5, 0.05 * s, 2.1 * s, 0.55 * s);
    p(wood, BOX, 0.44 * s, 1.45 * s, cz + 0.3 * s, -0.5, 0.05 * s, 2.1 * s, 0.55 * s);
    
    // Cửa lầu 2
    p(frame, BOX, 0.38 * s, 6.2 * s, cz, 0, 0.1 * s, 1.9 * s, 1.4 * s);
    p(wood, BOX, 0.44 * s, 6.15 * s, cz - 0.3 * s, 0.4, 0.05 * s, 1.8 * s, 0.55 * s);
    p(wood, BOX, 0.44 * s, 6.15 * s, cz + 0.3 * s, -0.4, 0.05 * s, 1.8 * s, 0.55 * s);
  }

  // 3. Tầng trệt (Ground Floor Colonnades)
  // Hàng cột ngoài Doric (x = -5.0 * s, cột dày hơn, khoảng cách 2.0 * s, cao 4.2 * s)
  for (let cz = -48.0; cz <= 48.01; cz += 2.0) {
    const pz = cz * s;
    p(marb, CYL, -5.0 * s, 2.5 * s, pz, 0, 0.2 * s, 4.2 * s, 0.2 * s);
    // Đầu cột (Capital)
    p(marbD, BOX, -5.0 * s, 4.65 * s, pz, 0, 0.46 * s, 0.1 * s, 0.46 * s);
    // Va chạm vòng tròn của mỗi cột ngoài
    colliders.push({ type: 'circle', x: x + (-5.0 * s), z: z + pz, r: 0.25 * s });
  }

  // Hàng cột trong Ionic (x = 0, cột thưa hơn và mỏng hơn, khoảng cách 4.0 * s)
  for (let cz = -48.0; cz <= 48.01; cz += 4.0) {
    const pz = cz * s;
    p(marb, CYL, 0, 2.5 * s, pz, 0, 0.16 * s, 4.2 * s, 0.16 * s);
    // Đầu cột
    p(marbD, BOX, 0, 4.65 * s, pz, 0, 0.36 * s, 0.1 * s, 0.36 * s);
    // Va chạm cột trong
    colliders.push({ type: 'circle', x: x + 0, z: z + pz, r: 0.2 * s });
  }

  // 4. Sàn & Trần tầng 1 (Lầu 1)
  // Bản sàn lầu 1
  p(marbD, BOX, 0, 4.8 * s, 0, 0, 11.2 * s, 0.3 * s, 99.6 * s);
  // Gạch lát sàn tầng 1
  p(marb, BOX, 0, 4.97 * s, 0, 0, 10.8 * s, 0.04 * s, 99.2 * s);

  // 5. Tầng 1 (First Floor Colonnades)
  // Hàng cột ngoài Ionic (x = -5.0 * s, thon nhỏ hơn, cao 3.6 * s)
  for (let cz = -48.0; cz <= 48.01; cz += 2.0) {
    const pz = cz * s;
    p(marb, CYL, -5.0 * s, 6.8 * s, pz, 0, 0.16 * s, 3.6 * s, 0.16 * s);
    p(marbD, BOX, -5.0 * s, 8.65 * s, pz, 0, 0.36 * s, 0.1 * s, 0.36 * s);
  }

  // Lan can chắn (Balustrade) giữa các cột ngoài lầu 1
  for (let cz = -48.0; cz < 48.0; cz += 2.0) {
    const pz = (cz + 1.0) * s;
    p(marbD, BOX, -5.0 * s, 5.5 * s, pz, 0, 0.08 * s, 1.0 * s, 1.7 * s);
  }

  // Hàng cột trong lầu 1 (x = 0, thưa hơn, khoảng cách 4.0 * s)
  for (let cz = -48.0; cz <= 48.01; cz += 4.0) {
    const pz = cz * s;
    p(marb, CYL, 0, 6.8 * s, pz, 0, 0.14 * s, 3.6 * s, 0.14 * s);
    p(marbD, BOX, 0, 8.65 * s, pz, 0, 0.32 * s, 0.1 * s, 0.32 * s);
  }

  // 6. Tường đầu hồi (North & South Staircase Towers)
  // Tường dày bịt 2 đầu (Bắc & Nam)
  p(wall, BOX, 0, 4.8 * s, -49.8 * s, 0, 10.8 * s, 8.8 * s, 0.4 * s);
  p(wall, BOX, 0, 4.8 * s, 49.8 * s, 0, 10.8 * s, 8.8 * s, 0.4 * s);

  // Dựng 2 tháp cầu thang ngoài (North & South Staircase Towers) ở 2 đầu hồi
  for (const sz_side of [-1, 1]) {
    const tz = 51.5 * sz_side * s;
    const pz_stairs = 50.6 * sz_side * s;
    const pz_wall = 51.2 * sz_side * s;
    const pz_outer = 53.0 * sz_side * s;

    // A. Tháp cầu thang (Staircase Tower) dạng hộp chữ nhật ở phía sau
    p(wall, BOX, 2.8 * s, 5.4 * s, tz, 0, 4.8 * s, 10.8 * s, 3.0 * s);

    // Mái che nhỏ của tháp
    p(roof, BOX, 2.8 * s, 10.9 * s, tz, 0, 5.0 * s, 0.2 * s, 3.2 * s);

    // Ba cửa sổ vòm ở trên đỉnh tháp nhìn về hướng Bắc/Nam
    for (let k = -1; k <= 1; k++) {
      const wx = (2.8 + k * 1.0) * s;
      p(frame, BOX, wx, 9.2 * s, pz_outer, sz_side > 0 ? 0 : Math.PI, 0.6 * s, 1.4 * s, 0.1 * s);
      p(P.glass, BOX, wx, 9.2 * s, pz_outer + 0.02 * sz_side * s, sz_side > 0 ? 0 : Math.PI, 0.5 * s, 1.3 * s, 0.05 * s);
    }

    // B. Cầu thang ngoài (External Stairs) chạy dọc theo đầu hồi từ trước ra sau
    const steps = 12;
    for (let k = 0; k < steps; k++) {
      const sx_val = (-5.0 + k * 0.45 + 0.25) * s;
      const sy_val = (0.4 + k * 0.36 - 0.18) * s;
      p(stone, BOX, sx_val, sy_val, pz_stairs, 0, 0.5 * s, 0.36 * s, 1.2 * s);
    }

    // C. Bức tường nghiêng (Slanted wall) chắn cầu thang ở phía ngoài
    // Sử dụng lrz (Z-rotation) = 0.68 để nghiêng theo dốc cầu thang
    p(wall, BOX, -2.3 * s, 2.4 * s, pz_wall, 0, 6.6 * s, 1.2 * s, 0.3 * s, 0, 0.68);

    // Cửa sổ vòm trang trí trên tường nghiêng
    p(frame, BOX, -2.3 * s, 1.2 * s, pz_wall, 0, 1.0 * s, 0.8 * s, 0.35 * s);
    p(P.glass, BOX, -2.3 * s, 1.2 * s, pz_wall, 0, 0.8 * s, 0.6 * s, 0.35 * s);

    // D. Các lối ra vào (Doors) của tháp cầu thang nằm trên tường đầu hồi của tòa nhà (z = 49.8 * sz_side)
    const end_wall_z = 49.8 * sz_side * s;
    const ry_face = sz_side > 0 ? 0 : Math.PI;

    // Cửa trệt dẫn vào nhà (ở x = -2.0 * s, nằm dưới gầm cầu thang, trên tường đầu hồi)
    p(frame, BOX, -2.0 * s, 1.15 * s, end_wall_z, ry_face, 1.2 * s, 2.3 * s, 0.1 * s);
    // Cánh cửa gỗ mở hé vào trong (xoay quanh Y)
    p(wood, BOX, -2.0 * s, 1.1 * s, end_wall_z + 0.15 * sz_side * s, ry_face + 0.8 * sz_side, 1.0 * s, 2.2 * s, 0.05 * s);

    // Cửa tầng 1 dẫn từ chiếu nghỉ cầu thang vào lầu (ở x = 0.8 * s, trên tường đầu hồi)
    p(frame, BOX, 0.8 * s, 5.95 * s, end_wall_z, ry_face, 1.2 * s, 2.3 * s, 0.1 * s);
    // Cánh cửa gỗ mở hé vào trong (xoay quanh Y)
    p(wood, BOX, 0.8 * s, 5.9 * s, end_wall_z + 0.15 * sz_side * s, ry_face + 0.8 * sz_side, 1.0 * s, 2.2 * s, 0.05 * s);
  }

  // 8. Hệ thống dầm đỡ (Entablature) và Mái nhà (Roof)
  // Architrave tầng trệt
  p(marb, BOX, -5.0 * s, 4.75 * s, 0, 0, 0.3 * s, 0.3 * s, 99.6 * s);
  // Architrave lầu 1
  p(marb, BOX, -5.0 * s, 8.85 * s, 0, 0, 0.4 * s, 0.3 * s, 99.6 * s);
  // Dải trang trí màu xanh đặc trưng (Frieze)
  p(blueAccent, BOX, -4.96 * s, 8.85 * s, 0, 0, 0.08 * s, 0.2 * s, 99.6 * s);

  // Mái ngói dốc (Gabled Roof) có đỉnh ở tâm trục dọc (x = 0)
  // West slope
  p(roof, BOX, -2.75 * s, 9.42 * s, 0, 0, 5.8 * s, 0.22 * s, 100.2 * s, 0, 0.1); // xoay rz = 0.1 để tạo dốc sang Tây
  // East slope
  p(roof, BOX, 2.75 * s, 9.42 * s, 0, 0, 5.8 * s, 0.22 * s, 100.2 * s, 0, -0.1); // xoay rz = -0.1 để tạo dốc sang Đông
  // Viền nóc mái
  p(roof, BOX, 0, 9.7 * s, 0, 0, 0.3 * s, 0.24 * s, 100.6 * s);

  // Mái đầu hồi hình tam giác ở 2 đầu (Pediment)
  for (const sz of [-49.8, 49.8]) {
    const pz = sz * s;
    p(wall, BOX, 0, 9.15 * s, pz, 0, 10.8 * s, 0.6 * s, 0.4 * s);
    p(wall, BOX, 0, 9.35 * s, pz, 0, 6.0 * s, 0.4 * s, 0.4 * s);
    p(wall, BOX, 0, 9.5 * s, pz, 0, 2.0 * s, 0.3 * s, 0.4 * s);
  }

  // 9. Va chạm (Colliders) của toàn bộ bức tường sau và tường ngăn phòng
  // Tường sau ở x = 5.2 * s (chặn không cho đi ra rìa phía Đông qua Stoa)
  colliders.push({ type: 'aabb', x: x + 5.2 * s, z: z, hx: 0.2 * s, hz: 49.8 * s });
  // Tường ngăn phòng ở x = 0.4 * s (chặn người chơi đâm vào tường trước phòng)
  colliders.push({ type: 'aabb', x: x + 0.4 * s, z: z, hx: 0.2 * s, hz: 49.8 * s });
  // Bịt đầu hồi phía Bắc và Nam bằng collider AABB
  colliders.push({ type: 'aabb', x: x, z: z - 49.8 * s, hx: 5.6 * s, hz: 0.2 * s });
  colliders.push({ type: 'aabb', x: x, z: z + 49.8 * s, hx: 5.6 * s, hz: 0.2 * s });
}
