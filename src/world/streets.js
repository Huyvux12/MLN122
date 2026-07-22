import * as THREE from 'three';
import { P } from '../graphics/palette.js';
import { compose } from './bucket.js';

const PLANE = new THREE.PlaneGeometry(1, 1);
const BOX = new THREE.BoxGeometry(1, 1, 1);

// Mặt phẳng nằm ngang (đường, vỉa hè) — các lớp chồng nhau bằng y hơi lệch
function flat(bucket, color, cx, cz, w, d, y) {
  bucket.add(color, PLANE, compose(cx, y, cz, 0, w, d, 1, -Math.PI / 2), { outline: false });
}

// Bố cục: phố chính chạy dọc trục Z (rộng 10), hai phố ngang tại z=-22 và z=24 (rộng 8)
export function addStreets(bucket) {
  // Lòng đường đất/vữa làm nền tối (nền của đá lát basalt)
  flat(bucket, P.metalDark, 0, 0, 10, 140, 0.02);
  flat(bucket, P.metalDark, 0, -22, 140, 8, 0.022);
  flat(bucket, P.metalDark, 0, 24, 140, 8, 0.022);

  // Vỉa hè đá (chuyển sang màu P.stone cho giống đá cổ đại)
  flat(bucket, P.stone, -6.2, 0, 2.4, 140, 0.014);
  flat(bucket, P.stone, 6.2, 0, 2.4, 140, 0.014);
  flat(bucket, P.stone, 0, -27.2, 140, 2.4, 0.014);
  flat(bucket, P.stone, 0, -16.8, 140, 2.4, 0.014);
  flat(bucket, P.stone, 0, 18.8, 140, 2.4, 0.014);
  flat(bucket, P.stone, 0, 29.2, 140, 2.4, 0.014);

  // Sân nhỏ (plaza) góc đông nam ngã tư thứ hai
  flat(bucket, P.stone, 16, 34.75, 13, 8.5, 0.016);

  // Bộ sinh số ngẫu nhiên giả lập (LCG) có seed cố định để giữ nguyên cách lát đá
  let seed = 12345;
  function random() {
    let x = Math.sin(seed++) * 10000;
    return x - Math.floor(x);
  }

  // 1. Lát các phiến đá (Stone Pavers) cho phố chính (dọc trục Z)
  for (let z = -70; z < 70; z += 1.8) {
    for (let x = -4.0; x <= 4.0; x += 1.8) {
      const rx = x + (random() - 0.5) * 0.3;
      const rz = z + (random() - 0.5) * 0.3;
      const rw = 1.3 + random() * 0.4;
      const rd = 1.3 + random() * 0.4;
      const color = random() > 0.45 ? P.stone : P.road; // Pha trộn màu đá sáng và đá tối
      flat(bucket, color, rx, rz, rw, rd, 0.024);
    }
  }

  // 2. Lát các phiến đá cho hai phố ngang (ngang trục X)
  for (const zc of [-22, 24]) {
    for (let x = -70; x < 70; x += 1.8) {
      if (Math.abs(x) < 5.0) continue; // Bỏ qua ngã tư chính (đã lát ở trên)
      for (let z = zc - 3.0; z <= zc + 3.0; z += 1.8) {
        const rx = x + (random() - 0.5) * 0.3;
        const rz = z + (random() - 0.5) * 0.3;
        const rw = 1.3 + random() * 0.4;
        const rd = 1.3 + random() * 0.4;
        const color = random() > 0.45 ? P.stone : P.road;
        flat(bucket, color, rx, rz, rw, rd, 0.024);
      }
    }
  }

  // 3. Đá băng qua đường kiểu La Mã cổ đại (Pompeii Stepping Stones) tại các ngã tư
  // Cho xe ngựa đi lọt bánh xe qua các khe giữa các tảng đá lớn nhô cao
  for (const zc of [-22, 24]) {
    const coordsX = [-3.0, 0, 3.0];
    for (const cx of coordsX) {
      // Đá tảng nhô lên: kích thước 1.4 (rộng X) x 0.3 (cao Y) x 2.0 (dài Z)
      bucket.add(P.marbleDark, BOX, compose(cx, 0.15, zc, 0, 1.4, 0.3, 2.0), { outline: true });
    }
  }
}
