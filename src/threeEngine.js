import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { isMobileDevice, applyTextureQuality } from './packLoader.js';
export {
  isMobileDevice,
  TRIPO_REF_BOSS_MAP,
  TRIPO_REF_ELITE_MAP,
  TRIPO_PROP_KEYS,
  EXP_BOSS_3D_PACK,
  EXP_BOSS_3D_MAP
} from './packLoader.js';

export const BOSS_GLB_FILES = {
  e_scp682: ['boss_682.glb', 'e_scp682.glb'],
  e_scp610_boss: ['boss_610.glb', 'e_scp610_boss.glb'],
  e_scp3000: ['boss_3000.glb', 'e_scp3000.glb'],
  e_scp001: ['boss_001.glb', 'e_scp001.glb']
};

// Strictly ONLY GLB files physically present under public/models/ (prevents startup 404s)
export const AVAILABLE_BOSS_GLBS = {
  e_scp610_boss: ['boss_610.glb']
};

/**
 * Resolves deduplicated candidate URLs for a bossKey, filename under public/models/,
 * or absolute URL (http/https/data/blob), ensuring GitHub Pages subpaths always hit.
 */
export function resolveModelUrls(filenameOrBossKey) {
  if (!filenameOrBossKey) return [];
  const raw = String(filenameOrBossKey).trim();
  if (/^(https?:|data:|blob:)/i.test(raw)) {
    return [raw];
  }

  const fileList = Array.isArray(BOSS_GLB_FILES[raw])
    ? BOSS_GLB_FILES[raw]
    : [raw];

  const urls = [];
  const docBase =
    typeof document !== 'undefined' && document.baseURI
      ? document.baseURI
      : typeof window !== 'undefined'
        ? window.location.href
        : 'http://localhost/';

  const pushUnique = (u) => {
    if (!u) return;
    let normalized = u;
    try {
      normalized = new URL(u, docBase).href;
    } catch (_e) {}
    if (!urls.includes(normalized)) urls.push(normalized);
  };

  for (let i = 0; i < fileList.length; i++) {
    const filename = fileList[i];
    try {
      pushUnique(new URL('../models/' + filename, import.meta.url).href);
    } catch (_e) {}

    try {
      const base =
        typeof import.meta !== 'undefined' &&
        import.meta.env &&
        import.meta.env.BASE_URL
          ? import.meta.env.BASE_URL
          : './';
      pushUnique(base.replace(/\/?$/, '/') + 'models/' + filename);
    } catch (_e) {}

    pushUnique('./models/' + filename);
  }
  return urls;
}

export function createThreeEngine(getCtx) {
  // Wrapper exposing ThreeEngine as standalone ES module
  return window.ThreeEngine;
}

/**
 * Fetch and parse a GLB/GLTF model with streaming progress and timeout protection.
 * Returns { gltf, reason } where gltf is null on failure/timeout.
 */
export async function loadBossGlbWithProgress(url, { timeoutMs = 25000, onProgress } = {}) {
  const safeTimeout = Math.max(2000, Number(timeoutMs) || 25000);
  const deadline = Date.now() + safeTimeout;
  const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
  let timedOut = false;
  let timerId = null;

  const emit = (pct, label) => {
    if (typeof onProgress === 'function') {
      try { onProgress(pct, label); } catch (_e) {}
    }
  };

  try {
    if (controller) {
      timerId = setTimeout(() => {
        timedOut = true;
        try { controller.abort(); } catch (_e) {}
      }, safeTimeout);
    }

    const fetchOpts = controller ? { signal: controller.signal } : undefined;
    const res = await fetch(url, fetchOpts);
    if (!res || !res.ok) {
      return { gltf: null, reason: `HTTP ${res ? res.status : 0}` };
    }
    const contentType = (res.headers && res.headers.get('content-type')) || '';
    if (contentType.toLowerCase().includes('text/html')) {
      return { gltf: null, reason: '非GLB' };
    }

    const totalBytes = parseInt((res.headers && res.headers.get('content-length')) || '0', 10) || 0;
    let buf = null;

    if (res.body && typeof res.body.getReader === 'function') {
      const reader = res.body.getReader();
      const chunks = [];
      let received = 0;
      let lastPct = -1;
      let lastEmitTs = 0;

      while (true) {
        if (timedOut || Date.now() > deadline) {
          timedOut = true;
          try { await reader.cancel(); } catch (_e) {}
          return { gltf: null, reason: `逾時(${Math.round(safeTimeout / 1000)}s)` };
        }
        const { done, value } = await reader.read();
        if (done) break;
        if (value && value.byteLength) {
          chunks.push(value);
          received += value.byteLength;
          const now = Date.now();
          if (totalBytes > 0) {
            const pct = Math.min(99, Math.floor((received / totalBytes) * 100));
            if (pct !== lastPct && (pct - lastPct >= 1 || now - lastEmitTs >= 150)) {
              lastPct = pct;
              lastEmitTs = now;
              emit(pct, `${pct}%`);
            }
          } else if (now - lastEmitTs >= 150) {
            lastEmitTs = now;
            const mb = (received / (1024 * 1024)).toFixed(1);
            emit(-1, `${mb}MB`);
          }
        }
      }

      const merged = new Uint8Array(received);
      let offset = 0;
      for (let i = 0; i < chunks.length; i++) {
        merged.set(chunks[i], offset);
        offset += chunks[i].byteLength;
      }
      buf = merged.buffer;
    } else {
      emit(10, '載入中');
      buf = await res.arrayBuffer();
    }

    if (timedOut) {
      return { gltf: null, reason: `逾時(${Math.round(safeTimeout / 1000)}s)` };
    }
    if (!buf || buf.byteLength < 12) {
      return { gltf: null, reason: '格式錯誤' };
    }

    const header = new Uint8Array(buf, 0, 4);
    const isGlb =
      header[0] === 0x67 &&
      header[1] === 0x6c &&
      header[2] === 0x54 &&
      header[3] === 0x46; // 'glTF'
    const isJson = header[0] === 0x7b; // '{'
    if (!isGlb && !isJson) {
      return { gltf: null, reason: '格式錯誤' };
    }

    if (timerId) {
      clearTimeout(timerId);
      timerId = null;
    }

    emit(99, '解析中');
    const parseTimeoutMs = Math.max(5000, deadline - Date.now());
    const loader = new GLTFLoader();
    let parseTimerId = null;
    const parsePromise = new Promise((resolve) => {
      try {
        loader.parse(
          buf,
          './models/',
          (gltf) => resolve(gltf ? { gltf, reason: '' } : { gltf: null, reason: '解析失敗' }),
          () => resolve({ gltf: null, reason: '解析失敗' })
        );
      } catch (_err) {
        resolve({ gltf: null, reason: '解析失敗' });
      }
    });
    const timeoutPromise = new Promise((resolve) => {
      parseTimerId = setTimeout(() => resolve({ gltf: null, reason: '解析逾時' }), parseTimeoutMs);
    });
    const result = await Promise.race([parsePromise, timeoutPromise]);
    if (parseTimerId) clearTimeout(parseTimerId);
    return result;
  } catch (err) {
    if (timedOut || (err && err.name === 'AbortError')) {
      return { gltf: null, reason: `逾時(${Math.round(safeTimeout / 1000)}s)` };
    }
    return { gltf: null, reason: '網路錯誤' };
  } finally {
    if (timerId) clearTimeout(timerId);
  }
}

/**
 * Safely fetch and parse a GLB/GLTF model from a URL.
 * Silently returns null if the file is missing, is an HTML fallback, times out, or fails to parse.
 */
export async function loadBossGlbSafe(url, opts) {
  const { gltf } = await loadBossGlbWithProgress(url, opts);
  return gltf || null;
}

/**
 * Automatically probes subpath-safe URLs in public/models/ for each Boss key.
 * Loads e_scp610_boss (boss_610.glb) FIRST and exclusively with a 25s timeout
 * so optional missing models never compete for mobile bandwidth.
 * Invokes onLoaded(bossKey, gltf) and onStatus(bossKey, 'loading' | 'progress' | 'ok' | 'fail', detail).
 */
export async function autoLoadBossGlbs(onLoaded, onStatus) {
  const emitStatus = (bossKey, status, detail) => {
    if (typeof onStatus === 'function') {
      try { onStatus(bossKey, status, detail); } catch (_e) {}
    }
  };

  const loadSingleBoss = async (bossKey, files, timeoutMs) => {
    emitStatus(bossKey, 'loading', '載入中');
    let lastReason = '404';
    for (let f = 0; f < files.length; f++) {
      const candidates = resolveModelUrls(files[f]);
      for (let i = 0; i < candidates.length; i++) {
        const { gltf, reason } = await loadBossGlbWithProgress(candidates[i], {
          timeoutMs,
          onProgress: (_pct, label) => emitStatus(bossKey, 'progress', label)
        });
        if (gltf && gltf.scene) {
          if (typeof onLoaded === 'function') onLoaded(bossKey, gltf);
          emitStatus(bossKey, 'ok', 'OK');
          return true;
        }
        lastReason = reason || '失敗';
        // Only try alternate filename/URL when missing or non-GLB HTML fallback.
        // Stop immediately on timeout or parse error to avoid waiting another 25s.
        const isMissing = lastReason === 'HTTP 404' || lastReason === '非GLB';
        if (!isMissing) {
          emitStatus(bossKey, 'fail', lastReason);
          return false;
        }
      }
    }
    emitStatus(bossKey, 'fail', lastReason);
    return false;
  };

  const entries = Object.entries(AVAILABLE_BOSS_GLBS);
  const primary = entries.find(([k]) => k === 'e_scp610_boss');
  const others = entries.filter(([k]) => k !== 'e_scp610_boss');

  if (primary) {
    await loadSingleBoss(primary[0], primary[1], 25000);
  }

  // Only load additional GLBs if explicitly registered in AVAILABLE_BOSS_GLBS
  for (let i = 0; i < others.length; i++) {
    const [bossKey, files] = others[i];
    await loadSingleBoss(bossKey, files, 12000);
  }
}

/**
 * Clones a loaded GLTF scene, normalizes height to targetHeight meters,
 * horizontally centers it, grounds min.y to 0, clamps PBR roughness/metalness
 * so Tripo3D models don't turn dark without an IBL, attaches a dedicated
 * 3-point boss lighting rig, and sets up AnimationMixer if present.
 */
export function mountBossGlb(gltf, entry, targetHeight = 5.5) {
  if (!gltf || !gltf.scene || !entry || !entry.grp) return null;
  try {
    const model = gltf.scene.clone(true);
    const materials = [];
    let triCount = 0;

    model.traverse((obj) => {
      if (!obj || !obj.isMesh || !obj.material) return;
      if (obj.geometry) {
        if (obj.geometry.index) {
          triCount += Math.floor(obj.geometry.index.count / 3);
        } else if (obj.geometry.attributes && obj.geometry.attributes.position) {
          triCount += Math.floor(obj.geometry.attributes.position.count / 3);
        }
      }
      const matList = Array.isArray(obj.material) ? obj.material : [obj.material];
      const clonedList = matList.map((rawMat) => {
        if (!rawMat || typeof rawMat.clone !== 'function') return rawMat;
        const mat = rawMat.clone();
        // Keep Tripo3D/Meshy PBR materials clearly legible under lightweight lighting (no IBL needed)
        if (typeof mat.metalness === 'number') {
          mat.metalness = Math.min(mat.metalness, 0.25);
        }
        if (typeof mat.roughness === 'number') {
          mat.roughness = Math.max(mat.roughness, 0.42);
        }
        if (mat.emissive && (!mat.emissiveIntensity || mat.emissiveIntensity < 0.12)) {
          mat.emissive.setRGB(0.08, 0.04, 0.04);
          mat.emissiveIntensity = 0.22;
        }
        if (mat.color) mat.needsUpdate = true;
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

    // Ensure front faces camera (+Z)
    model.rotation.set(0, 0, 0);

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
    if (entry.plane) entry.plane.visible = false;

    // 3-point zero-shadowMap Boss lighting rig: warm key + cool rear-side rim + floor bounce fill
    const lightRig = new THREE.Group();
    const keyLight = new THREE.PointLight(0xfff7ed, 3.8, 18, 1.25);
    keyLight.position.set(1.2, 6.0, 4.5);
    keyLight.castShadow = false;
    lightRig.add(keyLight);

    const rimLight = new THREE.PointLight(0x38bdf8, 5.8, 16, 1.15);
    rimLight.position.set(-3.4, 5.0, -3.2);
    rimLight.castShadow = false;
    lightRig.add(rimLight);

    const bounceLight = new THREE.PointLight(0xfb923c, 2.8, 12, 1.35);
    bounceLight.position.set(0.0, 0.55, 2.4);
    bounceLight.castShadow = false;
    lightRig.add(bounceLight);

    entry.grp.add(lightRig);

    let mixer = null;
    let hasAnimation = false;
    if (gltf.animations && gltf.animations.length > 0) {
      mixer = new THREE.AnimationMixer(model);
      mixer.clipAction(gltf.animations[0]).play();
      hasAnimation = true;
    }

    return {
      pivot,
      model,
      lightRig,
      lights: { keyLight, rimLight, bounceLight },
      mixer,
      hasAnimation,
      materials,
      triCount
    };
  } catch (_err) {
    if (entry && entry.plane) entry.plane.visible = true;
    return null;
  }
}

const _hitRedEmissive = new THREE.Color(0xef4444);
const _hitRedColor = new THREE.Color(0xff5555);
const _freezeTint = new THREE.Color(0x38bdf8);
const _burnTint = new THREE.Color(0xf97316);
const _rageRedRim = new THREE.Color(0xef4444);
const _rageRimNormal = new THREE.Color(0x38bdf8);
const _rageBounce = new THREE.Color(0xf97316);
const _rageBounceNormal = new THREE.Color(0xfb923c);
const _rageEmissive = new THREE.Color(0xdc2626);

/**
 * Advances GLB skeletal animation or applies pronounced idle breathing,
 * menacing left-right turn, forward lunge tilt, and hit/stagger recoil + flash red.
 */
export function updateBossGlbVisual(glbState, enemy, elapsed, dt) {
  if (!glbState || !glbState.pivot || !enemy) return;
  try {
    if (glbState.mixer) {
      glbState.mixer.update(dt);
    }

  const uid = enemy.uid || 0;
  const isHit = enemy.hitFlash > 0;
  const isStagger = enemy.bossAnim === 'stagger';
  const isWindup = enemy.bossAnim === 'windup';
  const lungeVal = enemy.lungeOffset || 0;
  const isLunge = enemy.bossAnim === 'lunge' || lungeVal > 0.04;
  const isFreeze = !isHit && enemy.freezeTimer > 0;
  const isBurn = !isHit && enemy.burnTimer > 0;
  const isPhase2 = !!enemy.phase2Triggered;

  if (!glbState.hasAnimation) {
    const breathFreq = isPhase2 ? 3.6 : 2.5;
    const breath = Math.sin(elapsed * breathFreq + uid);
    glbState.pivot.position.y = breath * (isPhase2 ? 0.21 : 0.17);
    glbState.pivot.scale.set(
      1 + breath * (isPhase2 ? 0.04 : 0.03),
      1 + breath * (isPhase2 ? 0.058 : 0.048),
      1 + breath * (isPhase2 ? 0.04 : 0.03)
    );

    const swayFreq = isPhase2 ? 1.65 : 1.15;
    const swayYaw = Math.sin(elapsed * swayFreq + uid) * (isPhase2 ? 0.28 : 0.25);
    const windupJitter = isWindup ? Math.sin(elapsed * (isPhase2 ? 24 : 18)) * 0.06 : 0;
    glbState.pivot.rotation.y = swayYaw + windupJitter;

    let targetRotX = 0;
    let targetPosZ = 0;
    if (isStagger) {
      targetRotX = -0.26;
      targetPosZ = -0.35;
    } else if (isHit) {
      targetRotX = -0.19 * Math.min(1, enemy.hitFlash / 0.14);
      targetPosZ = -0.28;
    } else if (isLunge) {
      targetRotX = 0.28 * Math.min(1, Math.max(0.4, lungeVal * 3));
      targetPosZ = lungeVal * 2.8;
    } else if (isWindup) {
      targetRotX = -0.1;
      targetPosZ = -0.15;
    }

    const lerpAmt = Math.min(1, dt * 10);
    glbState.pivot.rotation.x += (targetRotX - glbState.pivot.rotation.x) * lerpAmt;
    glbState.pivot.position.z += (targetPosZ - glbState.pivot.position.z) * lerpAmt;
  }

  glbState.pivot.rotation.z = isHit
    ? (uid % 2 === 0 ? 1 : -1) * 0.065
    : 0;

  if (glbState.lights) {
    if (glbState.lights.bounceLight) {
      if (isPhase2) {
        glbState.lights.bounceLight.color.copy(_rageBounce);
        glbState.lights.bounceLight.intensity = 3.1 + 1.1 * Math.sin(elapsed * 8.0);
      } else {
        glbState.lights.bounceLight.color.copy(_rageBounceNormal);
        glbState.lights.bounceLight.intensity = 2.4 + 0.55 * Math.sin(elapsed * 3.1);
      }
    }
    if (glbState.lights.rimLight) {
      if (isPhase2) {
        glbState.lights.rimLight.color.copy(_rageRedRim);
        glbState.lights.rimLight.intensity = isHit ? 8.2 : (6.2 + 2.2 * Math.sin(elapsed * 9.5));
      } else {
        glbState.lights.rimLight.color.copy(_rageRimNormal);
        glbState.lights.rimLight.intensity = isHit ? 7.2 : 5.8;
      }
    }
  }

  const mats = glbState.materials || [];
  const ragePulse = isPhase2 ? (0.45 + 0.35 * Math.sin(elapsed * 9.0)) : 0;
  for (let i = 0; i < mats.length; i++) {
    const info = mats[i];
    const m = info.mat;
    if (!m) continue;

    if (isHit) {
      if (m.emissive && info.origEmissive) {
        m.emissive.copy(_hitRedEmissive);
        m.emissiveIntensity = 1.05;
      } else if (m.color && info.origColor) {
        m.color.copy(info.origColor).lerp(_hitRedColor, 0.72);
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
    } else if (isPhase2) {
      if (m.color && info.origColor) m.color.copy(info.origColor);
      if (m.emissive && info.origEmissive) {
        m.emissive.copy(info.origEmissive).lerp(_rageEmissive, ragePulse);
        m.emissiveIntensity = Math.max(info.origEmissiveIntensity, 0.42 + 0.25 * Math.sin(elapsed * 9.0));
      }
    } else {
      if (m.color && info.origColor) m.color.copy(info.origColor);
      if (m.emissive && info.origEmissive) {
        m.emissive.copy(info.origEmissive);
        m.emissiveIntensity = info.origEmissiveIntensity;
      }
    }
  }
  } catch (_err) {}
}

/**
 * Lightweight 3D holy light pillar for Sector H final boss SCP-001.
 * Uses only 3 low-poly additive meshes (zero extra dynamic point lights).
 */
export function createScp001HolyPillar(holyTex = null) {
  try {
    const grp = new THREE.Group();

    const innerMat = new THREE.MeshBasicMaterial({
      color: 0xfef08a,
      map: holyTex || null,
      transparent: true,
      opacity: holyTex ? 0.52 : 0.28,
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
      map: holyTex || null,
      transparent: true,
      opacity: holyTex ? 0.3 : 0.14,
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

    return { grp, inner, innerMat, outer, outerMat, ring, ringMat, hasTex: !!holyTex };
  } catch (_err) {
    return null;
  }
}

export function applyScp001HolyPillarTexture(pillar, holyTex) {
  if (!pillar || !holyTex) return false;
  try {
    if (pillar.innerMat && pillar.innerMat.map !== holyTex) {
      pillar.innerMat.map = holyTex;
      pillar.innerMat.needsUpdate = true;
    }
    if (pillar.outerMat && pillar.outerMat.map !== holyTex) {
      pillar.outerMat.map = holyTex;
      pillar.outerMat.needsUpdate = true;
    }
    pillar.hasTex = true;
    return true;
  } catch (_err) {
    return false;
  }
}

export function updateScp001HolyPillar(pillar, enemy, elapsed, dt, isEco) {
  if (!pillar) return;
  try {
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
  } catch (_err) {}
}

// =========================================================================
// Procedural PBR Texture Factory (512px desktop / 256px mobile to save VRAM)
// =========================================================================

let _pbrTexScale = 1;
let _pbrTexIsMobile = false;
let _pbrTexIsEco = false;
let _softEmberTex = null;

/**
 * Generates a cached 64x64 radial-gradient soft-glow ember CanvasTexture.
 * Strictly zero shadowBlur for Pixel 5 stability.
 */
export function createSoftEmberTexture() {
  if (_softEmberTex) return _softEmberTex;
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 64;
  const g = c.getContext('2d');
  if (!g) return null;
  const rg = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  rg.addColorStop(0.0, 'rgba(255, 255, 255, 1.0)');
  rg.addColorStop(0.22, 'rgba(255, 248, 225, 0.92)');
  rg.addColorStop(0.55, 'rgba(255, 210, 160, 0.36)');
  rg.addColorStop(1.0, 'rgba(255, 180, 120, 0.0)');
  g.fillStyle = rg;
  g.fillRect(0, 0, 64, 64);
  const tex = new THREE.CanvasTexture(c);
  tex.generateMipmaps = false;
  tex.minFilter = THREE.LinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.needsUpdate = true;
  _softEmberTex = tex;
  return tex;
}

export function clonePbrTextureWithRepeat(srcTex, repeatX = 1, repeatY = 1, isSRGB = true) {
  if (!srcTex || typeof srcTex.clone !== 'function') return null;
  const t = srcTex.clone();
  t.wrapS = THREE.RepeatWrapping;
  t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(repeatX, repeatY);
  t.anisotropy = srcTex.anisotropy;
  t.generateMipmaps = srcTex.generateMipmaps;
  t.minFilter = srcTex.minFilter;
  t.magFilter = srcTex.magFilter;
  if (isSRGB && THREE.SRGBColorSpace) {
    t.colorSpace = THREE.SRGBColorSpace;
  } else if (srcTex.colorSpace) {
    t.colorSpace = srcTex.colorSpace;
  }
  t.needsUpdate = true;
  return t;
}

export function createPbrPillarMaterials(wallSet, cfg, { isMobile = isMobileDevice(), isEco = false } = {}) {
  const useHighPbr = !isMobile && !isEco;
  const safeWallMap = wallSet && wallSet.map ? wallSet.map : null;
  const safeWallBump = wallSet && wallSet.bumpMap ? wallSet.bumpMap : null;
  const safeWallRough = wallSet && wallSet.roughnessMap ? wallSet.roughnessMap : null;

  const ribMap = clonePbrTextureWithRepeat(safeWallMap, 0.5, 2.0, true);
  const procRibBump = clonePbrTextureWithRepeat(safeWallBump, 0.5, 2.0, false);
  const procRibRough = clonePbrTextureWithRepeat(safeWallRough, 0.5, 2.0, false);

  const pillarMap = clonePbrTextureWithRepeat(safeWallMap, 1.5, 2.0, true);
  const procPillarBump = clonePbrTextureWithRepeat(safeWallBump, 1.5, 2.0, false);
  const procPillarRough = clonePbrTextureWithRepeat(safeWallRough, 1.5, 2.0, false);

  const ribMat = new THREE.MeshStandardMaterial({
    color: 0xb8c4d4,
    map: ribMap,
    bumpMap: useHighPbr ? procRibBump : null,
    bumpScale: useHighPbr ? 0.06 : 0,
    roughnessMap: useHighPbr ? procRibRough : null,
    roughness: 0.48,
    metalness: 0.62
  });

  const isFlesh = cfg && cfg.style === 'flesh';
  const isReactor = cfg && cfg.style === 'reactor';
  const pillarMat = new THREE.MeshStandardMaterial({
    color: isFlesh ? 0xdca5ac : (isReactor ? 0xb9a89d : 0xcbd5e1),
    emissive: isFlesh ? 0x3b0811 : 0x000000,
    emissiveIntensity: isFlesh ? 0.34 : 0,
    map: pillarMap,
    bumpMap: useHighPbr ? procPillarBump : null,
    bumpScale: useHighPbr ? 0.06 : 0,
    roughnessMap: useHighPbr ? procPillarRough : null,
    roughness: isFlesh ? 0.46 : (isReactor ? 0.64 : 0.46),
    metalness: isFlesh ? 0.24 : (isReactor ? 0.38 : 0.56)
  });

  const metalTrimMat = new THREE.MeshStandardMaterial({
    color: 0x475569,
    roughness: 0.30,
    metalness: 0.84
  });

  const warnColor = (cfg && cfg.alert) || 0xef4444;
  const accentColor = (cfg && cfg.accent) || 0x38bdf8;
  const warnBandMat = new THREE.MeshStandardMaterial({
    color: warnColor,
    emissive: warnColor,
    emissiveIntensity: 1.35,
    roughness: 0.24,
    metalness: 0.32
  });

  const accentBandMat = new THREE.MeshStandardMaterial({
    color: accentColor,
    emissive: accentColor,
    emissiveIntensity: 1.15,
    roughness: 0.22,
    metalness: 0.28
  });

  return {
    ribMat,
    pillarMat,
    metalTrimMat,
    warnBandMat,
    accentBandMat,
    procRibBump,
    procRibRough,
    procPillarBump,
    procPillarRough,
    remoteWallTex: null,
    remoteRibTex: null,
    remotePillarTex: null
  };
}

export function syncPbrPillarTextures(pillarMats, wallTex, useHighPbr) {
  if (!pillarMats || !wallTex) return;
  const ribTex = clonePbrTextureWithRepeat(wallTex, 0.5, 2.0, true);
  const pillarTex = clonePbrTextureWithRepeat(wallTex, 1.5, 2.0, true);
  pillarMats.remoteWallTex = wallTex;
  pillarMats.remoteRibTex = ribTex;
  pillarMats.remotePillarTex = pillarTex;

  if (pillarMats.ribMat && ribTex) {
    pillarMats.ribMat.map = ribTex;
    pillarMats.ribMat.bumpMap = useHighPbr ? ribTex : null;
    pillarMats.ribMat.bumpScale = useHighPbr ? 0.06 : 0;
    pillarMats.ribMat.roughnessMap = null;
    pillarMats.ribMat.needsUpdate = true;
  }
  if (pillarMats.pillarMat && pillarTex) {
    pillarMats.pillarMat.map = pillarTex;
    pillarMats.pillarMat.bumpMap = useHighPbr ? pillarTex : null;
    pillarMats.pillarMat.bumpScale = useHighPbr ? 0.06 : 0;
    pillarMats.pillarMat.roughnessMap = null;
    pillarMats.pillarMat.needsUpdate = true;
  }
}

export function createFramedWarningRing(radius, tubeRadius, metalTrimMat, bandMat, radialSegs = 18) {
  const grp = new THREE.Group();
  const outerBezel = new THREE.Mesh(
    new THREE.TorusGeometry(radius, tubeRadius * 1.4, 8, radialSegs),
    metalTrimMat
  );
  grp.add(outerBezel);

  const innerLip = new THREE.Mesh(
    new THREE.TorusGeometry(radius * 0.94, tubeRadius * 0.95, 6, radialSegs),
    metalTrimMat
  );
  grp.add(innerLip);

  const glowBand = new THREE.Mesh(
    new THREE.TorusGeometry(radius + tubeRadius * 0.65, tubeRadius * 0.55, 8, radialSegs),
    bandMat
  );
  grp.add(glowBand);
  return grp;
}

export function applyPbrQualityProfile(envMats, procTex, pbrPack, { isMobile = isMobileDevice(), isEco = false } = {}) {
  const useHighPbr = !isMobile && !isEco;
  if (pbrPack && typeof pbrPack.applyQuality === 'function') {
    pbrPack.applyQuality(isEco ? 'eco' : 'standard');
  }

  if (procTex && typeof procTex === 'object') {
    const sets = ['containmentFloor', 'containmentWall', 'obsidianFloor', 'obsidianWall', 'underwaterFloor', 'wetAsphaltFloor', 'reHorrorFloor', 'reHorrorWall', 'reHorrorCeil', 'reHorrorDoor'];
    for (let i = 0; i < sets.length; i++) {
      const s = procTex[sets[i]];
      if (!s) continue;
      if (s.map) applyTextureQuality(s.map, { isMobile, isEco, isSRGB: true });
      if (s.emissiveMap) applyTextureQuality(s.emissiveMap, { isMobile, isEco, isSRGB: true });
      if (s.bumpMap) applyTextureQuality(s.bumpMap, { isMobile, isEco, isSRGB: false });
      if (s.roughnessMap) applyTextureQuality(s.roughnessMap, { isMobile, isEco, isSRGB: false });
    }
    if (procTex.barrel) applyTextureQuality(procTex.barrel, { isMobile, isEco, isSRGB: true });
    if (procTex.door) applyTextureQuality(procTex.door, { isMobile, isEco, isSRGB: true });
  }

  if (!envMats) return;

  if (envMats.wallMat) {
    const m = envMats.wallMat;
    if (m.map) applyTextureQuality(m.map, { isMobile, isEco, isSRGB: true });
    if (useHighPbr) {
      if (envMats.hasRemoteWall && m.map) {
        m.bumpMap = m.map;
        m.bumpScale = 0.06;
      } else if (envMats.procWallSet && envMats.procWallSet.bumpMap) {
        m.bumpMap = envMats.procWallSet.bumpMap;
        m.bumpScale = 0.08;
      }
      if (!envMats.hasRemoteWall && envMats.procWallSet && envMats.procWallSet.roughnessMap) {
        m.roughnessMap = envMats.procWallSet.roughnessMap;
      }
    } else {
      m.bumpMap = null;
      m.bumpScale = 0;
    }
    m.needsUpdate = true;
  }

  if (envMats.floorMat) {
    const m = envMats.floorMat;
    if (m.map) applyTextureQuality(m.map, { isMobile, isEco, isSRGB: true });
    if (useHighPbr) {
      if (envMats.hasRemoteFloor && m.map) {
        m.bumpMap = m.map;
        m.bumpScale = 0.06;
      } else if (envMats.procFloorSet && envMats.procFloorSet.bumpMap) {
        m.bumpMap = envMats.procFloorSet.bumpMap;
        m.bumpScale = 0.08;
      }
      if (!envMats.hasRemoteFloor && envMats.procFloorSet && envMats.procFloorSet.roughnessMap) {
        m.roughnessMap = envMats.procFloorSet.roughnessMap;
      }
    } else {
      m.bumpMap = null;
      m.bumpScale = 0;
    }
    m.needsUpdate = true;
  }

  if (envMats.ceilMat && envMats.ceilMat.map) {
    applyTextureQuality(envMats.ceilMat.map, { isMobile, isEco, isSRGB: true });
    envMats.ceilMat.needsUpdate = true;
  }
  if (envMats.doorMat && envMats.doorMat.map) {
    applyTextureQuality(envMats.doorMat.map, { isMobile, isEco, isSRGB: true });
    envMats.doorMat.needsUpdate = true;
  }

  if (envMats.pillarMats) {
    const pm = envMats.pillarMats;
    if (pm.ribMat) {
      if (pm.ribMat.map) applyTextureQuality(pm.ribMat.map, { isMobile, isEco, isSRGB: true });
      pm.ribMat.bumpMap = useHighPbr ? (pm.remoteRibTex || pm.procRibBump || null) : null;
      pm.ribMat.bumpScale = useHighPbr ? 0.06 : 0;
      pm.ribMat.roughnessMap = (useHighPbr && !pm.remoteRibTex) ? (pm.procRibRough || null) : null;
      pm.ribMat.needsUpdate = true;
    }
    if (pm.pillarMat) {
      if (pm.pillarMat.map) applyTextureQuality(pm.pillarMat.map, { isMobile, isEco, isSRGB: true });
      pm.pillarMat.bumpMap = useHighPbr ? (pm.remotePillarTex || pm.procPillarBump || null) : null;
      pm.pillarMat.bumpScale = useHighPbr ? 0.06 : 0;
      pm.pillarMat.roughnessMap = (useHighPbr && !pm.remotePillarTex) ? (pm.procPillarRough || null) : null;
      pm.pillarMat.needsUpdate = true;
    }
  }
}

function makeTex(w, h, drawFn, repeatX = 1, repeatY = 1, logicalW = 0, logicalH = 0, isSRGB = false) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const g = c.getContext('2d');
  if (logicalW > 0 && logicalH > 0 && (w !== logicalW || h !== logicalH)) {
    g.save();
    g.scale(w / logicalW, h / logicalH);
    drawFn(g, logicalW, logicalH);
    g.restore();
  } else {
    drawFn(g, w, h);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  applyTextureQuality(tex, { isMobile: _pbrTexIsMobile, isEco: _pbrTexIsEco, isSRGB });
  return tex;
}

function makePbrTex(w, h, drawFn, repeatX = 1, repeatY = 1, isSRGB = false) {
  const tw = Math.max(64, Math.round(w * _pbrTexScale));
  const th = Math.max(64, Math.round(h * _pbrTexScale));
  return makeTex(tw, th, drawFn, repeatX, repeatY, w, h, isSRGB);
}

function seededRand(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function drawNoiseDots(g, w, h, rand, count, darkAlpha, lightAlpha, maxSize = 6) {
  for (let i = 0; i < count; i++) {
    const x = rand() * w;
    const y = rand() * h;
    const r = 1 + rand() * maxSize;
    const isDark = rand() > 0.42;
    g.fillStyle = isDark
      ? `rgba(8, 10, 14, ${rand() * darkAlpha})`
      : `rgba(210, 220, 232, ${rand() * lightAlpha})`;
    g.fillRect(x, y, r, r);
  }
}

function drawHazardStripe(g, x0, y0, w, h, stripeW = 24) {
  g.save();
  g.beginPath();
  g.rect(x0, y0, w, h);
  g.clip();
  g.fillStyle = '#eab308';
  g.fillRect(x0, y0, w, h);
  g.fillStyle = '#0f172a';
  const vertical = h > w;
  if (vertical) {
    for (let y = y0 - w; y < y0 + h + w; y += stripeW * 2) {
      g.beginPath();
      g.moveTo(x0, y);
      g.lineTo(x0 + w, y + w * 0.65);
      g.lineTo(x0 + w, y + w * 0.65 + stripeW);
      g.lineTo(x0, y + stripeW);
      g.closePath();
      g.fill();
    }
  } else {
    for (let x = x0 - h; x < x0 + w + h; x += stripeW * 2) {
      g.beginPath();
      g.moveTo(x, y0);
      g.lineTo(x + stripeW, y0);
      g.lineTo(x + stripeW - h * 0.65, y0 + h);
      g.lineTo(x - h * 0.65, y0 + h);
      g.closePath();
      g.fill();
    }
  }
  g.restore();
}

function buildContainmentFloorPbr() {
  const S = 512;
  const rx = 2, ry = 8;

  const map = makePbrTex(S, S, (g, w, h) => {
    const rand = seededRand(101);
    g.fillStyle = '#313b47';
    g.fillRect(0, 0, w, h);
    drawNoiseDots(g, w, h, rand, 1800, 0.28, 0.08, 8);

    // Oil stains & scuffs
    for (let i = 0; i < 14; i++) {
      const x = rand() * w, y = rand() * h, rad = 22 + rand() * 58;
      const rg = g.createRadialGradient(x, y, 4, x, y, rad);
      rg.addColorStop(0, 'rgba(10, 14, 20, 0.34)');
      rg.addColorStop(1, 'rgba(10, 14, 20, 0)');
      g.fillStyle = rg;
      g.fillRect(x - rad, y - rad, rad * 2, rad * 2);
    }

    // Concrete slab joints + center steel walkway plates
    g.strokeStyle = 'rgba(12, 16, 22, 0.72)';
    g.lineWidth = 5;
    g.strokeRect(2, 2, w - 4, h - 4);
    g.beginPath();
    g.moveTo(0, h * 0.5); g.lineTo(w, h * 0.5);
    g.moveTo(w * 0.5, 0); g.lineTo(w * 0.5, h);
    g.stroke();

    // Subtle inset steel plate seams
    g.fillStyle = 'rgba(71, 85, 105, 0.22)';
    g.fillRect(58, 12, w - 116, h * 0.5 - 24);
    g.fillRect(58, h * 0.5 + 12, w - 116, h * 0.5 - 24);
    g.strokeStyle = 'rgba(148, 163, 184, 0.22)';
    g.lineWidth = 2;
    g.strokeRect(58, 12, w - 116, h * 0.5 - 24);
    g.strokeRect(58, h * 0.5 + 12, w - 116, h * 0.5 - 24);

    // Side yellow/black hazard edge bands (NO horizontal zebra stripes)
    drawHazardStripe(g, 18, 0, 22, h, 26);
    drawHazardStripe(g, w - 40, 0, 22, h, 26);
  }, rx, ry);

  const bumpMap = makePbrTex(S, S, (g, w, h) => {
    const rand = seededRand(102);
    g.fillStyle = '#808080';
    g.fillRect(0, 0, w, h);
    drawNoiseDots(g, w, h, rand, 1600, 0.25, 0.22, 5);
    g.strokeStyle = '#202020';
    g.lineWidth = 6;
    g.strokeRect(2, 2, w - 4, h - 4);
    g.beginPath();
    g.moveTo(0, h * 0.5); g.lineTo(w, h * 0.5);
    g.moveTo(w * 0.5, 0); g.lineTo(w * 0.5, h);
    g.stroke();
  }, rx, ry);

  const roughnessMap = makePbrTex(S, S, (g, w, h) => {
    const rand = seededRand(103);
    g.fillStyle = '#b4b4b4';
    g.fillRect(0, 0, w, h);
    drawNoiseDots(g, w, h, rand, 1000, 0.2, 0.14, 10);
    // Slightly shinier worn metal plates & oil puddles
    for (let i = 0; i < 8; i++) {
      const x = rand() * w, y = rand() * h, rad = 28 + rand() * 54;
      const rg = g.createRadialGradient(x, y, 4, x, y, rad);
      rg.addColorStop(0, 'rgba(52, 52, 52, 0.65)');
      rg.addColorStop(1, 'rgba(52, 52, 52, 0)');
      g.fillStyle = rg;
      g.fillRect(x - rad, y - rad, rad * 2, rad * 2);
    }
  }, rx, ry);

  return { map, bumpMap, roughnessMap };
}

function buildContainmentWallPbr() {
  const S = 512;
  const rx = 8, ry = 1;

  const map = makePbrTex(S, S, (g, w, h) => {
    const rand = seededRand(201);
    // Upper stained concrete
    g.fillStyle = '#47515e';
    g.fillRect(0, 0, w, h * 0.6);
    drawNoiseDots(g, w, h * 0.6, rand, 1400, 0.25, 0.09, 7);

    // Vertical water/rust stains
    for (let i = 0; i < 16; i++) {
      const x = rand() * w;
      const sw = 6 + rand() * 20;
      const sl = 60 + rand() * 220;
      const gr = g.createLinearGradient(0, 0, 0, sl);
      gr.addColorStop(0, 'rgba(22, 18, 16, 0.42)');
      gr.addColorStop(1, 'rgba(22, 18, 16, 0)');
      g.fillStyle = gr;
      g.fillRect(x, 0, sw, sl);
    }

    // Panel joints on concrete
    g.strokeStyle = 'rgba(15, 20, 28, 0.6)';
    g.lineWidth = 4;
    g.beginPath();
    g.moveTo(w * 0.5, 0); g.lineTo(w * 0.5, h * 0.6);
    g.moveTo(0, h * 0.3); g.lineTo(w, h * 0.3);
    g.stroke();

    // Lower riveted steel bulkhead
    g.fillStyle = '#2d3748';
    g.fillRect(0, h * 0.6, w, h * 0.4);
    g.fillStyle = '#3b4656';
    g.fillRect(14, h * 0.62, w * 0.5 - 24, h * 0.28);
    g.fillRect(w * 0.5 + 10, h * 0.62, w * 0.5 - 24, h * 0.28);
    g.strokeStyle = '#64748b';
    g.lineWidth = 3;
    g.strokeRect(14, h * 0.62, w * 0.5 - 24, h * 0.28);
    g.strokeRect(w * 0.5 + 10, h * 0.62, w * 0.5 - 24, h * 0.28);

    // Rivets
    for (let x = 28; x < w - 16; x += 38) {
      for (const ryPos of [h * 0.65, h * 0.87]) {
        g.fillStyle = '#0f172a';
        g.beginPath(); g.arc(x + 1, ryPos + 1, 4.2, 0, Math.PI * 2); g.fill();
        g.fillStyle = '#94a3b8';
        g.beginPath(); g.arc(x, ryPos, 3.6, 0, Math.PI * 2); g.fill();
      }
    }

    // Bottom hazard trim
    drawHazardStripe(g, 0, h - 34, w, 24, 24);
    g.fillStyle = '#0f172a';
    g.fillRect(0, h - 10, w, 10);
  }, rx, ry);

  const bumpMap = makePbrTex(S, S, (g, w, h) => {
    const rand = seededRand(202);
    g.fillStyle = '#7c7c7c';
    g.fillRect(0, 0, w, h);
    drawNoiseDots(g, w, h * 0.6, rand, 1200, 0.28, 0.22, 5);
    g.fillStyle = '#b0b0b0';
    g.fillRect(0, h * 0.59, w, 10);
    g.strokeStyle = '#242424';
    g.lineWidth = 6;
    g.beginPath();
    g.moveTo(w * 0.5, 0); g.lineTo(w * 0.5, h);
    g.stroke();
    g.fillStyle = '#f0f0f0';
    for (let x = 28; x < w - 16; x += 38) {
      g.beginPath(); g.arc(x, h * 0.65, 4, 0, Math.PI * 2); g.fill();
      g.beginPath(); g.arc(x, h * 0.87, 4, 0, Math.PI * 2); g.fill();
    }
  }, rx, ry);

  const roughnessMap = makePbrTex(S, S, (g, w, h) => {
    const rand = seededRand(203);
    g.fillStyle = '#c8c8c8'; // matte concrete upper
    g.fillRect(0, 0, w, h * 0.6);
    g.fillStyle = '#787878'; // smoother metal lower
    g.fillRect(0, h * 0.6, w, h * 0.4);
    drawNoiseDots(g, w, h, rand, 900, 0.22, 0.12, 8);
  }, rx, ry);

  return { map, bumpMap, roughnessMap };
}

function drawMagmaCrack(g, rand, x0, y0, angle, len, width, depth, isEmissive) {
  let x = x0, y = y0, ang = angle;
  const segs = 5 + Math.floor(rand() * 4);
  const pts = [{ x, y }];
  for (let i = 0; i < segs; i++) {
    const step = (len / segs) * (0.7 + rand() * 0.6);
    ang += (rand() - 0.5) * 0.95;
    x += Math.cos(ang) * step;
    y += Math.sin(ang) * step;
    pts.push({ x, y });
  }
  const strokePath = (col, lw) => {
    g.strokeStyle = col;
    g.lineWidth = lw;
    g.lineCap = 'round';
    g.lineJoin = 'round';
    g.beginPath();
    g.moveTo(pts[0].x, pts[0].y);
    for (let i = 1; i < pts.length; i++) g.lineTo(pts[i].x, pts[i].y);
    g.stroke();
  };
  strokePath(isEmissive ? '#991b1b' : '#7f1d1d', width * 2.1);
  strokePath('#ea580c', width * 1.15);
  strokePath('#fde047', Math.max(1.5, width * 0.45));

  if (depth > 0 && pts.length > 3) {
    const branchAt = pts[1 + Math.floor(rand() * (pts.length - 2))];
    drawMagmaCrack(
      g,
      rand,
      branchAt.x,
      branchAt.y,
      ang + (rand() > 0.5 ? 0.85 : -0.85),
      len * 0.55,
      width * 0.62,
      depth - 1,
      isEmissive
    );
  }
}

function buildObsidianFloorPbr() {
  const S = 512;
  const rx = 2, ry = 6;

  // Deterministic crack network shared by map, emissiveMap, bumpMap, roughnessMap
  const generateCracks = (g, mode) => {
    const rand = seededRand(305);
    const roots = 9;
    for (let i = 0; i < roots; i++) {
      const x0 = rand() * S;
      const y0 = rand() * S;
      const ang = rand() * Math.PI * 2;
      const len = 95 + rand() * 145;
      const wid = 4 + rand() * 5.5;
      if (mode === 'color' || mode === 'emissive') {
        drawMagmaCrack(g, rand, x0, y0, ang, len, wid, 2, mode === 'emissive');
      } else {
        // Consume same random structure roughly for dark groove in bump/roughness
        let x = x0, y = y0, a = ang;
        g.strokeStyle = mode === 'bump' ? '#101010' : '#282828';
        g.lineWidth = wid * 2.2;
        g.lineCap = 'round';
        g.beginPath();
        g.moveTo(x, y);
        const segs = 5 + Math.floor(rand() * 4);
        for (let k = 0; k < segs; k++) {
          const step = (len / segs) * (0.7 + rand() * 0.6);
          a += (rand() - 0.5) * 0.95;
          x += Math.cos(a) * step;
          y += Math.sin(a) * step;
          g.lineTo(x, y);
        }
        g.stroke();
      }
    }
  };

  const map = makePbrTex(S, S, (g, w, h) => {
    const rand = seededRand(301);
    g.fillStyle = '#141114';
    g.fillRect(0, 0, w, h);
    // Charred basalt plates
    for (let i = 0; i < 42; i++) {
      const x = rand() * w, y = rand() * h;
      const pw = 36 + rand() * 90, ph = 30 + rand() * 75;
      g.fillStyle = rand() > 0.5 ? 'rgba(34, 24, 26, 0.55)' : 'rgba(12, 10, 12, 0.62)';
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x + pw, y + (rand() - 0.5) * 18);
      g.lineTo(x + pw * 0.9, y + ph);
      g.lineTo(x + (rand() - 0.5) * 18, y + ph * 0.88);
      g.closePath();
      g.fill();
    }
    drawNoiseDots(g, w, h, rand, 1800, 0.32, 0.08, 6);
    generateCracks(g, 'color');
  }, rx, ry);

  const emissiveMap = makePbrTex(S, S, (g, w, h) => {
    g.fillStyle = '#000000';
    g.fillRect(0, 0, w, h);
    generateCracks(g, 'emissive');
  }, rx, ry);

  const bumpMap = makePbrTex(S, S, (g, w, h) => {
    const rand = seededRand(302);
    g.fillStyle = '#888888';
    g.fillRect(0, 0, w, h);
    drawNoiseDots(g, w, h, rand, 1800, 0.35, 0.25, 6);
    generateCracks(g, 'bump');
  }, rx, ry);

  const roughnessMap = makePbrTex(S, S, (g, w, h) => {
    const rand = seededRand(303);
    g.fillStyle = '#686868'; // glossy volcanic obsidian
    g.fillRect(0, 0, w, h);
    drawNoiseDots(g, w, h, rand, 1100, 0.22, 0.28, 9);
    generateCracks(g, 'rough');
  }, rx, ry);

  return { map, emissiveMap, bumpMap, roughnessMap };
}

function buildObsidianWallPbr() {
  const S = 512;
  const rx = 8, ry = 1;

  const map = makePbrTex(S, S, (g, w, h) => {
    const rand = seededRand(401);
    g.fillStyle = '#1e1214';
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 36; i++) {
      const x = rand() * w, y = rand() * h;
      const pw = 40 + rand() * 80, ph = 48 + rand() * 110;
      g.fillStyle = rand() > 0.5 ? 'rgba(54, 22, 26, 0.45)' : 'rgba(18, 12, 14, 0.58)';
      g.fillRect(x, y, pw, ph);
    }
    drawNoiseDots(g, w, h, rand, 1500, 0.32, 0.08, 7);
    // Thin vertical ember seams
    for (let i = 0; i < 5; i++) {
      drawMagmaCrack(g, rand, rand() * w, h * (0.3 + rand() * 0.6), -Math.PI * 0.5, 110, 2.5, 1, false);
    }
  }, rx, ry);

  const bumpMap = makePbrTex(S, S, (g, w, h) => {
    const rand = seededRand(402);
    g.fillStyle = '#7e7e7e';
    g.fillRect(0, 0, w, h);
    drawNoiseDots(g, w, h, rand, 1600, 0.35, 0.3, 6);
  }, rx, ry);

  const roughnessMap = makePbrTex(S, S, (g, w, h) => {
    const rand = seededRand(403);
    g.fillStyle = '#929292';
    g.fillRect(0, 0, w, h);
    drawNoiseDots(g, w, h, rand, 1000, 0.25, 0.22, 9);
  }, rx, ry);

  return { map, bumpMap, roughnessMap };
}

function buildUnderwaterFloorPbr() {
  const S = 512;
  const rx = 2, ry = 8;

  const drawCaustics = (g, w, h, alpha) => {
    const rand = seededRand(501);
    for (let i = 0; i < 34; i++) {
      const x = rand() * w, y = rand() * h;
      const rad = 26 + rand() * 58;
      g.strokeStyle = `rgba(56, 189, 248, ${alpha * (0.5 + rand() * 0.5)})`;
      g.lineWidth = 3 + rand() * 4;
      g.beginPath();
      g.ellipse(x, y, rad, rad * (0.5 + rand() * 0.4), rand() * Math.PI, 0, Math.PI * 2);
      g.stroke();
    }
  };

  const map = makePbrTex(S, S, (g, w, h) => {
    const rand = seededRand(502);
    g.fillStyle = '#0d2238';
    g.fillRect(0, 0, w, h);
    drawNoiseDots(g, w, h, rand, 1000, 0.2, 0.08, 6);
    g.strokeStyle = 'rgba(148, 163, 184, 0.25)';
    g.lineWidth = 4;
    g.strokeRect(4, 4, w - 8, h - 8);
    g.beginPath();
    g.moveTo(w * 0.5, 0); g.lineTo(w * 0.5, h);
    g.moveTo(0, h * 0.5); g.lineTo(w, h * 0.5);
    g.stroke();
    drawCaustics(g, w, h, 0.34);
  }, rx, ry);

  const emissiveMap = makePbrTex(S, S, (g, w, h) => {
    g.fillStyle = '#000000';
    g.fillRect(0, 0, w, h);
    drawCaustics(g, w, h, 0.55);
  }, rx, ry);

  const bumpMap = makePbrTex(S, S, (g, w, h) => {
    g.fillStyle = '#808080';
    g.fillRect(0, 0, w, h);
    g.strokeStyle = '#303030';
    g.lineWidth = 5;
    g.strokeRect(4, 4, w - 8, h - 8);
  }, rx, ry);

  const roughnessMap = makePbrTex(S, S, (g, w, h) => {
    g.fillStyle = '#484848'; // damp reflective deck
    g.fillRect(0, 0, w, h);
  }, rx, ry);

  return { map, emissiveMap, bumpMap, roughnessMap };
}

function buildWetAsphaltFloorPbr() {
  const S = 512;
  const rx = 2, ry = 7;

  const puddles = [];
  const pRand = seededRand(601);
  for (let i = 0; i < 9; i++) {
    puddles.push({
      x: pRand() * S,
      y: pRand() * S,
      rx: 42 + pRand() * 88,
      ry: 28 + pRand() * 68,
      rot: pRand() * Math.PI
    });
  }

  const map = makePbrTex(S, S, (g, w, h) => {
    const rand = seededRand(602);
    g.fillStyle = '#1c1f26';
    g.fillRect(0, 0, w, h);
    drawNoiseDots(g, w, h, rand, 2800, 0.35, 0.14, 3);
    // Subtle road lane dashes along Z (not horizontal zebra stripes)
    g.fillStyle = 'rgba(250, 204, 21, 0.42)';
    g.fillRect(w * 0.485, 36, w * 0.03, 150);
    g.fillRect(w * 0.485, 290, w * 0.03, 150);
    // Slightly darker wet puddle zones
    for (const p of puddles) {
      g.save();
      g.translate(p.x, p.y);
      g.rotate(p.rot);
      g.fillStyle = 'rgba(10, 14, 22, 0.42)';
      g.beginPath();
      g.ellipse(0, 0, p.rx, p.ry, 0, 0, Math.PI * 2);
      g.fill();
      g.restore();
    }
  }, rx, ry);

  const bumpMap = makePbrTex(S, S, (g, w, h) => {
    const rand = seededRand(603);
    g.fillStyle = '#7f7f7f';
    g.fillRect(0, 0, w, h);
    drawNoiseDots(g, w, h, rand, 2600, 0.32, 0.28, 3);
    // Smooth water puddles
    for (const p of puddles) {
      g.save();
      g.translate(p.x, p.y);
      g.rotate(p.rot);
      g.fillStyle = '#808080';
      g.beginPath();
      g.ellipse(0, 0, p.rx, p.ry, 0, 0, Math.PI * 2);
      g.fill();
      g.restore();
    }
  }, rx, ry);

  const roughnessMap = makePbrTex(S, S, (g, w, h) => {
    const rand = seededRand(604);
    g.fillStyle = '#b8b8b8'; // ~0.72 damp asphalt
    g.fillRect(0, 0, w, h);
    drawNoiseDots(g, w, h, rand, 1200, 0.2, 0.14, 5);
    // Mirror-slick puddles (~0.10 roughness)
    for (const p of puddles) {
      g.save();
      g.translate(p.x, p.y);
      g.rotate(p.rot);
      const rg = g.createRadialGradient(0, 0, 6, 0, 0, Math.max(p.rx, p.ry));
      rg.addColorStop(0, 'rgba(22, 22, 22, 0.96)');
      rg.addColorStop(0.75, 'rgba(32, 32, 32, 0.85)');
      rg.addColorStop(1, 'rgba(184, 184, 184, 0)');
      g.fillStyle = rg;
      g.beginPath();
      g.ellipse(0, 0, p.rx, p.ry, 0, 0, Math.PI * 2);
      g.fill();
      g.restore();
    }
  }, rx, ry);

  return { map, bumpMap, roughnessMap };
}

function buildReHorrorFloorPbr() {
  const S = 512;
  const rx = 2, ry = 8;

  const map = makePbrTex(S, S, (g, w, h) => {
    const rand = seededRand(811);
    g.fillStyle = '#251e19';
    g.fillRect(0, 0, w, h);
    // Aged wood planks / damp stone slabs
    const cols = 4;
    const rows = 4;
    const cw = w / cols;
    const rh = h / rows;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const shade = Math.floor((rand() - 0.5) * 18);
        g.fillStyle = `rgb(${40 + shade}, ${31 + Math.floor(shade * 0.8)}, ${25 + Math.floor(shade * 0.7)})`;
        g.fillRect(c * cw + 2, r * rh + 2, cw - 4, rh - 4);
        // Subtle grain / crack streaks
        for (let k = 0; k < 4; k++) {
          g.strokeStyle = rand() > 0.5 ? 'rgba(12, 8, 6, 0.35)' : 'rgba(92, 74, 58, 0.16)';
          g.lineWidth = 1.5 + rand() * 2;
          const gy = r * rh + 10 + rand() * (rh - 20);
          g.beginPath();
          g.moveTo(c * cw + 4, gy);
          g.lineTo((c + 1) * cw - 4, gy + (rand() - 0.5) * 8);
          g.stroke();
        }
      }
    }
    drawNoiseDots(g, w, h, rand, 1800, 0.34, 0.08, 7);
    // Damp dark puddles & dried crimson stains
    for (let i = 0; i < 10; i++) {
      const x = rand() * w, y = rand() * h, rad = 24 + rand() * 60;
      const isBlood = rand() < 0.35;
      const rg = g.createRadialGradient(x, y, 4, x, y, rad);
      rg.addColorStop(0, isBlood ? 'rgba(72, 16, 18, 0.48)' : 'rgba(10, 14, 14, 0.42)');
      rg.addColorStop(1, 'rgba(0, 0, 0, 0)');
      g.fillStyle = rg;
      g.fillRect(x - rad, y - rad, rad * 2, rad * 2);
    }
    g.strokeStyle = 'rgba(10, 8, 7, 0.8)';
    g.lineWidth = 4;
    for (let i = 0; i <= cols; i++) {
      g.beginPath(); g.moveTo(i * cw, 0); g.lineTo(i * cw, h); g.stroke();
    }
    for (let j = 0; j <= rows; j++) {
      g.beginPath(); g.moveTo(0, j * rh); g.lineTo(w, j * rh); g.stroke();
    }
  }, rx, ry);

  const bumpMap = makePbrTex(S, S, (g, w, h) => {
    const rand = seededRand(812);
    g.fillStyle = '#808080';
    g.fillRect(0, 0, w, h);
    drawNoiseDots(g, w, h, rand, 1200, 0.28, 0.24, 5);
    g.strokeStyle = '#1f1f1f';
    g.lineWidth = 5;
    for (let i = 0; i <= 4; i++) {
      g.beginPath(); g.moveTo((w / 4) * i, 0); g.lineTo((w / 4) * i, h); g.stroke();
      g.beginPath(); g.moveTo(0, (h / 4) * i); g.lineTo(w, (h / 4) * i); g.stroke();
    }
  }, rx, ry);

  const roughnessMap = makePbrTex(S, S, (g, w, h) => {
    const rand = seededRand(813);
    g.fillStyle = '#aeaeae';
    g.fillRect(0, 0, w, h);
    drawNoiseDots(g, w, h, rand, 900, 0.22, 0.12, 8);
  }, rx, ry);

  return { map, bumpMap, roughnessMap };
}

function buildReHorrorWallPbr() {
  const S = 512;
  const rx = 6, ry = 1;

  const map = makePbrTex(S, S, (g, w, h) => {
    const rand = seededRand(821);
    g.fillStyle = '#2f241f';
    g.fillRect(0, 0, w, h);
    // Upper aged masonry brick
    const bH = 38;
    const bW = 84;
    for (let y = 0; y < h * 0.62; y += bH) {
      const offset = (Math.floor(y / bH) % 2) * (bW * 0.5);
      for (let x = -bW; x < w + bW; x += bW) {
        const s = Math.floor((rand() - 0.5) * 18);
        g.fillStyle = `rgb(${56 + s}, ${44 + Math.floor(s * 0.8)}, ${38 + Math.floor(s * 0.7)})`;
        g.fillRect(x + offset + 2, y + 2, bW - 4, bH - 4);
      }
    }
    // Lower dark wainscoting wood panels
    g.fillStyle = '#231914';
    g.fillRect(0, h * 0.62, w, h * 0.38);
    for (let px = 0; px < w; px += 64) {
      g.fillStyle = px % 128 === 0 ? '#2e211a' : '#261b15';
      g.fillRect(px + 4, h * 0.65, 56, h * 0.30);
      g.strokeStyle = 'rgba(10, 7, 6, 0.7)';
      g.lineWidth = 3;
      g.strokeRect(px + 4, h * 0.65, 56, h * 0.30);
    }
    // Mold, moisture & dark rust streaks
    for (let i = 0; i < 18; i++) {
      const x = rand() * w;
      const sw = 8 + rand() * 24;
      const sl = 70 + rand() * 240;
      const gr = g.createLinearGradient(0, 0, 0, sl);
      gr.addColorStop(0, rand() < 0.3 ? 'rgba(62, 16, 18, 0.44)' : 'rgba(18, 28, 18, 0.38)');
      gr.addColorStop(1, 'rgba(0, 0, 0, 0)');
      g.fillStyle = gr;
      g.fillRect(x, 0, sw, sl);
    }
    drawNoiseDots(g, w, h, rand, 1500, 0.30, 0.08, 6);
  }, rx, ry);

  const bumpMap = makePbrTex(S, S, (g, w, h) => {
    const rand = seededRand(822);
    g.fillStyle = '#7c7c7c';
    g.fillRect(0, 0, w, h);
    drawNoiseDots(g, w, h, rand, 1100, 0.28, 0.22, 5);
  }, rx, ry);

  const roughnessMap = makePbrTex(S, S, (g, w, h) => {
    const rand = seededRand(823);
    g.fillStyle = '#c0c0c0';
    g.fillRect(0, 0, w, h);
    drawNoiseDots(g, w, h, rand, 800, 0.20, 0.12, 8);
  }, rx, ry);

  return { map, bumpMap, roughnessMap };
}

function buildReHorrorCeilPbr() {
  const S = 512;
  const rx = 4, ry = 10;

  const map = makePbrTex(S, S, (g, w, h) => {
    const rand = seededRand(831);
    g.fillStyle = '#181412';
    g.fillRect(0, 0, w, h);
    // Dark concrete / aged timber ceiling ribs
    for (let y = 0; y < h; y += 64) {
      g.fillStyle = '#241e1a';
      g.fillRect(0, y, w, 18);
      g.fillStyle = '#0d0a09';
      g.fillRect(0, y + 18, w, 5);
    }
    for (let x = 0; x < w; x += 128) {
      g.fillStyle = 'rgba(42, 34, 28, 0.65)';
      g.fillRect(x, 0, 14, h);
    }
    drawNoiseDots(g, w, h, rand, 1200, 0.35, 0.06, 7);
  }, rx, ry);

  return { map, bumpMap: null, roughnessMap: null };
}

function buildReHorrorDoorPbr() {
  const S = 512;
  const map = makePbrTex(S, S, (g, w, h) => {
    const rand = seededRand(841);
    g.fillStyle = '#261e1d';
    g.fillRect(0, 0, w, h);
    drawNoiseDots(g, w, h, rand, 1100, 0.32, 0.08, 6);
    // Recessed rusted steel bulkhead panels
    g.strokeStyle = '#4b3b37';
    g.lineWidth = 14;
    g.strokeRect(10, 10, w - 20, h - 20);
    g.fillStyle = '#332624';
    g.fillRect(46, 48, w - 92, h * 0.36);
    g.fillRect(46, h * 0.50, w - 92, h * 0.36);
    g.strokeStyle = '#181110';
    g.lineWidth = 6;
    g.strokeRect(46, 48, w - 92, h * 0.36);
    g.strokeRect(46, h * 0.50, w - 92, h * 0.36);
    // Rust & crimson seal bar
    g.fillStyle = '#6b1d1d';
    g.fillRect(w * 0.20, h * 0.43, w * 0.60, h * 0.07);
    g.strokeStyle = '#991b1b';
    g.lineWidth = 4;
    g.strokeRect(w * 0.20, h * 0.43, w * 0.60, h * 0.07);
  }, 1, 1, true);

  return { map, bumpMap: null, roughnessMap: null };
}

export function createProceduralPbrTextures(options = {}) {
  try {
    const isMobile = typeof options.isMobile === 'boolean' ? options.isMobile : isMobileDevice();
    _pbrTexIsMobile = isMobile;
    _pbrTexIsEco = !!options.isEco;
    const texSize = options && options.texSize ? options.texSize : (isMobile ? 256 : 512);
    _pbrTexScale = Math.max(0.25, Math.min(1, texSize / 512));
    const containmentFloor = buildContainmentFloorPbr();
    const containmentWall = buildContainmentWallPbr();
    const obsidianFloor = buildObsidianFloorPbr();
    const obsidianWall = buildObsidianWallPbr();
    const underwaterFloor = buildUnderwaterFloorPbr();
    const wetAsphaltFloor = buildWetAsphaltFloorPbr();
    const reHorrorFloor = buildReHorrorFloorPbr();
    const reHorrorWall = buildReHorrorWallPbr();
    const reHorrorCeil = buildReHorrorCeilPbr();
    const reHorrorDoor = buildReHorrorDoorPbr();

    // Ensure diffuse/emissive maps use sRGB while bump/roughness remain linear
    for (const set of [containmentFloor, containmentWall, obsidianFloor, obsidianWall, underwaterFloor, wetAsphaltFloor, reHorrorFloor, reHorrorWall, reHorrorCeil, reHorrorDoor]) {
      if (set.map && THREE.SRGBColorSpace) set.map.colorSpace = THREE.SRGBColorSpace;
      if (set.emissiveMap && THREE.SRGBColorSpace) set.emissiveMap.colorSpace = THREE.SRGBColorSpace;
    }

    // Upgraded hazard barrel & blast door textures
    const barrel = makeTex(256, 256, (g, w, h) => {
      const rand = seededRand(701);
      g.fillStyle = '#b91c1c';
      g.fillRect(0, 0, w, h);
      g.fillStyle = '#7f1d1d';
      g.fillRect(0, 0, w, 24);
      g.fillRect(0, h - 24, w, 24);
      drawHazardStripe(g, 0, h * 0.36, w, h * 0.26, 24);
      drawNoiseDots(g, w, h, rand, 450, 0.22, 0.08, 4);
    }, 1, 1, 0, 0, true);

    const door = makePbrTex(512, 512, (g, w, h) => {
      const rand = seededRand(702);
      g.fillStyle = '#1f2937';
      g.fillRect(0, 0, w, h);
      drawNoiseDots(g, w, h, rand, 900, 0.25, 0.08, 5);
      g.strokeStyle = '#64748b';
      g.lineWidth = 12;
      g.strokeRect(10, 10, w - 20, h - 20);
      g.strokeStyle = '#334155';
      g.lineWidth = 6;
      g.strokeRect(48, 48, w - 96, h - 96);
      drawHazardStripe(g, 24, h * 0.78, w - 48, 34, 24);
      g.fillStyle = '#dc2626';
      g.fillRect(w * 0.24, h * 0.42, w * 0.52, h * 0.1);
    }, 1, 1, true);

    const shadow = makeTex(64, 64, (g, w, h) => {
      const rg = g.createRadialGradient(32, 32, 4, 32, 32, 30);
      rg.addColorStop(0, 'rgba(0,0,0,0.78)');
      rg.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = rg;
      g.fillRect(0, 0, w, h);
    }, 1, 1, 0, 0, false);

    const emberGlow = createSoftEmberTexture();

    return {
      containmentFloor,
      containmentWall,
      obsidianFloor,
      obsidianWall,
      underwaterFloor,
      wetAsphaltFloor,
      reHorrorFloor,
      reHorrorWall,
      reHorrorCeil,
      reHorrorDoor,
      // Backward-compatible aliases
      floor: containmentFloor.map,
      wall: containmentWall.map,
      lava: obsidianFloor.map,
      barrel,
      door,
      shadow,
      emberGlow
    };
  } catch (_err) {
    return {};
  }
}
