import * as THREE from 'three';
import { io } from 'socket.io-client';
import { P } from '../graphics/palette.js';
import { toon } from '../graphics/toon.js';

const SEND_INTERVAL = 0.1;
const COLORS = [P.wallTeal, P.wallGreen, P.accentOrange, P.accentYellow, P.mint, P.wallBrown];

function makeNameTag(name) {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 64;
  const context = canvas.getContext('2d');
  context.font = '600 28px Segoe UI, sans-serif';
  context.textAlign = 'center';
  context.textBaseline = 'middle';
  context.lineWidth = 7;
  context.strokeStyle = '#2c3038';
  context.fillStyle = '#f7f3e8';
  context.strokeText(name, 128, 32);
  context.fillText(name, 128, 32);
  const texture = new THREE.CanvasTexture(canvas);
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: texture, transparent: true, depthTest: false }));
  sprite.position.y = 2.45;
  sprite.scale.set(2.1, 0.52, 1);
  return sprite;
}

function makeAvatar(player) {
  const group = new THREE.Group();
  const material = (color) => toon(color);
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.23, 0.62, 10), material(COLORS[player.color]));
  body.position.y = 1.03;
  const skirt = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.28, 0.28, 10), material(P.skirt));
  skirt.position.y = 0.64;
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.21, 12, 9), material(P.skin));
  head.position.y = 1.53;
  const hair = new THREE.Mesh(new THREE.SphereGeometry(0.225, 12, 9), material(P.hair));
  hair.position.set(0, 1.57, -0.04);
  hair.scale.set(1, 0.88, 0.92);
  const legGeometry = new THREE.CylinderGeometry(0.08, 0.075, 0.47, 8);
  for (const side of [-1, 1]) {
    const leg = new THREE.Mesh(legGeometry, material(P.skin));
    leg.position.set(side * 0.11, 0.25, 0);
    group.add(leg);
  }
  group.add(body, skirt, head, hair, makeNameTag(player.name));
  group.traverse((item) => {
    if (item.isMesh) item.castShadow = true;
  });
  return group;
}

export class Multiplayer {
  constructor(scene, player) {
    this.scene = scene;
    this.player = player;
    this.socket = null;
    this.peers = new Map();
    this.connected = false;
    this.sendElapsed = 0;
    this.status = document.createElement('div');
    this.status.id = 'online-status';
    Object.assign(this.status.style, {
      position: 'fixed', top: '16px', right: '18px', padding: '7px 11px', borderRadius: '9px',
      background: 'rgba(247,243,232,.9)', border: '2px solid #2c3038', color: '#2c3038',
      font: '600 .85rem inherit', zIndex: '6', display: 'none',
    });
    document.body.appendChild(this.status);
  }

  connect(session) {
    if (this.socket) this.socket.disconnect();
    this.socket = io(window.location.origin, { transports: ['websocket', 'polling'] });
    this.status.style.display = 'block';
    this.status.textContent = 'Đang vào phòng…';
    this.socket.on('connect', () => {
      this.socket.emit('room:join', session, (result) => {
        if (!result?.ok) {
          this.status.textContent = result?.message || 'Không thể vào phòng.';
          return;
        }
        this.connected = true;
        result.players.forEach((remote) => this.addPeer(remote));
        this.updateStatus();
      });
    });
    this.socket.on('connect_error', () => {
      this.connected = false;
      this.status.textContent = 'Không kết nối được server.';
    });
    this.socket.on('disconnect', () => {
      this.connected = false;
      this.status.textContent = 'Mất kết nối server.';
    });
    this.socket.on('player:joined', (remote) => {
      this.addPeer(remote);
      this.updateStatus();
    });
    this.socket.on('player:moved', (remote) => this.movePeer(remote));
    this.socket.on('player:left', ({ id }) => {
      this.removePeer(id);
      this.updateStatus();
    });
  }

  addPeer(remote) {
    if (this.peers.has(remote.id)) return;
    const group = makeAvatar(remote);
    group.position.set(remote.x, remote.y, remote.z);
    group.rotation.y = remote.yaw;
    this.scene.add(group);
    this.peers.set(remote.id, { group, target: new THREE.Vector3(remote.x, remote.y, remote.z), yaw: remote.yaw });
  }

  movePeer(remote) {
    const peer = this.peers.get(remote.id);
    if (!peer) return this.addPeer(remote);
    peer.target.set(remote.x, remote.y, remote.z);
    peer.yaw = remote.yaw;
  }

  removePeer(id) {
    const peer = this.peers.get(id);
    if (!peer) return;
    peer.group.traverse((item) => {
      item.geometry?.dispose();
      item.material?.dispose();
      item.material?.map?.dispose();
    });
    this.scene.remove(peer.group);
    this.peers.delete(id);
  }

  updateStatus() {
    if (this.connected) this.status.textContent = `Đang online · ${this.peers.size + 1} người`;
  }

  update(dt) {
    for (const peer of this.peers.values()) {
      peer.group.position.lerp(peer.target, 1 - Math.exp(-dt * 12));
      peer.group.rotation.y = THREE.MathUtils.lerp(peer.group.rotation.y, peer.yaw, 1 - Math.exp(-dt * 12));
    }
    if (!this.connected || !this.socket) return;
    this.sendElapsed += dt;
    if (this.sendElapsed < SEND_INTERVAL) return;
    this.sendElapsed = 0;
    const pos = this.player.group.position;
    this.socket.volatile.emit('player:move', { x: pos.x, y: pos.y, z: pos.z, yaw: this.player.yaw });
  }
}
