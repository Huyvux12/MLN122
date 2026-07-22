import * as THREE from 'three';
import { P } from '../graphics/palette.js';
import { toon } from '../graphics/toon.js';
import { dampAngle } from '../core/math.js';

const WALK = 3.6;
const RUN = 6.8;
const RADIUS = 0.35;
const GRAVITY = -24;
const JUMP_V = 8;
const _ONE = new THREE.Vector3(1, 1, 1);

// Nhân vật dựng từ hình khối (cô bé đeo tai nghe như game gốc),
// animation đi bộ/chạy làm thủ tục bằng sin — không cần model rigged.
export class Player {
  constructor(scene, world, input) {
    this.world = world;
    this.input = input;
    this.rig = null;

    this.velocity = new THREE.Vector3();
    this.speed = 0;
    this.yaw = Math.PI; // nhìn về trung tâm thị trấn
    this.phase = 0;
    this.idleTime = 0;

    // nhảy
    this.vy = 0;
    this.grounded = true;
    this.jumpHeld = false;
    this.dustT = 1;

    this.group = new THREE.Group();
    this.group.position.copy(world.spawn);
    this.group.rotation.y = this.yaw;
    this.#build();
    this.group.traverse((o) => {
      if (o.isMesh) o.castShadow = true;
    });
    scene.add(this.group);

    // vòng bụi khi tiếp đất (nằm ở toạ độ thế giới, không theo nhân vật)
    const dustMat = new THREE.MeshBasicMaterial({
      color: P.line,
      transparent: true,
      opacity: 0,
    });
    dustMat.userData.outlineParameters = { visible: false };
    this.dust = new THREE.Mesh(new THREE.CircleGeometry(0.55, 16), dustMat);
    this.dust.rotation.x = -Math.PI / 2;
    scene.add(this.dust);
  }

  #build() {
    const t = (c) => toon(c);
    const body = (this.body = new THREE.Group());
    this.group.add(body);

    // chân (khớp xoay tại hông)
    const makeLeg = (side) => {
      const leg = new THREE.Group();
      leg.position.set(0.11 * side, 0.62, 0);
      const thigh = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.075, 0.5, 10), t(P.skin));
      thigh.position.y = -0.25;
      const sock = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.095, 0.14, 10), t(P.sock));
      sock.position.y = -0.48;
      const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.11, 0.28), t(P.shoe));
      shoe.position.set(0, -0.585, 0.05);
      leg.add(thigh, sock, shoe);
      body.add(leg);
      return leg;
    };
    this.legL = makeLeg(1);
    this.legR = makeLeg(-1);

    // váy + áo
    const skirt = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.3, 0.32, 12), t(P.skirt));
    skirt.position.y = 0.78;
    const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.21, 0.52, 12), t(P.shirt));
    torso.position.y = 1.14;
    body.add(skirt, torso);

    // dây đeo túi + túi
    const strap = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.55, 0.03), t(P.strap));
    strap.position.set(0, 1.14, 0.19);
    strap.rotation.z = 0.55;
    const bag = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.26, 0.3), t(P.strap));
    bag.position.set(0.27, 0.9, 0);
    body.add(strap, bag);

    // tay (khớp xoay tại vai)
    const makeArm = (side) => {
      const arm = new THREE.Group();
      arm.position.set(0.26 * side, 1.32, 0);
      const sleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.18, 10), t(P.shirt));
      sleeve.position.y = -0.07;
      const limb = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.05, 0.34, 10), t(P.skin));
      limb.position.y = -0.3;
      const hand = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 8), t(P.skin));
      hand.position.y = -0.49;
      arm.add(sleeve, limb, hand);
      body.add(arm);
      return arm;
    };
    this.armL = makeArm(1);
    this.armR = makeArm(-1);

    // đầu: mặt + tóc + tai nghe
    const head = new THREE.Group();
    head.position.y = 1.52;
    const face = new THREE.Mesh(new THREE.SphereGeometry(0.19, 14, 11), t(P.skin));
    face.scale.set(1, 0.95, 0.95);
    const hair = new THREE.Mesh(new THREE.SphereGeometry(0.21, 14, 11), t(P.hair));
    hair.position.set(0, 0.04, -0.05);
    hair.scale.set(1, 0.92, 1);
    const fringe = new THREE.Mesh(new THREE.SphereGeometry(0.1, 10, 8), t(P.hair));
    fringe.position.set(0, 0.14, 0.11);
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.21, 0.035, 8, 20), t(P.headphone));
    band.position.y = 0.02;
    const cupL = new THREE.Mesh(new THREE.SphereGeometry(0.085, 10, 8), t(P.headphone));
    cupL.position.set(0.205, 0, 0);
    cupL.scale.set(0.55, 1, 1);
    const cupR = cupL.clone();
    cupR.position.x = -0.205;
    head.add(face, hair, fringe, band, cupL, cupR);
    body.add(head);
    this.head = head;
  }

  update(dt) {
    const ix = this.input.enabled ? this.input.x : 0;
    const iz = this.input.enabled ? this.input.z : 0;

    // di chuyển tương đối theo hướng camera
    const camYaw = this.rig ? this.rig.yaw : this.yaw + Math.PI;
    const f = new THREE.Vector3(-Math.sin(camYaw), 0, -Math.cos(camYaw));
    const r = new THREE.Vector3(Math.cos(camYaw), 0, -Math.sin(camYaw));
    const move = new THREE.Vector3().addScaledVector(f, iz).addScaledVector(r, ix);
    const hasInput = move.lengthSq() > 0.001;
    if (hasInput) move.normalize().multiplyScalar(this.input.run ? RUN : WALK);

    this.velocity.lerp(move, 1 - Math.exp(-dt * 8));
    if (!hasInput && this.velocity.lengthSq() < 0.0004) this.velocity.set(0, 0, 0);

    const pos = this.group.position;
    pos.addScaledVector(this.velocity, dt);
    this.#collide(pos);
    const b = this.world.bounds;
    pos.x = THREE.MathUtils.clamp(pos.x, -b, b);
    pos.z = THREE.MathUtils.clamp(pos.z, -b, b);

    // Xác định chiều cao mặt đất động (tầng 2 của Stoa)
    // Stoa ở Đông: x từ 11.0 đến 18.5, z từ -50.0 đến 50.0
    // Ta lấy khoảng rộng x từ 11.0 đến 20.0 để bao quát cả hành lang và phòng lầu 1
    let groundY = 0;
    const inStoa2nd = (pos.x >= 11.0 && pos.x <= 20.0 && Math.abs(pos.z) <= 50.0);
    if (inStoa2nd && pos.y >= 2.4) {
      groundY = 4.97; // Độ cao sàn lầu 1
    }

    // Rơi tự do xuống đất nếu đi lệch ra khỏi sàn lầu 1
    if (pos.y > groundY && this.grounded) {
      this.grounded = false;
      this.vy = 0;
    }

    // nhảy: edge-trigger (nhấn mới nhảy, giữ phím không nhảy liên tục)
    const jumpPressed = this.input.enabled && this.input.jump;
    if (jumpPressed && !this.jumpHeld && this.grounded) {
      this.vy = JUMP_V;
      this.grounded = false;
    }
    this.jumpHeld = jumpPressed;

    if (!this.grounded) {
      this.vy += GRAVITY * dt;
      pos.y += this.vy * dt;
      if (pos.y <= groundY) {
        // tiếp đất
        pos.y = groundY;
        this.vy = 0;
        this.grounded = true;
        this.body.scale.set(1.07, 0.88, 1.07);
        this.dust.position.set(pos.x, groundY + 0.06, pos.z);
        this.dustT = 0;
      }
    }

    // cập nhật vòng bụi
    if (this.dustT < 0.35) {
      this.dustT += dt;
      const t = Math.min(this.dustT / 0.35, 1);
      this.dust.scale.setScalar(0.3 + t * 1.0);
      this.dust.material.opacity = 0.5 * (1 - t);
    }

    this.speed = this.velocity.length();
    if (this.speed > 0.5) {
      const targetYaw = Math.atan2(this.velocity.x, this.velocity.z);
      this.yaw = dampAngle(this.yaw, targetYaw, 12, dt);
      this.group.rotation.y = this.yaw;
    }

    // Kiểm tra và hiển thị nút tương tác khi ở gần hai đầu cầu thang Stoa
    // Cầu thang nằm ở x trong khoảng [10.0, 16.0], z trong khoảng [-52, -46] hoặc [46, 52]
    const nearNorthStairs = (pos.x >= 10.0 && pos.x <= 16.0 && pos.z >= -52.0 && pos.z <= -46.0);
    const nearSouthStairs = (pos.x >= 10.0 && pos.x <= 16.0 && pos.z >= 46.0 && pos.z <= 52.0);
    const nearStairs = nearNorthStairs || nearSouthStairs;
    this.#updateInteractionUI(nearStairs, pos.y >= 2.4);

    this.#animate(dt);
  }

  // va chạm hình tròn của nhân vật với AABB / hình tròn của vật cản
  #collide(pos) {
    for (const c of this.world.colliders) {
      if (c.type === 'aabb') {
        const cx = THREE.MathUtils.clamp(pos.x, c.x - c.hx, c.x + c.hx);
        const cz = THREE.MathUtils.clamp(pos.z, c.z - c.hz, c.z + c.hz);
        const dx = pos.x - cx;
        const dz = pos.z - cz;
        const d2 = dx * dx + dz * dz;
        if (d2 < RADIUS * RADIUS) {
          if (d2 > 1e-8) {
            const d = Math.sqrt(d2);
            const push = RADIUS - d;
            pos.x += (dx / d) * push;
            pos.z += (dz / d) * push;
          } else {
            // tâm lọt vào trong hộp — đẩy ra theo trục xuyên thấu nông nhất
            const ox = c.hx + RADIUS - Math.abs(pos.x - c.x);
            const oz = c.hz + RADIUS - Math.abs(pos.z - c.z);
            if (ox < oz) pos.x += pos.x >= c.x ? ox : -ox;
            else pos.z += pos.z >= c.z ? oz : -oz;
          }
        }
      } else {
        const dx = pos.x - c.x;
        const dz = pos.z - c.z;
        const rr = RADIUS + c.r;
        const d2 = dx * dx + dz * dz;
        if (d2 < rr * rr) {
          if (d2 > 1e-8) {
            const d = Math.sqrt(d2);
            const push = rr - d;
            pos.x += (dx / d) * push;
            pos.z += (dz / d) * push;
          } else {
            // Tâm trùng tâm collider: luôn đẩy sang một hướng xác định thay vì bỏ qua va chạm.
            pos.x += rr;
          }
        }
      }
    }
  }

  #animate(dt) {
    const sNorm = Math.min(this.speed / WALK, 1);
    const runNorm = Math.max(this.speed - WALK, 0) / (RUN - WALK);

    // hồi phục squash sau khi tiếp đất
    this.body.scale.lerp(_ONE, 1 - Math.exp(-10 * dt));

    if (!this.grounded) {
      // tư thế trên không: co chân, dang nhẹ tay
      const k = 1 - Math.exp(-12 * dt);
      this.legL.rotation.x += (0.5 - this.legL.rotation.x) * k;
      this.legR.rotation.x += (-0.38 - this.legR.rotation.x) * k;
      this.armL.rotation.x += (-0.3 - this.armL.rotation.x) * k;
      this.armR.rotation.x += (-0.3 - this.armR.rotation.x) * k;
      this.armL.rotation.z += (0.28 - this.armL.rotation.z) * k;
      this.armR.rotation.z += (-0.28 - this.armR.rotation.z) * k;
      this.body.position.y *= 1 - k;
      this.idleTime = 0;
    } else if (this.speed > 0.3) {
      this.phase += dt * (4.5 + this.speed * 2.2);
      const amp = sNorm * 0.55 + runNorm * 0.2;
      const s = Math.sin(this.phase);
      const kz = 1 - Math.exp(-10 * dt);
      this.legL.rotation.x = s * amp;
      this.legR.rotation.x = -s * amp;
      this.armL.rotation.x = -s * amp * 0.7;
      this.armR.rotation.x = s * amp * 0.7;
      this.armL.rotation.z *= 1 - kz;
      this.armR.rotation.z *= 1 - kz;
      this.body.position.y = Math.abs(Math.cos(this.phase)) * 0.05 * sNorm;
      this.body.rotation.x = runNorm * 0.09;
      this.idleTime = 0;
    } else {
      // đứng yên: thả lỏng tay chân, thở nhẹ
      this.idleTime += dt;
      const k = 1 - Math.exp(-10 * dt);
      for (const part of [this.legL, this.legR, this.armL, this.armR]) {
        part.rotation.x *= 1 - k;
      }
      this.body.rotation.x *= 1 - k;
      this.body.position.y = Math.sin(this.idleTime * 2) * 0.012;
      const sway = Math.sin(this.idleTime * 2) * 0.04;
      this.armL.rotation.z = sway;
      this.armR.rotation.z = -sway;
    }
  }

  #updateInteractionUI(visible, isUpper) {
    let btn = document.getElementById('stair-btn');
    if (!visible) {
      if (btn) btn.style.display = 'none';
      return;
    }

    if (!btn) {
      btn = document.createElement('button');
      btn.id = 'stair-btn';
      btn.style.position = 'fixed';
      btn.style.left = '50%';
      btn.style.bottom = '100px';
      btn.style.transform = 'translateX(-50%)';
      btn.style.padding = '12px 24px';
      btn.style.fontSize = '1.1rem';
      btn.style.fontWeight = 'bold';
      btn.style.fontFamily = 'inherit';
      btn.style.color = '#f7f3e8';
      btn.style.backgroundColor = '#3fa0b4';
      btn.style.border = '3px solid #2c3038';
      btn.style.borderRadius = '12px';
      btn.style.boxShadow = '4px 4px 0 rgba(44, 48, 56, 0.55)';
      btn.style.cursor = 'pointer';
      btn.style.zIndex = '15';
      btn.style.transition = 'transform 0.08s ease, box-shadow 0.08s ease';
      
      btn.onmouseover = () => {
        btn.style.transform = 'translateX(-50%) translate(-1px, -1px)';
        btn.style.boxShadow = '5px 5px 0 rgba(44, 48, 56, 0.55)';
      };
      btn.onmouseout = () => {
        btn.style.transform = 'translateX(-50%)';
        btn.style.boxShadow = '4px 4px 0 rgba(44, 48, 56, 0.55)';
      };
      btn.onmousedown = () => {
        btn.style.transform = 'translateX(-50%) translate(2px, 2px)';
        btn.style.boxShadow = '2px 2px 0 rgba(44, 48, 56, 0.55)';
      };

      document.body.appendChild(btn);

      // Thêm sự kiện phím tắt (E hoặc F)
      window.addEventListener('keydown', (e) => {
        if ((e.code === 'KeyE' || e.code === 'KeyF') && btn.style.display !== 'none') {
          btn.click();
        }
      });
    }

    btn.style.display = 'block';
    btn.textContent = isUpper ? 'Đi xuống tầng 1 (E)' : 'Leo lên tầng 2 (E)';

    btn.onclick = () => {
      const pos = this.group.position;
      if (isUpper) {
        // Đi xuống: Dịch chuyển về tầng trệt, căn x=13.5 (giữa hành lang)
        pos.set(13.5, 0, pos.z);
        this.grounded = true;
        this.vy = 0;
      } else {
        // Leo lên: Dịch chuyển lên tầng 2, căn x=13.5 (giữa hành lang)
        pos.set(13.5, 4.97, pos.z);
        this.grounded = true;
        this.vy = 0;
      }
      btn.style.display = 'none';
    };
  }
}
