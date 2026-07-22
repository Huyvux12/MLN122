import * as THREE from 'three';
import { P } from '../graphics/palette.js';
import { compose } from './bucket.js';

const BOX = new THREE.BoxGeometry(1, 1, 1);
const PLANE = new THREE.PlaneGeometry(1, 1);
const CYL = new THREE.CylinderGeometry(1, 1, 1, 10);
const CONE = new THREE.ConeGeometry(1, 1, 10);
const SPH = new THREE.SphereGeometry(1, 12, 9);
const TOR = new THREE.TorusGeometry(1, 0.1, 8, 22);
const CIRC = new THREE.CircleGeometry(1, 20);

// Trả về hàm add trong hệ tọa độ cục bộ của prop (đặt tại x,z xoay ry)
function placer(bucket, x, z, ry) {
  const world = compose(x, 0, z, ry);
  return (color, geo, lx, ly, lz, lry = 0, sx = 1, sy = 1, sz = 1, lrx = 0, opts) =>
    bucket.add(color, geo, world.clone().multiply(compose(lx, ly, lz, lry, sx, sy, sz, lrx)), opts);
}

function aabb(colliders, x, z, ry, hx, hz) {
  const swap = Math.round(Math.abs(ry) / (Math.PI / 2)) % 2 === 1;
  colliders.push({ type: 'aabb', x, z, hx: swap ? hz : hx, hz: swap ? hx : hz });
}

export function vendingMachine(bucket, colliders, x, z, ry, color = P.mint) {
  const p = placer(bucket, x, z, ry);
  p(color, BOX, 0, 0.95, 0, 0, 1.1, 1.9, 0.85);
  p(P.frame, PLANE, -0.12, 1.25, 0.44, 0, 0.68, 1.05, 1);
  p(P.glass, PLANE, -0.12, 1.25, 0.45, 0, 0.56, 0.92, 1);
  p(P.metalDark, PLANE, 0.38, 1.2, 0.44, 0, 0.22, 0.75, 1);
  p(P.metalDark, BOX, 0, 0.3, 0.42, 0, 0.8, 0.28, 0.08);
  colliders.push({ type: 'circle', x, z, r: 0.85 });
}

export function trafficCone(bucket, colliders, x, z) {
  const p = placer(bucket, x, z, 0);
  p(P.coneOrange, CONE, 0, 0.38, 0, 0, 0.28, 0.72, 0.28);
  p(P.line, CYL, 0, 0.34, 0, 0, 0.19, 0.14, 0.19);
  p(P.coneOrange, BOX, 0, 0.03, 0, 0, 0.55, 0.06, 0.55);
}

export function bollard(bucket, colliders, x, z) {
  const p = placer(bucket, x, z, 0);
  p(P.accentYellow, CYL, 0, 0.4, 0, 0, 0.12, 0.8, 0.12);
  p(P.accentYellow, SPH, 0, 0.8, 0, 0, 0.12, 0.1, 0.12);
  colliders.push({ type: 'circle', x, z, r: 0.25 });
}

export function lampPost(bucket, colliders, x, z, ry = 0) {
  const p = placer(bucket, x, z, ry);
  p(P.metalDark, CYL, 0, 2.3, 0, 0, 0.09, 4.6, 0.09);
  p(P.metalDark, BOX, 0, 4.55, 0.4, 0, 0.1, 0.1, 0.9);
  p(P.frame, BOX, 0, 4.45, 0.85, 0, 0.3, 0.14, 0.55);
  colliders.push({ type: 'circle', x, z, r: 0.2 });
}

export function utilityPole(bucket, colliders, x, z) {
  const p = placer(bucket, x, z, 0);
  p(P.metal, CYL, 0, 4, 0, 0, 0.14, 8, 0.14);
  p(P.metal, BOX, 0, 7.3, 0, 0, 1.7, 0.12, 0.12);
  for (const ox of [-0.6, 0, 0.6]) {
    p(P.frame, CYL, ox, 7.42, 0, 0, 0.05, 0.12, 0.05);
  }
  colliders.push({ type: 'circle', x, z, r: 0.22 });
}

export function trafficMirror(bucket, colliders, x, z, ry) {
  const p = placer(bucket, x, z, ry);
  p(P.metalDark, CYL, 0, 1.55, 0, 0, 0.06, 3.1, 0.06);
  p(P.accentOrange, TOR, 0, 2.55, 0.05, 0, 0.58, 0.58, 0.58, -0.12);
  p(P.mirrorGlass, CIRC, 0, 2.55, 0.06, 0, 0.5, 0.5, 1, -0.12, { outline: false });
  colliders.push({ type: 'circle', x, z, r: 0.18 });
}

export function mailbox(bucket, colliders, x, z, ry) {
  const p = placer(bucket, x, z, ry);
  p(P.accentOrange, BOX, 0, 1.0, 0, 0, 0.75, 0.55, 0.5);
  p(P.accentOrange, BOX, 0, 1.32, 0, 0, 0.85, 0.1, 0.6);
  p(P.metalDark, PLANE, 0, 1.05, 0.26, 0, 0.4, 0.08, 1);
  p(P.metalDark, CYL, -0.25, 0.37, 0, 0, 0.05, 0.75, 0.05);
  p(P.metalDark, CYL, 0.25, 0.37, 0, 0, 0.05, 0.75, 0.05);
  colliders.push({ type: 'circle', x, z, r: 0.5 });
}

export function trashBin(bucket, colliders, x, z) {
  const p = placer(bucket, x, z, 0);
  p(P.binBlue, CYL, 0, 0.4, 0, 0, 0.34, 0.8, 0.34);
  p(P.metalDark, CYL, 0, 0.85, 0, 0, 0.37, 0.1, 0.37);
  colliders.push({ type: 'circle', x, z, r: 0.45 });
}

export function tree(bucket, colliders, x, z, s = 1) {
  const p = placer(bucket, x, z, 0);
  p(P.trunk, CYL, 0, 0.65 * s, 0, 0, 0.14 * s, 1.3 * s, 0.14 * s);
  p(P.treeGreen1, SPH, 0, 1.85 * s, 0, 0, 0.85 * s, 0.72 * s, 0.85 * s);
  p(P.treeGreen2, SPH, 0.45 * s, 1.5 * s, 0.12 * s, 0, 0.55 * s, 0.48 * s, 0.55 * s);
  p(P.treeGreen2, SPH, -0.42 * s, 1.6 * s, -0.15 * s, 0, 0.5 * s, 0.44 * s, 0.5 * s);
  colliders.push({ type: 'circle', x, z, r: 0.4 * s });
}

export function bush(bucket, colliders, x, z, s = 1) {
  const p = placer(bucket, x, z, 0);
  p(P.treeGreen2, SPH, 0, 0.32 * s, 0, 0, 0.55 * s, 0.4 * s, 0.55 * s);
}

export function hedge(bucket, colliders, x, z, w, d) {
  const p = placer(bucket, x, z, 0);
  p(P.treeGreen1, BOX, 0, 0.5, 0, 0, w, 1.0, d);
  colliders.push({ type: 'aabb', x, z, hx: w / 2 + 0.2, hz: d / 2 + 0.2 });
}

export function roadBarrier(bucket, colliders, x, z, ry) {
  const p = placer(bucket, x, z, ry);
  p(P.coneOrange, BOX, 0, 0.75, 0, 0, 8.5, 0.35, 0.2);
  p(P.line, BOX, -2.5, 0.75, 0, 0, 1.2, 0.37, 0.22);
  p(P.line, BOX, 0, 0.75, 0, 0, 1.2, 0.37, 0.22);
  p(P.line, BOX, 2.5, 0.75, 0, 0, 1.2, 0.37, 0.22);
  p(P.metalDark, BOX, -3.6, 0.36, 0, 0, 0.12, 0.72, 0.12);
  p(P.metalDark, BOX, 3.6, 0.36, 0, 0, 0.12, 0.72, 0.12);
  aabb(colliders, x, z, ry, 4.4, 0.35);
}

export function sign(bucket, colliders, x, z, ry, color = P.binBlue) {
  const p = placer(bucket, x, z, ry);
  p(P.metal, CYL, 0, 1.3, 0, 0, 0.06, 2.6, 0.06);
  p(color, BOX, 0, 2.15, 0, 0, 0.85, 1.05, 0.07);
  p(P.frame, PLANE, 0, 2.15, 0.045, 0, 0.62, 0.82, 1);
  colliders.push({ type: 'circle', x, z, r: 0.18 });
}

export function bench(bucket, colliders, x, z, ry) {
  const p = placer(bucket, x, z, ry);
  p(P.wood, BOX, 0, 0.45, 0, 0, 1.6, 0.09, 0.5);
  p(P.wood, BOX, 0, 0.75, -0.24, 0, 1.6, 0.45, 0.08, -0.12);
  p(P.metalDark, BOX, -0.65, 0.22, 0, 0, 0.08, 0.44, 0.44);
  p(P.metalDark, BOX, 0.65, 0.22, 0, 0, 0.08, 0.44, 0.44);
  colliders.push({ type: 'circle', x, z, r: 0.8 });
}

export function car(bucket, colliders, x, z, ry, color) {
  const p = placer(bucket, x, z, ry);
  p(color, BOX, 0, 0.6, 0, 0, 3.3, 0.55, 1.5);
  p(color, BOX, -0.25, 1.1, 0, 0, 1.55, 0.5, 1.4);
  p(P.glass, PLANE, -0.25, 1.12, 0.705, 0, 1.35, 0.38, 1);
  p(P.glass, PLANE, -0.25, 1.12, -0.705, Math.PI, 1.35, 0.38, 1);
  p(P.glass, PLANE, 0.56, 1.1, 0, Math.PI / 2, 1.25, 0.4, 1);
  p(P.glass, PLANE, -1.06, 1.1, 0, -Math.PI / 2, 1.25, 0.4, 1);
  for (const ox of [-1.1, 1.1]) {
    for (const oz of [-0.76, 0.76]) {
      p(P.shoe, CYL, ox, 0.33, oz, 0, 0.33, 0.24, 0.33, Math.PI / 2);
    }
  }
  p(P.accentYellow, BOX, 1.66, 0.62, 0.5, 0, 0.1, 0.14, 0.24);
  p(P.accentYellow, BOX, 1.66, 0.62, -0.5, 0, 0.1, 0.14, 0.24);
  p(P.accentRed, BOX, -1.66, 0.62, 0.5, 0, 0.08, 0.14, 0.24);
  p(P.accentRed, BOX, -1.66, 0.62, -0.5, 0, 0.08, 0.14, 0.24);
  aabb(colliders, x, z, ry, 1.85, 1.05);
}
