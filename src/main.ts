import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

// ─── Van Gogh Color Palette ───────────────────────────────────────────────────
const VG = {
  deepBlue:    0x1a237e,
  cobaltBlue:  0x1565c0,
  cornflowerB: 0x4a90d9,
  wheat:       0xf5deb3,
  gold:        0xf4c430,
  warmYellow:  0xf9e04b,
  sunflower:   0xe6b800,
  olive:       0x6b7a2f,
  teal:        0x2e7d7a,
  rust:        0xa0522d,
  terracotta:  0xc1440e,
  cream:       0xfff8e1,
  lavender:    0x9575cd,
  deepGreen:   0x2e4a1e,
  woodBrown:   0x8b5e3c,
  darkBrown:   0x4e2c0e,
  nightBlue:   0x0d1b4b,
  starYellow:  0xffe066,
};

// ─── Scene ────────────────────────────────────────────────────────────────────
const scene = new THREE.Scene();
scene.background = new THREE.Color(VG.nightBlue);
scene.fog = new THREE.Fog(VG.nightBlue, 20, 60);

// ─── Camera ───────────────────────────────────────────────────────────────────
const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 100);
camera.position.set(6, 5, 10);
camera.lookAt(0, 1, 0);

// ─── Renderer ─────────────────────────────────────────────────────────────────
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(window.devicePixelRatio);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ReinhardToneMapping;
renderer.toneMappingExposure = 1.2;
document.body.appendChild(renderer.domElement);

// ─── Controls ────────────────────────────────────────────────────────────────
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.07;
controls.minDistance = 2;
controls.maxDistance = 20;
controls.maxPolarAngle = Math.PI / 2 - 0.02;

// ─── Helper: standard material ───────────────────────────────────────────────
function mat(color: number, roughness = 0.8, metalness = 0): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({ color, roughness, metalness });
}

function mesh(
  geo: THREE.BufferGeometry,
  material: THREE.Material,
  x = 0, y = 0, z = 0,
  rx = 0, ry = 0, rz = 0,
  sx = 1, sy = 1, sz = 1
): THREE.Mesh {
  const m = new THREE.Mesh(geo, material);
  m.position.set(x, y, z);
  m.rotation.set(rx, ry, rz);
  m.scale.set(sx, sy, sz);
  m.castShadow = true;
  m.receiveShadow = true;
  scene.add(m);
  return m;
}

// ─── Room Dimensions ────────────────────────────────────────────────────────
const W = 14, H = 6, D = 12;
const halfW = W / 2, halfH = H / 2, halfD = D / 2;

// ─── Floor ────────────────────────────────────────────────────────────────────
const floorGeo = new THREE.BoxGeometry(W, 0.2, D);
const floorMat = mat(VG.wheat, 0.9);
const floor = new THREE.Mesh(floorGeo, floorMat);
floor.position.y = -0.1; // Top surface at y=0
floor.receiveShadow = true;
scene.add(floor);

// ─── Ceiling ──────────────────────────────────────────────────────────────────
const ceilingGeo = new THREE.BoxGeometry(W, 0.2, D);
const ceilingMat = mat(VG.cobaltBlue, 1.0);
const ceiling = new THREE.Mesh(ceilingGeo, ceilingMat);
ceiling.position.y = H;
ceiling.receiveShadow = true;
scene.add(ceiling);

// ─── Walls (Back, Left, Right) ───────────────────────────────────────────────
// Back wall
mesh(new THREE.BoxGeometry(W, H, 0.2), mat(VG.deepBlue, 1.0),     0, halfH, -halfD);
// Front wall removal: Removed to allow viewing the interior.
// Left wall
mesh(new THREE.BoxGeometry(0.2, H, D), mat(VG.cornflowerB, 0.95), -halfW, halfH, 0);
// Right wall
mesh(new THREE.BoxGeometry(0.2, H, D), mat(VG.deepBlue, 0.95),     halfW, halfH, 0);

// ─── Window (on back wall) ────────────────────────────────────────────────────
// Window frame
const wfMat = mat(VG.darkBrown, 0.6);
mesh(new THREE.BoxGeometry(2.6, 0.12, 0.26), wfMat,  2, 3.5, -halfD + 0.15); // top
mesh(new THREE.BoxGeometry(2.6, 0.12, 0.26), wfMat,  2, 1.9, -halfD + 0.15); // bottom
mesh(new THREE.BoxGeometry(0.12, 1.73, 0.26), wfMat, 0.75, 2.72, -halfD + 0.15); // left
mesh(new THREE.BoxGeometry(0.12, 1.73, 0.26), wfMat, 3.25, 2.72, -halfD + 0.15); // right
mesh(new THREE.BoxGeometry(0.12, 1.73, 0.26), wfMat, 2,    2.72, -halfD + 0.15); // center mullion
// Window glass (glowing moonlight)
const glassMat = new THREE.MeshStandardMaterial({
  color: VG.cornflowerB, transparent: true, opacity: 0.35,
  emissive: new THREE.Color(VG.starYellow), emissiveIntensity: 0.4,
  roughness: 0.05,
});
mesh(new THREE.BoxGeometry(2.38, 1.5, 0.05), glassMat, 2, 2.72, -halfD + 0.12);

// ─── Door (on left wall) ─────────────────────────────────────────────────────
const doorMat = mat(VG.rust, 0.7);
mesh(new THREE.BoxGeometry(0.2, 3.8, 1.8), doorMat, -halfW + 0.15, 1.9, 3.5);
// Door knob
mesh(new THREE.SphereGeometry(0.08, 12, 12), mat(VG.gold, 0.2, 0.9), -halfW + 0.3, 1.9, 2.7);

// ─── Wall Art (on right wall) ─────────────────────────────────────────────────
// Canvas frame
mesh(new THREE.BoxGeometry(0.15, 2.5, 3.5), mat(VG.darkBrown, 0.6), halfW - 0.2, 3.2, -1.5);
// Canvas surface — starry swirl in yellow+blue
const canvasMat = new THREE.MeshStandardMaterial({
  color: VG.cobaltBlue,
  emissive: new THREE.Color(VG.starYellow), emissiveIntensity: 0.25,
  roughness: 0.9,
});
mesh(new THREE.BoxGeometry(0.05, 2.2, 3.2), canvasMat, halfW - 0.12, 3.2, -1.5);

// ─── Bed ──────────────────────────────────────────────────────────────────────
const bedGroup = new THREE.Group();

// Mattress
const mattress = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.4, 5.5), mat(VG.cream, 0.95));
mattress.position.set(0, 0.55, 0);
mattress.castShadow = true; mattress.receiveShadow = true;
bedGroup.add(mattress);

// Bed frame base
const bedBase = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.35, 5.7), mat(VG.woodBrown, 0.7));
bedBase.position.set(0, 0.175, 0);
bedBase.castShadow = true; bedBase.receiveShadow = true;
bedGroup.add(bedBase);

// Headboard
const headboard = new THREE.Mesh(new THREE.BoxGeometry(3.4, 1.8, 0.2), mat(VG.darkBrown, 0.6));
headboard.position.set(0, 1.05, -2.75);
headboard.castShadow = true; headboard.receiveShadow = true;
bedGroup.add(headboard);

// Footboard
const footboard = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.9, 0.2), mat(VG.darkBrown, 0.6));
footboard.position.set(0, 0.6, 2.75);
footboard.castShadow = true; footboard.receiveShadow = true;
bedGroup.add(footboard);

// Bed legs (cylinders)
const legMat = mat(VG.darkBrown, 0.5);
const legGeo = new THREE.CylinderGeometry(0.1, 0.12, 0.4, 10);
[ [-1.5, -2.6], [1.5, -2.6], [-1.5, 2.6], [1.5, 2.6] ].forEach(([lx, lz]) => {
  const leg = new THREE.Mesh(legGeo, legMat);
  leg.position.set(lx, -0.02, lz);
  leg.castShadow = true;
  bedGroup.add(leg);
});

// Pillows (spheres, flattened)
const pillowMat = mat(VG.lavender, 0.9);
[-0.75, 0.75].forEach(px => {
  const pillow = new THREE.Mesh(new THREE.SphereGeometry(0.5, 16, 16), pillowMat);
  pillow.scale.set(1, 0.4, 0.8);
  pillow.position.set(px, 0.82, -2.3);
  pillow.castShadow = true;
  bedGroup.add(pillow);
});

// Blanket (rolled at foot)
const blanketGeo = new THREE.CylinderGeometry(0.3, 0.3, 3.0, 20);
const blanketMat = mat(VG.olive, 0.95);
const blanket = new THREE.Mesh(blanketGeo, blanketMat);
blanket.rotation.z = Math.PI / 2;
blanket.position.set(0, 1.0, 1.8);
blanket.castShadow = true;
bedGroup.add(blanket);

bedGroup.position.set(-3, 0, -1.5);
scene.add(bedGroup);

// ─── Nightstand ───────────────────────────────────────────────────────────────
const nsGroup = new THREE.Group();
const nsBody = new THREE.Mesh(new THREE.BoxGeometry(1.2, 1.0, 0.9), mat(VG.woodBrown, 0.7));
nsBody.position.y = 0.5; nsBody.castShadow = true; nsBody.receiveShadow = true;
nsGroup.add(nsBody);

// Drawer
const nsDrawer = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.35, 0.05), mat(VG.darkBrown, 0.6));
nsDrawer.position.set(0, 0.5, 0.48);
nsGroup.add(nsDrawer);
// Drawer knob
const nsDKnob = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 8), mat(VG.gold, 0.1, 0.9));
nsDKnob.position.set(0, 0.5, 0.53);
nsGroup.add(nsDKnob);

// Legs
const nsLegGeo = new THREE.CylinderGeometry(0.06, 0.07, 0.2, 8);
[ [-0.5, -0.4], [0.5, -0.4], [-0.5, 0.4], [0.5, 0.4] ].forEach(([lx, lz]) => {
  const l = new THREE.Mesh(nsLegGeo, legMat);
  l.position.set(lx, -0.02, lz); l.castShadow = true;
  nsGroup.add(l);
});

nsGroup.position.set(-1.1, 0, -4);
scene.add(nsGroup);

// ─── Table Lamp on Nightstand ─────────────────────────────────────────────────
const lampBase = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.15, 0.05, 16), mat(VG.gold, 0.3, 0.7));
lampBase.position.set(-1.1, 1.06, -4);
lampBase.castShadow = true; scene.add(lampBase);

const lampStem = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.55, 10), mat(VG.darkBrown, 0.4));
lampStem.position.set(-1.1, 1.33, -4);
scene.add(lampStem);

const lampShadeGeo = new THREE.ConeGeometry(0.35, 0.45, 20, 1, true);
const lampShadeMat = new THREE.MeshStandardMaterial({
  color: VG.warmYellow, side: THREE.BackSide,
  emissive: new THREE.Color(VG.warmYellow), emissiveIntensity: 0.5,
  transparent: true, opacity: 0.88,
});
const lampShade = new THREE.Mesh(lampShadeGeo, lampShadeMat);
lampShade.position.set(-1.1, 1.78, -4);
lampShade.rotation.y = Math.PI;
scene.add(lampShade);

// Point light inside lamp
const lampLight = new THREE.PointLight(VG.warmYellow, 2.5, 6);
lampLight.position.set(-1.1, 1.6, -4);
lampLight.castShadow = true;
scene.add(lampLight);

// ─── Chair ────────────────────────────────────────────────────────────────────
const chairGroup = new THREE.Group();

const chairSeat = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.1, 1.1), mat(VG.wheat, 0.8));
chairSeat.position.y = 0.95; chairSeat.castShadow = true;
chairGroup.add(chairSeat);

const chairBack = new THREE.Mesh(new THREE.BoxGeometry(1.2, 1.2, 0.1), mat(VG.woodBrown, 0.7));
chairBack.position.set(0, 1.6, -0.5);
chairBack.castShadow = true;
chairGroup.add(chairBack);

// Chair legs (4 cylinders)
const chLegGeo = new THREE.CylinderGeometry(0.07, 0.07, 0.95, 8);
[ [-0.5, -0.45], [0.5, -0.45], [-0.5, 0.45], [0.5, 0.45] ].forEach(([lx, lz]) => {
  const l = new THREE.Mesh(chLegGeo, legMat);
  l.position.set(lx, 0.475, lz); l.castShadow = true;
  chairGroup.add(l);
});

// Chair seat cushion (sphere, flattened)
const cushion = new THREE.Mesh(new THREE.SphereGeometry(0.5, 16, 16), mat(VG.lavender, 0.9));
cushion.scale.set(1.05, 0.18, 0.95);
cushion.position.y = 1.05;
cushion.castShadow = true;
chairGroup.add(cushion);

chairGroup.position.set(3.5, 0, 1.5);
chairGroup.rotation.y = -Math.PI / 5;
scene.add(chairGroup);

// ─── Table ────────────────────────────────────────────────────────────────────
const tableGroup = new THREE.Group();

const tableTop = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.12, 1.4), mat(VG.woodBrown, 0.6));
tableTop.position.y = 1.55; tableTop.castShadow = true; tableTop.receiveShadow = true;
tableGroup.add(tableTop);

// Table legs
const tLegGeo = new THREE.CylinderGeometry(0.08, 0.1, 1.55, 10);
[ [-1.1, -0.6], [1.1, -0.6], [-1.1, 0.6], [1.1, 0.6] ].forEach(([lx, lz]) => {
  const l = new THREE.Mesh(tLegGeo, legMat);
  l.position.set(lx, 0.775, lz); l.castShadow = true;
  tableGroup.add(l);
});

tableGroup.position.set(3.5, 0, -2);
scene.add(tableGroup);

// ─── Vase on Table ────────────────────────────────────────────────────────────
const vaseGeo = new THREE.ConeGeometry(0.18, 0.7, 16);
const vaseMat = mat(VG.teal, 0.3, 0.1);
const vase = new THREE.Mesh(vaseGeo, vaseMat);
vase.rotation.x = Math.PI; // tip pointing down
vase.position.set(3.8, 1.97, -2);
vase.castShadow = true;
scene.add(vase);

// Vase body (sphere) to round it out
const vaseBody = new THREE.Mesh(new THREE.SphereGeometry(0.2, 16, 16), vaseMat);
vaseBody.scale.set(1, 1.2, 1);
vaseBody.position.set(3.8, 2.05, -2);
vaseBody.castShadow = true;
scene.add(vaseBody);

// Flower stems (cylinders in vase)
const stemMat = mat(VG.deepGreen, 0.8);
const petalMat = mat(VG.sunflower, 0.7);
[-0.07, 0, 0.07].forEach((ox, i) => {
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.45, 8), stemMat);
  stem.position.set(3.8 + ox * 2, 2.42 + i * 0.05, -2);
  scene.add(stem);
  const petal = new THREE.Mesh(new THREE.SphereGeometry(0.1, 10, 10), petalMat);
  petal.position.set(3.8 + ox * 2, 2.67 + i * 0.05, -2);
  scene.add(petal);
});

// ─── Book on Table ────────────────────────────────────────────────────────────
const bookMat = mat(VG.terracotta, 0.9);
const book = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.06, 0.35), bookMat);
book.position.set(3.1, 1.64, -2.1);
book.rotation.y = 0.3;
book.castShadow = true;
scene.add(book);

// ─── Ceiling Pendant Light ────────────────────────────────────────────────────
const pendantCord = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 1.2, 8), mat(VG.darkBrown));
pendantCord.position.set(0, H - 0.6, 0);
scene.add(pendantCord);

const pendantBase = new THREE.Mesh(new THREE.SphereGeometry(0.25, 16, 16), mat(VG.gold, 0.2, 0.8));
pendantBase.position.set(0, H - 1.2, 0);
scene.add(pendantBase);

// ─── Lighting ─────────────────────────────────────────────────────────────────
// Ambient (Van Gogh night blue ambiance)
const ambient = new THREE.AmbientLight(VG.cobaltBlue, 0.4);
scene.add(ambient);

// Pendant point light
const pendantLight = new THREE.PointLight(VG.warmYellow, 3.5, 14);
pendantLight.position.set(0, H - 1.3, 0);
pendantLight.castShadow = true;
pendantLight.shadow.mapSize.width = 1024;
pendantLight.shadow.mapSize.height = 1024;
scene.add(pendantLight);

// Window moonlight (spot)
const moonSpot = new THREE.SpotLight(VG.cornflowerB, 2.5, 18, Math.PI / 8, 0.5, 1.5);
moonSpot.position.set(2, 4, -halfD + 0.5);
moonSpot.target.position.set(0, 0, 0);
moonSpot.castShadow = true;
moonSpot.shadow.mapSize.width = 1024;
moonSpot.shadow.mapSize.height = 1024;
scene.add(moonSpot);
scene.add(moonSpot.target);

// Fill spot from front
const fillSpot = new THREE.SpotLight(VG.deepBlue, 1.0, 20, Math.PI / 4, 0.6);
fillSpot.position.set(-3, 5, halfD);
fillSpot.target.position.set(0, 0, 0);
scene.add(fillSpot);
scene.add(fillSpot.target);

// ─── Floating Star Particles ──────────────────────────────────────────────────
const starCount = 120;
const starPositions = new Float32Array(starCount * 3);
for (let i = 0; i < starCount; i++) {
  starPositions[i * 3    ] = (Math.random() - 0.5) * W * 0.8;
  starPositions[i * 3 + 1] = Math.random() * (H - 0.5) + 0.2;
  starPositions[i * 3 + 2] = (Math.random() - 0.5) * D * 0.8;
}
const starGeo = new THREE.BufferGeometry();
starGeo.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
const starMat = new THREE.PointsMaterial({
  color: VG.starYellow, size: 0.06, transparent: true, opacity: 0.7,
});
const stars = new THREE.Points(starGeo, starMat);
scene.add(stars);

// ─── Resize Handler ───────────────────────────────────────────────────────────
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

// ─── Animation Loop ───────────────────────────────────────────────────────────
let t = 0;
function animate(): void {
  requestAnimationFrame(animate);
  t += 0.01;

  // Gentle lamp flicker
  lampLight.intensity = 2.4 + Math.sin(t * 3.7) * 0.15 + Math.sin(t * 11.3) * 0.07;

  // Slowly rotate star particles for Van Gogh swirl effect
  stars.rotation.y = t * 0.025;
  stars.rotation.x = Math.sin(t * 0.1) * 0.02;

  // Gently pulse pendant light
  pendantLight.intensity = 3.4 + Math.sin(t * 1.8) * 0.12;

  controls.update();
  renderer.render(scene, camera);
}

animate();
