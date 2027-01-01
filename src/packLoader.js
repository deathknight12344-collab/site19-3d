import * as THREE from 'three';

export const PACK_BASE_URL = 'https://deathknight12344-collab.github.io/taojinke-assets/packs/';
export const LOCAL_PACK_BASE_URL = './assets/packs/';
export const PACK_CACHE_TAG = 'site19-v12.5.1';
export const PACK_QUERY_VERSION = 'v=12.5.1';

function appendPackVersion(url) {
  if (!url || !/^https?:/i.test(url)) return url;
  return url.includes('?') ? url : `${url}?${PACK_QUERY_VERSION}`;
}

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
      const url = appendPackVersion(PACK_BASE_URL + filename);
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
      const url = appendPackVersion(base + filename);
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

// =========================================================================
// v11.0 Dual-Campaign Lazy Asset Packs (SITE-19 Expansion + Raccoon Abyss)
// Strictly verified published filenames on taojinke-assets/packs/
// =========================================================================

export const S19_EXP_PACKS = {
  bg: 'pack_s19_bg.json',
  mobs: 'pack_s19_mobs.json',
  elites: 'pack_s19_elites.json',
  bosses: 'pack_s19_bosses.json',
  ubosses: 'pack_s19_ubosses.json'
};

export const S19_BG_MAP = {
  re_corridor: 's19_bg_01_lcz_hall',
  corridor: 's19_bg_01_lcz_hall',
  reactor: 's19_bg_02_hcz_reactor',
  horror_hospital: 's19_bg_03_medbay_ruins',
  biolab: 's19_bg_03_medbay_ruins',
  catacomb_vault: 's19_bg_04_flesh_pit',
  flesh: 's19_bg_04_flesh_pit',
  underwater: 's19_bg_09_warhead_silo',
  re_mansion: 's19_bg_06_mansion_foyer',
  armory: 's19_bg_06_mansion_foyer',
  sra_core: 's19_bg_07_sra_vault',
  zombie_street: 's19_bg_08_surface_storm',
  helipad: 's19_bg_08_surface_storm'
};

export const S19_MOB_MAP = {
  e_infected: 's19_mob_008_hazmat',
  e_scp0492: 's19_mob_049_2_drone',
  e_scp1048: 's19_mob_1048_bear',
  e_scp3008: 's19_mob_3008_staff',
  e_scp610: 's19_mob_610_crawler',
  e_scp966: 's19_mob_966_stalker',
  e_scp053: 's19_mob_dclass_corrupt',
  e_decoy: 's19_mob_shadow_wraith'
};

export const S19_ELITE_MAP = {
  e_scp1471: 's19_elite_1471_hound',
  e_scp2521: 's19_elite_2521_entity',
  e_scp939: 's19_elite_939_pack',
  e_scp079: 's19_elite_turret_rogue',
  e_scp035: 's19_elite_clockwork_217',
  e_scp3199: 's19_elite_crystal_409',
  e_scp058: 's19_elite_017_shadow',
  e_scp457: 's19_elite_reality_bender'
};

export const S19_BOSS_MAP = {
  e_scp682: 's19_boss_682_armored',
  e_scp3000: 's19_boss_3000_phase2',
  e_scp001: 's19_boss_001_dawn_entity',
  e_scp610_boss: 's19_boss_093_unclean'
};

export const S19_UBOSS_MAP = {
  boss_exp_scp106: 's19_uboss_01_scp106_corrode',
  boss_exp_scp076: 's19_uboss_02_scp076_abel',
  boss_exp_scp035: 's19_uboss_03_scp035_mask',
  boss_exp_scp079: 's19_uboss_04_scp079_titan',
  boss_exp_scp2845: 's19_uboss_05_scp2845_stag',
  boss_exp_scp4975: 's19_uboss_06_scp4975_bird',
  boss_exp_scp3199: 's19_uboss_07_scp3199_flock',
  boss_exp_scp058: 's19_uboss_08_scp058_hive',
  boss_exp_scp939: 's19_uboss_09_scp3008_colossus',
  boss_exp_scarlet_king: 's19_uboss_10_abyss_warden'
};

export const RE_PACKS = {
  pbr: 'pack_re_pbr.json',
  mobsElites: 'pack_re_mobs_elites.json',
  bosses: 'pack_re_bosses.json',
  itemsWeapons: 'pack_re_items_weapons.json',
  vfx: 'pack_re_vfx.json'
};

export const RE_EXTRA_PACKS = {
  zombieSurvival: 'pack_zombie_survival.json',       // #07
  hotdHorror: 'pack_hotd_horror.json',               // #11
  reBiohazard: 'pack_re_biohazard.json',             // #14
  pbrFloorsHorror: 'pack_pbr_floors_horror_wow.json',// #18
  scenesHorror: 'pack_scenes_horror_wow.json',       // #20 scenes
  fpsWeapons: 'pack_fps_weapons_3d.json',            // #20 fps weapons
  lootItems: 'pack_loot_items_3d.json',              // #21 loot items
  horrorProps: 'pack_horror_props_3d.json',          // #26
  horrorFrontFps: 'pack_horror_front_fps_3d.json'    // #27
};

// #20 Secondary weapon card artwork mapping for RE Tab 2
export const RE_WEAPON_CARD_KEYS_20 = {
  sg: 'fps_shotgun_double',
  magnum: 'fps_revolver_magnum',
  flame: 'fps_flamethrower',
  cryo: 'fps_cryo_cannon',
  rail: 'fps_railgun',
  rpg: 'fps_rocket_launcher'
};

// #79: Lazy-loaded Survivors & 3D Escape Puzzle Props (never fetched at bootApp)
export const RE_SURVIVORS_PUZZLES_79_PACK = 'pack_re_survivors_puzzles_3d.json';

// Balanced 3 Raccoon Abyss Survivors (clean display copy, aligned to final #79 artwork)
export const RE_SURVIVOR_SLOTS_79 = [
  {
    id: 're_surv_victor',
    opId: 're_victor',
    name: '維克多・陳',
    badge: 'R.P.D. · 01 / 03',
    roleTag: '平衡型・精準點射',
    title: '維克多・陳（R.P.D. 戰術警官）',
    portraitKey79: 're_hero_victor',
    fallbackImg: 'hero_mtf',
    fallbackUnit: 'u_mtf',
    emblem: '🔦',
    hp: 100,
    primary: '雷射9mm手槍',
    color: '#38bdf8',
    desc: '身穿 R.P.D. 戰術背心與警徽的歷戰警官，手持紅點雷射 9mm 手槍精準控槍、敏捷換彈。\n大招【精準雷射連射】：7秒無限彈藥高暴擊連發！'
  },
  {
    id: 're_surv_elena',
    opId: 're_elena',
    name: '艾蓮娜・羅斯',
    badge: 'S.T.A.R.S. · 02 / 03',
    roleTag: '機動型・近距壓制',
    title: '艾蓮娜・羅斯（S.T.A.R.S. 突擊醫護）',
    portraitKey79: 're_hero_elena',
    fallbackImg: 'hero_sniper',
    fallbackUnit: 'u_sniper',
    emblem: '🩺',
    hp: 105,
    primary: '輕型微衝',
    color: '#4ade80',
    desc: '酒紅皮衣配戰術背帶的 S.T.A.R.S. 突擊醫護，手持全息瞄具輕型微衝高速壓制逼近屍群。\n大招【緊急醫療防線】：回血＋4.5秒防護震退近身喪屍！'
  },
  {
    id: 're_surv_zero',
    opId: 're_zero',
    name: 'ZERO',
    badge: 'U.S.S. · 03 / 03',
    roleTag: '特戰型・消音破甲',
    title: 'ZERO（U.S.S. 隱秘特務）',
    portraitKey79: 're_hero_zero',
    fallbackImg: 'hero_heavy',
    fallbackUnit: 'u_heavy',
    emblem: '☣',
    hp: 100,
    primary: '消音點射步槍',
    color: '#f43f5e',
    desc: '紅鏡防毒面具與暗黑連帽斗篷下的 U.S.S. 隱秘特務，手持消音點射步槍具備貫穿力與高弱點倍率。\n大招【戰術時停鎖定】：震懾全場喪屍＋5.5秒必爆擊！'
  }
];

export const RE_CHAPTER_THEME_KEYS = [
  're_abyss_mansion',
  're_abyss_rpd',
  're_abyss_hospital',
  're_abyss_sewer',
  're_abyss_crypt',
  're_abyss_street',
  're_abyss_lab',
  're_abyss_train'
];

// #79 Exact 7 Transparent Cutout 3D Escape Puzzle Prop Keys (lazy-loaded on RE lobby / puzzle trigger)
export const RE_PUZZLE_KEYS_79 = {
  fusebox: 're_puz_fusebox',
  keypad: 're_puz_keypad',
  key: 're_puz_crest_key',
  fuse: 're_puz_fuse_item',
  valve: 're_puz_valve_wheel',
  typewriter: 're_puz_typewriter_hd',
  ammoLocker: 're_puz_ammo_locker',
  keyCrate: 're_puz_ammo_locker',
  keyItem: 're_puz_crest_key'
};

export const RE_SECTOR_PBR_KEYS = {
  re_abyss_mansion: {
    wall: 're_pbr_05_mansion_ivy_wall',
    wallKeys: ['re_pbr_05_mansion_ivy_wall', 'wall_sec06_mansion_wood'],
    floor: 're_pbr_01_mansion_wood_floor',
    floorAlt18: 'bg_re_mansion_floor',
    floorKeys: ['re_pbr_01_mansion_wood_floor', 'bg_re_mansion_floor', 'floor_sec06_mansion_wood'],
    door: 're_pbr_09_bio_blast_door',
    doorKeys: ['re_pbr_09_bio_blast_door', 'door_site19_blast_gate'],
    ceil: SHARED_PBR_KEYS.ceil,
    ceilKeys: ['ceil_site19_industrial_pipe', 're_pbr_06_lab_bulkhead_wall', 're_pbr_01_mansion_wood_floor'],
    wallTint: 0xd8c3a5,
    floorTint: 0xc8b29b,
    ceilTint: 0x6f5a4a,
    fallbackTheme: 're_mansion',
    bgKey: 'scn_re_mansion_hall',
    bgFallbackKey: 're_pbr_10_bunker_corridor_16x9'
  },
  re_abyss_rpd: {
    wall: 're_pbr_07_prison_bars_wall',
    wallKeys: ['re_pbr_07_prison_bars_wall', 'wall_exp_prison_bars', 'wall_sec06_mansion_wood'],
    floor: 'bg_re_mansion_floor',
    floorAlt18: 'bg_re_mansion_floor',
    floorKeys: ['bg_re_mansion_floor', 're_pbr_01_mansion_wood_floor', 'floor_sec06_mansion_wood'],
    door: 're_pbr_09_bio_blast_door',
    doorKeys: ['re_pbr_09_bio_blast_door', 'door_site19_blast_gate'],
    ceil: SHARED_PBR_KEYS.ceil,
    ceilKeys: ['ceil_site19_industrial_pipe', 're_pbr_06_lab_bulkhead_wall', 're_pbr_01_mansion_wood_floor'],
    wallTint: 0xbac7d4,
    floorTint: 0xd8e2ec,
    ceilTint: 0x6b7c8e,
    fallbackTheme: 're_corridor',
    bgKey: 'scn_re_corridor',
    bgFallbackKey: 're_pbr_10_bunker_corridor_16x9'
  },
  re_abyss_hospital: {
    wall: 'wall_sec03_hospital_tile',
    wallKeys: ['wall_sec03_hospital_tile', 're_pbr_06_lab_bulkhead_wall'],
    floor: 're_pbr_03_hospital_wet_tile',
    floorAlt18: 'bg_horror_hospital',
    floorKeys: ['re_pbr_03_hospital_wet_tile', 'bg_horror_hospital', 'floor_sec03_hospital_tile'],
    door: 're_pbr_09_bio_blast_door',
    doorKeys: ['re_pbr_09_bio_blast_door', 'door_site19_blast_gate'],
    ceil: SHARED_PBR_KEYS.ceil,
    ceilKeys: ['ceil_site19_industrial_pipe', 're_pbr_06_lab_bulkhead_wall', 're_pbr_01_mansion_wood_floor'],
    wallTint: 0xaed0c5,
    floorTint: 0x9ec6ba,
    ceilTint: 0x5c756d,
    fallbackTheme: 'horror_hospital',
    bgKey: 'scn_horror_hospital_ward',
    bgFallbackKey: 're_pbr_10_bunker_corridor_16x9'
  },
  re_abyss_sewer: {
    wall: 're_pbr_08_catacomb_bone_wall',
    wallKeys: ['re_pbr_08_catacomb_bone_wall', 're_pbr_05_mansion_ivy_wall', 'wall_sec04_flesh_catacomb'],
    floor: 're_pbr_04_sewer_cobble',
    floorAlt18: 'bg_plague_graveyard',
    floorKeys: ['re_pbr_04_sewer_cobble', 'bg_plague_graveyard', 'floor_sec04_flesh_basalt'],
    door: 're_pbr_09_bio_blast_door',
    doorKeys: ['re_pbr_09_bio_blast_door', 'door_site19_blast_gate'],
    ceil: SHARED_PBR_KEYS.ceil,
    ceilKeys: ['ceil_site19_industrial_pipe', 're_pbr_06_lab_bulkhead_wall', 're_pbr_01_mansion_wood_floor'],
    wallTint: 0xa3c2a8,
    floorTint: 0x8fa893,
    ceilTint: 0x526356,
    fallbackTheme: 'catacomb_vault',
    bgKey: 'scn_catacomb_vault',
    bgFallbackKey: 're_pbr_10_bunker_corridor_16x9'
  },
  re_abyss_crypt: {
    wall: 're_pbr_08_catacomb_bone_wall',
    wallKeys: ['re_pbr_08_catacomb_bone_wall', 'wall_sec04_flesh_catacomb'],
    floor: 're_pbr_04_sewer_cobble',
    floorAlt18: 'bg_plague_graveyard',
    floorKeys: ['re_pbr_04_sewer_cobble', 'bg_plague_graveyard', 'floor_sec04_flesh_basalt'],
    door: 're_pbr_09_bio_blast_door',
    doorKeys: ['re_pbr_09_bio_blast_door', 'door_site19_blast_gate'],
    ceil: SHARED_PBR_KEYS.ceil,
    ceilKeys: ['ceil_site19_industrial_pipe', 're_pbr_06_lab_bulkhead_wall', 're_pbr_01_mansion_wood_floor'],
    wallTint: 0xc9a9b9,
    floorTint: 0xb299a8,
    ceilTint: 0x624957,
    fallbackTheme: 'catacomb_vault',
    bgKey: 'scn_catacomb_vault',
    bgFallbackKey: 're_pbr_10_bunker_corridor_16x9'
  },
  re_abyss_street: {
    wall: 'wall_sec08_city_ruin_wall',
    wallKeys: ['wall_sec08_city_ruin_wall', 're_pbr_07_prison_bars_wall'],
    floor: 'floor_sec08_city_asphalt',
    floorAlt18: 'bg_plague_graveyard',
    floorKeys: ['floor_sec08_city_asphalt', 're_pbr_04_sewer_cobble', 'bg_plague_graveyard'],
    door: 're_pbr_09_bio_blast_door',
    doorKeys: ['re_pbr_09_bio_blast_door', 'door_site19_blast_gate'],
    ceil: SHARED_PBR_KEYS.ceil,
    ceilKeys: ['ceil_site19_industrial_pipe', 're_pbr_06_lab_bulkhead_wall', 're_pbr_01_mansion_wood_floor'],
    wallTint: 0xc2b2b0,
    floorTint: 0x9fa1a8,
    ceilTint: 0x5c5358,
    fallbackTheme: 'zombie_street',
    bgKey: 'scn_zombie_street',
    bgFallbackKey: 're_pbr_10_bunker_corridor_16x9'
  },
  re_abyss_lab: {
    wall: 're_pbr_06_lab_bulkhead_wall',
    wallKeys: ['re_pbr_06_lab_bulkhead_wall', 'wall_sec03_hospital_tile'],
    floor: 're_pbr_02_lab_steel_grate',
    floorAlt18: 'bg_re_lab_grate',
    floorKeys: ['re_pbr_02_lab_steel_grate', 'bg_re_lab_grate', 'floor_sec02_reactor_plate'],
    door: 're_pbr_09_bio_blast_door',
    doorKeys: ['re_pbr_09_bio_blast_door', 'door_site19_blast_gate'],
    ceil: SHARED_PBR_KEYS.ceil,
    ceilKeys: ['ceil_site19_industrial_pipe', 're_pbr_06_lab_bulkhead_wall', 're_pbr_01_mansion_wood_floor'],
    wallTint: 0xc4b5ca,
    floorTint: 0xaab4c0,
    ceilTint: 0x5c5368,
    fallbackTheme: 'biolab',
    bgKey: 're_pbr_10_bunker_corridor_16x9',
    bgFallbackKey: 're_pbr_10_bunker_corridor_16x9'
  },
  re_abyss_train: {
    wall: 're_pbr_07_prison_bars_wall',
    wallKeys: ['re_pbr_07_prison_bars_wall', 're_pbr_06_lab_bulkhead_wall', 'wall_sec02_reactor_blast'],
    floor: 're_pbr_02_lab_steel_grate',
    floorAlt18: 'bg_re_lab_grate',
    floorKeys: ['re_pbr_02_lab_steel_grate', 'bg_re_lab_grate', 'floor_sec01_steel_grate'],
    door: 're_pbr_09_bio_blast_door',
    doorKeys: ['re_pbr_09_bio_blast_door', 'door_site19_blast_gate'],
    ceil: SHARED_PBR_KEYS.ceil,
    ceilKeys: ['ceil_site19_industrial_pipe', 're_pbr_06_lab_bulkhead_wall', 're_pbr_01_mansion_wood_floor'],
    wallTint: 0xc7a8a4,
    floorTint: 0x9ea5ad,
    ceilTint: 0x5f4e4c,
    fallbackTheme: 'zombie_street',
    bgKey: 're_pbr_10_bunker_corridor_16x9',
    bgFallbackKey: 're_pbr_10_bunker_corridor_16x9'
  }
};

export const RE_VFX_FALLBACK_MAP = {
  vfx_s19_weakpoint_lock: 'vfx_re_biohazard_lock',
  vfx_s19_shield_pulse: 'vfx_re_hex_shield',
  vfx_s19_barrel_blast: 'vfx_re_explosion_burst',
  vfx_s19_lava_eruption: 'vfx_re_tentacle_eruption',
  vfx_s19_tesla_arc: 'vfx_re_lightning_arc',
  vfx_s19_chain_lightning: 'vfx_re_lightning_arc',
  vfx_s19_cryo_mist: 'vfx_re_spore_cloud',
  vfx_s19_plasma_wave: 'vfx_re_blood_nova',
  vfx_s19_beam_laser: 'vfx_re_fire_blast',
  vfx_s19_holy_pillar: 'vfx_re_acid_splash'
};

export const RE_FP_WEAPON_MAP = {
  re_p_9mm: 'fps_re_tactical_9mm',
  re_p_smg: 'fps_re_smg_tactical',
  re_p_burst: 'fps_assault_rifle',
  mg: 'fps_re_smg_tactical',
  sg: 'fps_re_pump_shotgun',
  rifle: 'fps_re_tactical_9mm',
  magnum: 'fps_re_revolver_magnum',
  flame: 'fps_flamethrower',
  cryo: 'fps_cryo_cannon',
  rail: 'fps_railgun',
  rpg: 'fps_rocket_launcher'
};

export const RE_ITEM_MAP = {
  ammo: 'item_re_ammo_9mm_box',
  hp: 'item_re_first_aid_spray',
  herb: 'item_re_herb_green',
  skill: 'item_re_med_capsule',
  grenade: 'item_re_herb_red',
  flash: 'item_re_herb_blue'
};

// =========================================================================
// v12.0 Remote HTMLImageElement Cache (Fixes getReadyRemoteImg ReferenceError)
// =========================================================================
const _remoteImgCache = new Map();

/**
 * Safely registers and decodes a remote/dataUrl image into the shared cache.
 * Zero white-box guarantee: images mark `_failed` on error and only return via getReadyRemoteImg when decoded.
 */
export function ensureRemoteImg(key, dataUrl) {
  if (!key || !dataUrl || typeof dataUrl !== 'string' || typeof Image === 'undefined') {
    return null;
  }
  const existing = _remoteImgCache.get(key);
  if (existing && existing._rawSrc === dataUrl) {
    return existing;
  }
  const im = new Image();
  im.decoding = 'async';
  im._rawSrc = dataUrl;
  im._failed = false;
  im.onload = () => {
    im._failed = !(im.naturalWidth > 0 && im.naturalHeight > 0);
  };
  im.onerror = () => {
    im._failed = true;
  };
  _remoteImgCache.set(key, im);
  im.src = dataUrl;
  return im;
}

export function registerRemotePackImages(assets) {
  if (!assets || typeof assets !== 'object') return 0;
  let count = 0;
  const keys = Object.keys(assets);
  for (let i = 0; i < keys.length; i++) {
    const k = keys[i];
    const v = assets[k];
    if (typeof v === 'string' && v.length > 0) {
      ensureRemoteImg(k, v);
      count++;
    }
  }
  return count;
}

export function getReadyRemoteImg(key) {
  if (!key) return null;
  const im = _remoteImgCache.get(key);
  if (im && !im._failed && im.complete && im.naturalWidth > 0 && im.naturalHeight > 0) {
    return im;
  }
  return null;
}

if (typeof window !== 'undefined') {
  window.getReadyRemoteImg = getReadyRemoteImg;
  window.ensureRemoteImg = ensureRemoteImg;
  window.registerRemotePackImages = registerRemotePackImages;
}

const _lazyTexturePackCache = new Map();

/**
 * Shared deduplicated, fail-safe lazy loader for remote JSON packs.
 * Enforces mobile VRAM safety: max 256x256, anisotropy=1, generateMipmaps=false.
 */
export function loadLazyTexturePack(filename, { wrap = false } = {}) {
  if (!filename) {
    return Promise.resolve({
      ready: false,
      assets: {},
      getTexture: () => Promise.resolve(null),
      getCachedTexture: () => null,
      applyQuality: () => {}
    });
  }
  const cacheKey = `${filename}|${wrap ? 'wrap' : 'clamp'}`;
  if (_lazyTexturePackCache.has(cacheKey)) return _lazyTexturePackCache.get(cacheKey);

  const p = (async () => {
    const assets = await fetchPackJson(filename);
    const texCache = new Map();
    const pending = new Map();
    let currentEco = false;

    const getTexture = (key, repeatX = 1, repeatY = 1) => {
      if (!key || !assets[key]) return Promise.resolve(null);
      const tKey = wrap ? `${key}|${repeatX}|${repeatY}` : key;
      if (texCache.has(tKey)) return Promise.resolve(texCache.get(tKey));
      if (pending.has(tKey)) return pending.get(tKey);
      const req = createTextureFromDataUrl(assets[key], {
        repeatX,
        repeatY,
        wrap,
        isMobile: isMobileDevice(),
        isEco: currentEco,
        maxMobileSize: 256,
        maxDesktopSize: 512
      }).then((tex) => {
        pending.delete(tKey);
        if (tex) texCache.set(tKey, tex);
        return tex;
      });
      pending.set(tKey, req);
      return req;
    };

    const getCachedTexture = (key, repeatX = 1, repeatY = 1) => {
      if (!key) return null;
      const tKey = wrap ? `${key}|${repeatX}|${repeatY}` : key;
      return texCache.get(tKey) || null;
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
      getTexture,
      getCachedTexture,
      applyQuality
    };
  })();

  _lazyTexturePackCache.set(cacheKey, p);
  return p;
}

export function loadSite19BgPack() { return loadLazyTexturePack(S19_EXP_PACKS.bg, { wrap: false }); }
export function loadSite19MobsPack() { return loadLazyTexturePack(S19_EXP_PACKS.mobs, { wrap: false }); }
export function loadSite19ElitesPack() { return loadLazyTexturePack(S19_EXP_PACKS.elites, { wrap: false }); }
export function loadSite19BossesPack() { return loadLazyTexturePack(S19_EXP_PACKS.bosses, { wrap: false }); }
export function loadSite19UbossesPack() { return loadLazyTexturePack(S19_EXP_PACKS.ubosses, { wrap: false }); }

export function loadRePbrPack() { return loadLazyTexturePack(RE_PACKS.pbr, { wrap: true }); }
export function loadReMobsElitesPack() { return loadLazyTexturePack(RE_PACKS.mobsElites, { wrap: false }); }
export function loadReBossesPack() { return loadLazyTexturePack(RE_PACKS.bosses, { wrap: false }); }
export function loadReItemsWeaponsPack() { return loadLazyTexturePack(RE_PACKS.itemsWeapons, { wrap: false }); }
export function loadReVfxPack() { return loadLazyTexturePack(RE_PACKS.vfx, { wrap: false }); }

export function loadZombieSurvivalPack() { return loadLazyTexturePack(RE_EXTRA_PACKS.zombieSurvival, { wrap: false }); }
export function loadHotdHorrorPack() { return loadLazyTexturePack(RE_EXTRA_PACKS.hotdHorror, { wrap: false }); }
export function loadReBiohazardPack() { return loadLazyTexturePack(RE_EXTRA_PACKS.reBiohazard, { wrap: false }); }
export function loadPbrFloorsHorrorPack() { return loadLazyTexturePack(RE_EXTRA_PACKS.pbrFloorsHorror, { wrap: true }); }
export function loadScenesHorrorPack() { return loadLazyTexturePack(RE_EXTRA_PACKS.scenesHorror, { wrap: false }); }
export function loadFpsWeaponsPack() { return loadLazyTexturePack(RE_EXTRA_PACKS.fpsWeapons, { wrap: false }); }
export function loadLootItemsPack() { return loadLazyTexturePack(RE_EXTRA_PACKS.lootItems, { wrap: false }); }
export function loadHorrorPropsPack() { return loadLazyTexturePack(RE_EXTRA_PACKS.horrorProps, { wrap: false }); }
export function loadHorrorFrontFpsPack() { return loadLazyTexturePack(RE_EXTRA_PACKS.horrorFrontFps, { wrap: false }); }
export function loadReSurvivorsPuzzles79Pack() { return loadLazyTexturePack(RE_SURVIVORS_PUZZLES_79_PACK, { wrap: false }); }
