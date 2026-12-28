import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

export const BOSS_GLB_CANDIDATES = {
  e_scp610_boss: ['./models/boss_610.glb', './models/e_scp610_boss.glb'],
  e_scp682: ['./models/e_scp682.glb'],
  e_scp3000: ['./models/e_scp3000.glb'],
  e_scp001: ['./models/e_scp001.glb']
};

export function createThreeEngine(getCtx) {
  // Wrapper exposing ThreeEngine as standalone ES module
  return window.ThreeEngine;
}

/**
 * Safely fetch and parse a GLB/GLTF model from a relative URL.
 * Silently returns null if the file is missing, is an HTML fallback, or fails to parse.
 */
export async function loadBossGlbSafe(url) {
  try {
    const res = await fetch(url);
    if (!res || !res.ok) return null;
    const contentType = (res.headers && res.headers.get('content-type')) || '';
    if (contentType.toLowerCase().includes('text/html')) return null;

    const buf = await res.arrayBuffer();
    if (!buf || buf.byteLength < 12) return null;

    const header = new Uint8Array(buf, 0, 4);
    const isGlb =
      header[0] === 0x67 &&
      header[1] === 0x6c &&
      header[2] === 0x54 &&
      header[3] === 0x46; // 'glTF'
    const isJson = header[0] === 0x7b; // '{'
    if (!isGlb && !isJson) return null;

    const loader = new GLTFLoader();
    return await new Promise((resolve) => {
      try {
        loader.parse(
          buf,
          './models/',
          (gltf) => resolve(gltf || null),
          () => resolve(null)
        );
      } catch (_err) {
        resolve(null);
      }
    });
  } catch (_err) {
    return null;
  }
}

/**
 * Automatically probes relative paths in public/models/ for each Boss key.
 * Stops at the first valid model per Boss and invokes onLoaded(bossKey, gltf).
 */
export async function autoLoadBossGlbs(onLoaded) {
  const entries = Object.entries(BOSS_GLB_CANDIDATES);
  await Promise.all(
    entries.map(async ([bossKey, candidates]) => {
      for (let i = 0; i < candidates.length; i++) {
        const gltf = await loadBossGlbSafe(candidates[i]);
        if (gltf && gltf.scene) {
          if (typeof onLoaded === 'function') onLoaded(bossKey, gltf);
          break;
        }
      }
    })
  );
}

/**
 * Clones a loaded GLTF scene, normalizes height to targetHeight meters,
 * horizontally centers it, grounds min.y to 0, collects cloned materials
 * for hit-flash/status tinting, and sets up AnimationMixer if present.
 */
export function mountBossGlb(gltf, entry, targetHeight = 5.5) {
  const model = gltf.scene.clone(true);
  const materials = [];

  model.traverse((obj) => {
    if (!obj || !obj.isMesh || !obj.material) return;
    const matList = Array.isArray(obj.material) ? obj.material : [obj.material];
    const clonedList = matList.map((rawMat) => {
      if (!rawMat || typeof rawMat.clone !== 'function') return rawMat;
      const mat = rawMat.clone();
      materials.push({
        mat,
        origColor: mat.color ? mat.color.clone() : null,
        origEmissive: mat.emissive ? mat.emissive.clone() : null,
        origEmissiveIntensity:
          typeof mat.emissiveIntensity === 'number' ? mat.emissiveIntensity : 0
      });
      return mat;
    });
    obj.material = Array.isArray(obj.material) ? clonedList : clonedList[0];
  });

  // 1) Scale uniformly to target height (~5.5m)
  model.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(model);
  const size = new THREE.Vector3();
  box.getSize(size);
  if (size.y > 0.0001) {
    const scale = targetHeight / size.y;
    model.scale.multiplyScalar(scale);
  }

  // 2) Recompute bounds to center X/Z and ground min.y to 0
  model.updateMatrixWorld(true);
  box.setFromObject(model);
  const center = new THREE.Vector3();
  box.getCenter(center);
  model.position.x -= center.x;
  model.position.z -= center.z;
  model.position.y -= box.min.y;

  const pivot = new THREE.Group();
  pivot.add(model);
  entry.grp.add(pivot);
  entry.plane.visible = false;

  let mixer = null;
  let hasAnimation = false;
  if (gltf.animations && gltf.animations.length > 0) {
    mixer = new THREE.AnimationMixer(model);
    mixer.clipAction(gltf.animations[0]).play();
    hasAnimation = true;
  }

  return { pivot, model, mixer, hasAnimation, materials };
}

const _hitRedEmissive = new THREE.Color(0xdc2626);
const _hitRedColor = new THREE.Color(0xff6666);
const _freezeTint = new THREE.Color(0x38bdf8);
const _burnTint = new THREE.Color(0xf97316);

/**
 * Advances GLB skeletal animation or applies subtle idle breathing/floating,
 * plus hit-flash red highlight and freeze/burn tinting.
 */
export function updateBossGlbVisual(glbState, enemy, elapsed, dt) {
  if (!glbState) return;
  if (glbState.mixer) {
    glbState.mixer.update(dt);
  }

  const uid = enemy.uid || 0;
  if (!glbState.hasAnimation) {
    const wave = Math.sin(elapsed * 2.4 + uid);
    glbState.pivot.position.y = wave * 0.14;
    glbState.pivot.scale.set(
      1 + wave * 0.015,
      1 + wave * 0.025,
      1 + wave * 0.015
    );
    glbState.pivot.rotation.y = Math.sin(elapsed * 1.1 + uid) * 0.07;
  }

  const isHit = enemy.hitFlash > 0;
  const isFreeze = !isHit && enemy.freezeTimer > 0;
  const isBurn = !isHit && enemy.burnTimer > 0;

  if (isHit) {
    glbState.pivot.rotation.z = (uid % 2 === 0 ? 1 : -1) * 0.055;
  } else {
    glbState.pivot.rotation.z = 0;
  }

  const mats = glbState.materials || [];
  for (let i = 0; i < mats.length; i++) {
    const info = mats[i];
    const m = info.mat;
    if (!m) continue;

    if (isHit) {
      if (m.emissive && info.origEmissive) {
        m.emissive.copy(_hitRedEmissive);
        m.emissiveIntensity = 0.85;
      } else if (m.color && info.origColor) {
        m.color.copy(info.origColor).lerp(_hitRedColor, 0.65);
      }
    } else if (isFreeze) {
      if (m.color && info.origColor) {
        m.color.copy(info.origColor).lerp(_freezeTint, 0.35);
      }
      if (m.emissive && info.origEmissive) {
        m.emissive.copy(info.origEmissive);
        m.emissiveIntensity = info.origEmissiveIntensity;
      }
    } else if (isBurn) {
      if (m.color && info.origColor) {
        m.color.copy(info.origColor).lerp(_burnTint, 0.3);
      }
      if (m.emissive && info.origEmissive) {
        m.emissive.copy(_burnTint);
        m.emissiveIntensity = Math.max(info.origEmissiveIntensity, 0.28);
      }
    } else {
      if (m.color && info.origColor) m.color.copy(info.origColor);
      if (m.emissive && info.origEmissive) {
        m.emissive.copy(info.origEmissive);
        m.emissiveIntensity = info.origEmissiveIntensity;
      }
    }
  }
}

/**
 * Lightweight 3D holy light pillar for Sector H final boss SCP-001.
 * Uses only 3 low-poly additive meshes (zero extra dynamic point lights).
 */
export function createScp001HolyPillar() {
  const grp = new THREE.Group();

  const innerMat = new THREE.MeshBasicMaterial({
    color: 0xfef08a,
    transparent: true,
    opacity: 0.28,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide
  });
  const inner = new THREE.Mesh(
    new THREE.CylinderGeometry(0.95, 1.35, 22, 14, 1, true),
    innerMat
  );
  inner.position.set(0, 11, -0.25);
  grp.add(inner);

  const outerMat = new THREE.MeshBasicMaterial({
    color: 0xf59e0b,
    transparent: true,
    opacity: 0.14,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide
  });
  const outer = new THREE.Mesh(
    new THREE.CylinderGeometry(1.85, 2.55, 22, 16, 1, true),
    outerMat
  );
  outer.position.set(0, 11, -0.25);
  grp.add(outer);

  const ringMat = new THREE.MeshBasicMaterial({
    color: 0xfde047,
    transparent: true,
    opacity: 0.45,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide
  });
  const ring = new THREE.Mesh(new THREE.RingGeometry(1.75, 2.75, 24), ringMat);
  ring.rotation.x = -Math.PI / 2;
  ring.position.set(0, 0.06, 0);
  grp.add(ring);

  return { grp, inner, innerMat, outer, outerMat, ring, ringMat };
}

export function updateScp001HolyPillar(pillar, enemy, elapsed, dt, isEco) {
  if (!pillar) return;
  const pulse = 0.5 + 0.5 * Math.sin(elapsed * 2.8);
  const hitBoost = enemy && enemy.hitFlash > 0 ? 0.18 : 0;
  const ecoMul = isEco ? 0.72 : 1.0;

  pillar.inner.rotation.y += dt * 0.6;
  pillar.outer.rotation.y -= dt * 0.35;
  pillar.ring.rotation.z += dt * 0.85;

  const scaleXZ = 0.94 + pulse * 0.12;
  pillar.inner.scale.set(scaleXZ, 1, scaleXZ);
  pillar.outer.scale.set(0.92 + pulse * 0.16, 1, 0.92 + pulse * 0.16);
  pillar.ring.scale.setScalar(0.95 + pulse * 0.14);

  pillar.innerMat.opacity = (0.22 + pulse * 0.12 + hitBoost) * ecoMul;
  pillar.outerMat.opacity = (0.1 + pulse * 0.08 + hitBoost * 0.6) * ecoMul;
  pillar.ringMat.opacity = (0.36 + pulse * 0.18 + hitBoost) * ecoMul;
}
