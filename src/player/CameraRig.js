import * as THREE from 'three';
import { dampAngle } from '../core/math.js';

const DIST_DEFAULT = 7.2;
const DIST_MIN = 3.0;
const DIST_MAX = 18.0;
const LOOK_UP = 1.4;
const EYE_HEIGHT = 1.62;

const MOUSE_SENS = 0.004;     // độ nhạy xoay camera khi kéo chuột
const PITCH_MIN = 0.05;       // góc nhìn thấp nhất (gần sát đất)
const PITCH_MAX = Math.PI / 2 - 0.05; // gần thẳng đứng từ trên xuống
const ZOOM_STEP = 0.85;       // mỗi lần cuộn chuột thay đổi 15%

// Camera bám sau lưng nhân vật — xoay bằng chuột (kéo chuột trái/phải).
// Cuộn chuột để zoom in/out.
export class CameraRig {
  constructor(camera, player) {
    this.camera = camera;
    this.player = player;

    this.yaw = player.yaw + Math.PI;   // góc ngang quanh nhân vật
    this.pitch = 0.42;                  // góc dọc (0 = ngang, PI/2 = nhìn thẳng xuống)
    this.dist = DIST_DEFAULT;           // khoảng cách tới nhân vật
    this.targetDist = DIST_DEFAULT;
    this.firstPerson = false;

    this.look = player.group.position.clone().add(new THREE.Vector3(0, LOOK_UP, 0));

    // Trạng thái kéo chuột
    this._dragging = false;
    this._userControlled = false; // true nếu người chơi đã xoay chuột

    this.#bindMouse();
    this.#place(1, 1);
  }

  #bindMouse() {
    const canvas = this.camera.parent
      ? this.camera.parent
      : document;

    // Dùng window để bắt sự kiện toàn cục
    window.addEventListener('mousedown', (e) => {
      // Bỏ qua nếu click vào UI overlay (nút, hint, ...)
      if (e.target.closest('#overlay, #music-btn, #hint, #stair-btn, #landmark-info-btn, #landmark-info-modal, #online-status, #view-mode-btn')) return;
      this._dragging = true;
      this._userControlled = true;
    });

    window.addEventListener('mouseup', () => {
      this._dragging = false;
    });

    window.addEventListener('mousemove', (e) => {
      if (!this._dragging) return;
      this.yaw -= e.movementX * MOUSE_SENS;
      this.pitch = THREE.MathUtils.clamp(
        this.pitch + e.movementY * MOUSE_SENS,
        PITCH_MIN,
        PITCH_MAX
      );
    });

    // Cuộn chuột zoom
    window.addEventListener('wheel', (e) => {
      // Bỏ qua nếu cuộn trên UI
      if (e.target.closest('#overlay, #overlay-card, #landmark-info-btn, #landmark-info-modal, #online-status, #view-mode-btn')) return;
      if (e.deltaY > 0) {
        this.targetDist = Math.min(this.targetDist / ZOOM_STEP, DIST_MAX);
      } else {
        this.targetDist = Math.max(this.targetDist * ZOOM_STEP, DIST_MIN);
      }
    }, { passive: true });

    // Chặn menu chuột phải khi kéo trên canvas
    window.addEventListener('contextmenu', (e) => {
      if (!e.target.closest('#overlay, #music-btn, #hint, #stair-btn, #landmark-info-btn, #landmark-info-modal, #online-status, #view-mode-btn')) {
        e.preventDefault();
      }
    });
  }

  update(dt) {
    // Nếu người chơi chưa dùng chuột, tự động xoay camera theo hướng di chuyển (hành vi cũ)
    if (!this._userControlled && this.player.speed > 1.2) {
      this.yaw = dampAngle(this.yaw, this.player.yaw + Math.PI, 1.6, dt);
    }

    // Nội suy zoom mượt
    this.dist += (this.targetDist - this.dist) * (1 - Math.exp(-dt * 8));

    this.#place(1 - Math.exp(-dt * 5), 1 - Math.exp(-dt * 7));
  }

  toggleView() {
    this.firstPerson = !this.firstPerson;
    this.player.group.visible = !this.firstPerson;
    this.#place(1, 1);
    return this.firstPerson;
  }

  #place(kPos, kLook) {
    const target = this.player.group.position;

    // Tính vị trí camera dựa trên yaw + pitch + dist
    const cosP = Math.cos(this.pitch);
    const sinP = Math.sin(this.pitch);

    const desired = new THREE.Vector3(
      target.x + Math.sin(this.yaw) * cosP * this.dist,
      target.y + sinP * this.dist,
      target.z + Math.cos(this.yaw) * cosP * this.dist
    );

    if (this.firstPerson) {
      const eye = new THREE.Vector3(target.x, target.y + EYE_HEIGHT, target.z);
      const forward = new THREE.Vector3(
        -Math.sin(this.yaw) * cosP,
        -sinP,
        -Math.cos(this.yaw) * cosP
      );
      this.camera.position.lerp(eye, kPos);
      this.look.lerp(eye.add(forward), kLook);
      this.camera.lookAt(this.look);
      return;
    }

    this.camera.position.lerp(desired, kPos);
    this.look.lerp(new THREE.Vector3(target.x, target.y + LOOK_UP, target.z), kLook);
    this.camera.lookAt(this.look);
  }
}
