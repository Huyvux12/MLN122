import * as THREE from 'three';

// Gradient map 3 bậc tạo trong code — cho MeshToonMaterial đổ bóng kiểu cel-shading
let _gradientMap = null;
export function gradientMap() {
  if (_gradientMap) return _gradientMap;
  const data = new Uint8Array([150, 205, 255]);
  const tex = new THREE.DataTexture(data, data.length, 1, THREE.RedFormat);
  tex.minFilter = THREE.NearestFilter;
  tex.magFilter = THREE.NearestFilter;
  tex.generateMipmaps = false;
  tex.needsUpdate = true;
  _gradientMap = tex;
  return tex;
}

const OUTLINE_COLOR = [0.17, 0.19, 0.22];
const cache = new Map();

// Factory material toon dùng chung — cache theo màu + tuỳ chọn để hỗ trợ merge geometry
export function toon(color, opts = {}) {
  const key = `${color}|${opts.outline === false ? 'no' : opts.thickness ?? 'd'}`;
  if (cache.has(key)) return cache.get(key);

  const mat = new THREE.MeshToonMaterial({ color, gradientMap: gradientMap() });
  mat.userData.outlineParameters = {
    thickness: opts.thickness ?? 0.003,
    color: OUTLINE_COLOR,
    alpha: 1,
    visible: opts.outline !== false,
  };
  cache.set(key, mat);
  return mat;
}
