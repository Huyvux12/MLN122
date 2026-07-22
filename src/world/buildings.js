import * as THREE from 'three';
import { P } from '../graphics/palette.js';
import { compose } from './bucket.js';

const BOX = new THREE.BoxGeometry(1, 1, 1);
const PLANE = new THREE.PlaneGeometry(1, 1);
const CYL = new THREE.CylinderGeometry(1, 1, 1, 10);

// Sinh một tòa nhà từ hình khối: thân + mái + cửa sổ + cửa ra vào + mái hiên.
// Mặt tiền hướng +z cục bộ; rot chỉ dùng bội số của PI/2 để collider giữ dạng AABB.
export function addBuilding(bucket, colliders, spec) {
  const {
    x, z, rot = 0,
    w = 8, d = 7, floors = 2,
    wall = P.wallCream, roof = P.roofDark,
    door = P.doorGreen, awning = P.accentOrange,
    shop = false, tank = false, ac = false,
  } = spec;

  const world = compose(x, 0, z, rot);
  const add = (color, geo, lx, ly, lz, lry = 0, sx = 1, sy = 1, sz = 1, lrx = 0) =>
    bucket.add(color, geo, world.clone().multiply(compose(lx, ly, lz, lry, sx, sy, sz, lrx)));

  const h = floors * 2.7 + 0.5;

  // thân và mái
  add(wall, BOX, 0, h / 2, 0, 0, w, h, d);
  add(roof, BOX, 0, h + 0.14, 0, 0, w + 0.7, 0.32, d + 0.7);

  // cửa sổ mặt trước & mặt sau
  const cols = Math.max(1, Math.floor((w - 1.6) / 1.7));
  const startX = -((cols - 1) * 1.7) / 2;
  const doorX = 0;
  for (let f = 0; f < floors; f++) {
    const wy = 1.85 + f * 2.7;
    for (let i = 0; i < cols; i++) {
      const wx = startX + i * 1.7;
      const groundBlocked = f === 0 && (shop || Math.abs(wx - doorX) < 1.25);
      if (!groundBlocked) {
        add(P.frame, PLANE, wx, wy, d / 2 + 0.02, 0, 0.95, 1.2, 1);
        add(P.glass, PLANE, wx, wy, d / 2 + 0.035, 0, 0.72, 0.95, 1);
      }
      add(P.frame, PLANE, wx, wy, -d / 2 - 0.02, Math.PI, 0.95, 1.2, 1);
      add(P.glass, PLANE, wx, wy, -d / 2 - 0.035, Math.PI, 0.72, 0.95, 1);
    }
  }

  // cửa ra vào + mái hiên
  add(P.frame, PLANE, doorX, 1.15, d / 2 + 0.02, 0, 1.25, 2.3, 1);
  add(door, PLANE, doorX, 1.1, d / 2 + 0.035, 0, 1.0, 2.15, 1);
  add(awning, BOX, doorX, 2.45, d / 2 + 0.45, 0, 2.0, 0.14, 1.0);

  // mặt tiền cửa hàng: ô kính lớn + mái hiên rộng
  if (shop) {
    add(P.frame, PLANE, doorX + 1.95, 1.25, d / 2 + 0.02, 0, 2.3, 1.6, 1);
    add(P.glass, PLANE, doorX + 1.95, 1.25, d / 2 + 0.035, 0, 2.05, 1.35, 1);
    add(awning, BOX, doorX + 1.0, 2.55, d / 2 + 0.5, 0, 4.4, 0.14, 1.1);
  }

  // bồn nước trên mái / cục nóng điều hòa
  if (tank) {
    add(P.metal, CYL, w * 0.22, h + 0.95, -d * 0.15, 0, 0.8, 1.3, 0.8);
    add(P.metalDark, BOX, w * 0.22, h + 0.34, -d * 0.15, 0, 1.0, 0.12, 1.0);
  }
  if (ac) {
    add(P.metalDark, BOX, w / 2 + 0.22, 3.4, d * 0.12, 0, 0.4, 0.6, 0.85);
  }

  // collider AABB (rot là bội PI/2 nên chỉ cần hoán đổi w/d)
  const swap = Math.round(Math.abs(rot) / (Math.PI / 2)) % 2 === 1;
  colliders.push({
    type: 'aabb',
    x, z,
    hx: (swap ? d : w) / 2 + 0.2,
    hz: (swap ? w : d) / 2 + 0.2,
  });
}
