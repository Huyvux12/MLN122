# SKILLS — Sổ tay kĩ năng làm game thị trấn 3D bằng Three.js

> Đúc kết từ dự án "Tiểu Trấn" (mô phỏng phong cách messenger.abeto.co).
> Game chạy bằng **WebGL** thông qua thư viện **Three.js** — `WebGLRenderer` vẽ mọi khung hình trên GPU,
> shader nhiễu hạt viết bằng GLSL. Đây chính là nền công nghệ của game gốc.

---

## 1. Khởi tạo dự án

```bash
npm create vite@latest ten-game -- --template vanilla
npm install three
npm run dev    # chạy thử tại localhost:5173
npm run build  # đóng gói vào dist/ (~134 KB gzip, không tính asset)
```

Cấu trúc thư mục đã kiểm chứng (mỗi file một trách nhiệm):

```
src/
├── main.js              # nối các hệ thống lại
├── core/    Game.js     # renderer + vòng lặp | Input.js phím | math.js damp
├── graphics/ palette.js # BẢNG MÀU DUY NHẤT   | toon.js material | post.js grain
├── world/   World.js    # ghép scene | bucket.js merge | buildings/streets/props.js
├── player/  Player.js   # di chuyển + animation | CameraRig.js camera bám
└── ui/      loading.js  # màn hình bắt đầu, nút nhạc
```

---

## 2. Công thức đồ họa "vẽ tay" (4 lớp — quan trọng nhất)

Chất "vẽ tay" KHÔNG cần họa sĩ, nó = **toon shading + viền + bảng màu + nhiễu hạt**:

### 2a. Toon shading 3 bậc (`graphics/toon.js`)
`MeshToonMaterial` + gradient map là `DataTexture` 3 pixel tạo ngay trong code:
```js
const data = new Uint8Array([150, 205, 255]); // 3 bậc sáng
const tex = new THREE.DataTexture(data, 3, 1, THREE.RedFormat);
tex.minFilter = tex.magFilter = THREE.NearestFilter; // bậc thang cứng = cel-shading
```

### 2b. Viền outline (`core/Game.js`)
`OutlineEffect` từ `three/addons/effects/OutlineEffect.js` (kĩ thuật inverted-hull, rẻ):
```js
const outline = new OutlineEffect(renderer, { defaultThickness: 0.003, defaultColor: [0.17,0.19,0.22] });
outline.render(scene, camera); // thay cho renderer.render
```
Tắt viền cho mặt đường/kính: `material.userData.outlineParameters = { visible: false }`.
Màu viền nên là **xanh than đậm**, không phải đen tuyền.

### 2c. Bảng màu pastel thống nhất (`graphics/palette.js`)
MỌI màu lấy từ một file duy nhất. Bí quyết: trời xanh ngọc nhạt, đường xám xanh,
tường kem/be, điểm nhấn cam đất + vàng nghệ, viền xanh than. Sương mù trùng màu trời:
`scene.fog = new THREE.Fog(mauTroi, 80, 240)`.

### 2d. Nhiễu hạt + tối góc (`graphics/post.js`)
KHÔNG cần EffectComposer — vẽ 1 tam giác phủ màn hình bằng ShaderMaterial transparent
sau khi render scene (autoClear=false). Grain 5%, vignette 24%, nhấp nháy theo thời gian.

### 2e. Ánh sáng (chỉ 2 nguồn là đủ)
```js
new THREE.HemisphereLight(0xdff5f0, 0xb8c69a, 0.65); // trời + đất
const sun = new THREE.DirectionalLight(0xfff1d6, 1.35); // nắng ấm, castShadow
renderer.toneMapping = THREE.NoToneMapping; // giữ màu pastel phẳng đúng như palette
```

---

## 3. Dựng thành phố từ hình khối (`world/buildings.js`)

Một hàm generator tham số hóa tạo được vô số nhà khác nhau:
- **Thân** = Box(w, floors×2.7+0.5, d) · **Mái** = Box to hơn 0.7 đè lên (tạo mái hiên)
- **Cửa sổ** = 2 Plane dán cách tường 0.02/0.035 (khung trắng to + kính xanh đậm nhỏ), lặp theo lưới
- **Biến thể** qua cờ: `shop` (ô kính lớn + mái hiên rộng), `tank` (bồn nước mái), `ac` (cục nóng)
- **Mặt tiền luôn hướng +z cục bộ**, xoay bằng bội số PI/2 → collider vẫn là AABB (chỉ hoán đổi w/d)

Bố cục phố: 1 trục chính + 2 phố ngang, nhà đặt cách mép đường = `nửa_rộng_đường + vỉa_hè + d/2`.
Đường/vỉa hè/vạch kẻ là các Plane chồng nhau, **chênh y 0.005–0.01 để tránh z-fighting**.

---

## 4. Tối ưu hiệu năng (60 FPS)

**GeoBucket** (`world/bucket.js`) — kĩ thuật ăn tiền nhất: gom TẤT CẢ geometry tĩnh theo màu,
`applyMatrix4` từng cái rồi `mergeGeometries` → cả thị trấn ~26 nhà + trăm đồ vật chỉ tốn
**~20 draw call** (1 call/màu):
```js
bucket.add(mau, geometry, matrix);      // gom
const townMesh = bucket.build();        // merge + tạo mesh
```
Kèm theo: `renderer.setPixelRatio(Math.min(devicePixelRatio, 2))`, 1 nguồn shadow 2048,
dây điện gom vào 1 `LineSegments`.

---

## 5. Nhân vật primitive + animation thủ tục (`player/Player.js`)

Không cần model rigged — ghép sphere (đầu/tóc) + cylinder (thân/tay/chân) + torus (tai nghe),
tay chân bọc trong `Group` đặt **pivot tại vai/hông** rồi lắc bằng sin:
```js
legL.rotation.x =  Math.sin(phase) * amp;  // phase += dt * (4.5 + speed*2.2)
legR.rotation.x = -Math.sin(phase) * amp;  // tay ngược pha với chân, biên độ ×0.7
body.position.y = Math.abs(Math.cos(phase)) * 0.05; // nhún theo bước
```
**Nhảy**: `vy += GRAVITY*dt` (gravity −24, lực nhảy 8 ≈ cao 1.3m), edge-trigger để giữ phím
không nhảy liên tục. Tiếp đất: **squash** `body.scale.set(1.07, 0.88, 1.07)` hồi về 1 + vòng bụi
CircleGeometry phóng to & mờ dần trong 0.35s.

**Damp mượt không phụ thuộc framerate** (dùng khắp nơi — di chuyển, xoay, camera):
```js
gia_tri += (dich - gia_tri) * (1 - Math.exp(-lambda * dt)); // lambda 5–12
```
Với góc: xử lý wrap ±PI trước khi damp (xem `core/math.js` → `dampAngle`).

---

## 6. Camera bám mượt (`player/CameraRig.js`)

Kiểu "lazy follow" — 3 tầng damp độc lập tạo cảm giác điện ảnh:
1. `yaw` camera xoay CHẬM (λ=1.6) về sau lưng hướng di chuyển — chỉ khi speed > 1.2
2. Vị trí camera = người chơi + (sin/cos(yaw)·7.2, 3.6, ...) — damp λ=5
3. Điểm nhìn (lookAt) damp riêng λ=7 → camera "ngoái đầu" trễ hơn thân

Di chuyển của người chơi tính **tương đối theo hướng camera**: `forward = (-sin(camYaw), 0, -cos(camYaw))`.

---

## 7. Va chạm 2D là đủ (`Player.js #collide`)

Người chơi = hình tròn r0.35 trên mặt XZ; vật cản = AABB (nhà, xe) hoặc circle (cột, cây).
Circle-vs-AABB: clamp tâm người chơi vào hộp → điểm gần nhất → đẩy ra theo pháp tuyến.
Không cần physics engine. Mỗi prop tự đăng ký collider khi được đặt.

---

## 8. Chi tiết tạo vibe (rẻ mà hiệu quả)

| Chi tiết | Cách làm |
|---|---|
| Dây điện võng | `QuadraticBezierCurve3` giữa 2 đầu xà, điểm giữa hạ 0.9m, 14 đoạn, gom 1 `LineSegments` |
| Mây | 2–3 sphere bẹt (scale y 0.32) `MeshBasicMaterial`, trôi chậm, wrap ±140 |
| Nắp cống | 2 CircleGeometry chồng nhau (vòng tối + nắp sáng), y 0.044 |
| Máy bán nước | Box + 2 Plane mặt trước — đặt cạnh tường nhà, quay ra đường |
| Gương cầu lồi | Torus cam + Circle xanh nhạt, nghiêng −0.12 rad |
| Cây | Cylinder + 3 sphere lệch tâm, rải bằng random CÓ SEED (mulberry32) + rejection sampling |

---

## 9. Vòng lặp game (`core/Game.js`)

```js
renderer.setAnimationLoop(() => {
  const dt = Math.min(clock.getDelta(), 0.05); // chặn dt lớn khi đổi tab
  for (const u of updatables) u.update(dt);    // world, player, cameraRig
  outline.render(scene, camera);               // scene + viền
  fx.render(renderer, dt);                     // grain overlay đè lên
});
```

---

## 10. Hướng mở rộng đã tính sẵn

- **NPC + nhiệm vụ**: nhân vật primitive tái dùng code Player (bỏ input), collider circle,
  hội thoại = DOM overlay; nhiệm vụ = state machine đơn giản (nhận thư → tìm đúng NPC → trả)
- **Cả lớp cùng chơi**: 2 mức —
  (a) *dễ*: deploy `dist/` lên GitHub Pages/Netlify/Vercel (miễn phí, chỉ cần link, mỗi người chơi thế giới riêng);
  (b) *thấy nhau trong cùng thế giới*: thêm server Node + WebSocket, client gửi `{x,z,yaw,anim}` ~10 lần/s,
  server phát lại cho phòng (game gốc giới hạn 10 người/phòng cho đỡ đông)
- **Mobile**: joystick ảo = 2 div tròn + touch event, ghi đè `input.x/z`
- **Nhạc nền**: thả file vào `public/assets/music.mp3` — nút ♪ tự hiện (đã code sẵn trong `ui/loading.js`)
