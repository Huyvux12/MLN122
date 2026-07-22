import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { toon } from '../graphics/toon.js';

const _pos = new THREE.Vector3();
const _quat = new THREE.Quaternion();
const _euler = new THREE.Euler();
const _scale = new THREE.Vector3();

// Tạo Matrix4 từ vị trí / xoay / scale
export function compose(x, y, z, ry = 0, sx = 1, sy = 1, sz = 1, rx = 0, rz = 0) {
  _pos.set(x, y, z);
  _quat.setFromEuler(_euler.set(rx, ry, rz, 'YXZ'));
  _scale.set(sx, sy, sz);
  return new THREE.Matrix4().compose(_pos, _quat, _scale);
}

// Gom geometry theo màu rồi merge thành ít mesh nhất có thể (giảm draw call).
// Toàn bộ thị trấn tĩnh chỉ tốn ~1 draw call cho mỗi màu.
export class GeoBucket {
  constructor() {
    this.map = new Map();
  }

  add(color, geometry, matrix, opts = {}) {
    const g = geometry.clone();
    g.applyMatrix4(matrix);
    const key = `${color}|${opts.outline === false ? 'no' : 'o'}`;
    if (!this.map.has(key)) this.map.set(key, { color, opts, geos: [] });
    this.map.get(key).geos.push(g);
  }

  build({ castShadow = true, receiveShadow = true } = {}) {
    const group = new THREE.Group();
    for (const { color, opts, geos } of this.map.values()) {
      const merged = mergeGeometries(geos, false);
      const mesh = new THREE.Mesh(merged, toon(color, opts));
      mesh.castShadow = castShadow;
      mesh.receiveShadow = receiveShadow;
      group.add(mesh);
    }
    return group;
  }
}
