import * as THREE from 'three';

export const PACK_BASE_URL = 'https://deathknight12344-collab.github.io/taojinke-assets/packs/';
export const LOCAL_PACK_BASE_URL = './assets/packs/';
export const PACK_CACHE_TAG = 'site19-v10.0';

export function isMobileDevice() {
  if (typeof window === 'undefined') return false;
  const w = window.innerWidth || 0;
  const h = window.innerHeight || 0;
  const minSide = Math.min(w, h);
  const ua = (typeof navigator !== 'undefined' && navigator.userAgent) ? navigator.userAgent : '';
  const isPhoneUa = /Android.*Mobile|iPhone|iPod|Mobile/i.test(ua);
  return w <= 900 || (typeof navigator !== 'undefined' && navigator.maxTouchPoints > 0 && (minSide <= 600 || isPhoneUa));
}

export function applyTextureQuality(tex, { isMobile = isMobileDevice(), isEco = false, isSRGB = true } = {}) {
  if (!tex) return tex;
  if (isMobile || isEco) {
    tex.anisotropy = 1;
    tex.generateMipmaps = false;
    tex.minFilter = THREE.LinearFilter;
    tex.magFilter = THREE.LinearFilter;
  } else {
    tex.anisotropy = 4;
    tex.generateMipmaps = true;
    tex.minFilter = THREE.LinearMipmapLinearFilter;
    tex.magFilter = THREE.LinearFilter;
  }
  if (isSRGB && THREE.SRGBColorSpace) {
    tex.colorSpace = THREE.SRGBColorSpace;
  }
  tex.needsUpdate = true;
  return tex;
}

// #55 + #59: Sector A~H 1:1 PBR Corridor Walls & Floors mapping
export const SECTOR_PBR_KEYS = {
  re_corridor:     { wall: 'wall_sec01_corridor_steel',   floor: 'floor_sec01_steel_grate' },
  corridor:        { wall: 'wall_sec01_corridor_steel',   floor: 'floor_sec01_steel_grate' },
  reactor:         { wall: 'wall_sec02_reactor_blast',    floor: 'floor_sec02_reactor_plate' },
  horror_hospital: { wall: 'wall_sec03_hospital_tile',    floor: 'floor_sec03_hospital_tile' },
  biolab:          { wall: 'wall_sec03_hospital_tile',    floor: 'floor_sec03_hospital_tile' },
  catacomb_vault:  { wall: 'wall_sec04_flesh_catacomb',   floor: 'floor_sec04_flesh_basalt' },
  flesh:           { wall: 'wall_sec04_flesh_catacomb',   floor: 'floor_sec04_flesh_basalt' },
  underwater:      { wall: 'wall_sec05_abyss_tunnel',     floor: 'floor_sec05_abyss_deck' },
  re_mansion:      { wall: 'wall_sec06_mansion_wood',     floor: 'floor_sec06_mansion_wood' },
  armory:          { wall: 'wall_sec06_mansion_wood',     floor: 'floor_sec06_mansion_wood' },
  sra_core:        { wall: 'wall_sec07_sra_core_circuit', floor: 'floor_sec07_sra_grid' },
  zombie_street:   { wall: 'wall_sec08_city_ruin_wall',   floor: 'floor_sec08_city_asphalt' },
  helipad:         { wall: 'wall_sec08_city_ruin_wall',   floor: 'floor_sec08_city_asphalt' }
};

export const SHARED_PBR_KEYS = {
  ceil: 'ceil_site19_industrial_pipe',
  door: 'door_site19_blast_gate'
};

// #56: Pure-black-to-Alpha additive 3D VFX keys
export const VFX_3D_KEYS = [
  'vfx_s19_beam_laser',
  'vfx_s19_chain_lightning',
  'vfx_s19_plasma_wave',
  'vfx_s19_holy_pillar',
  'vfx_s19_lava_eruption',
  'vfx_s19_cryo_mist',
  'vfx_s19_barrel_blast',
  'vfx_s19_tesla_arc',
  'vfx_s19_weakpoint_lock',
  'vfx_s19_shield_pulse'
];

// #57: 3D Relief Badges for Roguelite Perks & Armory
export const BADGE_3D_KEYS = [
  'ico_s19_beam_widen',
  'ico_s19_chain_jump',
  'ico_s19_ammo_regen',
  'ico_s19_headshot_exec',
  'ico_s19_thermo_combo',
  'ico_s19_tactical_cover',
  'ico_s19_dual_overload',
  'ico_s19_scp500_revive',
  'ico_s19_boss_rush',
  'ico_s19_o5_clearance'
];

// #54: Tripo3D Reference Standees (fallback when GLB is missing / eco / timeout)
export const TRIPO_REF_BOSS_MAP = {
  e_scp682: 'tripo_ref_scp682',
  e_scp3000: 'tripo_ref_scp3000',
  e_scp001: 'tripo_ref_scp001'
};

export const TRIPO_REF_ELITE_MAP = {
  e_scp173: 'tripo_ref_scp173',
  e_scp096: 'tripo_ref_scp096',
  e_scp049: 'tripo_ref_scp049'
};

export const TRIPO_PROP_KEYS = {
  barrelRed: 'tripo_prop_barrel_red',
  barrelCryo: 'tripo_prop_barrel_cryo',
  hangingCrate: 'tripo_prop_hanging_crate',
  teslaGate: 'tripo_prop_tesla_gate'
};

// #58: Reserved 10 Expansion Boss 3D mapping table (on-demand only, never fetched at boot)
export const EXP_BOSS_3D_PACK = 'pack_site19_bosses_exp_3d.json';

export const EXP_BOSS_3D_MAP = {
  e_scp939: 'tripo_boss_scp939',
  e_scp106: 'tripo_boss_scp106',
  e_scp076: 'tripo_boss_scp076',
  e_scp035: 'tripo_boss_scp035',
  e_scp079: 'tripo_boss_scp079_mech',
  e_scp2845: 'tripo_boss_scp2845',
  e_scp4975: 'tripo_boss_scp4975',
  e_scp3199: 'tripo_boss_scp3199',
  e_scp058: 'tripo_boss_scp058',
  e_scarlet_king: 'tripo_boss_scarlet_king'
};

const _packCache = new Map();

/**
 * Fetch a remote JSON asset pack ({ assets: { key: dataUrl } }).
 * Deduplicated and fail-safe: NEVER rejects so runtime error banners stay clean offline.
 */
export function fetchPackJson(filename, timeoutMs = 12000) {
  if (!filename) return Promise.resolve({});
  if (_packCache.has(filename)) return _packCache.get(filename);

  const p = (async () => {
    if (typeof fetch !== 'function') return {};
    if (typeof navigator !== 'undefined' && navigator.onLine === false) return {};

    const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const timer = controller
      ? setTimeout(() => {
          try { controller.abort(); } catch (_e) {}
        }, Math.max(2000, timeoutMs))
      : null;

    try {
      const url = PACK_BASE_URL + filename;
      const res = await fetch(url, controller ? { signal: controller.signal } : undefined);
      if (!res || !res.ok) return {};
      const json = await res.json();
      if (json && json.assets && typeof json.assets === 'object') {
        return json.assets;
      }
      return json && typeof json === 'object' ? json : {};
    } catch (_err) {
      return {};
    } finally {
      if (timer) clearTimeout(timer);
    }
  })();

  _packCache.set(filename, p);
  return p;
}

/**
 * Convert a data URL into a VRAM-safe THREE.CanvasTexture.
 * On mobile (Adreno 620), clamps dimensions to 256x256 and disables high-order anisotropy & mipmaps.
 */
export function createTextureFromDataUrl(
  dataUrl,
  {
    repeatX = 1,
    repeatY = 1,
    wrap = true,
    isMobile = isMobileDevice(),
    isEco = false,
    maxMobileSize = 256,
    maxDesktopSize = 512
  } = {}
) {
  return new Promise((resolve) => {
    if (!dataUrl || typeof Image === 'undefined' || typeof document === 'undefined') {
      resolve(null);
      return;
    }
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => {
      try {
        const cap = isMobile ? maxMobileSize : maxDesktopSize;
        const srcW = Math.max(1, img.naturalWidth || img.width || cap);
        const srcH = Math.max(1, img.naturalHeight || img.height || cap);
        let targetW = Math.min(cap, srcW);
        let targetH = Math.min(cap, srcH);
        if (wrap) {
          // Keep repeating PBR maps square-capped for consistent Adreno VRAM budget
          targetW = cap;
          targetH = cap;
        } else {
          const scale = Math.min(1, cap / Math.max(srcW, srcH));
          targetW = Math.max(1, Math.round(srcW * scale));
          targetH = Math.max(1, Math.round(srcH * scale));
        }

        const c = document.createElement('canvas');
        c.width = targetW;
        c.height = targetH;
        const g = c.getContext('2d');
        if (!g) {
          resolve(null);
          return;
        }
        g.drawImage(img, 0, 0, targetW, targetH);

        const tex = new THREE.CanvasTexture(c);
        if (wrap) {
          tex.wrapS = THREE.RepeatWrapping;
          tex.wrapT = THREE.RepeatWrapping;
          tex.repeat.set(repeatX, repeatY);
        } else {
          tex.wrapS = THREE.ClampToEdgeWrapping;
          tex.wrapT = THREE.ClampToEdgeWrapping;
        }

        applyTextureQuality(tex, { isMobile, isEco, isSRGB: true });
        resolve(tex);
      } catch (_err) {
        resolve(null);
      }
    };
    img.onerror = () => resolve(null);
    img.src = dataUrl;
  });
}

let _pbrLoaderPromise = null;
export function loadRemotePbrPacks() {
  if (_pbrLoaderPromise) return _pbrLoaderPromise;
  _pbrLoaderPromise = (async () => {
    const [corridorAssets, floorAssets] = await Promise.all([
      fetchPackJson('pack_site19_corridor_pbr.json'),
      fetchPackJson('pack_site19_floors_pbr.json')
    ]);
    const assets = Object.assign({}, corridorAssets, floorAssets);
    const texCache = new Map();
    const pending = new Map();
    let currentEco = false;

    const getPbrTexture = (key, repeatX = 1, repeatY = 1) => {
      if (!key || !assets[key]) return Promise.resolve(null);
      const cacheKey = `${key}|${repeatX}|${repeatY}`;
      if (texCache.has(cacheKey)) return Promise.resolve(texCache.get(cacheKey));
      if (pending.has(cacheKey)) return pending.get(cacheKey);
      const req = createTextureFromDataUrl(assets[key], {
        repeatX,
        repeatY,
        wrap: true,
        isMobile: isMobileDevice(),
        isEco: currentEco,
        maxMobileSize: 256,
        maxDesktopSize: 512
      }).then((tex) => {
        pending.delete(cacheKey);
        if (tex) texCache.set(cacheKey, tex);
        return tex;
      });
      pending.set(cacheKey, req);
      return req;
    };

    const applyQuality = (mode) => {
      currentEco = mode === 'eco';
      const mobile = isMobileDevice();
      texCache.forEach((tex) => {
        applyTextureQuality(tex, { isMobile: mobile, isEco: currentEco, isSRGB: true });
      });
    };

    return {
      ready: Object.keys(assets).length > 0,
      assets,
      getPbrTexture,
      applyQuality
    };
  })();
  return _pbrLoaderPromise;
}

let _vfxLoaderPromise = null;
export function loadRemoteVfxPack() {
  if (_vfxLoaderPromise) return _vfxLoaderPromise;
  _vfxLoaderPromise = (async () => {
    const assets = await fetchPackJson('pack_site19_vfx_3d.json');
    const texCache = new Map();
    const pending = new Map();

    const getVfxTexture = (key) => {
      if (!key || !assets[key]) return Promise.resolve(null);
      if (texCache.has(key)) return Promise.resolve(texCache.get(key));
      if (pending.has(key)) return pending.get(key);
      const req = createTextureFromDataUrl(assets[key], {
        wrap: false,
        isMobile: isMobileDevice(),
        maxMobileSize: 256,
        maxDesktopSize: 512
      }).then((tex) => {
        pending.delete(key);
        if (tex) texCache.set(key, tex);
        return tex;
      });
      pending.set(key, req);
      return req;
    };

    return {
      ready: Object.keys(assets).length > 0,
      assets,
      getVfxTexture,
      getCachedTexture: (key) => texCache.get(key) || null
    };
  })();
  return _vfxLoaderPromise;
}

let _badgesLoaderPromise = null;
export function loadRemoteBadgesPack() {
  if (_badgesLoaderPromise) return _badgesLoaderPromise;
  _badgesLoaderPromise = (async () => {
    const assets = await fetchPackJson('pack_site19_badges_3d.json');
    return {
      ready: Object.keys(assets).length > 0,
      assets
    };
  })();
  return _badgesLoaderPromise;
}

let _tripoLoaderPromise = null;
export function loadRemoteTripoRefsPack() {
  if (_tripoLoaderPromise) return _tripoLoaderPromise;
  _tripoLoaderPromise = (async () => {
    const assets = await fetchPackJson('pack_site19_tripo3d_refs.json');
    const texCache = new Map();
    const pending = new Map();

    const getRefTexture = (key) => {
      if (!key || !assets[key]) return Promise.resolve(null);
      if (texCache.has(key)) return Promise.resolve(texCache.get(key));
      if (pending.has(key)) return pending.get(key);
      const req = createTextureFromDataUrl(assets[key], {
        wrap: false,
        isMobile: isMobileDevice(),
        maxMobileSize: 256,
        maxDesktopSize: 512
      }).then((tex) => {
        pending.delete(key);
        if (tex) texCache.set(key, tex);
        return tex;
      });
      pending.set(key, req);
      return req;
    };

    return {
      ready: Object.keys(assets).length > 0,
      assets,
      getRefTexture,
      getCachedTexture: (key) => texCache.get(key) || null
    };
  })();
  return _tripoLoaderPromise;
}

const _seqPackCache = new Map();

/**
 * Sequentially fetch a JSON asset pack from candidate base URLs (no parallel 404s).
 * Returns { assets: { key: dataUrl } } content or {} on failure. NEVER rejects.
 */
export function fetchPackJsonSequential(filename, baseUrls = [LOCAL_PACK_BASE_URL, PACK_BASE_URL], timeoutMs = 12000) {
  if (!filename) return Promise.resolve({});
  const cacheKey = `${filename}|${(baseUrls || []).join(',')}`;
  if (_seqPackCache.has(cacheKey)) return _seqPackCache.get(cacheKey);

  const p = (async () => {
    if (typeof fetch !== 'function') return {};
    if (typeof navigator !== 'undefined' && navigator.onLine === false) return {};
    const bases = Array.isArray(baseUrls) && baseUrls.length > 0 ? baseUrls : [LOCAL_PACK_BASE_URL, PACK_BASE_URL];

    for (let i = 0; i < bases.length; i++) {
      const base = String(bases[i] || '').replace(/\/?$/, '/');
      const url = base + filename;
      const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
      const timer = controller
        ? setTimeout(() => {
            try { controller.abort(); } catch (_e) {}
          }, Math.max(2000, timeoutMs))
        : null;
      try {
        const res = await fetch(url, controller ? { signal: controller.signal } : undefined);
        if (!res || !res.ok) continue;
        const ct = (res.headers && res.headers.get('content-type')) || '';
        if (ct.toLowerCase().includes('text/html')) continue;
        const json = await res.json();
        if (json && json.assets && typeof json.assets === 'object' && Object.keys(json.assets).length > 0) {
          return json.assets;
        }
        if (json && typeof json === 'object' && !Array.isArray(json) && Object.keys(json).length > 0) {
          return json;
        }
      } catch (_err) {
        // Sequential fallback to next candidate URL
      } finally {
        if (timer) clearTimeout(timer);
      }
    }
    return {};
  })();

  _seqPackCache.set(cacheKey, p);
  return p;
}

let _expBossesLoaderPromise = null;
/**
 * On-demand lazy loader for #58 expansion bosses (STRICTLY NEVER invoked at startup).
 * Tries local ./assets/packs/ first, then taojinke-assets GitHub Pages sequentially.
 */
export function loadRemoteExpBossesPack() {
  if (_expBossesLoaderPromise) return _expBossesLoaderPromise;
  _expBossesLoaderPromise = (async () => {
    const assets = await fetchPackJsonSequential(EXP_BOSS_3D_PACK, [LOCAL_PACK_BASE_URL, PACK_BASE_URL]);
    const texCache = new Map();
    const pending = new Map();

    const getExpTexture = (key) => {
      if (!key || !assets[key]) return Promise.resolve(null);
      if (texCache.has(key)) return Promise.resolve(texCache.get(key));
      if (pending.has(key)) return pending.get(key);
      const req = createTextureFromDataUrl(assets[key], {
        wrap: false,
        isMobile: isMobileDevice(),
        maxMobileSize: 256,
        maxDesktopSize: 512
      }).then((tex) => {
        pending.delete(key);
        if (tex) texCache.set(key, tex);
        return tex;
      });
      pending.set(key, req);
      return req;
    };

    return {
      ready: Object.keys(assets).length > 0,
      assets,
      map: EXP_BOSS_3D_MAP,
      getExpTexture,
      getCachedTexture: (key) => texCache.get(key) || null
    };
  })();
  return _expBossesLoaderPromise;
}
