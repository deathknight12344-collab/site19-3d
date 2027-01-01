import './style.css';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { AudioEngine } from './audio.js';
import {
  autoLoadBossGlbs,
  loadBossGlbSafe,
  mountBossGlb,
  updateBossGlbVisual,
  createScp001HolyPillar,
  applyScp001HolyPillarTexture,
  updateScp001HolyPillar,
  createProceduralPbrTextures,
  createSoftEmberTexture,
  createPbrPillarMaterials,
  syncPbrPillarTextures,
  createFramedWarningRing,
  applyPbrQualityProfile,
  resolveModelUrls,
  BOSS_GLB_FILES,
  AVAILABLE_BOSS_GLBS,
  TRIPO_REF_BOSS_MAP,
  TRIPO_REF_ELITE_MAP,
  TRIPO_PROP_KEYS,
  EXP_BOSS_3D_MAP
} from './threeEngine.js';
import {
  isMobileDevice,
  PACK_CACHE_TAG,
  SECTOR_PBR_KEYS,
  SHARED_PBR_KEYS,
  S19_BG_MAP,
  S19_MOB_MAP,
  S19_ELITE_MAP,
  S19_BOSS_MAP,
  S19_UBOSS_MAP,
  RE_SECTOR_PBR_KEYS,
  RE_CHAPTER_THEME_KEYS,
  RE_WEAPON_CARD_KEYS_20,
  RE_PUZZLE_KEYS_79,
  RE_VFX_FALLBACK_MAP,
  RE_FP_WEAPON_MAP,
  RE_ITEM_MAP,
  RE_SURVIVOR_SLOTS_79,
  ensureRemoteImg,
  getReadyRemoteImg,
  registerRemotePackImages,
  applyTextureQuality,
  loadRemotePbrPacks,
  loadRemoteVfxPack,
  loadRemoteBadgesPack,
  loadRemoteTripoRefsPack,
  loadRemoteExpBossesPack,
  loadSite19BgPack,
  loadSite19MobsPack,
  loadSite19ElitesPack,
  loadSite19BossesPack,
  loadSite19UbossesPack,
  loadRePbrPack,
  loadReMobsElitesPack,
  loadReBossesPack,
  loadReItemsWeaponsPack,
  loadReVfxPack,
  loadZombieSurvivalPack,
  loadHotdHorrorPack,
  loadReBiohazardPack,
  loadPbrFloorsHorrorPack,
  loadScenesHorrorPack,
  loadFpsWeaponsPack,
  loadLootItemsPack,
  loadHorrorPropsPack,
  loadHorrorFrontFpsPack,
  RE_SURVIVORS_PUZZLES_79_PACK,
  loadReSurvivorsPuzzles79Pack
} from './packLoader.js';
window.THREE = { ...THREE, GLTFLoader };

let __lastErrMsg = '';
function reportRuntimeError(tag, err) {
  try {
    const raw = (err && (err.message || err.reason || err)) ? String(err.message || err.reason || err) : 'Unknown error';
    const msg = `[${tag}] ${raw}`.replace(/\s+/g, ' ').slice(0, 140);
    if (msg === __lastErrMsg) return;
    __lastErrMsg = msg;
    if (typeof console !== 'undefined' && console.error) console.error(msg, err);
    const banner = typeof document !== 'undefined' ? document.getElementById('debugErrorBanner') : null;
    if (banner) {
      banner.textContent = msg;
      banner.style.display = 'block';
    }
  } catch (_e) {}
}
if (typeof window !== 'undefined') {
  window.addEventListener('error', (ev) => {
    reportRuntimeError('JS', (ev && (ev.error || ev.message)) || 'error');
  });
  window.addEventListener('unhandledrejection', (ev) => {
    reportRuntimeError('Promise', (ev && ev.reason) || 'rejection');
  });
}

// === EMBEDDED 63 TRANSPARENT & HD WEBP ASSETS (SITE-19 v8.1) ===
const GAME_ASSETS = {
  "u_flamethrower": "./assets/u_flamethrower.webp",
  "u_turret": "./assets/u_turret.webp",
  "u_railgun": "./assets/u_railgun.webp",
  "u_o5mech": "./assets/u_o5mech.webp",
  "e_scp053": "./assets/e_scp053.webp",
  "e_scp610": "./assets/e_scp610.webp",
  "e_scp1471": "./assets/e_scp1471.webp",
  "e_scp3000": "./assets/e_scp3000.webp",
  "e_decoy": "./assets/e_decoy.webp",
  "u_researcher": "./assets/u_researcher.webp",
  "u_mtf": "./assets/u_mtf.webp",
  "u_sra": "./assets/u_sra.webp",
  "u_cryo": "./assets/u_cryo.webp",
  "u_heavy": "./assets/u_heavy.webp",
  "u_tesla": "./assets/u_tesla.webp",
  "u_scp999": "./assets/u_scp999.webp",
  "u_sniper": "./assets/u_sniper.webp",
  "u_sweeper": "./assets/u_sweeper.webp",
  "e_infected": "./assets/e_infected.webp",
  "e_scp0492": "./assets/e_scp0492.webp",
  "e_scp939": "./assets/e_scp939.webp",
  "e_scp173": "./assets/e_scp173.webp",
  "e_scp049": "./assets/e_scp049.webp",
  "e_scp096": "./assets/e_scp096.webp",
  "e_scp106": "./assets/e_scp106.webp",
  "e_scp076": "./assets/e_scp076.webp",
  "e_scp682": "./assets/e_scp682.webp",
  "e_scp096_rage": "./assets/e_scp096_rage.webp",
  "bg_site19": "./assets/bg_site19.webp",
  "e_scp035": "./assets/e_scp035.webp",
  "e_scp3199": "./assets/e_scp3199.webp",
  "e_scp457": "./assets/e_scp457.webp",
  "e_scp966": "./assets/e_scp966.webp",
  "e_scp058": "./assets/e_scp058.webp",
  "e_scp1048": "./assets/e_scp1048.webp",
  "e_scp079": "./assets/e_scp079.webp",
  "e_scp3008": "./assets/e_scp3008.webp",
  "e_scp2521": "./assets/e_scp2521.webp",
  "e_scp001": "./assets/e_scp001.webp",
  "u_warhead": "./assets/u_warhead.webp",
  "bg_corridor": "./assets/bg_corridor.webp",
  "bg_reactor": "./assets/bg_reactor.webp",
  "bg_biolab": "./assets/bg_biolab.webp",
  "bg_underwater": "./assets/bg_underwater.webp",
  "bg_helipad": "./assets/bg_helipad.webp",
  "hero_heavy": "./assets/hero_heavy.webp",
  "hero_mtf": "./assets/hero_mtf.webp",
  "hero_sniper": "./assets/hero_sniper.webp",
  "fp_mg": "./assets/fp_mg.webp",
  "fp_sg": "./assets/fp_sg.webp",
  "fp_rail": "./assets/fp_rail.webp",
  "fp_rpg": "./assets/fp_rpg.webp",
  "fp_flame": "./assets/fp_flame.webp",
  "fp_cryo": "./assets/fp_cryo.webp",
  "bg_flesh": "./assets/bg_flesh.webp",
  "bg_armory": "./assets/bg_armory.webp",
  "bg_sra_core": "./assets/bg_sra_core.webp",
  "boss_610_colossus": "./assets/boss_610_colossus.webp",
  "boss_682_dmg": "./assets/boss_682_dmg.webp",
  "boss_610_dmg": "./assets/boss_610_dmg.webp",
  "boss_3000_dmg": "./assets/boss_3000_dmg.webp",
  "boss_001_dmg": "./assets/boss_001_dmg.webp",
  "e_scp939_alpha": "./assets/e_scp939_alpha.webp",
  "icon_sg": "./assets/icon_sg.webp",
  "icon_rail": "./assets/icon_rail.webp",
  "icon_flame": "./assets/icon_flame.webp",
  "icon_cryo": "./assets/icon_cryo.webp",
  "icon_rpg": "./assets/icon_rpg.webp",
  "prop_barrel": "./assets/prop_barrel.webp",
  "fp_rifle": "./assets/fp_rifle.webp",
  "fp_magnum": "./assets/fp_magnum.webp",
  "icon_magnum": "./assets/icon_magnum.webp",
  "item_ammo_crate": "./assets/item_ammo_crate.webp",
  "item_medkit": "./assets/item_medkit.webp",
  "item_energy_cell": "./assets/item_energy_cell.webp",
  "item_grenade_he": "./assets/item_grenade_he.webp",
  "item_flashbang": "./assets/item_flashbang.webp",
  "vfx_fire_explosion": "./assets/vfx_fire_explosion.webp",
  "vfx_acid_splash": "./assets/vfx_acid_splash.webp",
  "vfx_ice_shatter": "./assets/vfx_ice_shatter.webp",
  "vfx_crit_slash": "./assets/vfx_crit_slash.webp",
  "vfx_rail_beam": "./assets/vfx_rail_beam.webp",
  "vfx_muzzle_flash": "./assets/vfx_muzzle_flash.webp",
  "vfx_boss_weakpoint": "./assets/vfx_boss_weakpoint.webp",
  "bg_re_corridor": "./assets/bg_re_corridor.webp",
  "bg_horror_hospital": "./assets/bg_horror_hospital.webp",
  "bg_catacomb_vault": "./assets/bg_catacomb_vault.webp",
  "bg_re_mansion": "./assets/bg_re_mansion.webp",
  "bg_zombie_street": "./assets/bg_zombie_street.webp"
};


(function () {
  'use strict';

  const IMG = {};
  const priorityHeroKeys = ['hero_mtf', 'hero_heavy', 'hero_sniper'];
  const assetKeys = Object.keys(GAME_ASSETS).sort((a, b) => {
    const ai = priorityHeroKeys.indexOf(a);
    const bi = priorityHeroKeys.indexOf(b);
    if (ai !== -1 && bi !== -1) return ai - bi;
    if (ai !== -1) return -1;
    if (bi !== -1) return 1;
    return 0;
  });
  for (let i = 0; i < assetKeys.length; i++) {
    const k = assetKeys[i];
    const im = new Image();
    if (priorityHeroKeys.includes(k)) im.fetchPriority = 'high';
    im.src = GAME_ASSETS[k];
    IMG[k] = im;
  }

  document.getElementById('opMtfImg').src = GAME_ASSETS.hero_mtf || GAME_ASSETS.u_mtf || '';
  document.getElementById('opHeavyImg').src = GAME_ASSETS.hero_heavy || GAME_ASSETS.u_heavy || '';
  document.getElementById('opSniperImg').src = GAME_ASSETS.hero_sniper || GAME_ASSETS.u_sniper || '';
  document.getElementById('iconSgImg').src    = GAME_ASSETS.icon_sg || '';
  document.getElementById('iconRailImg').src  = GAME_ASSETS.icon_rail || '';
  document.getElementById('iconFlameImg').src = GAME_ASSETS.icon_flame || '';
  document.getElementById('iconCryoImg').src  = GAME_ASSETS.icon_cryo || '';
  document.getElementById('iconRpgImg').src   = GAME_ASSETS.icon_rpg || '';
  const _magImg = document.getElementById('iconMagnumImg');
  if (_magImg) _magImg.src = GAME_ASSETS.icon_magnum || GAME_ASSETS.fp_magnum || '';
  const _reIconMap = {
    reIconSgImg: GAME_ASSETS.icon_sg,
    reIconMagnumImg: GAME_ASSETS.icon_magnum || GAME_ASSETS.fp_magnum,
    reIconFlameImg: GAME_ASSETS.icon_flame,
    reIconCryoImg: GAME_ASSETS.icon_cryo,
    reIconRailImg: GAME_ASSETS.icon_rail,
    reIconRpgImg: GAME_ASSETS.icon_rpg
  };
  Object.keys(_reIconMap).forEach((elId) => {
    const el = document.getElementById(elId);
    if (el) el.src = _reIconMap[elId] || '';
  });

  // ---------- 3 Foundation Operators (Class-Bound Large-Mag Primary Weapons!) ----------
  const OPERATORS = {
    mtf:       { id: 'mtf',       name: '九尾狐隊長',   sprite: 'u_mtf',    primary: 'p_autosg',   maxHp: 105, reloadMult: 0.78, hsMult: 2.2,  skillName: '超載光束',     skillSprite: 'u_mtf',    color: '#38bdf8' },
    heavy:     { id: 'heavy',     name: '重裝火神',     sprite: 'u_heavy',  primary: 'p_mg',       maxHp: 130, reloadMult: 0.95, hsMult: 2.1,  skillName: 'O5 機甲掃蕩',  skillSprite: 'u_o5mech', color: '#fb923c' },
    sniper:    { id: 'sniper',    name: '幽靈狙擊手',   sprite: 'u_sniper', primary: 'p_pulse',    maxHp: 95,  reloadMult: 0.88, hsMult: 2.8,  skillName: 'SRA 時停錨',   skillSprite: 'u_sra',    color: '#a855f7' },
    // v12.1 Raccoon Abyss Balanced 3 Survivors
    re_victor: { id: 're_victor', name: '維克多・陳',   sprite: 'u_mtf',    primary: 're_p_9mm',   maxHp: 100, reloadMult: 0.85, hsMult: 2.45, skillName: '精準雷射連射', skillSprite: 'u_mtf',    color: '#38bdf8' },
    re_elena:  { id: 're_elena',  name: '艾蓮娜・羅斯', sprite: 'u_sniper', primary: 're_p_smg',   maxHp: 105, reloadMult: 0.88, hsMult: 2.15, skillName: '緊急醫療防線', skillSprite: 'u_sniper', color: '#4ade80' },
    re_zero:   { id: 're_zero',   name: 'ZERO',         sprite: 'u_heavy',  primary: 're_p_burst', maxHp: 100, reloadMult: 0.84, hsMult: 2.60, skillName: '戰術時停鎖定', skillSprite: 'u_sra',    color: '#f43f5e' }
  };

  // ---------- 3 Class Primary Weapons + 3 RE Primary Weapons + 6 Limited Secondary Weapons ----------
  const WEAPONS = {
    p_mg:       { id: 'p_mg',       name: '彈鼓機槍',     mag: 120, dmg: 24,  radius: 26,  reload: 1.35, fireRate: 0.075, isPrimary: true,  color: '#fb923c', fpStyle: 'mg' },
    p_autosg:   { id: 'p_autosg',   name: '連散衝鋒',     mag: 28,  dmg: 44,  radius: 86,  reload: 1.05, fireRate: 0.22,  isPrimary: true,  color: '#38bdf8', fpStyle: 'sg', aoe: true },
    p_pulse:    { id: 'p_pulse',    name: '穿甲步槍',     mag: 48,  dmg: 62,  radius: 30,  reload: 1.15, fireRate: 0.19,  isPrimary: true,  color: '#a855f7', fpStyle: 'rifle', pierce: true, maxPierce: 2 },
    // v12.1 Raccoon Abyss Survivor Primary Weapons
    re_p_9mm:   { id: 're_p_9mm',   name: '雷射9mm手槍',  mag: 18,  dmg: 30,  radius: 32,  reload: 0.95, fireRate: 0.17,  isPrimary: true,  color: '#38bdf8', fpStyle: 'rifle', reFpKey: 'fps_re_tactical_9mm' },
    re_p_smg:   { id: 're_p_smg',   name: '輕型微衝',     mag: 36,  dmg: 19,  radius: 42,  reload: 1.05, fireRate: 0.095, isPrimary: true,  color: '#4ade80', fpStyle: 'mg',    reFpKey: 'fps_re_smg_tactical' },
    re_p_burst: { id: 're_p_burst', name: '消音點射步槍', mag: 27,  dmg: 36,  radius: 34,  reload: 1.00, fireRate: 0.16,  isPrimary: true,  color: '#f43f5e', fpStyle: 'rifle', reFpKey: 'fps_re_tactical_9mm', pierce: true, maxPierce: 2 },
    // Secondary Weapons (Choose 2 in Loadout!)
    sg:       { id: 'sg',       name: '散彈槍',   dmg: 74,  radius: 128, fireRate: 0.34, isPrimary: false, color: '#fb923c', startAmmo: 10, ammoDrop: 4, fpStyle: 'sg', aoe: true },
    rail:     { id: 'rail',     name: '磁軌砲',   dmg: 185, radius: 42,  fireRate: 0.42, isPrimary: false, color: '#22d3ee', startAmmo: 5,  ammoDrop: 2, fpStyle: 'rail', pierce: true },
    flame:    { id: 'flame',    name: '火焰噴射', dmg: 38,  radius: 112, fireRate: 0.13, isPrimary: false, color: '#f97316', startAmmo: 16, ammoDrop: 6, fpStyle: 'flame', burn: true, aoe: true },
    cryo:     { id: 'cryo',     name: '冷凍砲',   dmg: 54,  radius: 138, fireRate: 0.38, isPrimary: false, color: '#67e8f9', startAmmo: 6,  ammoDrop: 3, fpStyle: 'cryo', freeze: true, aoe: true },
    rpg:      { id: 'rpg',      name: '高爆火箭', dmg: 260, radius: 195, fireRate: 0.55, isPrimary: false, color: '#f43f5e', startAmmo: 4,  ammoDrop: 1, fpStyle: 'rpg', blast: true, aoe: true },
    magnum:   { id: 'magnum',   name: '麥格農左輪', dmg: 148, radius: 38,  fireRate: 0.35, isPrimary: false, color: '#facc15', startAmmo: 12, ammoDrop: 5, fpStyle: 'magnum', magnumCrit: 1.45, heavy: true }
  };

  // ---------- 4-Tier SCP Bestiary (common / elite / epic / boss) ----------
  const TIER_META = {
    common: { label: '一般', color: '#94a3b8', border: 'rgba(148,163,184,0.4)' },
    elite:  { label: '菁英', color: '#fbbf24', border: '#fbbf24' },
    epic:   { label: '史詩', color: '#e879f9', border: '#e879f9' },
    boss:   { label: '魔王', color: '#f43f5e', border: '#f43f5e' }
  };

  const SCP_DEFS = {
    // v8.7 Boosted Horde & Strength! Common Horde (HP +25%, Speed +12%, Dmg +20%)
    e_infected: { tier: 'common', name: '感染體', hp: 48, spd: 0.092, dmg: 10, score: 90, size: 0.94, sway: 0.038, ability: 'none' },
    e_scp0492:  { tier: 'common', name: 'SCP-049-2', hp: 56, spd: 0.096, dmg: 11, score: 105, size: 0.96, sway: 0.042, ability: 'none' },
    e_scp3008:  { tier: 'common', name: 'SCP-3008 員工', hp: 64, spd: 0.086, dmg: 12, score: 120, size: 1.0, sway: 0.028, ability: 'none' },
    e_scp1048:  { tier: 'common', name: 'SCP-1048 泰迪', hp: 46, spd: 0.116, dmg: 9, score: 120, size: 0.82, sway: 0.065, ability: 'none' },
    e_scp053:   { tier: 'common', name: 'SCP-053 小女孩', hp: 54, spd: 0.114, dmg: 11, score: 130, size: 0.84, sway: 0.06, ability: 'none' },
    e_decoy:    { tier: 'common', name: '幻影誘餌', hp: 24, spd: 0.106, dmg: 5, score: 60, size: 0.90, sway: 0.065, ability: 'decoyUnit' },
    // Elite (HP +30%: 315 ~ 425, Speed +10%, Dmg +22%)
    e_scp035:   { tier: 'elite', name: 'SCP-035 面具', hp: 315, spd: 0.073, dmg: 16, score: 380, size: 1.12, sway: 0.045, ability: 'none' },
    e_scp939:   { tier: 'elite', name: 'SCP-939 千喉獸', hp: 360, spd: 0.090, dmg: 17, score: 420, size: 1.16, sway: 0.085, ability: 'zig' },
    e_scp3199:  { tier: 'elite', name: 'SCP-3199 人類駁斥', hp: 385, spd: 0.088, dmg: 17, score: 440, size: 1.15, sway: 0.08, ability: 'zig' },
    e_scp058:   { tier: 'elite', name: 'SCP-058 黑暗之心', hp: 405, spd: 0.096, dmg: 18, score: 460, size: 1.08, sway: 0.085, ability: 'zig' },
    e_scp173:   { tier: 'elite', name: 'SCP-173 雕塑', hp: 425, spd: 0.034, dmg: 22, score: 520, size: 1.16, sway: 0.0, ability: 'blink' },
    e_scp1471:  { tier: 'elite', name: 'SCP-1471 MalO', hp: 345, spd: 0.084, dmg: 17, score: 430, size: 1.12, sway: 0.065, ability: 'phase' },
    e_scp966:   { tier: 'elite', name: 'SCP-966 睡夢殺手', hp: 335, spd: 0.088, dmg: 16, score: 430, size: 1.10, sway: 0.07, ability: 'phase' },
    e_scp079:   { tier: 'elite', name: 'SCP-079 舊AI', hp: 380, spd: 0.062, dmg: 15, score: 480, size: 1.08, sway: 0.032, ability: 'decoy' },
    // Epic (HP +32%: 980 ~ 1260, Speed +10%, Dmg +22%)
    e_scp096:   { tier: 'epic', name: 'SCP-096 羞澀的人', hp: 1030, spd: 0.056, dmg: 24, score: 1100, size: 1.38, sway: 0.022, ability: 'rage' },
    e_scp049:   { tier: 'epic', name: 'SCP-049 疫醫', hp: 1000, spd: 0.058, dmg: 19, score: 1080, size: 1.36, sway: 0.028, ability: 'summon' },
    e_scp106:   { tier: 'epic', name: 'SCP-106 恐怖老人', hp: 1080, spd: 0.064, dmg: 21, score: 1150, size: 1.35, sway: 0.045, ability: 'phase' },
    e_scp2521:  { tier: 'epic', name: 'SCP-2521', hp: 980, spd: 0.075, dmg: 20, score: 1050, size: 1.34, sway: 0.055, ability: 'phase' },
    e_scp457:   { tier: 'epic', name: 'SCP-457 燃燒人', hp: 1180, spd: 0.064, dmg: 21, score: 1220, size: 1.42, sway: 0.035, ability: 'none' },
    e_scp610:   { tier: 'epic', name: 'SCP-610 憎惡血肉', hp: 1260, spd: 0.060, dmg: 22, score: 1300, size: 1.46, sway: 0.035, ability: 'none' },
    e_scp076:       { tier: 'epic', name: 'SCP-076 亞伯', hp: 1160, spd: 0.088, dmg: 23, score: 1380, size: 1.38, sway: 0.08, ability: 'zig', counterLabel: '暗影飛刃', counterColor: '#f43f5e' },
    e_scp939_alpha: { tier: 'epic', name: 'SCP-939 深紅毒霧領主', hp: 1110, spd: 0.082, dmg: 22, score: 1350, size: 1.44, sway: 0.075, ability: 'zig', counterLabel: '深紅酸霧彈', counterColor: '#84cc16' },
    // 4 Colossal Bosses (HP +35%, Ring HP +25%, Dmg +25%)
    e_scp682:      { tier: 'boss', name: '巨型魔王 · SCP-682 不滅孽蜥', hp: 2650, spd: 0.024, dmg: 27, score: 4200, size: 2.38, sway: 0.045, ability: 'boss', dmgSprite: 'boss_682_dmg', breakText: '裝甲骨板碎裂！', ringHp: 165, ringTime: 3.4, throwLabel: '防爆鐵門', throwColor: '#f59e0b', bullseyeLabel: '巨顎核心' },
    e_scp610_boss: { tier: 'boss', name: '血肉巨獸 · SCP-610 血肉巨像', spriteKey: 'boss_610_colossus', hp: 3200, spd: 0.022, dmg: 30, score: 5400, size: 2.46, sway: 0.05, ability: 'boss', dmgSprite: 'boss_610_dmg', breakText: '血肉腫瘤核心炸裂！', ringHp: 185, ringTime: 3.3, throwLabel: '腐蝕血肉球', throwColor: '#ef4444', bullseyeLabel: '血肉腫瘤核' },
    e_scp3000:     { tier: 'boss', name: '深海魔王 · SCP-3000 阿難陀舍沙', hp: 3750, spd: 0.021, dmg: 31, score: 6800, size: 2.52, sway: 0.075, ability: 'boss', dmgSprite: 'boss_3000_dmg', breakText: '深淵巨顎重創！', ringHp: 195, ringTime: 3.2, throwLabel: '深淵精神球', throwColor: '#a855f7', bullseyeLabel: '深淵咽喉' },
    e_scp001:      { tier: 'boss', name: '終極巨獸 · SCP-001 守門人', hp: 4800, spd: 0.019, dmg: 34, score: 10800, size: 2.65, sway: 0.055, ability: 'boss', dmgSprite: 'boss_001_dmg', breakText: '熾翼聖鎧崩解！', ringHp: 225, ringTime: 3.0, throwLabel: '烈焰聖劍波', throwColor: '#fb7185', bullseyeLabel: '熾翼聖核' },
    // v9.9 #58 Expansion 10 Bosses for Abyss Boss Rush (on-demand lazy pack + local standee fallback)
    boss_exp_scp939:       { tier: 'boss', name: '深淵魔王 1 · SCP-939 深紅獵首', spriteKey: 'e_scp939_alpha', expRefKey: 'tripo_boss_scp939', hp: 2300, spd: 0.025, dmg: 24, score: 4000, size: 2.34, sway: 0.068, ability: 'boss', breakText: '獵首聲囊破裂！', ringHp: 150, ringTime: 3.4, throwLabel: '擬聲血刃波', throwColor: '#ef4444', bullseyeLabel: '深紅咽喉核' },
    boss_exp_scp106:       { tier: 'boss', name: '深淵魔王 2 · SCP-106 腐蝕君主', spriteKey: 'e_scp106', expRefKey: 'tripo_boss_scp106', hp: 2600, spd: 0.021, dmg: 26, score: 4500, size: 2.38, sway: 0.052, ability: 'boss', breakText: '口袋空間裂開！', ringHp: 160, ringTime: 3.3, throwLabel: '腐蝕黑泥彈', throwColor: '#a855f7', bullseyeLabel: '腐蝕核心' },
    boss_exp_scp076:       { tier: 'boss', name: '深淵魔王 3 · SCP-076 猩紅戰神', spriteKey: 'e_scp076', expRefKey: 'tripo_boss_scp076', hp: 2900, spd: 0.026, dmg: 28, score: 5000, size: 2.40, sway: 0.072, ability: 'boss', breakText: '黑曜巨刃崩毀！', ringHp: 170, ringTime: 3.1, throwLabel: '猩紅斬波', throwColor: '#f43f5e', bullseyeLabel: '戰意紋章' },
    boss_exp_scp035:       { tier: 'boss', name: '深淵魔王 4 · SCP-035 劇院災厄', spriteKey: 'e_scp035', expRefKey: 'tripo_boss_scp035', hp: 3100, spd: 0.022, dmg: 27, score: 5400, size: 2.36, sway: 0.058, ability: 'boss', breakText: '悲喜面具龜裂！', ringHp: 175, ringTime: 3.2, throwLabel: '酸液悲鳴球', throwColor: '#84cc16', bullseyeLabel: '假面雙瞳' },
    boss_exp_scp079:       { tier: 'boss', name: '深淵魔王 5 · SCP-079 終端機甲', spriteKey: 'e_scp079', expRefKey: 'tripo_boss_scp079_mech', hp: 3400, spd: 0.020, dmg: 29, score: 6000, size: 2.46, sway: 0.042, ability: 'boss', breakText: '主機甲電源過載！', ringHp: 185, ringTime: 3.1, throwLabel: '電磁脈衝彈', throwColor: '#38bdf8', bullseyeLabel: '機甲演算核' },
    boss_exp_scp2845:      { tier: 'boss', name: '深淵魔王 6 · SCP-2845 牡鹿使徒', spriteKey: 'e_scp3000', expRefKey: 'tripo_boss_scp2845', hp: 3700, spd: 0.020, dmg: 30, score: 6600, size: 2.50, sway: 0.050, ability: 'boss', breakText: '元素環冕瓦解！', ringHp: 195, ringTime: 3.0, throwLabel: '物質轉化球', throwColor: '#22d3ee', bullseyeLabel: '神性鹿角核' },
    boss_exp_scp4975:      { tier: 'boss', name: '深淵魔王 7 · SCP-4975 終焉巨禽', spriteKey: 'e_scp096_rage', expRefKey: 'tripo_boss_scp4975', hp: 4000, spd: 0.024, dmg: 31, score: 7200, size: 2.48, sway: 0.075, ability: 'boss', breakText: '終焉骨翼折斷！', ringHp: 200, ringTime: 2.9, throwLabel: '滴答音爆羽', throwColor: '#f59e0b', bullseyeLabel: '頸鐘弱點' },
    boss_exp_scp3199:      { tier: 'boss', name: '深淵魔王 8 · SCP-3199 母巢暴君', spriteKey: 'e_scp3199', expRefKey: 'tripo_boss_scp3199', hp: 4300, spd: 0.023, dmg: 32, score: 7800, size: 2.52, sway: 0.062, ability: 'boss', breakText: '母巢腺體爆碎！', ringHp: 210, ringTime: 2.9, throwLabel: '酸性卵囊', throwColor: '#facc15', bullseyeLabel: '母巢核心' },
    boss_exp_scp058:       { tier: 'boss', name: '深淵魔王 9 · SCP-058 黑暗之心', spriteKey: 'e_scp058', expRefKey: 'tripo_boss_scp058', hp: 4700, spd: 0.024, dmg: 34, score: 8800, size: 2.54, sway: 0.066, ability: 'boss', breakText: '心室裝甲撕裂！', ringHp: 220, ringTime: 2.8, throwLabel: '黑血觸鬚波', throwColor: '#fb7185', bullseyeLabel: '跳動心核' },
    boss_exp_scarlet_king: { tier: 'boss', name: '深淵終極 · 深紅之王', spriteKey: 'e_scp001', expRefKey: 'tripo_boss_scarlet_king', hp: 5600, spd: 0.020, dmg: 36, score: 12800, size: 2.68, sway: 0.055, ability: 'boss', breakText: '七重封印王冠崩裂！', ringHp: 240, ringTime: 2.7, throwLabel: '深紅終末波', throwColor: '#e11d48', bullseyeLabel: '深紅王冠核', dualBullseye: true },
    // v11.0 Raccoon Abyss (Resident Evil 15-Stage) Mobs, Elites & 8 Bosses (lazy pack + local fallback)
    re_mob_hospital_patient:   { tier: 'common', name: '醫院病患喪屍', spriteKey: 'e_infected', packSource: 're_mob', packRefKey: 're_mob_hospital_patient', hp: 52, spd: 0.094, dmg: 10, score: 95, size: 0.94, sway: 0.04, ability: 'none' },
    re_mob_mansion_noble:      { tier: 'common', name: '洋館貴族感染者', spriteKey: 'e_scp0492', packSource: 're_mob', packRefKey: 're_mob_mansion_noble', hp: 58, spd: 0.096, dmg: 11, score: 110, size: 0.96, sway: 0.042, ability: 'none' },
    re_mob_hive_trooper:       { tier: 'common', name: '蜂巢突擊兵屍體', spriteKey: 'e_scp3008', packSource: 're_mob', packRefKey: 're_mob_hive_trooper', hp: 66, spd: 0.092, dmg: 12, score: 125, size: 1.0, sway: 0.032, ability: 'none' },
    re_mob_train_swarm:        { tier: 'common', name: '列車寄生蟲群', spriteKey: 'e_scp1048', packSource: 're_mob', packRefKey: 're_mob_train_swarm', hp: 48, spd: 0.118, dmg: 10, score: 120, size: 0.84, sway: 0.068, ability: 'none' },
    re_mob_sewer_leechman:     { tier: 'common', name: '下水道水蛭人', spriteKey: 'e_scp053', packSource: 're_mob', packRefKey: 're_mob_sewer_leechman', hp: 62, spd: 0.102, dmg: 12, score: 130, size: 0.92, sway: 0.056, ability: 'none' },
    re_mob_ivy_plant:          { tier: 'common', name: '常春藤植物屍', spriteKey: 'e_scp0492', packSource: 're_mob', packRefKey: 're_mob_ivy_plant', hp: 60, spd: 0.088, dmg: 12, score: 125, size: 0.98, sway: 0.045, ability: 'none' },
    re_mob_subway_spark:       { tier: 'common', name: '電弧畸變體', spriteKey: 'e_infected', packSource: 're_mob', packRefKey: 're_mob_subway_spark', hp: 56, spd: 0.108, dmg: 11, score: 125, size: 0.95, sway: 0.055, ability: 'none' },
    re_mob_riot_shield_zmb:    { tier: 'elite', name: '鎮暴盾喪屍', spriteKey: 'e_scp035', packSource: 're_mob', packRefKey: 're_mob_riot_shield_zmb', hp: 340, spd: 0.072, dmg: 17, score: 420, size: 1.14, sway: 0.036, ability: 'none', counterLabel: '防暴衝撞波', counterColor: '#f59e0b' },
    re_mob_crypt_armor:        { tier: 'elite', name: '地窖重甲寄生兵', spriteKey: 'e_scp173', packSource: 're_mob', packRefKey: 're_mob_crypt_armor', hp: 410, spd: 0.068, dmg: 19, score: 480, size: 1.18, sway: 0.025, ability: 'blink', counterLabel: '重錘震波', counterColor: '#fbbf24' },
    re_mob_hive_hunter_beta:   { tier: 'elite', name: '獵殺者 Beta', spriteKey: 'e_scp939', packSource: 're_mob', packRefKey: 're_mob_hive_hunter_beta', hp: 375, spd: 0.094, dmg: 18, score: 450, size: 1.16, sway: 0.085, ability: 'zig', counterLabel: '利爪飛刃', counterColor: '#22c55e' },
    re_elite_mutated_doctor:   { tier: 'epic', name: '異變外科醫師', spriteKey: 'e_scp049', packSource: 're_mob', packRefKey: 're_elite_mutated_doctor', hp: 1020, spd: 0.060, dmg: 20, score: 1120, size: 1.38, sway: 0.03, ability: 'summon', counterLabel: '病毒針筒', counterColor: '#4ade80' },
    re_elite_parasite_knight:  { tier: 'epic', name: '寄生體騎士', spriteKey: 'e_scp076', packSource: 're_mob', packRefKey: 're_elite_parasite_knight', hp: 1150, spd: 0.084, dmg: 23, score: 1340, size: 1.42, sway: 0.072, ability: 'zig', counterLabel: '觸鬚斬波', counterColor: '#f43f5e' },
    // 8 Raccoon Abyss Bosses (pack_re_bosses.json)
    re_boss_01_cerberus_alpha: { tier: 'boss', name: '地獄犬王 · 地獄三頭首領', spriteKey: 'e_scp939_alpha', packSource: 're_boss', packRefKey: 're_boss_01_cerberus_alpha', hp: 2350, spd: 0.028, dmg: 24, score: 4100, size: 2.34, sway: 0.075, ability: 'boss', breakText: '犬王顎甲粉碎！', ringHp: 145, ringTime: 3.4, throwLabel: '撕裂血牙波', throwColor: '#ef4444', bullseyeLabel: '血瞳核心' },
    re_boss_05_acid_broodmother:{ tier: 'boss', name: '腐蝕母巢 · 酸液蛛后', spriteKey: 'e_scp610', packSource: 're_boss', packRefKey: 're_boss_05_acid_broodmother', hp: 2750, spd: 0.023, dmg: 26, score: 4800, size: 2.40, sway: 0.06, ability: 'boss', breakText: '酸囊卵腺破裂！', ringHp: 160, ringTime: 3.3, throwLabel: '強酸孢子球', throwColor: '#84cc16', bullseyeLabel: '腐蝕酸囊核' },
    re_boss_07_alpha_licker:   { tier: 'boss', name: '深紅異變 · 究極舔食者', spriteKey: 'e_scp096_rage', packSource: 're_boss', packRefKey: 're_boss_07_alpha_licker', hp: 3100, spd: 0.029, dmg: 28, score: 5400, size: 2.38, sway: 0.08, ability: 'boss', breakText: '外露腦核重創！', ringHp: 170, ringTime: 3.2, throwLabel: '血舌鞭擊波', throwColor: '#f43f5e', bullseyeLabel: '外露腦核' },
    re_boss_10_sewer_gator:    { tier: 'boss', name: '暗渠巨顎 · 下水道巨鱷', spriteKey: 'e_scp682', packSource: 're_boss', packRefKey: 're_boss_10_sewer_gator', hp: 3500, spd: 0.022, dmg: 30, score: 6200, size: 2.48, sway: 0.055, ability: 'boss', breakText: '巨顎鱗甲撕裂！', ringHp: 185, ringTime: 3.1, throwLabel: '濁水衝擊浪', throwColor: '#22c55e', bullseyeLabel: '巨鱷咽喉核' },
    re_boss_12_winged_gargoyle:{ tier: 'boss', name: '地窖魔翼 · 石像鬼暴君', spriteKey: 'e_scp3000', packSource: 're_boss', packRefKey: 're_boss_12_winged_gargoyle', hp: 3850, spd: 0.024, dmg: 31, score: 7000, size: 2.50, sway: 0.068, ability: 'boss', breakText: '魔翼骨甲崩碎！', ringHp: 195, ringTime: 3.0, throwLabel: '腐化羽刃', throwColor: '#a855f7', bullseyeLabel: '胸骨魔核' },
    re_boss_13_nemesis_p2:     { tier: 'boss', name: '追跡者 P2 · 觸鬚狂暴態', spriteKey: 'boss_610_colossus', packSource: 're_boss', packRefKey: 're_boss_13_nemesis_p2', hp: 4250, spd: 0.025, dmg: 33, score: 8200, size: 2.56, sway: 0.058, ability: 'boss', breakText: '生化心臟拘束衣爆裂！', ringHp: 210, ringTime: 2.9, throwLabel: '火箭觸鬚轟擊', throwColor: '#f97316', bullseyeLabel: '胸前寄生心核' },
    re_boss_14_super_tyrant:   { tier: 'boss', name: '超級暴君 · 解放完全體', spriteKey: 'e_scp076', packSource: 're_boss', packRefKey: 're_boss_14_super_tyrant', hp: 4650, spd: 0.027, dmg: 34, score: 9400, size: 2.58, sway: 0.062, ability: 'boss', breakText: '暴君強化心核碎裂！', ringHp: 220, ringTime: 2.8, throwLabel: '裂地巨爪波', throwColor: '#ef4444', bullseyeLabel: '外露暴君心核' },
    re_boss_15_omega_bioweapon:{ tier: 'boss', name: '拉昆終核 · OMEGA 生化巨獸', spriteKey: 'e_scp001', packSource: 're_boss', packRefKey: 're_boss_15_omega_bioweapon', hp: 5500, spd: 0.021, dmg: 36, score: 13500, size: 2.68, sway: 0.055, ability: 'boss', breakText: 'OMEGA 雙核心崩解！', ringHp: 235, ringTime: 2.7, throwLabel: '自毀熔漿彈', throwColor: '#4ade80', bullseyeLabel: 'OMEGA 雙核', dualBullseye: true },
    // v12.0 Extra RE Species from #07 pack_zombie_survival / #11 pack_hotd_horror / #14 pack_re_biohazard / #27 pack_horror_front_fps_3d
    zmb_walker:            { tier: 'common', name: '行屍走肉', spriteKey: 'e_infected', packSource: 're_07', packRefKey: 'zmb_walker', hp: 50, spd: 0.090, dmg: 10, score: 95, size: 0.94, sway: 0.04, ability: 'none' },
    zmb_runner:            { tier: 'common', name: '狂奔喪屍', spriteKey: 'e_scp053', packSource: 're_07', packRefKey: 'zmb_runner', hp: 46, spd: 0.122, dmg: 11, score: 115, size: 0.90, sway: 0.065, ability: 'none' },
    zmb_hazmat:            { tier: 'common', name: '防護服屍體', spriteKey: 'e_infected', packSource: 're_07', packRefKey: 'zmb_hazmat', hp: 64, spd: 0.088, dmg: 12, score: 120, size: 0.98, sway: 0.036, ability: 'none' },
    zmb_brute:             { tier: 'elite',  name: '狂暴巨屍', spriteKey: 'e_scp610', packSource: 're_07', packRefKey: 'zmb_brute', hp: 390, spd: 0.072, dmg: 19, score: 450, size: 1.24, sway: 0.03, ability: 'none', counterLabel: '腐肉重砸波', counterColor: '#ef4444' },
    zmb_hound:             { tier: 'common', name: '腐爛喪屍犬', spriteKey: 'e_scp1048', packSource: 're_07', packRefKey: 'zmb_hound', hp: 52, spd: 0.128, dmg: 12, score: 125, size: 0.86, sway: 0.075, ability: 'none' },
    hotd_chainsaw_fiend:   { tier: 'epic',   name: '電鋸狂魔', spriteKey: 'e_scp076', packSource: 're_11', packRefKey: 'hotd_chainsaw_fiend', hp: 1080, spd: 0.078, dmg: 23, score: 1260, size: 1.38, sway: 0.055, ability: 'zig', counterLabel: '鋸齒衝擊波', counterColor: '#f43f5e' },
    hotd_axe_executioner:  { tier: 'epic',   name: '巨斧處刑者', spriteKey: 'e_scp096', packSource: 're_11', packRefKey: 'hotd_axe_executioner', hp: 1180, spd: 0.064, dmg: 24, score: 1320, size: 1.44, sway: 0.035, ability: 'none', counterLabel: '裂地斧波', counterColor: '#ef4444' },
    hotd_crawling_ghoul:   { tier: 'common', name: '爬行食屍鬼', spriteKey: 'e_scp0492', packSource: 're_11', packRefKey: 'hotd_crawling_ghoul', hp: 48, spd: 0.114, dmg: 11, score: 110, size: 0.88, sway: 0.07, ability: 'none' },
    hotd_cleaver_butcher:  { tier: 'elite',  name: '菜刀屠夫', spriteKey: 'e_scp035', packSource: 're_11', packRefKey: 'hotd_cleaver_butcher', hp: 365, spd: 0.080, dmg: 18, score: 440, size: 1.16, sway: 0.05, ability: 'none', counterLabel: '血刃飛斬', counterColor: '#fb7185' },
    hotd_riot_juggernaut:  { tier: 'elite',  name: '鎮暴喪屍巨漢', spriteKey: 'e_scp173', packSource: 're_11', packRefKey: 'hotd_riot_juggernaut', hp: 425, spd: 0.066, dmg: 20, score: 490, size: 1.22, sway: 0.025, ability: 'none', counterLabel: '重盾震波', counterColor: '#fbbf24' },
    re_infected_walker:    { tier: 'common', name: 'T病毒感染者', spriteKey: 'e_infected', packSource: 're_14', packRefKey: 're_infected_walker', hp: 54, spd: 0.095, dmg: 11, score: 105, size: 0.95, sway: 0.04, ability: 'none' },
    re_claw_stalker:       { tier: 'elite',  name: '利爪潛行體', spriteKey: 'e_scp939', packSource: 're_14', packRefKey: 're_claw_stalker', hp: 360, spd: 0.098, dmg: 18, score: 460, size: 1.15, sway: 0.082, ability: 'zig', counterLabel: '裂爪波', counterColor: '#f43f5e' },
    re_bio_hound:          { tier: 'common', name: '生化獵犬', spriteKey: 'e_scp1048', packSource: 're_14', packRefKey: 're_bio_hound', hp: 56, spd: 0.126, dmg: 12, score: 130, size: 0.88, sway: 0.072, ability: 'none' },
    re_nurse_ghoul:        { tier: 'common', name: '變異護士喪屍', spriteKey: 'e_scp053', packSource: 're_14', packRefKey: 're_nurse_ghoul', hp: 52, spd: 0.102, dmg: 11, score: 115, size: 0.92, sway: 0.055, ability: 'none' },
    re_bloater_acid:       { tier: 'elite',  name: '強酸膨脹屍', spriteKey: 'e_scp058', packSource: 're_14', packRefKey: 're_bloater_acid', hp: 350, spd: 0.070, dmg: 18, score: 440, size: 1.20, sway: 0.04, ability: 'none', counterLabel: '酸膿爆彈', counterColor: '#84cc16' },
    re_armored_swat_zmb:   { tier: 'elite',  name: '重甲 S.W.A.T 屍', spriteKey: 'e_scp173', packSource: 're_14', packRefKey: 're_armored_swat_zmb', hp: 410, spd: 0.074, dmg: 19, score: 480, size: 1.18, sway: 0.032, ability: 'none', counterLabel: '爆震衝擊', counterColor: '#f59e0b' },
    re_spider_mutant:      { tier: 'elite',  name: '蜘蛛變異體', spriteKey: 'e_scp3199', packSource: 're_14', packRefKey: 're_spider_mutant', hp: 375, spd: 0.096, dmg: 18, score: 460, size: 1.16, sway: 0.085, ability: 'zig', counterLabel: '毒液噴射', counterColor: '#22c55e' },
    hz_fps_walker:         { tier: 'common', name: '正面喪屍', spriteKey: 'e_infected', packSource: 're_27', packRefKey: 'hz_fps_walker', hp: 52, spd: 0.094, dmg: 10, score: 100, size: 0.96, sway: 0.042, ability: 'none' },
    hz_fps_swat_zombie:    { tier: 'elite',  name: '特警喪屍', spriteKey: 'e_scp3008', packSource: 're_27', packRefKey: 'hz_fps_swat_zombie', hp: 370, spd: 0.080, dmg: 18, score: 450, size: 1.14, sway: 0.04, ability: 'none', counterLabel: '防暴衝鋒', counterColor: '#38bdf8' },
    hz_fps_hazmat_toxic:   { tier: 'elite',  name: '毒霧防護屍', spriteKey: 'e_scp058', packSource: 're_27', packRefKey: 'hz_fps_hazmat_toxic', hp: 360, spd: 0.076, dmg: 17, score: 430, size: 1.16, sway: 0.042, ability: 'none', counterLabel: '劇毒孢子球', counterColor: '#84cc16' },
    hz_fps_crawler_licker: { tier: 'elite',  name: '伏行舔食者', spriteKey: 'e_scp939', packSource: 're_27', packRefKey: 'hz_fps_crawler_licker', hp: 385, spd: 0.104, dmg: 19, score: 480, size: 1.16, sway: 0.088, ability: 'zig', counterLabel: '血舌飛鞭', counterColor: '#f43f5e' },
    hz_fps_chainsaw_maniac:{ tier: 'epic',   name: '狂躁電鋸屠夫', spriteKey: 'e_scp076', packSource: 're_27', packRefKey: 'hz_fps_chainsaw_maniac', hp: 1120, spd: 0.082, dmg: 23, score: 1280, size: 1.40, sway: 0.06, ability: 'zig', counterLabel: '電鋸旋斬波', counterColor: '#f43f5e' },
    hz_fps_mutant_hound:   { tier: 'common', name: '雙顎變異犬', spriteKey: 'e_scp1048', packSource: 're_27', packRefKey: 'hz_fps_mutant_hound', hp: 54, spd: 0.130, dmg: 12, score: 130, size: 0.88, sway: 0.075, ability: 'none' },
    hz_fps_nurse_horror:   { tier: 'common', name: '血衣變異護士', spriteKey: 'e_scp053', packSource: 're_27', packRefKey: 'hz_fps_nurse_horror', hp: 52, spd: 0.106, dmg: 11, score: 120, size: 0.94, sway: 0.056, ability: 'none' }
  };

  const BOSS_RUSH_ROUTES = {
    standard: [
      { bossKey: 'e_scp682',      stageIdx: 1 },
      { bossKey: 'e_scp610_boss', stageIdx: 3 },
      { bossKey: 'e_scp3000',     stageIdx: 4 },
      { bossKey: 'e_scp001',      stageIdx: 7 }
    ],
    abyss: [
      { bossKey: 'boss_exp_scp939',       stageIdx: 0 },
      { bossKey: 'boss_exp_scp106',       stageIdx: 1 },
      { bossKey: 'boss_exp_scp076',       stageIdx: 2 },
      { bossKey: 'boss_exp_scp035',       stageIdx: 3 },
      { bossKey: 'boss_exp_scp079',       stageIdx: 4 },
      { bossKey: 'boss_exp_scp2845',      stageIdx: 5 },
      { bossKey: 'boss_exp_scp4975',      stageIdx: 6 },
      { bossKey: 'boss_exp_scp3199',      stageIdx: 7 },
      { bossKey: 'boss_exp_scp058',       stageIdx: 3 },
      { bossKey: 'boss_exp_scarlet_king', stageIdx: 7 }
    ]
  };

  const COMMON_POOL = ['e_infected', 'e_scp0492', 'e_scp3008', 'e_scp1048', 'e_scp053'];
  const ELITE_POOL  = ['e_scp035', 'e_scp939', 'e_scp3199', 'e_scp058', 'e_scp173', 'e_scp1471', 'e_scp966', 'e_scp079'];
  const EPIC_POOL   = ['e_scp096', 'e_scp049', 'e_scp106', 'e_scp2521', 'e_scp457', 'e_scp610', 'e_scp076', 'e_scp939_alpha'];

  const RE_COMMON_POOL = ['re_mob_hospital_patient', 're_mob_mansion_noble', 're_mob_hive_trooper', 're_mob_train_swarm', 're_mob_sewer_leechman', 're_mob_ivy_plant', 're_mob_subway_spark', 'zmb_walker', 'zmb_runner', 'zmb_hazmat', 'zmb_hound', 'hotd_crawling_ghoul', 're_infected_walker', 're_bio_hound', 're_nurse_ghoul', 'hz_fps_walker', 'hz_fps_mutant_hound', 'hz_fps_nurse_horror'];
  const RE_ELITE_POOL  = ['re_mob_riot_shield_zmb', 're_mob_crypt_armor', 're_mob_hive_hunter_beta', 'zmb_brute', 'hotd_cleaver_butcher', 'hotd_riot_juggernaut', 're_claw_stalker', 're_bloater_acid', 're_armored_swat_zmb', 're_spider_mutant', 'hz_fps_swat_zombie', 'hz_fps_hazmat_toxic', 'hz_fps_crawler_licker'];
  const RE_EPIC_POOL   = ['re_elite_mutated_doctor', 're_elite_parasite_knight', 'hotd_chainsaw_fiend', 'hotd_axe_executioner', 'hz_fps_chainsaw_maniac'];

  // ---------- 8 Story Sectors with Full Multi-Line Dialogue & 4 Colossal Bosses ----------
  const STAGES = [
    {
      id: 1, zone: 'SECTOR 01 · 地下收容廊道 A 區', theme: 're_corridor', accent: '#38bdf8',
      storyBeats: [
        { speaker: '【O5 緊急廣播 · 全設施收容失效】', line: '警告！SITE-19 全區封鎖失效，所有 Keter 級異常已衝破收容室！' },
        { speaker: '【MTF 現場指揮官 · 突圍作戰】', line: '特遣隊全體進入 A 區廊道！純第一人稱接敵——注意打斷菁英怪的反擊蓄力環！' }
      ],
      boss: null,
      segments: [
        { dir: 0,  label: '⬆ 直行突入 A 區主廊', quota: 30, radio: '前方湧出大批感染體！集中火力清出推進路線！' },
        { dir: -1, label: '↖ 左轉進入隔離側道', quota: 30, radio: '側道出現主動反擊菁英！看到蓄力紅環立刻點爆打斷！' },
        { dir: 1,  label: '↗ 右轉衝向反應爐閘門', quota: 30, radio: '防爆門後方傳來震動，準備突破進入 B 區反應爐！' }
      ],
      pool: ['e_infected', 'e_scp0492', 'e_scp3008', 'e_scp1048', 'e_scp173', 'e_scp096']
    },
    {
      id: 2, zone: 'SECTOR 02 · 高溫反應爐 B 區', theme: 'reactor', accent: '#f97316',
      storyBeats: [
        { speaker: '【工程部最後通話 · 爐心失控】', line: '冷卻管線被某隻巨獸撞斷了！牠在酸液池裡越長越大……是 SCP-682！' },
        { speaker: '【MTF 現場指揮官 · 部位破壞指令】', line: '壓低重心，猛攻牠的「巨顎核心」靶心！打碎牠的骨甲就能大幅削弱防禦！' }
      ],
      boss: 'e_scp682',
      segments: [
        { dir: -1, label: '↖ 左轉穿越冷卻管線', quota: 30, radio: '高溫警報！善用現場高爆燃料桶炸飛湧來的怪潮！' },
        { dir: 1,  label: '↗ 右轉進入核心爐膛', quota: 30, radio: '巨獸的吼聲越來越近，檢查副武器彈藥準備迎戰！' },
        { dir: 0,  label: '⚠ 魔王 1 · SCP-682 交戰點', quota: 10, spawnBoss: true, radio: 'SCP-682 衝出爐膛！瞄準弱點靶心觸發部位破壞！' }
      ],
      pool: ['e_scp049', 'e_scp939', 'e_scp106', 'e_scp035', 'e_scp053', 'e_scp173']
    },
    {
      id: 3, zone: 'SECTOR 03 · 廢棄隔離病房 C 區', theme: 'horror_hospital', accent: '#10b981',
      storyBeats: [
        { speaker: '【SCP-079 劫持通訊 · 雜訊干擾】', line: '「人類……你們逃不出這座牢籠。實驗室所有培養槽，現在全面開啟。」' },
        { speaker: '【技術官支援 · 系統奪回】', line: '別被舊 AI 的幻影干擾！擊殺史詩與反擊菁英可現場搶奪副武彈藥與急救！' }
      ],
      boss: null,
      segments: [
        { dir: 1,  label: '↗ 右轉進入培養槽區', quota: 25, radio: '培養槽破裂！大量菁英異常朝我方投擲異常衝擊波！' },
        { dir: -1, label: '↖ 左轉繞過毒氣洩漏區', quota: 25, radio: '注意攔截敵人射來的反擊彈，打爆可直接補充副武彈藥！' },
        { dir: 0,  label: '⬆ 直衝隔離坑升降梯', quota: 25, radio: '下方 D 區偵測到巨量有機血肉反應……做好心理準備！' }
      ],
      pool: ['e_scp079', 'e_scp457', 'e_scp610', 'e_scp966', 'e_scp1471', 'e_scp096']
    },
    {
      id: 4, zone: 'SECTOR 04 · 血肉地窖隔離坑 D 區', theme: 'catacomb_vault', accent: '#ef4444',
      storyBeats: [
        { speaker: '【生化偵測警報 · 紅級污染】', line: '整個隔離坑已經被血肉菌絲吞沒！偵測到超巨型複合個體正在甦醒！' },
        { speaker: '【MTF 現場指揮官 · 全力焚毀】', line: '是「SCP-610 血肉巨像」！用火焰或高爆武器轟爆牠的血肉腫瘤核心！' }
      ],
      boss: 'e_scp610_boss',
      segments: [
        { dir: -1, label: '↖ 左轉踏入血肉坑道', quota: 25, radio: '牆壁都在蠕動……「SCP-939 深紅毒霧領主」正在附近獵殺！' },
        { dir: 1,  label: '↗ 右轉迫近中央感染巢', quota: 25, radio: '前方血肉巨柱開始崩塌——超巨型目標站起來了！' },
        { dir: 0,  label: '⚠ 魔王 2 · SCP-610 血肉巨像', quota: 10, spawnBoss: true, radio: 'SCP-610 血肉巨像降臨！攔截腐蝕血肉球並擊破腫瘤核！' }
      ],
      pool: ['e_scp610', 'e_scp939_alpha', 'e_scp939', 'e_scp058', 'e_scp049', 'e_scp3199']
    },
    {
      id: 5, zone: 'SECTOR 05 · 深海觀測海底隧道 E 區', theme: 'underwater', accent: '#a855f7',
      storyBeats: [
        { speaker: '【深海閘道感測器 · 水壓異常】', line: '強化玻璃外部出現長達數百公尺的龐然巨影……意識記憶開始模糊……' },
        { speaker: '【MTF 現場指揮官 · 抗模因啟動】', line: '啟動記憶強化劑！巨型海蛇 SCP-3000 撞破隧道了，集中射擊深淵咽喉！' }
      ],
      boss: 'e_scp3000',
      segments: [
        { dir: -1, label: '↖ 左轉深入海底弧道', quota: 25, radio: '隧道玻璃裂開！水壓伴隨大量深淵異常湧入！' },
        { dir: 1,  label: '↗ 右轉衝向觀測大廳', quota: 25, radio: '精神干擾越來越強，打斷史詩怪的蓄力別讓牠們出手！' },
        { dir: 0,  label: '⚠ 魔王 3 · SCP-3000 深海巨獸', quota: 10, spawnBoss: true, radio: 'SCP-3000 張開巨顎！擊破靶心重創牠的深淵咽喉！' }
      ],
      pool: ['e_scp076', 'e_scp3199', 'e_scp058', 'e_scp2521', 'e_scp106', 'e_scp939_alpha']
    },
    {
      id: 6, zone: 'SECTOR 06 · 廢棄洋館軍火庫 F 區', theme: 're_mansion', accent: '#eab308',
      storyBeats: [
        { speaker: '【九尾狐後勤官 · 軍火庫攻防】', line: '我們打穿到 O5 機密軍火庫了！但「深紅毒霧領主」率領菁英群已經先一步埋伏！' },
        { speaker: '【MTF 現場指揮官 · 火力全開】', line: '別省子彈！打爆軍火庫油桶並連續打斷菁英反擊，把這群獵手全數清場！' }
      ],
      boss: null,
      segments: [
        { dir: 1,  label: '↗ 右轉搶佔重武貨架區', quota: 28, radio: '深紅毒霧領主與亞伯聯手伏擊！優先攔截酸霧彈！' },
        { dir: -1, label: '↖ 左轉突破裝甲運彈廊', quota: 28, radio: '多隻反擊菁英同時蓄力，善用掩護鍵 (Shift) 完美閃避！' },
        { dir: 0,  label: '⬆ 直衝現實穩定錨核心塔', quota: 28, radio: '軍火庫防線已肅清，前方直通 G 區現實穩定錨！' }
      ],
      pool: ['e_scp939_alpha', 'e_scp076', 'e_scp457', 'e_scp096', 'e_scp173', 'e_scp079']
    },
    {
      id: 7, zone: 'SECTOR 07 · 現實穩定錨核心塔 G 區', theme: 'sra_core', accent: '#22d3ee',
      storyBeats: [
        { speaker: '【SRA 核心監控 · 現實崩潰倒數】', line: '斯克蘭頓現實穩定錨遭到史詩級異常圍攻！一旦熄滅，整個地表將被吞噬！' },
        { speaker: '【MTF 現場指揮官 · 死守最後防線】', line: '撐住這三波瘋狂總攻，只要穩定錨重啟，通往頂樓停機坪的電梯就會解鎖！' }
      ],
      boss: null,
      segments: [
        { dir: -1, label: '↖ 左轉環繞核心能量環', quota: 30, radio: '史詩異常傾巢而出！活用冰爆與烈焰屬性連鎖清場！' },
        { dir: 1,  label: '↗ 右轉壓制高台反擊陣', quota: 30, radio: '穩定錨充能 70%！打斷所有蓄力紅環守住陣線！' },
        { dir: 0,  label: '⬆ 搭乘直達停機坪電梯', quota: 30, radio: '現實穩定錨重啟完成！頂樓撤離直升機已就位，衝出去！' }
      ],
      pool: ['e_scp939_alpha', 'e_scp076', 'e_scp610', 'e_scp457', 'e_scp106', 'e_scp2521', 'e_scp096']
    },
    {
      id: 8, zone: 'SECTOR 08 · 地表封鎖撤離街 H 區', theme: 'zombie_street', accent: '#f43f5e',
      storyBeats: [
        { speaker: '【撤離機駕駛 · 暴風雨緊急通報】', line: '天啊……雲層裂開了！那道燃燒的巨型天使聖影擋在停機坪正中央！' },
        { speaker: '【MTF 現場指揮官 · 最後的決戰】', line: '那是「SCP-001 守門人」！全隊傾瀉所有火力，擊碎熾翼聖鎧，帶大家回家！' }
      ],
      boss: 'e_scp001',
      segments: [
        { dir: 1,  label: '↗ 右轉衝出頂樓閘門', quota: 30, radio: '暴風雨來襲！清光停機坪外圍的最後一批精銳異常！' },
        { dir: -1, label: '↖ 左轉佔領撤離起降區', quota: 30, radio: '金色烈焰從天而降——終極巨獸現身了！' },
        { dir: 0,  label: '⚠ 最終魔王 · SCP-001 守門人', quota: 10, spawnBoss: true, radio: '全體開火！連續擊破雙重「熾翼聖核」靶心即可突圍成功！' }
      ],
      pool: ['e_scp939_alpha', 'e_scp076', 'e_scp610', 'e_scp457', 'e_scp173', 'e_scp096', 'e_scp2521', 'e_scp049', 'e_scp079']
    }
  ];

  // v12.0 Raccoon Abyss 8 Chapters × 2 Stages = 16 Stages (with 3s skippable radio storyBeats & ambient subtitles)
  const RE_STAGES = [
    // Chapter 1: 史賓塞洋館 (1-1 / 1-2)
    {
      id: 1, chapter: 1, stageInChapter: 1, shortCode: '1-1', chapterName: '史賓塞洋館',
      zone: 'CH.1-1 · 史賓塞洋館大廳', theme: 're_abyss_mansion', accent: '#4ade80', boss: null,
      storyBeats: [
        { speaker: '【S.T.A.R.S. 無線電 · 1-1】', line: '整座洋館遭到 T 病毒汙染！開啟戰術手電筒，沿腐木廊道突圍！' }
      ],
      ambientSubs: ['腐朽地板下傳來低沉抓撓聲……', '手電筒照到的血跡似乎剛流下不久。', '無線電雜訊：不要停下腳步！'],
      segments: [
        { dir: 0, label: '⬆ 摸黑進入洋館主廳', quota: 24, radio: '洋館喪屍湧來！手電筒已鎖定前方！' },
        { dir: -1, label: '↖ 左轉迴廊搜索', quota: 24, radio: '注意常春藤植物屍與貴族感染者包夾！' },
        { dir: 1, label: '↗ 右轉通往東翼溫室', quota: 24, radio: '前方溫室傳出低吼，準備迎戰地獄犬王！' }
      ],
      pool: ['re_mob_mansion_noble', 'zmb_walker', 're_infected_walker', 're_mob_ivy_plant', 'hz_fps_walker']
    },
    {
      id: 2, chapter: 1, stageInChapter: 2, shortCode: '1-2', chapterName: '史賓塞洋館',
      zone: 'CH.1-2 · 洋館溫室・犬王圍城', theme: 're_abyss_mansion', accent: '#22c55e', boss: 're_boss_01_cerberus_alpha',
      storyBeats: [
        { speaker: '【S.T.A.R.S. 緊急通訊 · 1-2】', line: '玻璃碎裂！變異地獄犬群包圍了溫室出口——準備決戰地獄犬王！' }
      ],
      ambientSubs: ['溫室玻璃在風雨中咯咯作響……', '犬王的紅眼正在黑暗深處閃爍。'],
      segments: [
        { dir: 1, label: '↗ 突破常春藤溫室', quota: 24, radio: '常春藤植物屍與變異犬群同時來襲！' },
        { dir: -1, label: '↖ 繞過雕像中庭', quota: 24, radio: '節約稀缺副武彈藥，準備迎戰 1-2 魔王！' },
        { dir: 0, label: '⚠ 1-2 魔王 · 地獄犬王', quota: 10, spawnBoss: true, radio: '地獄犬王破窗突入！鎖定血瞳核心！' }
      ],
      pool: ['re_mob_ivy_plant', 'zmb_hound', 're_bio_hound', 'hz_fps_mutant_hound', 're_mob_hive_hunter_beta']
    },
    // Chapter 2: 拉昆市警局 (2-1 / 2-2)
    {
      id: 3, chapter: 2, stageInChapter: 1, shortCode: '2-1', chapterName: '拉昆市警局',
      zone: 'CH.2-1 · 拉昆市警局 R.P.D. 主廳', theme: 're_abyss_rpd', accent: '#38bdf8', boss: null,
      storyBeats: [
        { speaker: '【R.P.D. 廣播 · 2-1】', line: '所有警力退守二樓！一樓監獄鐵門已被暴徒撞毀！' }
      ],
      ambientSubs: ['警局緊急照明不停閃爍……', '遠處傳來防暴盾牌敲擊地面的迴音。'],
      segments: [
        { dir: 0, label: '⬆ 突入 R.P.D. 主廊', quota: 26, radio: '警局地下室傳出劇烈撞擊聲！' },
        { dir: -1, label: '↖ 左轉支援證物室', quota: 26, radio: '鎮暴盾喪屍與特警喪屍逼近，瞄準弱點！' },
        { dir: 1, label: '↗ 右轉衝向地下車庫', quota: 26, radio: '準備下探地下停車場！' }
      ],
      pool: ['re_mob_riot_shield_zmb', 'hz_fps_swat_zombie', 're_armored_swat_zmb', 're_mob_hive_trooper', 'zmb_walker']
    },
    {
      id: 4, chapter: 2, stageInChapter: 2, shortCode: '2-2', chapterName: '拉昆市警局',
      zone: 'CH.2-2 · 警局停車場・酸液蛛后', theme: 're_abyss_rpd', accent: '#84cc16', boss: 're_boss_05_acid_broodmother',
      storyBeats: [
        { speaker: '【生化偵測警報 · 2-2】', line: '停車場排水口滲出強酸！超大型母巢個體「酸液蛛后」正在逼近！' }
      ],
      ambientSubs: ['警車殘骸冒出刺鼻酸霧……', '頭頂管線正在滴落腐蝕黏液。'],
      segments: [
        { dir: 1, label: '↗ 穿越警車封鎖陣', quota: 26, radio: '善用高爆油桶清光整排屍潮！' },
        { dir: -1, label: '↖ 逼近排氣井酸池', quota: 26, radio: '酸液母巢即將破牆而出！' },
        { dir: 0, label: '⚠ 2-2 魔王 · 酸液蛛后', quota: 10, spawnBoss: true, radio: '轟爆腐蝕酸囊核，攔截強酸孢子球！' }
      ],
      pool: ['re_bloater_acid', 'hz_fps_hazmat_toxic', 're_spider_mutant', 'zmb_hazmat', 're_mob_subway_spark']
    },
    // Chapter 3: 紀念醫院 (3-1 / 3-2)
    {
      id: 5, chapter: 3, stageInChapter: 1, shortCode: '3-1', chapterName: '紀念醫院',
      zone: 'CH.3-1 · 史賓塞紀念醫院病棟', theme: 're_abyss_hospital', accent: '#10b981', boss: null,
      storyBeats: [
        { speaker: '【醫療通訊 · 3-1】', line: '醫院全面隔離失效！異變外科醫師正在指揮病患屍潮！' }
      ],
      ambientSubs: ['潮濕磁磚反射著微弱的血紅警燈……', '監護儀傳出單調刺耳的心電長音。'],
      segments: [
        { dir: 0, label: '⬆ 突入急診廊道', quota: 26, radio: '變異護士與病患喪屍大量逼近！' },
        { dir: -1, label: '↖ 左轉清理手術室', quota: 26, radio: '擊殺異變醫師可搶奪稀缺彈藥！' },
        { dir: 1, label: '↗ 右轉前往停屍間', quota: 26, radio: '天花板傳來金屬利爪刮擦聲！' }
      ],
      pool: ['re_mob_hospital_patient', 're_nurse_ghoul', 'hz_fps_nurse_horror', 're_elite_mutated_doctor', 're_mob_sewer_leechman']
    },
    {
      id: 6, chapter: 3, stageInChapter: 2, shortCode: '3-2', chapterName: '紀念醫院',
      zone: 'CH.3-2 · 地下停屍間・究極舔食者', theme: 're_abyss_hospital', accent: '#f43f5e', boss: 're_boss_07_alpha_licker',
      storyBeats: [
        { speaker: '【S.T.A.R.S. 緊急警報 · 3-2】', line: '天花板上有高速移動物體——保持冷靜，是「究極舔食者」！' }
      ],
      ambientSubs: ['冰櫃鐵門被重物撞得發出轟鳴……', '黑暗中傳來濕滑的血舌鞭擊聲。'],
      segments: [
        { dir: -1, label: '↖ 穿越冷凍屍櫃', quota: 26, radio: '伏行舔食者正在側翼潛伏！' },
        { dir: 1, label: '↗ 鎖定停屍間主廊', quota: 26, radio: '抓準時機按【掩護】閃避高速撲擊！' },
        { dir: 0, label: '⚠ 3-2 魔王 · 究極舔食者', quota: 10, spawnBoss: true, radio: '猛攻牠的外露腦核！' }
      ],
      pool: ['hz_fps_crawler_licker', 're_claw_stalker', 're_mob_hospital_patient', 're_elite_mutated_doctor', 'hotd_crawling_ghoul']
    },
    // Chapter 4: 地下暗渠 (4-1 / 4-2)
    {
      id: 7, chapter: 4, stageInChapter: 1, shortCode: '4-1', chapterName: '地下暗渠',
      zone: 'CH.4-1 · 拉昆主下水道棧道', theme: 're_abyss_sewer', accent: '#14b8a6', boss: null,
      storyBeats: [
        { speaker: '【水質監測異常 · 4-1】', line: '整條水道都是水蛭人與寄生蟲群！遠方水面浮起巨大的鱷魚脊背！' }
      ],
      ambientSubs: ['濁水拍打石階發出回音……', '遠處水波無故剧烈翻湧。'],
      segments: [
        { dir: -1, label: '↖ 沿維修棧道推進', quota: 28, radio: '水蛭人與腐爛獵犬同時出沒！' },
        { dir: 1, label: '↗ 開啟蓄水閘門', quota: 28, radio: '善用環境陷阱困殺潮水屍群！' },
        { dir: 0, label: '⬆ 迫近主蓄水池', quota: 28, radio: '巨型陰影正高速朝我方潛近！' }
      ],
      pool: ['re_mob_sewer_leechman', 're_mob_train_swarm', 're_bloater_acid', 're_spider_mutant', 'zmb_runner']
    },
    {
      id: 8, chapter: 4, stageInChapter: 2, shortCode: '4-2', chapterName: '地下暗渠',
      zone: 'CH.4-2 · 主蓄水池・下水道巨鱷', theme: 're_abyss_sewer', accent: '#22c55e', boss: 're_boss_10_sewer_gator',
      storyBeats: [
        { speaker: '【緊急警報 · 4-2】', line: '變異「下水道巨鱷」衝出水面！立刻攻擊牠張開的咽喉核！' }
      ],
      ambientSubs: ['水門警報燈在濃霧中轉紅……', '巨鱷的低頻咆哮震動整個暗渠。'],
      segments: [
        { dir: 0, label: '⬆ 守住水閘高台', quota: 26, radio: '清理周邊水蛭人避免腹背受敵！' },
        { dir: -1, label: '↖ 繞過破裂堤防', quota: 26, radio: '確認副武彈藥，準備迎戰巨顎！' },
        { dir: 0, label: '⚠ 4-2 魔王 · 下水道巨鱷', quota: 10, spawnBoss: true, radio: '下水道巨鱷來襲！擊破咽喉核心！' }
      ],
      pool: ['re_mob_sewer_leechman', 're_spider_mutant', 're_bloater_acid', 're_mob_hive_hunter_beta', 'zmb_brute']
    },
    // Chapter 5: 古城地窖 (5-1 / 5-2)
    {
      id: 9, chapter: 5, stageInChapter: 1, shortCode: '5-1', chapterName: '古城地窖',
      zone: 'CH.5-1 · 地下古城骨牆地窖', theme: 're_abyss_crypt', accent: '#a855f7', boss: null,
      storyBeats: [
        { speaker: '【機密檔案解密 · 5-1】', line: '這裡是保護傘早期寄生體封印地窖，重甲寄生兵與屠夫正在甦醒！' }
      ],
      ambientSubs: ['地窖壁龕傳來鎖鏈拖行的聲響……', '電鋸引擎在石牆後方低沉轟鳴。'],
      segments: [
        { dir: 1, label: '↗ 穿過骨牆長廊', quota: 28, radio: '菜刀屠夫與電鋸狂魔正在靠近！' },
        { dir: -1, label: '↖ 突破祭壇大門', quota: 28, radio: '打斷寄生體騎士的蓄力紅環！' },
        { dir: 0, label: '⬆ 直逼魔翼鐘樓', quota: 28, radio: '魔翼振動聲震耳欲聾！' }
      ],
      pool: ['re_mob_crypt_armor', 'hotd_cleaver_butcher', 'hotd_riot_juggernaut', 'hotd_chainsaw_fiend', 're_elite_parasite_knight']
    },
    {
      id: 10, chapter: 5, stageInChapter: 2, shortCode: '5-2', chapterName: '古城地窖',
      zone: 'CH.5-2 · 魔翼鐘樓・石像鬼暴君', theme: 're_abyss_crypt', accent: '#c084fc', boss: 're_boss_12_winged_gargoyle',
      storyBeats: [
        { speaker: '【緊急通訊 · 5-2】', line: '古代「石像鬼暴君」展翅降臨！擊碎牠的胸骨魔核！' }
      ],
      ambientSubs: ['鐘樓巨鐘在無人處自行敲響……', '冷風夾帶著骨灰與血腥味。'],
      segments: [
        { dir: -1, label: '↖ 封鎖鐘樓側翼', quota: 28, radio: '處刑者與重甲兵同時現身！' },
        { dir: 1, label: '↗ 佔領祭壇高台', quota: 28, radio: '準備最後的街區突圍！' },
        { dir: 0, label: '⚠ 5-2 魔王 · 石像鬼暴君', quota: 10, spawnBoss: true, radio: '石像鬼暴君降臨！集中火力擊破魔核！' }
      ],
      pool: ['hotd_axe_executioner', 're_mob_crypt_armor', 're_elite_parasite_knight', 'hotd_cleaver_butcher', 'hz_fps_chainsaw_maniac']
    },
    // Chapter 6: 封鎖街區與地鐵 (6-1 / 6-2)
    {
      id: 11, chapter: 6, stageInChapter: 1, shortCode: '6-1', chapterName: '封鎖街區',
      zone: 'CH.6-1 · 拉昆市喪屍大街', theme: 're_abyss_street', accent: '#f59e0b', boss: null,
      storyBeats: [
        { speaker: '【撤離計畫更新 · 6-1】', line: '街道完全陷落！衝過燃燒封鎖線進入地鐵月台——小心追跡者！' }
      ],
      ambientSubs: ['遠處警報與直升機旋翼聲漸行漸遠……', '柏油路面燃燒著零星火焰。'],
      segments: [
        { dir: 0, label: '⬆ 衝刺封鎖大街', quota: 30, radio: '大批喪屍與狂奔體蜂擁而出！' },
        { dir: 1, label: '↗ 繞過燃燒警車', quota: 30, radio: '留意追蹤者隨時破門突襲！' },
        { dir: -1, label: '↖ 衝入地鐵入口', quota: 30, radio: '下方傳來沈重的「S.T.A.R.S.」低吼……' }
      ],
      pool: ['zmb_walker', 'zmb_runner', 're_infected_walker', 'hz_fps_swat_zombie', 'hotd_riot_juggernaut', 'zmb_brute']
    },
    {
      id: 12, chapter: 6, stageInChapter: 2, shortCode: '6-2', chapterName: '封鎖街區',
      zone: 'CH.6-2 · 廢棄地鐵月台・追跡者 P2', theme: 're_abyss_lab', accent: '#f97316', boss: 're_boss_13_nemesis_p2',
      storyBeats: [
        { speaker: '【自毀警報啟動 · 6-2】', line: '追跡者第二形態撞破地鐵防爆門！牠會遁入側房再破門偷襲！' }
      ],
      ambientSubs: ['月台照明被不明電流干擾閃爍……', '沈重的腳步聲正在貼近你的後方！'],
      segments: [
        { dir: 1, label: '↗ 突破地鐵檢票口', quota: 28, radio: '電弧畸變體與蟲群封鎖軌道！' },
        { dir: -1, label: '↖ 清空 B2 月台', quota: 28, radio: '追跡者即將正面突入！' },
        { dir: 0, label: '⚠ 6-2 魔王 · 追跡者 P2', quota: 10, spawnBoss: true, radio: '猛攻胸前寄生心核，小心破門偷襲！' }
      ],
      pool: ['re_mob_subway_spark', 're_mob_train_swarm', 're_armored_swat_zmb', 'hotd_chainsaw_fiend', 're_mob_hive_hunter_beta']
    },
    // Chapter 7: NEST 地下實驗室 (7-1 / 7-2)
    {
      id: 13, chapter: 7, stageInChapter: 1, shortCode: '7-1', chapterName: 'NEST實驗室',
      zone: 'CH.7-1 · NEST 防爆主廊', theme: 're_abyss_lab', accent: '#38bdf8', boss: null,
      storyBeats: [
        { speaker: '【保護傘 AI 紅后 · 7-1】', line: '「檢測到未授權生命體。啟動最高級生化清除程序。」' }
      ],
      ambientSubs: ['無塵隔離門發出氣壓洩漏的嘶鳴……', '全設施倒數計時器開始閃爍紅光。'],
      segments: [
        { dir: 0, label: '⬆ 突破蜂巢防爆廊', quota: 30, radio: '蜂巢突擊兵屍體與獵殺者全數出動！' },
        { dir: -1, label: '↖ 切斷冷卻電源閥', quota: 30, radio: '善用高壓電網陷阱癱瘓敵群！' },
        { dir: 1, label: '↗ 衝向生化反應堆', quota: 30, radio: '超級暴君的拘束裝置即將解除！' }
      ],
      pool: ['re_mob_hive_trooper', 're_mob_hive_hunter_beta', 're_elite_mutated_doctor', 're_elite_parasite_knight', 'hz_fps_hazmat_toxic']
    },
    {
      id: 14, chapter: 7, stageInChapter: 2, shortCode: '7-2', chapterName: 'NEST實驗室',
      zone: 'CH.7-2 · 生化反應堆・超級暴君', theme: 're_abyss_lab', accent: '#ef4444', boss: 're_boss_14_super_tyrant',
      storyBeats: [
        { speaker: '【保護傘 AI 紅后 · 7-2】', line: '「超級暴君限制器已解除。清除所有入侵者。」' }
      ],
      ambientSubs: ['反應堆核心發出過熱警鳴……', '完全體暴君的巨爪拖地摩擦出火花。'],
      segments: [
        { dir: 1, label: '↗ 穿越過熱冷卻環', quota: 28, radio: '利用高爆油桶減緩暴君屍群推進！' },
        { dir: -1, label: '↖ 直衝撤離升降梯', quota: 28, radio: '完全體暴君正鎖定我方！' },
        { dir: 0, label: '⚠ 7-2 魔王 · 超級暴君', quota: 10, spawnBoss: true, radio: '鎖定外露暴君心核！抓準完美掩護！' }
      ],
      pool: ['re_mob_hive_trooper', 're_mob_crypt_armor', 'hz_fps_chainsaw_maniac', 're_elite_parasite_knight', 'hotd_axe_executioner']
    },
    // Chapter 8: 逃脫列車最終戰 (8-1 / 8-2)
    {
      id: 15, chapter: 8, stageInChapter: 1, shortCode: '8-1', chapterName: '逃脫列車',
      zone: 'CH.8-1 · 自毀撤離隧道', theme: 're_abyss_train', accent: '#f97316', boss: null,
      storyBeats: [
        { speaker: '【核爆淨化倒數 · 8-1】', line: '警告！拉昆市將於數分鐘後執行核淨化！立刻殺上撤離列車！' }
      ],
      ambientSubs: ['整座隧道因地下核震劇烈搖晃……', '列車鳴笛劃破濃重的生化毒霧。'],
      segments: [
        { dir: 0, label: '⬆ 衝刺燃燒車廂', quota: 30, radio: '列車寄生蟲群與菁英全面包圍！' },
        { dir: 1, label: '↗ 突破貨物車節', quota: 30, radio: '最後的彈藥補給就在前方！' },
        { dir: -1, label: '↖ 躍上終端車頂', quota: 30, radio: '終極兵器 OMEGA 巨獸攔住去路！' }
      ],
      pool: ['re_mob_train_swarm', 're_mob_hive_trooper', 're_mob_crypt_armor', 'hotd_chainsaw_fiend', 're_elite_mutated_doctor', 're_elite_parasite_knight']
    },
    {
      id: 16, chapter: 8, stageInChapter: 2, shortCode: '8-2', chapterName: '逃脫列車',
      zone: 'CH.8-2 · 逃脫列車最終戰・OMEGA', theme: 're_abyss_train', accent: '#4ade80', boss: 're_boss_15_omega_bioweapon',
      storyBeats: [
        { speaker: '【S.T.A.R.S. 最終指令 · 8-2】', line: '傾瀉所有火力擊碎雙重 OMEGA 核心，奪回破曉生機！' }
      ],
      ambientSubs: ['曙光隱約出現在隧道盡頭……', '自毀倒數進入最後階段，死守防線！'],
      segments: [
        { dir: 0, label: '⬆ 死守最終車廂', quota: 28, radio: '全系列生化變異體最後總攻！' },
        { dir: 1, label: '↗ 突破高熱防護門', quota: 28, radio: 'OMEGA 巨獸已完全甦醒！' },
        { dir: 0, label: '⚠ 8-2 最終魔王 · OMEGA', quota: 10, spawnBoss: true, radio: '雙核心暴露！全力轟爆 OMEGA 雙核！' }
      ],
      pool: ['re_mob_train_swarm', 're_mob_hive_trooper', 'hz_fps_chainsaw_maniac', 're_elite_parasite_knight', 're_elite_mutated_doctor']
    }
  ];

  function getActiveStages() {
    return settings.campaign === 'raccoon' ? RE_STAGES : STAGES;
  }

  const ALL_NORMAL_SCPS = [
    'e_infected','e_scp0492','e_scp3008','e_scp1048','e_scp053','e_scp035',
    'e_scp939','e_scp3199','e_scp058','e_scp173','e_scp096','e_scp049',
    'e_scp106','e_scp1471','e_scp966','e_scp2521','e_scp079','e_scp457',
    'e_scp610','e_scp076'
  ];

  // ---------- DOM Cache ----------
  const canvas = document.getElementById('gameCanvas');
  const ctx = canvas.getContext('2d');

  const dom = {
    plateP1: document.getElementById('plateP1'),
    plateP2: document.getElementById('plateP2'),
    plateStage: document.getElementById('plateStage'),
    plateNav: document.getElementById('plateNav'),
    plateCombo: document.getElementById('plateCombo'),
    muteBtn: document.getElementById('muteBtn'),
    pauseBtn: document.getElementById('pauseBtn'),
    bossBarWrap: document.getElementById('bossBarWrap'),
    bossName: document.getElementById('bossName'),
    boss3dBadge: document.getElementById('boss3dBadge'),
    bossHpText: document.getElementById('bossHpText'),
    bossFill: document.getElementById('bossFill'),
    cutsceneBar: document.getElementById('cutsceneBar'),
    cineZone: document.getElementById('cineZone'),
    cineSpeaker: document.getElementById('cineSpeaker'),
    cineLine: document.getElementById('cineLine'),
    skipCineBtn: document.getElementById('skipCineBtn'),
    emptyReloadPrompt: document.getElementById('emptyReloadPrompt'),
    radioSub: document.getElementById('radioSub'),
    combatFeedBox: document.getElementById('combatFeedBox'),
    podP2: document.getElementById('podP2'),
    hpFill: document.getElementById('hpFill'),
    hpText: document.getElementById('hpText'),
    skillFill1: document.getElementById('skillFill1'),
    magTxt1: document.getElementById('magTxt1'),
    wSlot0Btn: document.getElementById('wSlot0Btn'),
    wSlot1Btn: document.getElementById('wSlot1Btn'),
    wSlot2Btn: document.getElementById('wSlot2Btn'),
    wSlot0Sub: document.getElementById('wSlot0Sub'),
    wSlot1Sub: document.getElementById('wSlot1Sub'),
    wSlot2Sub: document.getElementById('wSlot2Sub'),
    secSgBtn: document.getElementById('secSgBtn'),
    secRailBtn: document.getElementById('secRailBtn'),
    secFlameBtn: document.getElementById('secFlameBtn'),
    secCryoBtn: document.getElementById('secCryoBtn'),
    secRpgBtn: document.getElementById('secRpgBtn'),
    secMagnumBtn: document.getElementById('secMagnumBtn'),
    loadoutSummary: document.getElementById('loadoutSummary'),
    p1SkillBtn: document.getElementById('p1SkillBtn'),
    p1SkillTxt: document.getElementById('p1SkillTxt'),
    p1ReloadBtn: document.getElementById('p1ReloadBtn'),
    p1SwapBtn: document.getElementById('p1SwapBtn'),
    p1SwapSub: document.getElementById('p1SwapSub'),
    thumbDock: document.getElementById('thumbDock'),
    thumbSwapBtn: document.getElementById('thumbSwapBtn'),
    thumbSwapSub: document.getElementById('thumbSwapSub'),
    thumbReloadBtn: document.getElementById('thumbReloadBtn'),
    thumbReloadSub: document.getElementById('thumbReloadSub'),
    thumbDodgeBtn: document.getElementById('thumbDodgeBtn'),
    thumbDodgeSub: document.getElementById('thumbDodgeSub'),
    thumbHerbBtn: document.getElementById('thumbHerbBtn'),
    thumbHerbSub: document.getElementById('thumbHerbSub'),
    routeTrack: document.getElementById('routeTrack'),
    rt0: document.getElementById('rt0'), rt1: document.getElementById('rt1'), rt2: document.getElementById('rt2'),
    medalBanner: document.getElementById('medalBanner'),
    handRightBtn: document.getElementById('handRightBtn'),
    handLeftBtn: document.getElementById('handLeftBtn'),
    devHandBtn: document.getElementById('devHandBtn'),
    p2ReloadBtn: document.getElementById('p2ReloadBtn'),
    p2WpnCycle: document.getElementById('p2WpnCycle'),
    p2WpnSub: document.getElementById('p2WpnSub'),
    p2SkillBtn: document.getElementById('p2SkillBtn'),
    p2SkillTxt: document.getElementById('p2SkillTxt'),
    lobbyModal: document.getElementById('lobbyModal'),
    pauseModal: document.getElementById('pauseModal'),
    resultModal: document.getElementById('resultModal'),
    opMtfBtn: document.getElementById('opMtfBtn'),
    opHeavyBtn: document.getElementById('opHeavyBtn'),
    opSniperBtn: document.getElementById('opSniperBtn'),
    p2OpSelectWrap: document.getElementById('p2OpSelectWrap'),
    p2OpMtf: document.getElementById('p2OpMtf'),
    p2OpHeavy: document.getElementById('p2OpHeavy'),
    p2OpSniper: document.getElementById('p2OpSniper'),
    modeCampaignBtn: document.getElementById('modeCampaignBtn'),
    modeEndlessBtn: document.getElementById('modeEndlessBtn'),
    players1Btn: document.getElementById('players1Btn'),
    players2Btn: document.getElementById('players2Btn'),
    openOnlineBtn: document.getElementById('openOnlineBtn'),
    netBadge: document.getElementById('netBadge'),
    onlineModal: document.getElementById('onlineModal'),
    closeOnlineBtn: document.getElementById('closeOnlineBtn'),
    netTabDirectBtn: document.getElementById('netTabDirectBtn'),
    netTabRoomBtn: document.getElementById('netTabRoomBtn'),
    netDirectPanel: document.getElementById('netDirectPanel'),
    netRoomPanel: document.getElementById('netRoomPanel'),
    netMakeOfferBtn: document.getElementById('netMakeOfferBtn'),
    netCopyOfferBtn: document.getElementById('netCopyOfferBtn'),
    netOfferOut: document.getElementById('netOfferOut'),
    netAnswerIn: document.getElementById('netAnswerIn'),
    netAcceptAnswerBtn: document.getElementById('netAcceptAnswerBtn'),
    netOfferIn: document.getElementById('netOfferIn'),
    netMakeAnswerBtn: document.getElementById('netMakeAnswerBtn'),
    netCopyAnswerBtn: document.getElementById('netCopyAnswerBtn'),
    netAnswerOut: document.getElementById('netAnswerOut'),
    netHostBtn: document.getElementById('netHostBtn'),
    netRoomCodeBox: document.getElementById('netRoomCodeBox'),
    netRoomCodeNum: document.getElementById('netRoomCodeNum'),
    netCopyCodeBtn: document.getElementById('netCopyCodeBtn'),
    netJoinInput: document.getElementById('netJoinInput'),
    netJoinBtn: document.getElementById('netJoinBtn'),
    netStatusBox: document.getElementById('netStatusBox'),
    netDisconnectBtn: document.getElementById('netDisconnectBtn'),
    bestScoreLine: document.getElementById('bestScoreLine'),
    startBtn: document.getElementById('startBtn'),
    resumeBtn: document.getElementById('resumeBtn'),
    restartBtn: document.getElementById('restartBtn'),
    backLobbyBtn: document.getElementById('backLobbyBtn'),
    devSpeedBtn: document.getElementById('devSpeedBtn'),
    devDiffBtn: document.getElementById('devDiffBtn'),
    devGodBtn: document.getElementById('devGodBtn'),
    devShakeBtn: document.getElementById('devShakeBtn'),
    devSkipBtn: document.getElementById('devSkipBtn'),
    devBossBtn: document.getElementById('devBossBtn'),
    devSkillBtn: document.getElementById('devSkillBtn'),
    devAmmoBtn: document.getElementById('devAmmoBtn'),
    devTrapBtn: document.getElementById('devTrapBtn'),
    devDualOverdriveBtn: document.getElementById('devDualOverdriveBtn'),
    devBossDBtn: document.getElementById('devBossDBtn'),
    lobbyQuickBossDBtn: document.getElementById('lobbyQuickBossDBtn'),
    lobbyQuickReBossBtn: document.getElementById('lobbyQuickReBossBtn'),
    deployBossDBtn: document.getElementById('deployBossDBtn'),
    campaignSite19Btn: document.getElementById('campaignSite19Btn'),
    campaignRaccoonBtn: document.getElementById('campaignRaccoonBtn'),
    lobbyStageJumpSite19: document.getElementById('lobbyStageJumpSite19'),
    lobbyStageJumpRaccoon: document.getElementById('lobbyStageJumpRaccoon'),
    deployReBossNemesisBtn: document.getElementById('deployReBossNemesisBtn'),
    deployReBossFinalBtn: document.getElementById('deployReBossFinalBtn'),
    pauseJumpTabS19: document.getElementById('pauseJumpTabS19'),
    pauseJumpTabRe: document.getElementById('pauseJumpTabRe'),
    pauseStageJumpSite19: document.getElementById('pauseStageJumpSite19'),
    pauseStageJumpRaccoon: document.getElementById('pauseStageJumpRaccoon'),
    devReBossFinalBtn: document.getElementById('devReBossFinalBtn'),
    lobbyBossRushStdBtn: document.getElementById('lobbyBossRushStdBtn'),
    lobbyBossRushAbyssBtn: document.getElementById('lobbyBossRushAbyssBtn'),
    pauseBossRushStdBtn: document.getElementById('pauseBossRushStdBtn'),
    pauseBossRushAbyssBtn: document.getElementById('pauseBossRushAbyssBtn'),
    lobbyBossRushBadge: document.getElementById('lobbyBossRushBadge'),
    pauseBossRushBadge: document.getElementById('pauseBossRushBadge'),
    bossRushBestLine: document.getElementById('bossRushBestLine'),
    resultTitle: document.getElementById('resultTitle'),
    resultRank: document.getElementById('resultRank'),
    resultSub: document.getElementById('resultSub'),
    resScore: document.getElementById('resScore'),
    resKills: document.getElementById('resKills'),
    resHeadshots: document.getElementById('resHeadshots'),
    resAcc: document.getElementById('resAcc'),
    resCoopRow: document.getElementById('resCoopRow'),
    playAgainBtn: document.getElementById('playAgainBtn'),
    resultLobbyBtn: document.getElementById('resultLobbyBtn'),
    perkModal: document.getElementById('perkModal'),
    perkTitle: document.getElementById('perkTitle'),
    perkGrid: document.getElementById('perkGrid'),
    perkSelectedHint: document.getElementById('perkSelectedHint'),
    perkConfirmBtn: document.getElementById('perkConfirmBtn'),
    perkStageRankBox: document.getElementById('perkStageRankBox'),
    armoryModal: document.getElementById('armoryModal'),
    armoryGrid: document.getElementById('armoryGrid'),
    armoryMeritHeader: document.getElementById('armoryMeritHeader'),
    lobbyMeritTxt: document.getElementById('lobbyMeritTxt'),
    openArmoryBtn: document.getElementById('openArmoryBtn'),
    closeArmoryBtn: document.getElementById('closeArmoryBtn'),
    resMeritLine: document.getElementById('resMeritLine'),
    tabBtn0: document.getElementById('tabBtn0'),
    tabBtn1: document.getElementById('tabBtn1'),
    tabBtn2: document.getElementById('tabBtn2'),
    tabPane0: document.getElementById('tabPane0'),
    tabPane1: document.getElementById('tabPane1'),
    tabPane2: document.getElementById('tabPane2'),
    nextToWeaponsBtn: document.getElementById('nextToWeaponsBtn'),
    backToCharsBtn: document.getElementById('backToCharsBtn'),
    nextToDeployBtn: document.getElementById('nextToDeployBtn'),
    backToWeaponsBtn: document.getElementById('backToWeaponsBtn'),
    deployRecapBox: document.getElementById('deployRecapBox'),
    heroCarousel: document.getElementById('heroCarousel'),
    heroStage: document.getElementById('heroStage'),
    heroPrevBtn: document.getElementById('heroPrevBtn'),
    heroNextBtn: document.getElementById('heroNextBtn'),
    heroCarouselImg: document.getElementById('heroCarouselImg'),
    heroBadge: document.getElementById('heroBadge'),
    heroTitle: document.getElementById('heroTitle'),
    heroHpPill: document.getElementById('heroHpPill'),
    heroPrimaryPill: document.getElementById('heroPrimaryPill'),
    heroDesc: document.getElementById('heroDesc'),
    heroDot0: document.getElementById('heroDot0'),
    heroDot1: document.getElementById('heroDot1'),
    heroDot2: document.getElementById('heroDot2'),
    // v12.0 Dual-Game Portal, Independent Mode B RE Lobby & CONTINUE? Modal
    portalModal: document.getElementById('portalModal'),
    portalMeritTxt: document.getElementById('portalMeritTxt'),
    enterSite19Btn: document.getElementById('enterSite19Btn'),
    enterRaccoonBtn: document.getElementById('enterRaccoonBtn'),
    s19SwitchGameBtn: document.getElementById('s19SwitchGameBtn'),
    reLobbyModal: document.getElementById('reLobbyModal'),
    reSwitchGameBtn: document.getElementById('reSwitchGameBtn'),
    reLobbyMeritTxt: document.getElementById('reLobbyMeritTxt'),
    reOpenArmoryBtn: document.getElementById('reOpenArmoryBtn'),
    reTabBtn0: document.getElementById('reTabBtn0'),
    reTabBtn1: document.getElementById('reTabBtn1'),
    reTabBtn2: document.getElementById('reTabBtn2'),
    reTabPane0: document.getElementById('reTabPane0'),
    reTabPane1: document.getElementById('reTabPane1'),
    reTabPane2: document.getElementById('reTabPane2'),
    reHeroCarousel: document.getElementById('reHeroCarousel'),
    reHeroStage: document.getElementById('reHeroStage'),
    reHeroPrevBtn: document.getElementById('reHeroPrevBtn'),
    reHeroNextBtn: document.getElementById('reHeroNextBtn'),
    reHeroImg: document.getElementById('reHeroImg'),
    reHeroBadge: document.getElementById('reHeroBadge'),
    reHeroSlotTag: document.getElementById('reHeroSlotTag'),
    reHeroTitle: document.getElementById('reHeroTitle'),
    reHeroHpPill: document.getElementById('reHeroHpPill'),
    reHeroPrimaryPill: document.getElementById('reHeroPrimaryPill'),
    reHeroDesc: document.getElementById('reHeroDesc'),
    reHeroDot0: document.getElementById('reHeroDot0'),
    reHeroDot1: document.getElementById('reHeroDot1'),
    reHeroDot2: document.getElementById('reHeroDot2'),
    reNextToWeaponsBtn: document.getElementById('reNextToWeaponsBtn'),
    reBackToCharsBtn: document.getElementById('reBackToCharsBtn'),
    reNextToDeployBtn: document.getElementById('reNextToDeployBtn'),
    reBackToWeaponsBtn: document.getElementById('reBackToWeaponsBtn'),
    reLoadoutSummary: document.getElementById('reLoadoutSummary'),
    reSaveBadge: document.getElementById('reSaveBadge'),
    reSaveInfo: document.getElementById('reSaveInfo'),
    reContinueSaveBtn: document.getElementById('reContinueSaveBtn'),
    reClearSaveBtn: document.getElementById('reClearSaveBtn'),
    rePlayers1Btn: document.getElementById('rePlayers1Btn'),
    rePlayers2Btn: document.getElementById('rePlayers2Btn'),
    reHandRightBtn: document.getElementById('reHandRightBtn'),
    reHandLeftBtn: document.getElementById('reHandLeftBtn'),
    reChapterGrid: document.getElementById('reChapterGrid'),
    pauseReChapterGrid: document.getElementById('pauseReChapterGrid'),
    reStartBtn: document.getElementById('reStartBtn'),
    pauseSwitchPortalBtn: document.getElementById('pauseSwitchPortalBtn'),
    pauseTypewriterSaveBtn: document.getElementById('pauseTypewriterSaveBtn'),
    devRampageBtn: document.getElementById('devRampageBtn'),
    devStalkerBtn: document.getElementById('devStalkerBtn'),
    devRePuzzleBtn: document.getElementById('devRePuzzleBtn'),
    devReModKitBtn: document.getElementById('devReModKitBtn'),
    lobbyJumpScareBtn: document.getElementById('lobbyJumpScareBtn'),
    reLobbyJumpScareBtn: document.getElementById('reLobbyJumpScareBtn'),
    pauseJumpScareBtn: document.getElementById('pauseJumpScareBtn'),
    devJumpScareBtn: document.getElementById('devJumpScareBtn'),
    devHordeBtn: document.getElementById('devHordeBtn') || document.getElementById('devRampageBtn'),
    radioSubText: document.getElementById('radioSubText'),
    radioPortrait: document.getElementById('radioPortrait'),
    hudHeroPortrait: document.getElementById('hudHeroPortrait'),
    reTypewriterIcon: document.getElementById('reTypewriterIcon'),
    pauseTypewriterIcon: document.getElementById('pauseTypewriterIcon'),
    reModStrip: document.getElementById('reModStrip'),
    reModToast: document.getElementById('reModToast'),
    reModToastImg: document.getElementById('reModToastImg'),
    reModToastTitle: document.getElementById('reModToastTitle'),
    reModToastSub: document.getElementById('reModToastSub'),
    beamStyleBtn: document.getElementById('beamStyleBtn'),
    continueModal: document.getElementById('continueModal'),
    continueTimerNum: document.getElementById('continueTimerNum'),
    continueCoinBal: document.getElementById('continueCoinBal'),
    continueCostTxt: document.getElementById('continueCostTxt'),
    continueReviveBtn: document.getElementById('continueReviveBtn'),
    continueGiveUpBtn: document.getElementById('continueGiveUpBtn')
  };

  // ---------- Game State ----------
  let W = 1280, H = 720, DPR = 1;
  let rafId = null;
  let lastTime = 0;
  let nextUid = 1;
  let hudCache = {};
  const activePointers = new Map();

  const SEC_LOADOUT_KEY = 'site19_sec_loadout_v1';
  const RE_SEC_LOADOUT_KEY = 'site19_re_sec_loadout_v1';
  const SECONDARY_POOL = ['sg', 'rpg', 'magnum', 'flame', 'cryo', 'rail'];

  function normalizeSecondaryLoadout(arr, fallback) {
    const out = [];
    const pushIfValid = (id) => {
      if (typeof id === 'string' && WEAPONS[id] && !WEAPONS[id].isPrimary && !out.includes(id)) {
        out.push(id);
      }
    };
    if (Array.isArray(arr)) arr.forEach(pushIfValid);
    if (out.length < 2 && Array.isArray(fallback)) fallback.forEach(pushIfValid);
    for (let i = 0; i < SECONDARY_POOL.length && out.length < 2; i++) {
      pushIfValid(SECONDARY_POOL[i]);
    }
    return out.slice(0, 2);
  }

  function loadPersistedLoadout(key, fallback) {
    try {
      if (typeof localStorage !== 'undefined') {
        const raw = localStorage.getItem(key);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed) && parsed.length > 0) {
            return normalizeSecondaryLoadout(parsed, fallback);
          }
        }
      }
    } catch (_e) {}
    return normalizeSecondaryLoadout(fallback, ['sg', 'rpg']);
  }

  function savePersistedLoadout(key, arr) {
    try {
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem(key, JSON.stringify(normalizeSecondaryLoadout(arr, ['sg', 'rpg'])));
      }
    } catch (_e) {}
  }

  const settings = {
    op1: 'mtf',
    op2: 'heavy',
    secLoadout: loadPersistedLoadout(SEC_LOADOUT_KEY, ['sg', 'rpg']),
    reOp1: 're_victor',
    reSecLoadout: loadPersistedLoadout(RE_SEC_LOADOUT_KEY, ['sg', 'rpg']),
    campaign: 'site19',
    mode: 'campaign',
    bossRushRoute: 'standard',
    players: 1,
    speedMult: 1,
    difficulty: 'normal',
    godMode: false,
    shakeEnabled: true,
    jumpScareEnabled: (typeof localStorage !== 'undefined' ? localStorage.getItem('site19_jumpscare_enabled') !== '0' : true),
    thumbSide: 'right',
    viewMode: 'fp'
  };

  function getActiveSecondaryLoadout(campaignOverride) {
    const camp = campaignOverride || settings.campaign;
    const isRe = camp === 'raccoon';
    const norm = normalizeSecondaryLoadout(isRe ? settings.reSecLoadout : settings.secLoadout, ['sg', 'rpg']);
    if (isRe) settings.reSecLoadout = norm;
    else settings.secLoadout = norm;
    return norm.slice(0, 2);
  }

  // Performance Optimization #6: Pre-rendered Offscreen Shadow Sprite (avoids 25x ellipse paths/frame)
  const SHADOW_CANVAS = document.createElement('canvas');
  SHADOW_CANVAS.width = 96; SHADOW_CANVAS.height = 28;
  (function initShadowSprite() {
    const sctx = SHADOW_CANVAS.getContext('2d');
    const grad = sctx.createRadialGradient(48, 14, 4, 48, 14, 44);
    grad.addColorStop(0, 'rgba(0,0,0,0.62)');
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    sctx.fillStyle = grad;
    sctx.fillRect(0, 0, 96, 28);
  })();

  let lastHudSyncAt = 0;

  const DEFAULT_META_LV = {
    hp: 0, mag: 0, ammo: 0, reload: 0,
    beam_widen: 0, chain_jump: 0, ammo_regen: 0, headshot_exec: 0, scp500_revive: 0
  };
  let metaData = { merit: 0, lv: Object.assign({}, DEFAULT_META_LV), bossRushBest: { standard: 0, abyss: 0 } };

  // ---------- v8.6 Dual-Track 2-Phone Online Co-op State (Hoisted above makePlayerState) ----------
  const net = {
    active: false,
    isHost: false,
    roomCode: '',
    peer: null,
    conn: null,
    pc: null,
    dc: null,
    snapTimer: 0,
    inputTimer: 0,
    guestOp: 'heavy',
    guestSec: ['sg', 'rpg'],
    pendingSfx: [],
    pendingFloats: [],
    pendingBeams: [],
    lastSnapTs: 0
  };
  const RTC_ICE_CFG = {
    iceServers: [
      { urls: 'stun:stun.l.google.com:19302' },
      { urls: 'stun:stun1.l.google.com:19302' },
      { urls: 'stun:stun2.l.google.com:19302' },
      { urls: 'stun:stun.cloudflare.com:3478' }
    ]
  };
  function isOnlineCoop() { return !!(net.active && settings.players === 2); }
  function isOnlineGuest() { return !!(net.active && !net.isHost); }
  function isOnlineHost() { return !!(net.active && net.isHost); }
  function getLocalPlayer() { return isOnlineGuest() ? state.p2 : state.p1; }
  function netIsOpen() {
    if (net.dc && net.dc.readyState === 'open') return true;
    if (net.conn && net.conn.open) return true;
    return false;
  }
  function netSend(obj) {
    try {
      if (net.dc && net.dc.readyState === 'open') { net.dc.send(JSON.stringify(obj)); return true; }
      if (net.conn && net.conn.open) { net.conn.send(obj); return true; }
    } catch (e) {}
    return false;
  }
  function netPushSfx(name) {
    if (isOnlineHost() && net.pendingSfx.length < 8) net.pendingSfx.push(name);
  }


  function getReScarceAmmo(ammoLv) {
    const reAmmoLv = Math.floor((ammoLv || 0) * 0.5);
    return {
      sg: 4 + reAmmoLv,
      rail: 2 + Math.floor(reAmmoLv * 0.5),
      flame: 6 + reAmmoLv,
      cryo: 3 + reAmmoLv,
      rpg: 2 + Math.floor(reAmmoLv * 0.5),
      magnum: 5 + reAmmoLv
    };
  }

  // v12.3 Locked secondary ammo cap helper (strictly enforces RE scarce limits)
  function getSecondaryAmmoCap(sw) {
    const w = WEAPONS[sw];
    if (!w || w.isPrimary) return 0;
    if (settings.campaign === 'raccoon') {
      const reCaps = getReScarceAmmo(metaData.lv ? metaData.lv.ammo : 0);
      return reCaps[sw] != null ? reCaps[sw] : 2;
    }
    return Math.max((w.startAmmo || 4) * 2, (w.startAmmo || 4) + 6);
  }

  function clampPlayerSecondaryAmmo(pl) {
    if (!pl || !pl.ammo || settings.campaign !== 'raccoon') return;
    Object.keys(pl.ammo).forEach((sw) => {
      if (WEAPONS[sw] && !WEAPONS[sw].isPrimary) {
        const cap = getSecondaryAmmoCap(sw);
        pl.ammo[sw] = Math.max(0, Math.min(cap, Number(pl.ammo[sw]) || 0));
      }
    });
  }

  // v12.3 RE Weapon Mod Kit System (zero new images: reuses #79 re_puz_ammo_locker & #57 relief badges)
  const RE_WEAPON_MOD_DEFS = [
    { id: 'ext_mag',     name: '加長彈匣',     badgeKey: 'ico_s19_ammo_regen',    maxLv: 3, desc: '主武彈容+35% / 換彈快25%' },
    { id: 'long_barrel', name: '強化長槍管',   badgeKey: 'ico_s19_boss_rush',     maxLv: 3, desc: '主副武傷害+20% / 槍口火光銳利' },
    { id: 'laser_sight', name: '戰術雷射紅點', badgeKey: 'ico_s19_headshot_exec', maxLv: 3, desc: '弱點爆頭+30% / 準星鎖定放寬' },
    { id: 'ap_hollow',   name: '中空穿甲彈頭', badgeKey: 'ico_s19_beam_widen',    maxLv: 3, desc: '打斷硬直+35% / 破防加速橘紅火花' }
  ];

  function normalizeReWeaponMods(src) {
    const out = { ext_mag: 0, long_barrel: 0, laser_sight: 0, ap_hollow: 0 };
    if (src && typeof src === 'object') {
      RE_WEAPON_MOD_DEFS.forEach((d) => {
        out[d.id] = Math.max(0, Math.min(d.maxLv, Math.floor(Number(src[d.id]) || 0)));
      });
    }
    return out;
  }

  function getReWeaponModLv(id) {
    if (settings.campaign !== 'raccoon') return 0;
    const mods = (state && state.reWeaponMods) ? state.reWeaponMods : null;
    return mods && mods[id] ? Math.max(0, Math.min(3, mods[id])) : 0;
  }

  function getTotalReModLv() {
    if (settings.campaign !== 'raccoon' || !state || !state.reWeaponMods) return 0;
    return RE_WEAPON_MOD_DEFS.reduce((acc, d) => acc + (state.reWeaponMods[d.id] || 0), 0);
  }

  function makePlayerState(id, opId, customSec) {
    const isReAmmo = settings.campaign === 'raccoon';
    const fallbackOp = isReAmmo ? (OPERATORS[settings.reOp1] || OPERATORS.re_victor) : OPERATORS.mtf;
    const op = (isReAmmo && opId && OPERATORS[opId] && opId.indexOf('re_') === 0)
      ? OPERATORS[opId]
      : (isReAmmo ? fallbackOp : (OPERATORS[opId] || OPERATORS.mtf));
    const pId = op.primary;
    const baseSec = getActiveSecondaryLoadout(isReAmmo ? 'raccoon' : 'site19');
    const sec = normalizeSecondaryLoadout(
      Array.isArray(customSec) && customSec.length >= 2 ? customSec : baseSec,
      baseSec
    );
    const magLv = metaData.lv.mag || 0;
    const ammoLv = metaData.lv.ammo || 0;
    const relLv = metaData.lv.reload || 0;
    const regenLv = metaData.lv.ammo_regen || 0;
    const baseMaxMag = Math.round(WEAPONS[pId].mag * (1 + magLv * 0.15));
    const extMagLv = isReAmmo ? getReWeaponModLv('ext_mag') : 0;
    const maxMag = extMagLv > 0 ? Math.round(baseMaxMag * (1 + extMagLv * 0.35)) : baseMaxMag;
    return {
      id, op, primaryId: pId, loadout: [pId, sec[0], sec[1]],
      color: id === 1 ? op.color : '#fbbf24',
      weapon: pId, mgMag: maxMag, maxMag,
      ammo: isReAmmo
        ? getReScarceAmmo(ammoLv)
        : {
            sg: WEAPONS.sg.startAmmo + ammoLv, rail: WEAPONS.rail.startAmmo + ammoLv,
            flame: WEAPONS.flame.startAmmo + ammoLv * 2, cryo: WEAPONS.cryo.startAmmo + ammoLv, rpg: WEAPONS.rpg.startAmmo + ammoLv, magnum: WEAPONS.magnum.startAmmo + ammoLv * 2
          },
      reloading: 0, reloadMode: 'manual', lastSecondary: sec[0], fireCd: 0, skillCharge: Math.min(80, relLv * 8), dodgeTimer: 0, dodgeCd: 0, justGuardWindow: 0, justGuardInvuln: 0, chainJumpCd: 0, secRegenTimer: regenLv > 0 ? (isReAmmo ? [0, 26, 21, 16][Math.min(3, regenLv)] : [0, 16, 13, 10][Math.min(3, regenLv)]) : 0, hitMarkerTimer: 0, hitMarkerCol: '#ffffff',
      odTimer: 0, shieldTimer: 0, critTimer: 0, muzzleTimer: 0,
      score: 0, aimX: settings.players === 2 ? (id === 1 ? W * 0.36 : W * 0.64) : W * 0.50, aimY: H * 0.45,
      firing: false, recoil: 0, hitPulse: 0, recentFireTimer: 0
    };
  }

  // Scarlet-Dawn Rail Camera State
  const rail = {
    walking: false,
    walkTimer: 0,
    turnDir: 0,       // -1 left turn, 0 straight, +1 right turn
    vanishOffset: 0,  // smoothed horizontal vanishing point shift (-0.28 .. +0.28)
    rollAngle: 0,     // subtle camera bank during turns
    depthScroll: 0,   // continuous forward corridor depth distance
    stepClock: 0,     // triggers subtle footstep bob + audio
    navLabel: '⬆ 自動推進'
  };

  let state = {
    phase: 'portal', // 'portal' | 'lobby' | 'cutscene' | 'playing' | 'paused' | 'continue' | 'gameover' | 'victory'
    hp: 100, maxHp: 100, score: 0, combo: 0, comboTimer: 0,
    kills: 0, headshots: 0, bullseyeBreaks: 0, intercepts: 0, eliteBreaks: 0, rescues: 0,
    shotsFired: 0, shotsHit: 0,
    stageIdx: 0, segIdx: 0, waveNum: 1,
    segKills: 0, segQuota: 6,
    bossSpawned: false, bossEntity: null,
    cutsceneTimer: 0, cutsceneBeatIdx: 0, skillBannerTimer: 0, skillBannerSprite: null,
    slashFxTimer: 0, hurtFlash: 0, flashTimer: 0, shakeTimer: 0, shakeAmp: 0,
    hitInvulnTimer: 0,
    spawnTimer: 0.9, crateTimer: 7.5, rescueTimer: 11.5, radioTimer: 0, elapsed: 0,
    p1: makePlayerState(1, 'mtf'),
    p2: makePlayerState(2, 'heavy'),
    enemies: [], projectiles: [], crates: [], barrels: [], traps: [], allies: [], particles: [], floats: [], beams: [], deathGhosts: [], vfxSprites: [], shockwaves: [], shells: [], edgePulse: { timer: 0, maxTimer: 0.4, color: '#38bdf8', style: 'normal' }, bossStrobeTimer: 0,
    perks: { dmgMult: 1.0, hsBonus: 0, reloadMult: 1.0, ammoDropBonus: 0, vampHeal: 0, synergyBonus: 0, skillMult: 1.0, dodgeShock: false, scoreMult: 1.0 }, pickedPerks: [], synergyTriggers: 0,
    branchChoice: null, barrelTimer: 6.5, trapTimer: 10.0, hitstopTimer: 0, medalTimer: 0, hsStreak: 0, barrelKills: 0, perfectDodges: 0, routeLog: [], seenTips: {},
    slowMoTimer: 0, slowMoScale: 1.0, slowMoMode: '', bossRageZoomTimer: 0, bossRageBannerTimer: 0, lightningScreenFlash: 0, justGuardBannerTimer: 0, scp500Used: false,
    bossRush: { active: false, route: 'standard', idx: 0, total: 4, defeated: 0, meritEarned: 0 },
    dualResonance: { charge: 0, maxCharge: 1.5, activeTimer: 0, maxActive: 1.6, cooldown: 0, bannerTimer: 0, triggers: 0, targetNx: 0, targetZ: 0.48, p1Locked: false, p2Locked: false },
    // v12.1 Survival Horror, Stalker Boss, 8x Horde Rampage, Escape Puzzles & Coin Revive State
    flashlightFlickerTimer: 0,
    ambientSubTimer: 9.5,
    stalkerAmbushDone: false,
    stalkerAlertTimer: 0,
    reStagePuzzleSeg: 0,
    reStagePuzzleDone: false,
    rePuzzle: null,
    hordeRampage: { active: false, doneInStage: false, remaining: 0, total: 0, bannerTimer: 0 },
    reviveCount: 0,
    continueTimer: 0,
    continueIntervalId: null,
    // v12.4 Lunge claw slash VFX & horror psychological dread state
    clawSlashTimer: 0,
    dreadIntensity: 0,
    heartbeatTimer: 0.9,
    dreadFlickerCd: 1.5,
    // v12.5 Guaranteed #79 Puzzle Shuffle Bag, Jump Scare, Branching Paths, Herb Pouch & Stage Tactical Rank
    puzzleBag: [],
    lastPuzzleKind: '',
    reStagesSincePuzzle: 0,
    puzzlesSolved: 0,
    puzzlePendingAdvance: false,
    jumpScare: null,
    jumpScareCd: 0,
    jumpScareAmbientTimer: 16.0,
    jumpScareTestIdx: 0,
    lastJumpScareKey: null,
    stageDoubleMerit: false,
    stageBranchDone: false,
    herbs: 0,
    herbDmgReduceTimer: 0,
    lastStageRankReport: null,
    stageStats: { shotsFired: 0, shotsHit: 0, headshots: 0, kills: 0, perfectDodges: 0, puzzlesSolved: 0, puzzleOffered: false, revivesUsed: 0, rescues: 0, scoreStart: 0 }
  };


  // ---------- v9.8 Remote 3D Relief Badges (#57) ----------
  const REMOTE_BADGES = {};
  function renderBadgeHtml(badgeKey, fallbackEmoji, cls) {
    const src = badgeKey ? REMOTE_BADGES[badgeKey] : '';
    if (src) {
      return '<img class="' + cls + '" src="' + src + '" alt="" loading="lazy" />';
    }
    if (cls === 'perk-badge-img') return '<div class="perk-icon">' + (fallbackEmoji || '⚡') + '</div>';
    if (cls === 'armory-badge-img' && fallbackEmoji) return '<div class="armory-badge-fallback">' + fallbackEmoji + '</div>';
    return '';
  }

  // ---------- v9.8 Permanent Meta-Progression & Weapon Modification Workshop (localStorage) ----------
  const META_KEY = 'site19_lg_meta_v7';
  const META_DEFS = [
    { id: 'hp',            group: 'base',     badgeKey: 'ico_s19_tactical_cover', icon: '🛡', name: '強化防彈裝甲', desc: '全職業出擊最大 HP +12 / 級', maxLv: 5, costs: [120, 240, 420, 680, 1000] },
    { id: 'mag',           group: 'base',     badgeKey: 'ico_s19_ammo_regen',     icon: '📦', name: '擴容特種彈匣', desc: '主武器彈匣容量 +15% / 級',   maxLv: 5, costs: [120, 240, 420, 680, 1000] },
    { id: 'ammo',          group: 'base',     badgeKey: 'ico_s19_o5_clearance',   icon: '🎒', name: '軍火庫存擴充', desc: '攜帶副武器初始彈藥 +1 / 級', maxLv: 5, costs: [150, 300, 500, 780, 1150] },
    { id: 'reload',        group: 'base',     badgeKey: 'ico_s19_dual_overload',  icon: '⚡', name: '戰術快裝與充能', desc: '換彈加速 +7% & 開局大招 +8% / 級', maxLv: 5, costs: [150, 300, 500, 780, 1150] },
    { id: 'beam_widen',    group: 'workshop', badgeKey: 'ico_s19_beam_widen',     icon: '🔦', name: '三模式光束加寬', desc: '3D 閃電鏈／等離子／雷射光束寬度 +22%/級，擴大命中判定', maxLv: 3, costs: [200, 420, 750] },
    { id: 'chain_jump',    group: 'workshop', badgeKey: 'ico_s19_chain_jump',     icon: '⚡', name: '閃電鏈彈跳核心', desc: '命中敵人時觸發連鎖電弧，額外彈跳 +1/+2/+3 名目標', maxLv: 3, costs: [220, 480, 820] },
    { id: 'ammo_regen',    group: 'workshop', badgeKey: 'ico_s19_ammo_regen',     icon: '🔋', name: '副武彈匣自動回充', desc: '作戰中每 8 / 6 / 4 秒自動補充 1 發攜帶副武彈藥', maxLv: 3, costs: [240, 500, 880] },
    { id: 'headshot_exec', group: 'workshop', badgeKey: 'ico_s19_headshot_exec',  icon: '🎯', name: '爆頭弱點處決', desc: '爆頭與魔王弱點靶心傷害永久 +15% / +30% / +45%', maxLv: 3, costs: [220, 460, 800] },
    { id: 'scp500_revive', group: 'workshop', badgeKey: 'ico_s19_scp500_revive',  icon: '💊', name: 'SCP-500 紅丸緊急復活', desc: '單局一次：HP 歸零時自動無敵復活並回復 50% 最大 HP', maxLv: 1, costs: [600] }
  ];
  // metaData hoisted above makePlayerState to prevent TDZ!
  const RE_SAVE_KEY = 'site19_re15_save_v1';
  const REVIVE_COSTS = [300, 600, 1000];
  function loadMeta() {
    try {
      const raw = localStorage.getItem(META_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed.merit === 'number') {
          metaData.merit = Math.max(0, Math.floor(parsed.merit));
          const merged = Object.assign({}, DEFAULT_META_LV, parsed.lv || {});
          Object.keys(DEFAULT_META_LV).forEach((k) => {
            merged[k] = Math.max(0, Math.floor(Number(merged[k]) || 0));
          });
          metaData.lv = merged;
        }
        const br = (parsed && parsed.bossRushBest && typeof parsed.bossRushBest === 'object') ? parsed.bossRushBest : {};
        metaData.bossRushBest = {
          standard: Math.max(0, Math.min(4, Math.floor(Number(br.standard) || 0))),
          abyss: Math.max(0, Math.min(10, Math.floor(Number(br.abyss) || 0)))
        };
      } else {
        // Fresh save gets 300 starter coins so players can experience coin revive right away
        metaData.merit = 300;
      }
    } catch (e) {}
  }
  function saveMeta() {
    try { localStorage.setItem(META_KEY, JSON.stringify(metaData)); } catch (e) {}
  }
  function syncMeritLabels() {
    const num = (metaData.merit || 0).toLocaleString();
    if (dom.lobbyMeritTxt) dom.lobbyMeritTxt.textContent = '🏆 基金會軍功／遊戲幣：' + num;
    if (dom.reLobbyMeritTxt) dom.reLobbyMeritTxt.textContent = '🪙 遊戲幣／軍功：' + num;
    if (dom.portalMeritTxt) dom.portalMeritTxt.textContent = '🪙 遊戲幣：' + num;
    if (dom.armoryMeritHeader) dom.armoryMeritHeader.textContent = '目前持有軍功／遊戲幣：' + num + ' 點';
  }
  function loadReSave() {
    try {
      const raw = localStorage.getItem(RE_SAVE_KEY);
      if (!raw) return null;
      const d = JSON.parse(raw);
      if (d && typeof d.stageIdx === 'number') {
        d.reWeaponMods = normalizeReWeaponMods(d.reWeaponMods);
        d.herbs = Math.max(0, Math.min(2, d.herbs != null ? Math.floor(Number(d.herbs) || 0) : 1));
        d.puzzleBag = Array.isArray(d.puzzleBag) ? d.puzzleBag.slice(0, 4) : [];
        d.reStagesSincePuzzle = Math.max(0, Math.floor(Number(d.reStagesSincePuzzle) || 0));
        return d;
      }
    } catch (_e) {}
    return null;
  }
  function saveReProgress(stageIdxOverride, silent) {
    try {
      const idx = Math.max(0, Math.min(RE_STAGES.length - 1, stageIdxOverride != null ? stageIdxOverride : state.stageIdx));
      const st = RE_STAGES[idx] || RE_STAGES[0];
      const mods = normalizeReWeaponMods((state && state.reWeaponMods) ? state.reWeaponMods : (loadReSave()?.reWeaponMods));
      const payload = {
        v: '12.5.2',
        stageIdx: idx,
        chapter: st.chapter || 1,
        shortCode: st.shortCode || '1-1',
        zone: st.zone || '',
        op1: settings.reOp1 || 're_victor',
        secLoadout: getActiveSecondaryLoadout('raccoon'),
        hp: Math.max(25, Math.round(state.hp || state.maxHp || 100)),
        score: state.score || 0,
        reWeaponMods: mods,
        herbs: Math.max(0, Math.min(2, Math.floor(Number(state && state.herbs) || 0))),
        puzzleBag: Array.isArray(state && state.puzzleBag) ? state.puzzleBag.slice(0, 4) : [],
        reStagesSincePuzzle: Math.max(0, Math.floor(Number(state && state.reStagesSincePuzzle) || 0)),
        savedAt: Date.now()
      };
      localStorage.setItem(RE_SAVE_KEY, JSON.stringify(payload));
      renderReSaveCard();
      renderReModStrip();
      if (!silent) {
        if (AudioEngine.sfxReTypewriter) AudioEngine.sfxReTypewriter();
        showRadio('⌨️ 打字機已存檔：' + payload.shortCode + '（site19_re15_save_v1）', 2.6);
      }
      return payload;
    } catch (_e) {
      return null;
    }
  }
  function clearReSave() {
    try { localStorage.removeItem(RE_SAVE_KEY); } catch (_e) {}
    if (state) state.reWeaponMods = normalizeReWeaponMods(null);
    renderReSaveCard();
    renderReModStrip();
  }
  function renderReModStrip() {
    if (!dom.reModStrip) return;
    const saved = loadReSave();
    const mods = normalizeReWeaponMods(
      (state && state.phase === 'playing' && settings.campaign === 'raccoon' && state.reWeaponMods)
        ? state.reWeaponMods
        : (saved ? saved.reWeaponMods : null)
    );
    dom.reModStrip.innerHTML = RE_WEAPON_MOD_DEFS.map((d) => {
      const lv = mods[d.id] || 0;
      const badgeImg = (typeof getReadyRemoteImg === 'function' ? getReadyRemoteImg(d.badgeKey) : null) || IMG.item_ammo_crate;
      const src = (badgeImg && badgeImg.src) ? badgeImg.src : '';
      return `<div class="re-mod-chip${lv > 0 ? ' active' : ''}" title="${d.name}：${d.desc}">` +
        (src ? `<img src="${src}" alt="" />` : '') +
        `<div class="re-mod-chip-txt"><span class="re-mod-chip-name">${d.name}</span><span class="re-mod-chip-lv">Lv.${lv}/${d.maxLv}</span></div>` +
        `</div>`;
    }).join('');
  }
  let _reModToastTimer = 0;
  function showReModToast(def, lv, sourceLabel) {
    if (!dom.reModToast) return;
    const imgEl = dom.reModToastImg;
    if (imgEl) {
      const locker = typeof getReadyRemoteImg === 'function' ? getReadyRemoteImg('re_puz_ammo_locker') : null;
      const badge = typeof getReadyRemoteImg === 'function' ? getReadyRemoteImg(def.badgeKey) : null;
      const pick = (locker && locker.complete && locker.naturalWidth > 0 && locker.src)
        ? locker.src
        : ((badge && badge.src) ? badge.src : (IMG.item_ammo_crate?.src || ''));
      if (pick) imgEl.src = pick;
    }
    if (dom.reModToastTitle) {
      dom.reModToastTitle.textContent = `🔧 ${def.name} Lv.${lv}/${def.maxLv}`;
    }
    if (dom.reModToastSub) {
      dom.reModToastSub.textContent = `${sourceLabel ? sourceLabel + '掉落 · ' : ''}${def.desc}`;
    }
    dom.reModToast.classList.add('show');
    if (typeof pushCombatFeed === 'function') {
      pushCombatFeed(`🔧 ${def.name} Lv.${lv}/${def.maxLv}`, '#4ade80');
    }
    if (_reModToastTimer) clearTimeout(_reModToastTimer);
    _reModToastTimer = setTimeout(() => {
      if (dom.reModToast) dom.reModToast.classList.remove('show');
    }, 1300);
  }
  function grantRandomReWeaponMod(sourceLabel) {
    if (settings.campaign !== 'raccoon') return null;
    if (!state.reWeaponMods) {
      const sv = loadReSave();
      state.reWeaponMods = normalizeReWeaponMods(sv ? sv.reWeaponMods : null);
    }
    const candidates = RE_WEAPON_MOD_DEFS.filter((d) => (state.reWeaponMods[d.id] || 0) < d.maxLv);
    if (candidates.length === 0) {
      addFloat(W * 0.5, H * 0.36, '🔧 所有改造套件已滿級 Lv.3！', '#4ade80', 1.15);
      return null;
    }
    const def = candidates[Math.floor(Math.random() * candidates.length)];
    const nextLv = (state.reWeaponMods[def.id] || 0) + 1;
    state.reWeaponMods[def.id] = nextLv;
    if (def.id === 'ext_mag') {
      const magLv = metaData.lv.mag || 0;
      [state.p1, state.p2].forEach((pl) => {
        if (!pl || !pl.primaryId || !WEAPONS[pl.primaryId]) return;
        const baseMax = Math.round(WEAPONS[pl.primaryId].mag * (1 + magLv * 0.15));
        const newMax = Math.round(baseMax * (1 + nextLv * 0.35));
        const diff = Math.max(0, newMax - (pl.maxMag || baseMax));
        pl.maxMag = newMax;
        pl.mgMag = Math.min(pl.maxMag, (pl.mgMag || 0) + diff);
      });
    }
    saveReProgress(null, true);
    showReModToast(def, nextLv, sourceLabel || '');
    if (AudioEngine && AudioEngine.sfxItemPickup) AudioEngine.sfxItemPickup();
    showRadio(`🔧 獲得武器改造套件：${def.name} Lv.${nextLv}/${def.maxLv}（${def.desc}）`, 3.0);
    renderReModStrip();
    updateHudDom(true);
    return { def, lv: nextLv };
  }
  function renderReSaveCard() {
    if (typeof applyPack79UiIcons === 'function') applyPack79UiIcons();
    renderReModStrip();
    const sv = loadReSave();
    if (!dom.reSaveBadge || !dom.reSaveInfo || !dom.reContinueSaveBtn) return;
    if (!sv) {
      dom.reSaveBadge.textContent = '無存檔';
      dom.reSaveInfo.textContent = '尚未建立打字機進度。每通過 1 關將自動記錄進度。';
      dom.reContinueSaveBtn.disabled = true;
      dom.reContinueSaveBtn.textContent = '⌨️ 尚無打字機存檔';
      return;
    }
    const dtStr = sv.savedAt ? new Date(sv.savedAt).toLocaleTimeString() : '';
    dom.reSaveBadge.textContent = '已存檔 ' + (sv.shortCode || '');
    dom.reSaveInfo.textContent = '進度：' + (sv.zone || ('CH.' + (sv.shortCode || '1-1'))) + '｜HP ' + (sv.hp || 100) + '｜' + dtStr;
    dom.reContinueSaveBtn.disabled = false;
    dom.reContinueSaveBtn.textContent = '⌨️ 從 ' + (sv.shortCode || '1-1') + ' 繼續逃脫';
  }
  function updateBossRushBestUi() {
    const best = metaData.bossRushBest || { standard: 0, abyss: 0 };
    if (dom.bossRushBestLine) {
      dom.bossRushBestLine.textContent = '最佳：標準 ' + (best.standard || 0) + '/4｜深淵 ' + (best.abyss || 0) + '/10';
    }
    const badgeSrc = REMOTE_BADGES['ico_s19_boss_rush'] || '';
    [dom.lobbyBossRushBadge, dom.pauseBossRushBadge].forEach((el) => {
      if (!el) return;
      if (badgeSrc) {
        el.innerHTML = '<img class="boss-rush-badge-img" src="' + badgeSrc + '" alt="" />';
      } else {
        el.textContent = '🔥';
      }
    });
  }
  function renderArmoryUi() {
    syncMeritLabels();
    dom.armoryGrid.innerHTML = '';

    const renderSection = (title, cls, items) => {
      const hdr = document.createElement('div');
      hdr.className = 'armory-section-title' + (cls ? ' ' + cls : '');
      hdr.textContent = title;
      dom.armoryGrid.appendChild(hdr);
      items.forEach((def) => {
        const curLv = metaData.lv[def.id] || 0;
        const isMax = curLv >= def.maxLv;
        const cost = isMax ? 0 : def.costs[curLv];
        const box = document.createElement('div');
        box.className = 'armory-item' + (def.group === 'workshop' ? ' workshop-mod' : '');
        box.dataset.metaId = def.id;
        const badgeHtml = renderBadgeHtml(def.badgeKey, def.icon || '', 'armory-badge-img');
        box.innerHTML = '<div class="armory-item-head">' + badgeHtml +
          '<div class="armory-item-meta"><div class="armory-item-title"><span>' + def.name + '</span><span style="color:' + (isMax ? '#4ade80' : '#38bdf8') + ';">Lv.' + curLv + '/' + def.maxLv + '</span></div>' +
          '<div class="armory-item-desc">' + def.desc + '</div></div></div>';
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'armory-buy';
        btn.textContent = isMax ? '✔ 已達最高等級' : ('強化（消耗 ' + cost + ' 軍功）');
        btn.disabled = isMax || metaData.merit < cost;
        btn.addEventListener('click', () => {
          if (isMax || metaData.merit < cost) return;
          metaData.merit -= cost;
          metaData.lv[def.id] = curLv + 1;
          saveMeta();
          AudioEngine.init(); AudioEngine.sfxKeycardBeep(); AudioEngine.sfxRescue();
          renderArmoryUi();
        });
        box.appendChild(btn);
        dom.armoryGrid.appendChild(box);
      });
    };

    renderSection('🛡 基礎戰術強化', '', META_DEFS.filter((d) => d.group !== 'workshop'));
    renderSection('🔧 武器改造工坊（v9.8 新增）', 'workshop-head', META_DEFS.filter((d) => d.group === 'workshop'));
  }

  // ---------- v7.0 Roguelite 3-Choice Tactical Perks (with #57 3D Relief Badges) ----------
  const RUN_PERKS = [
    { id: 'mag_up',      badgeKey: 'ico_s19_ammo_regen',     icon: '📦', name: '擴容彈鼓改造', desc: '主武器彈匣上限 +35%，並立即補滿子彈', apply: () => {
      [state.p1, state.p2].forEach((pl) => { pl.maxMag = Math.round(pl.maxMag * 1.35); pl.mgMag = pl.maxMag; });
    }},
    { id: 'hs_master',   badgeKey: 'ico_s19_headshot_exec',  icon: '🎯', name: '弱點狙殺專精', desc: '爆頭與魔王弱點靶心傷害 +35%', apply: () => { state.perks.hsBonus += 0.35; }},
    { id: 'reload_fast', badgeKey: 'ico_s19_chain_jump',     icon: '⚡', name: '極速戰術換彈', desc: '主武器換彈時間縮短 25%', apply: () => { state.perks.reloadMult *= 0.75; }},
    { id: 'sec_ammo',    badgeKey: 'ico_s19_beam_widen',     icon: '🚀', name: '重火力後勤補給', desc: '攜帶的 2 把副武器立即大補彈，且菁英掉彈量 +1', apply: () => {
      state.perks.ammoDropBonus += 1;
      [state.p1, state.p2].forEach((pl) => {
        for (let s = 1; s < pl.loadout.length; s++) {
          const sw = pl.loadout[s];
          const cap = getSecondaryAmmoCap(sw);
          const add = settings.campaign === 'raccoon' ? 1 : WEAPONS[sw].ammoDrop * 2;
          pl.ammo[sw] = Math.min(cap, (pl.ammo[sw] || 0) + add);
        }
      });
    }},
    { id: 'vamp',        badgeKey: 'ico_s19_scp500_revive',  icon: '💚', name: '戰場急救包', desc: '立即回復 30 HP，且擊殺菁英／史詩額外回血 +6', apply: () => {
      state.perks.vampHeal += 6; state.hp = Math.min(state.maxHp, state.hp + 30);
    }},
    { id: 'synergy',     badgeKey: 'ico_s19_thermo_combo',   icon: '❄️', name: '冰火連鎖專家', desc: '冰晶碎裂與烈焰引爆連鎖傷害再 +50%', apply: () => { state.perks.synergyBonus += 0.5; }},
    { id: 'skill_haste', badgeKey: 'ico_s19_dual_overload',  icon: '🔋', name: '高能過載充能', desc: '大招充能速度 +40%，並立即充能 +40%', apply: () => {
      state.perks.skillMult += 0.4;
      state.p1.skillCharge = Math.min(100, state.p1.skillCharge + 40);
      state.p2.skillCharge = Math.min(100, state.p2.skillCharge + 40);
    }},
    { id: 'dmg_up',      badgeKey: 'ico_s19_boss_rush',      icon: '💥', name: '穿甲高爆彈頭', desc: '所有武器基礎傷害 +22%', apply: () => { state.perks.dmgMult += 0.22; }},
    { id: 'dodge_shock', badgeKey: 'ico_s19_tactical_cover', icon: '🛡', name: '震盪掩護力場', desc: '啟動掩護時震退近身怪獸，且冷卻縮短 2 秒', apply: () => { state.perks.dodgeShock = true; }},
    { id: 'merit_fever', badgeKey: 'ico_s19_o5_clearance',   icon: '🏆', name: '基金會特級賞金', desc: '本局得分與結算軍功獲取 +30%', apply: () => { state.perks.scoreMult += 0.30; }}
  ];

  let pendingNextStageIdx = 0;
  function applyChosenPerk(perkId) {
    const pk = RUN_PERKS.find((x) => x.id === perkId) || RUN_PERKS[0];
    if (!pk) return;
    pk.apply();
    state.pickedPerks.push(pk.name);
    dom.perkModal.classList.add('hidden');
    AudioEngine.sfxKeycardBeep();
    AudioEngine.sfxSkill();
    showRadio('⚡ 全隊已裝備戰術強化【' + pk.name + '】！', 2.4);
    if (isOnlineHost()) netSend({ t: 'perk_done', id: pk.id, name: pk.name });
    if (!isOnlineGuest()) {
      if (settings.mode === 'boss_rush' && state.bossRush.active) enterBossRushEncounter(pendingNextStageIdx);
      else enterStageWithCutscene(pendingNextStageIdx);
    }
  }
  let selectedPerkChoice = null;
  function confirmSelectedPerk() {
    if (!selectedPerkChoice || state.phase !== 'perk') return;
    const pk = selectedPerkChoice;
    selectedPerkChoice = null;
    if (dom.perkConfirmBtn) dom.perkConfirmBtn.disabled = true;
    if (isOnlineGuest()) {
      netSend({ t: 'act', act: 'perk', val: pk.id });
      dom.perkModal.classList.add('hidden');
      showRadio('⚡ 已向房主送出強化卡【' + pk.name + '】...', 2.0);
      return;
    }
    applyChosenPerk(pk.id);
  }
  if (dom.perkConfirmBtn) {
    dom.perkConfirmBtn.addEventListener('click', confirmSelectedPerk);
  }

  function openPerkChoice(nextIdx, forcedIds) {
    pendingNextStageIdx = nextIdx;
    selectedPerkChoice = null;
    state.phase = 'perk';
    activePointers.clear(); state.p1.firing = false; state.p2.firing = false;
    const pool = Array.isArray(forcedIds)
      ? forcedIds.map((id) => RUN_PERKS.find((x) => x.id === id)).filter(Boolean)
      : RUN_PERKS.slice().sort(() => Math.random() - 0.5).slice(0, 3);
    if (isOnlineHost()) netSend({ t: 'perk_open', nextIdx, ids: pool.map((p) => p.id) });
    dom.perkTitle.textContent = (settings.mode === 'boss_rush' && state.bossRush.active)
      ? ('🔥 連戰擊破 ' + state.bossRush.defeated + '/' + state.bossRush.total + '！挑選 1 張戰術強化卡' + (isOnlineCoop() ? '（雙人共享）' : ''))
      : ('⚡ 區域 ' + (state.stageIdx + 1) + ' 突破！挑選 1 張戰術強化卡' + (isOnlineCoop() ? '（雙人共享）' : ''));
    if (dom.perkStageRankBox) {
      const rep = state.lastStageRankReport;
      if (rep && !(settings.mode === 'boss_rush' && state.bossRush.active)) {
        dom.perkStageRankBox.className = 'perk-rank-box rank-' + rep.rank;
        const puzTxt = rep.puzzlesSolved > 0 ? '解謎✔' : (rep.puzzleOffered ? '解謎✘' : '無解謎');
        const revTxt = rep.revivesUsed === 0 ? '無復活✔' : ('復活' + rep.revivesUsed + '次');
        const rewardParts = ['軍功 +' + rep.meritEarned + (rep.doubleRoute ? ' (血路2×)' : '') + (rep.rank === 'S' ? ' (S級2×)' : '')];
        if (rep.modReward) rewardParts.push('FREE改造：' + rep.modReward);
        dom.perkStageRankBox.innerHTML =
          '<div class="perk-rank-badge rank-' + rep.rank + '">RANK ' + rep.rank + '</div>' +
          '<div class="perk-rank-body">' +
          '<div class="perk-rank-stats">命中 ' + rep.acc + '% · 爆頭率 ' + rep.hsRate + '% · 完美掩護 ' + rep.perfectDodges + ' · ' + puzTxt + ' · ' + revTxt + '</div>' +
          '<div class="perk-rank-reward">🏆 ' + rewardParts.join(' ｜ ') + '</div>' +
          '</div>';
      } else {
        dom.perkStageRankBox.className = 'perk-rank-box hidden';
        dom.perkStageRankBox.innerHTML = '';
      }
    }
    dom.perkGrid.innerHTML = '';
    if (dom.perkSelectedHint) {
      dom.perkSelectedHint.textContent = '👆 請先點選上方 1 張戰術強化卡，確認後再繼續';
      dom.perkSelectedHint.classList.remove('ready');
    }
    if (dom.perkConfirmBtn) {
      dom.perkConfirmBtn.disabled = true;
      dom.perkConfirmBtn.textContent = '✔ 請先選擇 1 張強化卡';
    }
    pool.forEach((pk) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'perk-card';
      btn.dataset.perkId = pk.id;
      const iconHtml = renderBadgeHtml(pk.badgeKey, pk.icon, 'perk-badge-img');
      btn.innerHTML = iconHtml + '<div class="perk-name">' + pk.name + '</div><div class="perk-desc">' + pk.desc + '</div><div class="perk-badge">✔ 已選取</div>';
      btn.addEventListener('click', () => {
        selectedPerkChoice = pk;
        dom.perkGrid.querySelectorAll('.perk-card').forEach((el) => el.classList.toggle('selected', el === btn));
        if (dom.perkSelectedHint) {
          dom.perkSelectedHint.textContent = '已選取【' + pk.name + '】— ' + pk.desc;
          dom.perkSelectedHint.classList.add('ready');
        }
        if (dom.perkConfirmBtn) {
          dom.perkConfirmBtn.disabled = false;
          dom.perkConfirmBtn.textContent = '✔ 確認裝備【' + pk.name + '】並繼續';
        }
        AudioEngine.init(); AudioEngine.sfxKeycardBeep();
      });
      dom.perkGrid.appendChild(btn);
    });
    dom.perkModal.classList.remove('hidden');
  }

  function loadBestScore() {
    try { return parseInt(localStorage.getItem('site19_lg_best') || '0', 10) || 0; } catch (e) { return 0; }
  }
  function saveBestScore(sc) {
    try { if (sc > loadBestScore()) localStorage.setItem('site19_lg_best', String(sc)); } catch (e) {}
  }


  // =========================================================================
  // SITE-19 v9.0 FULL 3D WEBGL ENGINE (Three.js r128 + Spline Turns + Raycaster)
  // =========================================================================
  const ThreeEngine = (() => {
    const T = {
      ready: false,
      scene: null,
      camera: null,
      renderer: null,
      raycaster: null,
      ndc: null,
      worldGroup: null,
      corridorGroup: null,
      dynamicGroup: null,
      fxGroup: null,
      currentTheme: null,
      textures: {},
      procTex: {},
      enemyMeshes: new Map(),
      barrelMeshes: new Map(),
      trapMeshes: new Map(),
      crateMeshes: new Map(),
      allyMeshes: new Map(),
      projMeshes: [],
      branchGroup: null,
      branchLeftMesh: null,
      branchRightMesh: null,
      doorLeft: null,
      doorRight: null,
      doorOpenAmt: 0,
      prevDoorOpenAmt: 0,
      doorSteamCd: 0,
      alertLights: [],
      muzzleLight: null,
      muzzleFlashTimer: 0,
      flashlight: null,
      flashlightTarget: null,
      flashlightHalo: null,
      flashlightFlickerTimer: 0,
      doorBreachTimer: 0,
      doorLocked: false,
      ambientLight: null,
      hemiLight: null,
      dirLight: null,
      propsAnimated: [],
      rainPoints: null,
      bubblePoints: null,
      lightningTimer: 0,
      lightningFlashTimer: 0,
      bossRageFountainCd: 0,
      justGuardPulseTimer: 0,
      expBossPack: null,
      dualOverdriveFx: null,
      particles: [],
      softParticles: [],
      impactSparkPool: [],
      impactSparkCursor: 0,
      tracers: [],
      shockwaves: [],
      scrollZ: 0,
      camPos: null,
      camTarget: null,
      tmpVec: null,
      rayTargets: [],
      contBeams: [],
      emberPoints: null,
      lavaMat: null,
      activeFloorTex: null,
      activeFloorSet: null,
      glbModels: {},
      glbMixers: [],
      glbUnsafe: {},
      contextLost: false,
      contextListenersBound: false,
      glStatus: 'INIT',
      glbStatus: '2D待機',
      glbLoadingKey: null,
      glbWatchdogId: null,
      beamStyle: 0,
      pbrPack: null,
      vfxPack: null,
      tripoPack: null,
      s19Packs: { bg: null, mobs: null, elites: null, bosses: null, ubosses: null },
      rePacks: {
        pbr: null, mobsElites: null, bosses: null, itemsWeapons: null, vfx: null,
        zombieSurvival: null, hotdHorror: null, reBiohazard: null,
        pbrFloorsHorror: null, scenesHorror: null, horrorProps: null, horrorFrontFps: null
      },
      liveEnvMats: null,
      vfxPlanes: [],
      shieldPulseMesh: null,
      envVfxMeshes: [],
      highPolyGlbActive: false,
      qualityMode: (() => {
        try {
          return localStorage.getItem('site19_quality_mode') === 'eco' ? 'eco' : 'standard';
        } catch (_e) {
          return 'standard';
        }
      })()
    };

    function getEffectiveDpr() {
      const raw = window.devicePixelRatio || 1;
      if (T.qualityMode === 'eco') return Math.min(raw, 0.9);
      if (isMobileDevice() && T.highPolyGlbActive) return Math.min(raw, 1.0);
      return Math.min(raw, 1.5);
    }

    function getParticleScale() {
      return T.qualityMode === 'eco' ? 0.35 : 1.0;
    }

    function applyRainDrawRange() {
      if (!T.rainPoints || !T.rainPoints.geometry) return;
      const total = (T.rainPoints.userData && T.rainPoints.userData.totalCount) || 320;
      const count = T.qualityMode === 'eco' ? Math.max(40, Math.round(total * 0.35)) : total;
      T.rainPoints.geometry.setDrawRange(0, count);
    }

    function applyEmberDrawRange() {
      if (!T.emberPoints || !T.emberPoints.geometry) return;
      const total = (T.emberPoints.userData && T.emberPoints.userData.totalCount) || 75;
      const count = T.qualityMode === 'eco' ? Math.max(24, Math.round(total * 0.35)) : total;
      T.emberPoints.geometry.setDrawRange(0, count);
    }

    function applyBubbleDrawRange() {
      if (!T.bubblePoints || !T.bubblePoints.geometry) return;
      const total = (T.bubblePoints.userData && T.bubblePoints.userData.totalCount) || 110;
      const count = T.qualityMode === 'eco' ? Math.max(28, Math.round(total * 0.35)) : total;
      T.bubblePoints.geometry.setDrawRange(0, count);
    }

    function setQualityMode(mode) {
      T.qualityMode = mode === 'eco' ? 'eco' : 'standard';
      try { localStorage.setItem('site19_quality_mode', T.qualityMode); } catch (_e) {}
      if (T.qualityMode === 'eco' && T.muzzleLight) {
        T.muzzleLight.intensity = 0;
        T.muzzleFlashTimer = 0;
      }
      if (T.renderer) {
        T.renderer.setPixelRatio(getEffectiveDpr());
        T.renderer.setSize(window.innerWidth, window.innerHeight, false);
      }
      applyRainDrawRange();
      applyEmberDrawRange();
      applyBubbleDrawRange();
      applyPbrQualityProfile(T.liveEnvMats, T.procTex, T.pbrPack, {
        isMobile: isMobileDevice(),
        isEco: T.qualityMode === 'eco'
      });
      return T.qualityMode;
    }

    const SECTOR_THEMES = {
      re_corridor:     { fog: 0x091626, fogDen: 0.032, wall: 0x263547, floor: 0x1a2533, ceil: 0x111a26, accent: 0x38bdf8, alert: 0xef4444, style: 'corridor' },
      corridor:        { fog: 0x091626, fogDen: 0.032, wall: 0x263547, floor: 0x1a2533, ceil: 0x111a26, accent: 0x38bdf8, alert: 0xef4444, style: 'corridor' },
      reactor:         { fog: 0x240e07, fogDen: 0.030, wall: 0x3b241c, floor: 0x241713, ceil: 0x1a0e0a, accent: 0xf97316, alert: 0xfbbf24, style: 'reactor' },
      horror_hospital: { fog: 0x06201a, fogDen: 0.034, wall: 0x1f3a32, floor: 0x162924, ceil: 0x0d1c18, accent: 0x10b981, alert: 0x34d399, style: 'biolab' },
      biolab:          { fog: 0x06201a, fogDen: 0.034, wall: 0x1f3a32, floor: 0x162924, ceil: 0x0d1c18, accent: 0x10b981, alert: 0x34d399, style: 'biolab' },
      catacomb_vault:  { fog: 0x22070d, fogDen: 0.034, wall: 0x42161e, floor: 0x290e13, ceil: 0x1a070b, accent: 0xef4444, alert: 0xf43f5e, style: 'flesh' },
      flesh:           { fog: 0x22070d, fogDen: 0.034, wall: 0x42161e, floor: 0x290e13, ceil: 0x1a070b, accent: 0xef4444, alert: 0xf43f5e, style: 'flesh' },
      underwater:      { fog: 0x061936, fogDen: 0.029, wall: 0x162c4f, floor: 0x10203a, ceil: 0x081a38, accent: 0x38bdf8, alert: 0xa855f7, style: 'underwater' },
      re_mansion:      { fog: 0x1d160d, fogDen: 0.031, wall: 0x3a2e20, floor: 0x241c13, ceil: 0x18120c, accent: 0xeab308, alert: 0xf59e0b, style: 'mansion' },
      armory:          { fog: 0x1d160d, fogDen: 0.031, wall: 0x3a2e20, floor: 0x241c13, ceil: 0x18120c, accent: 0xeab308, alert: 0xf59e0b, style: 'mansion' },
      sra_core:        { fog: 0x051e2e, fogDen: 0.028, wall: 0x133247, floor: 0x0d2233, ceil: 0x06131f, accent: 0x22d3ee, alert: 0x67e8f9, style: 'sra' },
      zombie_street:   { fog: 0x170f22, fogDen: 0.023, wall: 0x272030, floor: 0x1d1a24, ceil: 0x0b0812, accent: 0xf43f5e, alert: 0x38bdf8, style: 'helipad' },
      helipad:         { fog: 0x170f22, fogDen: 0.023, wall: 0x272030, floor: 0x1d1a24, ceil: 0x0b0812, accent: 0xf43f5e, alert: 0x38bdf8, style: 'helipad' },
      // v12.2 Raccoon Abyss (RE 16-Stage) eerie dark-blue/crimson moonlight 3D sector themes (visible PBR walls/floors, zero pitch black)
      re_abyss_mansion:  { fog: 0x121826, fogDen: 0.036, wall: 0x2f251c, floor: 0x1f1712, ceil: 0x121018, accent: 0x4ade80, alert: 0xdc2626, style: 'mansion' },
      re_abyss_rpd:      { fog: 0x0e1828, fogDen: 0.035, wall: 0x222e3d, floor: 0x17202c, ceil: 0x101622, accent: 0x38bdf8, alert: 0xdc2626, style: 'corridor' },
      re_abyss_hospital: { fog: 0x0c1e22, fogDen: 0.038, wall: 0x1d3430, floor: 0x142622, ceil: 0x0e191b, accent: 0x10b981, alert: 0xe11d48, style: 'biolab' },
      re_abyss_sewer:    { fog: 0x0f1c1a, fogDen: 0.040, wall: 0x202e23, floor: 0x162218, ceil: 0x0f1814, accent: 0x84cc16, alert: 0xdc2626, style: 'flesh' },
      re_abyss_crypt:    { fog: 0x1c0f1a, fogDen: 0.039, wall: 0x341a29, floor: 0x22101a, ceil: 0x160b14, accent: 0xa855f7, alert: 0xe11d48, style: 'flesh' },
      re_abyss_street:   { fog: 0x141622, fogDen: 0.032, wall: 0x2e2629, floor: 0x1e1b20, ceil: 0x12131c, accent: 0xf59e0b, alert: 0xdc2626, style: 'helipad' },
      re_abyss_lab:      { fog: 0x151324, fogDen: 0.030, wall: 0x2e2438, floor: 0x1f1928, ceil: 0x141220, accent: 0xf97316, alert: 0xdc2626, style: 'biolab' },
      re_abyss_train:    { fog: 0x19121a, fogDen: 0.029, wall: 0x342328, floor: 0x23181e, ceil: 0x140e14, accent: 0x4ade80, alert: 0xdc2626, style: 'corridor' }
    };

    function makeCanvasTex(w, h, drawFn, repeatX, repeatY) {
      const c = document.createElement('canvas');
      c.width = w; c.height = h;
      const g = c.getContext('2d');
      drawFn(g, w, h);
      const tex = new THREE.CanvasTexture(c);
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.RepeatWrapping;
      if (repeatX || repeatY) tex.repeat.set(repeatX || 1, repeatY || 1);
      tex.needsUpdate = true;
      return tex;
    }

    function buildProceduralTextures() {
      T.procTex = createProceduralPbrTextures({
        isMobile: isMobileDevice(),
        isEco: T.qualityMode === 'eco'
      });
      T.activeFloorSet = T.procTex ? T.procTex.containmentFloor : null;
      T.activeFloorTex = T.activeFloorSet ? T.activeFloorSet.map : null;
    }

    function getSpriteTexture(key) {
      if (!key) return null;
      if (T.textures[key]) return T.textures[key];
      const img = (typeof getReadyRemoteImg === 'function' ? getReadyRemoteImg(key) : null) || ((typeof IMG !== 'undefined') ? IMG[key] : null);
      if (img && img.complete && img.naturalWidth > 0) {
        const tex = new THREE.Texture(img);
        applyTextureQuality(tex, { isMobile: isMobileDevice(), isEco: T.qualityMode === 'eco', isSRGB: true });
        T.textures[key] = tex;
        return tex;
      }
      return null;
    }

    function clearGroup(grp) {
      while (grp.children.length > 0) {
        const ch = grp.children[0];
        grp.remove(ch);
      }
    }

    function applyRemotePbrToEnv(themeKey) {
      if (!T.liveEnvMats || T.liveEnvMats.themeKey !== themeKey) return;
      const mats = T.liveEnvMats;
      const useHighPbr = !isMobileDevice() && T.qualityMode !== 'eco';
      const rePair = RE_SECTOR_PBR_KEYS[themeKey] || null;

      if (rePair) {
        // v12.1 RE Mode: PBR strictly bound from #74B (pack_re_pbr), #18 (pack_pbr_floors_horror_wow) & #55 ceiling with valid-key fallback
        const rePbr = T.rePacks && T.rePacks.pbr && T.rePacks.pbr.ready ? T.rePacks.pbr : null;
        const reFloor18 = T.rePacks && T.rePacks.pbrFloorsHorror && T.rePacks.pbrFloorsHorror.ready ? T.rePacks.pbrFloorsHorror : null;
        const pbrPacksOrder = [rePbr, reFloor18, T.pbrPack].filter(Boolean);

        const resolveRePbrSource = (candidateKeys, packsOrder) => {
          const keys = Array.isArray(candidateKeys) ? candidateKeys.filter(Boolean) : [candidateKeys].filter(Boolean);
          for (let i = 0; i < keys.length; i++) {
            const k = keys[i];
            for (let j = 0; j < packsOrder.length; j++) {
              const p = packsOrder[j];
              if (p && p.assets && p.assets[k]) {
                return { pack: p, key: k, isMainPbr: p === T.pbrPack };
              }
            }
          }
          // Guaranteed fallback: first valid loaded asset in pack list (zero grey boxes)
          for (let j = 0; j < packsOrder.length; j++) {
            const p = packsOrder[j];
            if (p && p.assets) {
              const assetKeys = Object.keys(p.assets);
              for (let a = 0; a < assetKeys.length; a++) {
                const ak = assetKeys[a];
                if (ak && p.assets[ak]) return { pack: p, key: ak, isMainPbr: p === T.pbrPack };
              }
            }
          }
          return null;
        };

        const fetchPbrTex = (src, rx, ry) => {
          if (!src || !src.pack || !src.key) return Promise.resolve(null);
          return src.isMainPbr ? src.pack.getPbrTexture(src.key, rx, ry) : src.pack.getTexture(src.key, rx, ry);
        };

        const wallSrc = resolveRePbrSource(rePair.wallKeys || [rePair.wall], pbrPacksOrder);
        if (wallSrc && mats.wallMat) {
          fetchPbrTex(wallSrc, 6, 1).then((tex) => {
            if (tex && T.liveEnvMats === mats && mats.wallMat) {
              mats.wallMat.map = tex;
              mats.wallMat.color.setHex(rePair.wallTint || 0xd4c8c8);
              mats.hasRemoteWall = true;
              mats.wallMat.bumpMap = useHighPbr ? tex : null;
              mats.wallMat.bumpScale = useHighPbr ? 0.08 : 0;
              mats.wallMat.roughnessMap = null;
              mats.wallMat.needsUpdate = true;
              syncPbrPillarTextures(mats.pillarMats, tex, useHighPbr);
            }
          });
        }
        const floorSrc = resolveRePbrSource(rePair.floorKeys || [rePair.floor, rePair.floorAlt18], pbrPacksOrder);
        if (floorSrc && mats.floorMat) {
          fetchPbrTex(floorSrc, 2, 8).then((tex) => {
            if (tex && T.liveEnvMats === mats && mats.floorMat) {
              mats.floorMat.map = tex;
              mats.floorMat.color.setHex(rePair.floorTint || 0xd1d5db);
              mats.hasRemoteFloor = true;
              mats.floorMat.bumpMap = useHighPbr ? tex : null;
              mats.floorMat.bumpScale = useHighPbr ? 0.07 : 0;
              mats.floorMat.roughnessMap = null;
              mats.floorMat.needsUpdate = true;
              T.activeFloorSet = Object.assign({}, T.activeFloorSet || {}, { map: tex, bumpMap: useHighPbr ? tex : null });
              T.activeFloorTex = tex;
            }
          });
        }
        const doorSrc = resolveRePbrSource(rePair.doorKeys || [rePair.door], pbrPacksOrder);
        if (doorSrc && mats.doorMat) {
          fetchPbrTex(doorSrc, 1, 1).then((tex) => {
            if (tex && T.liveEnvMats === mats && mats.doorMat) {
              mats.doorMat.map = tex;
              mats.doorMat.needsUpdate = true;
            }
          });
        }
        const ceilSrc = resolveRePbrSource(rePair.ceilKeys || [rePair.ceil], [T.pbrPack, rePbr, reFloor18].filter(Boolean));
        if (ceilSrc && mats.ceilMat) {
          fetchPbrTex(ceilSrc, 4, 10).then((tex) => {
            if (tex && T.liveEnvMats === mats && mats.ceilMat) {
              mats.ceilMat.map = tex;
              mats.ceilMat.color.setHex(rePair.ceilTint || 0x9ca3af);
              mats.ceilMat.needsUpdate = true;
            }
          });
        }
        return;
      }

      if (!T.pbrPack) return;
      const pair = SECTOR_PBR_KEYS[themeKey] || SECTOR_PBR_KEYS.re_corridor;
      if (pair && pair.wall && mats.wallMat) {
        T.pbrPack.getPbrTexture(pair.wall, 8, 1).then((tex) => {
          if (tex && T.liveEnvMats === mats && mats.wallMat) {
            mats.wallMat.map = tex;
            mats.wallMat.color.setHex(0xe2e8f0);
            mats.hasRemoteWall = true;
            mats.wallMat.bumpMap = useHighPbr ? tex : null;
            mats.wallMat.bumpScale = useHighPbr ? 0.06 : 0;
            mats.wallMat.roughnessMap = null;
            mats.wallMat.needsUpdate = true;
            syncPbrPillarTextures(mats.pillarMats, tex, useHighPbr);
          }
        });
      }
      if (pair && pair.floor && mats.floorMat) {
        T.pbrPack.getPbrTexture(pair.floor, 2, 8).then((tex) => {
          if (tex && T.liveEnvMats === mats && mats.floorMat) {
            mats.floorMat.map = tex;
            mats.hasRemoteFloor = true;
            mats.floorMat.bumpMap = useHighPbr ? tex : null;
            mats.floorMat.bumpScale = useHighPbr ? 0.06 : 0;
            mats.floorMat.roughnessMap = null;
            mats.floorMat.needsUpdate = true;
            T.activeFloorSet = Object.assign({}, T.activeFloorSet || {}, {
              map: tex,
              bumpMap: useHighPbr ? tex : null
            });
            T.activeFloorTex = tex;
          }
        });
      }
      if (SHARED_PBR_KEYS.ceil && mats.ceilMat) {
        T.pbrPack.getPbrTexture(SHARED_PBR_KEYS.ceil, 4, 10).then((tex) => {
          if (tex && T.liveEnvMats === mats && mats.ceilMat) {
            mats.ceilMat.map = tex;
            mats.ceilMat.color.setHex(0xdbeafe);
            mats.ceilMat.needsUpdate = true;
          }
        });
      }
      if (SHARED_PBR_KEYS.door && mats.doorMat) {
        T.pbrPack.getPbrTexture(SHARED_PBR_KEYS.door, 1, 1).then((tex) => {
          if (tex && T.liveEnvMats === mats && mats.doorMat) {
            mats.doorMat.map = tex;
            mats.doorMat.needsUpdate = true;
          }
        });
      }
    }

    function applyEnvPropsAndVfx(cfg, corridorW, corridorH) {
      if (!T.corridorGroup) return;
      const isReTheme = !!(T.currentTheme && String(T.currentTheme).indexOf('re_abyss_') === 0);
      const isVolcanic = (cfg.style === 'reactor' || cfg.style === 'flesh');
      const isContainment = (cfg.style === 'corridor' || cfg.style === 'biolab' || cfg.style === 'mansion' || cfg.style === 'sra');

      if (isContainment && !isReTheme) {
        const teslaGrp = new THREE.Group();
        teslaGrp.position.set(0, corridorH * 0.42, -26.5);
        const arcMat = new THREE.MeshBasicMaterial({
          color: 0x38bdf8,
          transparent: true,
          opacity: 0.72,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
          side: THREE.DoubleSide
        });
        const arcPlane = new THREE.Mesh(new THREE.PlaneGeometry(corridorW * 0.86, 3.2), arcMat);
        teslaGrp.add(arcPlane);
        const gateTexMat = new THREE.MeshBasicMaterial({
          color: 0xe2e8f0,
          transparent: true,
          opacity: 0.92,
          depthWrite: false,
          side: THREE.DoubleSide
        });
        const gatePlane = new THREE.Mesh(new THREE.PlaneGeometry(corridorW * 0.92, corridorH * 0.92), gateTexMat);
        gatePlane.visible = false;
        gatePlane.position.z = -0.15;
        teslaGrp.add(gatePlane);
        T.corridorGroup.add(teslaGrp);
        T.envVfxMeshes.push({ kind: 'teslaArc', mesh: arcPlane, mat: arcMat, vfxKey: 'vfx_s19_tesla_arc', gatePlane, gateTexMat, propKey: TRIPO_PROP_KEYS.teslaGate, phase: 0 });
      }
      if (isVolcanic) {
        for (const side of [-1, 1]) {
          const lavaMat = new THREE.MeshBasicMaterial({
            color: 0xfb923c,
            transparent: true,
            opacity: 0.68,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
            side: THREE.DoubleSide
          });
          const lavaPlane = new THREE.Mesh(new THREE.PlaneGeometry(3.8, 3.6), lavaMat);
          lavaPlane.position.set(side * (corridorW * 0.34), 1.8, -18 - (side > 0 ? 5 : 0));
          T.corridorGroup.add(lavaPlane);
          T.envVfxMeshes.push({ kind: 'lava', mesh: lavaPlane, mat: lavaMat, vfxKey: 'vfx_s19_lava_eruption', phase: side > 0 ? 1.4 : 0 });
        }
      }
      syncEnvVfxTextures();
    }

    function syncEnvVfxTextures() {
      for (let i = 0; i < T.envVfxMeshes.length; i++) {
        const item = T.envVfxMeshes[i];
        if (T.vfxPack && item.vfxKey && item.mat && !item.mat.map) {
          T.vfxPack.getVfxTexture(item.vfxKey).then((tex) => {
            if (tex && item.mat && !item.mat.map) {
              item.mat.map = tex;
              item.mat.color.setHex(0xffffff);
              item.mat.needsUpdate = true;
            }
          });
        }
        if (T.tripoPack && item.propKey && item.gateTexMat && !item.gateTexMat.map) {
          T.tripoPack.getRefTexture(item.propKey).then((tex) => {
            if (tex && item.gateTexMat && !item.gateTexMat.map) {
              item.gateTexMat.map = tex;
              item.gateTexMat.needsUpdate = true;
              if (item.gatePlane) item.gatePlane.visible = true;
            }
          });
        }
      }
    }

    function buildSectorEnvironment(themeKey) {
      const cfg = SECTOR_THEMES[themeKey] || SECTOR_THEMES.re_corridor;
      T.currentTheme = themeKey;
      clearGroup(T.corridorGroup);
      T.alertLights = [];
      T.propsAnimated = [];
      T.envVfxMeshes = [];
      T.rainPoints = null;
      T.bubblePoints = null;
      T.lightningTimer = 6.0 + Math.random() * 5.0;
      T.lightningFlashTimer = 0;

      const isReAbyss = typeof themeKey === 'string' && themeKey.indexOf('re_abyss_') === 0;
      T.scene.background = new THREE.Color(cfg.fog);
      T.scene.fog = isReAbyss
        ? new THREE.Fog(cfg.fog, 22, 66)
        : new THREE.FogExp2(cfg.fog, cfg.fogDen);

      const corridorW = 12.6;
      const corridorH = 8.6;
      const corridorL = 56;
      const isOpenAir = cfg.style === 'helipad';
      const isVolcanic = (cfg.style === 'reactor' || cfg.style === 'flesh');
      const isUnderwater = (cfg.style === 'underwater');
      const isContainment = (cfg.style === 'corridor' || cfg.style === 'biolab' || cfg.style === 'mansion' || cfg.style === 'sra');

      T.emberPoints = null;
      T.lavaMat = null;

      // Select procedural PBR floor & wall textures per sector theme (RE Abyss uses dedicated horror set, zero hazard grates)
      let floorSet = isReAbyss ? (T.procTex.reHorrorFloor || T.procTex.wetAsphaltFloor) : T.procTex.containmentFloor;
      let wallSet = isReAbyss ? (T.procTex.reHorrorWall || T.procTex.obsidianWall) : T.procTex.containmentWall;
      let floorMat;

      if (isReAbyss) {
        floorMat = new THREE.MeshStandardMaterial({
          color: 0xffffff,
          map: floorSet.map,
          bumpMap: floorSet.bumpMap,
          bumpScale: 0.11,
          roughnessMap: floorSet.roughnessMap,
          roughness: 0.86,
          metalness: 0.22
        });
      } else if (isVolcanic) {
        floorSet = T.procTex.obsidianFloor;
        wallSet = T.procTex.obsidianWall;
        floorMat = new THREE.MeshStandardMaterial({
          color: 0xffffff,
          map: floorSet.map,
          bumpMap: floorSet.bumpMap,
          bumpScale: 0.16,
          roughnessMap: floorSet.roughnessMap,
          roughness: 0.72,
          metalness: 0.28,
          emissive: 0xff5a1f,
          emissiveMap: floorSet.emissiveMap,
          emissiveIntensity: 0.92
        });
        T.lavaMat = floorMat;
      } else if (isUnderwater) {
        floorSet = T.procTex.underwaterFloor;
        floorMat = new THREE.MeshStandardMaterial({
          color: 0xe0f2fe,
          map: floorSet.map,
          bumpMap: floorSet.bumpMap,
          bumpScale: 0.08,
          roughnessMap: floorSet.roughnessMap,
          roughness: 0.36,
          metalness: 0.42,
          emissive: 0x0ea5e9,
          emissiveMap: floorSet.emissiveMap,
          emissiveIntensity: 0.58
        });
      } else if (isOpenAir) {
        floorSet = T.procTex.wetAsphaltFloor;
        floorMat = new THREE.MeshStandardMaterial({
          color: 0xffffff,
          map: floorSet.map,
          bumpMap: floorSet.bumpMap,
          bumpScale: 0.09,
          roughnessMap: floorSet.roughnessMap,
          roughness: 0.85,
          metalness: 0.25
        });
      } else {
        floorMat = new THREE.MeshStandardMaterial({
          color: 0xffffff,
          map: floorSet.map,
          bumpMap: floorSet.bumpMap,
          bumpScale: 0.1,
          roughnessMap: floorSet.roughnessMap,
          roughness: 0.88,
          metalness: 0.32
        });
      }
      T.activeFloorSet = floorSet;
      T.activeFloorTex = floorSet.map;

      const floorMesh = new THREE.Mesh(new THREE.PlaneGeometry(corridorW + 18, corridorL + 20), floorMat);
      floorMesh.rotation.x = -Math.PI / 2;
      floorMesh.position.set(0, 0, -22);
      T.corridorGroup.add(floorMesh);

      // Rising 3D Volcanic Embers / Atmospheric Dust / Spores (64x64 soft radial glow, zero shadowBlur)
      const emberTex = createSoftEmberTexture();
      const emberCount = isVolcanic ? 180 : 85;
      const eGeo = new THREE.BufferGeometry();
      const ePos = new Float32Array(emberCount * 3);
      for (let i = 0; i < emberCount; i++) {
        ePos[i * 3] = (Math.random() - 0.5) * 14;
        ePos[i * 3 + 1] = Math.random() * corridorH;
        ePos[i * 3 + 2] = -Math.random() * 40;
      }
      eGeo.setAttribute('position', new THREE.BufferAttribute(ePos, 3));
      const eMat = new THREE.PointsMaterial({
        color: isVolcanic ? 0xfb923c : (cfg.style === 'biolab' ? 0x34d399 : cfg.accent),
        map: emberTex,
        size: isVolcanic ? 0.36 : 0.24,
        transparent: true,
        opacity: isVolcanic ? 0.92 : 0.78,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        sizeAttenuation: true
      });
      T.emberPoints = new THREE.Points(eGeo, eMat);
      T.emberPoints.userData = { totalCount: emberCount };
      applyEmberDrawRange();
      T.corridorGroup.add(T.emberPoints);

      // Left & Right 3D PBR Walls
      const useHighPbr = !isMobileDevice() && T.qualityMode !== 'eco';
      const wallMat = new THREE.MeshStandardMaterial({
        color: isReAbyss ? 0xcfc2be : (isVolcanic ? 0xd6c7c7 : cfg.wall),
        map: wallSet.map,
        bumpMap: useHighPbr ? wallSet.bumpMap : null,
        bumpScale: useHighPbr ? 0.14 : 0,
        roughnessMap: useHighPbr ? wallSet.roughnessMap : null,
        roughness: (isReAbyss || isVolcanic) ? 0.88 : 0.82,
        metalness: (isReAbyss || isVolcanic) ? 0.18 : 0.34
      });
      const wallH = isOpenAir ? 2.4 : corridorH;
      const wallGeoFront = new THREE.BoxGeometry(0.6, wallH, 34);
      const leftWall = new THREE.Mesh(wallGeoFront, wallMat);
      leftWall.position.set(-corridorW * 0.5, wallH * 0.5, -13);
      T.corridorGroup.add(leftWall);

      const rightWall = new THREE.Mesh(wallGeoFront, wallMat);
      rightWall.position.set(corridorW * 0.5, wallH * 0.5, -13);
      T.corridorGroup.add(rightWall);

      // 90-Degree Turn Side-Corridor Wing Walls
      const wingGeo = new THREE.BoxGeometry(14, wallH, 0.6);
      const leftWingBack = new THREE.Mesh(wingGeo, wallMat);
      leftWingBack.position.set(-corridorW * 0.5 - 7, wallH * 0.5, -42);
      T.corridorGroup.add(leftWingBack);
      const rightWingBack = new THREE.Mesh(wingGeo, wallMat);
      rightWingBack.position.set(corridorW * 0.5 + 7, wallH * 0.5, -42);
      T.corridorGroup.add(rightWingBack);

      // Ceiling (unless open-air helipad/street)
      let ceilMat = null;
      if (!isOpenAir) {
        const ceilMap = isReAbyss && T.procTex.reHorrorCeil ? T.procTex.reHorrorCeil.map : (T.procTex.reHorrorCeil ? T.procTex.reHorrorCeil.map : wallSet.map);
        ceilMat = new THREE.MeshStandardMaterial({
          color: isReAbyss ? 0x9e9094 : cfg.ceil,
          map: ceilMap || null,
          roughness: 0.86,
          metalness: isReAbyss ? 0.18 : 0.28
        });
        const ceilMesh = new THREE.Mesh(new THREE.PlaneGeometry(corridorW + 16, corridorL + 16), ceilMat);
        ceilMesh.rotation.x = Math.PI / 2;
        ceilMesh.position.set(0, corridorH, -22);
        T.corridorGroup.add(ceilMesh);
      } else {
        // Stormy sky rain particles for Sector 08 wet asphalt street (soft glow texture, zero square points)
        const rainGeo = new THREE.BufferGeometry();
        const rainCount = 320;
        const posArr = new Float32Array(rainCount * 3);
        for (let i = 0; i < rainCount; i++) {
          posArr[i * 3] = (Math.random() - 0.5) * 18;
          posArr[i * 3 + 1] = Math.random() * 10;
          posArr[i * 3 + 2] = -Math.random() * 38;
        }
        rainGeo.setAttribute('position', new THREE.BufferAttribute(posArr, 3));
        const rainMat = new THREE.PointsMaterial({
          color: 0x93c5fd,
          map: emberTex,
          size: 0.22,
          transparent: true,
          opacity: 0.65,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
          sizeAttenuation: true
        });
        T.rainPoints = new THREE.Points(rainGeo, rainMat);
        T.rainPoints.userData = { totalCount: rainCount };
        applyRainDrawRange();
        T.corridorGroup.add(T.rainPoints);
      }

      if (isUnderwater) {
        const bubbleCount = 110;
        const bGeo = new THREE.BufferGeometry();
        const bPos = new Float32Array(bubbleCount * 3);
        for (let i = 0; i < bubbleCount; i++) {
          bPos[i * 3] = (Math.random() - 0.5) * (corridorW - 1.2);
          bPos[i * 3 + 1] = Math.random() * corridorH;
          bPos[i * 3 + 2] = -Math.random() * 40;
        }
        bGeo.setAttribute('position', new THREE.BufferAttribute(bPos, 3));
        const bMat = new THREE.PointsMaterial({
          color: 0xbae6fd,
          map: emberTex,
          size: 0.30,
          transparent: true,
          opacity: 0.66,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
          sizeAttenuation: true
        });
        T.bubblePoints = new THREE.Points(bGeo, bMat);
        T.bubblePoints.userData = { totalCount: bubbleCount };
        applyBubbleDrawRange();
        T.corridorGroup.add(T.bubblePoints);
      }

      // Overhead longitudinal industrial pipes for A/C/F/G SCP containment corridors
      const pipeDarkMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.46, metalness: 0.72 });
      const pipeWarnMat = new THREE.MeshStandardMaterial({ color: 0x9a3412, roughness: 0.5, metalness: 0.55 });
      if (isContainment) {
        for (const side of [-1, 1]) {
          const mainPipe = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 44, 10), pipeDarkMat);
          mainPipe.rotation.x = Math.PI * 0.5;
          mainPipe.position.set(side * (corridorW * 0.5 - 1.35), corridorH - 0.95, -20);
          T.corridorGroup.add(mainPipe);

          const subPipe = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 44, 8), pipeWarnMat);
          subPipe.rotation.x = Math.PI * 0.5;
          subPipe.position.set(side * (corridorW * 0.5 - 1.95), corridorH - 0.72, -20);
          T.corridorGroup.add(subPipe);
        }
      }

      // Far-End 3D Sliding Blast Doors (animated on segment turns!)
      const reDoorMap = (isReAbyss && T.procTex.reHorrorDoor) ? (T.procTex.reHorrorDoor.map || T.procTex.reHorrorDoor) : null;
      const doorMat = new THREE.MeshStandardMaterial({
        color: isReAbyss ? 0xcfc2be : 0xe2e8f0, map: reDoorMap || T.procTex.door, roughness: isReAbyss ? 0.68 : 0.48, metalness: isReAbyss ? 0.35 : 0.62
      });
      const doorGeo = new THREE.BoxGeometry(corridorW * 0.52, corridorH, 0.7);
      T.doorLeft = new THREE.Mesh(doorGeo, doorMat);
      T.doorLeft.position.set(-corridorW * 0.26, corridorH * 0.5, -42.5);
      T.corridorGroup.add(T.doorLeft);

      T.doorRight = new THREE.Mesh(doorGeo, doorMat);
      T.doorRight.position.set(corridorW * 0.26, corridorH * 0.5, -42.5);
      T.corridorGroup.add(T.doorRight);

      // Repeating 3D Architectural Ribs, PBR Pillars, Metallic Frames & Pulsing Warning Bands
      const pillarMats = createPbrPillarMaterials(wallSet, cfg, {
        isMobile: isMobileDevice(),
        isEco: T.qualityMode === 'eco'
      });
      const ribMat = pillarMats.ribMat;
      const metalTrimMat = pillarMats.metalTrimMat;
      const lightStripMat = pillarMats.accentBandMat;
      const alertStripMat = pillarMats.warnBandMat;
      const glassMat = new THREE.MeshStandardMaterial({
        color: 0x38bdf8, emissive: 0x0369a1, emissiveIntensity: 0.35,
        transparent: true, opacity: 0.22, roughness: 0.12, metalness: 0.2, side: THREE.DoubleSide
      });
      const coneMat = new THREE.MeshBasicMaterial({
        color: cfg.alert, transparent: true, opacity: 0.16,
        blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide
      });
      const colGeo = new THREE.BoxGeometry(0.75, wallH, 0.75);
      const collarGeo = new THREE.BoxGeometry(0.86, 0.28, 0.86);
      const colBandGeo = new THREE.BoxGeometry(0.88, 0.11, 0.48);
      const beamGeo = new THREE.BoxGeometry(corridorW, 0.55, 0.75);
      const stripHousingGeo = new THREE.BoxGeometry(corridorW * 0.40, 0.08, 0.32);
      const stripGeo = new THREE.BoxGeometry(corridorW * 0.38, 0.11, 0.22);

      for (let z = -2; z >= -38; z -= 6.5) {
        // Side PBR columns / bulkhead ribs with metallic collar & pulsing warning band
        const colL = new THREE.Mesh(colGeo, ribMat);
        colL.position.set(-corridorW * 0.5 + 0.35, wallH * 0.5, z);
        T.corridorGroup.add(colL);

        const colR = new THREE.Mesh(colGeo, ribMat);
        colR.position.set(corridorW * 0.5 - 0.35, wallH * 0.5, z);
        T.corridorGroup.add(colR);

        const collarY = isOpenAir ? 1.8 : 2.6;
        for (const side of [-1, 1]) {
          const collar = new THREE.Mesh(collarGeo, metalTrimMat);
          collar.position.set(side * (corridorW * 0.5 - 0.35), collarY, z);
          T.corridorGroup.add(collar);
          if (!isReAbyss) {
            const warnStrip = new THREE.Mesh(colBandGeo, alertStripMat);
            warnStrip.position.set(side * (corridorW * 0.5 - 0.35), collarY, z);
            T.corridorGroup.add(warnStrip);
          }
        }

        if (!isOpenAir) {
          // Overhead bulkhead truss beam
          const beam = new THREE.Mesh(beamGeo, ribMat);
          beam.position.set(0, corridorH - 0.25, z);
          T.corridorGroup.add(beam);

          if (!isReAbyss) {
            // Metallic housing + glowing ceiling fluorescent strip (SCP only)
            const stripHousing = new THREE.Mesh(stripHousingGeo, metalTrimMat);
            stripHousing.position.set(0, corridorH - 0.48, z);
            T.corridorGroup.add(stripHousing);
            const strip = new THREE.Mesh(stripGeo, lightStripMat);
            strip.position.set(0, corridorH - 0.55, z);
            T.corridorGroup.add(strip);
          }

          // Rotating emergency warning beacon on alternating containment beams (SCP only)
          if (isContainment && !isReAbyss && Math.abs(Math.round(z)) % 13 === 2) {
            const beaconGrp = new THREE.Group();
            beaconGrp.position.set(0, corridorH - 0.78, z);
            const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 0.22, 10), alertStripMat);
            beaconGrp.add(cap);
            const coneGeo = new THREE.ConeGeometry(1.1, 4.4, 12, 1, true);
            const coneA = new THREE.Mesh(coneGeo, coneMat);
            coneA.rotation.z = Math.PI * 0.5;
            coneA.position.x = 2.2;
            beaconGrp.add(coneA);
            const coneB = new THREE.Mesh(coneGeo, coneMat);
            coneB.rotation.z = -Math.PI * 0.5;
            coneB.position.x = -2.2;
            beaconGrp.add(coneB);
            T.corridorGroup.add(beaconGrp);
            T.propsAnimated.push({ mesh: beaconGrp, axis: 'y', speed: 2.6 });
          }
        } else {
          // Wet street emergency beacon posts
          const postL = new THREE.Mesh(new THREE.BoxGeometry(0.35, 3.2, 0.35), ribMat);
          postL.position.set(-corridorW * 0.5 + 0.4, 1.6, z);
          T.corridorGroup.add(postL);
          const lampL = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 8), alertStripMat);
          lampL.position.set(-corridorW * 0.5 + 0.4, 3.3, z);
          T.corridorGroup.add(lampL);
        }

        // Sector-specific 3D set pieces (PBR textured + metallic framed warning rings!)
        if (cfg.style === 'biolab' && !isReAbyss) {
          const tankMat = new THREE.MeshStandardMaterial({
            color: 0x10b981, emissive: 0x059669, emissiveIntensity: 0.48, transparent: true, opacity: 0.58, roughness: 0.14
          });
          for (const side of [-1, 1]) {
            const tankGrp = new THREE.Group();
            tankGrp.position.set(side * (corridorW * 0.5 - 1.15), 0, z - 3.2);
            const tank = new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.52, 3.4, 12), tankMat);
            tank.position.y = 1.7;
            tankGrp.add(tank);
            const capTop = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.56, 0.24, 12), metalTrimMat);
            capTop.position.y = 3.42;
            tankGrp.add(capTop);
            const capBot = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.62, 0.24, 12), metalTrimMat);
            capBot.position.y = 0.12;
            tankGrp.add(capBot);
            const tankRing = createFramedWarningRing(0.55, 0.04, metalTrimMat, lightStripMat, 16);
            tankRing.rotation.x = Math.PI * 0.5;
            tankRing.position.y = 1.7;
            tankGrp.add(tankRing);
            T.corridorGroup.add(tankGrp);
          }
        } else if (cfg.style === 'reactor') {
          // Sculpted jagged volcanic columns reusing sector PBR wall texture + metallic framed warning band
          for (const side of [-1, 1]) {
            const pH = 4.6 + ((Math.abs(Math.round(z)) + (side > 0 ? 1 : 0)) % 3) * 1.1;
            const col = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.92, pH, 9), pillarMats.pillarMat);
            col.position.set(side * (corridorW * 0.5 - 1.0), pH * 0.5, z - 3.0);
            col.rotation.z = side * -0.08;
            T.corridorGroup.add(col);

            const frameBand = new THREE.Mesh(new THREE.BoxGeometry(0.22, pH * 0.68, 0.26), metalTrimMat);
            frameBand.position.set(side * (corridorW * 0.5 - 1.48), pH * 0.36, z - 2.8);
            T.corridorGroup.add(frameBand);
            const vein = new THREE.Mesh(new THREE.BoxGeometry(0.11, pH * 0.62, 0.14), alertStripMat);
            vein.position.set(side * (corridorW * 0.5 - 1.54), pH * 0.36, z - 2.8);
            T.corridorGroup.add(vein);
          }
        } else if (cfg.style === 'sra') {
          const ring = createFramedWarningRing(4.35, 0.09, metalTrimMat, lightStripMat, 28);
          ring.position.set(0, 3.5, z - 3.2);
          T.corridorGroup.add(ring);
          T.propsAnimated.push({ mesh: ring, speed: (z % 2 === 0 ? 0.6 : -0.6) });
        } else if (cfg.style === 'underwater') {
          // Underwater glass arch canopy + structural ribs + caustic shimmer strip
          const archRib = new THREE.Mesh(
            new THREE.TorusGeometry(corridorW * 0.49, 0.24, 8, 24, Math.PI),
            ribMat
          );
          archRib.position.set(0, 2.2, z - 3.2);
          T.corridorGroup.add(archRib);

          const glassCanopy = new THREE.Mesh(
            new THREE.CylinderGeometry(corridorW * 0.48, corridorW * 0.48, 6.2, 16, 1, true, 0, Math.PI),
            glassMat
          );
          glassCanopy.rotation.z = Math.PI * 0.5;
          glassCanopy.rotation.y = Math.PI * 0.5;
          glassCanopy.position.set(0, 2.2, z - 3.2);
          T.corridorGroup.add(glassCanopy);

          const causticPatch = new THREE.Mesh(
            new THREE.PlaneGeometry(4.2, 2.2),
            new THREE.MeshBasicMaterial({
              color: 0x7dd3fc, transparent: true, opacity: 0.14,
              blending: THREE.AdditiveBlending, depthWrite: false
            })
          );
          causticPatch.rotation.x = -Math.PI * 0.5;
          causticPatch.position.set((Math.sin(z) * 1.8), 0.04, z - 2.6);
          T.corridorGroup.add(causticPatch);
        } else if (cfg.style === 'flesh') {
          // Organic pulsing pillars reusing sector PBR wall texture + metallic framed pulsing warning rings
          for (const side of [-1, 1]) {
            const pGrp = new THREE.Group();
            pGrp.position.set(side * (corridorW * 0.5 - 1.05), 0, z - 3.2);
            const segCount = 4;
            for (let s = 0; s < segCount; s++) {
              const rTop = 0.48 + Math.sin(s * 1.4) * 0.16;
              const rBot = 0.62 - s * 0.04;
              const segMesh = new THREE.Mesh(
                new THREE.CylinderGeometry(rTop, rBot, 1.55, 10),
                pillarMats.pillarMat
              );
              segMesh.position.set(Math.sin(s * 1.2) * 0.14 * side, 0.78 + s * 1.42, 0);
              segMesh.rotation.z = Math.cos(s * 1.1) * 0.09 * side;
              pGrp.add(segMesh);
            }
            const veinRing = createFramedWarningRing(0.60, 0.055, metalTrimMat, alertStripMat, 16);
            veinRing.rotation.x = Math.PI * 0.5;
            veinRing.position.y = 2.5;
            pGrp.add(veinRing);
            T.corridorGroup.add(pGrp);
            T.propsAnimated.push({
              mesh: pGrp,
              kind: 'pulsePillar',
              phase: Math.abs(z) * 0.4 + (side > 0 ? 1.5 : 0),
              speed: 2.2
            });
          }
        }
      }

      // Dynamic Pulsing Emergency Lights along the corridor
      for (let i = 0; i < 3; i++) {
        const lightColor = i === 1 ? cfg.alert : cfg.accent;
        const pl = new THREE.PointLight(lightColor, 2.5, 26, 1.5);
        pl.position.set(i === 1 ? 0 : (i === 0 ? -3.5 : 3.5), 5.6, -7 - i * 13);
        pl.castShadow = false;
        T.corridorGroup.add(pl);
        T.alertLights.push({ light: pl, phase: i * 2.1, baseInt: 2.4, baseColor: lightColor });
      }

      T.liveEnvMats = {
        floorMat,
        wallMat,
        ceilMat,
        doorMat,
        pillarMats,
        procFloorSet: floorSet,
        procWallSet: wallSet,
        hasRemoteFloor: false,
        hasRemoteWall: false,
        themeKey
      };
      applyPbrQualityProfile(T.liveEnvMats, T.procTex, T.pbrPack, {
        isMobile: isMobileDevice(),
        isEco: T.qualityMode === 'eco'
      });
      applyRemotePbrToEnv(themeKey);
      applyEnvPropsAndVfx(cfg, corridorW, corridorH);
    }

    function handleWebglContextLost(ev) {
      if (ev && typeof ev.preventDefault === 'function') ev.preventDefault();
      T.contextLost = true;
      T.ready = false;
      T.glStatus = 'LOST';
      const wc = document.getElementById('webglCanvas');
      if (wc) wc.style.display = 'none';
      // Mark any currently mounted GLB boss unsafe so context restore won't immediately re-crash
      T.enemyMeshes.forEach((entry) => {
        if (entry && entry.glbState && entry.bossKey) {
          T.glbUnsafe[entry.bossKey] = true;
        }
      });
      if (typeof updateDiagStatus === 'function') updateDiagStatus(true);
    }

    function handleWebglContextRestored() {
      T.contextLost = false;
      T.glStatus = 'OK';
      const wc = document.getElementById('webglCanvas');
      if (wc) wc.style.display = 'block';
      T.ready = true;
      try {
        resize(window.innerWidth, window.innerHeight);
        if (T.currentTheme) buildSectorEnvironment(T.currentTheme);
      } catch (err) {
        reportRuntimeError('GL Restore', err);
      }
      if (typeof updateDiagStatus === 'function') updateDiagStatus(true);
    }

    function init() {
      if (T.ready) return true;
      if (typeof THREE === 'undefined') {
        T.glStatus = '2D';
        return false;
      }
      const webglCanvas = document.getElementById('webglCanvas');
      if (!webglCanvas) {
        T.glStatus = '2D';
        return false;
      }
      if (!T.contextListenersBound) {
        webglCanvas.addEventListener('webglcontextlost', handleWebglContextLost, false);
        webglCanvas.addEventListener('webglcontextrestored', handleWebglContextRestored, false);
        T.contextListenersBound = true;
      }
      const isMobile = isMobileDevice();
      try {
        T.renderer = new THREE.WebGLRenderer({
          canvas: webglCanvas,
          antialias: !isMobile,
          alpha: false,
          powerPreference: isMobile ? 'default' : 'high-performance'
        });
      } catch (err) {
        T.glStatus = '2D';
        webglCanvas.style.display = 'none';
        return false;
      }
      T.renderer.toneMapping = THREE.ACESFilmicToneMapping;
      T.renderer.toneMappingExposure = 1.15;
      if (THREE.SRGBColorSpace) {
        T.renderer.outputColorSpace = THREE.SRGBColorSpace;
      }
      T.renderer.shadowMap.enabled = false;
      T.renderer.setPixelRatio(getEffectiveDpr());
      T.renderer.setSize(window.innerWidth, window.innerHeight, false);

      T.scene = new THREE.Scene();
      T.camera = new THREE.PerspectiveCamera(58, window.innerWidth / Math.max(1, window.innerHeight), 0.2, 110);
      T.camera.position.set(0, 2.35, 3.2);

      T.raycaster = new THREE.Raycaster();
      T.ndc = new THREE.Vector2();
      T.camPos = new THREE.Vector3(0, 2.35, 3.2);
      T.camTarget = new THREE.Vector3(0, 2.15, -24);
      T.tmpVec = new THREE.Vector3();

      // Lighting Rig (zero shadowMap for Pixel 5 stability)
      T.ambientLight = new THREE.AmbientLight(0xdbeafe, 0.85);
      T.scene.add(T.ambientLight);
      T.hemiLight = new THREE.HemisphereLight(0xbae6fd, 0x1e293b, 0.75);
      T.scene.add(T.hemiLight);
      T.dirLight = new THREE.DirectionalLight(0xffffff, 0.8);
      T.dirLight.position.set(3, 10, 6);
      T.dirLight.castShadow = false;
      T.scene.add(T.dirLight);

      // Muzzle Flash Dynamic PointLight (60ms warm flash, eco mode off)
      T.muzzleLight = new THREE.PointLight(0xffad33, 0, 22, 1.4);
      T.muzzleLight.position.set(0.35, 1.7, 1.2);
      T.muzzleLight.castShadow = false;
      T.scene.add(T.muzzleLight);

      // v12.0 RE Exclusive 3D Tactical Flashlight SpotLight + Additive Aim Halo (castShadow = false)
      T.flashlightTarget = new THREE.Object3D();
      T.flashlightTarget.position.set(0, 1.9, -18);
      T.scene.add(T.flashlightTarget);
      T.flashlight = new THREE.SpotLight(0xfff4d6, 0, 48, Math.PI * 0.24, 0.52, 1.15);
      T.flashlight.position.set(0.28, 2.1, 2.4);
      T.flashlight.castShadow = false;
      T.flashlight.target = T.flashlightTarget;
      T.scene.add(T.flashlight);
      const fhMat = new THREE.MeshBasicMaterial({
        color: 0xfff7dc,
        map: createSoftEmberTexture(),
        transparent: true,
        opacity: 0.26,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide
      });
      T.flashlightHalo = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 5.6), fhMat);
      T.flashlightHalo.visible = false;
      T.scene.add(T.flashlightHalo);

      T.worldGroup = new THREE.Group();
      T.corridorGroup = new THREE.Group();
      T.dynamicGroup = new THREE.Group();
      T.fxGroup = new THREE.Group();
      T.worldGroup.add(T.corridorGroup);
      T.worldGroup.add(T.dynamicGroup);
      T.worldGroup.add(T.fxGroup);
      T.scene.add(T.worldGroup);

      try {
        buildProceduralTextures();
        buildSectorEnvironment('re_corridor');
        initFxPools();
        initBranchGates();
      } catch (err) {
        reportRuntimeError('3D Init', err);
        T.ready = false;
        T.glStatus = '2D';
        webglCanvas.style.display = 'none';
        return false;
      }

      T.contextLost = false;
      T.glStatus = 'OK';
      webglCanvas.style.display = 'block';
      T.ready = true;
      if (typeof updateDiagStatus === 'function') updateDiagStatus(true);
      return true;
    }

    function initFxPools() {
      const pGeo = new THREE.BoxGeometry(0.18, 0.18, 0.18);
      for (let i = 0; i < 90; i++) {
        const mat = new THREE.MeshBasicMaterial({ color: 0xfde047, transparent: true, opacity: 1 });
        const m = new THREE.Mesh(pGeo, mat);
        m.visible = false;
        T.fxGroup.add(m);
        T.particles.push({ mesh: m, vx: 0, vy: 0, vz: 0, life: 0, maxLife: 0.5 });
      }
      const trGeo = new THREE.CylinderGeometry(0.035, 0.035, 1.0, 5);
      trGeo.rotateX(Math.PI * 0.5);
      for (let i = 0; i < 18; i++) {
        const mat = new THREE.MeshBasicMaterial({ color: 0xfde047, transparent: true, opacity: 0.9 });
        const m = new THREE.Mesh(trGeo, mat);
        m.visible = false;
        T.fxGroup.add(m);
        T.tracers.push({ mesh: m, life: 0, maxLife: 0.12 });
      }
      const swGeo = new THREE.RingGeometry(0.3, 0.55, 24);
      for (let i = 0; i < 12; i++) {
        const mat = new THREE.MeshBasicMaterial({ color: 0xfb923c, side: THREE.DoubleSide, transparent: true, opacity: 0.85 });
        const m = new THREE.Mesh(swGeo, mat);
        m.visible = false;
        T.fxGroup.add(m);
        T.shockwaves.push({ mesh: m, life: 0, maxLife: 0.35, maxScale: 6 });
      }

      // Continuous Arcade Dual-Player 3D Lightning Chains + Thick Laser Beams!
      for (let i = 0; i < 2; i++) {
        const coreGeo = new THREE.CylinderGeometry(0.065, 0.11, 1.0, 8);
        coreGeo.rotateX(Math.PI * 0.5);
        const coreMat = new THREE.MeshBasicMaterial({ color: i === 0 ? 0x38bdf8 : 0x22c55e, transparent: true, opacity: 0.92 });
        const coreMesh = new THREE.Mesh(coreGeo, coreMat);
        coreMesh.visible = false;
        T.fxGroup.add(coreMesh);

        const haloGeo = new THREE.CylinderGeometry(0.18, 0.24, 1.0, 8);
        haloGeo.rotateX(Math.PI * 0.5);
        const haloMat = new THREE.MeshBasicMaterial({ color: i === 0 ? 0xa855f7 : 0xfde047, transparent: true, opacity: 0.38 });
        const haloMesh = new THREE.Mesh(haloGeo, haloMat);
        haloMesh.visible = false;
        T.fxGroup.add(haloMesh);

        // 14-segment crackling 3D lightning chain!
        const pts = [];
        for (let k = 0; k < 14; k++) pts.push(new THREE.Vector3(0, 0, 0));
        const boltGeo = new THREE.BufferGeometry().setFromPoints(pts);
        const boltMat = new THREE.LineBasicMaterial({ color: i === 0 ? 0xc084fc : 0x86efac, transparent: true, opacity: 0.95 });
        const boltLine = new THREE.Line(boltGeo, boltMat);
        boltLine.visible = false;
        T.fxGroup.add(boltLine);

        // Glowing 3D impact flare sphere at beam destination
        const flareMesh = new THREE.Mesh(
          new THREE.SphereGeometry(0.38, 10, 10),
          new THREE.MeshBasicMaterial({ color: 0xfde047, transparent: true, opacity: 0.9 })
        );
        flareMesh.visible = false;
        T.fxGroup.add(flareMesh);

        const pts2 = [];
        for (let k = 0; k < 14; k++) pts2.push(new THREE.Vector3(0, 0, 0));
        const boltGeo2 = new THREE.BufferGeometry().setFromPoints(pts2);
        const boltMat2 = new THREE.LineBasicMaterial({ color: 0xfde047, transparent: true, opacity: 0.85 });
        const boltLine2 = new THREE.Line(boltGeo2, boltMat2);
        boltLine2.visible = false;
        T.fxGroup.add(boltLine2);

        // #56 Additive textured beam ribbon (laser / chain lightning / plasma wave)
        const vfxBeamMat = new THREE.MeshBasicMaterial({
          color: 0xffffff,
          transparent: true,
          opacity: 0.78,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
          side: THREE.DoubleSide
        });
        const vfxBeamPlane = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 1.0), vfxBeamMat);
        vfxBeamPlane.visible = false;
        T.fxGroup.add(vfxBeamPlane);

        T.contBeams.push({ coreMesh, coreMat, haloMesh, haloMat, boltLine, boltGeo, boltMat, boltLine2, boltGeo2, boltMat2, flareMesh, vfxBeamPlane, vfxBeamMat, sparkCd: 0 });
      }

      // #56 Reusable 12-slot additive 3D VFX billboard pool (barrel blast / cryo mist / lava eruption)
      T.vfxPlanes = [];
      for (let i = 0; i < 12; i++) {
        const vMat = new THREE.MeshBasicMaterial({
          color: 0xffffff,
          transparent: true,
          opacity: 0.85,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
          side: THREE.DoubleSide
        });
        const vMesh = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 1.0), vMat);
        vMesh.visible = false;
        T.fxGroup.add(vMesh);
        T.vfxPlanes.push({ mesh: vMesh, mat: vMat, life: 0, maxLife: 0.5, startScale: 1, endScale: 4 });
      }

      // #56 Additive 3D Shield Pulse Ring attached in front of camera when guard/shield active
      const shMat = new THREE.MeshBasicMaterial({
        color: 0x38bdf8,
        transparent: true,
        opacity: 0.42,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide
      });
      T.shieldPulseMesh = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 5.2), shMat);
      T.shieldPulseMesh.visible = false;
      T.fxGroup.add(T.shieldPulseMesh);

      // v9.9 2P Dual Resonance Overdrive 3D Gold-Blue Double-Helix Beam (AdditiveBlending, zero shadowBlur)
      {
        const odGroup = new THREE.Group();
        odGroup.visible = false;
        const hPts1 = []; const hPts2 = [];
        for (let k = 0; k < 20; k++) {
          hPts1.push(new THREE.Vector3(0, 0, 0));
          hPts2.push(new THREE.Vector3(0, 0, 0));
        }
        const helixGeoGold = new THREE.BufferGeometry().setFromPoints(hPts1);
        const helixMatGold = new THREE.LineBasicMaterial({ color: 0xfde047, transparent: true, opacity: 0.96, blending: THREE.AdditiveBlending, depthWrite: false });
        const helixGold = new THREE.Line(helixGeoGold, helixMatGold);

        const helixGeoCyan = new THREE.BufferGeometry().setFromPoints(hPts2);
        const helixMatCyan = new THREE.LineBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.96, blending: THREE.AdditiveBlending, depthWrite: false });
        const helixCyan = new THREE.Line(helixGeoCyan, helixMatCyan);

        const ribbonPlasmaMat = new THREE.MeshBasicMaterial({
          color: 0xfde047,
          transparent: true,
          opacity: 0.85,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
          side: THREE.DoubleSide
        });
        const ribbonPlasma = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 1.0), ribbonPlasmaMat);

        const ribbonLaserMat = new THREE.MeshBasicMaterial({
          color: 0x38bdf8,
          transparent: true,
          opacity: 0.82,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
          side: THREE.DoubleSide
        });
        const ribbonLaser = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 1.0), ribbonLaserMat);

        const coreOrbMat = new THREE.MeshBasicMaterial({
          color: 0xffffff,
          transparent: true,
          opacity: 0.9,
          blending: THREE.AdditiveBlending,
          depthWrite: false
        });
        const coreOrb = new THREE.Mesh(new THREE.SphereGeometry(0.95, 12, 12), coreOrbMat);

        odGroup.add(helixGold, helixCyan, ribbonPlasma, ribbonLaser, coreOrb);
        T.fxGroup.add(odGroup);
        T.dualOverdriveFx = {
          grp: odGroup,
          helixGold, helixGeoGold, helixMatGold,
          helixCyan, helixGeoCyan, helixMatCyan,
          ribbonPlasma, ribbonPlasmaMat,
          ribbonLaser, ribbonLaserMat,
          coreOrb, coreOrbMat,
          timer: 0, maxTimer: 2.5, targetNx: 0, targetZ: 0.48, sparkCd: 0
        };
      }

      // v9.8 Reusable 56-slot Soft-Glow 3D Particle Pool (boss rage fountain, blast door steam, crate dust)
      T.softParticles = [];
      const softGeo = new THREE.PlaneGeometry(1.0, 1.0);
      const softTex = createSoftEmberTexture();
      for (let i = 0; i < 56; i++) {
        const sMat = new THREE.MeshBasicMaterial({
          color: 0xffffff,
          map: softTex,
          transparent: true,
          opacity: 0.75,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
          side: THREE.DoubleSide
        });
        const sMesh = new THREE.Mesh(softGeo, sMat);
        sMesh.visible = false;
        T.fxGroup.add(sMesh);
        T.softParticles.push({
          mesh: sMesh, mat: sMat,
          vx: 0, vy: 0, vz: 0, drag: 0.92,
          startSize: 0.5, endSize: 1.6, baseOpacity: 0.75,
          life: 0, maxLife: 0.6
        });
      }

      // v9.8 16-Group 3D Impact Spark & Cryo Crystal Shard Pool (zero GC per hit)
      T.impactSparkPool = [];
      T.impactSparkCursor = 0;
      const sparkGeo = new THREE.BoxGeometry(0.07, 0.07, 0.36);
      const shardGeo = new THREE.OctahedronGeometry(0.16, 0);
      const impactRingGeo = new THREE.RingGeometry(0.24, 0.52, 16);
      for (let i = 0; i < 16; i++) {
        const grp = new THREE.Group();
        grp.visible = false;
        const mat = new THREE.MeshBasicMaterial({
          color: 0xfde047,
          transparent: true,
          opacity: 0.95,
          blending: THREE.AdditiveBlending,
          depthWrite: false
        });
        const ringMat = new THREE.MeshBasicMaterial({
          color: 0xfde047,
          transparent: true,
          opacity: 0.85,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
          side: THREE.DoubleSide
        });
        const sparkMeshes = [];
        const shardMeshes = [];
        const shardsMeta = [];
        for (let k = 0; k < 6; k++) {
          const sp = new THREE.Mesh(sparkGeo, mat);
          const sh = new THREE.Mesh(shardGeo, mat);
          sp.visible = false;
          sh.visible = false;
          grp.add(sp);
          grp.add(sh);
          sparkMeshes.push(sp);
          shardMeshes.push(sh);
          shardsMeta.push({ vx: 0, vy: 0, vz: 0, rx: 0, ry: 0 });
        }
        const ringMesh = new THREE.Mesh(impactRingGeo, ringMat);
        grp.add(ringMesh);
        T.fxGroup.add(grp);
        T.impactSparkPool.push({
          grp, mat, ringMat, ringMesh,
          sparkMeshes, shardMeshes, shardsMeta,
          life: 0, maxLife: 0.4, kind: 'spark', ringMaxScale: 1.6
        });
      }
    }

    function initBranchGates() {
      T.branchGroup = new THREE.Group();
      T.branchGroup.visible = false;
      const makeGate = (colorHex, side) => {
        const grp = new THREE.Group();
        const ring = new THREE.Mesh(
          new THREE.TorusGeometry(1.45, 0.12, 10, 28),
          new THREE.MeshBasicMaterial({ color: colorHex })
        );
        const core = new THREE.Mesh(
          new THREE.CircleGeometry(1.32, 24),
          new THREE.MeshBasicMaterial({ color: colorHex, transparent: true, opacity: 0.24, side: THREE.DoubleSide })
        );
        core.userData = { type: 'branch', side };
        grp.add(ring);
        grp.add(core);
        return { grp, ring, core };
      };
      const lg = makeGate(0x34d399, 'left');
      lg.grp.position.set(-2.9, 2.55, -13.5);
      const rg = makeGate(0xf43f5e, 'right');
      rg.grp.position.set(2.9, 2.55, -13.5);
      T.branchGroup.add(lg.grp);
      T.branchGroup.add(rg.grp);
      T.branchLeftMesh = lg;
      T.branchRightMesh = rg;
      T.dynamicGroup.add(T.branchGroup);
    }

    function resize(w, h) {
      if (!T.ready) return;
      T.renderer.setPixelRatio(getEffectiveDpr());
      T.renderer.setSize(w, h, false);
      T.camera.aspect = w / Math.max(1, h);
      T.camera.fov = (h > w) ? 68 : 56;
      T.camera.updateProjectionMatrix();
    }

    // Coordinate conversion: logical (nx in [-1,1], z in [0,1.2]) -> 3D world meters
    function toWorldPos(nx, z, yMeters) {
      const wx = nx * 4.55;
      const wz = -34.0 + Math.max(0, Math.min(1.22, z)) * 28.8;
      return { x: wx, y: yMeters || 0, z: wz };
    }

    function projectToScreen(nx, z, yOffsetPx) {
      if (!T.ready || !T.camera) return null;
      const wp = toWorldPos(nx, z, (yOffsetPx || 0) * -0.012);
      T.tmpVec.set(wp.x, wp.y, wp.z);
      T.tmpVec.project(T.camera);
      const sx = (T.tmpVec.x * 0.5 + 0.5) * W;
      const sy = (-T.tmpVec.y * 0.5 + 0.5) * H;
      const dist = Math.max(2.8, T.camera.position.distanceTo(new THREE.Vector3(wp.x, wp.y, wp.z)));
      const scale = Math.max(0.24, Math.min(1.85, 14.2 / dist));
      return { x: sx, y: sy, scale };
    }

    function triggerMuzzleFlash(colorHex, screenX, screenY) {
      if (!T.ready) return;
      if (T.qualityMode === 'eco') {
        if (T.muzzleLight) T.muzzleLight.intensity = 0;
        T.muzzleFlashTimer = 0;
      } else if (T.muzzleLight) {
        if (T.camera && T.tmpVec) {
          T.tmpVec.set(0.35, -0.35, -2.5).applyMatrix4(T.camera.matrixWorld);
          T.muzzleLight.position.copy(T.tmpVec);
        }
        T.muzzleLight.color.setHex(0xffae34);
        T.muzzleLight.intensity = 7.5;
        T.muzzleFlashTimer = 0.06;
      }
      // Spawn 3D tracer bolt from gun into 3D ray destination
      const slot = T.tracers.find(tr => tr.life <= 0);
      if (slot && T.camera) {
        T.ndc.set((screenX / Math.max(1, W)) * 2 - 1, -(screenY / Math.max(1, H)) * 2 + 1);
        T.raycaster.setFromCamera(T.ndc, T.camera);
        const start = T.camera.position.clone().add(new THREE.Vector3(0.45, -0.45, -0.8));
        const end = T.raycaster.ray.origin.clone().add(T.raycaster.ray.direction.clone().multiplyScalar(22));
        const mid = start.clone().add(end).multiplyScalar(0.5);
        const len = start.distanceTo(end);
        slot.mesh.position.copy(mid);
        slot.mesh.lookAt(end);
        slot.mesh.scale.set(1, 1, len);
        slot.mesh.material.color.set(colorHex || '#fde047');
        slot.mesh.material.opacity = 0.85;
        slot.mesh.visible = true;
        slot.life = 0.11;
        slot.maxLife = 0.11;
      }
    }

    function spawnBurst3D(nx, z, yMeters, colorHex, count, shockScale) {
      if (!T.ready) return;
      const wp = toWorldPos(nx, z, yMeters || 1.4);
      let spawned = 0;
      const targetCount = Math.max(2, Math.round((count || 12) * getParticleScale()));
      for (let i = 0; i < T.particles.length && spawned < targetCount; i++) {
        const p = T.particles[i];
        if (p.life > 0) continue;
        p.mesh.position.set(wp.x, wp.y, wp.z);
        p.mesh.material.color.set(colorHex || '#fb923c');
        p.mesh.material.opacity = 1;
        p.mesh.scale.setScalar(0.8 + Math.random() * 0.9);
        p.mesh.visible = true;
        const ang = Math.random() * Math.PI * 2;
        const spd = 2.5 + Math.random() * 6.5;
        p.vx = Math.cos(ang) * spd;
        p.vy = 1.5 + Math.random() * 5.2;
        p.vz = Math.sin(ang) * spd;
        p.life = 0.35 + Math.random() * 0.3;
        p.maxLife = p.life;
        spawned++;
      }
      if (shockScale) {
        const sw = T.shockwaves.find(s => s.life <= 0);
        if (sw) {
          sw.mesh.position.set(wp.x, Math.max(0.2, wp.y), wp.z);
          sw.mesh.lookAt(T.camera.position);
          sw.mesh.material.color.set(colorHex || '#fb923c');
          sw.mesh.material.opacity = 0.9;
          sw.mesh.scale.setScalar(0.4);
          sw.mesh.visible = true;
          sw.life = 0.36;
          sw.maxLife = 0.36;
          sw.maxScale = shockScale;
        }
      }
    }

    function spawnVfx3D(vfxKey, nx, z, yMeters, scale, duration, fallbackColor) {
      if (!T.ready || !T.vfxPlanes || T.vfxPlanes.length === 0) return;
      const slot = T.vfxPlanes.find((v) => v.life <= 0);
      if (!slot) return;
      const wp = toWorldPos(nx, z, yMeters || 1.4);
      slot.mesh.position.set(wp.x, wp.y, wp.z);
      if (T.camera) slot.mesh.lookAt(T.camera.position);

      const isRe = (typeof settings !== 'undefined' && settings.campaign === 'raccoon');
      const reVfxKey = isRe ? (RE_VFX_FALLBACK_MAP[vfxKey] || vfxKey) : null;
      const rePack = (isRe && T.rePacks && T.rePacks.vfx && T.rePacks.vfx.ready) ? T.rePacks.vfx : null;
      const cached = (rePack && reVfxKey && rePack.getCachedTexture && rePack.getCachedTexture(reVfxKey))
        || (T.vfxPack && T.vfxPack.getCachedTexture ? T.vfxPack.getCachedTexture(vfxKey) : null);

      if (cached) {
        slot.mat.map = cached;
        slot.mat.color.setHex(0xffffff);
        slot.mat.needsUpdate = true;
      } else {
        // Use soft radial glow instead of null map so no white square ever renders
        slot.mat.map = createSoftEmberTexture();
        slot.mat.color.set(fallbackColor || '#fb923c');
        slot.mat.needsUpdate = true;
        if (rePack && reVfxKey && rePack.getTexture) {
          rePack.getTexture(reVfxKey).then((tex) => {
            if (tex && slot.life > 0) {
              slot.mat.map = tex;
              slot.mat.color.setHex(0xffffff);
              slot.mat.needsUpdate = true;
            }
          });
        } else if (T.vfxPack && vfxKey) {
          T.vfxPack.getVfxTexture(vfxKey).then((tex) => {
            if (tex && slot.life > 0) {
              slot.mat.map = tex;
              slot.mat.color.setHex(0xffffff);
              slot.mat.needsUpdate = true;
            }
          });
        }
      }
      const s = scale || 3.2;
      slot.startScale = s * 0.45;
      slot.endScale = s * (T.qualityMode === 'eco' ? 1.15 : 1.55);
      slot.mesh.scale.setScalar(slot.startScale);
      slot.mat.opacity = 0.9;
      slot.mesh.visible = true;
      slot.life = duration || 0.55;
      slot.maxLife = slot.life;
    }

    function spawnSoftParticle(x, y, z, vx, vy, vz, colorHex, startSize, endSize, life, opacity, drag) {
      if (!T.ready || !T.softParticles || T.softParticles.length === 0) return;
      let slot = null;
      for (let i = 0; i < T.softParticles.length; i++) {
        if (T.softParticles[i].life <= 0) { slot = T.softParticles[i]; break; }
      }
      if (!slot) return;
      slot.mesh.position.set(x, y, z);
      slot.mat.color.set(colorHex || '#ffffff');
      slot.baseOpacity = opacity != null ? opacity : 0.72;
      slot.mat.opacity = slot.baseOpacity;
      slot.startSize = startSize || 0.6;
      slot.endSize = endSize || 2.0;
      slot.mesh.scale.setScalar(slot.startSize);
      slot.vx = vx || 0;
      slot.vy = vy || 0;
      slot.vz = vz || 0;
      slot.drag = drag != null ? drag : 0.92;
      slot.life = life || 0.75;
      slot.maxLife = slot.life;
      slot.mesh.visible = true;
    }

    function spawnBossRageFountain(nx, z) {
      if (!T.ready) return;
      const wp = toWorldPos(nx, Math.min(0.68, z), 0.6);
      const count = T.qualityMode === 'eco' ? 6 : 16;
      for (let i = 0; i < count; i++) {
        const ang = Math.random() * Math.PI * 2;
        const rad = 0.8 + Math.random() * 1.9;
        const col = i % 3 === 0 ? '#a855f7' : (i % 2 === 0 ? '#f97316' : '#ef4444');
        spawnSoftParticle(
          wp.x + Math.cos(ang) * rad,
          0.5 + Math.random() * 2.2,
          wp.z + Math.sin(ang) * rad * 0.6,
          Math.cos(ang) * (1.2 + Math.random() * 2.2),
          3.8 + Math.random() * 5.2,
          Math.sin(ang) * (0.8 + Math.random() * 1.6),
          col,
          0.75 + Math.random() * 0.45,
          2.2 + Math.random() * 1.1,
          0.65 + Math.random() * 0.45,
          0.82,
          0.95
        );
      }
      spawnVfx3D('vfx_s19_lava_eruption', nx, z, 2.2, 5.2, 0.75, '#ef4444');
    }

    function spawnImpactSparks3D(posObj, kind, colorHex) {
      if (!T.ready || !T.impactSparkPool || T.impactSparkPool.length === 0) return;
      let slot = null;
      for (let i = 0; i < T.impactSparkPool.length; i++) {
        const idx = (T.impactSparkCursor + i) % T.impactSparkPool.length;
        if (T.impactSparkPool[idx].life <= 0) {
          slot = T.impactSparkPool[idx];
          T.impactSparkCursor = (idx + 1) % T.impactSparkPool.length;
          break;
        }
      }
      if (!slot) {
        slot = T.impactSparkPool[T.impactSparkCursor];
        T.impactSparkCursor = (T.impactSparkCursor + 1) % T.impactSparkPool.length;
      }

      let wx = 0, wy = 1.8, wz = -12;
      if (posObj) {
        if (typeof posObj.x === 'number' && typeof posObj.y === 'number' && typeof posObj.z === 'number') {
          wx = posObj.x; wy = posObj.y; wz = posObj.z;
        } else if (typeof posObj.screenX === 'number' && typeof posObj.screenY === 'number' && T.camera) {
          T.ndc.set((posObj.screenX / Math.max(1, W)) * 2 - 1, -(posObj.screenY / Math.max(1, H)) * 2 + 1);
          T.raycaster.setFromCamera(T.ndc, T.camera);
          const p = T.raycaster.ray.origin.clone().add(T.raycaster.ray.direction.clone().multiplyScalar(18));
          wx = p.x; wy = Math.max(0.2, p.y); wz = p.z;
        } else if (typeof posObj.nx === 'number') {
          const wp = toWorldPos(posObj.nx, posObj.z != null ? posObj.z : 0.45, posObj.yMeters != null ? posObj.yMeters : 1.5);
          wx = wp.x; wy = wp.y; wz = wp.z;
        }
      }

      const mode = kind || 'spark';
      const isCryo = mode === 'cryo_shatter';
      const isFlame = mode === 'flame_detonate';
      const isWall = mode === 'wall';
      const activeCount = T.qualityMode === 'eco' ? 3 : 6;
      const baseCol = colorHex || (isCryo ? '#67e8f9' : (isFlame ? '#fb923c' : (isWall ? '#e2e8f0' : '#fde047')));

      slot.grp.position.set(wx, wy, wz);
      slot.grp.visible = true;
      slot.mat.color.set(baseCol);
      slot.mat.opacity = 0.96;
      slot.ringMat.color.set(isCryo ? '#bae6fd' : (isFlame ? '#f97316' : baseCol));
      slot.ringMat.opacity = 0.88;
      slot.kind = mode;
      slot.maxLife = isCryo ? 0.56 : (isFlame ? 0.50 : (isWall ? 0.28 : 0.34));
      slot.life = slot.maxLife;
      slot.ringMaxScale = isFlame ? 5.8 : (isCryo ? 4.8 : (isWall ? 1.15 : 1.75));
      slot.ringMesh.scale.setScalar(0.35);
      if (T.camera) slot.ringMesh.lookAt(T.camera.position);

      for (let k = 0; k < 6; k++) {
        const sp = slot.sparkMeshes[k];
        const sh = slot.shardMeshes[k];
        const meta = slot.shardsMeta[k];
        if (k < activeCount) {
          const ang = (k / activeCount) * Math.PI * 2 + Math.random() * 0.6;
          const spd = (isCryo || isFlame) ? (4.0 + Math.random() * 5.5) : (2.6 + Math.random() * 4.4);
          meta.vx = Math.cos(ang) * spd;
          meta.vy = (isCryo || isFlame ? 2.2 : 1.2) + Math.random() * (isFlame ? 4.8 : 3.6);
          meta.vz = Math.sin(ang) * spd * 0.75 + (isWall ? 1.4 : 0);
          meta.rx = (Math.random() - 0.5) * 14;
          meta.ry = (Math.random() - 0.5) * 14;
          if (isCryo) {
            sh.position.set(0, 0, 0);
            sh.scale.setScalar(0.95 + Math.random() * 0.9);
            sh.visible = true;
            sp.visible = false;
          } else {
            sp.position.set(0, 0, 0);
            sp.scale.set(isFlame ? 1.35 : 1.0, isFlame ? 1.35 : 1.0, isFlame ? 1.45 : 0.95);
            sp.visible = true;
            sh.visible = false;
          }
        } else {
          sp.visible = false;
          sh.visible = false;
        }
      }
      if (isCryo && posObj && typeof posObj.nx === 'number') {
        spawnVfx3D('vfx_s19_cryo_mist', posObj.nx, posObj.z || 0.45, posObj.yMeters || 1.6, 4.4, 0.58, '#67e8f9');
      } else if (isFlame && posObj && typeof posObj.nx === 'number') {
        spawnVfx3D('vfx_s19_barrel_blast', posObj.nx, posObj.z || 0.45, posObj.yMeters || 1.6, 4.8, 0.58, '#fb923c');
      }
    }

    function triggerJustGuardPulse() {
      if (!T.ready) return;
      T.justGuardPulseTimer = 0.55;
      spawnVfx3D('vfx_s19_shield_pulse', 0, 0.78, 1.85, 5.4, 0.55, '#38bdf8');
      spawnBurst3D(0, 0.75, 1.6, '#38bdf8', 22, 6.5);
    }

    function updateCamera(dt, rawDt) {
      if (!T.ready) return;
      const rDt = rawDt != null ? rawDt : dt;
      const isLobby = (typeof state !== 'undefined' && (state.phase === 'lobby' || state.phase === 'portal'));
      const t = (typeof state !== 'undefined') ? state.elapsed : 0;

      if (isLobby) {
        // Cinematic slow 3D orbital patrol inside Sector 01
        const px = Math.sin(t * 0.35) * 1.45;
        const py = 2.45 + Math.sin(t * 0.7) * 0.16;
        const pz = 3.2 - (t * 0.55) % 8.0;
        T.camera.position.set(px, py, pz);
        T.camera.lookAt(Math.sin(t * 0.25) * 2.2, 2.2, pz - 18);
        T.camera.rotation.z = Math.sin(t * 0.35) * -0.025;
        return;
      }

      // True Spline 90-degree Turn & Corridor Glide Camera!
      const walking = (typeof rail !== 'undefined') && rail.walking;
      const turnDir = (typeof rail !== 'undefined') ? rail.turnDir : 0;
      const vanish = (typeof rail !== 'undefined') ? rail.vanishOffset : 0;
      const stepClock = (typeof rail !== 'undefined') ? rail.stepClock : 0;

      const bobY = walking ? Math.abs(Math.sin(stepClock * 8.5)) * 0.18 : Math.sin(t * 2.1) * 0.04;
      const walkProgress = walking ? Math.max(0, Math.min(1, 1 - (rail.walkTimer / 2.2))) : 0;
      // Smooth S-curve spline glide forward & into 90-degree turn!
      const glideZ = walking ? (-Math.sin(walkProgress * Math.PI) * 5.2) : 0;
      const turnCurve = walking ? Math.sin(walkProgress * Math.PI) * turnDir : 0;
      const bossActive = (typeof state !== 'undefined' && state.bossEntity && state.bossEntity.hp > 0 && !walking);
      let camX = turnCurve * 2.35 + vanish * 3.8;
      let camY = 2.35 + bobY;
      let camZ = 3.2 + glideZ;
      let lookX = turnCurve * 9.5 + vanish * 11.5;
      let lookY = 2.18 + bobY * 0.4;
      let lookZ = camZ - 26;
      let bankRoll = (typeof rail !== 'undefined' ? rail.rollAngle : 0) * 1.45;

      if (bossActive) {
        // Closer cinematic 3D boss showcase orbit & swoop (+ Phase 2 rage zoom close-up)
        const b = state.bossEntity;
        const bwp = toWorldPos(b.nx, Math.min(0.84, Math.max(0.75, b.z)), 2.5);
        const orbitX = Math.sin(t * 0.58) * 3.85;
        const swoopZ = Math.sin(t * 0.45) * 1.1 + (b.bossAnim === 'stagger' ? -1.0 : 0);
        const rageZoom = (typeof state !== 'undefined' && state.bossRageZoomTimer > 0)
          ? Math.sin(Math.min(1, state.bossRageZoomTimer / 0.75) * Math.PI)
          : 0;
        camX = orbitX * (1 - rageZoom * 0.65) + bwp.x * (rageZoom * 0.35);
        camY = 2.5 + Math.sin(t * 0.85) * 0.24 + rageZoom * 0.25;
        camZ = 1.25 + swoopZ - rageZoom * 2.15;
        lookX = bwp.x * 0.85;
        lookY = 2.75 + rageZoom * 0.35;
        lookZ = bwp.z;
        bankRoll = -orbitX * 0.014;
      }

      T.camera.position.set(camX, camY, camZ);
      T.camera.lookAt(lookX, lookY, lookZ);
      T.camera.rotation.z = bankRoll;

      // Animate 3D Blast Doors sliding open during corridor transition or Stalker Boss breach (locked during puzzles)!
      if (T.doorBreachTimer > 0) T.doorBreachTimer = Math.max(0, T.doorBreachTimer - rDt);
      const targetDoor = T.doorLocked ? 0 : ((walking || T.doorBreachTimer > 0) ? 4.35 : 0);
      const prevDoor = T.prevDoorOpenAmt || 0;
      const doorRate = T.doorBreachTimer > 0 ? 11.0 : 4.0;
      T.doorOpenAmt += (targetDoor - T.doorOpenAmt) * Math.min(1, rDt * doorRate);
      if (T.doorLeft && T.doorRight) {
        T.doorLeft.position.x = -3.28 - T.doorOpenAmt;
        T.doorRight.position.x = 3.28 + T.doorOpenAmt;
      }
      // v9.8 Sector A/B Blast Door Pressure-Release White Steam
      const isSteamSector = T.currentTheme === 're_corridor' || T.currentTheme === 'corridor' || T.currentTheme === 'reactor';
      if (isSteamSector) {
        if (prevDoor < 0.15 && T.doorOpenAmt >= 0.15) {
          if (typeof AudioEngine !== 'undefined' && AudioEngine.sfxBlastDoor) AudioEngine.sfxBlastDoor();
          const burstN = T.qualityMode === 'eco' ? 3 : 8;
          for (let s = 0; s < burstN; s++) {
            const side = s % 2 === 0 ? -1 : 1;
            spawnSoftParticle(
              side * (0.15 + Math.random() * 0.35),
              0.9 + Math.random() * 6.4,
              -41.2,
              side * (1.8 + Math.random() * 2.8),
              0.6 + Math.random() * 1.4,
              3.2 + Math.random() * 3.8,
              s % 3 === 0 ? '#e0f2fe' : '#f1f5f9',
              0.9, 3.0, 0.85 + Math.random() * 0.35, 0.62, 0.90
            );
          }
        } else if (targetDoor > 0.5 && T.doorOpenAmt < 3.6 && T.doorOpenAmt > prevDoor + 0.001) {
          T.doorSteamCd -= rDt;
          if (T.doorSteamCd <= 0) {
            T.doorSteamCd = T.qualityMode === 'eco' ? 0.14 : 0.045;
            const side = Math.random() < 0.5 ? -1 : 1;
            spawnSoftParticle(
              side * (T.doorOpenAmt * 0.35 + 0.1),
              0.8 + Math.random() * 6.2,
              -41.0,
              side * (1.2 + Math.random() * 2.2),
              0.4 + Math.random() * 1.1,
              2.6 + Math.random() * 3.2,
              '#f1f5f9',
              0.8, 2.6, 0.72, 0.55, 0.91
            );
          }
        }
      }
      T.prevDoorOpenAmt = T.doorOpenAmt;

      // Scroll active PBR floor texture set synchronously so emissive/bump/roughness stay aligned
      if (T.activeFloorSet) {
        T.scrollZ += dt * (walking ? 3.8 : 0.28);
        const oy = -(T.scrollZ % 1);
        const fs = T.activeFloorSet;
        if (fs.map) fs.map.offset.y = oy;
        if (fs.bumpMap) fs.bumpMap.offset.y = oy;
        if (fs.roughnessMap) fs.roughnessMap.offset.y = oy;
        if (fs.emissiveMap) fs.emissiveMap.offset.y = oy;
      } else if (T.activeFloorTex) {
        T.scrollZ += dt * (walking ? 3.8 : 0.28);
        T.activeFloorTex.offset.y = -(T.scrollZ % 1);
      }
    }

    function getRePlaceholderTexture(isBoss) {
      const cacheKey = isBoss ? '__re_ph_boss__' : '__re_ph_mob__';
      if (T.textures[cacheKey]) return T.textures[cacheKey];
      const c = document.createElement('canvas');
      c.width = 256; c.height = 256;
      const g = c.getContext('2d');
      if (g) {
        g.clearRect(0, 0, 256, 256);
        const rad = g.createRadialGradient(128, 124, 16, 128, 124, isBoss ? 114 : 92);
        rad.addColorStop(0, isBoss ? 'rgba(220, 38, 38, 0.85)' : 'rgba(132, 204, 22, 0.65)');
        rad.addColorStop(0.65, isBoss ? 'rgba(69, 10, 10, 0.82)' : 'rgba(30, 12, 16, 0.78)');
        rad.addColorStop(1, 'rgba(0, 0, 0, 0)');
        g.fillStyle = rad;
        g.beginPath(); g.arc(128, 124, isBoss ? 114 : 92, 0, Math.PI * 2); g.fill();
        g.fillStyle = isBoss ? '#2a080c' : '#1b1014';
        g.beginPath(); g.ellipse(128, 148, isBoss ? 56 : 40, isBoss ? 86 : 72, 0, 0, Math.PI * 2); g.fill();
        g.beginPath(); g.arc(128, isBoss ? 58 : 70, isBoss ? 34 : 26, 0, Math.PI * 2); g.fill();
        g.fillStyle = isBoss ? '#f87171' : '#a3e635';
        g.beginPath(); g.arc(isBoss ? 116 : 118, isBoss ? 56 : 68, isBoss ? 6 : 4, 0, Math.PI * 2); g.fill();
        g.beginPath(); g.arc(isBoss ? 140 : 138, isBoss ? 56 : 68, isBoss ? 6 : 4, 0, Math.PI * 2); g.fill();
      }
      const tex = new THREE.CanvasTexture(c);
      applyTextureQuality(tex, { isMobile: isMobileDevice(), isEco: T.qualityMode === 'eco', isSRGB: true });
      T.textures[cacheKey] = tex;
      return tex;
    }

    function resolveReEnemySource(e) {
      const rp = T.rePacks || {};
      const mobOrder = [rp.horrorFrontFps, rp.mobsElites, rp.zombieSurvival, rp.hotdHorror, rp.reBiohazard].filter((p) => p && p.ready && p.assets);
      const bossOrder = [rp.bosses, rp.horrorFrontFps, rp.reBiohazard, rp.hotdHorror, rp.zombieSurvival].filter((p) => p && p.ready && p.assets);
      const order = e.isBoss ? bossOrder : mobOrder;
      const reSourceMap = {
        re_boss: rp.bosses,
        re_mob: rp.mobsElites,
        re_07: rp.zombieSurvival,
        re_11: rp.hotdHorror,
        re_14: rp.reBiohazard,
        re_27: rp.horrorFrontFps
      };
      if (e.packSource && e.packRefKey && reSourceMap[e.packSource] && reSourceMap[e.packSource].ready && reSourceMap[e.packSource].assets && reSourceMap[e.packSource].assets[e.packRefKey]) {
        return { pack: reSourceMap[e.packSource], key: e.packRefKey, getter: 'getTexture' };
      }
      const preferredKeys = e.isBoss
        ? [
            e.packRefKey,
            'hz_fps_boss_nemesis',
            'hz_fps_boss_tyrant',
            'hz_fps_boss_eyeball',
            're_boss_15_omega_bioweapon',
            're_boss_14_super_tyrant',
            're_boss_13_nemesis_p2'
          ].filter(Boolean)
        : [
            e.packRefKey,
            'hz_fps_walker',
            'hz_fps_swat_zombie',
            'hz_fps_hazmat_toxic',
            'hz_fps_crawler_licker',
            'hz_fps_chainsaw_maniac',
            'hz_fps_mutant_hound',
            'hz_fps_nurse_horror'
          ].filter(Boolean);
      for (let i = 0; i < preferredKeys.length; i++) {
        const k = preferredKeys[i];
        for (let j = 0; j < order.length; j++) {
          if (order[j].assets[k]) return { pack: order[j], key: k, getter: 'getTexture' };
        }
      }
      // Dynamic fallback: first valid key in the ordered RE packs (never SCP, never invisible)
      for (let j = 0; j < order.length; j++) {
        const keys = Object.keys(order[j].assets);
        for (let a = 0; a < keys.length; a++) {
          const ak = keys[a];
          if (ak && order[j].assets[ak]) return { pack: order[j], key: ak, getter: 'getTexture' };
        }
      }
      return null;
    }

    function syncEntities(dt) {
      if (!T.ready || typeof state === 'undefined') return;
      T.rayTargets.length = 0;

      // Check theme switch
      const st = (typeof getStageData === 'function') ? getStageData() : null;
      if (st && st.theme && st.theme !== T.currentTheme) {
        buildSectorEnvironment(st.theme);
      }
      const isReMode = (typeof settings !== 'undefined' && settings.campaign === 'raccoon');

      // 1. Sync Enemies (including Boss 3D Energy Halo & 3D Weakpoint Orbs)
      const activeEnemyUids = new Set();
      for (let i = 0; i < state.enemies.length; i++) {
        const e = state.enemies[i];
        if (e.hp <= 0) continue;
        activeEnemyUids.add(e.uid);
        let entry = T.enemyMeshes.get(e.uid);
        const sprKey = e.spriteKey || e.key;
        if (!entry) {
          const grp = new THREE.Group();
          const tex = isReMode ? getRePlaceholderTexture(!!e.isBoss) : getSpriteTexture(sprKey);
          const mat = new THREE.MeshBasicMaterial({
            map: tex || null,
            color: 0xffffff,
            transparent: true,
            alphaTest: isReMode ? 0.08 : 0.12,
            side: THREE.DoubleSide,
            fog: !isReMode
          });
          const plane = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), mat);
          plane.visible = !!tex;
          plane.userData = { type: 'enemy', uid: e.uid };
          grp.add(plane);

          const shadow = new THREE.Mesh(
            new THREE.PlaneGeometry(1.4, 0.55),
            new THREE.MeshBasicMaterial({ map: T.procTex.shadow, transparent: true, depthWrite: false })
          );
          shadow.rotation.x = -Math.PI / 2;
          shadow.position.y = 0.03;
          grp.add(shadow);

          let bossHalo = null;
          let holyPillar = null;
          let bullOrbs = [];
          if (e.isBoss) {
            bossHalo = new THREE.Mesh(
              new THREE.TorusGeometry(2.65, 0.11, 10, 32),
              new THREE.MeshBasicMaterial({ color: 0xf43f5e, wireframe: true, transparent: true, opacity: 0.65 })
            );
            bossHalo.position.set(0, 2.7, -0.35);
            grp.add(bossHalo);
            if (e.key === 'e_scp001') {
              const holyTex = T.vfxPack && T.vfxPack.getCachedTexture ? T.vfxPack.getCachedTexture('vfx_s19_holy_pillar') : null;
              holyPillar = createScp001HolyPillar(holyTex);
              grp.add(holyPillar.grp);
            }
          }
          T.dynamicGroup.add(grp);
          entry = { grp, plane, mat, shadow, bossHalo, holyPillar, bullOrbs, sprKey: isReMode ? '__re_ph__' : sprKey, bossKey: e.key, glbAttached: false, glbState: null };
          T.enemyMeshes.set(e.uid, entry);
        }

        // Ensure fog:false in RE mode even if an entry persisted across mode switch
        if (entry.mat && isReMode && entry.mat.fog !== false) {
          entry.mat.fog = false;
          entry.mat.needsUpdate = true;
        }

        // Resolve standee texture: STRICT RE isolation (#73/#75/#07/#11/#14/#27) vs SCP packs
        let desiredRefKey = null;
        let resolvedPack = null;
        let resolvedGetter = null;

        if (isReMode) {
          const reSrc = resolveReEnemySource(e);
          if (reSrc) {
            desiredRefKey = reSrc.key;
            resolvedPack = reSrc.pack;
            resolvedGetter = reSrc.getter;
          }
        } else {
          if (e.isBoss && e.expRefKey && T.expBossPack && T.expBossPack.ready && T.expBossPack.assets && T.expBossPack.assets[e.expRefKey]) {
            desiredRefKey = e.expRefKey;
            resolvedPack = T.expBossPack;
            resolvedGetter = 'getExpTexture';
          } else if (e.isBoss && S19_UBOSS_MAP[e.key] && T.s19Packs && T.s19Packs.ubosses && T.s19Packs.ubosses.ready && T.s19Packs.ubosses.assets && T.s19Packs.ubosses.assets[S19_UBOSS_MAP[e.key]]) {
            desiredRefKey = S19_UBOSS_MAP[e.key];
            resolvedPack = T.s19Packs.ubosses;
            resolvedGetter = 'getTexture';
          } else if (T.tripoPack && T.tripoPack.ready && ((e.isBoss && !e.partBroken && TRIPO_REF_BOSS_MAP[e.key]) || (!e.isBoss && TRIPO_REF_ELITE_MAP[e.key] && !(e.key === 'e_scp096' && e.raged)))) {
            const triKey = e.isBoss ? TRIPO_REF_BOSS_MAP[e.key] : TRIPO_REF_ELITE_MAP[e.key];
            if (T.tripoPack.assets && T.tripoPack.assets[triKey]) {
              desiredRefKey = triKey;
              resolvedPack = T.tripoPack;
              resolvedGetter = 'getRefTexture';
            }
          } else if (e.isBoss && !e.partBroken && S19_BOSS_MAP[e.key] && T.s19Packs && T.s19Packs.bosses && T.s19Packs.bosses.ready && T.s19Packs.bosses.assets && T.s19Packs.bosses.assets[S19_BOSS_MAP[e.key]]) {
            desiredRefKey = S19_BOSS_MAP[e.key];
            resolvedPack = T.s19Packs.bosses;
            resolvedGetter = 'getTexture';
          } else if (!e.isBoss && S19_ELITE_MAP[e.key] && T.s19Packs && T.s19Packs.elites && T.s19Packs.elites.ready && T.s19Packs.elites.assets && T.s19Packs.elites.assets[S19_ELITE_MAP[e.key]]) {
            desiredRefKey = S19_ELITE_MAP[e.key];
            resolvedPack = T.s19Packs.elites;
            resolvedGetter = 'getTexture';
          } else if (!e.isBoss && S19_MOB_MAP[e.key] && T.s19Packs && T.s19Packs.mobs && T.s19Packs.mobs.ready && T.s19Packs.mobs.assets && T.s19Packs.mobs.assets[S19_MOB_MAP[e.key]]) {
            desiredRefKey = S19_MOB_MAP[e.key];
            resolvedPack = T.s19Packs.mobs;
            resolvedGetter = 'getTexture';
          }
        }

        const activeTexKey = desiredRefKey || (isReMode ? (e.isBoss ? '__re_ph_boss__' : '__re_ph_mob__') : sprKey);
        if (entry.sprKey !== activeTexKey || !entry.mat.map) {
          if (resolvedPack && desiredRefKey) {
            const cachedRef = resolvedPack.getCachedTexture ? resolvedPack.getCachedTexture(desiredRefKey) : null;
            if (cachedRef) {
              entry.mat.map = cachedRef;
              entry.mat.needsUpdate = true;
              entry.plane.visible = true;
              entry.sprKey = desiredRefKey;
            } else {
              const fallbackTex = isReMode ? getRePlaceholderTexture(!!e.isBoss) : getSpriteTexture(sprKey);
              if (fallbackTex && !entry.mat.map) {
                entry.mat.map = fallbackTex;
                entry.mat.needsUpdate = true;
                entry.plane.visible = true;
              }
              const fn = resolvedPack[resolvedGetter];
              if (typeof fn === 'function') {
                fn.call(resolvedPack, desiredRefKey).then((refTex) => {
                  if (refTex && entry.mat && T.enemyMeshes.get(e.uid) === entry) {
                    entry.mat.map = refTex;
                    entry.mat.needsUpdate = true;
                    entry.plane.visible = true;
                    entry.sprKey = desiredRefKey;
                  }
                });
              }
            }
          } else {
            const newTex = isReMode ? getRePlaceholderTexture(!!e.isBoss) : getSpriteTexture(sprKey);
            if (newTex) { entry.mat.map = newTex; entry.mat.needsUpdate = true; entry.plane.visible = true; entry.sprKey = activeTexKey; }
          }
        }
        // Hide Stalker Boss while retreating into side room
        const isRetreatingSide = e.isBoss && e.bossAnim === 'retreat_side';
        entry.grp.visible = !isRetreatingSide;

        const zEff = e.isBoss ? Math.min(0.68, e.z + (e.lungeOffset || 0) * 0.35) : e.z;
        const knockZ = e.hitFlash > 0 ? -0.42 * (e.hitFlash / 0.14) : 0;
        const wp = toWorldPos(e.nx, zEff, 0);
        const hMeters = e.isBoss ? Math.min(5.9, 2.25 * (e.size || 2.3)) : Math.min(3.5, 2.25 * (e.size || 1.0));
        const wMeters = hMeters * 0.80;

        entry.grp.position.set(wp.x, 0, wp.z + knockZ);
        entry.plane.scale.set(wMeters, hMeters, 1);
        entry.plane.position.y = hMeters * 0.5;
        entry.shadow.scale.set(wMeters * 0.95, wMeters * 0.45, 1);

        // Status tints & RE dynamic flashlight cone brightness boost
        if (e.hitFlash > 0) {
          entry.mat.color.setHex(0xffffff);
          entry.plane.rotation.z = (e.uid % 2 === 0 ? 1 : -1) * 0.08;
        } else if (e.freezeTimer > 0) {
          entry.mat.color.setHex(0x7dd3fc);
          entry.plane.rotation.z = 0;
        } else if (e.burnTimer > 0) {
          entry.mat.color.setHex(0xfdba74);
          entry.plane.rotation.z = Math.sin(state.elapsed * 16 + e.uid) * 0.03;
        } else if (isReMode) {
          const sp = projectToScreen(e.nx, zEff, 0);
          const coneR = Math.min(W, H) * 0.44;
          let dMin = Infinity;
          if (sp) {
            dMin = Math.hypot(sp.x - state.p1.aimX, sp.y - state.p1.aimY);
            if (typeof settings !== 'undefined' && settings.players === 2 && state.p2) {
              dMin = Math.min(dMin, Math.hypot(sp.x - state.p2.aimX, sp.y - state.p2.aimY));
            }
          }
          const tCone = Math.max(0, Math.min(1, 1 - dMin / Math.max(120, coneR)));
          const flickerDim = (state.flashlightFlickerTimer || 0) > 0 && Math.sin(state.elapsed * 42) > 0.25 ? 0.55 : 1.0;
          const baseLit = e.isBoss ? 0.58 : 0.42;
          const lit = (baseLit + (1.22 - baseLit) * tCone) * flickerDim;
          entry.mat.color.setRGB(Math.min(1.25, lit), Math.min(1.20, lit * 0.98), Math.min(1.12, lit * 0.92));
          entry.plane.rotation.z = Math.sin(state.elapsed * 5.2 + e.uid) * 0.025;
        } else {
          entry.mat.color.setHex(0xffffff);
          entry.plane.rotation.z = Math.sin(state.elapsed * 5.2 + e.uid) * 0.025;
        }
        entry.mat.opacity = (e.key === 'e_scp966') ? (0.35 + 0.55 * Math.abs(Math.sin(state.elapsed * 3.2))) : 1.0;

        T.rayTargets.push(entry.plane);

        // Mount real .glb 3D Boss if loaded into T.glbModels[e.key], not unsafe, and not in eco fallback mode
        const shouldShowGlb = !!(e.isBoss && T.glbModels[e.key] && !T.glbUnsafe[e.key] && T.qualityMode !== 'eco');
        if (shouldShowGlb && !entry.glbAttached) {
          entry.glbState = mountBossGlb(T.glbModels[e.key], entry, 5.5);
          entry.glbAttached = true;
          const isMobile = isMobileDevice();
          if (isMobile && entry.glbState && entry.glbState.triCount > 100000 && T.renderer) {
            T.highPolyGlbActive = true;
            T.renderer.setPixelRatio(getEffectiveDpr());
            T.renderer.setSize(window.innerWidth, window.innerHeight, false);
          }
          if (typeof updateHudDom === 'function') updateHudDom(true);
        }
        if (entry.glbState) {
          if (entry.glbState.pivot) entry.glbState.pivot.visible = shouldShowGlb;
          if (entry.glbState.lightRig) entry.glbState.lightRig.visible = shouldShowGlb;
          if (entry.plane) entry.plane.visible = !shouldShowGlb;
          if (shouldShowGlb) {
            updateBossGlbVisual(entry.glbState, e, state.elapsed, dt);
          }
        }
        // Sync Boss 3D Energy Halo, SCP-001 Holy Pillar & 3D Weakpoint Orbs!
        if (e.isBoss) {
          const isP2 = !!e.phase2Triggered;
          if (entry.bossHalo) {
            entry.bossHalo.rotation.z += dt * (isP2 ? 3.4 : 1.4);
            entry.bossHalo.rotation.x = Math.sin(state.elapsed * (isP2 ? 4.2 : 2.2)) * (isP2 ? 0.5 : 0.35);
            if (isP2) {
              entry.bossHalo.material.color.setHex(0xef4444);
              entry.bossHalo.scale.setScalar(1.0 + 0.14 * Math.sin(state.elapsed * 10));
            }
          }
          if (isP2) {
            T.bossRageFountainCd -= dt;
            if (T.bossRageFountainCd <= 0) {
              T.bossRageFountainCd = T.qualityMode === 'eco' ? 0.28 : 0.14;
              const col = Math.random() < 0.35 ? '#a855f7' : (Math.random() < 0.5 ? '#f97316' : '#ef4444');
              spawnSoftParticle(
                wp.x + (Math.random() - 0.5) * 3.4,
                0.6 + Math.random() * 1.8,
                wp.z + (Math.random() - 0.5) * 1.4,
                (Math.random() - 0.5) * 2.2,
                3.4 + Math.random() * 3.8,
                (Math.random() - 0.5) * 1.2,
                col, 0.7, 2.0, 0.65, 0.78, 0.95
              );
            }
          }
          if (entry.holyPillar) {
            if (!entry.holyPillar.hasTex && T.vfxPack && T.vfxPack.getCachedTexture) {
              const ht = T.vfxPack.getCachedTexture('vfx_s19_holy_pillar');
              if (ht) applyScp001HolyPillarTexture(entry.holyPillar, ht);
            }
            updateScp001HolyPillar(entry.holyPillar, e, state.elapsed, dt, T.qualityMode === 'eco');
          }
          const bs = e.bullseyes || [];
          while (entry.bullOrbs.length < bs.length) {
            const orbGrp = new THREE.Group();
            const core = new THREE.Mesh(
              new THREE.SphereGeometry(0.42, 12, 12),
              new THREE.MeshBasicMaterial({ color: 0xfde047, transparent: true, opacity: 0.85 })
            );
            const ring = new THREE.Mesh(
              new THREE.TorusGeometry(0.64, 0.06, 8, 20),
              new THREE.MeshBasicMaterial({ color: 0xf43f5e })
            );
            const lockTex = T.vfxPack && T.vfxPack.getCachedTexture ? T.vfxPack.getCachedTexture('vfx_s19_weakpoint_lock') : null;
            const lockMat = new THREE.MeshBasicMaterial({
              color: lockTex ? 0xffffff : 0xf43f5e,
              map: lockTex || null,
              transparent: true,
              opacity: lockTex ? 0.92 : 0.0,
              blending: THREE.AdditiveBlending,
              depthWrite: false,
              side: THREE.DoubleSide
            });
            const lockPlane = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 1.9), lockMat);
            lockPlane.position.z = 0.25;
            orbGrp.add(core);
            orbGrp.add(ring);
            orbGrp.add(lockPlane);
            entry.grp.add(orbGrp);
            entry.bullOrbs.push({ orbGrp, core, ring, lockPlane, lockMat });
          }
          for (let b = 0; b < entry.bullOrbs.length; b++) {
            const item = entry.bullOrbs[b];
            if (b < bs.length) {
              const be = bs[b];
              item.orbGrp.visible = true;
              item.orbGrp.position.set(be.offX * wMeters, hMeters * (0.56 - be.offY), 0.45);
              item.ring.rotation.z += dt * (isP2 ? 9.0 : 4.5);
              item.ring.rotation.x += dt * (isP2 ? 4.4 : 2.2);
              if (item.lockMat && !item.lockMat.map && T.vfxPack && T.vfxPack.getCachedTexture) {
                const lt = T.vfxPack.getCachedTexture('vfx_s19_weakpoint_lock');
                if (lt) {
                  item.lockMat.map = lt;
                  item.lockMat.color.setHex(0xffffff);
                  item.lockMat.opacity = 0.92;
                  item.lockMat.needsUpdate = true;
                }
              }
              if (item.lockPlane) item.lockPlane.rotation.z -= dt * (isP2 ? 5.0 : 2.4);
              const psc = 0.92 + (isP2 ? 0.22 : 0.16) * Math.sin(state.elapsed * (isP2 ? 15 : 9) + b);
              item.orbGrp.scale.setScalar(psc);
              item.core.userData = { type: 'bullseye', uid: e.uid, bullIdx: b };
              T.rayTargets.push(item.core);
            } else {
              item.orbGrp.visible = false;
            }
          }
        }
      }
      let removedAny = false;
      for (const [uid, entry] of T.enemyMeshes.entries()) {
        if (!activeEnemyUids.has(uid)) {
          T.dynamicGroup.remove(entry.grp);
          T.enemyMeshes.delete(uid);
          removedAny = true;
        }
      }
      if (removedAny && T.highPolyGlbActive) {
        let stillHigh = false;
        T.enemyMeshes.forEach((en) => {
          if (en && en.glbState && en.glbState.triCount > 100000) stillHigh = true;
        });
        if (!stillHigh) {
          T.highPolyGlbActive = false;
          if (T.renderer) {
            T.renderer.setPixelRatio(getEffectiveDpr());
            T.renderer.setSize(window.innerWidth, window.innerHeight, false);
          }
        }
      }

      // 2. Sync 3D Explosive / Cryo Barrels (#54 tripo_prop_barrel_red / barrel_cryo)
      const activeBarrels = new Set();
      for (let i = 0; i < state.barrels.length; i++) {
        const br = state.barrels[i];
        activeBarrels.add(br.uid);
        let bm = T.barrelMeshes.get(br.uid);
        if (!bm) {
          const isCryo = br.kind === 'cryo';
          const grp = new THREE.Group();
          const cyl = new THREE.Mesh(
            new THREE.CylinderGeometry(0.56, 0.58, 1.55, 16),
            new THREE.MeshStandardMaterial({
              map: T.procTex.barrel,
              color: isCryo ? 0x38bdf8 : 0xffffff,
              roughness: 0.45,
              metalness: 0.55,
              emissive: isCryo ? 0x0369a1 : 0x7c2d12,
              emissiveIntensity: 0.28
            })
          );
          cyl.position.y = 0.78;
          cyl.userData = { type: 'barrel', uid: br.uid };
          const ring = new THREE.Mesh(
            new THREE.RingGeometry(0.68, 0.86, 20),
            new THREE.MeshBasicMaterial({ color: isCryo ? 0x38bdf8 : 0xf97316, side: THREE.DoubleSide, transparent: true, opacity: 0.75 })
          );
          ring.rotation.x = -Math.PI / 2;
          ring.position.y = 0.04;
          const propKey = isCryo ? TRIPO_PROP_KEYS.barrelCryo : TRIPO_PROP_KEYS.barrelRed;
          const refMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, alphaTest: 0.08, side: THREE.DoubleSide });
          const refPlane = new THREE.Mesh(new THREE.PlaneGeometry(1.55, 1.85), refMat);
          refPlane.position.set(0, 0.92, 0.02);
          refPlane.visible = false;
          refPlane.userData = { type: 'barrel', uid: br.uid };
          grp.add(cyl);
          grp.add(refPlane);
          grp.add(ring);
          if (T.tripoPack && T.tripoPack.ready && T.tripoPack.assets && T.tripoPack.assets[propKey]) {
            T.tripoPack.getRefTexture(propKey).then((tex) => {
              if (tex && refMat) {
                refMat.map = tex;
                refMat.needsUpdate = true;
                refPlane.visible = true;
                cyl.visible = false;
              }
            });
          }
          T.dynamicGroup.add(grp);
          bm = { grp, cyl, refPlane, ring };
          T.barrelMeshes.set(br.uid, bm);
        }
        const wp = toWorldPos(br.nx, br.z, 0);
        bm.grp.position.set(wp.x, 0, wp.z);
        bm.cyl.material.emissiveIntensity = br.hitFlash > 0 ? 1.4 : (0.25 + 0.2 * Math.sin(state.elapsed * 7 + br.uid));
        bm.ring.rotation.z += dt * 1.6;
        T.rayTargets.push(bm.cyl);
        if (bm.refPlane && bm.refPlane.visible) T.rayTargets.push(bm.refPlane);
      }
      for (const [uid, bm] of T.barrelMeshes.entries()) {
        if (!activeBarrels.has(uid)) {
          T.dynamicGroup.remove(bm.grp);
          T.barrelMeshes.delete(uid);
        }
      }

      // 2b. Sync 3D Interactive Tactical Traps (#54 hanging_crate & tesla_gate + #56 vfx_s19_tesla_arc)
      const activeTraps = new Set();
      const trapList = state.traps || [];
      for (let i = 0; i < trapList.length; i++) {
        const tr = trapList[i];
        activeTraps.add(tr.uid);
        let tm = T.trapMeshes.get(tr.uid);
        if (!tm) {
          const grp = new THREE.Group();
          if (tr.kind === 'hanging_crate') {
            const box = new THREE.Mesh(
              new THREE.BoxGeometry(1.75, 1.45, 1.45),
              new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.45, metalness: 0.72, emissive: 0x7f1d1d, emissiveIntensity: 0.2 })
            );
            box.userData = { type: 'trap', uid: tr.uid, kind: 'hanging_crate' };
            const refMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, alphaTest: 0.08, side: THREE.DoubleSide });
            const refPlane = new THREE.Mesh(new THREE.PlaneGeometry(2.3, 2.3), refMat);
            refPlane.visible = false;
            refPlane.userData = { type: 'trap', uid: tr.uid, kind: 'hanging_crate' };
            const cable = new THREE.Mesh(
              new THREE.CylinderGeometry(0.08, 0.08, 3.2, 8),
              new THREE.MeshBasicMaterial({ color: 0xf43f5e })
            );
            cable.position.set(0, 2.2, 0);
            cable.userData = { type: 'trap', uid: tr.uid, kind: 'hanging_crate' };
            const winchRing = new THREE.Mesh(
              new THREE.TorusGeometry(0.45, 0.06, 8, 18),
              new THREE.MeshBasicMaterial({ color: 0xef4444 })
            );
            winchRing.position.set(0, 1.45, 0.2);
            winchRing.userData = { type: 'trap', uid: tr.uid, kind: 'hanging_crate' };
            const hitSphere = new THREE.Mesh(
              new THREE.SphereGeometry(0.75, 8, 8),
              new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.0, depthWrite: false })
            );
            hitSphere.position.set(0, 1.45, 0.1);
            hitSphere.userData = { type: 'trap', uid: tr.uid, kind: 'hanging_crate' };
            grp.add(box, refPlane, cable, winchRing, hitSphere);
            if (T.tripoPack && T.tripoPack.ready && T.tripoPack.assets && T.tripoPack.assets[TRIPO_PROP_KEYS.hangingCrate]) {
              T.tripoPack.getRefTexture(TRIPO_PROP_KEYS.hangingCrate).then((tex) => {
                if (tex && refMat) {
                  refMat.map = tex;
                  refMat.needsUpdate = true;
                  refPlane.visible = true;
                  box.visible = false;
                }
              });
            }
            T.dynamicGroup.add(grp);
            tm = { grp, kind: 'hanging_crate', box, refPlane, cable, winchRing, hitSphere };
          } else {
            const pGeo = new THREE.BoxGeometry(0.95, 5.2, 0.95);
            const pMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.4, metalness: 0.78, emissive: 0x0ea5e9, emissiveIntensity: 0.22 });
            const pillarL = new THREE.Mesh(pGeo, pMat);
            pillarL.position.set(-4.3, 2.6, 0);
            const pillarR = new THREE.Mesh(pGeo, pMat);
            pillarR.position.set(4.3, 2.6, 0);
            const gTexMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, alphaTest: 0.08, side: THREE.DoubleSide });
            const gatePlaneL = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 5.0), gTexMat);
            gatePlaneL.position.set(-4.3, 2.5, 0.52);
            gatePlaneL.visible = false;
            const gatePlaneR = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 5.0), gTexMat);
            gatePlaneR.position.set(4.3, 2.5, 0.52);
            gatePlaneR.visible = false;
            const sx = (tr.switchSide || 1) * 3.55;
            const switchBox = new THREE.Mesh(
              new THREE.BoxGeometry(0.55, 0.75, 0.55),
              new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
            );
            switchBox.position.set(sx, 2.65, 0.35);
            switchBox.userData = { type: 'trap', uid: tr.uid, kind: 'tesla_gate' };
            const switchRing = new THREE.Mesh(
              new THREE.TorusGeometry(0.68, 0.07, 8, 20),
              new THREE.MeshBasicMaterial({ color: 0xfde047 })
            );
            switchRing.position.set(sx, 2.65, 0.45);
            switchRing.userData = { type: 'trap', uid: tr.uid, kind: 'tesla_gate' };
            const hitSphere = new THREE.Mesh(
              new THREE.SphereGeometry(1.05, 8, 8),
              new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.0, depthWrite: false })
            );
            hitSphere.position.set(sx, 2.65, 0.35);
            hitSphere.userData = { type: 'trap', uid: tr.uid, kind: 'tesla_gate' };
            const arcMat = new THREE.MeshBasicMaterial({
              color: 0x38bdf8, transparent: true, opacity: 0.9,
              blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide
            });
            const arcPlane = new THREE.Mesh(new THREE.PlaneGeometry(9.6, 2.6), arcMat);
            arcPlane.position.set(0, 2.45, 0.1);
            arcPlane.visible = false;
            const makeBolt = (col) => {
              const pts = [];
              for (let k = 0; k < 12; k++) pts.push(new THREE.Vector3(-4.2 + (8.4 * k) / 11, 2.5, 0.2));
              const bg = new THREE.BufferGeometry().setFromPoints(pts);
              const bl = new THREE.Line(bg, new THREE.LineBasicMaterial({ color: col, transparent: true, opacity: 0.95 }));
              bl.visible = false;
              return { line: bl, geo: bg };
            };
            const boltA = makeBolt(0x7dd3fc);
            const boltB = makeBolt(0xfde047);
            grp.add(pillarL, pillarR, gatePlaneL, gatePlaneR, switchBox, switchRing, hitSphere, arcPlane, boltA.line, boltB.line);
            if (T.tripoPack && T.tripoPack.ready && T.tripoPack.assets && T.tripoPack.assets[TRIPO_PROP_KEYS.teslaGate]) {
              T.tripoPack.getRefTexture(TRIPO_PROP_KEYS.teslaGate).then((tex) => {
                if (tex && gTexMat) {
                  gTexMat.map = tex;
                  gTexMat.needsUpdate = true;
                  gatePlaneL.visible = true;
                  gatePlaneR.visible = true;
                }
              });
            }
            if (T.vfxPack && T.vfxPack.getVfxTexture) {
              T.vfxPack.getVfxTexture('vfx_s19_tesla_arc').then((tex) => {
                if (tex && arcMat) {
                  arcMat.map = tex;
                  arcMat.color.setHex(0xffffff);
                  arcMat.needsUpdate = true;
                }
              });
            }
            T.dynamicGroup.add(grp);
            tm = { grp, kind: 'tesla_gate', switchBox, switchRing, hitSphere, arcPlane, arcMat, boltA, boltB };
          }
          T.trapMeshes.set(tr.uid, tm);
        }
        const wp = toWorldPos(tr.kind === 'tesla_gate' ? 0 : tr.nx, tr.z, tr.kind === 'hanging_crate' ? tr.y : 0);
        tm.grp.position.set(wp.x, wp.y, wp.z);
        if (tr.kind === 'hanging_crate') {
          const armed = tr.state === 'armed';
          tm.cable.visible = armed;
          tm.winchRing.visible = armed;
          tm.hitSphere.visible = armed;
          if (armed) {
            tm.winchRing.rotation.z += dt * 3.8;
            tm.winchRing.scale.setScalar(0.92 + 0.16 * Math.sin(state.elapsed * 10 + tr.uid));
            T.rayTargets.push(tm.hitSphere, tm.cable, tm.winchRing, tm.box);
            if (tm.refPlane && tm.refPlane.visible) T.rayTargets.push(tm.refPlane);
          }
        } else {
          const armed = tr.state === 'armed';
          const active = tr.state === 'active';
          tm.switchRing.visible = armed;
          tm.switchBox.material.color.setHex(active ? 0xfde047 : (tr.hitFlash > 0 ? 0xffffff : 0x38bdf8));
          if (armed) {
            tm.switchRing.rotation.z += dt * 3.4;
            tm.switchRing.scale.setScalar(0.94 + 0.15 * Math.sin(state.elapsed * 9 + tr.uid));
            T.rayTargets.push(tm.hitSphere, tm.switchBox, tm.switchRing);
          }
          tm.arcPlane.visible = active;
          tm.boltA.line.visible = active;
          tm.boltB.line.visible = active;
          if (active) {
            tm.arcMat.opacity = 0.65 + 0.32 * Math.abs(Math.sin(state.elapsed * 32));
            [tm.boltA, tm.boltB].forEach((bObj, bi) => {
              const attr = bObj.geo.attributes.position;
              for (let k = 0; k < 12; k++) {
                const f = k / 11;
                const jit = (k === 0 || k === 11) ? 0 : (bi === 0 ? 0.85 : 0.62);
                attr.setXYZ(k, -4.2 + 8.4 * f, 2.45 + (Math.random() - 0.5) * jit * 2.0, 0.2 + (Math.random() - 0.5) * jit);
              }
              attr.needsUpdate = true;
            });
          }
        }
      }
      for (const [uid, tm] of T.trapMeshes.entries()) {
        if (!activeTraps.has(uid)) {
          T.dynamicGroup.remove(tm.grp);
          T.trapMeshes.delete(uid);
        }
      }

      // 3. Sync 3D Supply Crates (#54 tripo_prop_hanging_crate)
      const activeCrates = new Set();
      for (let i = 0; i < state.crates.length; i++) {
        const c = state.crates[i];
        activeCrates.add(c.uid);
        let cm = T.crateMeshes.get(c.uid);
        if (!cm) {
          const grp = new THREE.Group();
          const box = new THREE.Mesh(
            new THREE.BoxGeometry(0.95, 0.95, 0.95),
            new THREE.MeshStandardMaterial({
              color: c.color || '#fbbf24', emissive: c.color || '#fbbf24', emissiveIntensity: 0.35, roughness: 0.35, metalness: 0.5
            })
          );
          box.userData = { type: 'crate', uid: c.uid };
          const wire = new THREE.Mesh(
            new THREE.BoxGeometry(1.06, 1.06, 1.06),
            new THREE.MeshBasicMaterial({ color: 0xffffff, wireframe: true, transparent: true, opacity: 0.5 })
          );
          const crateRefMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, alphaTest: 0.08, side: THREE.DoubleSide });
          const crateRefPlane = new THREE.Mesh(new THREE.PlaneGeometry(1.45, 1.45), crateRefMat);
          crateRefPlane.visible = false;
          crateRefPlane.userData = { type: 'crate', uid: c.uid };
          grp.add(box);
          grp.add(wire);
          grp.add(crateRefPlane);
          const pack79 = T.rePacks && T.rePacks.survivorsPuzzles79 && T.rePacks.survivorsPuzzles79.ready ? T.rePacks.survivorsPuzzles79 : null;
          const pack76 = T.rePacks && T.rePacks.itemsWeapons && T.rePacks.itemsWeapons.ready ? T.rePacks.itemsWeapons : null;
          if (c.reKey && pack79 && pack79.assets && pack79.assets[c.reKey]) {
            pack79.getTexture(c.reKey).then((tex) => {
              if (tex && crateRefMat) {
                crateRefMat.map = tex;
                crateRefMat.needsUpdate = true;
                crateRefPlane.visible = true;
                box.visible = false;
                wire.visible = false;
              }
            });
          } else if (pack76 && ((c.reKey && pack76.assets && pack76.assets[c.reKey]) || (c.reFallbackKey && pack76.assets && pack76.assets[c.reFallbackKey]))) {
            const useKey = (c.reKey && pack76.assets[c.reKey]) ? c.reKey : c.reFallbackKey;
            pack76.getTexture(useKey).then((tex) => {
              if (tex && crateRefMat) {
                crateRefMat.map = tex;
                crateRefMat.needsUpdate = true;
                crateRefPlane.visible = true;
                box.visible = false;
                wire.visible = false;
              }
            });
          } else if (T.tripoPack && T.tripoPack.ready && T.tripoPack.assets && T.tripoPack.assets[TRIPO_PROP_KEYS.hangingCrate]) {
            T.tripoPack.getRefTexture(TRIPO_PROP_KEYS.hangingCrate).then((tex) => {
              if (tex && crateRefMat) {
                crateRefMat.map = tex;
                crateRefMat.needsUpdate = true;
                crateRefPlane.visible = true;
                box.visible = false;
                wire.visible = false;
              }
            });
          }
          T.dynamicGroup.add(grp);
          cm = { grp, box, crateRefPlane };
          T.crateMeshes.set(c.uid, cm);
        }
        const wp = toWorldPos(c.nx, c.z, 1.15 + Math.sin(state.elapsed * 5 + c.uid) * 0.22);
        cm.grp.position.set(wp.x, wp.y, wp.z);
        cm.grp.rotation.y += dt * 1.8;
        T.rayTargets.push(cm.box);
        if (cm.crateRefPlane && cm.crateRefPlane.visible) T.rayTargets.push(cm.crateRefPlane);
      }
      for (const [uid, cm] of T.crateMeshes.entries()) {
        if (!activeCrates.has(uid)) {
          T.dynamicGroup.remove(cm.grp);
          T.crateMeshes.delete(uid);
        }
      }

      // 4. Sync 3D Allies
      const activeAllies = new Set();
      for (let i = 0; i < state.allies.length; i++) {
        const a = state.allies[i];
        const aKey = a.uid || ('ally_' + i);
        activeAllies.add(aKey);
        let am = T.allyMeshes.get(aKey);
        if (!am) {
          const grp = new THREE.Group();
          const plane = new THREE.Mesh(
            new THREE.PlaneGeometry(1.6, 2.1),
            new THREE.MeshBasicMaterial({ map: getSpriteTexture(a.key), transparent: true, alphaTest: 0.12, side: THREE.DoubleSide })
          );
          plane.position.y = 1.05;
          plane.userData = { type: 'ally', idx: i };
          const ring = new THREE.Mesh(
            new THREE.RingGeometry(0.65, 0.82, 20),
            new THREE.MeshBasicMaterial({ color: 0x34d399, side: THREE.DoubleSide, transparent: true, opacity: 0.75 })
          );
          ring.rotation.x = -Math.PI / 2; ring.position.y = 0.04;
          grp.add(plane); grp.add(ring);
          T.dynamicGroup.add(grp);
          am = { grp, plane };
          T.allyMeshes.set(aKey, am);
        }
        const wp = toWorldPos(a.nx, a.z, 0);
        am.grp.position.set(wp.x, 0, wp.z);
        am.plane.userData.idx = i;
        T.rayTargets.push(am.plane);
      }
      for (const [k, am] of T.allyMeshes.entries()) {
        if (!activeAllies.has(k)) {
          T.dynamicGroup.remove(am.grp);
          T.allyMeshes.delete(k);
        }
      }

      // 5. Sync 3D Enemy Projectiles (v10.0 with lightweight additive tail cone)
      while (T.projMeshes.length < state.projectiles.length) {
        const grp = new THREE.Group();
        const orb = new THREE.Mesh(
          new THREE.SphereGeometry(0.45, 12, 12),
          new THREE.MeshBasicMaterial({ color: 0xf43f5e })
        );
        const aura = new THREE.Mesh(
          new THREE.SphereGeometry(0.68, 10, 10),
          new THREE.MeshBasicMaterial({ color: 0xfde047, wireframe: true, transparent: true, opacity: 0.6 })
        );
        const tail = new THREE.Mesh(
          new THREE.ConeGeometry(0.32, 2.2, 6),
          new THREE.MeshBasicMaterial({
            color: 0xf43f5e,
            transparent: true,
            opacity: 0.45,
            blending: THREE.AdditiveBlending,
            depthWrite: false
          })
        );
        tail.rotation.x = -Math.PI * 0.5;
        tail.position.z = -1.2;
        grp.add(tail); grp.add(orb); grp.add(aura);
        T.dynamicGroup.add(grp);
        T.projMeshes.push({ grp, orb, aura, tail });
      }
      for (let i = 0; i < T.projMeshes.length; i++) {
        const pm = T.projMeshes[i];
        if (i < state.projectiles.length) {
          const pr = state.projectiles[i];
          pm.grp.visible = true;
          const wp = toWorldPos(pr.nx, pr.z, 1.85);
          pm.grp.position.set(wp.x, wp.y, wp.z);
          pm.orb.material.color.set(pr.color || '#f43f5e');
          if (pm.tail && pm.tail.material) pm.tail.material.color.set(pr.color || '#f43f5e');
          if (pm.aura) {
            pm.aura.visible = !pr.reStyle;
            if (!pr.reStyle) {
              pm.aura.rotation.y += dt * 5;
              pm.aura.rotation.x += dt * 3;
            }
          }
          pm.orb.userData = { type: 'projectile', idx: i };
          T.rayTargets.push(pm.orb);
        } else {
          pm.grp.visible = false;
        }
      }

      // 6. Sync 3D Branch Gates
      if (T.branchGroup) {
        T.branchGroup.visible = !!state.branchChoice;
        if (state.branchChoice) {
          T.branchLeftMesh.ring.rotation.z += dt * 2.2;
          T.branchRightMesh.ring.rotation.z -= dt * 2.2;
          T.rayTargets.push(T.branchLeftMesh.core, T.branchRightMesh.core);
        }
      }
    }

    function updateFx(dt, rawDt) {
      if (!T.ready) return;
      const rDt = rawDt != null ? rawDt : dt;
      const t = (typeof state !== 'undefined') ? state.elapsed : 0;
      const isPhase2Boss = (typeof state !== 'undefined' && state.bossEntity && state.bossEntity.hp > 0 && !!state.bossEntity.phase2Triggered);

      // Emergency pulsing lights & PBR metallic-framed warning light bands (+ Phase 2 crimson override)
      const isReTheme = !!(T.currentTheme && T.currentTheme.indexOf('re_abyss_') === 0);
      for (let i = 0; i < T.alertLights.length; i++) {
        const al = T.alertLights[i];
        if (isPhase2Boss) {
          al.light.color.setHex(0xef4444);
          al.light.intensity = al.baseInt * (1.15 + 0.65 * Math.sin(t * 9.5 + al.phase));
        } else if (isReTheme) {
          al.light.color.setHex(0xb91c1c);
          al.light.intensity = al.baseInt * (0.28 + 0.52 * Math.max(0, Math.sin(t * 1.8 + al.phase)));
        } else {
          if (al.baseColor !== undefined) al.light.color.setHex(al.baseColor);
          al.light.intensity = al.baseInt * (0.65 + 0.45 * Math.sin(t * 4.5 + al.phase));
        }
      }
      if (T.liveEnvMats && T.liveEnvMats.pillarMats) {
        const pm = T.liveEnvMats.pillarMats;
        if (pm.warnBandMat) pm.warnBandMat.emissiveIntensity = isReTheme ? (0.45 + 0.85 * Math.max(0, Math.sin(t * 1.6))) : ((isPhase2Boss ? 1.45 : 1.05) + 0.55 * Math.sin(t * (isPhase2Boss ? 9.5 : 3.6)));
        if (pm.accentBandMat) pm.accentBandMat.emissiveIntensity = isReTheme ? (0.38 + 0.22 * Math.sin(t * 1.9 + 1.0)) : (0.95 + 0.35 * Math.sin(t * 2.4 + 1.0));
      }
      if (T.ambientLight && !T.rainPoints) {
        if (isReTheme) {
          const redPulse = 0.5 + 0.5 * Math.sin(t * 1.45);
          const ecoBoost = T.qualityMode === 'eco' ? 0.18 : 0.0;
          T.ambientLight.color.setHex(isPhase2Boss ? 0xb91c1c : (redPulse > 0.72 ? 0x4c2432 : 0x384b6e));
          T.ambientLight.intensity = (isPhase2Boss ? (0.58 + 0.14 * Math.sin(t * 6.5)) : (0.54 + 0.08 * redPulse)) + ecoBoost;
          if (T.hemiLight) {
            T.hemiLight.color.setHex(0x6b89b8);
            T.hemiLight.groundColor.setHex(0x2a1c22);
            T.hemiLight.intensity = 0.52 + ecoBoost * 0.6;
          }
          if (T.dirLight) {
            T.dirLight.color.setHex(0xc2d4f2);
            T.dirLight.intensity = 0.50;
          }
        } else if (isPhase2Boss) {
          T.ambientLight.color.setHex(0xfca5a5);
          T.ambientLight.intensity = 0.88 + 0.24 * Math.sin(t * 8.8);
          if (T.hemiLight) {
            T.hemiLight.color.setHex(0xbae6fd);
            T.hemiLight.groundColor.setHex(0x1e293b);
            T.hemiLight.intensity = 0.75;
          }
          if (T.dirLight) {
            T.dirLight.color.setHex(0xffffff);
            T.dirLight.intensity = 0.8;
          }
        } else if (T.currentTheme === 'underwater') {
          T.ambientLight.color.setHex(0x93e5ff);
          T.ambientLight.intensity = 0.84 + 0.18 * Math.sin(t * 1.6);
          if (T.hemiLight) {
            T.hemiLight.color.setHex(0xbae6fd);
            T.hemiLight.groundColor.setHex(0x1e293b);
            T.hemiLight.intensity = 0.74 + 0.14 * Math.sin(t * 1.6 + 0.9);
          }
          if (T.dirLight) {
            T.dirLight.color.setHex(0xffffff);
            T.dirLight.intensity = 0.8;
          }
        } else {
          T.ambientLight.color.setHex(0xdbeafe);
          T.ambientLight.intensity = 0.85;
          if (T.hemiLight) {
            T.hemiLight.color.setHex(0xbae6fd);
            T.hemiLight.groundColor.setHex(0x1e293b);
            T.hemiLight.intensity = 0.75;
          }
          if (T.dirLight) {
            T.dirLight.color.setHex(0xffffff);
            T.dirLight.intensity = 0.8;
          }
        }
      }
      // 60ms dedicated muzzle flash light (both modes)
      if (T.muzzleFlashTimer > 0 && T.qualityMode !== 'eco') {
        T.muzzleFlashTimer = Math.max(0, T.muzzleFlashTimer - rDt);
        const mf = T.muzzleFlashTimer / 0.06;
        T.muzzleLight.color.setHex(0xffae34);
        T.muzzleLight.intensity = mf * mf * (isReTheme ? 9.2 : 7.8);
      } else if (T.muzzleLight && T.muzzleLight.intensity > 0) {
        T.muzzleFlashTimer = 0;
        T.muzzleLight.intensity = 0;
      }

      // v12.2 RE Exclusive 3D Tactical Flashlight SpotLight + Aim Halo (flickers on hit / boss appear; cuts during blackout jump scare)
      if (T.flashlight && T.flashlightTarget) {
        if (T.flashlightFlickerTimer > 0) T.flashlightFlickerTimer = Math.max(0, T.flashlightFlickerTimer - rDt);
        const isJsBlackout = !!(typeof state !== 'undefined' && state.jumpScare && state.jumpScare.kind === 'blackout' && state.jumpScare.elapsed < 0.30);
        if (isJsBlackout) {
          T.flashlight.intensity = 0;
          if (T.flashlightHalo) T.flashlightHalo.visible = false;
        } else if (isReTheme && T.qualityMode !== 'eco' && T.camera) {
          const p1 = (typeof state !== 'undefined' && state.p1) ? state.p1 : null;
          const sx = (p1 && W > 0) ? p1.aimX : W * 0.5;
          const sy = (p1 && H > 0) ? p1.aimY : H * 0.45;
          T.ndc.set((sx / Math.max(1, W)) * 2 - 1, -(sy / Math.max(1, H)) * 2 + 1);
          T.raycaster.setFromCamera(T.ndc, T.camera);
          const aimPt = T.tmpVec.copy(T.raycaster.ray.origin).add(T.raycaster.ray.direction.clone().multiplyScalar(14));
          T.flashlight.position.set(T.camera.position.x + 0.25, T.camera.position.y - 0.18, T.camera.position.z - 0.35);
          T.flashlightTarget.position.copy(aimPt);
          const isFlickering = T.flashlightFlickerTimer > 0;
          const flickerMul = isFlickering
            ? ((Math.sin(t * 78) + Math.cos(t * 53)) > 0.25 ? 1.0 : 0.18)
            : (0.94 + 0.06 * Math.sin(t * 17));
          T.flashlight.intensity = 34.0 * flickerMul;
          if (T.flashlightHalo) {
            T.flashlightHalo.visible = flickerMul > 0.3;
            T.flashlightHalo.position.copy(aimPt);
            T.flashlightHalo.lookAt(T.camera.position);
            T.flashlightHalo.material.opacity = (isFlickering ? 0.14 : 0.22) * flickerMul;
          }
        } else {
          T.flashlight.intensity = 0;
          if (T.flashlightHalo) T.flashlightHalo.visible = false;
        }
      }

      // Rising 3D Volcanic Embers / Sparks
      if (T.emberPoints) {
        const ep = T.emberPoints.geometry.attributes.position;
        for (let i = 0; i < ep.count; i++) {
          let y = ep.getY(i) + dt * (2.2 + (i % 4) * 0.65);
          let x = ep.getX(i) + Math.sin(t * 2.5 + i) * dt * 0.5;
          if (y > 8.6) y = 0.1;
          ep.setY(i, y); ep.setX(i, x);
        }
        ep.needsUpdate = true;
      }

      // v9.8 E-Zone Underwater Rising Bubbles
      if (T.bubblePoints) {
        const bp = T.bubblePoints.geometry.attributes.position;
        for (let i = 0; i < bp.count; i++) {
          let y = bp.getY(i) + dt * (0.72 + (i % 5) * 0.20);
          let x = bp.getX(i) + Math.sin(t * 1.3 + i) * dt * 0.32;
          if (y > 8.4) y = 0.15;
          bp.setY(i, y); bp.setX(i, x);
        }
        bp.needsUpdate = true;
      }

      // Continuous Arcade 3D Lightning Chain & Thick Laser Beams (SCP Mode only; suppressed in RE Mode!)
      const isReCampaign = (typeof settings !== 'undefined' && settings.campaign === 'raccoon') || isReTheme;
      const playersArr = (!isReCampaign && typeof state !== 'undefined' && state.phase === 'playing')
        ? (settings.players === 2 ? [state.p1, state.p2] : [state.p1])
        : [];
      const widenMul = 1 + ((typeof metaData !== 'undefined' && metaData.lv && metaData.lv.beam_widen) || 0) * 0.22;
      for (let bIdx = 0; bIdx < T.contBeams.length; bIdx++) {
        const cb = T.contBeams[bIdx];
        const pl = playersArr[bIdx];
        const active = !isReCampaign && pl && pl.firing && pl.reloading <= 0 && !pl.inCover;
        if (!active) {
          cb.coreMesh.visible = false;
          cb.haloMesh.visible = false;
          cb.boltLine.visible = false;
          cb.boltLine2.visible = false;
          cb.flareMesh.visible = false;
          if (cb.vfxBeamPlane) cb.vfxBeamPlane.visible = false;
          continue;
        }
        const wDef = (typeof WEAPONS !== 'undefined' && WEAPONS[pl.weapon]) ? WEAPONS[pl.weapon] : { color: '#38bdf8' };
        const isOd = pl.odTimer > 0;
        const bMode = T.beamStyle || 0; // 0: Lightning, 1: Plasma, 2: Laser
        const primaryCol = isOd ? '#f472b6' : (bMode === 1 ? '#fb923c' : (bMode === 2 ? (bIdx === 1 ? '#38bdf8' : '#22c55e') : (bIdx === 1 ? '#22c55e' : '#38bdf8')));
        const arcCol = isOd ? '#fde047' : (bMode === 1 ? '#fde047' : (bMode === 2 ? '#a7f3d0' : (bIdx === 0 ? '#c084fc' : '#86efac')));

        // Origin from lower-left (P1) or lower-right (P2) of camera just like arcade cabinet!
        const sideX = (playersArr.length === 2) ? (bIdx === 0 ? -1.45 : 1.45) : 0.72;
        const startWorld = new THREE.Vector3(sideX, -0.82, -1.2).applyMatrix4(T.camera.matrixWorld);

        // Raycast to exact 3D hit point on monster/boss/wall
        T.ndc.set((pl.aimX / Math.max(1, W)) * 2 - 1, -(pl.aimY / Math.max(1, H)) * 2 + 1);
        T.raycaster.setFromCamera(T.ndc, T.camera);
        let hitDist = 24;
        if (T.rayTargets.length > 0) {
          const hits = T.raycaster.intersectObjects(T.rayTargets, false);
          if (hits && hits.length > 0) hitDist = Math.max(2.5, hits[0].distance);
        }
        const endWorld = T.raycaster.ray.origin.clone().add(T.raycaster.ray.direction.clone().multiplyScalar(hitDist));
        const mid = startWorld.clone().add(endWorld).multiplyScalar(0.5);
        const len = startWorld.distanceTo(endWorld);

        const pulse = 0.85 + 0.35 * Math.sin(t * 42 + bIdx);
        const coreThick = (bMode === 1 ? 2.25 : (bMode === 2 ? 0.72 : 1.05)) * widenMul;
        const haloThick = (bMode === 1 ? 2.85 : (bMode === 2 ? 1.15 : 1.35)) * widenMul;

        cb.coreMat.color.set(primaryCol);
        cb.coreMesh.position.copy(mid);
        cb.coreMesh.lookAt(endWorld);
        cb.coreMesh.scale.set((isOd ? 1.8 : pulse) * coreThick, (isOd ? 1.8 : pulse) * coreThick, len);
        cb.coreMesh.visible = true;

        cb.haloMat.color.set(arcCol);
        cb.haloMesh.position.copy(mid);
        cb.haloMesh.lookAt(endWorld);
        cb.haloMesh.scale.set((isOd ? 2.2 : pulse) * haloThick, (isOd ? 2.2 : pulse) * haloThick, len);
        cb.haloMesh.visible = true;

        // #56 Additive textured beam ribbon overlay
        if (cb.vfxBeamPlane && T.vfxPack && T.vfxPack.getCachedTexture) {
          const vfxKey = bMode === 1 ? 'vfx_s19_plasma_wave' : (bMode === 2 ? 'vfx_s19_beam_laser' : 'vfx_s19_chain_lightning');
          const bTex = T.vfxPack.getCachedTexture(vfxKey);
          if (bTex) {
            if (cb.vfxBeamMat.map !== bTex) {
              cb.vfxBeamMat.map = bTex;
              cb.vfxBeamMat.needsUpdate = true;
            }
            cb.vfxBeamPlane.position.copy(mid);
            cb.vfxBeamPlane.lookAt(endWorld);
            cb.vfxBeamPlane.rotateY(Math.PI * 0.5);
            const ribbonH = (bMode === 1 ? 1.65 : (bMode === 2 ? 0.95 : 1.35)) * widenMul;
            cb.vfxBeamPlane.scale.set(len, ribbonH * (isOd ? 1.45 : pulse), 1);
            cb.vfxBeamMat.opacity = isOd ? 0.95 : 0.72;
            cb.vfxBeamPlane.visible = true;
          } else {
            cb.vfxBeamPlane.visible = false;
            T.vfxPack.getVfxTexture(vfxKey);
          }
        } else if (cb.vfxBeamPlane) {
          cb.vfxBeamPlane.visible = false;
        }

        // Style-specific 3D arc / helix / laser beam rendering!
        if (bMode === 2) {
          // Pure Precision Twin Laser: hide jagged lightning arcs
          cb.boltLine.visible = false;
          cb.boltLine2.visible = false;
        } else {
          const bPos = cb.boltGeo.attributes.position;
          const bPos2 = cb.boltGeo2.attributes.position;
          const amp = bMode === 1 ? 0.28 : 0.44;
          for (let k = 0; k < 14; k++) {
            const f = k / 13;
            const env = Math.sin(f * Math.PI);
            const bx = startWorld.x + (endWorld.x - startWorld.x) * f;
            const by = startWorld.y + (endWorld.y - startWorld.y) * f;
            const bz = startWorld.z + (endWorld.z - startWorld.z) * f;
            if (bMode === 1) {
              // Plasma Cannon: Spiraling Twin Energy Helix!
              const ang = f * Math.PI * 6 - t * 28;
              bPos.setXYZ(k, bx + Math.cos(ang) * amp * env, by + Math.sin(ang) * amp * env, bz);
              bPos2.setXYZ(k, bx - Math.cos(ang) * amp * env, by - Math.sin(ang) * amp * env, bz);
            } else {
              // Lightning Chain: Dual High-Voltage Jagged Arcs!
              const jit = (k === 0 || k === 13) ? 0 : (amp * env);
              bPos.setXYZ(k, bx + (Math.random() - 0.5) * jit * 2.2, by + (Math.random() - 0.5) * jit * 2.2, bz + (Math.random() - 0.5) * jit);
              bPos2.setXYZ(k, bx + (Math.random() - 0.5) * jit * 1.6, by + (Math.random() - 0.5) * jit * 1.6, bz + (Math.random() - 0.5) * jit);
            }
          }
          bPos.needsUpdate = true;
          bPos2.needsUpdate = true;
          cb.boltMat.color.set(arcCol);
          cb.boltMat2.color.set(bMode === 1 ? '#fb7185' : '#e0f2fe');
          cb.boltLine.visible = true;
          cb.boltLine2.visible = true;
        }

        cb.flareMesh.position.copy(endWorld);
        cb.flareMesh.scale.setScalar(0.85 + Math.random() * 0.75);
        cb.flareMesh.visible = true;

        // Continuous high-energy impact spark shower!
        cb.sparkCd -= dt;
        if (cb.sparkCd <= 0) {
          const isEco = T.qualityMode === 'eco';
          cb.sparkCd = isEco ? 0.09 : 0.045;
          const sparkCount = isEco ? 1 : 3;
          for (let sp = 0; sp < sparkCount; sp++) {
            const p = T.particles.find(pt => pt.life <= 0);
            if (!p) break;
            p.mesh.position.copy(endWorld);
            p.mesh.material.color.set(sp === 0 ? '#fde047' : primaryCol);
            p.mesh.material.opacity = 1;
            p.mesh.scale.setScalar(0.65 + Math.random() * 0.7);
            p.mesh.visible = true;
            const ang = Math.random() * Math.PI * 2;
            const spd = 3.2 + Math.random() * 6.5;
            p.vx = Math.cos(ang) * spd; p.vy = 1.5 + Math.random() * 5.0; p.vz = Math.sin(ang) * spd;
            p.life = 0.25 + Math.random() * 0.2; p.maxLife = p.life;
          }
        }
      }

      // Animated sector props (SRA rings, rotating beacons, pulsing flesh pillars)
      const propClock = (typeof state !== 'undefined') ? state.elapsed : 0;
      for (let i = 0; i < T.propsAnimated.length; i++) {
        const pa = T.propsAnimated[i];
        if (pa.kind === 'pulsePillar') {
          const pw = Math.sin(propClock * (pa.speed || 2.2) + (pa.phase || 0));
          pa.mesh.scale.set(1 + pw * 0.14, 1 + pw * 0.04, 1 + pw * 0.14);
          pa.mesh.rotation.z = Math.cos(propClock * 1.3 + (pa.phase || 0)) * 0.045;
        } else if (pa.axis === 'y') {
          pa.mesh.rotation.y += dt * pa.speed;
        } else {
          pa.mesh.rotation.z += dt * pa.speed;
        }
      }

      // Storm rain & 6~11s distant lightning (80ms bright flash) for Sector 08
      if (T.rainPoints) {
        const pos = T.rainPoints.geometry.attributes.position;
        for (let i = 0; i < pos.count; i++) {
          let y = pos.getY(i) - dt * 16;
          if (y < 0) y = 10;
          pos.setY(i, y);
        }
        pos.needsUpdate = true;
        if (T.lightningFlashTimer > 0) {
          T.lightningFlashTimer = Math.max(0, T.lightningFlashTimer - rDt);
          if (T.ambientLight) { T.ambientLight.color.setHex(0xf0f9ff); T.ambientLight.intensity = 3.2; }
          if (T.dirLight) T.dirLight.intensity = 2.4;
          if (T.scene && T.scene.background && T.scene.background.setHex) T.scene.background.setHex(0x475569);
        } else {
          T.lightningTimer -= rDt;
          if (T.lightningTimer <= 0) {
            T.lightningTimer = (T.qualityMode === 'eco' ? 8.0 : 6.0) + Math.random() * 5.0;
            T.lightningFlashTimer = 0.08;
            if (typeof state !== 'undefined') state.lightningScreenFlash = 0.08;
            if (typeof AudioEngine !== 'undefined' && AudioEngine.sfxThunder) AudioEngine.sfxThunder();
          } else {
            const targetAmb = isReTheme ? 0.28 : 0.85;
            const targetDir = isReTheme ? 0.38 : 0.8;
            if (T.ambientLight) {
              T.ambientLight.color.setHex(isReTheme ? 0x7f1d1d : (isPhase2Boss ? 0xfca5a5 : 0xdbeafe));
              T.ambientLight.intensity += (targetAmb - T.ambientLight.intensity) * Math.min(1, rDt * 10);
            }
            if (T.hemiLight && isReTheme) T.hemiLight.intensity = 0.22;
            if (T.dirLight) T.dirLight.intensity += (targetDir - T.dirLight.intensity) * Math.min(1, rDt * 10);
            if (T.scene && T.scene.background && T.scene.background.setHex) T.scene.background.setHex(isReTheme ? 0x0f0507 : 0x170f22);
          }
        }
      }

      // 3D Particles
      for (let i = 0; i < T.particles.length; i++) {
        const p = T.particles[i];
        if (p.life <= 0) continue;
        p.life -= dt;
        if (p.life <= 0) { p.mesh.visible = false; continue; }
        p.vy -= 12.5 * dt;
        p.mesh.position.x += p.vx * dt;
        p.mesh.position.y = Math.max(0.08, p.mesh.position.y + p.vy * dt);
        p.mesh.position.z += p.vz * dt;
        p.mesh.rotation.x += dt * 8;
        p.mesh.rotation.y += dt * 6;
        p.mesh.material.opacity = Math.max(0, p.life / p.maxLife);
      }

      // v9.8 Soft-Glow 3D Particle Pool (boss rage fountain, blast door steam, crate dust)
      if (T.softParticles) {
        for (let i = 0; i < T.softParticles.length; i++) {
          const sp = T.softParticles[i];
          if (sp.life <= 0) continue;
          sp.life -= rDt;
          if (sp.life <= 0) { sp.mesh.visible = false; continue; }
          const prog = 1 - (sp.life / sp.maxLife);
          const dragMul = Math.pow(sp.drag, rDt * 60);
          sp.vx *= dragMul;
          sp.vy *= dragMul;
          sp.vz *= dragMul;
          sp.mesh.position.x += sp.vx * rDt;
          sp.mesh.position.y += sp.vy * rDt;
          sp.mesh.position.z += sp.vz * rDt;
          if (T.camera) sp.mesh.lookAt(T.camera.position);
          sp.mesh.scale.setScalar(sp.startSize + (sp.endSize - sp.startSize) * prog);
          sp.mat.opacity = Math.max(0, (1 - prog) * sp.baseOpacity);
        }
      }

      // v9.8 16-Group 3D Impact Spark & Cryo Crystal Shard Pool
      if (T.impactSparkPool) {
        for (let i = 0; i < T.impactSparkPool.length; i++) {
          const pool = T.impactSparkPool[i];
          if (pool.life <= 0) continue;
          pool.life -= dt;
          if (pool.life <= 0) { pool.grp.visible = false; continue; }
          const prog = 1 - (pool.life / pool.maxLife);
          const fade = Math.max(0, 1 - prog);
          pool.mat.opacity = fade * 0.96;
          pool.ringMat.opacity = fade * 0.88;
          pool.ringMesh.scale.setScalar(0.35 + prog * pool.ringMaxScale);
          if (T.camera) pool.ringMesh.lookAt(T.camera.position);
          for (let k = 0; k < 6; k++) {
            const meta = pool.shardsMeta[k];
            const mesh = pool.kind === 'cryo_shatter' ? pool.shardMeshes[k] : pool.sparkMeshes[k];
            if (!mesh.visible) continue;
            meta.vy -= 11.5 * dt;
            mesh.position.x += meta.vx * dt;
            mesh.position.y += meta.vy * dt;
            mesh.position.z += meta.vz * dt;
            mesh.rotation.x += meta.rx * dt;
            mesh.rotation.y += meta.ry * dt;
          }
        }
      }

      // 3D Tracers
      for (let i = 0; i < T.tracers.length; i++) {
        const tr = T.tracers[i];
        if (tr.life <= 0) continue;
        tr.life -= dt;
        if (tr.life <= 0) { tr.mesh.visible = false; continue; }
        tr.mesh.material.opacity = (tr.life / tr.maxLife) * 0.85;
      }

      // 3D Shockwaves
      for (let i = 0; i < T.shockwaves.length; i++) {
        const sw = T.shockwaves[i];
        if (sw.life <= 0) continue;
        sw.life -= dt;
        if (sw.life <= 0) { sw.mesh.visible = false; continue; }
        const prog = 1 - (sw.life / sw.maxLife);
        sw.mesh.scale.setScalar(0.4 + prog * sw.maxScale);
        sw.mesh.material.opacity = (1 - prog) * 0.85;
      }

      // #56 Additive 3D VFX Billboard Pool (barrel blast / cryo mist / lava eruption)
      for (let i = 0; i < T.vfxPlanes.length; i++) {
        const vp = T.vfxPlanes[i];
        if (vp.life <= 0) continue;
        vp.life -= dt;
        if (vp.life <= 0) { vp.mesh.visible = false; continue; }
        const prog = 1 - (vp.life / vp.maxLife);
        if (T.camera) vp.mesh.lookAt(T.camera.position);
        vp.mesh.scale.setScalar(vp.startScale + (vp.endScale - vp.startScale) * prog);
        vp.mat.opacity = Math.max(0, (1 - prog) * 0.92);
      }

      // v9.9 2P Dual Resonance Overdrive 3D Gold-Blue Double-Helix Beam
      if (T.dualOverdriveFx && T.dualOverdriveFx.timer > 0) {
        const fx = T.dualOverdriveFx;
        fx.timer -= rDt;
        if (fx.timer <= 0) {
          fx.grp.visible = false;
        } else {
          fx.grp.visible = true;
          const fade = Math.min(1, fx.timer / 0.45);
          const targetWp = toWorldPos(fx.targetNx, Math.min(0.65, fx.targetZ), 2.55);
          const p1Start = new THREE.Vector3(T.camera ? T.camera.position.x - 1.55 : -1.55, T.camera ? T.camera.position.y - 0.55 : 1.25, T.camera ? T.camera.position.z - 1.4 : 10);
          const p2Start = new THREE.Vector3(T.camera ? T.camera.position.x + 1.55 : 1.55, T.camera ? T.camera.position.y - 0.55 : 1.25, T.camera ? T.camera.position.z - 1.4 : 10);
          const midStart = p1Start.clone().add(p2Start).multiplyScalar(0.5);
          const centerMid = midStart.clone().add(targetWp).multiplyScalar(0.5);
          const len = Math.max(1, midStart.distanceTo(targetWp));
          const tOd = state.elapsed || 0;

          const pArr = fx.helixGeoGold.attributes.position;
          const cArr = fx.helixGeoCyan.attributes.position;
          for (let k = 0; k < 20; k++) {
            const f = k / 19;
            const env = Math.sin(f * Math.PI);
            const sx = midStart.x + (targetWp.x - midStart.x) * f;
            const sy = midStart.y + (targetWp.y - midStart.y) * f;
            const sz = midStart.z + (targetWp.z - midStart.z) * f;
            const blend1 = (1 - f) * (p1Start.x - midStart.x);
            const blend2 = (1 - f) * (p2Start.x - midStart.x);
            const ang = f * Math.PI * 8 - tOd * 24;
            const amp = 0.65 * env + 0.08;
            pArr.setXYZ(k, sx + blend1 + Math.cos(ang) * amp, sy + Math.sin(ang) * amp, sz);
            cArr.setXYZ(k, sx + blend2 - Math.cos(ang) * amp, sy - Math.sin(ang) * amp, sz);
          }
          pArr.needsUpdate = true;
          cArr.needsUpdate = true;
          fx.helixMatGold.opacity = fade * 0.96;
          fx.helixMatCyan.opacity = fade * 0.96;

          if (T.vfxPack && T.vfxPack.getCachedTexture) {
            const plasmaTex = T.vfxPack.getCachedTexture('vfx_s19_plasma_wave');
            if (plasmaTex && fx.ribbonPlasmaMat.map !== plasmaTex) {
              fx.ribbonPlasmaMat.map = plasmaTex;
              fx.ribbonPlasmaMat.needsUpdate = true;
            }
            const laserTex = T.vfxPack.getCachedTexture('vfx_s19_beam_laser');
            if (laserTex && fx.ribbonLaserMat.map !== laserTex) {
              fx.ribbonLaserMat.map = laserTex;
              fx.ribbonLaserMat.needsUpdate = true;
            }
          }

          fx.ribbonPlasma.position.copy(centerMid);
          fx.ribbonPlasma.lookAt(targetWp);
          fx.ribbonPlasma.rotateY(Math.PI * 0.5);
          fx.ribbonPlasma.scale.set(len, (1.55 + Math.sin(tOd * 26) * 0.28) * (0.65 + fade * 0.45), 1);
          fx.ribbonPlasmaMat.opacity = fade * 0.85;

          fx.ribbonLaser.position.copy(centerMid);
          fx.ribbonLaser.lookAt(targetWp);
          fx.ribbonLaser.rotateY(Math.PI * 0.5);
          fx.ribbonLaser.rotateX(Math.PI * 0.35);
          fx.ribbonLaser.scale.set(len, (1.15 + Math.cos(tOd * 22) * 0.22) * (0.65 + fade * 0.45), 1);
          fx.ribbonLaserMat.opacity = fade * 0.82;

          fx.coreOrb.position.copy(targetWp);
          fx.coreOrb.scale.setScalar((0.85 + Math.sin(tOd * 32) * 0.25) * (0.6 + fade * 0.7));
          fx.coreOrbMat.opacity = fade * 0.88;

          fx.sparkCd -= rDt;
          if (fx.sparkCd <= 0) {
            fx.sparkCd = T.qualityMode === 'eco' ? 0.14 : 0.06;
            spawnSoftParticle(targetWp.x, targetWp.y, targetWp.z, (Math.random() - 0.5) * 4.5, (Math.random() - 0.2) * 4.0, (Math.random() - 0.5) * 3.0, Math.random() < 0.5 ? 0xfde047 : 0x38bdf8, 0.4, 1.35, 0.45, 0.9, 0.95);
          }
        }
      }

      // #56 Corridor env VFX pulse (Tesla Arc & Lava Eruption)
      for (let i = 0; i < T.envVfxMeshes.length; i++) {
        const ev = T.envVfxMeshes[i];
        const pulse = 0.5 + 0.5 * Math.sin(t * (ev.kind === 'teslaArc' ? 9.5 : 3.2) + (ev.phase || 0));
        if (ev.mat) ev.mat.opacity = (ev.kind === 'teslaArc' ? 0.35 + pulse * 0.52 : 0.45 + pulse * 0.4) * (T.qualityMode === 'eco' ? 0.65 : 1.0);
        if (ev.kind === 'lava' && ev.mesh) {
          ev.mesh.scale.set(0.95 + pulse * 0.14, 0.9 + pulse * 0.22, 1);
        }
      }

      // #56 Camera-front Shield Pulse Ring (+ Just Guard reflect shockwave burst)
      if (T.justGuardPulseTimer > 0) T.justGuardPulseTimer = Math.max(0, T.justGuardPulseTimer - rDt);
      if (T.shieldPulseMesh && T.camera) {
        const shieldOn = (typeof state !== 'undefined' && state.phase === 'playing') &&
          (T.justGuardPulseTimer > 0 || state.p1.shieldTimer > 0 || state.p2.shieldTimer > 0 || state.p1.dodgeTimer > 0 || state.p2.dodgeTimer > 0);
        if (shieldOn) {
          if (!T.shieldPulseMesh.material.map && T.vfxPack && T.vfxPack.getCachedTexture) {
            const stex = T.vfxPack.getCachedTexture('vfx_s19_shield_pulse');
            if (stex) {
              T.shieldPulseMesh.material.map = stex;
              T.shieldPulseMesh.material.color.setHex(0xffffff);
              T.shieldPulseMesh.material.needsUpdate = true;
            }
          }
          const forward = new THREE.Vector3(0, 0, -3.2).applyQuaternion(T.camera.quaternion);
          T.shieldPulseMesh.position.copy(T.camera.position).add(forward);
          T.shieldPulseMesh.quaternion.copy(T.camera.quaternion);
          if (T.justGuardPulseTimer > 0) {
            const jp = 1 - (T.justGuardPulseTimer / 0.55);
            T.shieldPulseMesh.rotation.z += rDt * 4.5;
            T.shieldPulseMesh.scale.setScalar(0.95 + jp * 1.45);
            T.shieldPulseMesh.material.opacity = Math.max(0, (1 - jp) * 0.85);
          } else {
            T.shieldPulseMesh.rotation.z += dt * 1.1;
            T.shieldPulseMesh.scale.setScalar(1.0);
            T.shieldPulseMesh.material.opacity = 0.24 + 0.14 * Math.sin(t * 7.5);
          }
          T.shieldPulseMesh.visible = true;
        } else {
          T.shieldPulseMesh.visible = false;
        }
      }
    }

    function raycastAt(screenX, screenY) {
      if (!T.ready || !T.camera || T.rayTargets.length === 0) return null;
      T.ndc.set((screenX / Math.max(1, W)) * 2 - 1, -(screenY / Math.max(1, H)) * 2 + 1);
      T.raycaster.setFromCamera(T.ndc, T.camera);
      const hits = T.raycaster.intersectObjects(T.rayTargets, false);
      if (!hits || hits.length === 0) return null;
      // Prioritize bullseyes, projectiles & interactive traps if overlapping
      const prio = hits.find(h => h.object.userData && (h.object.userData.type === 'bullseye' || h.object.userData.type === 'projectile' || h.object.userData.type === 'trap'));
      const hit = prio || hits[0];
      return {
        data: hit.object.userData,
        uv: hit.uv || null,
        point: hit.point
      };
    }

    function render(dt, rawDt) {
      if (!T.ready || T.contextLost) return;
      if (T.renderer && T.renderer.getContext && T.renderer.getContext().isContextLost()) {
        handleWebglContextLost();
        return;
      }
      const rDt = rawDt != null ? rawDt : dt;
      try { updateCamera(dt, rDt); } catch (err) { reportRuntimeError('3D Cam', err); }
      try { syncEntities(dt); } catch (err) { reportRuntimeError('3D Sync', err); }
      try { updateFx(dt, rDt); } catch (err) { reportRuntimeError('3D Fx', err); }
      try { T.renderer.render(T.scene, T.camera); } catch (err) { reportRuntimeError('3D Draw', err); }
    }

    return {
      get ready() { return T.ready; },
      init,
      resize,
      render,
      projectToScreen,
      raycastAt,
      triggerMuzzleFlash,
      spawnBurst3D,
      buildSectorEnvironment,
      getDiagStatus() {
        return {
          gl: T.glStatus,
          glb: T.glbStatus,
          ready: T.ready,
          contextLost: T.contextLost
        };
      },
      // Plug-in slot: drop a Tripo3D/Meshy .glb model URL for any Boss key (e_scp682, e_scp610_boss, e_scp3000, e_scp001)
      cycleBeamStyle() {
        T.beamStyle = ((T.beamStyle || 0) + 1) % 3;
        return T.beamStyle;
      },
      getBeamStyleLabel() {
        return T.beamStyle === 1 ? '☄️ 等離子' : (T.beamStyle === 2 ? '🔫 雷射' : '⚡ 閃電鏈');
      },
      getQualityMode() {
        return T.qualityMode;
      },
      getQualityLabel() {
        return T.qualityMode === 'eco' ? '畫質：省電' : '畫質：標準';
      },
      getEffectiveDpr,
      getParticleScale,
      setQualityMode,
      toggleQualityMode() {
        return setQualityMode(T.qualityMode === 'eco' ? 'standard' : 'eco');
      },
      setBossGlb(bossKey, gltf) {
        if (bossKey && gltf && gltf.scene) {
          T.glbModels[bossKey] = gltf;
          T.glbStatus = 'OK';
          if (typeof updateDiagStatus === 'function') updateDiagStatus(true);
          return true;
        }
        return false;
      },
      isAvailableGlbBoss(bossKey) {
        return !!(bossKey && AVAILABLE_BOSS_GLBS && Array.isArray(AVAILABLE_BOSS_GLBS[bossKey]) && AVAILABLE_BOSS_GLBS[bossKey].length > 0);
      },
      setGlbStandby() {
        if (T.glbWatchdogId) {
          clearTimeout(T.glbWatchdogId);
          T.glbWatchdogId = null;
        }
        T.glbLoadingKey = null;
        T.glbStatus = '2D待機';
        if (typeof updateDiagStatus === 'function') updateDiagStatus(true);
      },
      async ensureBossGlb(bossKey) {
        if (!bossKey || !AVAILABLE_BOSS_GLBS || !Array.isArray(AVAILABLE_BOSS_GLBS[bossKey]) || !AVAILABLE_BOSS_GLBS[bossKey].length) {
          if (T.glbWatchdogId) { clearTimeout(T.glbWatchdogId); T.glbWatchdogId = null; }
          T.glbLoadingKey = null;
          T.glbStatus = '2D待機';
          if (typeof updateDiagStatus === 'function') updateDiagStatus(true);
          return false;
        }
        if (T.glbModels[bossKey] && T.glbModels[bossKey].scene) {
          if (T.glbWatchdogId) { clearTimeout(T.glbWatchdogId); T.glbWatchdogId = null; }
          T.glbLoadingKey = null;
          T.glbStatus = 'OK';
          if (typeof updateHudDom === 'function') updateHudDom(true);
          if (typeof updateDiagStatus === 'function') updateDiagStatus(true);
          return true;
        }
        if (T.glbLoadingKey === bossKey) return true;
        if (T.glbWatchdogId) { clearTimeout(T.glbWatchdogId); T.glbWatchdogId = null; }
        T.glbLoadingKey = bossKey;
        T.glbStatus = '載入中';
        if (typeof updateDiagStatus === 'function') updateDiagStatus(true);
        let settled = false;
        T.glbWatchdogId = setTimeout(() => {
          if (!settled && T.glbLoadingKey === bossKey) {
            T.glbStatus = '逾時(25s)';
            if (typeof updateDiagStatus === 'function') updateDiagStatus(true);
          }
        }, 26000);
        try {
          await autoLoadBossGlbs(
            (loadedKey, gltf) => {
              T.glbModels[loadedKey] = gltf;
              if (loadedKey === bossKey) {
                settled = true;
                T.glbStatus = 'OK';
                if (typeof updateHudDom === 'function') updateHudDom(true);
                if (typeof updateDiagStatus === 'function') updateDiagStatus(true);
              }
            },
            (stKey, status, detail) => {
              if (stKey === bossKey && T.glbLoadingKey === bossKey) {
                if ((status === 'loading' || status === 'progress') && !settled) {
                  T.glbStatus = detail || '載入中';
                } else if (status === 'ok') {
                  settled = true;
                  T.glbStatus = 'OK';
                } else if (status === 'fail' && !settled) {
                  settled = true;
                  const reason = String(detail || '未知');
                  T.glbStatus = reason.startsWith('逾時') ? reason : `失敗(${reason})`;
                }
                if (typeof updateDiagStatus === 'function') updateDiagStatus(true);
              }
            }
          );
        } finally {
          if (T.glbWatchdogId) { clearTimeout(T.glbWatchdogId); T.glbWatchdogId = null; }
          if (T.glbLoadingKey === bossKey) T.glbLoadingKey = null;
        }
        if (!settled && !T.glbModels[bossKey]) {
          T.glbStatus = '失敗(未知)';
          if (typeof updateDiagStatus === 'function') updateDiagStatus(true);
          return false;
        }
        return !!T.glbModels[bossKey];
      },
      async autoLoadBossModels() {
        T.glbStatus = '載入中';
        if (typeof updateDiagStatus === 'function') updateDiagStatus(true);
        let anyLoaded = false;
        let settledPrimary = false;
        const watchdogId = setTimeout(() => {
          if (!anyLoaded && !settledPrimary) {
            T.glbStatus = '逾時(25s)';
            if (typeof updateDiagStatus === 'function') updateDiagStatus(true);
          }
        }, 26000);
        try {
          await autoLoadBossGlbs(
            (bossKey, gltf) => {
              T.glbModels[bossKey] = gltf;
              anyLoaded = true;
              if (bossKey === 'e_scp610_boss') settledPrimary = true;
              T.glbStatus = 'OK';
              if (typeof updateHudDom === 'function') updateHudDom(true);
              if (typeof updateDiagStatus === 'function') updateDiagStatus(true);
            },
            (bossKey, status, detail) => {
              if (bossKey === 'e_scp610_boss') {
                if (status === 'loading' && !anyLoaded) {
                  T.glbStatus = detail || '載入中';
                } else if (status === 'progress' && !anyLoaded) {
                  T.glbStatus = detail || '載入中';
                } else if (status === 'ok') {
                  settledPrimary = true;
                  T.glbStatus = 'OK';
                } else if (status === 'fail' && !anyLoaded) {
                  settledPrimary = true;
                  const reason = String(detail || '未知');
                  T.glbStatus = reason.startsWith('逾時') ? reason : `失敗(${reason})`;
                }
                if (typeof updateDiagStatus === 'function') updateDiagStatus(true);
              }
            }
          );
        } finally {
          clearTimeout(watchdogId);
        }
        if (!anyLoaded && !settledPrimary) {
          T.glbStatus = '失敗(未知)';
          if (typeof updateDiagStatus === 'function') updateDiagStatus(true);
        }
      },
      hasBossGlb(bossKey) {
        return !!(bossKey && T.glbModels[bossKey] && T.glbModels[bossKey].scene && !T.glbUnsafe[bossKey] && T.qualityMode !== 'eco');
      },
      registerBossGlb(bossKey, urlOrFilename) {
        if (!T.ready || !bossKey) return false;
        const candidates = urlOrFilename ? resolveModelUrls(urlOrFilename) : resolveModelUrls(bossKey);
        if (!candidates.length) return false;
        (async () => {
          for (let i = 0; i < candidates.length; i++) {
            const gltf = await loadBossGlbSafe(candidates[i]);
            if (gltf && gltf.scene) {
              T.glbModels[bossKey] = gltf;
              T.glbStatus = 'OK';
              if (typeof updateHudDom === 'function') updateHudDom(true);
              if (typeof updateDiagStatus === 'function') updateDiagStatus(true);
              return true;
            }
          }
          return false;
        })();
        return true;
      },
      setPbrPack(pack) {
        T.pbrPack = pack || null;
        if (T.currentTheme) applyRemotePbrToEnv(T.currentTheme);
      },
      setVfxPack(pack) {
        T.vfxPack = pack || null;
        syncEnvVfxTextures();
        if (T.vfxPack && T.vfxPack.getVfxTexture) {
          ['vfx_s19_beam_laser', 'vfx_s19_chain_lightning', 'vfx_s19_plasma_wave', 'vfx_s19_holy_pillar', 'vfx_s19_weakpoint_lock', 'vfx_s19_shield_pulse', 'vfx_s19_barrel_blast', 'vfx_s19_cryo_mist', 'vfx_s19_lava_eruption', 'vfx_s19_tesla_arc'].forEach((k) => {
            T.vfxPack.getVfxTexture(k);
          });
        }
      },
      setTripoPack(pack) {
        T.tripoPack = pack || null;
        syncEnvVfxTextures();
      },
      setExpBossPack(pack) {
        T.expBossPack = pack || null;
      },
      setS19Pack(kind, pack) {
        if (!T.s19Packs || !kind) return;
        T.s19Packs[kind] = pack || null;
      },
      setRePack(kind, pack) {
        if (!T.rePacks || !kind) return;
        const aliasMap = {
          zombie07: 'zombieSurvival',
          hotd11: 'hotdHorror',
          re14: 'reBiohazard',
          pbr18: 'pbrFloorsHorror',
          scenes20: 'scenesHorror',
          weapons20: 'fpsWeapons',
          loot21: 'lootItems',
          props26: 'horrorProps',
          fps27: 'horrorFrontFps'
        };
        const slot = aliasMap[kind] || kind;
        T.rePacks[slot] = pack || null;
        if ((slot === 'pbr' || slot === 'pbrFloorsHorror') && T.currentTheme) applyRemotePbrToEnv(T.currentTheme);
        if (slot === 'vfx') syncEnvVfxTextures();
        if (['mobsElites', 'bosses', 'horrorFrontFps', 'zombieSurvival', 'hotdHorror', 'reBiohazard'].indexOf(slot) >= 0) {
          this.refreshReEnemyTextures();
        }
      },
      refreshReEnemyTextures() {
        if (!T.enemyMeshes) return;
        T.enemyMeshes.forEach((entry) => {
          if (entry && entry.sprKey && String(entry.sprKey).indexOf('__re_ph__') >= 0) {
            entry.sprKey = '';
          } else if (entry && typeof settings !== 'undefined' && settings.campaign === 'raccoon') {
            entry.sprKey = '';
          }
        });
      },
      applyReTheme(chapterOrTheme) {
        let themeKey = 're_abyss_mansion';
        if (typeof chapterOrTheme === 'number' && typeof RE_CHAPTER_THEME_KEYS !== 'undefined' && RE_CHAPTER_THEME_KEYS[chapterOrTheme]) {
          themeKey = RE_CHAPTER_THEME_KEYS[chapterOrTheme];
        } else if (typeof chapterOrTheme === 'string' && SECTOR_THEMES[chapterOrTheme]) {
          themeKey = chapterOrTheme;
        } else if (typeof chapterOrTheme === 'string' && /^\d+$/.test(chapterOrTheme)) {
          const chNum = parseInt(chapterOrTheme, 10);
          if (typeof RE_CHAPTER_THEME_KEYS !== 'undefined' && RE_CHAPTER_THEME_KEYS[chNum]) themeKey = RE_CHAPTER_THEME_KEYS[chNum];
        }
        T.pendingReTheme = themeKey;
        if (!T.ready) return themeKey;
        if (T.currentTheme !== themeKey) {
          buildSectorEnvironment(themeKey);
        } else {
          applyRemotePbrToEnv(themeKey);
        }
        return themeKey;
      },
      restoreScpTheme(themeKey = 're_corridor') {
        const target = (themeKey && SECTOR_THEMES[themeKey] && String(themeKey).indexOf('re_abyss_') !== 0)
          ? themeKey
          : 're_corridor';
        T.pendingReTheme = null;
        T.flashlightFlickerTimer = 0;
        if (T.flashlight) T.flashlight.intensity = 0;
        if (T.flashlightHalo) T.flashlightHalo.visible = false;
        if (!T.ready) return target;
        if (T.currentTheme !== target) {
          buildSectorEnvironment(target);
        } else {
          applyRemotePbrToEnv(target);
          syncEnvVfxTextures();
        }
        return target;
      },
      triggerFlashlightFlicker(dur = 1.0) {
        T.flashlightFlickerTimer = Math.max(T.flashlightFlickerTimer || 0, dur);
        if (typeof state !== 'undefined') state.flashlightFlickerTimer = Math.max(state.flashlightFlickerTimer || 0, dur);
        if (typeof AudioEngine !== 'undefined' && AudioEngine.sfxFlashlightFlicker) AudioEngine.sfxFlashlightFlicker();
      },
      triggerDoorBreach(dur = 2.0) {
        T.doorBreachTimer = Math.max(T.doorBreachTimer || 0, dur);
        if (typeof AudioEngine !== 'undefined' && AudioEngine.sfxBlastDoor) AudioEngine.sfxBlastDoor();
      },
      setDoorLocked(flag) {
        T.doorLocked = !!flag;
        if (flag) T.doorBreachTimer = 0;
      },
      triggerDualOverdriveBeam(nx = 0, z = 0.48, duration = 2.5) {
        if (!T.dualOverdriveFx) return false;
        T.dualOverdriveFx.targetNx = nx;
        T.dualOverdriveFx.targetZ = z;
        T.dualOverdriveFx.maxTimer = Math.max(0.6, duration);
        T.dualOverdriveFx.timer = Math.max(0.6, duration);
        T.dualOverdriveFx.sparkCd = 0;
        T.dualOverdriveFx.grp.visible = true;
        return true;
      },
      spawnVfx3D,
      spawnSoftParticle,
      spawnBossRageFountain,
      spawnImpactSparks3D,
      triggerJustGuardPulse,
      getV98Diagnostics() {
        const audioInfo = (typeof AudioEngine !== 'undefined' && AudioEngine.getV32Info) ? AudioEngine.getV32Info() : { version: '3.5.0' };
        return {
          version: '12.5.2',
          cacheTag: PACK_CACHE_TAG,
          campaign: (typeof settings !== 'undefined' && settings.campaign) ? settings.campaign : 'site19',
          s19ExpLoaded: {
            bg: !!(T.s19Packs && T.s19Packs.bg && T.s19Packs.bg.ready),
            mobs: !!(T.s19Packs && T.s19Packs.mobs && T.s19Packs.mobs.ready),
            elites: !!(T.s19Packs && T.s19Packs.elites && T.s19Packs.elites.ready),
            bosses: !!(T.s19Packs && T.s19Packs.bosses && T.s19Packs.bosses.ready),
            ubosses: !!(T.s19Packs && T.s19Packs.ubosses && T.s19Packs.ubosses.ready)
          },
          rePacksLoaded: {
            pbr: !!(T.rePacks && T.rePacks.pbr && T.rePacks.pbr.ready),
            mobsElites: !!(T.rePacks && T.rePacks.mobsElites && T.rePacks.mobsElites.ready),
            bosses: !!(T.rePacks && T.rePacks.bosses && T.rePacks.bosses.ready),
            itemsWeapons: !!(T.rePacks && T.rePacks.itemsWeapons && T.rePacks.itemsWeapons.ready),
            vfx: !!(T.rePacks && T.rePacks.vfx && T.rePacks.vfx.ready),
            zombieSurvival: !!(T.rePacks && T.rePacks.zombieSurvival && T.rePacks.zombieSurvival.ready),
            hotdHorror: !!(T.rePacks && T.rePacks.hotdHorror && T.rePacks.hotdHorror.ready),
            reBiohazard: !!(T.rePacks && T.rePacks.reBiohazard && T.rePacks.reBiohazard.ready),
            pbrFloorsHorror: !!(T.rePacks && T.rePacks.pbrFloorsHorror && T.rePacks.pbrFloorsHorror.ready),
            scenesHorror: !!(T.rePacks && T.rePacks.scenesHorror && T.rePacks.scenesHorror.ready),
            horrorProps: !!(T.rePacks && T.rePacks.horrorProps && T.rePacks.horrorProps.ready),
            horrorFrontFps: !!(T.rePacks && T.rePacks.horrorFrontFps && T.rePacks.horrorFrontFps.ready),
            fpsWeapons: !!(T.rePacks && T.rePacks.fpsWeapons && T.rePacks.fpsWeapons.ready),
            lootItems: !!(T.rePacks && T.rePacks.lootItems && T.rePacks.lootItems.ready),
            survivorsPuzzles79: !!(T.rePacks && T.rePacks.survivorsPuzzles79 && T.rePacks.survivorsPuzzles79.ready)
          },
          audioLibVersion: audioInfo.version,
          impactSparkPoolSize: T.impactSparkPool ? T.impactSparkPool.length : 0,
          softParticlePoolSize: T.softParticles ? T.softParticles.length : 0,
          activeTraps: (typeof state !== 'undefined' && state.traps) ? state.traps.length : 0,
          slowMoTimer: (typeof state !== 'undefined') ? +(state.slowMoTimer || 0).toFixed(3) : 0,
          slowMoScale: (typeof state !== 'undefined') ? (state.slowMoScale || 1.0) : 1.0,
          bossPhase2: !!(typeof state !== 'undefined' && state.bossEntity && state.bossEntity.phase2Triggered),
          bossRushActive: !!(typeof state !== 'undefined' && state.bossRush && state.bossRush.active),
          dualResonanceTriggers: (typeof state !== 'undefined' && state.dualResonance) ? state.dualResonance.triggers : 0,
          expBossPackLoaded: !!(T.expBossPack && T.expBossPack.ready),
          highPolyGlbActive: T.highPolyGlbActive,
          dpr: getEffectiveDpr()
        };
      },
      BOSS_GLB_FILES,
      AVAILABLE_BOSS_GLBS,
      EXP_BOSS_3D_MAP,
      loadExpBossesPack: loadRemoteExpBossesPack
    };
  })();
  window.ThreeEngine = ThreeEngine;

  function resizeCanvas() {
    DPR = (typeof ThreeEngine !== 'undefined' && ThreeEngine.getEffectiveDpr)
      ? ThreeEngine.getEffectiveDpr()
      : Math.min(window.devicePixelRatio || 1, 1.5);
    W = window.innerWidth; H = window.innerHeight;
    canvas.width = Math.floor(W * DPR); canvas.height = Math.floor(H * DPR);
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    if (typeof ThreeEngine !== 'undefined' && ThreeEngine.ready) ThreeEngine.resize(W, H);
    if (typeof state !== 'undefined' && state && state.p1) {
      state.p1.aimX = Math.max(30, Math.min(W - 30, state.p1.aimX || W * 0.5));
      state.p1.aimY = Math.max(32, Math.min(Math.max(64, H - 64), state.p1.aimY || H * 0.45));
      if (state.p2) {
        state.p2.aimX = Math.max(30, Math.min(W - 30, state.p2.aimX || W * 0.64));
        state.p2.aimY = Math.max(32, Math.min(Math.max(64, H - 64), state.p2.aimY || H * 0.45));
      }
    }
  }
  window.addEventListener('resize', resizeCanvas);
  resizeCanvas();

  function getSafeFallbackPortraitSrc(opId) {
    const fbMap = { re_victor: 'hero_mtf', re_elena: 'hero_sniper', re_zero: 'hero_heavy' };
    const fb = IMG[fbMap[opId] || 'hero_mtf'];
    return (fb && fb.complete && fb.naturalWidth > 0 && fb.src) ? fb.src : '';
  }

  function getActiveReSurvivorPortraitSrc() {
    const opId = (state && state.p1 && state.p1.op && state.p1.op.id && state.p1.op.id.indexOf('re_') === 0)
      ? state.p1.op.id
      : (settings.reOp1 || 're_victor');
    const keyMap = { re_victor: 're_hero_victor', re_elena: 're_hero_elena', re_zero: 're_hero_zero' };
    const rem = getReadyRemoteImg(keyMap[opId] || 're_hero_victor');
    if (rem && rem.complete && rem.naturalWidth > 0 && rem.src) return rem.src;
    return getSafeFallbackPortraitSrc(opId);
  }

  let _portraitErrBound = false;
  function bindPortraitErrorHandlers() {
    if (_portraitErrBound) return;
    _portraitErrBound = true;
    const attach = (el) => {
      if (!el) return;
      el.addEventListener('error', () => {
        const opId = (state && state.p1 && state.p1.op && state.p1.op.id && state.p1.op.id.indexOf('re_') === 0)
          ? state.p1.op.id
          : (settings.reOp1 || 're_victor');
        const fbSrc = getSafeFallbackPortraitSrc(opId);
        if (fbSrc && el.src !== fbSrc) {
          el.src = fbSrc;
        } else {
          el.classList.add('hidden');
        }
      });
    };
    attach(dom.hudHeroPortrait);
    attach(dom.radioPortrait);
  }

  function syncActiveSurvivorPortrait() {
    bindPortraitErrorHandlers();
    const isRe = settings.campaign === 'raccoon';
    const isInPlay = state.phase === 'playing' || state.phase === 'cutscene' || state.phase === 'paused';
    const src = isRe ? getActiveReSurvivorPortraitSrc() : '';
    if (dom.hudHeroPortrait) {
      if (isRe && isInPlay && src) {
        if (dom.hudHeroPortrait.src !== src) dom.hudHeroPortrait.src = src;
        dom.hudHeroPortrait.classList.remove('hidden');
      } else {
        dom.hudHeroPortrait.classList.add('hidden');
      }
    }
    if (dom.radioPortrait) {
      const radioShowing = !!(dom.radioSub && dom.radioSub.classList.contains('show'));
      if (isRe && src && (radioShowing || isInPlay)) {
        if (dom.radioPortrait.src !== src) dom.radioPortrait.src = src;
        if (radioShowing) dom.radioPortrait.classList.remove('hidden');
      } else {
        dom.radioPortrait.classList.add('hidden');
      }
    }
  }

  function applyPack79UiIcons() {
    const twImg = getReadyRemoteImg('re_puz_typewriter_hd');
    const twSrc = (twImg && twImg.src) ? twImg.src : '';
    [dom.reTypewriterIcon, dom.pauseTypewriterIcon].forEach((el) => {
      if (!el) return;
      if (twSrc) {
        if (el.src !== twSrc) el.src = twSrc;
        el.classList.remove('hidden');
      } else {
        el.classList.add('hidden');
      }
    });
    syncActiveSurvivorPortrait();
  }

  function pushCombatFeed(text, color) {
    if (!dom.combatFeedBox || !text) return;
    const line = document.createElement('div');
    line.className = 'cf-line';
    if (color) line.style.borderLeftColor = color;
    line.textContent = text;
    dom.combatFeedBox.appendChild(line);
    while (dom.combatFeedBox.children.length > 3) {
      dom.combatFeedBox.removeChild(dom.combatFeedBox.firstChild);
    }
    setTimeout(() => {
      line.classList.add('fade');
      setTimeout(() => {
        if (line.parentNode) line.parentNode.removeChild(line);
      }, 260);
    }, 1800);
  }

  function showRadio(text, dur) {
    if (state.phase === 'playing') {
      pushCombatFeed(text, settings.campaign === 'raccoon' ? '#4ade80' : '#38bdf8');
      if (dom.radioSub) dom.radioSub.classList.remove('show');
      state.radioTimer = 0;
      return;
    }
    if (dom.radioSubText) {
      dom.radioSubText.textContent = text;
    } else if (dom.radioSub) {
      dom.radioSub.textContent = text;
    }
    if (dom.radioPortrait) {
      if (settings.campaign === 'raccoon') {
        const src = getActiveReSurvivorPortraitSrc();
        if (src) {
          if (dom.radioPortrait.src !== src) dom.radioPortrait.src = src;
          dom.radioPortrait.classList.remove('hidden');
        } else {
          dom.radioPortrait.classList.add('hidden');
        }
      } else {
        dom.radioPortrait.classList.add('hidden');
      }
    }
    if (dom.radioSub) dom.radioSub.classList.add('show');
    state.radioTimer = Math.min(dur || 2.0, 2.2);
  }

  function addFloat(x, y, text, color, scale, mergeKey) {
    const now = state.elapsed || 0;
    const sc = scale || 1;
    const isCrit = sc >= 1.15 || /暴擊|爆頭|BREAK|破防|打斷/.test(text || '');
    // Throttle & merge high-frequency tick damage (tesla / burn / chain)
    if (mergeKey) {
      for (let i = state.floats.length - 1; i >= 0; i--) {
        const ex = state.floats[i];
        if (ex.mergeKey === mergeKey && (now - (ex.bornAt || 0)) <= 0.22) {
          const mNew = String(text || '').match(/-(\d+)/);
          const mOld = String(ex.text || '').match(/-(\d+)/);
          if (mNew && mOld) {
            const sum = parseInt(mOld[1], 10) + parseInt(mNew[1], 10);
            ex.text = String(ex.text).replace(/-\d+/, '-' + sum);
          } else {
            ex.text = text;
          }
          ex.life = 0.45;
          ex.maxLife = 0.45;
          ex.bornAt = now;
          return;
        }
      }
    }
    // Offset away from crosshair center so central aiming view remains clear
    const cx = W * 0.5, cy = H * 0.5;
    if (Math.hypot(x - cx, y - cy) < 52) {
      x += (x < cx ? -42 : 42);
      y -= 24;
    }
    const fl = state.floats.length >= 6 ? state.floats.shift() : {};
    fl.x = x; fl.y = y; fl.text = text; fl.color = color;
    fl.scale = sc; fl.isCrit = isCrit;
    fl.life = 0.45; fl.maxLife = 0.45;
    fl.mergeKey = mergeKey || null;
    fl.bornAt = now;
    state.floats.push(fl);
    if (isOnlineHost() && net.pendingFloats.length < 6) {
      net.pendingFloats.push([+(x / Math.max(1, W)).toFixed(3), +(y / Math.max(1, H)).toFixed(3), text, color || '#fff', +sc.toFixed(2)]);
    }
  }
  function addShockwave(x, y, maxR, color, life, lineWidth) {
    if (state.shockwaves.length >= 24) state.shockwaves.shift();
    state.shockwaves.push({
      x, y, maxR: maxR || 90, color: color || '#38bdf8',
      life: life || 0.30, maxLife: life || 0.30, lineWidth: lineWidth || 5
    });
  }
  function spawnShellCasing(x, y, color) {
    if (state.shells.length >= 28) state.shells.shift();
    state.shells.push({
      x, y,
      vx: 150 + Math.random() * 190,
      vy: -(160 + Math.random() * 150),
      rot: Math.random() * 6.28,
      vrot: (Math.random() < 0.5 ? -1 : 1) * (10 + Math.random() * 12),
      color: color || '#facc15',
      life: 0.55, maxLife: 0.55
    });
  }
  function triggerEdgePulse(color, dur, style) {
    state.edgePulse.color = color || '#38bdf8';
    state.edgePulse.maxTimer = dur || 0.38;
    state.edgePulse.timer = state.edgePulse.maxTimer;
    state.edgePulse.style = style || 'normal';
  }
  function spawnVfxSprite(key, x, y, size, dur, rotSpeed) {
    if (!IMG[key]) return;
    if (state.vfxSprites.length >= 18) state.vfxSprites.shift();
    state.vfxSprites.push({
      key, x, y, size: size || 120, life: dur || 0.34, maxLife: dur || 0.34,
      rot: (Math.random() - 0.5) * 0.9, rotSpeed: rotSpeed || 0
    });
  }

  function addParticles(x, y, color, count) {
    const pScale = (typeof ThreeEngine !== 'undefined' && ThreeEngine.getParticleScale) ? ThreeEngine.getParticleScale() : 1.0;
    const maxPts = pScale < 1 ? 30 : 75;
    const c = Math.max(1, Math.min(Math.round(count * pScale), 16));
    for (let i = 0; i < c; i++) {
      const pt = state.particles.length >= maxPts ? state.particles.shift() : {};
      const ang = Math.random() * Math.PI * 2;
      const spd = 75 + Math.random() * 220;
      pt.x = x; pt.y = y; pt.vx = Math.cos(ang) * spd; pt.vy = Math.sin(ang) * spd - 60;
      pt.r = 2.5 + Math.random() * 4; pt.color = color; pt.life = 0.22 + Math.random() * 0.28; pt.maxLife = 0.5;
      state.particles.push(pt);
    }
  }

  function triggerShake(amp, dur) {
    if (!settings.shakeEnabled) return;
    state.shakeAmp = Math.max(state.shakeAmp, amp);
    state.shakeTimer = Math.max(state.shakeTimer, dur);
  }

  function getStageData() {
    const list = getActiveStages();
    return list[state.stageIdx % list.length];
  }

  // v12.0 Strict Lazy Pack Coordinators (NEVER called at bootApp)
  let _s19BaseReq = false;
  let _s19BossReq = false;
  let _s19UbossReq = false;
  function ensureSite19ExpansionPacks({ includeBosses = false, includeUbosses = false } = {}) {
    if (!_s19BaseReq) {
      _s19BaseReq = true;
      loadSite19BgPack().then((pack) => {
        if (pack && pack.ready) {
          if (typeof ThreeEngine !== 'undefined' && ThreeEngine.setS19Pack) ThreeEngine.setS19Pack('bg', pack);
          registerRemotePackImages(pack.assets);
        }
      }).catch(() => {});
      loadSite19MobsPack().then((pack) => {
        if (pack && pack.ready) {
          if (typeof ThreeEngine !== 'undefined' && ThreeEngine.setS19Pack) ThreeEngine.setS19Pack('mobs', pack);
          registerRemotePackImages(pack.assets);
        }
      }).catch(() => {});
      loadSite19ElitesPack().then((pack) => {
        if (pack && pack.ready) {
          if (typeof ThreeEngine !== 'undefined' && ThreeEngine.setS19Pack) ThreeEngine.setS19Pack('elites', pack);
          registerRemotePackImages(pack.assets);
        }
      }).catch(() => {});
    }
    if (includeBosses && !_s19BossReq) {
      _s19BossReq = true;
      loadSite19BossesPack().then((pack) => {
        if (pack && pack.ready) {
          if (typeof ThreeEngine !== 'undefined' && ThreeEngine.setS19Pack) ThreeEngine.setS19Pack('bosses', pack);
          registerRemotePackImages(pack.assets);
        }
      }).catch(() => {});
    }
    if (includeUbosses && !_s19UbossReq) {
      _s19UbossReq = true;
      loadSite19UbossesPack().then((pack) => {
        if (pack && pack.ready) {
          if (typeof ThreeEngine !== 'undefined' && ThreeEngine.setS19Pack) ThreeEngine.setS19Pack('ubosses', pack);
          registerRemotePackImages(pack.assets);
        }
      }).catch(() => {});
    }
  }

  let _pack79Req = false;
  function ensurePack79Lazy() {
    if (_pack79Req) return;
    _pack79Req = true;
    loadReSurvivorsPuzzles79Pack().then((pack) => {
      if (!pack || !pack.ready || !pack.assets) return;
      registerRemotePackImages(pack.assets);
      const keys = Object.keys(pack.assets);
      const decodes = [];
      for (let i = 0; i < keys.length; i++) {
        const k = keys[i];
        const im = typeof window !== 'undefined' && window.ensureRemoteImg ? window.ensureRemoteImg(k, pack.assets[k]) : null;
        if (im && typeof im.decode === 'function') {
          decodes.push(im.decode().catch(() => {}));
        }
      }
      if (typeof ThreeEngine !== 'undefined' && ThreeEngine.setRePack) {
        ThreeEngine.setRePack('survivorsPuzzles79', pack);
      }
      const refreshAll = () => {
        if (typeof renderReHeroCarousel === 'function') renderReHeroCarousel();
        if (typeof applyPack79UiIcons === 'function') applyPack79UiIcons();
        if (typeof renderReSaveCard === 'function') renderReSaveCard();
        if (typeof renderReModStrip === 'function') renderReModStrip();
        if (typeof syncActiveSurvivorPortrait === 'function') syncActiveSurvivorPortrait();
      };
      refreshAll();
      if (decodes.length > 0 && typeof Promise.allSettled === 'function') {
        Promise.allSettled(decodes).then(refreshAll);
      }
    }).catch(() => {});
  }

  let _rePacksReq = false;
  let _reExtraPacksReq = false;
  function ensureRaccoonAbyssPacks() {
    ensurePack79Lazy();
    if (!_rePacksReq) {
      _rePacksReq = true;
      loadRePbrPack().then((pack) => {
        if (pack && pack.ready) {
          if (typeof ThreeEngine !== 'undefined' && ThreeEngine.setRePack) ThreeEngine.setRePack('pbr', pack);
          registerRemotePackImages(pack.assets);
        }
      }).catch(() => {});
      loadReMobsElitesPack().then((pack) => {
        if (pack && pack.ready) {
          if (typeof ThreeEngine !== 'undefined' && ThreeEngine.setRePack) ThreeEngine.setRePack('mobsElites', pack);
          registerRemotePackImages(pack.assets);
        }
      }).catch(() => {});
      loadReBossesPack().then((pack) => {
        if (pack && pack.ready) {
          if (typeof ThreeEngine !== 'undefined' && ThreeEngine.setRePack) ThreeEngine.setRePack('bosses', pack);
          registerRemotePackImages(pack.assets);
        }
      }).catch(() => {});
      loadReItemsWeaponsPack().then((pack) => {
        if (pack && pack.ready) {
          if (typeof ThreeEngine !== 'undefined' && ThreeEngine.setRePack) ThreeEngine.setRePack('itemsWeapons', pack);
          registerRemotePackImages(pack.assets);
        }
      }).catch(() => {});
      loadHorrorFrontFpsPack().then((pack) => {
        if (pack && pack.ready) {
          if (typeof ThreeEngine !== 'undefined' && ThreeEngine.setRePack) ThreeEngine.setRePack('horrorFrontFps', pack);
          registerRemotePackImages(pack.assets);
        }
      }).catch(() => {});
      loadFpsWeaponsPack().then((pack) => {
        if (pack && pack.ready) {
          if (typeof ThreeEngine !== 'undefined' && ThreeEngine.setRePack) ThreeEngine.setRePack('fpsWeapons', pack);
          registerRemotePackImages(pack.assets);
          if (typeof applyReWeaponCardIcons === 'function') applyReWeaponCardIcons(pack.assets);
        }
      }).catch(() => {});
    }
    if (!_reExtraPacksReq) {
      _reExtraPacksReq = true;
      const staggered = [
        [140, 'vfx', loadReVfxPack],
        [200, 'pbrFloorsHorror', loadPbrFloorsHorrorPack],
        [260, 'zombieSurvival', loadZombieSurvivalPack],
        [320, 'hotdHorror', loadHotdHorrorPack],
        [380, 'reBiohazard', loadReBiohazardPack],
        [440, 'horrorProps', loadHorrorPropsPack],
        [500, 'lootItems', loadLootItemsPack],
        [560, 'scenesHorror', loadScenesHorrorPack]
      ];
      staggered.forEach(([delay, slot, loader]) => {
        setTimeout(() => {
          loader().then((pack) => {
            if (pack && pack.ready) {
              if (typeof ThreeEngine !== 'undefined' && ThreeEngine.setRePack) ThreeEngine.setRePack(slot, pack);
              registerRemotePackImages(pack.assets);
            }
          }).catch(() => {});
        }, delay);
      });
    }
  }
  function getSegData() {
    const st = getStageData();
    return st.segments[state.segIdx % st.segments.length];
  }

  // ---------- 3D Perspective Projection with Vanishing-Point Left/Right Turns ----------
  function project(nx, z, yOffset) {
    if (ThreeEngine && ThreeEngine.ready) {
      const p3 = ThreeEngine.projectToScreen(nx, z, yOffset);
      if (p3) return p3;
    }
    const st = getStageData();
    const bobY = rail.walking ? Math.abs(Math.sin(rail.stepClock * 8.5)) * 12 : Math.sin(state.elapsed * 2.0) * 3;
    // Ground-anchored to the ACTUAL floor seam of each 16:9 HD background!
    const doorFloorRatio = st.theme === 'helipad' ? 0.61 : (st.theme === 'reactor' ? 0.58 : (st.theme === 'underwater' ? 0.59 : (st.theme === 'biolab' ? 0.60 : 0.62)));
    const horizonY = H * doorFloorRatio + bobY * 0.55;
    const floorY = H * (H > W ? 0.83 : 0.87) + bobY * 0.3;
    const p = Math.pow(Math.max(0, Math.min(1.22, z)), 1.35);
    const vanishX = W * (0.5 + rail.vanishOffset);
    const spreadX = W * (0.13 + p * 0.42);
    const centerX = vanishX * (1 - p) + (W * 0.5) * p;
    const sx = centerX + nx * spreadX;
    const sy = horizonY + p * (floorY - horizonY) + (yOffset || 0) * (0.25 + p * 0.75);
    const scale = 0.30 + p * 1.18;
    return { x: sx, y: sy, scale };
  }

  // ---------- Rail-Shooter Segment & Stage Progression ----------
  function startRailWalk(dir, label, duration) {
    rail.walking = true;
    rail.walkTimer = duration || 2.1;
    rail.turnDir = dir;
    rail.navLabel = label;
    AudioEngine.sfxBlastDoor();
    showRadio('小隊自動推進：' + label + '！', 2.0);
    updateHudDom(true);
  }

  // =========================================================================
  // v12.2 16-Stage 48-Segment Random Escape Puzzle System (#79 lazy cutouts, zero shadowBlur)
  // =========================================================================
  function resolvePuzzleAssetImg(slotName) {
    if (typeof RE_PUZZLE_KEYS_79 !== 'undefined' && RE_PUZZLE_KEYS_79[slotName]) {
      const entry = RE_PUZZLE_KEYS_79[slotName];
      const key79 = typeof entry === 'string' ? entry : (entry && entry.key79);
      if (key79) {
        const ready79 = getReadyRemoteImg(key79);
        if (ready79) return ready79;
      }
    }
    const fallbackMap = {
      fusebox: ['re_puz_fusebox', 'prop_electric_box', 'prop_horror_panel'],
      keypad: ['re_puz_keypad', 'prop_horror_panel', 'prop_metal_door', 'tripo_prop_tesla_gate'],
      crate: ['re_puz_ammo_locker', 'prop_wood_crate', 'prop_supply_box', 'tripo_prop_hanging_crate'],
      ammoLocker: ['re_puz_ammo_locker', 'prop_wood_crate', 'prop_supply_box'],
      key: ['re_puz_crest_key', 'loot_keycard', 'loot_key', 'item_re_med_capsule'],
      fuse: ['re_puz_fuse_item', 'item_energy_cell', 'loot_key'],
      valve: ['re_puz_valve_wheel', 'prop_valve_wheel', 'prop_electric_box', 'tripo_prop_barrel_cryo'],
      typewriter: ['re_puz_typewriter_hd', 'prop_typewriter_save'],
      barrel: ['tripo_prop_barrel_red', 'prop_oil_barrel', 'barrel']
    };
    const list = fallbackMap[slotName] || [];
    for (let i = 0; i < list.length; i++) {
      const im = getReadyRemoteImg(list[i]);
      if (im) return im;
    }
    return null;
  }

  // =========================================================================
  // v12.5 4-Type #79 Shuffle Bag Escape Puzzle Suite (zero shadowBlur)
  // =========================================================================
  const PUZZLE_POOL_V125 = ['keypad', 'fusebox', 'crest_key', 'valve'];
  const MAX_HERBS = 2;

  function drawNextPuzzleKind() {
    if (!Array.isArray(state.puzzleBag) || state.puzzleBag.length === 0) {
      const fresh = PUZZLE_POOL_V125.slice();
      for (let i = fresh.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        const tmp = fresh[i]; fresh[i] = fresh[j]; fresh[j] = tmp;
      }
      // Avoid immediate repeat across Shuffle Bag boundary
      if (state.lastPuzzleKind && fresh[fresh.length - 1] === state.lastPuzzleKind && fresh.length > 1) {
        const tmp = fresh[0]; fresh[0] = fresh[fresh.length - 1]; fresh[fresh.length - 1] = tmp;
      }
      state.puzzleBag = fresh;
    }
    const next = state.puzzleBag.pop();
    state.lastPuzzleKind = next;
    return next;
  }

  function grantHerbItem(count = 1, sourceLabel = '') {
    const addN = Math.max(1, Math.floor(count || 1));
    if ((state.herbs || 0) < MAX_HERBS) {
      state.herbs = Math.min(MAX_HERBS, (state.herbs || 0) + addN);
      if (AudioEngine && AudioEngine.sfxKeycardBeep) AudioEngine.sfxKeycardBeep();
      if (typeof pushCombatFeed === 'function') {
        pushCombatFeed('🌿 ' + (sourceLabel ? sourceLabel + '・' : '') + '拾取草藥存入背包 (' + state.herbs + '/' + MAX_HERBS + ')', '#4ade80');
      }
      updateHudDom(true);
      return true;
    }
    state.hp = Math.min(state.maxHp, state.hp + 15);
    if (AudioEngine && AudioEngine.sfxReHerbHeal) AudioEngine.sfxReHerbHeal();
    if (typeof pushCombatFeed === 'function') {
      pushCombatFeed('🌿 草藥袋已滿，立即服用 +15 HP', '#34d399');
    }
    updateHudDom(true);
    return false;
  }

  function useHerb() {
    if (state.phase !== 'playing' || (state.herbs || 0) <= 0) {
      if (state.phase === 'playing') {
        addFloat(W * 0.5, H * 0.62, '🌿 草藥袋已空！(上限 ' + MAX_HERBS + ' 份)', '#94a3b8', 0.95);
      }
      return false;
    }
    state.herbs = Math.max(0, (state.herbs || 0) - 1);
    const healAmt = Math.round(state.maxHp * 0.45);
    state.hp = Math.min(state.maxHp, state.hp + healAmt);
    state.herbDmgReduceTimer = 2.5;
    if (AudioEngine && AudioEngine.sfxReHerbHeal) AudioEngine.sfxReHerbHeal();
    triggerEdgePulse('#22c55e', 0.48, 'normal');
    addFloat(W * 0.5, H * 0.42, '🌿 草藥急救 +' + healAmt + ' HP · 2.5s 減傷50%！', '#4ade80', 1.32);
    if (typeof pushCombatFeed === 'function') {
      pushCombatFeed('🌿 使用隨身草藥 +' + healAmt + ' HP（2.5秒減傷50%）', '#4ade80');
    }
    updateHudDom(true);
    return true;
  }

  function syncJumpScareUi() {
    const on = !!settings.jumpScareEnabled;
    const shortTxt = on ? '👻 驚嚇：開' : '👻 驚嚇：關';
    if (dom.pauseJumpScareBtn) {
      dom.pauseJumpScareBtn.textContent = shortTxt;
      dom.pauseJumpScareBtn.classList.toggle('selected', on);
    }
    [dom.lobbyJumpScareBtn, dom.reLobbyJumpScareBtn].forEach((btn) => {
      if (!btn) return;
      btn.classList.toggle('selected', on);
      btn.innerHTML = shortTxt + '<small>突發驚嚇／28s冷卻（預設開啟）</small>';
    });
  }

  function toggleJumpScareSetting() {
    settings.jumpScareEnabled = !settings.jumpScareEnabled;
    try {
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem('site19_jumpscare_enabled', settings.jumpScareEnabled ? '1' : '0');
      }
    } catch (_e) {}
    syncJumpScareUi();
    if (AudioEngine && AudioEngine.sfxKeycardBeep) AudioEngine.sfxKeycardBeep();
  }

  function pickJumpScareImageKey(kind) {
    const isRe = settings.campaign === 'raccoon';
    const rawKeys = [];
    const pushUnique = (k) => {
      if (k && rawKeys.indexOf(k) === -1) rawKeys.push(k);
    };
    if (isRe) {
      if (kind === 'boss_ghost' && state.bossEntity && state.bossEntity.packRefKey) {
        pushUnique(state.bossEntity.packRefKey);
      }
      // #27 FPS horror zombies, lickers, nurses, chainsaw maniac, hounds
      [
        'hz_fps_walker', 'hz_fps_swat_zombie', 'hz_fps_hazmat_toxic',
        'hz_fps_crawler_licker', 'hz_fps_chainsaw_maniac', 'hz_fps_mutant_hound',
        'hz_fps_nurse_horror'
      ].forEach(pushUnique);
      // #73 / #11 / #14 full mobs, elites & epics pools
      if (Array.isArray(RE_COMMON_POOL)) RE_COMMON_POOL.forEach(pushUnique);
      if (Array.isArray(RE_ELITE_POOL)) RE_ELITE_POOL.forEach(pushUnique);
      if (Array.isArray(RE_EPIC_POOL)) RE_EPIC_POOL.forEach(pushUnique);
      // #75 bosses, tyrants, nemesis & omega bioweapon
      [
        're_boss_01_cerberus_alpha', 're_boss_05_acid_broodmother',
        're_boss_07_alpha_licker', 're_boss_10_sewer_gator',
        're_boss_12_winged_gargoyle', 're_boss_13_nemesis_p2',
        're_boss_14_super_tyrant', 're_boss_15_omega_bioweapon'
      ].forEach(pushUnique);
    } else {
      if (kind === 'boss_ghost' && state.bossEntity && state.bossEntity.spriteKey) {
        pushUnique(state.bossEntity.spriteKey);
      }
      // SCP-173/096/049 & core local anomaly pool
      [
        'e_scp173', 'e_scp096', 'e_scp096_rage', 'e_scp049', 'e_scp939',
        'e_scp106', 'e_scp076', 'e_scp035', 'e_scp610', 'e_scp682',
        'e_scp3000', 'e_scp001', 'e_scp058', 'e_scp053', 'e_scp1048',
        'e_scp3008', 'e_infected', 'boss_610_colossus'
      ].forEach(pushUnique);
      // #54 / #58 remote Tripo & expansion boss reference textures
      if (typeof TRIPO_REF_ELITE_MAP === 'object' && TRIPO_REF_ELITE_MAP) {
        Object.values(TRIPO_REF_ELITE_MAP).forEach(pushUnique);
      }
      if (typeof TRIPO_REF_BOSS_MAP === 'object' && TRIPO_REF_BOSS_MAP) {
        Object.values(TRIPO_REF_BOSS_MAP).forEach(pushUnique);
      }
      if (typeof EXP_BOSS_3D_MAP === 'object' && EXP_BOSS_3D_MAP) {
        Object.values(EXP_BOSS_3D_MAP).forEach(pushUnique);
      }
      // #64 / #65 / #66 any loaded remote SCP anomaly textures matching scp / boss_ keys
      if (typeof window !== 'undefined' && window.REMOTE_IMG_CACHE && typeof window.REMOTE_IMG_CACHE === 'object') {
        Object.keys(window.REMOTE_IMG_CACHE).forEach((k) => {
          if (/^(e_scp|tripo_ref_scp|tripo_boss_scp|boss_|scp_)/i.test(k)) pushUnique(k);
        });
      }
    }

    const readyPool = [];
    for (let i = 0; i < rawKeys.length; i++) {
      const k = rawKeys[i];
      if (typeof getReadyRemoteImg === 'function' && getReadyRemoteImg(k)) {
        readyPool.push({ type: 'remote', key: k });
      } else if (IMG[k] && IMG[k].complete && IMG[k].naturalWidth > 0) {
        readyPool.push({ type: 'local', key: k });
      }
    }

    if (readyPool.length > 0) {
      const filtered = (readyPool.length > 1 && state.lastJumpScareKey)
        ? readyPool.filter((it) => it.key !== state.lastJumpScareKey)
        : readyPool;
      const pool = filtered.length > 0 ? filtered : readyPool;
      const picked = pool[Math.floor(Math.random() * pool.length)];
      state.lastJumpScareKey = picked.key;
      return picked;
    }

    const fallbackKeys = ['e_scp096_rage', 'e_scp173'];
    const fbPool = (state.lastJumpScareKey && fallbackKeys.length > 1)
      ? fallbackKeys.filter((k) => k !== state.lastJumpScareKey)
      : fallbackKeys;
    const fb = fbPool[Math.floor(Math.random() * fbPool.length)];
    state.lastJumpScareKey = fb;
    return { type: 'local', key: fb };
  }

  function spawnAmbushLungeEnemy() {
    const isRe = settings.campaign === 'raccoon';
    const pool = isRe ? ['hz_fps_crawler_licker', 're_claw_stalker', 'zmb_runner'] : ['e_scp939', 'e_scp173'];
    const key = pool[Math.floor(Math.random() * pool.length)];
    const side = Math.random() < 0.5 ? -0.16 : 0.16;
    const e = spawnEnemy(key, side, 0.72);
    if (e) {
      const lHp = Math.max(36, Math.round(e.maxHp * 0.38));
      e.lungeState = { timer: 0.9, maxTime: 0.9, hp: lHp, maxHp: lHp, isAmbush: true };
      e.lungeDone = false;
      e.pounceFlash = 0.45;
      if (typeof pushCombatFeed === 'function') {
        pushCombatFeed('👻 破門貼臉突襲！0.9 秒極限射爆打斷！', '#f43f5e');
      }
    }
    return e;
  }

  function triggerJumpScare(kind, forceTest) {
    if (!forceTest && (!settings.jumpScareEnabled || (state.jumpScareCd || 0) > 0 || state.jumpScare)) return false;
    if (!forceTest && state.phase !== 'playing') return false;
    const safeKind = (kind === 'ambush' || kind === 'boss_ghost') ? kind : 'blackout';
    const imgRef = pickJumpScareImageKey(safeKind);
    const dur = safeKind === 'blackout' ? 0.75 : (safeKind === 'ambush' ? 0.28 : 0.25);
    const flashColor = Math.random() < 0.65 ? '#dc2626' : '#f8fafc';
    state.jumpScare = {
      kind: safeKind,
      elapsed: 0,
      dur,
      imgRef,
      flashColor,
      flashAt: safeKind === 'blackout' ? 0.30 : 0.0,
      triggeredSfx: false,
      side: Math.random() < 0.5 ? -1 : 1
    };
    if (!forceTest) state.jumpScareCd = 28.0;
    if (AudioEngine && !AudioEngine.muted) {
      if (typeof AudioEngine.init === 'function') AudioEngine.init();
      if (AudioEngine.ctx && AudioEngine.ctx.state === 'suspended') {
        try { AudioEngine.ctx.resume().catch(() => {}); } catch (_e) {}
      }
    }
    if (safeKind === 'blackout') {
      if (AudioEngine && AudioEngine.sfxFlashlightFlicker) AudioEngine.sfxFlashlightFlicker();
      if (typeof ThreeEngine !== 'undefined' && ThreeEngine.triggerFlashlightFlicker) {
        ThreeEngine.triggerFlashlightFlicker(0.32);
      }
      state.flashlightFlickerTimer = Math.max(state.flashlightFlickerTimer || 0, 0.32);
    } else if (safeKind === 'ambush') {
      if (AudioEngine && AudioEngine.sfxJumpScareSting) AudioEngine.sfxJumpScareSting(true);
      state.jumpScare.triggeredSfx = true;
      spawnAmbushLungeEnemy();
    } else {
      if (AudioEngine && AudioEngine.sfxJumpScareSting) AudioEngine.sfxJumpScareSting(true);
      state.jumpScare.triggeredSfx = true;
    }
    return true;
  }

  function updateJumpScare(dt) {
    if ((state.jumpScareCd || 0) > 0) state.jumpScareCd = Math.max(0, state.jumpScareCd - dt);
    const js = state.jumpScare;
    if (!js) return;
    js.elapsed += dt;
    if (js.kind === 'blackout' && !js.triggeredSfx && js.elapsed >= js.flashAt) {
      js.triggeredSfx = true;
      if (AudioEngine && AudioEngine.sfxJumpScareSting) AudioEngine.sfxJumpScareSting(false);
    }
    if (js.elapsed >= js.dur) {
      state.jumpScare = null;
    }
  }

  function drawJumpScareOverlay() {
    const js = state.jumpScare;
    if (!js) return;
    const im = js.imgRef
      ? (js.imgRef.type === 'remote' ? (typeof getReadyRemoteImg === 'function' ? getReadyRemoteImg(js.imgRef.key) : null) : IMG[js.imgRef.key])
      : null;
    ctx.save();
    if (js.kind === 'blackout') {
      if (js.elapsed < js.flashAt) {
        // 0.30s sudden blackout dead silence
        ctx.fillStyle = 'rgba(2, 4, 10, 0.90)';
        ctx.fillRect(0, 0, W, H);
      } else {
        const subT = Math.min(1, (js.elapsed - js.flashAt) / Math.max(0.05, js.dur - js.flashAt));
        const flashAlpha = subT < 0.22 ? (1 - subT / 0.22) * 0.65 : 0;
        if (flashAlpha > 0.01) {
          ctx.fillStyle = js.flashColor;
          ctx.globalAlpha = flashAlpha;
          ctx.fillRect(0, 0, W, H);
        }
        const zoom = 0.55 + Math.pow(Math.min(1, subT * 1.45), 0.55) * 0.93;
        const size = Math.min(W, H) * 0.88 * zoom;
        ctx.globalAlpha = Math.min(0.95, (1 - subT * 0.35));
        if (im && im.complete && im.naturalWidth > 0) {
          ctx.drawImage(im, W * 0.5 - size * 0.5, H * 0.5 - size * 0.52, size, size);
        } else {
          ctx.fillStyle = '#7f1d1d';
          ctx.beginPath(); ctx.arc(W * 0.5, H * 0.48, size * 0.34, 0, Math.PI * 2); ctx.fill();
        }
        ctx.globalAlpha = (1 - subT) * 0.65;
        ctx.strokeStyle = '#dc2626';
        ctx.lineWidth = Math.max(18, Math.min(W, H) * 0.045);
        ctx.strokeRect(0, 0, W, H);
      }
    } else if (js.kind === 'ambush') {
      const subT = Math.min(1, js.elapsed / Math.max(0.05, js.dur));
      const zoom = 0.65 + subT * 0.68;
      const size = Math.min(W, H) * 0.72 * zoom;
      ctx.globalAlpha = (1 - subT * 0.55) * 0.88;
      if (im && im.complete && im.naturalWidth > 0) {
        ctx.drawImage(im, W * 0.5 - size * 0.5, H * 0.5 - size * 0.5, size, size);
      }
      ctx.globalAlpha = (1 - subT) * 0.48;
      ctx.fillStyle = '#dc2626';
      ctx.fillRect(0, 0, W, H);
    } else {
      // boss_ghost: 0.25s static snow scanlines + translucent crimson ghost silhouette
      const subT = Math.min(1, js.elapsed / Math.max(0.05, js.dur));
      ctx.fillStyle = 'rgba(127, 29, 29, ' + ((1 - subT) * 0.36).toFixed(2) + ')';
      ctx.fillRect(0, 0, W, H);
      const size = Math.min(W, H) * (0.76 + subT * 0.22);
      const gx = W * (0.5 + (js.side || 1) * 0.14) - size * 0.5;
      ctx.globalAlpha = (1 - subT) * 0.62;
      if (im && im.complete && im.naturalWidth > 0) {
        ctx.drawImage(im, gx, H * 0.5 - size * 0.52, size, size);
      }
      // Lightweight horizontal snow/static scanlines (26 rects, zero shadowBlur)
      ctx.fillStyle = 'rgba(248, 250, 252, 0.34)';
      for (let i = 0; i < 26; i++) {
        const sy = Math.random() * H;
        const sh = 1 + Math.random() * 4;
        const sx = Math.random() * W * 0.45;
        const sw = W * (0.2 + Math.random() * 0.7);
        ctx.fillRect(sx, sy, sw, sh);
      }
    }
    ctx.restore();
  }

  function evaluateTacticalRank(stats, isVictory) {
    const sf = Math.max(0, stats.shotsFired || 0);
    const sh = Math.max(0, stats.shotsHit || 0);
    const kl = Math.max(0, stats.kills || 0);
    const hs = Math.max(0, stats.headshots || 0);
    const acc = sf > 0 ? Math.min(100, Math.round((sh / sf) * 100)) : 0;
    const hsRate = kl > 0 ? Math.min(100, Math.round((hs / kl) * 100)) : 0;
    const perfectDodges = stats.perfectDodges || 0;
    const puzzlesSolved = stats.puzzlesSolved || 0;
    const puzzleOffered = !!stats.puzzleOffered;
    const revivesUsed = stats.revivesUsed || 0;

    let rating = 0;
    rating += acc >= 60 ? 30 : (acc >= 45 ? 20 : (acc >= 30 ? 10 : 0));
    rating += hsRate >= 30 ? 25 : (hsRate >= 15 ? 15 : (hsRate >= 5 ? 8 : 0));
    rating += perfectDodges >= 2 ? 15 : (perfectDodges >= 1 ? 8 : 0);
    rating += puzzlesSolved >= 1 ? 15 : (!puzzleOffered ? 10 : 0);
    rating += revivesUsed === 0 ? 15 : 0;

    let rank = 'C';
    if (isVictory && rating >= 75 && revivesUsed === 0) rank = 'S';
    else if ((isVictory && rating >= 55) || (!isVictory && rating >= 70)) rank = 'A';
    else if (rating >= 35) rank = 'B';

    return { rank, rating, acc, hsRate, perfectDodges, puzzlesSolved, puzzleOffered, revivesUsed };
  }

  function grantFreeWeaponModUpgrade(sourceLabel) {
    if (settings.campaign === 'raccoon') {
      const res = grantRandomReWeaponMod(sourceLabel);
      if (res && res.def) return res.def.name + ' Lv.' + res.lv;
      metaData.merit = (metaData.merit || 0) + 150;
      saveMeta();
      if (typeof syncMeritLabels === 'function') syncMeritLabels();
      return '全套件已滿級 (+150 軍功)';
    }
    const candidates = META_DEFS.filter((d) => (metaData.lv[d.id] || 0) < d.maxLv && d.id !== 'scp500_revive');
    if (candidates.length === 0) {
      metaData.merit = (metaData.merit || 0) + 200;
      saveMeta();
      if (typeof syncMeritLabels === 'function') syncMeritLabels();
      return '軍功強化全滿 (+200 軍功)';
    }
    const def = candidates[Math.floor(Math.random() * candidates.length)];
    const nextLv = (metaData.lv[def.id] || 0) + 1;
    metaData.lv[def.id] = nextLv;
    saveMeta();
    if (typeof syncMeritLabels === 'function') syncMeritLabels();
    if (typeof pushCombatFeed === 'function') {
      pushCombatFeed('🔧 ' + (sourceLabel || '免費改造') + '：' + def.name + ' Lv.' + nextLv, '#fde047');
    }
    return def.name + ' Lv.' + nextLv;
  }

  function resumeSegmentWalkAfterPuzzle() {
    const st = getStageData();
    if (state.segIdx < 1 && st && st.segments && st.segments.length > 1) {
      state.segIdx = 1;
      state.segKills = 0;
      const seg = st.segments[state.segIdx];
      const baseQuota = settings.mode === 'campaign' ? seg.quota : (6 + state.stageIdx * 2);
      const isCoop2P = settings.players === 2 || isOnlineCoop();
      state.segQuota = isCoop2P ? Math.round(baseQuota * 3.2) : baseQuota;
      startRailWalk(seg.dir || 1, seg.label || '轉彎推進', 1.8);
      if (seg.radio) showRadio(seg.radio, 2.8);
    } else {
      rail.navLabel = '⬆ 防爆門已解除封鎖';
    }
  }

  function startReEscapePuzzle(forceType, forceTrigger, opts) {
    if (settings.campaign !== 'raccoon' && !forceType && !forceTrigger) return false;
    if (state.rePuzzle && state.rePuzzle.active && !forceTrigger) return false;
    ensurePack79Lazy();
    const o = opts || {};
    const kind = (forceType && PUZZLE_POOL_V125.indexOf(forceType) >= 0) ? forceType : drawNextPuzzleKind();
    let maxTimer = kind === 'valve' ? 15.0 : 18.0;
    let targets = [];
    let code = [];
    let title = '';
    let phase = 'main';
    let fuseCrateIdx = Math.floor(Math.random() * 2);
    let wallNx = -0.56, wallNy = 0.30;

    if (kind === 'keypad') {
      title = '血印密碼鎖（手電筒照血字）';
      const digits = ['1', '2', '3', '4', '5', '6', '7', '8', '9'];
      for (let i = digits.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        const tmp = digits[i]; digits[i] = digits[j]; digits[j] = tmp;
      }
      code = [digits[0], digits[1], digits[2]];
      const keys = [digits[0], digits[1], digits[2], digits[3], digits[4]];
      for (let i = keys.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        const tmp = keys[i]; keys[i] = keys[j]; keys[j] = tmp;
      }
      const posList = [
        [0.06, 0.44], [0.28, 0.44], [0.50, 0.44],
        [0.17, 0.60], [0.39, 0.60]
      ];
      targets = keys.map((digit, idx) => ({
        id: idx, nx: posList[idx][0], ny: posList[idx][1], r: 40, label: digit, digit, hit: false, kind: 'keypad'
      }));
    } else if (kind === 'fusebox') {
      title = '跳電配電箱（破箱拾取保險絲）';
      phase = 'crate';
      if (typeof ThreeEngine !== 'undefined' && ThreeEngine.triggerFlashlightFlicker) {
        ThreeEngine.triggerFlashlightFlicker(1.1);
      }
      state.flashlightFlickerTimer = Math.max(state.flashlightFlickerTimer || 0, 1.1);
      targets = [
        { id: 0, nx: -0.44, ny: 0.54, r: 48, label: '木箱 A', hit: false, kind: 'crate', hasFuse: fuseCrateIdx === 0 },
        { id: 1, nx: -0.02, ny: 0.52, r: 48, label: '木箱 B', hit: false, kind: 'crate', hasFuse: fuseCrateIdx === 1 },
        { id: 2, nx: 0.44, ny: 0.46, r: 50, label: '配電箱', hit: false, kind: 'fusebox' }
      ];
    } else if (kind === 'crest_key') {
      title = '古堡紋章鑰匙（尋物解鎖）';
      phase = 'find_key';
      const niches = [[-0.52, 0.36], [-0.04, 0.58], [-0.46, 0.58]];
      const pickN = niches[Math.floor(Math.random() * niches.length)];
      targets = [
        { id: 0, nx: pickN[0], ny: pickN[1], r: 46, label: '紋章鑰匙', hit: false, kind: 'key', hiddenGlow: true },
        { id: 1, nx: 0.40, ny: 0.48, r: 52, label: '封印鐵櫃', hit: false, kind: 'ammoLocker' }
      ];
    } else {
      title = '毒氣洩漏壓力閥（1→2→3）';
      if (AudioEngine && AudioEngine.sfxBreachSiren) AudioEngine.sfxBreachSiren();
      targets = [
        { id: 0, nx: -0.42, ny: 0.50, r: 48, label: '閥 1', hit: false, kind: 'valve', rot: 0 },
        { id: 1, nx: 0.00, ny: 0.40, r: 48, label: '閥 2', hit: false, kind: 'valve', rot: 0 },
        { id: 2, nx: 0.42, ny: 0.50, r: 48, label: '閥 3', hit: false, kind: 'valve', rot: 0 }
      ];
    }

    state.rePuzzle = {
      active: true,
      kind,
      phase,
      isCombat: (kind === 'keypad'),
      title,
      code,
      codeRevealed: false,
      wallNx,
      wallNy,
      hasFuse: false,
      hasKey: false,
      step: 0,
      timer: maxTimer,
      maxTimer,
      pendingAdvance: !!o.pendingAdvance,
      targets
    };
    state.reStagePuzzleDone = true;
    state.reStagesSincePuzzle = 0;
    if (state.stageStats) state.stageStats.puzzleOffered = true;

    // Lock 3D blast door & halt forward rail advance!
    rail.walking = false;
    rail.navLabel = '🔐 防爆門鎖死・密室解謎';
    if (typeof ThreeEngine !== 'undefined' && ThreeEngine.setDoorLocked) {
      ThreeEngine.setDoorLocked(true);
    }
    if (AudioEngine && AudioEngine.startBgm) AudioEngine.startBgm('puzzle', state.stageIdx);
    showRadio('🔐 防爆門鎖死！' + title + ' · 限時 ' + Math.round(maxTimer) + ' 秒！', 3.2);
    if (typeof pushCombatFeed === 'function') {
      pushCombatFeed('🔐 密室解謎：' + title, '#fde047');
    }
    updateHudDom(true);
    return true;
  }

  function finishReEscapePuzzle(success) {
    const pz = state.rePuzzle;
    if (!pz) return;
    state.rePuzzle = null;
    if (typeof ThreeEngine !== 'undefined') {
      if (ThreeEngine.setDoorLocked) ThreeEngine.setDoorLocked(false);
      if (ThreeEngine.triggerDoorBreach) ThreeEngine.triggerDoorBreach(1.4);
    }
    if (success) {
      state.puzzlesSolved = (state.puzzlesSolved || 0) + 1;
      if (state.stageStats) state.stageStats.puzzlesSolved = (state.stageStats.puzzlesSolved || 0) + 1;
      if (AudioEngine && AudioEngine.sfxDoorUnlock) AudioEngine.sfxDoorUnlock();
      state.score += 800;
      if (state.p1) state.p1.score += 800;
      const g1 = grantRandomSecondaryAmmo(state.p1, 2, 2);
      if (settings.players === 2) grantRandomSecondaryAmmo(state.p2, 2, 2);
      clampPlayerSecondaryAmmo(state.p1);
      clampPlayerSecondaryAmmo(state.p2);
      grantHerbItem(1, '密室解謎');
      const modName = grantFreeWeaponModUpgrade('密室解謎');
      addFloat(W * 0.5, H * 0.34, '🔓 解鎖成功！' + (g1 ? g1.name + '+' + g1.amt + ' ' : '') + '🔧' + modName + ' +800', '#4ade80', 1.32);
      showRadio('防爆門已解鎖！必掉武器改造套件【' + modName + '】＋稀缺彈藥＋草藥！', 3.0);
    } else {
      if (AudioEngine && AudioEngine.sfxBreachSiren) AudioEngine.sfxBreachSiren();
      damagePlayer(pz.kind === 'valve' ? 12 : 10, pz.kind === 'valve' ? '毒氣洩漏超時' : '封鎖機關超時', false);
      addFloat(W * 0.5, H * 0.34, '⏰ 機關超時・強制破門！', '#f87171', 1.24);
    }
    if (AudioEngine && AudioEngine.startBgm && state.phase === 'playing') {
      AudioEngine.startBgm(state.bossEntity ? 'boss' : (settings.campaign === 'raccoon' ? 'explore' : 'combat'), state.stageIdx);
    }
    // Situation ②: Door-breach Jump Scare + 0.9s lunge interrupt!
    if (settings.jumpScareEnabled && (state.jumpScareCd || 0) <= 0 && !state.bossEntity && state.phase === 'playing') {
      if ((state.puzzlesSolved || 0) <= 1 || Math.random() < 0.55) {
        triggerJumpScare('ambush', false);
      }
    }
    if (pz.pendingAdvance && state.phase === 'playing') {
      resumeSegmentWalkAfterPuzzle();
    }
    updateHudDom(true);
  }

  function hitRePuzzleTarget(x, y, player) {
    const pz = state.rePuzzle;
    if (!pz || !pz.active) return false;
    for (let i = 0; i < pz.targets.length; i++) {
      const t = pz.targets[i];
      if (t.hit) continue;
      const tx = W * (0.5 + t.nx * 0.72);
      const ty = H * t.ny;
      const dist = Math.hypot(x - tx, y - ty);
      if (dist > t.r * 1.18) continue;

      if (pz.kind === 'keypad') {
        const expected = pz.code[pz.step];
        if (t.digit !== expected) {
          addFloat(tx, ty - 28, '✘ 錯誤！先按【' + expected + '】', '#f87171', 1.0);
          if (AudioEngine && AudioEngine.sfxEmpty) AudioEngine.sfxEmpty();
          return true;
        }
        t.hit = true;
        pz.step++;
        addParticles(tx, ty, '#4ade80', 10);
        if (AudioEngine && AudioEngine.sfxKeypadBeep) AudioEngine.sfxKeypadBeep();
        addFloat(tx, ty - 24, '✔ ' + t.digit, '#4ade80', 1.1);
        if (pz.step >= pz.code.length) finishReEscapePuzzle(true);
        return true;
      }

      if (pz.kind === 'fusebox') {
        if (t.kind === 'crate') {
          t.hit = true;
          addParticles(tx, ty, '#fbbf24', 16);
          if (AudioEngine && AudioEngine.sfxBreak) AudioEngine.sfxBreak();
          if (t.hasFuse) {
            pz.phase = 'pickup';
            pz.targets.push({ id: 99, nx: t.nx, ny: t.ny, r: 44, label: '保險絲', hit: false, kind: 'fuse' });
            addFloat(tx, ty - 28, '⚡ 發現保險絲！點擊拾取', '#fde047', 1.15);
          } else {
            addFloat(tx, ty - 24, '空木箱！再破另一箱', '#94a3b8', 1.0);
          }
          return true;
        }
        if (t.kind === 'fuse') {
          t.hit = true;
          pz.hasFuse = true;
          pz.phase = 'insert';
          addParticles(tx, ty, '#38bdf8', 14);
          if (AudioEngine && AudioEngine.sfxItemPickup) AudioEngine.sfxItemPickup();
          addFloat(tx, ty - 26, '✔ 已拾取保險絲！射擊配電箱復電', '#38bdf8', 1.15);
          return true;
        }
        if (t.kind === 'fusebox') {
          if (!pz.hasFuse) {
            addFloat(tx, ty - 28, '⚠ 先射破木箱拾取保險絲！', '#fbbf24', 1.05);
            if (AudioEngine && AudioEngine.sfxKeypadBeep) AudioEngine.sfxKeypadBeep();
            return true;
          }
          t.hit = true;
          addParticles(tx, ty, '#4ade80', 20);
          addShockwave(tx, ty, 90, '#4ade80', 0.35, 6);
          finishReEscapePuzzle(true);
          return true;
        }
      }

      if (pz.kind === 'crest_key') {
        if (t.kind === 'key') {
          t.hit = true;
          pz.hasKey = true;
          pz.phase = 'unlock';
          addParticles(tx, ty, '#fde047', 16);
          if (AudioEngine && AudioEngine.sfxItemPickup) AudioEngine.sfxItemPickup();
          addFloat(tx, ty - 26, '🗝 已取得紋章鑰匙！開啟封印鐵櫃', '#fde047', 1.15);
          return true;
        }
        if (t.kind === 'ammoLocker') {
          if (!pz.hasKey) {
            addFloat(tx, ty - 28, '⚠ 先在陰影中找到紋章鑰匙！', '#fbbf24', 1.05);
            if (AudioEngine && AudioEngine.sfxKeypadBeep) AudioEngine.sfxKeypadBeep();
            return true;
          }
          t.hit = true;
          addParticles(tx, ty, '#4ade80', 18);
          finishReEscapePuzzle(true);
          return true;
        }
      }

      if (pz.kind === 'valve') {
        if (i !== pz.step) {
          addFloat(tx, ty - 28, '⚠ 請依序關閉閥 ' + (pz.step + 1), '#fbbf24', 1.0);
          if (AudioEngine && AudioEngine.sfxKeypadBeep) AudioEngine.sfxKeypadBeep();
          return true;
        }
        t.hit = true;
        t.rot = (t.rot || 0) + Math.PI * 0.75;
        pz.step++;
        addParticles(tx, ty, '#4ade80', 12);
        if (AudioEngine && AudioEngine.sfxDoorUnlock) AudioEngine.sfxDoorUnlock();
        addFloat(tx, ty - 24, '✔ 已關閉 ' + t.label, '#4ade80', 1.08);
        if (pz.step >= pz.targets.length) finishReEscapePuzzle(true);
        return true;
      }
    }
    return false;
  }

  function updateRePuzzle(dt) {
    const pz = state.rePuzzle;
    if (!pz || !pz.active) return;
    pz.timer = Math.max(0, pz.timer - dt);
    if (pz.kind === 'keypad' && state.p1) {
      const wx = W * (0.5 + pz.wallNx * 0.72);
      const wy = H * pz.wallNy;
      if (Math.hypot(state.p1.aimX - wx, state.p1.aimY - wy) < Math.min(W, H) * 0.24) {
        pz.codeRevealed = true;
      }
    }
    if (pz.timer <= 0) finishReEscapePuzzle(false);
  }

  function drawRePuzzleOverlay() {
    const pz = state.rePuzzle;
    if (!pz || !pz.active) return;
    ctx.save();
    // Subtle toxic gas edge haze for valve puzzle (zero shadowBlur)
    if (pz.kind === 'valve') {
      const pulse = 0.08 + 0.06 * Math.abs(Math.sin(state.elapsed * 4.5));
      ctx.strokeStyle = 'rgba(132, 204, 22, ' + (pulse + 0.14).toFixed(2) + ')';
      ctx.lineWidth = Math.max(18, Math.min(W, H) * 0.045);
      ctx.strokeRect(0, 0, W, H);
    }

    // Top-center compact puzzle timer banner
    const bw = Math.min(W - 28, 370);
    const bx = (W - bw) * 0.5;
    const by = W < 640 ? 96 : 78;
    ctx.fillStyle = 'rgba(20, 4, 8, 0.90)';
    ctx.strokeStyle = pz.timer <= 4 ? '#ef4444' : '#fbbf24';
    ctx.lineWidth = 2;
    ctx.fillRect(bx, by, bw, 46);
    ctx.strokeRect(bx, by, bw, 46);
    ctx.fillStyle = '#fde68a';
    ctx.font = '900 13px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('🔐 ' + pz.title + ' · ' + pz.timer.toFixed(1) + 's', W * 0.5, by + 18);
    if (pz.kind === 'keypad') {
      ctx.fillStyle = pz.codeRevealed ? '#fca5a5' : 'rgba(248, 113, 113, 0.65)';
      ctx.font = '900 12px monospace';
      ctx.fillText(pz.codeRevealed ? ('血字密碼：' + pz.code.join(' - ') + '（進度 ' + pz.step + '/3）') : '🔦 用手電筒照亮左側牆上血字！', W * 0.5, by + 36);
    } else if (pz.kind === 'fusebox') {
      ctx.fillStyle = pz.hasFuse ? '#38bdf8' : '#86efac';
      ctx.font = '900 12px sans-serif';
      ctx.fillText(pz.hasFuse ? '✔ 已拿保險絲 → 射擊右側配電箱復電！' : (pz.phase === 'pickup' ? '⚡ 快點擊拾取掉落的保險絲！' : '射破木箱找出保險絲'), W * 0.5, by + 36);
    } else if (pz.kind === 'crest_key') {
      ctx.fillStyle = pz.hasKey ? '#fde047' : '#86efac';
      ctx.font = '900 12px sans-serif';
      ctx.fillText(pz.hasKey ? '🗝 已取得鑰匙 → 射擊右側封印鐵櫃解鎖！' : '🔎 掃描左側陰影尋找閃光紋章鑰匙', W * 0.5, by + 36);
    } else {
      ctx.fillStyle = '#a3e635';
      ctx.font = '900 12px sans-serif';
      ctx.fillText('☣ 依序關閉壓力閥：' + pz.step + ' / ' + pz.targets.length, W * 0.5, by + 36);
    }

    // Keypad wall blood-code spot (flashlight-reactive brightness)
    if (pz.kind === 'keypad') {
      const wx = W * (0.5 + pz.wallNx * 0.72);
      const wy = H * pz.wallNy;
      const aimDist = state.p1 ? Math.hypot(state.p1.aimX - wx, state.p1.aimY - wy) : 999;
      const lit = aimDist < Math.min(W, H) * 0.24 || pz.codeRevealed;
      ctx.save();
      ctx.fillStyle = lit ? 'rgba(69, 10, 10, 0.85)' : 'rgba(15, 23, 42, 0.45)';
      ctx.strokeStyle = lit ? '#ef4444' : 'rgba(148, 163, 184, 0.35)';
      ctx.lineWidth = 2;
      ctx.fillRect(wx - 68, wy - 28, 136, 56);
      ctx.strokeRect(wx - 68, wy - 28, 136, 56);
      ctx.font = '900 22px monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = lit ? '#f87171' : 'rgba(248, 113, 113, 0.14)';
      ctx.fillText(pz.code.join(' '), wx, wy - 2);
      ctx.font = '800 10px sans-serif';
      ctx.fillStyle = lit ? '#fecaca' : '#94a3b8';
      ctx.fillText(lit ? '血印密碼' : '手電筒照這裡', wx, wy + 19);
      ctx.restore();
    }

    // Interactive #79 puzzle targets
    for (let i = 0; i < pz.targets.length; i++) {
      const t = pz.targets[i];
      if (t.hit) continue;
      const tx = W * (0.5 + t.nx * 0.72);
      const ty = H * t.ny;
      const isHighlight =
        (pz.kind === 'valve' && i === pz.step) ||
        (pz.kind === 'fusebox' && ((t.kind === 'fuse') || (t.kind === 'fusebox' && pz.hasFuse))) ||
        (pz.kind === 'crest_key' && ((t.kind === 'ammoLocker' && pz.hasKey))) ||
        (pz.kind === 'keypad' && pz.codeRevealed && t.digit === pz.code[pz.step]);
      const im = resolvePuzzleAssetImg(t.kind);
      let drawAlpha = 1.0;
      if (pz.kind === 'crest_key' && t.kind === 'key' && !pz.hasKey) {
        const dKey = state.p1 ? Math.hypot(state.p1.aimX - tx, state.p1.aimY - ty) : 999;
        drawAlpha = dKey < Math.min(W, H) * 0.28 ? 1.0 : (0.34 + 0.22 * Math.abs(Math.sin(state.elapsed * 5)));
      }
      ctx.save();
      ctx.globalAlpha = drawAlpha;
      ctx.fillStyle = isHighlight ? 'rgba(69, 10, 10, 0.90)' : 'rgba(15, 23, 42, 0.80)';
      ctx.strokeStyle = isHighlight ? '#fde047' : '#94a3b8';
      ctx.lineWidth = isHighlight ? 3 : 2;
      ctx.beginPath(); ctx.arc(tx, ty, t.r * 0.80, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      if (im) {
        const s = t.r * 1.12;
        if (t.rot) {
          ctx.translate(tx, ty);
          ctx.rotate(t.rot);
          ctx.drawImage(im, -s * 0.5, -s * 0.5, s, s);
          ctx.rotate(-t.rot);
          ctx.translate(-tx, -ty);
        } else {
          ctx.drawImage(im, tx - s * 0.5, ty - s * 0.5, s, s);
        }
      }
      ctx.font = '900 15px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.lineWidth = 3.5;
      ctx.strokeStyle = '#020617';
      ctx.strokeText(t.label, tx, ty + (im ? t.r * 0.56 : 0));
      ctx.fillStyle = isHighlight ? '#fef08a' : '#e2e8f0';
      ctx.fillText(t.label, tx, ty + (im ? t.r * 0.56 : 0));
      ctx.restore();
    }
    ctx.restore();
  }

  function enterStageWithCutscene(idx) {
    state.stageIdx = idx;
    state.segIdx = 0;
    state.segKills = 0;
    state.bossSpawned = false;
    state.bossEntity = null;
    state.firstCounterSpawned = false;
    state.enemies = []; state.projectiles = []; state.crates = []; state.traps = []; state.allies = [];
    activePointers.clear();
    state.p1.firing = false; state.p2.firing = false;
    state.stageDoubleMerit = false;
    state.stageBranchDone = false;
    state.rePuzzle = null;
    state.branchChoice = null;
    state.stageStats = {
      shotsFired: 0, shotsHit: 0, headshots: 0, kills: 0,
      perfectDodges: 0, puzzlesSolved: 0, puzzleOffered: false,
      revivesUsed: 0, rescues: 0, scoreStart: state.score || 0
    };
    if (typeof ThreeEngine !== 'undefined' && ThreeEngine.setDoorLocked) {
      ThreeEngine.setDoorLocked(false);
    }

    const st = getStageData();
    if (settings.campaign === 'raccoon') {
      ensureRaccoonAbyssPacks();
      if (typeof ThreeEngine !== 'undefined' && ThreeEngine.applyReTheme) {
        ThreeEngine.applyReTheme(st ? (st.chapter || 1) : 1);
      }
      state.reStagePuzzleSeg = 1; // guaranteed ②轉彎 timing
      state.reStagePuzzleDone = false;
    state.rePuzzle = null;
    state.jumpScare = null;
    if (typeof ThreeEngine !== 'undefined' && ThreeEngine.setDoorLocked) ThreeEngine.setDoorLocked(false);
    } else {
      ensureSite19ExpansionPacks({ includeBosses: !!(st && st.boss) });
      if (typeof ThreeEngine !== 'undefined' && ThreeEngine.restoreScpTheme && st && st.theme) {
        ThreeEngine.restoreScpTheme(st.theme);
      }
    }
    if (typeof ThreeEngine !== 'undefined') {
      if (st && st.boss && ThreeEngine.isAvailableGlbBoss && ThreeEngine.isAvailableGlbBoss(st.boss)) {
        ThreeEngine.ensureBossGlb(st.boss);
      } else if (ThreeEngine.setGlbStandby) {
        ThreeEngine.setGlbStandby();
      }
    }
    const seg = st.segments[0];
    const baseQuota = settings.mode === 'campaign' ? seg.quota : (6 + idx * 2);
    const isCoop2P = settings.players === 2 || isOnlineCoop();
    state.segQuota = isCoop2P ? Math.round(baseQuota * 3.2) : baseQuota;
    if (settings.mode === 'endless') state.waveNum = idx + 1;

    const beats = st.storyBeats || [{ speaker: '【MTF 現場指揮官】', line: '全隊進入區域，準備接敵！' }];
    state.cutsceneBeatIdx = 0;
    dom.cineZone.textContent = settings.mode === 'campaign' ? st.zone : ('無盡 WAVE ' + state.waveNum + ' · ' + (st.zone.split('·')[1] || st.zone));
    dom.cineSpeaker.textContent = beats[0].speaker + '  (1/' + beats.length + ')';
    dom.cineLine.textContent = beats[0].line;

    rail.walking = true;
    rail.turnDir = seg.dir;
    rail.navLabel = seg.label;
    state.phase = 'cutscene';
    state.cutsceneTimer = 3.0;
    state.stalkerAmbushDone = false;
    state.stalkerAlertTimer = 0;
    state.ambientSubTimer = 8.5;
    state.hordeRampage = { active: false, doneInStage: false, remaining: 0, total: 0, bannerTimer: 0 };
    dom.cutsceneBar.classList.add('show');
    dom.emptyReloadPrompt.style.display = 'none';
    if (AudioEngine.setCampaign) AudioEngine.setCampaign(settings.campaign);
    if (AudioEngine.setAbyssRush) AudioEngine.setAbyssRush(false);
    AudioEngine.setStageIdx(idx);
    AudioEngine.sfxBreachSiren();
    if (settings.campaign === 'site19' && idx === 6) AudioEngine.sfxAnchorHum();
    if (settings.campaign === 'raccoon' && AudioEngine.sfxReTypewriter) AudioEngine.sfxReTypewriter();
    AudioEngine.startBgm(settings.campaign === 'raccoon' ? 'explore' : 'combat', idx);
    updateHudDom(true);
  }

  function advanceCutsceneBeat() {
    if (state.phase !== 'cutscene') return;
    const st = getStageData();
    const beats = st.storyBeats || [];
    if (state.cutsceneBeatIdx + 1 < beats.length) {
      state.cutsceneBeatIdx++;
      const b = beats[state.cutsceneBeatIdx];
      dom.cineSpeaker.textContent = b.speaker + '  (' + (state.cutsceneBeatIdx + 1) + '/' + beats.length + ')';
      dom.cineLine.textContent = b.line;
      state.cutsceneTimer = 3.0;
      AudioEngine.sfxStep();
      return;
    }
    finishCutscene();
  }

  function finishCutscene() {
    if (state.phase !== 'cutscene') return;
    state.phase = 'playing';
    dom.cutsceneBar.classList.remove('show');
    const seg = getSegData();
    startRailWalk(seg.dir, seg.label, 1.4);
    if (seg.radio) showRadio(seg.radio, 3.0);
    updateHudDom(true);
  }

  function advanceSegmentOrStage() {
    const st = getStageData();
    if (state.segIdx + 1 < st.segments.length) {
      // v12.5 Guaranteed Escape Puzzle & Branching Paths at ②轉彎 (segIdx 0 -> 1)
      if (state.segIdx === 0 && !(settings.mode === 'boss_rush' && state.bossRush && state.bossRush.active)) {
        if (settings.campaign === 'raccoon' && !state.reStagePuzzleDone) {
          if (state.stageIdx === 0) {
            // Stage 1-1 ②轉彎: 100% forced Escape Puzzle!
            startReEscapePuzzle(null, true, { pendingAdvance: true });
            return;
          }
          if (state.stageIdx % 2 === 1 && (state.reStagesSincePuzzle || 0) === 0) {
            state.reStagesSincePuzzle = (state.reStagesSincePuzzle || 0) + 1;
            triggerBranchChoice({ pendingAdvance: true });
            return;
          }
          if ((state.reStagesSincePuzzle || 0) >= 1) {
            startReEscapePuzzle(null, true, { pendingAdvance: true });
            return;
          }
          if (Math.random() < 0.5) {
            startReEscapePuzzle(null, true, { pendingAdvance: true });
            return;
          }
          state.reStagesSincePuzzle = (state.reStagesSincePuzzle || 0) + 1;
          triggerBranchChoice({ pendingAdvance: true });
          return;
        }
        if (settings.campaign !== 'raccoon' && !state.stageBranchDone && (state.stageIdx % 2 === 0 || settings.mode === 'endless')) {
          state.stageBranchDone = true;
          triggerBranchChoice({ pendingAdvance: true });
          return;
        }
      }

      state.segIdx++;
      state.segKills = 0;
      const seg = st.segments[state.segIdx];
      const baseQuota = settings.mode === 'campaign' ? seg.quota : (6 + state.stageIdx * 2);
      const isCoop2P = settings.players === 2 || isOnlineCoop();
      state.segQuota = isCoop2P ? Math.round(baseQuota * 3.2) : baseQuota;
      startRailWalk(seg.dir, seg.label, 2.0);
      if (seg.radio) showRadio(seg.radio, 3.0);
      // Small breath recovery between rooms
      state.hp = Math.min(state.maxHp, state.hp + 8);
      if (seg.spawnBoss || (settings.mode === 'endless' && state.waveNum % 3 === 0 && state.segIdx === 2)) {
        setTimeout(() => {
          if (state.phase === 'playing' && !state.bossSpawned) spawnBossForCurrentStage();
        }, 2100);
      }
    } else {
      // Completed entire stage -> Evaluate Tactical RANK S/A/B/C Rewards!
      const stageRank = evaluateTacticalRank(state.stageStats || {}, true);
      const rawMerit = Math.max(40, Math.round((((state.score - ((state.stageStats && state.stageStats.scoreStart) || 0)) / 90) + ((state.stageStats && state.stageStats.kills) || 0) * 2) * state.perks.scoreMult)) * (state.stageDoubleMerit ? 2 : 1);
      const rankMult = stageRank.rank === 'S' ? 2.0 : (stageRank.rank === 'A' ? 1.35 : (stageRank.rank === 'B' ? 1.0 : 0.75));
      const meritEarned = Math.round(rawMerit * rankMult);
      metaData.merit = (metaData.merit || 0) + meritEarned;
      saveMeta();
      if (typeof syncMeritLabels === 'function') syncMeritLabels();
      let modReward = '';
      if (stageRank.rank === 'S') {
        modReward = grantFreeWeaponModUpgrade('RANK S 通關獎勵');
      }
      state.lastStageRankReport = Object.assign({}, stageRank, {
        meritEarned,
        doubleRoute: !!state.stageDoubleMerit,
        modReward
      });
      state.hp = Math.min(state.maxHp, state.hp + 20);
      const refill = (pl) => {
        pl.mgMag = pl.maxMag;
        grantRandomSecondaryAmmo(pl, 1, 2);
        clampPlayerSecondaryAmmo(pl);
      };
      refill(state.p1);
      if (settings.players === 2) refill(state.p2);

      if (settings.campaign === 'raccoon' && settings.mode === 'campaign') {
        try {
          saveReProgress(Math.min(state.stageIdx + 1, RE_STAGES.length - 1), false);
        } catch (e) {}
      }

      if (settings.mode === 'campaign') {
        if (state.stageIdx + 1 >= getActiveStages().length) endGame(true);
        else openPerkChoice(state.stageIdx + 1);
      } else {
        openPerkChoice(state.stageIdx + 1);
      }
    }
  }

  function startGame() {
    AudioEngine.init();
    activePointers.clear();
    if (isOnlineCoop()) {
      settings.players = 2;
      if (isOnlineHost()) {
        settings.op2 = net.guestOp || settings.op2;
      }
    }
    const savedRe = settings.campaign === 'raccoon' ? loadReSave() : null;
    state.reWeaponMods = normalizeReWeaponMods(savedRe ? savedRe.reWeaponMods : null);
    state.herbs = settings.campaign === 'raccoon' ? Math.max(0, Math.min(MAX_HERBS, (savedRe && savedRe.herbs != null) ? savedRe.herbs : 1)) : 0;
    state.herbDmgReduceTimer = 0;
    state.puzzleBag = (settings.campaign === 'raccoon' && savedRe && Array.isArray(savedRe.puzzleBag)) ? savedRe.puzzleBag.slice(0, 4) : [];
    state.lastPuzzleKind = '';
    state.reStagesSincePuzzle = (settings.campaign === 'raccoon' && savedRe) ? (savedRe.reStagesSincePuzzle || 0) : 0;
    state.puzzlesSolved = 0;
    state.jumpScare = null;
    state.jumpScareCd = 0;
    state.jumpScareAmbientTimer = 16.0;
    state.lastJumpScareKey = null;
    state.stageDoubleMerit = false;
    state.stageBranchDone = false;
    state.lastStageRankReport = null;
    if (typeof ThreeEngine !== 'undefined' && ThreeEngine.setDoorLocked) ThreeEngine.setDoorLocked(false);
    const isReStart = settings.campaign === 'raccoon';
    const activeOp1 = isReStart ? (settings.reOp1 || 're_victor') : settings.op1;
    const activeSec = getActiveSecondaryLoadout(settings.campaign);
    state.p1 = makePlayerState(1, activeOp1, activeSec);
    state.p2 = makePlayerState(2, settings.op2, isOnlineCoop() ? net.guestSec : activeSec);
    if (typeof syncActiveSurvivorPortrait === 'function') syncActiveSurvivorPortrait();
    clampPlayerSecondaryAmmo(state.p1);
    clampPlayerSecondaryAmmo(state.p2);
    const hpBonus = (metaData.lv.hp || 0) * 12;
    state.maxHp = (settings.players === 2 ? Math.max(state.p1.op.maxHp, state.p2.op.maxHp) + 20 : state.p1.op.maxHp) + hpBonus;
    state.perks = { dmgMult: 1.0, hsBonus: 0, reloadMult: 1.0, ammoDropBonus: 0, vampHeal: 0, synergyBonus: 0, skillMult: 1.0, dodgeShock: false, scoreMult: 1.0 };
    state.pickedPerks = []; state.synergyTriggers = 0;
    state.hp = state.maxHp;
    state.score = 0; state.combo = 0; state.comboTimer = 0;
    state.kills = 0; state.headshots = 0; state.bullseyeBreaks = 0; state.intercepts = 0; state.rescues = 0;
    state.shotsFired = 0; state.shotsHit = 0;
    state.hurtFlash = 0; state.flashTimer = 0; state.slashFxTimer = 0; state.shakeTimer = 0;
    state.spawnTimer = 0.8; state.crateTimer = 7.0; state.rescueTimer = 11.5; state.elapsed = 0;
    state.particles = []; state.floats = []; state.beams = []; state.barrels = []; state.traps = []; state.deathGhosts = []; state.vfxSprites = []; state.shockwaves = []; state.shells = []; state.edgePulse = { timer: 0, maxTimer: 0.4, color: '#38bdf8', style: 'normal' }; state.bossStrobeTimer = 0;
    state.branchChoice = null; state.barrelTimer = 6.2; state.trapTimer = 10.0; state.hitstopTimer = 0; state.medalTimer = 0;
    state.slowMoTimer = 0; state.slowMoScale = 1.0; state.slowMoMode = ''; state.bossRageZoomTimer = 0; state.bossRageBannerTimer = 0; state.lightningScreenFlash = 0; state.justGuardBannerTimer = 0; state.scp500Used = false;
    state.reviveCount = 0; state.continueTimer = 0; state.continueLastSec = 10;
    state.flashlightFlickerTimer = 0; state.stalkerAmbushDone = false; state.stalkerAlertTimer = 0; state.ambientSubTimer = 8.5;
    state.clawSlashTimer = 0; state.dreadIntensity = 0; state.heartbeatTimer = 0.9; state.dreadFlickerCd = 1.5;
    state.hordeRampage = { active: false, doneInStage: false, remaining: 0, total: 0, bannerTimer: 0 };
    state.hsStreak = 0; state.barrelKills = 0; state.perfectDodges = 0; state.routeLog = []; state.seenTips = {};
    const rushRoute = (settings.bossRushRoute === 'abyss') ? 'abyss' : 'standard';
    const rushList = BOSS_RUSH_ROUTES[rushRoute] || BOSS_RUSH_ROUTES.standard;
    state.bossRush = { active: settings.mode === 'boss_rush', route: rushRoute, idx: 0, total: rushList.length, defeated: 0, meritEarned: 0 };
    state.dualResonance = { charge: 0, maxCharge: 1.5, activeTimer: 0, maxActive: 1.6, cooldown: 0, bannerTimer: 0, triggers: 0, targetNx: 0, targetZ: 0.48, p1Locked: false, p2Locked: false };
    rail.vanishOffset = 0; rail.rollAngle = 0; rail.depthScroll = 0; rail.stepClock = 0;

    if (dom.portalModal) dom.portalModal.classList.add('hidden');
    if (dom.lobbyModal) dom.lobbyModal.classList.add('hidden');
    if (dom.reLobbyModal) dom.reLobbyModal.classList.add('hidden');
    if (dom.continueModal) dom.continueModal.classList.add('hidden');
    if (dom.pauseModal) dom.pauseModal.classList.add('hidden');
    if (dom.resultModal) dom.resultModal.classList.add('hidden');
    if (dom.perkModal) dom.perkModal.classList.add('hidden');
    if (dom.armoryModal) dom.armoryModal.classList.add('hidden');
    dom.plateP2.style.display = settings.players === 2 ? 'block' : 'none';
    dom.podP2.style.display = (settings.players === 2 && !net.active) ? 'flex' : 'none';
    updateNetBadgeUi();

    hudCache = {};
    if (isOnlineHost()) {
      netSend({
        t: 'start',
        campaign: settings.campaign,
        mode: settings.mode,
        bossRushRoute: rushRoute,
        difficulty: settings.difficulty,
        op1: settings.op1,
        op2: settings.op2,
        p1Sec: state.p1.loadout.slice(1),
        p2Sec: state.p2.loadout.slice(1),
        maxHp: state.maxHp
      });
    }
    if (AudioEngine.setCampaign) AudioEngine.setCampaign(settings.campaign);
    if (AudioEngine.setAbyssRush) AudioEngine.setAbyssRush(settings.mode === 'boss_rush' && rushRoute === 'abyss');
    if (settings.mode === 'boss_rush') {
      enterBossRushEncounter(0);
    } else {
      const startIdx = Math.max(0, Math.min(getActiveStages().length - 1, state.pendingStartStageIdx || 0));
      state.pendingStartStageIdx = 0;
      enterStageWithCutscene(startIdx);
    }
  }

  // v9.9 Boss Rush Dual-Route Controller (Standard 4 / Abyss 10 with lazy #58 pack load)
  let _expPackRequested = false;
  function enterBossRushEncounter(idx) {
    const route = state.bossRush.route === 'abyss' ? 'abyss' : 'standard';
    const list = BOSS_RUSH_ROUTES[route] || BOSS_RUSH_ROUTES.standard;
    const safeIdx = Math.max(0, Math.min(list.length - 1, idx));
    const entry = list[safeIdx];
    state.bossRush.active = true;
    state.bossRush.idx = safeIdx;
    state.bossRush.total = list.length;
    state.stageIdx = entry.stageIdx;
    state.segIdx = 2;
    state.segKills = 0;
    state.bossSpawned = false;
    state.bossEntity = null;
    state.firstCounterSpawned = true;
    state.enemies = []; state.projectiles = []; state.crates = []; state.traps = []; state.allies = [];
    activePointers.clear();
    state.p1.firing = false; state.p2.firing = false;
    rail.walking = false;
    rail.turnDir = 0;
    rail.navLabel = '🔥 連戰 ' + (safeIdx + 1) + '/' + list.length;
    state.phase = 'playing';
    dom.cutsceneBar.classList.remove('show');
    dom.emptyReloadPrompt.style.display = 'none';
    if (AudioEngine.setCampaign) AudioEngine.setCampaign('site19');
    if (AudioEngine.setAbyssRush) AudioEngine.setAbyssRush(route === 'abyss');
    AudioEngine.setStageIdx(entry.stageIdx);
    AudioEngine.startBgm('boss', entry.stageIdx);
    if (typeof ThreeEngine !== 'undefined') {
      if (entry.bossKey && ThreeEngine.isAvailableGlbBoss && ThreeEngine.isAvailableGlbBoss(entry.bossKey)) {
        ThreeEngine.ensureBossGlb(entry.bossKey);
      } else if (ThreeEngine.setGlbStandby) {
        ThreeEngine.setGlbStandby();
      }
    }
    const spawned = spawnEnemy(entry.bossKey, 0, 0.10);
    if (spawned) {
      showRadio((route === 'abyss' ? '👁 深淵十巨獸 ' : '🔥 標準四巨獸 ') + (safeIdx + 1) + '/' + list.length + '：' + spawned.name + ' 降臨！', 3.4);
    }
    updateHudDom(true);
  }

  function startBossRush(route) {
    const r = route === 'abyss' ? 'abyss' : 'standard';
    setCampaignMode('site19', true);
    settings.mode = 'boss_rush';
    settings.bossRushRoute = r;
    ensureSite19ExpansionPacks({ includeBosses: true, includeUbosses: r === 'abyss' });
    if (r === 'abyss' && !_expPackRequested) {
      _expPackRequested = true;
      showRadio('👁 正在懶載入 #58 / pack_s19_ubosses 擴充 10 魔王立牌...', 2.4);
      loadRemoteExpBossesPack().then((pack) => {
        if (pack && pack.ready && typeof ThreeEngine !== 'undefined' && ThreeEngine.setExpBossPack) {
          ThreeEngine.setExpBossPack(pack);
          showRadio('✔ 已載入 #58 擴充 10 魔王高清立牌！', 2.0);
        }
      }).catch(() => {});
    }
    startGame();
    const fill = (pl) => {
      pl.mgMag = pl.maxMag;
      pl.ammo.sg = Math.max(pl.ammo.sg, 12);
      pl.ammo.rail = Math.max(pl.ammo.rail, 6);
      pl.ammo.flame = Math.max(pl.ammo.flame, 18);
      pl.ammo.cryo = Math.max(pl.ammo.cryo, 8);
      pl.ammo.rpg = Math.max(pl.ammo.rpg, 4);
      pl.ammo.magnum = Math.max(pl.ammo.magnum, 12);
    };
    fill(state.p1);
    if (settings.players === 2) fill(state.p2);
    updateHudDom(true);
  }

  // v12.0 Survival Ammo Economy: scarce secondary drops in RE mode (+1 round max, tighter cap)
  function grantRandomSecondaryAmmo(pl, minAmt = 1, maxAmt = 2) {
    if (!pl || !Array.isArray(pl.loadout)) return null;
    const secs = pl.loadout.slice(1).filter((sw) => WEAPONS[sw] && !WEAPONS[sw].isPrimary);
    if (secs.length === 0) return null;
    const sw = secs[Math.floor(Math.random() * secs.length)];
    let amt = minAmt + Math.floor(Math.random() * Math.max(1, maxAmt - minAmt + 1));
    if (state.perks && state.perks.ammoDropBonus > 0 && Math.random() < 0.35) amt += 1;
    if (settings.campaign === 'raccoon') {
      amt = Math.min(1, amt);
      if (Math.random() > 0.28) return null;
    }
    const cap = getSecondaryAmmoCap(sw);
    if ((pl.ammo[sw] || 0) >= cap) return null;
    const actual = Math.min(amt, cap - (pl.ammo[sw] || 0));
    if (actual <= 0) return null;
    pl.ammo[sw] = (pl.ammo[sw] || 0) + actual;
    return { sw, amt: actual, name: WEAPONS[sw].name };
  }

  // ---------- Boss Classifier (fixes v12.1 [Update] isBossUnit ReferenceError) ----------
  function isBossUnit(target) {
    if (!target || typeof target !== 'object') return false;
    return Boolean(target.isBoss || target.ability === 'boss' || target.tier === 'boss');
  }

  // ---------- Spawners ----------
  // v12.4 Classic light-gun face-lunge & armored torso classification helpers
  const LUNGE_CAPABLE_KEYS = new Set([
    'zmb_hound', 're_bio_hound', 'hz_fps_mutant_hound',
    'hz_fps_crawler_licker', 're_claw_stalker', 'e_scp939',
    'zmb_runner', 'hotd_crawling_ghoul', 'e_scp1048', 'e_scp053', 're_mob_train_swarm',
    're_mob_hive_hunter_beta', 're_spider_mutant', 'e_scp3199'
  ]);
  const ARMORED_UNIT_KEYS = new Set([
    're_mob_riot_shield_zmb', 're_mob_crypt_armor', 'hotd_riot_juggernaut',
    're_armored_swat_zmb', 'hz_fps_swat_zombie', 'zmb_hazmat', 'hz_fps_hazmat_toxic',
    'e_scp173', 'e_scp079', 'e_scp610', 'hotd_axe_executioner', 're_elite_parasite_knight'
  ]);
  function isLungeCapable(e) {
    return !!e && !e.isBoss && LUNGE_CAPABLE_KEYS.has(e.key);
  }
  function isArmoredUnit(e) {
    return !!e && (ARMORED_UNIT_KEYS.has(e.key) || (e.isBoss && !e.partBroken));
  }

  function spawnEnemy(key, customNx, customZ) {
    const def = SCP_DEFS[key];
    if (!def) return null;
    const isCoop2P = settings.players === 2 || isOnlineCoop();
    const isRe = settings.campaign === 'raccoon';
    const isBoss = isBossUnit(def);
    const diffHp = settings.difficulty === 'hard' ? 1.38 : 1.0;
    const diffSpd = settings.difficulty === 'hard' ? 1.18 : 1.0;
    const scaleMult = settings.mode === 'endless' ? (1 + (state.waveNum - 1) * 0.16) : (1 + state.stageIdx * 0.12);
    const coopHpMult = isCoop2P ? 2.2 : 1.0;
    const coopDmgMult = isCoop2P ? 1.6 : 1.0;
    const coopSpdMult = isCoop2P ? 1.35 : 1.0;
    const reHpMult = isRe ? 1.35 : 1.0;
    const reDmgMult = isRe ? (isBossUnit(def) ? 1.0 : 0.88) : 1.0;
    const reSpdMult = isRe ? 1.22 : 1.0;
    const bossHpMult = isBoss ? 2.0 : 1.0;

    const maxHp = Math.round(def.hp * diffHp * scaleMult * coopHpMult * reHpMult * bossHpMult);
    const scaledDmg = Math.max(1, Math.round(def.dmg * coopDmgMult * reDmgMult));
    const nx = customNx !== undefined ? customNx : (isBoss ? 0 : (Math.random() * 1.48 - 0.74));
    const z = customZ !== undefined ? customZ : (isBoss ? 0.10 : 0.03);

    const tier = def.tier || (isBoss ? 'boss' : 'common');
    const isCounterUnit = !isBoss && (tier === 'elite' || tier === 'epic');
    const bossRingTime = Math.max(1.5, (def.ringTime || 3.4) * (isCoop2P ? 0.8 : 1.0));
    const e = {
      uid: nextUid++, key, spriteKey: def.spriteKey || key, expRefKey: def.expRefKey || null, packSource: def.packSource || null, packRefKey: def.packRefKey || null, dualBullseye: !!def.dualBullseye, dmgSprite: def.dmgSprite || null, breakText: def.breakText || '裝甲部位破壞！',
      partBroken: false, name: def.name, tier,
      hp: maxHp, maxHp, displayHp: maxHp, phase2Triggered: false,
      spd: def.spd * diffSpd * (isBoss ? 1.15 : 2.25) * coopSpdMult * reSpdMult,
      dmg: scaledDmg, score: def.score,
      size: def.size, sway: def.sway, ability: def.ability, isBoss,
      nx, baseNx: nx, z, phaseT: Math.random() * 6.28,
      hitFlash: 0, stunTimer: 0, burnTimer: 0, freezeTimer: 0,
      raged: false, abilityCd: isBoss ? 0.95 : (0.45 + Math.random() * 0.35),
      throwCd: isBoss ? 1.80 : (isCounterUnit ? (0.28 + Math.random() * 0.22) : 99),
      chargeCd: isCounterUnit ? (0.24 + Math.random() * 0.20) : 99,
      attackCd: (!isBoss && !isCounterUnit) ? (0.30 + Math.random() * 0.25) : 99,
      pounceFlash: 0,
      lungeState: null,
      lungeDone: false,
      chargeRing: null, // Active Elite/Epic interruptible counter-attack ring {hp, maxHp, timer, maxTime}
      counterType: (!isBoss && (tier === 'elite' || tier === 'epic')) ? (
        (key === 'e_scp173' || key === 'e_scp106' || key === 'e_scp2521' || key === 'e_scp1471') ? 'teleport' :
        (key === 'e_scp079' || key === 'e_scp049' || key === 'e_scp939_alpha' || key === 'e_scp035') ? 'ranged' : 'charge'
      ) : null,
      counterLabel: def.counterLabel || (key === 'e_scp079' ? '電磁能量球' : key === 'e_scp049' ? '瘟疫毒彈' : key === 'e_scp035' ? '腐蝕黑球' : (tier === 'epic' ? '異常衝擊波' : '反擊彈')),
      counterColor: def.counterColor || (key === 'e_scp079' ? '#38bdf8' : key === 'e_scp049' ? '#4ade80' : (tier === 'epic' ? '#e879f9' : '#fbbf24')),
      throwLabel: def.throwLabel || '防爆鐵門', throwColor: def.throwColor || '#fbbf24',
      bullseyeLabel: def.bullseyeLabel || '弱點靶心',
      bossAnim: 'advance',
      animTimer: 0,
      lungeOffset: 0,
      redRushTimer: 0,
      redRushMax: 1.15,
      lastBossMove: '',
      bullseyes: [],
      stalkerNextRetreatRatio: 0.70,
      retreatSide: 1,
      retreatDuration: 0,
      isStalkerAmbush: false,
      retreatTimer: 0,
      retreatHpThreshold: 0,
      ringHp: Math.round((def.ringHp || 120) * (isCoop2P ? 1.5 : 1.0) * (isRe ? 1.25 : 1.0)),
      ringTime: bossRingTime
    };
    state.enemies.push(e);
    if (tier === 'epic') {
      showRadio('🟣 史詩異常【' + e.name + '】現身！擊殺掉落副武彈藥與遊戲幣！', 2.8);
      AudioEngine.sfxBossRoar();
    }
    if (isBoss) {
      state.bossEntity = e;
      state.bossSpawned = true;
      // Keep the center showcase lane clear when a giant boss enters
      const keepCap = isOnlineCoop() ? 4 : 2;
      let kept = 0;
      state.enemies = state.enemies.filter((en) => {
        if (en.isBoss || en.uid === e.uid) return true;
        if (kept >= keepCap) return false;
        if (Math.abs(en.nx) < 0.54) {
          en.nx = (kept % 2 === 0 ? -1 : 1) * 0.72;
        }
        kept++;
        return true;
      });
      rail.walking = false;
      rail.turnDir = 0;
      rail.navLabel = '⚠ 巨型魔王對決';
      if (typeof ThreeEngine !== 'undefined' && ThreeEngine.ensureBossGlb) {
        ThreeEngine.ensureBossGlb(key);
      }
      if (isRe) {
        if (typeof ThreeEngine !== 'undefined' && ThreeEngine.triggerFlashlightFlicker) {
          ThreeEngine.triggerFlashlightFlicker(1.35);
        }
        state.flashlightFlickerTimer = Math.max(state.flashlightFlickerTimer || 0, 1.35);
      }
      AudioEngine.startBgm('boss');
      if (key === 're_boss_13_nemesis_p2' || key === 're_boss_14_super_tyrant' || key === 're_boss_15_omega_bioweapon') {
        if (AudioEngine.sfxReTyrantStomp) AudioEngine.sfxReTyrantStomp();
      } else {
        AudioEngine.sfxBossRoar();
      }
      state.bossStrobeTimer = 2.8;
      addShockwave(W * 0.5, H * 0.42, Math.min(W, H) * 0.52, '#f43f5e', 0.65, 10);
      addShockwave(W * 0.5, H * 0.42, Math.min(W, H) * 0.34, '#fde047', 0.50, 6);
      showRadio('巨型魔王登場！瞄準紅金「' + e.bullseyeLabel + '」靶心打斷牠的攻擊！', 3.6);
      triggerShake(12, 0.45);
      updateHudDom(true);
    }
    return e;
  }

  function triggerStalkerDoorAmbush(forceTest) {
    if (!forceTest && settings.mode === 'boss_rush' && state.bossRush && state.bossRush.active) return;
    if (!forceTest && state.bossEntity && state.bossEntity.hp > 0) return;
    state.stalkerAmbushDone = true;
    state.stalkerAlertTimer = 3.2;
    if (typeof ThreeEngine !== 'undefined' && ThreeEngine.triggerDoorBreach) {
      ThreeEngine.triggerDoorBreach(2.2);
    }
    if (settings.campaign === 'raccoon') {
      if (typeof ThreeEngine !== 'undefined' && ThreeEngine.triggerFlashlightFlicker) {
        ThreeEngine.triggerFlashlightFlicker(1.4);
      }
      state.flashlightFlickerTimer = Math.max(state.flashlightFlickerTimer || 0, 1.4);
    }
    AudioEngine.sfxBlastDoor();
    AudioEngine.sfxBossRoar();
    const stalkerKey = settings.campaign === 'raccoon'
      ? (Math.random() < 0.5 ? 're_boss_13_nemesis_p2' : 're_boss_14_super_tyrant')
      : (Math.random() < 0.5 ? 'e_scp682' : 'e_scp610_boss');
    const e = spawnEnemy(stalkerKey, 0, 0.16);
    if (e) {
      e.isStalkerAmbush = true;
      e.retreatTimer = 11.5;
      e.retreatHpThreshold = Math.round(e.hp * 0.78);
      e.stalkerNextRetreatRatio = -1;
      state.bossSpawned = false;
      showRadio('⚠ 追蹤者撞破 3D 防爆門突襲！猛攻迫使其撤退！', 3.8);
      addFloat(W * 0.5, H * 0.28, '🚪 追蹤者破門突襲！', '#ef4444', 1.3);
      triggerShake(14, 0.55);
      triggerEdgePulse('#dc2626', 0.55, 'blood');
    }
  }

  function triggerHordeRampageEvent(forceTest) {
    if (!forceTest && settings.mode === 'boss_rush' && state.bossRush && state.bossRush.active) return;
    state.hordeRampage = { active: true, doneInStage: true, remaining: 56, total: 56, bannerTimer: 3.6 };
    const crate = spawnHangingCrateTrap((Math.random() < 0.5 ? -0.22 : 0.22), 0.48);
    if (crate) crate.highlighted = true;
    const tesla = spawnTeslaGateTrap(0.56);
    if (tesla) tesla.highlighted = true;
    for (let b = 0; b < 2; b++) {
      state.barrels.push({
        uid: nextUid++,
        nx: b === 0 ? -0.44 : 0.44,
        z: 0.44 + b * 0.08,
        hp: 18, maxHp: 18,
        life: 26.0, hitFlash: 0,
        highlighted: true
      });
    }
    AudioEngine.sfxBreachSiren();
    AudioEngine.sfxBossRoar();
    showRadio('🌊 8×怪潮暴走警報！射爆高亮貨櫃／電網柱／油桶困殺敵群！', 4.0);
    addFloat(W * 0.5, H * 0.26, '🌊 8×怪潮暴走！同屏鎖18隻', '#f59e0b', 1.35);
    triggerShake(10, 0.42);
    triggerEdgePulse('#f59e0b', 0.55, 'normal');
    updateHudDom(true);
  }

  function spawnBossForCurrentStage() {
    if (state.bossEntity && state.bossEntity.hp > 0) return;
    let bossKey = 'e_scp682';
    const stagesList = getActiveStages();
    if (settings.campaign === 'raccoon') {
      ensureRaccoonAbyssPacks();
      const st = stagesList[state.stageIdx % stagesList.length];
      const reCycle = ['re_boss_01_cerberus_alpha', 're_boss_05_acid_broodmother', 're_boss_07_alpha_licker', 're_boss_10_sewer_gator', 're_boss_12_winged_gargoyle', 're_boss_13_nemesis_p2', 're_boss_14_super_tyrant', 're_boss_15_omega_bioweapon'];
      bossKey = (settings.mode === 'campaign' && st && st.boss)
        ? st.boss
        : reCycle[Math.floor(state.stageIdx / 2) % reCycle.length];
    } else if (settings.mode === 'campaign') {
      ensureSite19ExpansionPacks({ includeBosses: true });
      bossKey = STAGES[state.stageIdx % STAGES.length].boss || (state.stageIdx <= 1 ? 'e_scp682' : state.stageIdx <= 3 ? 'e_scp610_boss' : state.stageIdx <= 5 ? 'e_scp3000' : 'e_scp001');
    } else {
      ensureSite19ExpansionPacks({ includeBosses: true });
      const cycle = ['e_scp682', 'e_scp610_boss', 'e_scp3000', 'e_scp001'];
      bossKey = cycle[Math.floor((state.waveNum - 1) / 3) % 4];
    }
    spawnEnemy(bossKey, 0, 0.10);
  }

  function spawnBossBullseyes(boss) {
    const count = (boss.key === 'e_scp001' || boss.dualBullseye) ? 2 : 1;
    boss.bullseyes = [];
    for (let i = 0; i < count; i++) {
      const offX = count === 2 ? (i === 0 ? -0.19 : 0.19) : ((Math.random() - 0.5) * 0.26);
      const offY = -0.14 + (Math.random() - 0.5) * 0.18;
      boss.bullseyes.push({
        offX, offY,
        hp: boss.ringHp,
        maxHp: boss.ringHp,
        timer: boss.ringTime,
        maxTime: boss.ringTime
      });
    }
    boss.bossAnim = 'windup';
    boss.animTimer = boss.ringTime;
    boss.lastBossMove = 'windup';
    AudioEngine.sfxBossRoar();
    showRadio('⚠ ' + boss.name + ' 紅光蓄力！快打爆「' + boss.bullseyeLabel + '」破防並補副武彈！', 2.4);
  }

  function startBossRedRush(boss) {
    if (!boss || boss.hp <= 0) return;
    const isCoop2P = settings.players === 2 || isOnlineCoop();
    const isRe = settings.campaign === 'raccoon';
    boss.bossAnim = 'red_rush';
    const baseRush = boss.phase2Triggered ? 0.92 : 1.15;
    boss.redRushMax = Math.max(0.62, baseRush / ((isCoop2P ? 1.35 : 1.0) * (isRe ? 1.15 : 1.0)));
    boss.redRushTimer = boss.redRushMax;
    boss.lastBossMove = 'red_rush';
    state.bossStrobeTimer = Math.max(state.bossStrobeTimer, boss.redRushMax);
    triggerEdgePulse('#ef4444', boss.redRushMax);
    AudioEngine.sfxBossRoar();
    showRadio('⚠ ' + boss.name + ' 全屏紅光突進！抓準時機按【掩護】觸發 Just Guard 震退！', 1.8);
  }

  function spawnBossProjectile(boss) {
    const b = boss || state.bossEntity;
    const isCoop2P = settings.players === 2 || isOnlineCoop();
    const isRe = settings.campaign === 'raccoon';
    const reIsVenom = isRe && Math.random() < 0.45;
    const label = isRe ? (reIsVenom ? '腐蝕毒液團' : '血肉腐塊') : (b ? b.throwLabel : '防爆鐵門');
    const color = isRe ? (reIsVenom ? '#84cc16' : '#b91c1c') : (b ? b.throwColor : '#f59e0b');
    const isP2 = !!(b && b.phase2Triggered);
    const isDual = !!(b && b.dualBullseye);
    const count = isP2 ? (isDual ? 3 : 2) : (isDual ? 2 : 1);
    const baseSpd = (isP2 ? 0.25 : 0.185) * (isCoop2P ? 1.25 : 1.0) * (isRe ? 1.08 : 1.0);
    const projDmg = Math.round(16 * (isCoop2P ? 1.6 : 1.0) * (isRe ? 1.0 : 1.0));
    const baseTarget = (Math.random() - 0.5) * 0.55;
    for (let i = 0; i < count; i++) {
      const fan = count === 1 ? 0 : ((i - (count - 1) * 0.5) * 0.42);
      state.projectiles.push({
        uid: nextUid++, label, color,
        nx: b ? Math.max(-0.82, Math.min(0.82, b.nx + fan * 0.28)) : (Math.random() - 0.5) * 0.7,
        targetNx: Math.max(-0.86, Math.min(0.86, baseTarget + fan)),
        z: b ? Math.max(0.28, b.z) : 0.42,
        spd: baseSpd, hp: isP2 ? 50 : 54, maxHp: isP2 ? 50 : 54, dmg: projDmg, rot: 0, hitFlash: 0,
        reStyle: isRe ? (reIsVenom ? 'venom' : 'flesh') : null,
        trail: []
      });
    }
    AudioEngine.sfxBossRoar();
    showRadio('快攔截魔王擲出的「' + label + '」' + (count > 1 ? '（' + count + '連彈）' : '') + '！', 2.0);
  }

  function spawnEliteProjectile(e) {
    const isCoop2P = settings.players === 2 || isOnlineCoop();
    const isRe = settings.campaign === 'raccoon';
    const reIsVenom = isRe && Math.random() < 0.6;
    const baseDmg = e.tier === 'epic' ? 14 : 10;
    state.projectiles.push({
      uid: nextUid++,
      label: isRe ? (reIsVenom ? '腐蝕毒液團' : '血肉腐塊') : (e.counterLabel || '反擊彈'),
      color: isRe ? (reIsVenom ? '#84cc16' : '#b91c1c') : (e.counterColor || '#fbbf24'),
      nx: e.nx, targetNx: (Math.random() - 0.5) * 0.72,
      z: Math.max(0.26, e.z), spd: 0.22 * (isCoop2P ? 1.25 : 1.0) * (isRe ? 1.08 : 1.0), hp: 32, maxHp: 32,
      dmg: Math.round(baseDmg * (isCoop2P ? 1.6 : 1.0) * (isRe ? 0.91 : 1.0)), rot: 0, hitFlash: 0, rewardAmmo: true,
      reStyle: isRe ? (reIsVenom ? 'venom' : 'flesh') : null,
      trail: []
    });
    AudioEngine.sfxBlink();
  }

  function spawnMobRedBolt(e) {
    const isCoop2P = settings.players === 2 || isOnlineCoop();
    const isRe = settings.campaign === 'raccoon';
    const reIsVenom = isRe && (e.uid % 2 === 0);
    state.projectiles.push({
      uid: nextUid++,
      label: isRe ? (reIsVenom ? '腐蝕毒液團' : '血肉腐塊') : '紅光能量彈',
      color: isRe ? (reIsVenom ? '#84cc16' : '#b91c1c') : '#ef4444',
      nx: e.nx, targetNx: (Math.random() - 0.5) * 0.75,
      z: Math.max(0.28, e.z), spd: 0.23 * (isCoop2P ? 1.22 : 1.0) * (isRe ? 1.06 : 1.0), hp: 20, maxHp: 20,
      dmg: Math.max(5, Math.round(e.dmg * (isRe ? 0.65 : 0.8))), rot: 0, hitFlash: 0,
      rewardAmmo: false, isRedBolt: true,
      reStyle: isRe ? (reIsVenom ? 'venom' : 'flesh') : null,
      trail: []
    });
    AudioEngine.sfxBlink();
  }

  function triggerBossPartBreak(boss) {
    if (!boss || !boss.isBoss || boss.partBroken) return;
    boss.partBroken = true;
    if (boss.dmgSprite && IMG[boss.dmgSprite]) {
      boss.spriteKey = boss.dmgSprite;
    }
    const box = getEnemyBox(boss);
    AudioEngine.sfxBreak();
    AudioEngine.sfxShieldBreak();
    addShockwave(W * 0.5, H * 0.42, 240, '#fde047', 0.50, 9);
    triggerEdgePulse('#fde047', 0.45);
    triggerShake(16, 0.42);
    state.flashTimer = 0.30;
    addParticles(box.cx, box.y + box.h * 0.42, '#fb923c', 28);
    addParticles(box.cx, box.y + box.h * 0.42, '#f43f5e', 20);
    showMedal('💥 部位破壞！' + boss.breakText);
    showRadio('漂亮！已擊碎 ' + boss.name + ' 裝甲部位，後續傷害大幅提升！', 3.4);
    grantRandomSecondaryAmmo(state.p1, 1, 2);
    if (settings.players === 2) grantRandomSecondaryAmmo(state.p2, 1, 2);
  }

  function showMedal(text, badgeKey) {
    const src = badgeKey ? REMOTE_BADGES[badgeKey] : '';
    if (src) {
      dom.medalBanner.innerHTML = '<img class="medal-badge-img" src="' + src + '" alt="" />' + text;
    } else {
      dom.medalBanner.textContent = text;
    }
    dom.medalBanner.style.display = 'block';
    state.medalTimer = 2.6;
  }

  function showTipOnce(id, text) {
    if (state.seenTips[id]) return;
    state.seenTips[id] = true;
    pushCombatFeed('💡 ' + text, '#fde047');
  }

  // Fix #1: Shootable Environmental Explosive / Cryo Barrel (Scarlet Dawn style!)
  function spawnBarrel() {
    const kind = Math.random() < 0.35 ? 'cryo' : 'red';
    state.barrels.push({
      uid: nextUid++,
      kind,
      nx: (Math.random() < 0.5 ? -1 : 1) * (0.28 + Math.random() * 0.42),
      z: 0.44 + Math.random() * 0.24,
      hp: 30, life: 13.0, hitFlash: 0
    });
    showTipOnce('barrel', kind === 'cryo' ? '發現「❄ 液氮冷凍桶」！點爆可大範圍凍結周圍怪獸！' : '發現「☢ 高爆燃料桶」！點爆可大範圍炸飛周圍怪獸！');
  }

  // v9.8 Interactive 3D Tactical Traps (#54 hanging_crate & tesla_gate + #56 vfx_s19_tesla_arc)
  function spawnHangingCrateTrap(customNx, customZ) {
    let targetNx = customNx;
    let targetZ = customZ;
    if (targetNx === undefined) {
      const cand = state.enemies.find((en) => !en.isBoss && en.hp > 0 && en.z >= 0.2 && en.z <= 0.72);
      targetNx = cand ? Math.max(-0.55, Math.min(0.55, cand.nx)) : ((Math.random() - 0.5) * 0.44);
    }
    if (targetZ === undefined) targetZ = 0.42 + Math.random() * 0.16;
    const trap = {
      uid: nextUid++,
      kind: 'hanging_crate',
      state: 'armed',
      nx: targetNx,
      z: targetZ,
      y: 5.4,
      vy: 0,
      hp: 22,
      maxHp: 22,
      life: 22.0,
      hitFlash: 0,
      ownerPlayer: null
    };
    state.traps.push(trap);
    showTipOnce('trap_crate', '發現「懸吊鋼鐵貨櫃」！射斷上方紅光吊索砸扁怪潮、拿 +5 連擊！');
    return trap;
  }

  function spawnTeslaGateTrap(customZ) {
    const zVal = customZ !== undefined ? customZ : (0.46 + Math.random() * 0.14);
    const trap = {
      uid: nextUid++,
      kind: 'tesla_gate',
      state: 'armed',
      nx: 0,
      switchSide: Math.random() < 0.5 ? -1 : 1,
      z: zVal,
      hp: 22,
      maxHp: 22,
      life: 24.0,
      activeTimer: 0,
      tickTimer: 0,
      hitFlash: 0,
      ownerPlayer: null
    };
    state.traps.push(trap);
    showTipOnce('trap_tesla', '發現「高壓電網閘門柱」！射擊側邊發光開關釋放 3 秒連鎖電弧！');
    return trap;
  }

  function spawnTestInteractiveTraps() {
    if (state.phase === 'paused') closePause();
    else if (state.phase === 'lobby' || state.phase === 'portal' || state.phase === 'continue' || state.phase === 'gameover' || state.phase === 'victory') startGame();
    state.phase = 'playing';
    dom.cutsceneBar.classList.remove('show');
    rail.walking = false;
    state.traps = (state.traps || []).filter((t) => t.state === 'armed' && t.kind === 'none');
    const cTrap = spawnHangingCrateTrap(-0.18, 0.48);
    const tTrap = spawnTeslaGateTrap(0.56);
    tTrap.switchSide = 1;
    // Ensure a few targets stand beneath/near the traps for immediate verification (species isolated)
    const nonBossCount = state.enemies.filter((e) => !e.isBoss && e.hp > 0).length;
    if (nonBossCount < 3) {
      if (settings.campaign === 'raccoon') {
        spawnEnemy('hz_fps_walker', -0.22, 0.48);
        spawnEnemy('hz_fps_mutant_hound', -0.06, 0.50);
        spawnEnemy('hz_fps_crawler_licker', 0.14, 0.55);
        spawnEnemy('re_mob_hospital_patient', 0.30, 0.52);
        spawnEnemy('re_mob_hospital_patient', -0.34, 0.53);
      } else {
        spawnEnemy('e_infected', -0.22, 0.48);
        spawnEnemy('e_scp0492', -0.06, 0.50);
        spawnEnemy('e_scp3008', 0.14, 0.55);
        spawnEnemy('e_infected', -0.34, 0.53);
      }
    }
    showRadio('🧪 測試陷阱已生成！射斷上方紅光吊索或右側電網開關驗證！', 3.4);
    addFloat(W * 0.5, H * 0.30, '🧪 貨櫃＋高壓電網已就位！', '#fde047', 1.2);
    updateHudDom(true);
    return { crate: cTrap, tesla: tTrap };
  }

  function isRedAttackImminent(windowSec) {
    const win = windowSec != null ? windowSec : 0.45;
    const spdScale = Math.max(0.1, settings.speedMult || 1);
    for (let i = 0; i < state.projectiles.length; i++) {
      const pr = state.projectiles[i];
      if ((1.0 - pr.z) / Math.max(0.01, pr.spd * spdScale) <= win) return true;
    }
    for (let i = 0; i < state.enemies.length; i++) {
      const en = state.enemies[i];
      if (en.hp <= 0) continue;
      if (en.isBoss && en.bullseyes && en.bullseyes.length > 0) {
        for (let b = 0; b < en.bullseyes.length; b++) {
          if (en.bullseyes[b].timer <= win) return true;
        }
      } else if (en.isBoss && en.bossAnim === 'red_rush' && en.redRushTimer <= win) {
        return true;
      } else if (en.chargeRing && en.chargeRing.timer <= win) {
        return true;
      } else if (!en.isBoss && (1.0 - en.z) / Math.max(0.01, en.spd * spdScale) <= win) {
        return true;
      }
    }
    return false;
  }

  // Fix #3 + v9.8 Just Guard (0.35s perfect parry window + early guard damage reduction)
  function triggerDodge(p) {
    if (state.phase !== 'playing' || p.dodgeCd > 0 || p.dodgeTimer > 0) return;
    p.dodgeTimer = 1.35;
    p.justGuardWindow = 0.35;
    p.dodgeCd = state.perks.dodgeShock ? 5.0 : 7.0;
    if (state.perks.dodgeShock) {
      for (let i = 0; i < state.enemies.length; i++) {
        const en = state.enemies[i];
        if (!en.isBoss && en.z > 0.55) { en.z = Math.max(0.2, en.z - 0.28); en.stunTimer = Math.max(en.stunTimer, 0.8); }
      }
    }
    AudioEngine.sfxReload();
    addFloat(p.id === 1 ? W * 0.26 : W * 0.74, H * 0.64, '🛡 掩護就緒！', '#34d399', 1.15);
    updateHudDom(true);
  }

  function triggerJustGuard(p, sourceName) {
    state.slowMoTimer = 0.40;
    state.slowMoScale = 0.35;
    state.slowMoMode = 'just_guard';
    p.justGuardWindow = 0;
    p.justGuardInvuln = 0.55;
    state.justGuardBannerTimer = 1.6;

    // Free primary magazine refill + 1 random equipped secondary +1~2 rounds
    p.mgMag = p.maxMag;
    p.reloading = 0;
    grantRandomSecondaryAmmo(p, 1, 2);

    // Shield reflect shockwave (#56 vfx_s19_shield_pulse) + knockback & stun close enemies
    if (typeof ThreeEngine !== 'undefined' && ThreeEngine.triggerJustGuardPulse) {
      ThreeEngine.triggerJustGuardPulse();
    }
    addShockwave(W * 0.5, H * 0.5, Math.min(W, H) * 0.52, '#38bdf8', 0.45, 10);
    triggerEdgePulse('#38bdf8', 0.55);
    triggerShake(10, 0.26);
    for (let i = 0; i < state.enemies.length; i++) {
      const en = state.enemies[i];
      if (en.hp <= 0) continue;
      if (!en.isBoss && en.z >= 0.45) {
        en.z = Math.max(0.15, en.z - 0.34);
        en.stunTimer = Math.max(en.stunTimer, 2.2);
        en.chargeRing = null;
        en.hitFlash = 0.25;
      } else if (en.isBoss && (en.bossAnim === 'windup' || en.bossAnim === 'red_rush' || en.bossAnim === 'lunge')) {
        en.bossAnim = 'stagger';
        en.redRushTimer = 0;
        en.lungeOffset = -0.08;
        en.z = Math.max(0.24, en.z - 0.14);
        en.stunTimer = Math.max(en.stunTimer, 1.6);
        en.hitFlash = 0.25;
      }
    }
    state.projectiles = state.projectiles.filter((pr) => pr.z < 0.72);

    state.combo += 4;
    state.comboTimer = 3.5;
    state.perfectDodges++;
    if (state.stageStats) state.stageStats.perfectDodges = (state.stageStats.perfectDodges || 0) + 1;
    state.score += 500;
    p.score += 500;
    p.skillCharge = Math.min(100, p.skillCharge + 28);
    AudioEngine.sfxJustGuard();
    showMedal('⚡ 完美掩護 JUST GUARD！');
    addFloat(W * 0.5, H * 0.42, '⚡ 完美掩護 JUST GUARD！全彈補滿 +4連擊', '#38bdf8', 1.45);
    showRadio('⚡ 完美掩護反擊！免疫「' + (sourceName || '紅光攻擊') + '」並免費補滿彈匣！', 2.4);
  }

  // v12.5 Branching Paths (Left: Escape Room Puzzle / Right: Blood Fury 2x Merit)
  function triggerBranchChoice(opts) {
    const o = opts || {};
    rail.walking = false;
    rail.navLabel = '🔀 轉角分歧抉擇 (5s)';
    state.branchChoice = {
      timer: 5.0,
      maxTimer: 5.0,
      leftHp: 30, leftMaxHp: 30,
      rightHp: 30, rightMaxHp: 30,
      leftLabel: '← 左路：密室探索線', leftSub: '必進解謎房・拿套件＋補給',
      rightLabel: '右路 →：血路狂暴線', rightSub: '怪潮／追蹤者・雙倍軍功＋高階掉落',
      pendingAdvance: !!o.pendingAdvance
    };
    if (AudioEngine && AudioEngine.sfxKeycardBeep) AudioEngine.sfxKeycardBeep();
    showRadio('🔀 轉角分歧！5 秒內射擊【左路密室探索】或【右路血路狂暴】！', 3.4);
    if (typeof pushCombatFeed === 'function') {
      pushCombatFeed('🔀 轉角分歧牌出現！射擊左/右路線 (5s)', '#fde047');
    }
    updateHudDom(true);
  }

  function resolveBranchChoice(side) {
    const bc = state.branchChoice;
    if (!bc) return;
    state.branchChoice = null;
    const pendingAdvance = !!bc.pendingAdvance;
    if (pendingAdvance && state.segIdx < 1) {
      const st = getStageData();
      if (st && st.segments && st.segments.length > 1) {
        state.segIdx = 1;
        state.segKills = 0;
        const seg = st.segments[1];
        const baseQuota = settings.mode === 'campaign' ? seg.quota : (6 + state.stageIdx * 2);
        const isCoop2P = settings.players === 2 || isOnlineCoop();
        state.segQuota = isCoop2P ? Math.round(baseQuota * 3.2) : baseQuota;
      }
    }
    if (side === 'left') {
      state.routeLog.push('左路：密室探索線');
      addFloat(W * 0.35, H * 0.42, '← 選擇【密室探索線】進入封印房間！', '#34d399', 1.28);
      if (typeof pushCombatFeed === 'function') {
        pushCombatFeed('← 左路【密室探索線】解謎拿套件與補給！', '#34d399');
      }
      startReEscapePuzzle(null, true, { pendingAdvance: false });
    } else {
      state.routeLog.push('右路：血路狂暴線');
      state.stageDoubleMerit = true;
      metaData.merit = (metaData.merit || 0) + 100;
      saveMeta();
      if (typeof syncMeritLabels === 'function') syncMeritLabels();
      state.score += 1200;
      if (state.p1) state.p1.score += 1200;
      const g1 = grantRandomSecondaryAmmo(state.p1, 1, 2);
      if (settings.players === 2) grantRandomSecondaryAmmo(state.p2, 1, 2);
      clampPlayerSecondaryAmmo(state.p1);
      addFloat(W * 0.65, H * 0.42, '→ 【血路狂暴線】雙倍軍功＋100幣' + (g1 ? '·' + g1.name + '+' + g1.amt : ''), '#f43f5e', 1.3);
      if (typeof pushCombatFeed === 'function') {
        pushCombatFeed('→ 右路【血路狂暴線】雙倍軍功啟動！迎戰突襲！', '#f43f5e');
      }
      startRailWalk(1, '右轉突入血路狂暴線', 1.3);
      setTimeout(() => {
        if (state.phase !== 'playing') return;
        if (Math.random() < 0.5) {
          triggerStalkerDoorAmbush(true);
        } else {
          triggerHordeRampageEvent(true);
          if (state.hordeRampage) {
            state.hordeRampage.remaining = 28;
            state.hordeRampage.total = 28;
          }
        }
      }, 1350);
    }
    AudioEngine.sfxRescue();
    updateHudDom(true);
  }

  function spawnSupplyCrate() {
    const isRe = settings.campaign === 'raccoon';
    const types = [
      { kind: 'ammo',    label: isRe ? '9mm 彈藥箱' : '3D 軍火箱',  color: '#fbbf24', icon: '彈', spriteKey: 'item_ammo_crate', reKey: 're_puz_ammo_locker', reFallbackKey: RE_ITEM_MAP.ammo },
      { kind: 'hp',      label: isRe ? '急救噴霧'   : '3D 醫療箱',  color: '#34d399', icon: '+',  spriteKey: 'item_medkit',     reKey: isRe && Math.random() < 0.5 ? RE_ITEM_MAP.herb : RE_ITEM_MAP.hp },
      { kind: 'skill',   label: isRe ? '強化藥劑'   : '能量電池',   color: '#f472b6', icon: '⚡', spriteKey: 'item_energy_cell', reKey: RE_ITEM_MAP.skill },
      { kind: 'grenade', label: isRe ? '紅草爆燃劑' : '高爆破片雷', color: '#fb923c', icon: '💣', spriteKey: 'item_grenade_he', reKey: RE_ITEM_MAP.grenade },
      { kind: 'flash',   label: isRe ? '藍草解毒霧' : '戰術閃光彈', color: '#38bdf8', icon: '✦',  spriteKey: 'item_flashbang',  reKey: RE_ITEM_MAP.flash }
    ];
    let pick;
    const r = Math.random();
    if (state.hp < state.maxHp * 0.6 && r < 0.38) pick = types[1];
    else if (r < 0.36) pick = types[0];
    else if (r < 0.58) pick = types[2];
    else if (r < 0.80) pick = types[3];
    else pick = types[4];
    const side = Math.random() < 0.5 ? -1 : 1;
    state.crates.push({
      uid: nextUid++, kind: pick.kind, label: pick.label, color: pick.color,
      icon: pick.icon, spriteKey: pick.spriteKey, reKey: isRe ? pick.reKey : null,
      reFallbackKey: isRe ? (pick.reFallbackKey || null) : null,
      nx: side * (0.45 + Math.random() * 0.34), z: 0.44 + Math.random() * 0.32, life: 7.2
    });
  }

  // v12.5 Emergency Hostage Rescue Side-Quest (both SITE-19 and Raccoon Abyss)
  function spawnRescueEvent() {
    if (state.allies.length > 0 || state.bossEntity || rail.walking || state.branchChoice || (state.rePuzzle && state.rePuzzle.active)) return false;
    const isRe = settings.campaign === 'raccoon';
    const is999 = !isRe && Math.random() < 0.42;
    const side = Math.random() < 0.5 ? -1 : 1;
    const hostage = {
      uid: nextUid++,
      key: is999 ? 'u_scp999' : 'u_researcher',
      name: isRe ? (Math.random() < 0.5 ? '拉昆市民' : 'R.P.D. 傷員') : (is999 ? 'SCP-999' : '研究員'),
      heal: 15,
      nx: side * 0.28,
      dir: -side,
      z: 0.56,
      spd: 0.14,
      isHostage: true,
      timer: 4.0,
      maxTimer: 4.0,
      chaserUid: null
    };
    const chaserPool = isRe ? ['zmb_runner', 're_mob_hospital_patient', 're_bio_hound'] : ['e_infected', 'e_scp0492'];
    const chaserKey = chaserPool[Math.floor(Math.random() * chaserPool.length)];
    const chaser = spawnEnemy(chaserKey, hostage.nx + side * 0.22, 0.50);
    if (chaser) {
      chaser.hp = Math.min(115, Math.max(65, 70 + state.stageIdx * 6));
      chaser.maxHp = chaser.hp;
      chaser.displayHp = chaser.hp;
      chaser.spd = 0.04;
      chaser.isHostageChaser = true;
      chaser.hostageUid = hostage.uid;
      hostage.chaserUid = chaser.uid;
    }
    state.allies.push(hostage);
    showRadio('🆘 緊急求救！4 秒內擊斃追兵救下【' + hostage.name + '】，嚴禁誤傷！', 3.2);
    if (typeof pushCombatFeed === 'function') {
      pushCombatFeed('🆘 緊急人質救援！4秒內擊斃追兵（禁誤傷）', '#4ade80');
    }
    return true;
  }

  // ---------- 3-Slot Loadout Weapons (1 Class Primary + 2 Chosen Secondaries) & Dual Reload ----------
  function selectWeapon(p, wId, silent) {
    if (!WEAPONS[wId]) return;
    if (!WEAPONS[wId].isPrimary && p.ammo[wId] <= 0) {
      if (!silent) addFloat(W * 0.5, H * 0.72, WEAPONS[wId].name + '彈盡！擊殺菁英／史詩補充', '#fbbf24', 0.95);
      return;
    }
    if (!WEAPONS[wId].isPrimary) p.lastSecondary = wId;
    const changed = p.weapon !== wId;
    p.weapon = wId;
    if (changed && !silent) {
      const w = WEAPONS[wId];
      const rem = w.isPrimary ? (p.mgMag + '/' + p.maxMag) : (p.ammo[wId] + '發');
      addFloat(p.aimX || W * 0.5, Math.max(90, (p.aimY || H * 0.5) - 34), '⇄ ' + w.name + ' (' + rem + ')', w.color, 0.95);
    }
    updateHudDom(true);
  }

  function selectSlot(p, slotIdx) {
    const wId = p.loadout[slotIdx];
    if (wId) selectWeapon(p, wId, false);
  }

  function cycleWeapon(p, dir) {
    const list = p.loadout;
    const step = dir < 0 ? -1 : 1;
    const cur = Math.max(0, list.indexOf(p.weapon));
    for (let i = 1; i <= list.length; i++) {
      const next = list[(cur + step * i + list.length) % list.length];
      if (WEAPONS[next].isPrimary || p.ammo[next] > 0) { selectWeapon(p, next, false); return; }
    }
  }
  function cycleWeapon2P(p) { cycleWeapon(p, 1); }

  function quickToggleWeapon(p) {
    if (p.weapon !== p.primaryId) {
      selectWeapon(p, p.primaryId, false);
      return;
    }
    if (p.lastSecondary && p.loadout.includes(p.lastSecondary) && p.ammo[p.lastSecondary] > 0) {
      selectWeapon(p, p.lastSecondary, false);
      return;
    }
    for (let i = 1; i < p.loadout.length; i++) {
      const cand = p.loadout[i];
      if (p.ammo[cand] > 0) { selectWeapon(p, cand, false); return; }
    }
    addFloat(p.aimX || W * 0.5, Math.max(90, (p.aimY || H * 0.5) - 34), '副武器皆無彈藥！擊殺菁英補充', '#fbbf24', 0.95);
  }

  function startReload(p, isAuto) {
    if (state.phase !== 'playing' || p.reloading > 0) return;
    if (!isAuto && p.weapon !== p.primaryId && p.mgMag < p.maxMag) p.weapon = p.primaryId;
    if (p.mgMag >= p.maxMag) return;
    const speedBonus = isAuto ? 1.0 : 0.78;
    p.reloadMode = isAuto ? 'auto' : 'manual';
    const metaRel = Math.max(0.6, 1 - (metaData.lv.reload || 0) * 0.07);
    p.reloading = WEAPONS[p.primaryId].reload * p.op.reloadMult * speedBonus * metaRel * state.perks.reloadMult;
    AudioEngine.sfxReload();
    addFloat(
      p.id === 1 ? W * 0.26 : W * 0.74,
      H * 0.72,
      isAuto ? ('⚡ 自動裝填 ' + p.maxMag + ' 發...') : ('🔄 手動快裝 ' + p.maxMag + ' 發！'),
      isAuto ? '#fde047' : '#7dd3fc',
      0.95
    );
    updateHudDom(true);
  }

  function manualReload(p) { startReload(p, false); }

  function activateOperatorSkill(p) {
    if (state.phase !== 'playing' || p.skillCharge < 100) return;
    p.skillCharge = 0;
    AudioEngine.sfxSkill();
    triggerShake(9, 0.3);
    state.skillBannerSprite = p.op.skillSprite;
    state.skillBannerTimer = 1.3;

    if (p.op.id === 'mtf') {
      p.odTimer = 8.0; p.mgMag = p.maxMag; p.reloading = 0;
      addFloat(W * 0.5, H * 0.32, '🔥 九尾狐【超載光束】8秒無限 2 倍連射！', '#38bdf8', 1.35);
      showRadio('九尾狐隊長：高能超載啟動！', 2.4);
    } else if (p.op.id === 'heavy') {
      p.shieldTimer = 5.0; state.flashTimer = 0.36; state.projectiles = [];
      for (let i = 0; i < state.enemies.length; i++) {
        const e = state.enemies[i];
        e.hp -= e.isBoss ? 340 : 190;
        e.hitFlash = 0.25; e.stunTimer = Math.max(e.stunTimer, 1.5);
      }
      cleanupDeadEnemies(p);
      addFloat(W * 0.5, H * 0.32, '🛡 重裝火神【O5 機甲掃蕩】無敵護盾＋全場轟炸！', '#fb923c', 1.35);
      showRadio('重裝火神：O5 機甲火力支援到位！', 2.4);
    } else {
      AudioEngine.sfxAnchorHum();
      p.critTimer = 6.0; state.flashTimer = 0.34;
      for (let i = 0; i < state.enemies.length; i++) {
        const e = state.enemies[i];
        e.stunTimer = Math.max(e.stunTimer, e.isBoss ? 2.8 : 4.5);
        e.freezeTimer = Math.max(e.freezeTimer, 4.5);
        e.hitFlash = 0.25;
      }
      addFloat(W * 0.5, H * 0.32, '⚡ 幽靈狙擊【SRA 時停錨】全場定身＋必爆擊！', '#c084fc', 1.35);
      showRadio('幽靈狙擊手：全場定身，鎖定弱點靶心！', 2.4);
    }
    updateHudDom(true);
  }

  function tryScp500Revive() {
    if (state.hp > 0 || (metaData.lv.scp500_revive || 0) < 1 || state.scp500Used) return false;
    state.scp500Used = true;
    if (state.stageStats) state.stageStats.revivesUsed = (state.stageStats.revivesUsed || 0) + 1;
    state.hp = Math.max(1, Math.round(state.maxHp * 0.5));
    state.p1.shieldTimer = Math.max(state.p1.shieldTimer, 3.0);
    state.p2.shieldTimer = Math.max(state.p2.shieldTimer, 3.0);
    for (let i = 0; i < state.enemies.length; i++) {
      const en = state.enemies[i];
      if (!en.isBoss && en.z > 0.35) { en.z = Math.max(0.15, en.z - 0.35); en.stunTimer = Math.max(en.stunTimer, 2.5); }
    }
    state.projectiles = [];
    state.flashTimer = 0.35;
    triggerEdgePulse('#ef4444', 0.65);
    AudioEngine.sfxRescue();
    AudioEngine.sfxSkill();
    showMedal('💊 SCP-500 紅丸緊急復活！HP 回復 50%');
    showRadio('💊 SCP-500 緊急生效！已無敵復活並回復 50% 血量！', 3.0);
    addFloat(W * 0.5, H * 0.44, '💊 SCP-500 紅丸復活！+50% HP', '#4ade80', 1.45);
    updateHudDom(true);
    return true;
  }

  function openContinueModal() {
    if (state.phase === 'continue' || state.phase === 'gameover' || state.phase === 'victory') return;
    const cost = REVIVE_COSTS[Math.min(state.reviveCount || 0, REVIVE_COSTS.length - 1)];
    state.phase = 'continue';
    state.continueTimer = 10.0;
    state.continueLastSec = 10;
    activePointers.clear();
    if (state.p1) state.p1.firing = false;
    if (state.p2) state.p2.firing = false;
    if (dom.continueTimerNum) dom.continueTimerNum.textContent = '10';
    if (dom.continueCoinBal) dom.continueCoinBal.textContent = '🪙 持有遊戲幣：' + (metaData.merit || 0);
    if (dom.continueCostTxt) dom.continueCostTxt.textContent = '本次費用：' + cost;
    if (dom.continueReviveBtn) {
      const canAfford = (metaData.merit || 0) >= cost;
      dom.continueReviveBtn.textContent = '🪙 花費 ' + cost + ' 幣滿血復活';
      dom.continueReviveBtn.disabled = !canAfford;
      dom.continueReviveBtn.style.opacity = canAfford ? '1' : '0.45';
    }
    if (dom.continueModal) dom.continueModal.classList.remove('hidden');
    if (AudioEngine.sfxKeypadBeep) AudioEngine.sfxKeypadBeep();
    updateHudDom(true);
  }

  function confirmCoinRevive() {
    if (state.phase !== 'continue') return;
    const cost = REVIVE_COSTS[Math.min(state.reviveCount || 0, REVIVE_COSTS.length - 1)];
    if ((metaData.merit || 0) < cost) {
      addFloat(W * 0.5, H * 0.5, '遊戲幣不足！需要 ' + cost + ' 幣', '#f87171', 1.2);
      return;
    }
    metaData.merit = Math.max(0, (metaData.merit || 0) - cost);
    saveMeta();
    if (typeof syncMeritLabels === 'function') syncMeritLabels();
    state.reviveCount = (state.reviveCount || 0) + 1;
    if (state.stageStats) state.stageStats.revivesUsed = (state.stageStats.revivesUsed || 0) + 1;
    state.hp = state.maxHp;
    const refillRevive = (pl) => {
      if (!pl) return;
      pl.mgMag = pl.maxMag;
      pl.reloading = 0;
      pl.shieldTimer = 3.0;
      pl.loadout.slice(1).forEach((sw) => {
        if (WEAPONS[sw] && !WEAPONS[sw].isPrimary) {
          const cap = getSecondaryAmmoCap(sw);
          const add = settings.campaign === 'raccoon' ? 1 : 2;
          pl.ammo[sw] = Math.min(cap, (pl.ammo[sw] || 0) + add);
        }
      });
    };
    refillRevive(state.p1);
    if (settings.players === 2) refillRevive(state.p2);
    state.projectiles = [];
    for (let i = state.enemies.length - 1; i >= 0; i--) {
      const en = state.enemies[i];
      if (!en.isBoss && en.z >= 0.45) {
        addParticles(project(en.nx, en.z, -50).x, project(en.nx, en.z, -50).y, '#38bdf8', 10);
        state.enemies.splice(i, 1);
      } else {
        if (!en.isBoss) en.z = Math.max(0.18, en.z - 0.35);
        en.stunTimer = Math.max(en.stunTimer || 0, 2.8);
        en.redRushTimer = 0;
        en.hitFlash = 0.35;
      }
    }
    if (dom.continueModal) dom.continueModal.classList.add('hidden');
    state.phase = 'playing';
    state.continueTimer = 0;
    state.flashTimer = 0.45;
    addShockwave(W * 0.5, H * 0.5, Math.min(W, H) * 0.65, '#38bdf8', 0.7, 12);
    triggerEdgePulse('#38bdf8', 0.65, 'electric');
    triggerShake(14, 0.45);
    if (AudioEngine.sfxDualOverdrive) AudioEngine.sfxDualOverdrive();
    else AudioEngine.sfxSkill();
    showRadio('⚡ 投幣復活成功！滿血＋3 秒無敵震退清場！', 3.0);
    addFloat(W * 0.5, H * 0.4, '⚡ 復活清場！無敵 3s', '#38bdf8', 1.4);
    updateHudDom(true);
  }

  function giveUpContinue() {
    if (dom.continueModal) dom.continueModal.classList.add('hidden');
    state.continueTimer = 0;
    endGame(false);
  }

  function damagePlayer(amount, sourceName, isSlash) {
    if (settings.godMode || state.phase !== 'playing') return;
    if (state.p1.shieldTimer > 0 || state.p2.shieldTimer > 0) {
      pushCombatFeed('🛡 護盾格擋 ' + (sourceName || ''), '#38bdf8');
      return;
    }
    if (state.p1.justGuardInvuln > 0 || state.p2.justGuardInvuln > 0) {
      return;
    }
    const jgPlayer = state.p1.justGuardWindow > 0 ? state.p1 : (state.p2.justGuardWindow > 0 ? state.p2 : null);
    if (jgPlayer) {
      triggerJustGuard(jgPlayer, sourceName);
      updateHudDom(true);
      return;
    }
    if (amount > 0 && (state.hitInvulnTimer || 0) > 0) return;
    if (amount > 0 && (state.herbDmgReduceTimer || 0) > 0) {
      amount = Math.max(1, Math.round(amount * 0.5));
      pushCombatFeed('🌿 草藥減傷 50% (-' + amount + ' HP)', '#4ade80');
    }
    if (state.p1.dodgeTimer > 0 || state.p2.dodgeTimer > 0) {
      const reduced = Math.max(1, Math.round(amount * 0.30));
      state.hp = Math.max(0, state.hp - reduced);
      state.hurtFlash = 0.18;
      state.hitInvulnTimer = 0.30;
      AudioEngine.sfxReload();
      pushCombatFeed('🛡 掩護減傷 -' + reduced + ' HP', '#34d399');
      if (state.hp <= 0) {
        if (tryScp500Revive()) return;
        openContinueModal();
      }
      updateHudDom(true);
      return;
    }
    state.hp = Math.max(0, state.hp - amount);
    state.hitInvulnTimer = 0.45;
    state.combo = 0; state.comboTimer = 0;
    state.hurtFlash = 0.42;
    if (isSlash) state.slashFxTimer = 0.45;
    triggerEdgePulse('#dc2626', 0.48, 'blood');
    if (settings.campaign === 'raccoon') {
      if (typeof ThreeEngine !== 'undefined' && ThreeEngine.triggerFlashlightFlicker) {
        ThreeEngine.triggerFlashlightFlicker(0.85);
      }
      state.flashlightFlickerTimer = Math.max(state.flashlightFlickerTimer || 0, 0.85);
    }
    AudioEngine.sfxHurt();
    triggerShake(isSlash ? 16 : 11, isSlash ? 0.38 : 0.28);
    addFloat(W * 0.5, H * 0.5, (sourceName ? sourceName + ' 重擊! ' : '') + '-' + amount + ' HP', '#fb7185', 1.25);
    if (state.hp <= 0) {
      if (tryScp500Revive()) return;
      openContinueModal();
    }
    updateHudDom(true);
  }

  function getEnemyBox(e) {
    const zEff = e.isBoss ? Math.min(1.05, e.z + e.lungeOffset) : e.z;
    const pos = project(e.nx, zEff, 0);
    const windupBoost = (e.isBoss && e.bossAnim === 'windup') ? (1 + 0.08 * Math.sin(state.elapsed * 16)) : 1.0;
    const baseH = Math.min(W, H) * 0.30 * e.size * pos.scale * windupBoost;
    const baseW = baseH * 0.78;
    return { cx: pos.x, bottomY: pos.y, x: pos.x - baseW * 0.5, y: pos.y - baseH, w: baseW, h: baseH, scale: pos.scale };
  }

  // Foreground Operator Position (Fix #5: Lower stance + automatic turn lean)
  function getOperatorPos(p) {
    const aimShift = ((p.aimX / W) - 0.5) * 34;
    const turnShift = rail.vanishOffset * W * 0.22;
    const isPortrait = H > W;
    const baseX = settings.players === 2 ? (p.id === 1 ? W * 0.22 : W * 0.78) : (isPortrait ? W * 0.30 : W * 0.21);
    const deckClearance = isPortrait ? Math.max(118, H * 0.145) : Math.max(92, H * 0.13);
    const runBob = rail.walking ? Math.abs(Math.sin(rail.stepClock * 8.5)) * 11 : Math.sin(state.elapsed * 2.2) * 3;
    return { x: baseX + aimShift * 0.45 + turnShift, y: H - deckClearance - runBob + p.recoil * 8 };
  }

  // ---------- Firing Logic ----------
  function fireShot(x, y, player) {
    if (state.phase !== 'playing') return;
    AudioEngine.init();
    player.aimX = x; player.aimY = y;
    if (player.reloading > 0) return;
    if (state.rePuzzle && state.rePuzzle.active && hitRePuzzleTarget(x, y, player)) {
      player.fireCd = 0.16;
      return;
    }

    const isOd = player.odTimer > 0;
    const wId = player.weapon;
    const w = WEAPONS[wId];

    if (w.isPrimary) {
      if (!isOd && player.mgMag <= 0) {
        startReload(player, true);
        return;
      }
      if (!isOd) {
        player.mgMag--;
        if (player.mgMag <= 0) startReload(player, true);
      }
    } else {
      if (player.ammo[wId] <= 0) {
        player.weapon = player.primaryId;
        updateHudDom(true);
        return;
      }
      if (!isOd) {
        player.ammo[wId]--;
        if (player.ammo[wId] <= 0) {
          player.weapon = player.primaryId;
          addFloat(x, Math.max(84, y - 30), w.name + '彈盡 → 自動切回主武器', '#38bdf8', 1.0);
        }
      }
    }

    state.shotsFired++;
    if (state.stageStats) state.stageStats.shotsFired = (state.stageStats.shotsFired || 0) + 1;
    player.recentFireTimer = 0.30;
    player.fireCd = isOd ? 0.08 : w.fireRate;
    player.recoil = 1.0;
    player.muzzleTimer = 0.06;
    player.gunVib = (wId === 'rpg' || wId === 'sg' || wId === 'magnum') ? 1.38 : ((wId === 'rail' || wId === 'p_autosg' || isOd) ? 1.12 : 0.88);
    player.gunVibSeed = Math.random() * 100;
    AudioEngine.sfxShoot(wId, isOd);
    if (typeof ThreeEngine !== 'undefined' && ThreeEngine.ready) {
      ThreeEngine.triggerMuzzleFlash(isOd ? '#f472b6' : w.color, x, y);
    }
    const rayHit = (typeof ThreeEngine !== 'undefined' && ThreeEngine.ready) ? ThreeEngine.raycastAt(x, y) : null;

    let muzzleX, muzzleY;
    if (settings.viewMode === 'fp') {
      const aimOffsetX = ((player.aimX / W) - 0.5) * 56;
      muzzleX = (settings.players === 2 ? (player.id === 1 ? W * 0.38 : W * 0.72) : W * 0.56) + aimOffsetX;
      muzzleY = H - (H > W ? 185 : 152);
    } else {
      const opPos = getOperatorPos(player);
      muzzleX = opPos.x + (player.id === 1 ? 24 : -24);
      muzzleY = opPos.y - 62;
    }
    const bColor = isOd ? '#f472b6' : w.color;
    const beamWidenMul = 1 + (metaData.lv.beam_widen || 0) * 0.22;
    const laserLv = settings.campaign === 'raccoon' ? getReWeaponModLv('laser_sight') : 0;
    const barrelLv = settings.campaign === 'raccoon' ? getReWeaponModLv('long_barrel') : 0;
    const apHollowLv = settings.campaign === 'raccoon' ? getReWeaponModLv('ap_hollow') : 0;
    const beamPadMul = (1 + (metaData.lv.beam_widen || 0) * 0.14) * (1 + laserLv * 0.12);
    const execMult = 1 + (metaData.lv.headshot_exec || 0) * 0.15;
    const reModDmgMult = 1 + barrelLv * 0.20;
    const reModHsBonus = laserLv * 0.30;
    const reModBreakMult = 1 + apHollowLv * 0.35;
    const reModArmorMult = 1 + apHollowLv * 0.25;

    if (state.beams.length >= 20) state.beams.shift();
    state.beams.push({
      x1: muzzleX, y1: muzzleY, x2: x, y2: y, color: bColor,
      width: Math.round((isOd ? 18 : (w.fpStyle === 'rpg' ? 20 : w.fpStyle === 'flame' ? 26 : w.fpStyle === 'rail' ? 16 : w.fpStyle === 'sg' ? 13 : 8)) * beamWidenMul),
      ringR: w.radius, life: wId === 'rpg' ? 0.26 : 0.13, maxLife: wId === 'rpg' ? 0.26 : 0.13, wpn: wId
    });
    if (w.fpStyle === 'mg' || w.fpStyle === 'sg' || w.fpStyle === 'rifle' || w.fpStyle === 'magnum') {
      spawnShellCasing(muzzleX + 18, muzzleY + 20, w.fpStyle === 'sg' ? '#ef4444' : '#facc15');
    }
    if (wId === 'rpg' || wId === 'cryo' || wId === 'rail' || isOd) {
      addShockwave(x, y, w.radius * (wId === 'rpg' ? 1.35 : 1.05), bColor, wId === 'rpg' ? 0.42 : 0.26, wId === 'rpg' ? 9 : 5);
      if (wId === 'rpg') {
        addShockwave(x, y, w.radius * 0.78, '#fde047', 0.30, 6);
        spawnVfxSprite('vfx_fire_explosion', x, y, 210, 0.38, 0.9);
      }
    }
    if (isOnlineHost() && net.pendingBeams.length < 12) { const _lb = state.beams[state.beams.length - 1]; net.pendingBeams.push([+(_lb.x1 / Math.max(1, W)).toFixed(3), +(_lb.y1 / Math.max(1, H)).toFixed(3), +(_lb.x2 / Math.max(1, W)).toFixed(3), +(_lb.y2 / Math.max(1, H)).toFixed(3), _lb.color, _lb.width, _lb.ringR, _lb.wpn]); }
    // v8.6 Gun-only vibration on firing (ZERO full-screen camera shake when shooting!)

    const rePrimaryMult = (settings.campaign === 'raccoon' && w.isPrimary && String(wId || w.id || '').indexOf('re_p_') !== 0) ? 0.60 : 1.0;
    const dmgMult = (isOd ? 2.0 : 1.0) * state.perks.dmgMult * rePrimaryMult * reModDmgMult;
    const isAoE = !!w.aoe;
    let hitAny = false;

    // 1. Boss Projectiles
    for (let i = state.projectiles.length - 1; i >= 0; i--) {
      const pr = state.projectiles[i];
      const pos = project(pr.nx, pr.z, -48);
      if (Math.hypot(x - pos.x, y - pos.y) <= 44 * pos.scale + w.radius * 0.5) {
        pr.hp -= Math.round(w.dmg * dmgMult * 1.35);
        pr.hitFlash = 0.12; player.hitPulse = 1.0; hitAny = true;
        addParticles(x, y, pr.color, 7);
        if (pr.hp <= 0) {
          state.intercepts++; state.score += 500; player.score += 500;
          player.skillCharge = Math.min(100, player.skillCharge + 18);
          AudioEngine.sfxBreak();
          addParticles(pos.x, pos.y, '#fde047', 14);
          if (pr.rewardAmmo && Math.random() < 0.45) {
            const gain = grantRandomSecondaryAmmo(player, 1, 1);
            addFloat(pos.x, pos.y - 16, gain ? ('★ 攔截 +500 · ' + gain.name + '+' + gain.amt) : '★ 攔截反擊 +500!', '#fde047', 1.25);
          } else {
            addFloat(pos.x, pos.y - 16, '★ 攔截破壞 +500!', '#fde047', 1.25);
          }
          state.projectiles.splice(i, 1);
        }
        if (!isAoE) { state.shotsHit++; if (state.stageStats) state.stageStats.shotsHit = (state.stageStats.shotsHit || 0) + 1; updateHudDom(false); return; }
      }
    }

    // 2. Supply Crates
    for (let i = state.crates.length - 1; i >= 0; i--) {
      const c = state.crates[i];
      const pos = project(c.nx, c.z, -24);
      if (Math.hypot(x - pos.x, y - pos.y) <= 38 * pos.scale + w.radius * 0.35) {
        if (c.kind === 'ammo') {
          const g1 = grantRandomSecondaryAmmo(state.p1, 1, 2);
          if (settings.players === 2) grantRandomSecondaryAmmo(state.p2, 1, 2);
          let herbNote = '';
          if (settings.campaign === 'raccoon' && state.hp < state.maxHp * 0.8) {
            state.hp = Math.min(state.maxHp, state.hp + 4);
            herbNote = ' 🌿+4HP';
          }
          pushCombatFeed((g1 ? ('彈藥箱！' + g1.name + ' +' + g1.amt) : '彈藥箱！主武已滿') + herbNote, '#fbbf24');
          if (settings.campaign === 'raccoon' && Math.random() < 0.45) {
            grantRandomReWeaponMod('金光軍火箱');
          }
        } else if (c.kind === 'hp') {
          const hpGain = settings.campaign === 'raccoon' ? 16 : 28;
          state.hp = Math.min(state.maxHp, state.hp + hpGain);
          if (settings.campaign === 'raccoon' && AudioEngine.sfxReHerbHeal) AudioEngine.sfxReHerbHeal();
          pushCombatFeed((settings.campaign === 'raccoon' ? `草藥／噴霧 +${hpGain} HP` : `醫療箱 +${hpGain} HP`), '#34d399');
        } else if (c.kind === 'grenade') {
          state.flashTimer = 0.22; triggerShake(12, 0.28); AudioEngine.sfxBreak();
          spawnVfxSprite('vfx_fire_explosion', pos.x, pos.y, 260, 0.44, 0.8);
          pushCombatFeed('💣 高爆手雷全場轟炸！', '#fb923c');
          for (let j = 0; j < state.enemies.length; j++) {
            const en = state.enemies[j];
            en.hp -= en.isBoss ? 190 : 145;
            en.burnTimer = Math.max(en.burnTimer, 3.5);
            en.hitFlash = 0.2;
            if (!en.isBoss) en.z = Math.max(0.06, en.z - 0.14);
          }
          cleanupDeadEnemies(player);
        } else if (c.kind === 'flash') {
          state.flashTimer = 0.34; AudioEngine.sfxSkill();
          spawnVfxSprite('vfx_rail_beam', pos.x, pos.y, 240, 0.36, 2.2);
          addFloat(pos.x, pos.y - 16, '✦ 戰術閃光！全場致盲＋斷招！', '#38bdf8', 1.32);
          for (let j = 0; j < state.enemies.length; j++) {
            const en = state.enemies[j];
            if (!en.isBoss) { en.stunTimer = Math.max(en.stunTimer, 3.0); en.chargeRing = null; }
            else { en.stunTimer = Math.max(en.stunTimer, 1.0); }
          }
        } else {
          player.skillCharge = Math.min(100, player.skillCharge + 48);
          addFloat(pos.x, pos.y - 12, '能量電池 +48%！', '#f472b6', 1.15);
        }
        AudioEngine.sfxRescue(); addParticles(pos.x, pos.y, c.color, 12);
        state.crates.splice(i, 1); state.shotsHit++; if (state.stageStats) state.stageStats.shotsHit = (state.stageStats.shotsHit || 0) + 1; updateHudDom(true); return;
      }
    }

    // 2b. Branching Path Gate Choice Targets (Fix #2)
    if (state.branchChoice) {
      const bc = state.branchChoice;
      const lx = W * 0.28, rx = W * 0.72, gy = H * 0.44;
      if ((rayHit && rayHit.data && rayHit.data.type === 'branch' && rayHit.data.side === 'left') || Math.hypot(x - lx, y - gy) <= 84) {
        bc.leftHp -= Math.round(w.dmg * dmgMult);
        addParticles(x, y, '#34d399', 8); player.hitPulse = 1.0; player.hitMarkerTimer = 0.14; player.hitMarkerCol = '#34d399';
        if (bc.leftHp <= 0) resolveBranchChoice('left');
        state.shotsHit++; if (state.stageStats) state.stageStats.shotsHit = (state.stageStats.shotsHit || 0) + 1; return;
      }
      if ((rayHit && rayHit.data && rayHit.data.type === 'branch' && rayHit.data.side === 'right') || Math.hypot(x - rx, y - gy) <= 84) {
        bc.rightHp -= Math.round(w.dmg * dmgMult);
        addParticles(x, y, '#fde047', 8); player.hitPulse = 1.0; player.hitMarkerTimer = 0.14; player.hitMarkerCol = '#fde047';
        if (bc.rightHp <= 0) resolveBranchChoice('right');
        state.shotsHit++; if (state.stageStats) state.stageStats.shotsHit = (state.stageStats.shotsHit || 0) + 1; return;
      }
    }

    // 2c. Environmental Explosive Barrels (Fix #1)
    for (let i = state.barrels.length - 1; i >= 0; i--) {
      const br = state.barrels[i];
      const pos = project(br.nx, br.z, 0);
      const bh = Math.min(W, H) * 0.17 * pos.scale, bw = bh * 0.78;
      const rayBarrel = rayHit && rayHit.data && rayHit.data.type === 'barrel' && rayHit.data.uid === br.uid;
      if (rayBarrel || (x >= pos.x - bw * 0.65 && x <= pos.x + bw * 0.65 && y >= pos.y - bh * 1.1 && y <= pos.y + 10)) {
        br.hp -= Math.round(w.dmg * dmgMult);
        br.hitFlash = 0.12; player.hitPulse = 1.0; player.hitMarkerTimer = 0.16; player.hitMarkerCol = '#f97316';
        addParticles(pos.x, pos.y - bh * 0.5, '#f97316', 10);
        if (br.hp <= 0) {
          state.barrels.splice(i, 1);
          state.flashTimer = 0.28; state.hitstopTimer = 0.04;
          triggerShake(14, 0.34); AudioEngine.sfxBreak();
          addParticles(pos.x, pos.y - bh * 0.5, '#fb923c', 26);
          const isCryoBarrel = br.kind === 'cryo';
          if (typeof ThreeEngine !== 'undefined' && ThreeEngine.ready) {
            ThreeEngine.spawnBurst3D(br.nx, br.z, 1.1, isCryoBarrel ? '#38bdf8' : '#fb923c', 28, 7.5);
            if (ThreeEngine.spawnVfx3D) {
              ThreeEngine.spawnVfx3D(
                isCryoBarrel ? 'vfx_s19_cryo_mist' : 'vfx_s19_barrel_blast',
                br.nx, br.z, 1.35, 4.6, 0.72, isCryoBarrel ? '#38bdf8' : '#fb923c'
              );
            }
          }
          spawnVfxSprite('vfx_fire_explosion', pos.x, pos.y - bh * 0.45, 250 * pos.scale, 0.45, 0.6);
          const flameBoost = (w.burn || w.blast) ? (1.55 + state.perks.synergyBonus * 0.5) : 1.0;
          if (flameBoost > 1.0) state.synergyTriggers++;
          pushCombatFeed(flameBoost > 1.0 ? '🔥💥 烈焰連鎖爆燃！' : '💥 高爆燃料桶引爆！', '#fb923c');
          const isHorde = !!(state.hordeRampage && state.hordeRampage.active) || state.enemies.length >= 6;
          let blastKills = 0;
          for (let j = 0; j < state.enemies.length; j++) {
            const en = state.enemies[j];
            const wasAlive = en.hp > 0;
            let bDmg = Math.round((en.isBoss ? 220 : 155) * flameBoost);
            if (isHorde && !en.isBoss) {
              bDmg = Math.min(bDmg, Math.round(en.maxHp * 0.65));
            }
            en.hp -= bDmg;
            en.burnTimer = Math.max(en.burnTimer, flameBoost > 1.0 ? 5.0 : 3.0);
            en.hitFlash = 0.22;
            if (!en.isBoss) en.z = Math.max(0.06, en.z - 0.14);
            if (isHorde && en.hp > 0 && !en.raged) {
              en.raged = true;
              en.spd *= 1.12;
            }
            if (wasAlive && en.hp <= 0) blastKills++;
          }
          if (blastKills >= 2) {
            state.barrelKills += blastKills;
            state.score += 400; player.score += 400;
            showMedal('💥 連鎖爆破 ' + blastKills + ' 隻 +400！');
          }
          cleanupDeadEnemies(player);
        }
        state.shotsHit++; if (state.stageStats) state.stageStats.shotsHit = (state.stageStats.shotsHit || 0) + 1; updateHudDom(true); return;
      }
    }

    // 2d. Interactive Tactical Traps (hanging_crate cable & tesla_gate switch)
    if (state.traps && state.traps.length > 0) {
      for (let i = state.traps.length - 1; i >= 0; i--) {
        const tr = state.traps[i];
        if (tr.state !== 'armed') continue;
        const rayTrap = rayHit && rayHit.data && rayHit.data.type === 'trap' && rayHit.data.uid === tr.uid;
        let hit2d = false;
        const targetPos = tr.kind === 'hanging_crate'
          ? ((typeof ThreeEngine !== 'undefined' && ThreeEngine.ready) ? ThreeEngine.projectToScreen(tr.nx, tr.z, -(tr.y + 1.45) / 0.012) : project(tr.nx, tr.z, -180))
          : ((typeof ThreeEngine !== 'undefined' && ThreeEngine.ready) ? ThreeEngine.projectToScreen((tr.switchSide || 1) * 0.78, tr.z, -2.65 / 0.012) : project((tr.switchSide || 1) * 0.78, tr.z, -135));
        if (targetPos && Math.hypot(x - targetPos.x, y - targetPos.y) <= (tr.kind === 'hanging_crate' ? 68 : 74) * Math.max(0.75, targetPos.scale || 1)) {
          hit2d = true;
        }
        if (rayTrap || hit2d) {
          tr.hp -= Math.round(w.dmg * dmgMult);
          tr.hitFlash = 0.14;
          player.hitPulse = 1.0; player.hitMarkerTimer = 0.16; player.hitMarkerCol = tr.kind === 'hanging_crate' ? '#f43f5e' : '#38bdf8';
          if (typeof ThreeEngine !== 'undefined' && ThreeEngine.spawnImpactSparks3D) {
            ThreeEngine.spawnImpactSparks3D(
              { nx: tr.kind === 'hanging_crate' ? tr.nx : (tr.switchSide || 1) * 0.78, z: tr.z, yMeters: tr.kind === 'hanging_crate' ? tr.y + 1.4 : 2.65 },
              'spark',
              tr.kind === 'hanging_crate' ? '#f43f5e' : '#38bdf8'
            );
          }
          addParticles(x, y, tr.kind === 'hanging_crate' ? '#f43f5e' : '#38bdf8', 10);
          if (tr.hp <= 0) {
            tr.ownerPlayer = player;
            if (tr.kind === 'hanging_crate') {
              tr.state = 'falling';
              tr.vy = -4.0;
              AudioEngine.sfxShieldBreak();
              pushCombatFeed('✂️ 吊索切斷！貨櫃墜落！', '#fde047');
            } else {
              tr.state = 'active';
              tr.activeTimer = 3.0;
              tr.tickTimer = 0;
              AudioEngine.sfxTeslaArc();
              triggerEdgePulse('#38bdf8', 0.45);
              pushCombatFeed('⚡ 高壓電網啟動！3 秒連鎖感電', '#38bdf8');
              showMedal('⚡ 高壓電網啟動！');
            }
          }
          state.shotsHit++; if (state.stageStats) state.stageStats.shotsHit = (state.stageStats.shotsHit || 0) + 1; updateHudDom(true); return;
        }
      }
    }

    // 3. Friendly Fire
    for (let i = state.allies.length - 1; i >= 0; i--) {
      const a = state.allies[i];
      const pos = project(a.nx, a.z, 0);
      const ah = Math.min(W, H) * 0.24 * pos.scale, aw = ah * 0.72;
      if (x >= pos.x - aw * 0.42 && x <= pos.x + aw * 0.42 && y >= pos.y - ah * 0.9 && y <= pos.y) {
        AudioEngine.sfxFriendlyFire(); addParticles(x, y, '#f43f5e', 10);
        if (a.isHostage) {
          for (let j = 0; j < state.enemies.length; j++) {
            const en = state.enemies[j];
            if (en.hostageUid === a.uid) en.isHostageChaser = false;
          }
          pushCombatFeed('⚠ 誤傷人質！救援失敗 -10HP', '#f43f5e');
        }
        state.score = Math.max(0, state.score - 300); player.score = Math.max(0, player.score - 300);
        damagePlayer(10, '誤射' + a.name, false);
        state.allies.splice(i, 1); updateHudDom(true); return;
      }
    }

    // 4. Enemies & Giant Boss Weakpoint Bullseyes!
    const sorted = state.enemies.slice().sort((a, b) => b.z - a.z);
    for (let i = 0; i < sorted.length; i++) {
      const e = sorted[i];
      if (e.hp <= 0) continue;
      const box = getEnemyBox(e);

      // 4a. Giant Boss Multi-Bullseye Weakpoint Check!
      if (e.isBoss && e.bullseyes.length > 0) {
        let hitBullseye = false;
        for (let bIdx = e.bullseyes.length - 1; bIdx >= 0; bIdx--) {
          const be = e.bullseyes[bIdx];
          const rx = box.cx + be.offX * box.w;
          const ry = box.y + box.h * (0.44 + be.offY);
          const rr = Math.max(36, box.w * 0.16) + w.radius * 0.45;
          const rayBull = rayHit && rayHit.data && rayHit.data.type === 'bullseye' && rayHit.data.uid === e.uid && rayHit.data.bullIdx === bIdx;
          if (rayBull || Math.hypot(x - rx, y - ry) <= rr) {
            const sniperBoost = player.op.id === 'sniper' ? 1.3 : 1.0;
            const magBoost = w.magnumCrit || 1.0;
            const critDmg = Math.round(w.dmg * dmgMult * (2.5 + state.perks.hsBonus + reModHsBonus) * sniperBoost * magBoost * execMult);
            spawnVfxSprite('vfx_crit_slash', x, y, 125, 0.26, 2.0);
            if (typeof ThreeEngine !== 'undefined' && ThreeEngine.spawnImpactSparks3D) {
              ThreeEngine.spawnImpactSparks3D((rayHit && rayHit.point) ? rayHit.point : { nx: e.nx, z: e.z, yMeters: 2.8 }, 'spark', apHollowLv > 0 ? '#ff5a1f' : '#fde047');
            }
            be.hp -= Math.round(critDmg * reModArmorMult);
            e.hp -= critDmg;
            e.hitFlash = 0.14;
            player.hitPulse = 1.0; player.hitMarkerTimer = 0.18; player.hitMarkerCol = apHollowLv > 0 ? '#fb923c' : '#fde047';
            state.hitstopTimer = Math.max(state.hitstopTimer, 0.035);
            player.skillCharge = Math.min(100, player.skillCharge + 6);
            AudioEngine.sfxBullseye();
            addParticles(x, y, apHollowLv > 0 ? '#ff5a1f' : '#fde047', apHollowLv > 0 ? 14 : 10);
            addFloat(x, y - 16, '◎ 靶心暴擊 -' + critDmg + '!', '#fde047', 1.25);
            hitBullseye = true;
            hitAny = true;

            if (be.hp <= 0) {
              e.bullseyes.splice(bIdx, 1);
              state.bullseyeBreaks++;
              if (state.stageStats) state.stageStats.headshots = (state.stageStats.headshots || 0) + 1;
              AudioEngine.sfxBreak();
              addParticles(rx, ry, '#f43f5e', 16);
              if (e.bullseyes.length === 0) {
                // All bullseyes shattered -> Dramatic Boss BREAK Stagger!
                const breakDmg = Math.max(280, Math.round(e.maxHp * 0.09));
                e.bossAnim = 'stagger';
                e.animTimer = 3.2;
                e.stunTimer = 3.2;
                e.lungeOffset = -0.06;
                e.hp -= breakDmg;
                state.hitstopTimer = Math.max(state.hitstopTimer, 0.058);
                state.score += 1000; player.score += 1000;
                player.skillCharge = Math.min(100, player.skillCharge + 25);
                const bossGain = grantRandomSecondaryAmmo(player, 1, 2);
                triggerShake(12, 0.32);
                addFloat(box.cx, box.y + box.h * 0.25, bossGain ? ('★ BREAK! -' + breakDmg + ' · ' + bossGain.name + '+' + bossGain.amt) : ('★ BREAK! 破防 -' + breakDmg + '!'), '#fde047', 1.5);
                if (!e.partBroken) triggerBossPartBreak(e);
                else showRadio('漂亮！打爆魔王紅光靶心破防！', 2.6);
              }
            }
            if (!isAoE && !w.pierce && !isOd) break;
          }
        }
        if (hitBullseye && !isAoE && !w.pierce && !isOd) break;
      }

      // 4a-2. Active Counter-Attacking Elite / Epic Interrupt Weakpoint Ring!
      if (!e.isBoss && e.chargeRing) {
        const cr = e.chargeRing;
        const rx = box.cx;
        const ry = box.y + box.h * 0.36;
        const rr = Math.max(30, box.w * 0.28) + w.radius * 0.42;
        if (Math.hypot(x - rx, y - ry) <= rr) {
          const critDmg = Math.round(w.dmg * dmgMult * 2.2 * execMult * reModBreakMult);
          cr.hp -= Math.round(critDmg * reModArmorMult);
          e.hp -= critDmg;
          e.hitFlash = 0.14;
          player.hitPulse = 1.0; player.hitMarkerTimer = 0.18; player.hitMarkerCol = apHollowLv > 0 ? '#fb923c' : '#fde047';
          AudioEngine.sfxBullseye();
          addParticles(rx, ry, apHollowLv > 0 ? '#ff5a1f' : '#fde047', apHollowLv > 0 ? 12 : 8);
          addFloat(rx, ry - 14, '⚡ 打斷弱點 -' + critDmg, '#fde047', 1.15);
          hitAny = true;
          if (cr.hp <= 0) {
            const wasTp = cr.kind === 'teleport';
            e.chargeRing = null;
            e.stunTimer = wasTp ? 2.2 : 2.5;
            e.z = Math.max(0.12, e.z - (wasTp ? 0.14 : 0.20));
            e.hp -= wasTp ? 130 : 185;
            state.hitstopTimer = Math.max(state.hitstopTimer, 0.052);
            state.eliteBreaks++;
            state.score += 450; player.score += 450;
            player.skillCharge = Math.min(100, player.skillCharge + 14);
            const eliteHeal = settings.campaign === 'raccoon' ? 4 : 8;
            state.hp = Math.min(state.maxHp, state.hp + eliteHeal);
            const ringGain = (Math.random() < 0.42) ? grantRandomSecondaryAmmo(player, 1, 2) : null;
            AudioEngine.sfxBreak();
            addParticles(rx, ry, wasTp ? '#c084fc' : '#34d399', 16);
            const ammoTag = ringGain ? (' · ' + ringGain.name + '+' + ringGain.amt) : '';
            pushCombatFeed((wasTp ? `⚡ 瞬移打斷！+${eliteHeal}HP` : `💥 衝鋒倒地！+${eliteHeal}HP`) + ammoTag, wasTp ? '#e879f9' : '#34d399');
          }
          if (!isAoE && !w.pierce && !isOd) break;
        }
      }

      // 4a-3. v12.4 Classic Light-Gun Face-Lunge Weakpoint Interrupt!
      if (!e.isBoss && e.lungeState) {
        const ls = e.lungeState;
        const lPad = w.radius * 0.72 + 28;
        if (x >= box.x - lPad && x <= box.x + box.w + lPad && y >= box.y - lPad && y <= box.y + box.h + lPad) {
          const lDmg = Math.round(w.dmg * dmgMult * 2.0 * execMult);
          ls.hp -= lDmg;
          e.hp -= lDmg;
          e.hitFlash = 0.16;
          player.hitPulse = 1.0; player.hitMarkerTimer = 0.18; player.hitMarkerCol = '#fde047';
          AudioEngine.sfxBullseye();
          addParticles(x, y, '#fde047', 10);
          addFloat(x, y - 14, '撲擊弱點 -' + lDmg + '!', '#fde047', 1.25);
          hitAny = true;
          if (ls.hp <= 0) {
            e.lungeState = null;
            e.lungeDone = true;
            e.z = 0.45;
            e.stunTimer = 1.6;
            state.hitstopTimer = Math.max(state.hitstopTimer, 0.048);
            state.eliteBreaks++;
            state.score += 300; player.score += 300;
            AudioEngine.sfxBreak();
            addParticles(box.cx, box.y + box.h * 0.4, '#38bdf8', 16);
            pushCombatFeed('🛡 成功擊退【' + e.name + '】貼臉撲咬！+300', '#38bdf8');
          }
          if (!isAoE && !w.pierce && !isOd) break;
        }
      }

      // 4b. Body / Headshot Hitbox (with v12.4 Armored Torso 35% Mitigation)
      const pad = w.radius * 0.56 * beamPadMul;
      if (x >= box.x - pad && x <= box.x + box.w + pad && y >= box.y - pad && y <= box.y + box.h + pad * 0.5) {
        const isHead = (y <= box.y + box.h * 0.34) || player.critTimer > 0;
        let dmg = Math.round(w.dmg * dmgMult * (e.isBoss && e.bossAnim === 'stagger' ? 1.35 : 1.0) * (e.isBoss && e.partBroken ? 1.2 : 1.0));
        if (isHead) {
          const hsScale = Math.max(1.0, Math.min(2.2, player.op.hsMult + state.perks.hsBonus + reModHsBonus));
          dmg = Math.round(dmg * hsScale * (w.magnumCrit || 1.0) * execMult);
          spawnVfxSprite('vfx_crit_slash', x, y, w.magnumCrit ? 132 : 96, 0.24, 1.6);
          state.headshots++;
          state.hsStreak++;
          player.hitMarkerTimer = 0.18; player.hitMarkerCol = '#fb7185';
          state.hitstopTimer = Math.max(state.hitstopTimer, 0.035);
          if (!e.isBoss) { e.z = Math.max(0.05, e.z - 0.055); e.stunTimer = Math.max(e.stunTimer, 0.32); }
          AudioEngine.sfxHeadshot();
          addShockwave(x, y, 58, apHollowLv > 0 ? '#ff5a1f' : '#fb7185', 0.20, 4);
          addFloat(x, y - 16, '爆頭 -' + dmg + '!', '#fb7185', 1.25);
          addParticles(x, y, apHollowLv > 0 ? '#ff5a1f' : '#f43f5e', apHollowLv > 0 ? 12 : 8);
          if (state.hsStreak > 0 && state.hsStreak % 3 === 0) {
            state.score += 300; player.score += 300;
            showMedal('🎯 神槍手 ' + state.hsStreak + ' 連爆頭 +300！');
          }
        } else if (isArmoredUnit(e)) {
          state.hsStreak = 0;
          dmg = Math.max(1, Math.round(dmg * 0.35));
          player.hitMarkerTimer = 0.11; player.hitMarkerCol = '#94a3b8';
          if (AudioEngine.sfxArmorClink) AudioEngine.sfxArmorClink();
          addFloat(x, y - 10, '🛡 彈開 -' + dmg, '#94a3b8', 0.95);
          addParticles(x, y, '#cbd5e1', 8);
        } else {
          state.hsStreak = 0;
          player.hitMarkerTimer = 0.12; player.hitMarkerCol = '#ffffff';
          addFloat(x, y - 10, '-' + dmg, bColor, 0.92);
          addParticles(x, y, bColor, 6);
        }

        // v9.8 3D Impact Spark Pool burst
        let elementalTriggered = false;
        const hitPos3D = (rayHit && rayHit.point) ? rayHit.point : { nx: e.nx, z: e.z, yMeters: e.isBoss ? 2.4 : 1.4 };

        // Elemental Weapon Synergy: Cryo Shatter & Thermal Ignition!
        const isHeavyHit = (w.blast || w.pierce || w.heavy || w.fpStyle === 'sg');
        if (e.freezeTimer > 0 && isHeavyHit && !w.freeze) {
          const shMult = 1.8 + state.perks.synergyBonus;
          dmg = Math.round(dmg * shMult);
          e.freezeTimer = 0;
          state.synergyTriggers++;
          elementalTriggered = true;
          AudioEngine.sfxBreak();
          addParticles(box.cx, box.y + box.h * 0.45, '#67e8f9', 14);
          spawnVfxSprite('vfx_ice_shatter', box.cx, box.y + box.h * 0.42, 185, 0.38, 1.2);
          if (typeof ThreeEngine !== 'undefined' && ThreeEngine.spawnImpactSparks3D) {
            ThreeEngine.spawnImpactSparks3D({ nx: e.nx, z: e.z, yMeters: e.isBoss ? 2.4 : 1.45 }, 'cryo_shatter', '#67e8f9');
          }
          addShockwave(box.cx, box.y + box.h * 0.42, 145, '#67e8f9', 0.38, 7);
          addShockwave(box.cx, box.y + box.h * 0.42, 92, '#ffffff', 0.26, 4);
          triggerEdgePulse('#67e8f9', 0.34);
          addFloat(box.cx, box.y - 20, '❄️💥 冰晶碎裂 -' + dmg + '!', '#67e8f9', 1.32);
        } else if (e.burnTimer > 0 && (w.blast || w.pierce || w.heavy) && !w.burn) {
          const ignMult = 1.6 + state.perks.synergyBonus;
          dmg = Math.round(dmg * ignMult);
          e.burnTimer = 0;
          state.synergyTriggers++;
          elementalTriggered = true;
          AudioEngine.sfxBreak();
          addParticles(box.cx, box.y + box.h * 0.45, '#fb923c', 14);
          spawnVfxSprite('vfx_fire_explosion', box.cx, box.y + box.h * 0.42, 205, 0.40, 0.8);
          if (typeof ThreeEngine !== 'undefined' && ThreeEngine.spawnImpactSparks3D) {
            ThreeEngine.spawnImpactSparks3D({ nx: e.nx, z: e.z, yMeters: e.isBoss ? 2.4 : 1.45 }, 'flame_detonate', '#fb923c');
          }
          addShockwave(box.cx, box.y + box.h * 0.42, 160, '#fb923c', 0.40, 8);
          addShockwave(box.cx, box.y + box.h * 0.42, 98, '#fde047', 0.28, 5);
          triggerEdgePulse('#fb923c', 0.36);
          addFloat(box.cx, box.y - 20, '🔥💥 烈焰引爆 -' + dmg + '!', '#fb923c', 1.32);
        }
        if (!elementalTriggered && typeof ThreeEngine !== 'undefined' && ThreeEngine.spawnImpactSparks3D) {
          ThreeEngine.spawnImpactSparks3D(hitPos3D, 'spark', bColor);
        }
        e.hp -= dmg; e.hitFlash = 0.12; player.hitPulse = 1.0;

        // v9.8 Weapon Workshop: Chain Lightning Jump Core (+1/+2/+3 extra targets)
        const jumpLv = metaData.lv.chain_jump || 0;
        if (jumpLv > 0 && player.chainJumpCd <= 0) {
          player.chainJumpCd = 0.18;
          const cands = state.enemies
            .filter((en) => en !== e && en.hp > 0)
            .map((en) => ({ en, d: Math.hypot(en.nx - e.nx, (en.z - e.z) * 1.4) }))
            .filter((o) => o.d <= 0.95)
            .sort((a, b) => a.d - b.d)
            .slice(0, jumpLv);
          const jumpDmg = Math.max(12, Math.round(dmg * 0.42));
          if (cands.length > 0) triggerEdgePulse('#38bdf8', 0.32, 'electric');
          for (let j = 0; j < cands.length; j++) {
            const jt = cands[j].en;
            const jbox = getEnemyBox(jt);
            jt.hp -= jumpDmg;
            jt.hitFlash = 0.12;
            if (state.beams.length >= 20) state.beams.shift();
            state.beams.push({
              x1: box.cx, y1: box.y + box.h * 0.45,
              x2: jbox.cx, y2: jbox.y + jbox.h * 0.45,
              color: '#c084fc', width: 7, ringR: 26, life: 0.14, maxLife: 0.14, wpn: 'rail'
            });
            if (typeof ThreeEngine !== 'undefined' && ThreeEngine.spawnImpactSparks3D) {
              ThreeEngine.spawnImpactSparks3D({ nx: jt.nx, z: jt.z, yMeters: 1.4 }, 'spark', '#38bdf8');
            }
            addFloat(jbox.cx, jbox.y - 6, '⚡ 鏈跳 -' + jumpDmg, '#c084fc', 0.9, 'chain');
          }
        }
        if (w.burn) e.burnTimer = 4.5;
        if (w.freeze) e.freezeTimer = Math.max(e.freezeTimer, e.isBoss ? 2.2 : 4.5);
        if (w.blast && !e.isBoss) e.z = Math.max(0.05, e.z - 0.15);
        else if (wId === 'sg' && !e.isBoss) e.z = Math.max(0.05, e.z - 0.08);
        else if (!e.isBoss) e.z = Math.max(0.05, e.z - 0.02);

        if (!isOd) player.skillCharge = Math.min(100, player.skillCharge + (isHead ? 5 : 2.5) * state.perks.skillMult);

        if (e.ability === 'rage' && !e.raged && e.hp > 0) {
          e.raged = true; e.spriteKey = 'e_scp096_rage'; e.spd *= 1.75;
          AudioEngine.sfxScp096Scream();
          AudioEngine.sfxBossRoar();
          addFloat(box.cx, box.y - 16, 'SCP-096 狂暴衝鋒！', '#f43f5e', 1.2);
        }

        state.combo++; state.comboTimer = 3.0; hitAny = true;
        if (!isAoE && !w.pierce && !isOd) break;
      }
    }

    if (hitAny) {
      state.shotsHit++;
      if (state.stageStats) state.stageStats.shotsHit = (state.stageStats.shotsHit || 0) + 1;
    } else {
      addParticles(x, y, w.blast ? '#f97316' : '#94a3b8', w.blast ? 14 : 3);
      if (typeof ThreeEngine !== 'undefined' && ThreeEngine.spawnImpactSparks3D) {
        ThreeEngine.spawnImpactSparks3D({ screenX: x, screenY: y }, 'wall', w.blast ? '#fb923c' : '#e2e8f0');
      }
    }

    cleanupDeadEnemies(player);
    if (!w.isPrimary && player.ammo[wId] <= 0) player.weapon = player.primaryId;
    updateHudDom(false);
  }

  function cleanupDeadEnemies(killerPlayer) {
    for (let i = state.enemies.length - 1; i >= 0; i--) {
      const e = state.enemies[i];
      if (e.hp <= 0) {
        const box = getEnemyBox(e);
        const mult = 1 + Math.min(2.5, Math.floor(state.combo / 5) * 0.25);
        const pts = Math.round(e.score * mult * state.perks.scoreMult);
        state.score += pts; if (killerPlayer) killerPlayer.score += pts;
        state.kills++;
        if (state.stageStats) state.stageStats.kills = (state.stageStats.kills || 0) + 1;
        if (e.ability !== 'decoyUnit') state.segKills++;
        // v12.5 Emergency Hostage Rescue completion reward!
        if (e.isHostageChaser && e.hostageUid) {
          const hIdx = state.allies.findIndex((al) => al.uid === e.hostageUid);
          if (hIdx >= 0) {
            const rescued = state.allies.splice(hIdx, 1)[0];
            state.rescues++;
            if (state.stageStats) state.stageStats.rescues = (state.stageStats.rescues || 0) + 1;
            const gH = grantRandomSecondaryAmmo(state.p1, 1, 2);
            if (settings.players === 2) grantRandomSecondaryAmmo(state.p2, 1, 2);
            clampPlayerSecondaryAmmo(state.p1);
            clampPlayerSecondaryAmmo(state.p2);
            grantHerbItem(1, '人質救援');
            metaData.merit = (metaData.merit || 0) + 60;
            saveMeta();
            if (typeof syncMeritLabels === 'function') syncMeritLabels();
            state.score += 600;
            if (killerPlayer) killerPlayer.score += 600;
            if (AudioEngine && AudioEngine.sfxRescue) AudioEngine.sfxRescue();
            addFloat(W * 0.5, H * 0.34, '💚 救下【' + rescued.name + '】！' + (gH ? gH.name + '+' + gH.amt + ' ' : '') + '草藥＋60幣', '#4ade80', 1.32);
            pushCombatFeed('💚 人質獲救！副武彈藥＋🌿草藥＋60 軍功', '#4ade80');
          }
        }
        // v12.0 Live Coin rewards for Continue? revive & upgrades
        const coinDrop = e.isBoss ? 100 : (e.tier === 'epic' ? 25 : (e.tier === 'elite' ? 10 : 0));
        if (coinDrop > 0) {
          metaData.merit = (metaData.merit || 0) + coinDrop;
          saveMeta();
          if (typeof syncMeritLabels === 'function') syncMeritLabels();
          addFloat(box.cx, box.y + box.h * 0.06, '🪙 +' + coinDrop + ' 幣', '#fde047', 1.0);
        }
        if (e.tier === 'elite' || e.tier === 'epic') {
          const dropChance = settings.campaign === 'raccoon' ? 0.28 : (e.tier === 'epic' ? 0.45 : 0.40);
          let g1 = null;
          if (Math.random() < dropChance) {
            g1 = grantRandomSecondaryAmmo(state.p1, 1, 2);
            if (settings.players === 2 && Math.random() < dropChance) grantRandomSecondaryAmmo(state.p2, 1, 2);
          }
          if (settings.campaign === 'raccoon' && (state.herbs || 0) < MAX_HERBS && Math.random() < 0.25) {
            grantHerbItem(1, '菁英掉落');
          }
          if (state.perks.vampHeal > 0) state.hp = Math.min(state.maxHp, state.hp + state.perks.vampHeal);
          if (e.tier === 'epic') {
            const epicHeal = settings.campaign === 'raccoon' ? 5 : 10;
            state.hp = Math.min(state.maxHp, state.hp + epicHeal);
            if (killerPlayer) killerPlayer.skillCharge = Math.min(100, killerPlayer.skillCharge + 18);
            pushCombatFeed(g1 ? (`🟣 史詩擊殺！${g1.name}+${g1.amt} +${epicHeal}HP`) : (`🟣 史詩擊殺！+${epicHeal}HP`), '#e879f9');
          } else if (g1) {
            pushCombatFeed('⭐ 菁英掉落 ' + g1.name + ' +' + g1.amt, '#fbbf24');
          }
        }
        addParticles(box.cx, box.y + box.h * 0.5, e.isBoss ? '#fbbf24' : (e.tier === 'epic' ? '#e879f9' : (e.tier === 'elite' ? '#fbbf24' : '#38bdf8')), e.isBoss ? 22 : (e.tier === 'epic' ? 18 : (e.tier === 'elite' ? 12 : 8)));
        if (e.isBoss) {
          addShockwave(box.cx, box.y + box.h * 0.45, Math.min(W, H) * 0.55, '#fde047', 0.65, 11);
          addShockwave(box.cx, box.y + box.h * 0.45, Math.min(W, H) * 0.35, '#f43f5e', 0.48, 7);
          spawnVfxSprite('vfx_fire_explosion', box.cx, box.y + box.h * 0.45, 280, 0.55, 0.7);
          triggerEdgePulse('#fde047', 0.55, 'normal');
        } else if (e.tier === 'epic') {
          addShockwave(box.cx, box.y + box.h * 0.48, 135, '#e879f9', 0.38, 7);
          triggerEdgePulse('#e879f9', 0.34, 'normal');
        } else if (e.tier === 'elite') {
          addShockwave(box.cx, box.y + box.h * 0.48, 92, '#fbbf24', 0.30, 5);
        }
        if (state.kills > 0 && state.kills % 10 === 0) {
          AudioEngine.sfxMultikill();
          triggerEdgePulse('#38bdf8', 0.36, 'electric');
          addFloat(W * 0.5, H * 0.24, '🔥 ' + state.kills + ' 連殺橫掃！', '#fde047', 1.32);
        }
        addFloat(box.cx, box.y + box.h * 0.3, '+' + pts, '#6ee7b7', e.isBoss ? 1.45 : (e.tier === 'epic' ? 1.25 : 0.95));
        if (state.deathGhosts.length >= 16) state.deathGhosts.shift();
        state.deathGhosts.push({
          spriteKey: e.spriteKey || e.key, x: box.x, y: box.y, w: box.w, h: box.h,
          cx: box.cx, cy: box.y + box.h * 0.5, life: e.isBoss ? 0.55 : 0.32, maxLife: e.isBoss ? 0.55 : 0.32,
          color: e.isBoss ? '#fde047' : '#38bdf8'
        });

        const wasBoss = e.isBoss;
        state.enemies.splice(i, 1);
        if (wasBoss) {
          state.bossEntity = null;
          state.projectiles = [];
          AudioEngine.sfxBreak();
          triggerShake(14, 0.4);
          if (settings.mode === 'boss_rush' && state.bossRush.active) {
            const br = state.bossRush;
            br.defeated = Math.min(br.total, br.defeated + 1);
            const healAmt = Math.round(state.maxHp * (settings.campaign === 'raccoon' ? 0.22 : 0.35));
            state.hp = Math.min(state.maxHp, state.hp + healAmt);
            [state.p1, state.p2].forEach((pl) => { pl.mgMag = pl.maxMag; pl.reloading = 0; });
            const bossMerit = Math.round(Math.max(80, Math.round(e.score / 30)) * 2 * state.perks.scoreMult);
            br.meritEarned += bossMerit;
            metaData.merit += bossMerit;
            if (!metaData.bossRushBest) metaData.bossRushBest = { standard: 0, abyss: 0 };
            if (br.defeated > (metaData.bossRushBest[br.route] || 0)) {
              metaData.bossRushBest[br.route] = br.defeated;
            }
            saveMeta();
            updateBossRushBestUi();
            renderArmoryUi();
            showMedal('🔥 連戰擊破 ' + br.defeated + '/' + br.total + '｜+' + healAmt + 'HP・2×軍功 +' + bossMerit, 'ico_s19_boss_rush');
            addFloat(W * 0.5, H * 0.32, '🏆 2×軍功 +' + bossMerit + '｜HP +' + healAmt + '｜彈匣補滿', '#fde047', 1.32);
            if (br.defeated >= br.total) {
              endGame(true);
            } else {
              openPerkChoice(br.idx + 1);
            }
          } else {
            advanceSegmentOrStage();
          }
        }
      }
    }
  }

  function endGame(victory) {
    state.phase = victory ? 'victory' : 'gameover';
    if (isOnlineHost()) {
      netSend({ t: 'end', victory: !!victory, sc: state.score, kl: state.kills, hs: state.headshots, bb: state.bullseyeBreaks, sf: state.shotsFired, sh: state.shotsHit, eb: state.eliteBreaks, ic: state.intercepts, bk: state.barrelKills, pd: state.perfectDodges, sy: state.synergyTriggers, p1sc: state.p1.score, p2sc: state.p2.score, hp: state.hp, st: state.stageIdx });
    }
    activePointers.clear();
    dom.emptyReloadPrompt.style.display = 'none';
    dom.cutsceneBar.classList.remove('show');
    if (victory) AudioEngine.startBgm('victory', state.stageIdx);
    else AudioEngine.stopBgm();
    saveBestScore(state.score);
    const isRush = settings.mode === 'boss_rush' && state.bossRush.active;
    const meritBase = Math.max(25, Math.round((state.score / 85 + state.kills * 2 + (victory ? 180 : 0)) * state.perks.scoreMult));
    const meritGain = isRush ? meritBase * 2 : meritBase;
    metaData.merit += meritGain;
    if (isRush && metaData.bossRushBest) {
      const rKey = state.bossRush.route === 'abyss' ? 'abyss' : 'standard';
      if (state.bossRush.defeated > (metaData.bossRushBest[rKey] || 0)) {
        metaData.bossRushBest[rKey] = state.bossRush.defeated;
      }
    }
    saveMeta();
    updateBossRushBestUi();
    renderArmoryUi();
    dom.resMeritLine.textContent = '🏆 本局獲得軍功：+' + meritGain + (isRush ? ' (連戰 2×)' : '') + '（累計：' + metaData.merit.toLocaleString() + '）｜雙極共鳴 ' + state.dualResonance.triggers + ' 次｜屬性連鎖 ' + state.synergyTriggers + ' 次';

    const acc = state.shotsFired > 0 ? Math.round((state.shotsHit / state.shotsFired) * 100) : 0;
    let rank = 'C';
    if (victory && acc >= 65 && state.hp >= 60) rank = 'S';
    else if (victory || state.score >= 12000) rank = 'A';
    else if (state.score >= 5000) rank = 'B';

    const isReCampaign = settings.campaign === 'raccoon';
    dom.resultTitle.textContent = isRush
      ? (victory ? (state.bossRush.route === 'abyss' ? '深淵十巨獸連戰全制霸！' : '標準四巨獸連戰全制霸！') : '巨獸連戰挑戰結束')
      : (isReCampaign
        ? (victory ? '拉昆深淵 16 關突圍成功！' : '拉昆深淵任務失敗')
        : (victory ? 'SITE-19 突圍成功！' : '收容防線失守'));
    dom.resultRank.textContent = 'RANK ' + rank;
    dom.resultRank.style.color = rank === 'S' ? '#fde047' : (rank === 'A' ? '#38bdf8' : '#f472b6');
    dom.resultSub.textContent = (isRush
      ? ('BOSS RUSH 戰果：擊破 ' + state.bossRush.defeated + '/' + state.bossRush.total + ' 隻巨獸')
      : (isReCampaign
        ? (victory ? '全 8 章 16 關惡靈古堡模式通關，成功摧毀 8 大生化魔王撤離！' : ('止步於 ' + getStageData().zone))
        : (victory ? '全 8 大區域劇情突圍成功，擊敗 4 大魔王安全撤離！' : ('止步於 ' + getStageData().zone))))
      + '｜反擊破防 ' + state.eliteBreaks + '・攔截 ' + state.intercepts + '・爆桶擊殺 ' + state.barrelKills + '・完美掩護 ' + state.perfectDodges;
    dom.resScore.textContent = state.score.toLocaleString();
    dom.resKills.textContent = String(state.kills);
    dom.resHeadshots.textContent = state.headshots + ' / ' + state.bullseyeBreaks;
    dom.resAcc.textContent = acc + '%';
    if (settings.players === 2) {
      dom.resCoopRow.style.display = 'block';
      dom.resCoopRow.textContent = '聯合出擊 — P1 ' + state.p1.op.name + '：' + state.p1.score.toLocaleString() + ' 分 ｜ P2 ' + state.p2.op.name + '：' + state.p2.score.toLocaleString() + ' 分';
    } else {
      dom.resCoopRow.style.display = 'none';
    }
    dom.resultModal.classList.remove('hidden');
  }

  // ---------- Main Update Loop ----------
  function updatePlayer(p, dt) {
    if (p.fireCd > 0) p.fireCd = Math.max(0, p.fireCd - dt);
    if (p.recoil > 0) p.recoil = Math.max(0, p.recoil - dt * 8);
    if (p.muzzleTimer > 0) p.muzzleTimer = Math.max(0, p.muzzleTimer - dt);
    if (p.hitPulse > 0) p.hitPulse = Math.max(0, p.hitPulse - dt * 5);
    if (p.odTimer > 0) p.odTimer = Math.max(0, p.odTimer - dt);
    if (p.shieldTimer > 0) p.shieldTimer = Math.max(0, p.shieldTimer - dt);
    if (p.critTimer > 0) p.critTimer = Math.max(0, p.critTimer - dt);
    if (p.dodgeTimer > 0) p.dodgeTimer = Math.max(0, p.dodgeTimer - dt);
    if (p.dodgeCd > 0) p.dodgeCd = Math.max(0, p.dodgeCd - dt);
    if (p.justGuardWindow > 0) p.justGuardWindow = Math.max(0, p.justGuardWindow - dt);
    if (p.justGuardInvuln > 0) p.justGuardInvuln = Math.max(0, p.justGuardInvuln - dt);
    if (p.chainJumpCd > 0) p.chainJumpCd = Math.max(0, p.chainJumpCd - dt);
    if (p.hitMarkerTimer > 0) p.hitMarkerTimer = Math.max(0, p.hitMarkerTimer - dt);
    if (p.recentFireTimer > 0) p.recentFireTimer = Math.max(0, p.recentFireTimer - dt);

    // v12.0 Weapon Workshop: Secondary Ammo Auto-Regen (RE scarce: 26/21/16s; SCP: 16/13/10s)
    const regenLv = metaData.lv.ammo_regen || 0;
    if (state.phase === 'playing' && regenLv > 0) {
      p.secRegenTimer -= dt;
      if (p.secRegenTimer <= 0) {
        p.secRegenTimer = settings.campaign === 'raccoon'
          ? [0, 26, 21, 16][Math.min(3, regenLv)]
          : [0, 16, 13, 10][Math.min(3, regenLv)];
        const secs = p.loadout.slice(1).filter((sw) => WEAPONS[sw] && !WEAPONS[sw].isPrimary);
        let bestSw = null;
        let bestRatio = 99;
        for (let i = 0; i < secs.length; i++) {
          const sw = secs[i];
          const cap = getSecondaryAmmoCap(sw);
          if (p.ammo[sw] >= cap) continue;
          const ratio = p.ammo[sw] / Math.max(1, WEAPONS[sw].startAmmo);
          if (ratio < bestRatio) { bestRatio = ratio; bestSw = sw; }
        }
        if (bestSw) {
          p.ammo[bestSw] += 1;
          addFloat(p.id === 1 ? W * 0.28 : W * 0.72, H * 0.68, '🔋 副武回充 +1 ' + WEAPONS[bestSw].name, '#38bdf8', 0.92);
          updateHudDom(false);
        }
      }
    }

    if (p.reloading > 0) {
      p.reloading -= dt;
      if (p.reloading <= 0) { p.reloading = 0; p.mgMag = p.maxMag; updateHudDom(true); }
    }
    if (p.firing && p.fireCd <= 0 && p.reloading <= 0) fireShot(p.aimX, p.aimY, p);
  }

  function updateRailCamera(dt) {
    const targetVanish = rail.walking ? (rail.turnDir * 0.25) : 0;
    rail.vanishOffset += (targetVanish - rail.vanishOffset) * Math.min(1, dt * 3.2);
    const targetRoll = rail.walking ? (rail.turnDir * -0.032) : 0;
    rail.rollAngle += (targetRoll - rail.rollAngle) * Math.min(1, dt * 3.5);

    if (rail.walking) {
      rail.depthScroll += dt * 0.95;
      const prevStep = Math.floor(rail.stepClock * 2.8);
      rail.stepClock += dt;
      if (Math.floor(rail.stepClock * 2.8) > prevStep && state.phase === 'playing') {
        AudioEngine.sfxStep();
      }
      if (state.phase === 'playing') {
        rail.walkTimer -= dt;
        if (rail.walkTimer <= 0) {
          const wasTurn = rail.turnDir !== 0;
          rail.walking = false;
          rail.turnDir = 0;
          if (wasTurn && state.segIdx >= 1 && !state.bossEntity && !(state.rePuzzle && state.rePuzzle.active) && !state.branchChoice && settings.jumpScareEnabled && (state.jumpScareCd || 0) <= 0 && Math.random() < 0.35) {
            triggerJumpScare('ambush', false);
          }
        }
      }
    } else {
      // Subtle ambient forward drift even in combat
      rail.depthScroll += dt * 0.10;
    }
  }

  // ---------- v9.9 2P Dual Resonance Overdrive (Local Multi-Touch & PeerJS Co-op) ----------
  function isPlayerAimingBossWeakpoint(pl, boss) {
    if (!pl || !boss || boss.hp <= 0) return false;
    const firingNow = !!(pl.firing || pl.recentFireTimer > 0 || pl.odTimer > 0);
    if (!firingNow) return false;
    const box = getEnemyBox(boss);
    if (boss.bullseyes && boss.bullseyes.length > 0) {
      for (let i = 0; i < boss.bullseyes.length; i++) {
        const be = boss.bullseyes[i];
        const rx = box.cx + be.offX * box.w;
        const ry = box.y + box.h * (0.44 + be.offY);
        const rr = Math.max(54, box.w * 0.24);
        if (Math.hypot(pl.aimX - rx, pl.aimY - ry) <= rr) return true;
      }
    }
    const coreX = box.cx;
    const coreY = box.y + box.h * 0.34;
    const coreR = Math.max(66, Math.min(box.w * 0.42, box.h * 0.32));
    return Math.hypot(pl.aimX - coreX, pl.aimY - coreY) <= coreR;
  }

  function triggerDualResonanceOverdrive(boss, isTest) {
    let target = (boss && boss.hp > 0) ? boss : state.bossEntity;
    if ((!target || target.hp <= 0) && isTest) {
      spawnBossForCurrentStage();
      target = state.bossEntity;
    }
    const dr = state.dualResonance;
    dr.charge = 0;
    dr.activeTimer = dr.maxActive;
    dr.bannerTimer = 2.6;
    dr.cooldown = 4.5;
    dr.triggers += 1;

    const nx = target ? target.nx : 0;
    const z = target ? target.z : 0.48;
    dr.targetNx = nx;
    dr.targetZ = z;

    if (target && target.hp > 0) {
      const burstDmg = Math.max(650, Math.round(target.maxHp * 0.22));
      target.hp = Math.max(0, target.hp - burstDmg);
      target.hitFlash = 0.24;
      target.bullseyes = [];
      target.bossAnim = 'stagger';
      target.animTimer = 2.5;
      target.stunTimer = Math.max(target.stunTimer || 0, 2.5);
      target.lungeOffset = -0.08;
      const box = getEnemyBox(target);
      addParticles(box.cx, box.y + box.h * 0.38, '#fde047', 22);
      addParticles(box.cx, box.y + box.h * 0.38, '#38bdf8', 22);
      addShockwave(box.cx, box.y + box.h * 0.40, Math.min(W, H) * 0.50, '#fde047', 0.65, 11);
      addShockwave(box.cx, box.y + box.h * 0.40, Math.min(W, H) * 0.38, '#38bdf8', 0.55, 8);
      addFloat(box.cx, box.y + box.h * 0.20, '⚡ DUAL OVERDRIVE -' + burstDmg + '！（暈眩 2.5s）', '#fde047', 1.48);
    }

    // Refill partial ammo for both players
    [state.p1, state.p2].forEach((pl) => {
      if (!pl) return;
      pl.mgMag = Math.min(pl.maxMag, pl.mgMag + Math.ceil(pl.maxMag * 0.4));
      pl.reloading = 0;
      grantRandomSecondaryAmmo(pl, 1, 2);
      pl.skillCharge = Math.min(100, pl.skillCharge + 15);
    });

    // Co-op bonus merit & score
    const bonusMerit = 80;
    metaData.merit += bonusMerit;
    saveMeta();
    renderArmoryUi();
    state.score += 1800;
    state.p1.score += 900;
    if (settings.players === 2) state.p2.score += 900;

    state.flashTimer = 0.32;
    state.slowMoTimer = 0.28;
    state.slowMoScale = 0.35;
    state.slowMoMode = 'dual_overdrive';
    triggerShake(16, 0.45);
    triggerEdgePulse('#38bdf8', 0.65);
    AudioEngine.sfxDualOverdrive();
    netPushSfx('dual_overdrive');
    if (typeof ThreeEngine !== 'undefined' && ThreeEngine.triggerDualOverdriveBeam) {
      ThreeEngine.triggerDualOverdriveBeam(nx, z, 2.5);
    }
    showMedal('⚡ 雙極共鳴超載！軍功 +' + bonusMerit + '・雙人回彈・暈眩 2.5s', 'ico_s19_dual_overload');
    showRadio('⚡ 雙極共鳴超載 DUAL OVERDRIVE！金藍雙螺旋光束打斷魔王蓄力！', 3.2);
    cleanupDeadEnemies(state.p1);
    updateHudDom(true);
  }

  function updateDualResonance(dt) {
    const dr = state.dualResonance;
    if (!dr) return;
    if (dr.activeTimer > 0) dr.activeTimer = Math.max(0, dr.activeTimer - dt);
    if (dr.bannerTimer > 0) dr.bannerTimer = Math.max(0, dr.bannerTimer - dt);
    if (dr.cooldown > 0) dr.cooldown = Math.max(0, dr.cooldown - dt);

    const boss = (state.bossEntity && state.bossEntity.hp > 0) ? state.bossEntity : null;
    if (settings.players !== 2 || !boss || dr.cooldown > 0) {
      dr.p1Locked = false;
      dr.p2Locked = false;
      dr.charge = Math.max(0, dr.charge - dt * 0.8);
      return;
    }

    dr.p1Locked = isPlayerAimingBossWeakpoint(state.p1, boss);
    dr.p2Locked = isPlayerAimingBossWeakpoint(state.p2, boss);
    dr.targetNx = boss.nx;
    dr.targetZ = boss.z;

    if (dr.p1Locked && dr.p2Locked) {
      dr.charge = Math.min(dr.maxCharge, dr.charge + dt);
      if (dr.charge >= dr.maxCharge) {
        triggerDualResonanceOverdrive(boss, false);
      }
    } else {
      dr.charge = Math.max(0, dr.charge - dt * 0.45);
    }
  }

  function update(dt) {
    if (isOnlineGuest()) {
      updateOnlineGuestVisuals(dt);
      return;
    }
    if (state.phase === 'cutscene') {
      state.elapsed += dt;
      updateRailCamera(dt);
      state.cutsceneTimer -= dt;
      if (state.cutsceneTimer <= 0) advanceCutsceneBeat();
      if (isOnlineHost()) {
        net.snapTimer += dt;
        if (net.snapTimer >= 0.08) { net.snapTimer = 0; netSendSnapshot(); }
      }
      return;
    }
    if (state.phase === 'continue') {
      state.continueTimer -= dt;
      const curSec = Math.max(0, Math.ceil(state.continueTimer));
      if (dom.continueTimerNum) dom.continueTimerNum.textContent = String(curSec);
      if (curSec < (state.continueLastSec || 10) && curSec > 0) {
        state.continueLastSec = curSec;
        if (AudioEngine.sfxKeypadBeep) AudioEngine.sfxKeypadBeep();
      }
      if (state.continueTimer <= 0) giveUpContinue();
      return;
    }
    if (state.phase !== 'playing') return;

    if (state.hitstopTimer > 0) { state.hitstopTimer = Math.max(0, state.hitstopTimer - dt); return; }
    if (state.medalTimer > 0) { state.medalTimer -= dt; if (state.medalTimer <= 0) dom.medalBanner.style.display = 'none'; }
    if (state.flashlightFlickerTimer > 0) state.flashlightFlickerTimer = Math.max(0, state.flashlightFlickerTimer - dt);
    if (state.stalkerAlertTimer > 0) state.stalkerAlertTimer = Math.max(0, state.stalkerAlertTimer - dt);
    if (state.hordeRampage && state.hordeRampage.bannerTimer > 0) state.hordeRampage.bannerTimer = Math.max(0, state.hordeRampage.bannerTimer - dt);
    // v9.8 Unscaled slow-mo, rage zoom/banner, lightning & Just Guard timers
    if (state.slowMoTimer > 0) {
      state.slowMoTimer = Math.max(0, state.slowMoTimer - dt);
      if (state.slowMoTimer <= 0) { state.slowMoScale = 1.0; state.slowMoMode = ''; }
    }
    if (state.bossRageZoomTimer > 0) state.bossRageZoomTimer = Math.max(0, state.bossRageZoomTimer - dt);
    if (state.bossRageBannerTimer > 0) state.bossRageBannerTimer = Math.max(0, state.bossRageBannerTimer - dt);
    if (state.justGuardBannerTimer > 0) state.justGuardBannerTimer = Math.max(0, state.justGuardBannerTimer - dt);
    if (state.lightningScreenFlash > 0) state.lightningScreenFlash = Math.max(0, state.lightningScreenFlash - dt);

    const sdt = dt * settings.speedMult * (state.slowMoTimer > 0 ? state.slowMoScale : 1.0);
    state.elapsed += sdt;
    updateRailCamera(sdt);

    if (state.radioTimer > 0) { state.radioTimer -= dt; if (state.radioTimer <= 0) dom.radioSub.classList.remove('show'); }
    if (settings.campaign === 'raccoon' && state.radioTimer <= 0) {
      state.ambientSubTimer = (state.ambientSubTimer || 10.0) - dt;
      if (state.ambientSubTimer <= 0) {
        const curSt = getStageData();
        if (curSt && Array.isArray(curSt.ambientSubs) && curSt.ambientSubs.length > 0) {
          const line = curSt.ambientSubs[Math.floor(Math.random() * curSt.ambientSubs.length)];
          showRadio(line, 3.6);
        }
        state.ambientSubTimer = 10.5 + Math.random() * 4.5;
      }
    }
    if (state.skillBannerTimer > 0) state.skillBannerTimer = Math.max(0, state.skillBannerTimer - dt);
    if (state.slashFxTimer > 0) state.slashFxTimer = Math.max(0, state.slashFxTimer - dt);
    if (state.clawSlashTimer > 0) state.clawSlashTimer = Math.max(0, state.clawSlashTimer - dt);
    // v12.4 Horror Psychological Pressure (close enemy or HP < 45%): dread vignette + accelerating heartbeat + 0.12s flicker
    {
      let nearDanger = false;
      for (let i = 0; i < state.enemies.length; i++) {
        const en = state.enemies[i];
        if (en.hp > 0 && (en.z >= 0.68 || !!en.lungeState)) { nearDanger = true; break; }
      }
      const lowHp = state.hp > 0 && (state.hp / Math.max(1, state.maxHp)) < 0.45;
      const targetDread = (nearDanger || lowHp) ? (lowHp && nearDanger ? 1.0 : (lowHp ? 0.85 : 0.68)) : 0;
      const prevDread = state.dreadIntensity || 0;
      state.dreadIntensity = targetDread > prevDread
        ? Math.min(targetDread, prevDread + dt * 2.2)
        : Math.max(targetDread, prevDread - dt * 1.1);
      if (state.phase === 'playing' && state.dreadIntensity > 0.15) {
        state.heartbeatTimer = (state.heartbeatTimer || 0) - dt;
        if (state.heartbeatTimer <= 0) {
          if (AudioEngine.sfxHeartbeat) AudioEngine.sfxHeartbeat(state.dreadIntensity);
          state.heartbeatTimer = Math.max(0.42, 0.95 - state.dreadIntensity * 0.50);
        }
        state.dreadFlickerCd = (state.dreadFlickerCd || 0) - dt;
        if (state.dreadFlickerCd <= 0) {
          if (typeof ThreeEngine !== 'undefined' && ThreeEngine.triggerFlashlightFlicker) {
            ThreeEngine.triggerFlashlightFlicker(0.12);
          }
          state.flashlightFlickerTimer = Math.max(state.flashlightFlickerTimer || 0, 0.12);
          state.dreadFlickerCd = 2.6 + Math.random() * 2.8;
        }
      }
    }
    if (state.flashTimer > 0) state.flashTimer = Math.max(0, state.flashTimer - dt);
    if (state.hurtFlash > 0) state.hurtFlash = Math.max(0, state.hurtFlash - dt);
    if (state.shakeTimer > 0) state.shakeTimer = Math.max(0, state.shakeTimer - dt);
    if (state.comboTimer > 0) { state.comboTimer -= dt; if (state.comboTimer <= 0) state.combo = 0; }

    updatePlayer(state.p1, dt);
    if (settings.players === 2) updatePlayer(state.p2, dt);
    updateDualResonance(dt);
    updateRePuzzle(dt);
    updateJumpScare(dt);
    if (state.herbDmgReduceTimer > 0) state.herbDmgReduceTimer = Math.max(0, state.herbDmgReduceTimer - dt);

    // Segment / Ambush Progression (skipped in Boss Rush mode)
    const isBossRush = settings.mode === 'boss_rush' && state.bossRush.active;
    const isPuzzleActive = !!(state.rePuzzle && state.rePuzzle.active);
    const seg = getSegData();
    const isBossSeg = isBossRush || !!seg.spawnBoss || (settings.mode === 'endless' && state.waveNum % 3 === 0 && state.segIdx === 2);

    // v12.5 Situation ①: Ambient blackout Jump Scare (exploration or active puzzle, 28s anti-fatigue CD)
    if (!isBossRush && !state.bossEntity && !state.branchChoice && !rail.walking && settings.jumpScareEnabled && (state.jumpScareCd || 0) <= 0 && !state.jumpScare) {
      state.jumpScareAmbientTimer = (state.jumpScareAmbientTimer != null ? state.jumpScareAmbientTimer : 16.0) - dt;
      if (state.jumpScareAmbientTimer <= 0) {
        state.jumpScareAmbientTimer = 16.0 + Math.random() * 12.0;
        if (Math.random() < (settings.campaign === 'raccoon' ? 0.65 : 0.40)) {
          triggerJumpScare('blackout', false);
        }
      }
    }

    // v12.0 Mid-Chapter Stalker Door Ambush (both SCP and RE)
    if (!isBossRush && !isPuzzleActive && !state.branchChoice && !rail.walking && state.segIdx === 1 && !state.stalkerAmbushDone && !state.bossEntity && state.segKills >= Math.max(3, Math.floor(state.segQuota * 0.45))) {
      triggerStalkerDoorAmbush();
    }

    // v12.0 Random 8x Horde Rampage Event with highlighted 3D shooting traps
    if (!isBossRush && !isPuzzleActive && !state.branchChoice && !rail.walking && state.hordeRampage && !state.hordeRampage.doneInStage && !state.bossEntity && state.segIdx === 0 && state.segKills >= 5) {
      if (Math.random() < 0.006 * dt * 60 || state.segKills >= Math.max(6, Math.floor(state.segQuota * 0.6))) {
        triggerHordeRampageEvent();
      }
    }

    // End 8x Horde Rampage once all 56 enemies are cleared
    if (state.hordeRampage && state.hordeRampage.active) {
      const nonBossAlive = state.enemies.filter((en) => !en.isBoss && en.hp > 0).length;
      if (state.hordeRampage.remaining <= 0 && nonBossAlive === 0) {
        state.hordeRampage.active = false;
        state.score += 1500;
        if (state.p1) state.p1.score += 1500;
        metaData.merit = (metaData.merit || 0) + 80;
        saveMeta();
        if (typeof syncMeritLabels === 'function') syncMeritLabels();
        grantRandomSecondaryAmmo(state.p1, 1, 2);
        if (settings.players === 2) grantRandomSecondaryAmmo(state.p2, 1, 2);
        showMedal('🌊 怪潮暴走鎮壓！+1500 分 +80 遊戲幣');
        showRadio('✔ 8×怪潮暴走已鎮壓！獲得 +1500 分、+80 遊戲幣與彈藥！', 3.4);
        addFloat(W * 0.5, H * 0.28, '✔ 暴走鎮壓！+80 遊戲幣', '#4ade80', 1.35);
      }
    }

    if (!isBossRush && !isPuzzleActive && !state.branchChoice && !rail.walking && !(state.hordeRampage && state.hordeRampage.active) && state.segKills >= state.segQuota && !isBossSeg && state.enemies.length === 0) {
      advanceSegmentOrStage();
    }

    // v12.0 AI Director Horde Spawner (strict <=18 on-screen cap during 8x Horde Rampage for 60 FPS)
    const isCoop2P = settings.players === 2 || isOnlineCoop();
    const isRe = settings.campaign === 'raccoon';
    const isRampage = !!(state.hordeRampage && state.hordeRampage.active);
    const maxOnScreen = isRampage ? 18 : (isCoop2P ? 64 : (isRe ? 38 : 32));
    state.spawnTimer -= sdt;
    if (isPuzzleActive && !rail.walking && !state.branchChoice && state.spawnTimer <= 0) {
      const maxPuzzleMobs = state.rePuzzle.kind === 'keypad' ? 3 : 2;
      if (state.enemies.length < maxPuzzleMobs) {
        const pPool = isRe ? RE_COMMON_POOL : COMMON_POOL;
        const pKey = pPool[Math.floor(Math.random() * pPool.length)];
        const pMob = spawnEnemy(pKey, (Math.random() < 0.5 ? -0.62 : 0.62), 0.06 + Math.random() * 0.08);
        if (pMob) pMob.spd *= 0.68;
      }
      state.spawnTimer = 2.6;
    } else if (!isBossRush && !isPuzzleActive && !rail.walking && !state.branchChoice && state.spawnTimer <= 0 && state.enemies.length < maxOnScreen) {
      const bossMinionCap = isCoop2P ? 8 : (isRe ? 4 : 3);
      const stillNeed = isRampage
        ? (state.hordeRampage.remaining > 0)
        : (state.segKills < state.segQuota || (state.bossEntity && state.enemies.length < bossMinionCap));
      if (stillNeed) {
        const baseBatch = isRampage
          ? Math.min(4, state.hordeRampage.remaining)
          : (state.bossEntity ? 1 : (5 + Math.floor(Math.random() * 4) + (state.stageIdx >= 1 ? 1 : 0) + (state.stageIdx >= 4 ? 1 : 0)));
        const batchSize = isRampage ? baseBatch : (state.bossEntity ? (isCoop2P ? 3 : 1) : (isCoop2P ? Math.round(baseBatch * 3.2) : baseBatch));
        const curStage = getStageData();
        const reStagePool = (isRe && curStage && Array.isArray(curStage.pool) && curStage.pool.length > 0) ? curStage.pool : null;
        for (let b = 0; b < batchSize && state.enemies.length < maxOnScreen; b++) {
          const r = Math.random();
          let pickKey;
          const forceFirstACounter = (!state.bossEntity && state.stageIdx === 0 && state.segIdx === 0 && !state.firstCounterSpawned && b === 0);
          if (isRe) {
            if (forceFirstACounter) {
              pickKey = 're_mob_hive_hunter_beta';
              state.firstCounterSpawned = true;
            } else if (reStagePool) {
              pickKey = reStagePool[Math.floor(Math.random() * reStagePool.length)];
            } else {
              pickKey = RE_COMMON_POOL[Math.floor(Math.random() * RE_COMMON_POOL.length)];
            }
          } else if (forceFirstACounter) {
            pickKey = Math.random() < 0.5 ? 'e_scp096' : 'e_scp173';
            state.firstCounterSpawned = true;
          } else if (!state.bossEntity && (b === 0 || b === 3 || (isCoop2P && b % 4 === 0)) && r < 0.18 + state.stageIdx * 0.032) {
            pickKey = EPIC_POOL[Math.floor(Math.random() * EPIC_POOL.length)];
          } else if (r < 0.48 + state.stageIdx * 0.035) {
            pickKey = ELITE_POOL[Math.floor(Math.random() * ELITE_POOL.length)];
          } else {
            pickKey = COMMON_POOL[Math.floor(Math.random() * COMMON_POOL.length)];
          }
          const spreadStep = isCoop2P ? (1.60 / Math.max(1, batchSize - 1)) : (1.42 / Math.max(1, batchSize - 1));
          let nxSpread = Math.max(-0.86, Math.min(0.86, ((b - (batchSize - 1) * 0.5) * spreadStep) + (Math.random() - 0.5) * 0.22));
          if (state.bossEntity) {
            const side = Math.random() < 0.5 ? -1 : 1;
            nxSpread = side * (0.54 + Math.random() * 0.34);
          }
          const zJitter = isCoop2P ? (0.01 + Math.random() * 0.16) : (0.01 + Math.random() * 0.11);
          const spawned = spawnEnemy(pickKey, nxSpread, forceFirstACounter ? 0.20 : zJitter);
          if (forceFirstACounter && spawned) { spawned.chargeCd = 0.65; }
          if (isRampage && spawned) state.hordeRampage.remaining = Math.max(0, state.hordeRampage.remaining - 1);
        }
      }
      if (isRampage) {
        state.spawnTimer = 0.16;
      } else {
        const baseInt = state.bossEntity ? 4.2 : Math.max(0.68, 1.35 - Math.min(state.stageIdx, 8) * 0.11);
        state.spawnTimer = baseInt * (isCoop2P ? 0.72 : 1.0) * (isRe ? 0.76 : 1.0);
      }
    }

    // v12.5 Lightweight RE Herb Crate drop (spawns green herb when pouch < 2)
    if (isRe && !isBossRush && !rail.walking && !state.branchChoice && !isPuzzleActive && !state.bossEntity && (state.herbs || 0) < MAX_HERBS && state.crates.length === 0) {
      state.crateTimer -= sdt;
      if (state.crateTimer <= 0) {
        state.crates.push({
          uid: nextUid++, kind: 'hp', isHerbCrate: true, label: '🌿 綠草藥',
          color: '#4ade80', icon: '🌿', spriteKey: 'item_medkit',
          reKey: RE_ITEM_MAP.herb, reFallbackKey: RE_ITEM_MAP.hp,
          nx: (Math.random() < 0.5 ? -1 : 1) * (0.42 + Math.random() * 0.30),
          z: 0.48 + Math.random() * 0.24, life: 9.0
        });
        state.crateTimer = 18.0 + Math.random() * 8.0;
      }
    }
    state.barrelTimer -= sdt;
    if (!rail.walking && !state.branchChoice && state.barrelTimer <= 0 && state.barrels.length < 1 && state.enemies.length >= 2) {
      spawnBarrel(); state.barrelTimer = 11.5 + Math.random() * 5.0;
    }
    for (let i = state.barrels.length - 1; i >= 0; i--) {
      if (state.barrels[i].hitFlash > 0) state.barrels[i].hitFlash -= dt;
      state.barrels[i].life -= sdt;
      if (state.barrels[i].life <= 0) state.barrels.splice(i, 1);
    }

    // v9.8 Interactive Tactical Traps (hanging_crate & tesla_gate)
    state.trapTimer -= sdt;
    if (!rail.walking && !state.branchChoice && state.trapTimer <= 0 && state.traps.length < 2 && state.enemies.length >= 2) {
      if (Math.random() < 0.5) spawnHangingCrateTrap();
      else spawnTeslaGateTrap();
      state.trapTimer = 13.0 + Math.random() * 5.0;
    }
    for (let i = state.traps.length - 1; i >= 0; i--) {
      const tr = state.traps[i];
      if (tr.hitFlash > 0) tr.hitFlash -= dt;
      if (tr.state === 'armed') {
        tr.life -= sdt;
        if (tr.life <= 0) { state.traps.splice(i, 1); continue; }
      } else if (tr.kind === 'hanging_crate' && tr.state === 'falling') {
        tr.vy -= 28.0 * sdt;
        tr.y += tr.vy * sdt;
        if (tr.y <= 0.72) {
          tr.y = 0.72;
          tr.state = 'spent';
          tr.life = 0.55;
          let crushed = 0;
          for (let j = 0; j < state.enemies.length; j++) {
            const en = state.enemies[j];
            if (en.hp <= 0) continue;
            if (Math.abs(en.nx - tr.nx) <= 0.58 && Math.abs(en.z - tr.z) <= 0.36) {
              if (en.isBoss) en.hp -= 260;
              else if (en.tier === 'elite' || en.tier === 'epic') { en.hp -= 340; en.stunTimer = Math.max(en.stunTimer, 1.6); }
              else en.hp = 0;
              en.hitFlash = 0.24;
              crushed++;
            }
          }
          state.combo += 5;
          state.comboTimer = 3.5;
          state.score += 600;
          const owner = tr.ownerPlayer || state.p1;
          owner.score += 600;
          AudioEngine.sfxBreak();
          triggerShake(13, 0.34);
          const pos = project(tr.nx, tr.z, 0);
          addParticles(pos.x, pos.y, '#cbd5e1', 20);
          addFloat(pos.x, pos.y - 40, '📦💥 貨櫃墜落壓碎' + (crushed > 0 ? (' ' + crushed + ' 隻') : '') + '！+5 連擊', '#fde047', 1.4);
          showMedal('📦 戰術貨櫃壓殺 +5 連擊！');
          if (typeof ThreeEngine !== 'undefined' && ThreeEngine.ready) {
            ThreeEngine.spawnBurst3D(tr.nx, tr.z, 0.8, '#cbd5e1', 22, 6.5);
            if (ThreeEngine.spawnVfx3D) ThreeEngine.spawnVfx3D('vfx_s19_barrel_blast', tr.nx, tr.z, 1.0, 4.4, 0.65, '#cbd5e1');
            if (ThreeEngine.spawnSoftParticle) {
              const wp = { x: tr.nx * 4.55, z: -34.0 + Math.max(0, Math.min(1.22, tr.z)) * 28.8 };
              const dustN = ThreeEngine.getQualityMode && ThreeEngine.getQualityMode() === 'eco' ? 3 : 8;
              for (let d = 0; d < dustN; d++) {
                const ang = (d / dustN) * Math.PI * 2;
                ThreeEngine.spawnSoftParticle(
                  wp.x + Math.cos(ang) * 0.6, 0.5 + Math.random() * 0.8, wp.z + Math.sin(ang) * 0.6,
                  Math.cos(ang) * 3.0, 1.4 + Math.random() * 1.8, Math.sin(ang) * 2.4,
                  '#cbd5e1', 0.9, 2.8, 0.8, 0.58, 0.91
                );
              }
            }
          }
          cleanupDeadEnemies(owner);
        }
      } else if (tr.kind === 'tesla_gate' && tr.state === 'active') {
        tr.activeTimer -= sdt;
        tr.tickTimer -= sdt;
        if (tr.tickTimer <= 0) {
          const isFirst = tr.activeTimer >= 2.95;
          tr.tickTimer = 0.35;
          let shocked = 0;
          const owner = tr.ownerPlayer || state.p1;
          const isHordeTesla = !!(state.hordeRampage && state.hordeRampage.active) || state.enemies.length >= 6;
          for (let j = 0; j < state.enemies.length; j++) {
            const en = state.enemies[j];
            if (en.hp <= 0) continue;
            if (Math.abs(en.z - tr.z) <= 0.42 || !!en.chargeRing) {
              let sd = en.isBoss ? 55 : ((en.tier === 'elite' || en.tier === 'epic') ? 72 : 58);
              if (isHordeTesla && !en.isBoss) {
                sd = Math.min(sd, Math.round(en.maxHp * 0.22));
              }
              en.hp -= sd;
              en.hitFlash = 0.16;
              en.chargeRing = null;
              en.stunTimer = Math.max(en.stunTimer, en.isBoss ? 0.5 : 1.1);
              if (isHordeTesla && en.hp > 0 && !en.raged) {
                en.raged = true;
                en.spd *= 1.12;
              }
              const ebox = getEnemyBox(en);
              addFloat(ebox.cx, ebox.y - 8, '⚡ 感電 -' + sd, '#38bdf8', 0.9, 'tesla');
              if (state.beams.length >= 20) state.beams.shift();
              state.beams.push({
                x1: W * (tr.switchSide > 0 ? 0.85 : 0.15), y1: H * 0.5,
                x2: ebox.cx, y2: ebox.y + ebox.h * 0.45,
                color: '#38bdf8', width: 8, ringR: 28, life: 0.16, maxLife: 0.16, wpn: 'rail'
              });
              if (typeof ThreeEngine !== 'undefined' && ThreeEngine.spawnImpactSparks3D && shocked < 3) {
                ThreeEngine.spawnImpactSparks3D({ nx: en.nx, z: en.z, yMeters: 1.5 }, 'spark', '#38bdf8');
              }
              shocked++;
            }
          }
          if (isFirst || (shocked > 0 && Math.random() < 0.5)) AudioEngine.sfxTeslaArc();
          if (shocked > 0) cleanupDeadEnemies(owner);
        }
        if (tr.activeTimer <= 0) { tr.state = 'spent'; tr.life = 0.2; }
      } else if (tr.state === 'spent') {
        tr.life -= dt;
        if (tr.life <= 0) state.traps.splice(i, 1);
      }
    }
    if (state.branchChoice) {
      state.branchChoice.timer -= dt;
      if (state.branchChoice.timer <= 0) resolveBranchChoice('left');
    }
    for (let i = state.deathGhosts.length - 1; i >= 0; i--) {
      state.deathGhosts[i].life -= dt;
      if (state.deathGhosts[i].life <= 0) state.deathGhosts.splice(i, 1);
    }
    // v8.0: Clutter rescue runner events removed for pure combat focus!

    for (let i = state.crates.length - 1; i >= 0; i--) {
      state.crates[i].life -= sdt; if (state.crates[i].life <= 0) state.crates.splice(i, 1);
    }

    for (let i = state.allies.length - 1; i >= 0; i--) {
      const a = state.allies[i];
      a.nx += a.dir * a.spd * sdt;
      if (Math.abs(a.nx) > 1.12) {
        state.rescues++; state.hp = Math.min(state.maxHp, state.hp + a.heal);
        state.score += 500; state.p1.score += settings.players === 2 ? 250 : 500;
        if (settings.players === 2) state.p2.score += 250;
        AudioEngine.sfxRescue();
        addFloat(W * 0.5, H * 0.36, '救援成功！' + a.name + ' 撤離 +' + a.heal + ' HP!', '#34d399', 1.25);
        state.allies.splice(i, 1);
      }
    }

    for (let i = state.projectiles.length - 1; i >= 0; i--) {
      const pr = state.projectiles[i];
      if (pr.hitFlash > 0) pr.hitFlash -= dt;
      if (!pr.trail) pr.trail = [];
      pr.trail.push({ nx: pr.nx, z: pr.z });
      if (pr.trail.length > 7) pr.trail.shift();
      pr.z += pr.spd * sdt;
      pr.nx += (pr.targetNx - pr.nx) * sdt * 1.4;
      pr.rot += sdt * 4.8;
      if (pr.z >= 1.0) { damagePlayer(pr.dmg, pr.label, false); state.projectiles.splice(i, 1); }
    }

    // Enemies + Giant Boss Multi-Action AI (v10.0 Aggressive & High-Pressure)
    for (let i = state.enemies.length - 1; i >= 0; i--) {
      const e = state.enemies[i];
      if (e.hitFlash > 0) e.hitFlash -= dt;
      if (e.pounceFlash > 0) e.pounceFlash = Math.max(0, e.pounceFlash - dt);
      if (e.displayHp > e.hp) e.displayHp = Math.max(e.hp, e.displayHp - e.maxHp * dt * 1.15);
      if (e.isBoss && !e.phase2Triggered && e.hp > 0 && e.hp <= e.maxHp * 0.5) {
        e.phase2Triggered = true;
        e.spd *= 1.35;
        e.ringTime = Math.max(1.85, e.ringTime / 1.35);
        state.slowMoTimer = 0.35;
        state.slowMoScale = 0.3;
        state.slowMoMode = 'boss_phase2';
        state.bossRageZoomTimer = 0.75;
        state.bossRageBannerTimer = 2.4;
        state.bossStrobeTimer = Math.max(state.bossStrobeTimer, 2.8);
        AudioEngine.sfxBossPhase2();
        triggerShake(15, 0.42);
        state.flashTimer = 0.28;
        triggerEdgePulse('#ef4444', 0.65);
        if (!e.partBroken) triggerBossPartBreak(e);
        showMedal('⚠️ 異常狂暴 PHASE 2！');
        showRadio('⚠️ ' + e.name + ' 進入異常狂暴 PHASE 2！攻速與彈幕密度再飆升 35%！', 3.2);
        if (typeof ThreeEngine !== 'undefined' && ThreeEngine.spawnBossRageFountain) {
          ThreeEngine.spawnBossRageFountain(e.nx, e.z);
        }
      }
      if (e.burnTimer > 0) {
        e.burnTimer -= sdt; e.hp -= 18 * sdt;
        if (e.hp <= 0) { cleanupDeadEnemies(state.p1); continue; }
      }
      if (e.freezeTimer > 0) e.freezeTimer -= sdt;
      if (e.stunTimer > 0) {
        e.stunTimer -= sdt;
        if (e.isBoss && e.stunTimer <= 0) { e.bossAnim = 'advance'; e.lungeOffset = 0; e.redRushTimer = 0; e.abilityCd = e.phase2Triggered ? 0.68 : 0.95; }
        continue;
      }

      const slowMult = e.freezeTimer > 0 ? 0.35 : 1.0;
      const esdt = sdt * slowMult;
      const moveSpdMult = ((settings.players === 2 || isOnlineCoop()) ? 1.35 : 1.0) * (settings.campaign === 'raccoon' ? 1.25 : 1.0);
      if (e.isBoss) {
        // v11.1 Boss high-speed lateral orbit (+60%, Phase 2 +35%, scaled by 2P & RE)
        const bossOrbitSpd = 1.3 * 1.60 * (e.phase2Triggered ? 1.35 : 1.0) * Math.min(1.65, moveSpdMult);
        e.phaseT += esdt * bossOrbitSpd;
        const bossAmp = Math.max(e.sway || 0.055, 0.065) * 3.2;
        e.nx = Math.max(-0.68, Math.min(0.68, e.baseNx + Math.sin(e.phaseT) * bossAmp));
      } else {
        // v11.1 Non-boss lateral dodge & serpentine weaving frequency scaled by 2P & RE
        e.phaseT += esdt * (e.ability === 'zig' ? 2.5 : 1.3) * 1.70 * Math.min(1.55, moveSpdMult);
        if (e.sway > 0) e.nx = Math.max(-0.84, Math.min(0.84, e.baseNx + Math.sin(e.phaseT) * e.sway * 2.25));
      }

      if (e.isBoss) {
        // v12.0 Stalker Boss AI: Mid-chapter Ambush retreat OR Side-Room Retreat every 30% HP drop
        if (e.isStalkerAmbush) {
          e.retreatTimer = (e.retreatTimer || 0) - esdt;
          if (e.retreatTimer <= 0 || e.hp <= (e.retreatHpThreshold || 0)) {
            if (typeof ThreeEngine !== 'undefined' && ThreeEngine.triggerDoorBreach) ThreeEngine.triggerDoorBreach(1.2);
            AudioEngine.sfxBlastDoor();
            state.score += 800;
            if (state.p1) state.p1.score += 800;
            grantRandomSecondaryAmmo(state.p1, 1, 2);
            if (settings.players === 2) grantRandomSecondaryAmmo(state.p2, 1, 2);
            addFloat(W * 0.5, H * 0.30, '🚪 追蹤者暫時撤退！+800', '#38bdf8', 1.25);
            showRadio('追蹤者受挫暫時撤退至側廊，保持警戒！', 3.0);
            if (settings.campaign === 'raccoon') grantRandomReWeaponMod('擊退追蹤者');
            if (state.bossEntity === e) state.bossEntity = null;
            state.enemies.splice(i, 1);
            continue;
          }
        } else if (e.bossAnim === 'retreat_side') {
          e.retreatDuration = (e.retreatDuration || 0) - dt;
          if (e.retreatDuration <= 0.25 && !e.ghostTeaseDone) {
            e.ghostTeaseDone = true;
            if (settings.jumpScareEnabled && (state.jumpScareCd || 0) <= 0) {
              triggerJumpScare('boss_ghost', false);
            }
          }
          if (e.retreatDuration <= 0) {
            e.bossAnim = 'advance';
            e.nx = (e.retreatSide || 1) * 0.52;
            e.baseNx = e.nx;
            e.z = 0.28;
            if (typeof ThreeEngine !== 'undefined' && ThreeEngine.triggerDoorBreach) ThreeEngine.triggerDoorBreach(1.8);
            if (settings.campaign === 'raccoon') {
              if (typeof ThreeEngine !== 'undefined' && ThreeEngine.triggerFlashlightFlicker) ThreeEngine.triggerFlashlightFlicker(1.1);
              state.flashlightFlickerTimer = Math.max(state.flashlightFlickerTimer || 0, 1.1);
            }
            AudioEngine.sfxBlastDoor();
            AudioEngine.sfxBossRoar();
            showRadio('⚠ 追蹤者破門殺回！準備攔截紅光突襲！', 2.8);
            triggerShake(13, 0.45);
            if (Math.random() < 0.55) startBossRedRush(e);
            else spawnBossBullseyes(e);
          }
          continue;
        } else if (e.stalkerNextRetreatRatio > 0.05 && (e.hp / Math.max(1, e.maxHp)) <= e.stalkerNextRetreatRatio) {
          e.stalkerNextRetreatRatio -= 0.30;
          e.bossAnim = 'retreat_side';
          e.ghostTeaseDone = false;
          e.retreatSide = Math.random() < 0.5 ? -1 : 1;
          e.retreatDuration = 3.0 + Math.random() * 1.0;
          e.bullseyes = [];
          e.redRushTimer = 0;
          if (AudioEngine.sfxReTyrantStomp) AudioEngine.sfxReTyrantStomp();
          AudioEngine.sfxBlastDoor();
          showRadio('⚠ 魔王遁入側房！' + e.retreatDuration.toFixed(1) + ' 秒後破門偷襲！', 3.0);
          continue;
        }

        // Colossal stride toward z ~ 0.50
        if (e.z < 0.50) {
          e.z = Math.min(0.50, e.z + e.spd * esdt);
          if (Math.sin(state.elapsed * 3.5) > 0.96) triggerShake(3, 0.08);
        }
        if (e.key === 'e_scp682') e.hp = Math.min(e.maxHp, e.hp + 7 * esdt);

        if (e.bossAnim === 'windup') {
          // Countdown all bullseyes
          let expired = false;
          for (let bIdx = 0; bIdx < e.bullseyes.length; bIdx++) {
            e.bullseyes[bIdx].timer -= esdt;
            if (e.bullseyes[bIdx].timer <= 0) expired = true;
          }
          if (expired) {
            // Player failed to break bullseye -> Boss executes dramatic Forward Lunge Attack!
            e.bullseyes = [];
            e.bossAnim = 'lunge';
            e.animTimer = 0.55;
            e.lungeOffset = 0.36;
            damagePlayer(e.dmg, e.name, true);
          }
        } else if (e.bossAnim === 'red_rush') {
          e.redRushTimer -= esdt;
          if (e.redRushTimer <= 0) {
            e.bossAnim = 'lunge';
            e.animTimer = 0.48;
            e.lungeOffset = 0.42;
            damagePlayer(Math.round(e.dmg * 1.1), e.name + ' 紅光重擊', true);
          }
        } else if (e.bossAnim === 'lunge') {
          e.animTimer -= dt;
          e.lungeOffset = Math.max(0, e.lungeOffset - dt * 0.72);
          if (e.animTimer <= 0) {
            e.bossAnim = 'advance';
            e.lungeOffset = 0;
            e.abilityCd = e.phase2Triggered ? 0.72 : 1.05;
          }
        } else {
          // v12.4 High-frequency alternating red interrupt bullseyes & mandatory cover full-screen red rush
          e.abilityCd -= esdt;
          if (e.abilityCd <= 0 && e.z >= 0.18) {
            const doRush = e.lastBossMove === 'windup'
              ? true
              : (e.lastBossMove === 'red_rush' ? false : Math.random() < (e.phase2Triggered ? 0.56 : 0.48));
            if (doRush) {
              startBossRedRush(e);
            } else {
              spawnBossBullseyes(e);
              if (settings.campaign !== 'raccoon' && e.key === 'e_scp001' && state.enemies.length < 3) {
                spawnEnemy('e_scp076', (Math.random() < 0.5 ? -0.62 : 0.62), 0.14);
              }
            }
          }
          e.throwCd -= esdt;
          const maxBossProj = e.phase2Triggered ? 6 : 4;
          if (e.throwCd <= 0 && e.z >= 0.20 && state.projectiles.length < maxBossProj) {
            spawnBossProjectile(e);
            e.throwCd = e.phase2Triggered ? (1.25 + Math.random() * 0.45) : (1.85 + Math.random() * 0.60);
          }
        }
      } else {
        // v12.4 Classic Light-Gun Face-Lunge (Lunge): sprint toward camera with 1.1s countdown!
        if (e.lungeState) {
          e.lungeState.timer -= esdt;
          e.z = Math.min(0.94, e.z + esdt * 1.15);
          e.nx += (0 - e.nx) * Math.min(1, esdt * 4.5);
          e.baseNx = e.nx;
          if (e.lungeState.timer <= 0) {
            e.lungeState = null;
            e.lungeDone = true;
            state.clawSlashTimer = 0.55;
            if (AudioEngine.sfxLungeBite) AudioEngine.sfxLungeBite();
            damagePlayer(Math.round(e.dmg * 1.45), e.name + ' 貼臉撲咬', true);
            pushCombatFeed('🩸 遭【' + e.name + '】貼臉撲咬重創！', '#f43f5e');
            e.z = 0.50;
          }
          continue;
        }
        if (isLungeCapable(e) && !e.lungeDone && !e.chargeRing && e.stunTimer <= 0 && e.z >= 0.52 && e.z < 0.88) {
          const lHp = Math.max(40, Math.round(e.maxHp * 0.45));
          e.lungeState = { timer: 1.1, maxTime: 1.1, hp: lHp, maxHp: lHp };
          e.pounceFlash = 0.5;
          AudioEngine.sfxBlink();
          pushCombatFeed('⚠️【' + e.name + '】貼臉撲擊！快射爆弱點！', '#fb7185');
          continue;
        }
        if (e.ability === 'blink') {
          e.abilityCd -= esdt;
          if (e.abilityCd <= 0) {
            e.z += 0.25; e.baseNx = Math.max(-0.78, Math.min(0.78, e.baseNx + (Math.random() - 0.5) * 0.76));
            e.nx = e.baseNx; e.abilityCd = 0.78; AudioEngine.sfxScp173Scrape(); AudioEngine.sfxBlink();
          }
        } else {
          e.z += e.spd * esdt;
        }
        if (e.ability === 'summon') {
          e.abilityCd -= esdt;
          if (e.abilityCd <= 0 && state.enemies.length < maxOnScreen + 1) {
            const sumKey = settings.campaign === 'raccoon' ? 're_mob_hospital_patient' : 'e_scp0492';
            spawnEnemy(sumKey, Math.max(-0.8, Math.min(0.8, e.nx + (Math.random() < 0.5 ? -0.25 : 0.25))), Math.max(0.08, e.z - 0.05));
            e.abilityCd = 1.9;
          }
        } else if (e.ability === 'decoy') {
          e.abilityCd -= esdt;
          if (e.abilityCd <= 0 && state.enemies.length < maxOnScreen + 1) {
            const decKey = settings.campaign === 'raccoon' ? 're_mob_subway_spark' : 'e_decoy';
            spawnEnemy(decKey, Math.max(-0.8, Math.min(0.8, -e.nx)), Math.max(0.1, e.z));
            e.abilityCd = 1.7;
          }
        }
        // v12.4 Aggressive common mobs attack earlier (z >= 0.24) with 45% shorter cooldowns
        if (e.tier === 'common' && e.z >= 0.24 && e.z < 0.88) {
          e.attackCd -= esdt;
          if (e.attackCd <= 0) {
            if (e.z >= 0.62) {
              e.z = Math.min(0.96, e.z + 0.20);
              e.pounceFlash = 0.35;
              AudioEngine.sfxBlink();
              e.attackCd = 0.85 + Math.random() * 0.35;
            } else if (state.projectiles.length < 6) {
              spawnMobRedBolt(e);
              e.attackCd = 0.95 + Math.random() * 0.40;
            } else {
              e.attackCd = 0.38;
            }
          }
        }
        // v12.4 High-Frequency Active Counter-Attacking Elite & Epic Archetypes (45% shorter CDs)
        if ((e.tier === 'elite' || e.tier === 'epic') && e.z >= 0.12 && e.z < 0.86) {
          if (e.chargeRing) {
            e.chargeRing.timer -= esdt;
            if (e.chargeRing.timer <= 0) {
              const cKind = e.chargeRing.kind;
              e.chargeRing = null;
              if (cKind === 'teleport') {
                e.z = 0.88;
                e.baseNx = Math.max(-0.42, Math.min(0.42, (Math.random() - 0.5) * 0.6));
                e.nx = e.baseNx;
                AudioEngine.sfxBlink();
                damagePlayer(Math.round((e.tier === 'epic' ? 16 : 12) * (settings.campaign === 'raccoon' ? 0.78 : 1.0)), e.name + ' 瞬移爪擊', true);
                pushCombatFeed('⚡ ' + e.name + ' 瞬移貼臉爪擊！', '#c084fc');
                e.z = 0.52;
                e.chargeCd = 0.80 + Math.random() * 0.35;
              } else {
                e.z = Math.min(0.92, e.z + 0.24);
                damagePlayer(Math.round((e.tier === 'epic' ? 18 : 13) * (settings.campaign === 'raccoon' ? 0.78 : 1.0)), e.name + ' 蓄力重衝', true);
                pushCombatFeed('💥 ' + e.name + ' 蓄力重衝命中！', '#f43f5e');
                e.chargeCd = 0.85 + Math.random() * 0.35;
              }
            }
          } else if (e.counterType === 'ranged') {
            e.throwCd -= esdt;
            if (e.throwCd <= 0 && state.projectiles.length < 6) {
              spawnEliteProjectile(e);
              showTipOnce('elite_ranged', '遠程異常怪發射能量球／瘟疫彈！直接射爆可空中攔截！');
              e.throwCd = (e.tier === 'epic' ? 0.68 : 0.90) + Math.random() * 0.32;
            }
          } else if (e.counterType === 'teleport') {
            e.chargeCd -= esdt;
            if (e.chargeCd <= 0 && e.z >= 0.12) {
              const rHp = e.tier === 'epic' ? 88 : 54;
              e.chargeRing = { kind: 'teleport', hp: rHp, maxHp: rHp, timer: 1.85, maxTime: 1.85 };
              e.chargeCd = 0.80 + Math.random() * 0.35;
              AudioEngine.sfxBlink();
              showTipOnce('elite_tp', '瞬移怪出現「瞬移預告圈」！準星拉過去打斷就硬直！');
            }
          } else {
            e.chargeCd -= esdt;
            if (e.chargeCd <= 0 && e.z >= 0.12) {
              const rHp = e.tier === 'epic' ? 98 : 62;
              e.chargeRing = { kind: 'charge', hp: rHp, maxHp: rHp, timer: 1.95, maxTime: 1.95 };
              e.chargeCd = 0.85 + Math.random() * 0.35;
              AudioEngine.sfxBossRoar();
              showTipOnce('elite_charge', '蓄力重衝怪全身亮紅光！點爆胸口打斷圈直接倒地暴擊！');
            }
          }
        }
        if (e.z >= 1.0) {
          e.chargeRing = null;
          damagePlayer(e.dmg, e.name, true);
          if (e.ability === 'decoyUnit') state.enemies.splice(i, 1);
          else e.z = 0.54;
        }
      }
    }

    for (let i = state.particles.length - 1; i >= 0; i--) {
      const pt = state.particles[i];
      pt.x += pt.vx * dt; pt.y += pt.vy * dt; pt.vy += 340 * dt; pt.life -= dt;
      if (pt.life <= 0) state.particles.splice(i, 1);
    }
    for (let i = state.floats.length - 1; i >= 0; i--) {
      const fl = state.floats[i];
      fl.y -= 44 * dt; fl.life -= dt;
      if (fl.life <= 0) state.floats.splice(i, 1);
    }
    for (let i = state.vfxSprites.length - 1; i >= 0; i--) {
      const vf = state.vfxSprites[i];
      vf.life -= dt; vf.rot += vf.rotSpeed * dt;
      if (vf.life <= 0) state.vfxSprites.splice(i, 1);
    }
    for (let i = state.shockwaves.length - 1; i >= 0; i--) {
      const sw = state.shockwaves[i];
      sw.life -= dt;
      if (sw.life <= 0) state.shockwaves.splice(i, 1);
    }
    for (let i = state.shells.length - 1; i >= 0; i--) {
      const sh = state.shells[i];
      sh.life -= dt;
      sh.x += sh.vx * dt;
      sh.y += sh.vy * dt;
      sh.vy += 880 * dt;
      sh.rot += sh.vrot * dt;
      if (sh.life <= 0) state.shells.splice(i, 1);
    }
    if (state.edgePulse && state.edgePulse.timer > 0) state.edgePulse.timer = Math.max(0, state.edgePulse.timer - dt);
    if (state.bossStrobeTimer > 0) state.bossStrobeTimer = Math.max(0, state.bossStrobeTimer - dt);
    for (let i = state.beams.length - 1; i >= 0; i--) {
      state.beams[i].life -= dt;
      if (state.beams[i].life <= 0) state.beams.splice(i, 1);
    }

    updateHudDom(false);
    if (isOnlineHost()) {
      net.snapTimer += dt;
      if (net.snapTimer >= 0.055) { net.snapTimer = 0; netSendSnapshot(); }
    }
  }

  // ---------- Cached HUD Sync ----------
  function setCached(key, val, fn) { if (hudCache[key] !== val) { hudCache[key] = val; fn(val); } }

  function updateHudDom(force) {
    const nowHud = performance.now();
    if (!force && nowHud - lastHudSyncAt < 90) return;
    lastHudSyncAt = nowHud;
    if (force) hudCache = {};
    const p1Sc = String(state.p1.score).padStart(6, '0').replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    setCached('p1sc', p1Sc, () => { dom.plateP1.textContent = state.p1.op.name + ' · ' + p1Sc; });
    if (settings.players === 2) {
      const p2Sc = String(state.p2.score).padStart(6, '0').replace(/\B(?=(\d{3})+(?!\d))/g, ',');
      setCached('p2sc', p2Sc, () => { dom.plateP2.textContent = state.p2.op.name + ' · ' + p2Sc; });
    }

    const isBossRush = settings.mode === 'boss_rush' && state.bossRush.active;
    const totalStages = getActiveStages().length;
    const stStr = isBossRush
      ? ('BOSS RUSH ' + (state.bossRush.idx + 1) + '/' + state.bossRush.total)
      : (settings.mode === 'campaign'
        ? (settings.campaign === 'raccoon' ? '拉昆 ' : '區域 ') + (state.stageIdx + 1) + '/' + totalStages + ' (' + (state.segIdx + 1) + '/3)'
        : 'WAVE ' + state.waveNum + ' (' + (state.segIdx + 1) + '/3)');
    setCached('st', stStr, () => { dom.plateStage.textContent = stStr; });
    setCached('nav', rail.navLabel, () => { dom.plateNav.textContent = rail.navLabel; });

    const multVal = (1 + Math.min(2.0, Math.floor(state.combo / 10) * 0.5)).toFixed(1);
    setCached('combo', state.combo + '|' + multVal, () => {
      dom.plateCombo.style.display = state.combo >= 2 ? 'block' : 'none';
      dom.plateCombo.classList.toggle('fever', state.combo >= 15);
      dom.plateCombo.textContent = state.combo >= 15 ? ('🔥 FEVER ' + state.combo + '擊 ×' + multVal) : ('連擊 ' + state.combo + '擊 ×' + multVal);
    });
    setCached('routeTrack', state.phase + '|' + state.segIdx + '|' + (isBossRush ? 1 : 0), () => {
      dom.routeTrack.style.display = (!isBossRush && state.phase === 'playing') ? 'flex' : 'none';
      const nodes = [dom.rt0, dom.rt1, dom.rt2];
      for (let idx = 0; idx < 3; idx++) {
        nodes[idx].className = 'rt-node' + (idx < state.segIdx ? ' done' : (idx === state.segIdx ? (idx === 2 ? ' boss-now' : ' now') : ''));
      }
    });

    const hpPct = Math.round((state.hp / state.maxHp) * 100);
    setCached('hp', hpPct + '|' + Math.ceil(state.hp), () => {
      dom.hpFill.style.width = hpPct + '%';
      dom.hpFill.classList.toggle('danger', hpPct <= 35);
      dom.hpText.textContent = Math.ceil(state.hp) + '/' + state.maxHp;
    });

    const b = state.bossEntity;
    const has3d = !!(b && typeof ThreeEngine !== 'undefined' && ThreeEngine.hasBossGlb && ThreeEngine.hasBossGlb(b.key));
    const bk = b ? (b.name + '|' + Math.ceil(b.hp) + '|' + (has3d ? '3d' : '2d')) : 'none';
    setCached('boss', bk, () => {
      if (b && b.hp > 0) {
        dom.bossBarWrap.style.display = 'block';
        dom.bossName.textContent = b.name;
        if (dom.boss3dBadge) dom.boss3dBadge.classList.toggle('show', has3d);
        const pct = Math.max(0, Math.round((b.hp / b.maxHp) * 100));
        dom.bossHpText.textContent = pct + '%';
        dom.bossFill.style.width = pct + '%';
      } else {
        dom.bossBarWrap.style.display = 'none';
        if (dom.boss3dBadge) dom.boss3dBadge.classList.remove('show');
      }
    });

    const p1 = getLocalPlayer();
    const sk1Pct = Math.round(p1.skillCharge);
    const needReload1 = state.phase === 'playing' && p1.weapon === p1.primaryId && p1.mgMag <= 0 && p1.reloading <= 0 && p1.odTimer <= 0;
    const s0 = p1.loadout[0], s1 = p1.loadout[1], s2 = p1.loadout[2];
    const justReady = state.phase === 'playing' && isRedAttackImminent(0.45) && p1.dodgeCd <= 0 && p1.dodgeTimer <= 0;
    const totalReMods = settings.campaign === 'raccoon' ? getTotalReModLv() : 0;
    const p1Key = state.phase + '|' + settings.players + '|' + settings.thumbSide + '|' + p1.weapon + '|' + p1.mgMag + '|' + (p1.reloading > 0 ? p1.reloadMode : 'no') + '|' + s0 + '|' + s1 + ':' + p1.ammo[s1] + '|' + s2 + ':' + p1.ammo[s2] + '|' + sk1Pct + '|' + (p1.odTimer > 0) + '|' + (p1.dodgeTimer > 0) + '|' + Math.ceil(p1.dodgeCd) + '|' + needReload1 + '|' + justReady + '|m' + totalReMods;
    setCached('p1pod', p1Key, () => {
      dom.wSlot0Btn.firstChild.nodeValue = '1 ' + WEAPONS[s0].name + (totalReMods > 0 ? (' 🔧+' + totalReMods) : '');
      dom.wSlot0Sub.textContent = p1.odTimer > 0 ? '無限' : (p1.reloading > 0 ? '裝填' : (p1.mgMag + '/' + p1.maxMag));
      dom.wSlot0Btn.classList.toggle('active', p1.weapon === s0);
      dom.wSlot1Btn.firstChild.nodeValue = '2 ' + WEAPONS[s1].name;
      dom.wSlot1Sub.textContent = p1.ammo[s1] + '發';
      dom.wSlot1Btn.disabled = p1.ammo[s1] <= 0;
      dom.wSlot1Btn.classList.toggle('active', p1.weapon === s1);
      dom.wSlot2Btn.firstChild.nodeValue = '3 ' + WEAPONS[s2].name;
      dom.wSlot2Sub.textContent = p1.ammo[s2] + '發';
      dom.wSlot2Btn.disabled = p1.ammo[s2] <= 0;
      dom.wSlot2Btn.classList.toggle('active', p1.weapon === s2);

      dom.magTxt1.textContent = p1.odTimer > 0 ? '無限' : (p1.reloading > 0 ? '裝填' : (p1.mgMag + '/' + p1.maxMag));
      dom.skillFill1.style.width = sk1Pct + '%';
      dom.skillFill1.classList.toggle('ready', sk1Pct >= 100);
      dom.p1SkillBtn.classList.toggle('ready', sk1Pct >= 100);
      dom.p1SkillTxt.textContent = sk1Pct >= 100 ? '點我釋放!' : sk1Pct + '%';
      dom.p1ReloadBtn.classList.toggle('empty-pulse', needReload1);
      dom.p1ReloadBtn.textContent = p1.reloading > 0 ? (p1.reloadMode === 'auto' ? '自動補彈中' : '手動快裝中') : (p1.mgMag < p1.maxMag ? '手動補彈 R' : '滿彈');
      dom.emptyReloadPrompt.style.display = 'none';

      const curW = WEAPONS[p1.weapon];
      const curRem = curW.isPrimary ? (p1.odTimer > 0 ? '無限' : (p1.mgMag + '/' + p1.maxMag)) : (p1.ammo[p1.weapon] + '發');
      dom.p1SwapSub.textContent = curW.isPrimary ? '切副武' : '回主武';
      dom.thumbDock.style.display = (state.phase === 'playing' && (settings.players === 1 || net.active)) ? 'flex' : 'none';
      dom.thumbSwapSub.textContent = curW.name + ' ' + curRem;
      dom.thumbDock.classList.toggle('left-hand', settings.thumbSide === 'left');
      dom.thumbReloadBtn.classList.toggle('reloading', p1.reloading > 0);
      dom.thumbReloadSub.textContent = p1.reloading > 0 ? (p1.reloadMode === 'auto' ? '自動裝填...' : '快裝中...') : (p1.mgMag + '/' + p1.maxMag);
      dom.thumbDodgeBtn.classList.toggle('active-dodge', p1.dodgeTimer > 0);
      dom.thumbDodgeBtn.classList.toggle('just-ready', justReady);
      dom.thumbDodgeBtn.classList.toggle('cooling', p1.dodgeCd > 0 && p1.dodgeTimer <= 0);
      dom.thumbDodgeSub.textContent = p1.dodgeTimer > 0 ? '掩護中!' : (justReady ? '⚡ 快按完美掩護!' : (p1.dodgeCd > 0 ? (Math.ceil(p1.dodgeCd) + 's') : '就緒 Shift'));
    });
    if (settings.players === 2 && !net.active) {
      const p2 = state.p2, w2 = WEAPONS[p2.weapon], sk2Pct = Math.round(p2.skillCharge);
      const needReload2 = p2.weapon === p2.primaryId && p2.mgMag <= 0 && p2.reloading <= 0 && p2.odTimer <= 0;
      const p2Key = p2.weapon + '|' + p2.mgMag + '|' + (p2.reloading > 0) + '|' + sk2Pct + '|' + needReload2;
      setCached('p2pod', p2Key, () => {
        dom.p2WpnCycle.firstChild.nodeValue = w2.name;
        dom.p2WpnSub.textContent = p2.weapon === p2.primaryId ? (p2.mgMag + '/' + p2.maxMag) : (p2.ammo[p2.weapon] + '發');
        dom.p2SkillBtn.classList.toggle('ready', sk2Pct >= 100);
        dom.p2SkillTxt.textContent = sk2Pct >= 100 ? '釋放!' : sk2Pct + '%';
        dom.p2ReloadBtn.classList.toggle('empty-pulse', needReload2);
      });
    }
  }

  // ---------- HD Realistic 5-Stage Environment Renderer with Scarlet-Dawn Depth Zoom & Turn Parallax ----------
  function drawSceneEnvironment() {
    const st = getStageData();
    const bobY = rail.walking ? Math.abs(Math.sin(rail.stepClock * 8.5)) * 12 : Math.sin(state.elapsed * 2.0) * 3;
    const reBgCfg = RE_SECTOR_PBR_KEYS[st.theme];
    const remoteBgKey = reBgCfg ? reBgCfg.bgKey : S19_BG_MAP[st.theme];
    const bgKey = 'bg_' + st.theme;
    const fallbackBgKey = reBgCfg ? ('bg_' + reBgCfg.fallbackTheme) : 'bg_site19';
    const bg = getReadyRemoteImg(remoteBgKey)
      || (reBgCfg && reBgCfg.bgFallbackKey ? getReadyRemoteImg(reBgCfg.bgFallbackKey) : null)
      || IMG[bgKey] || IMG[fallbackBgKey] || IMG.bg_site19;

    ctx.fillStyle = '#03060d';
    ctx.fillRect(0, 0, W, H);

    if (bg && bg.complete && bg.naturalWidth > 0) {
      // v8.6 Crisp HD background rendering: minimal zoom + high-quality smoothing to prevent blur
      const walkCycle = rail.walking ? (0.025 + 0.055 * (0.5 - 0.5 * Math.cos(rail.depthScroll * Math.PI * 1.4))) : (0.012 * Math.sin(state.elapsed * 1.1));
      const zoom = 1.04 + walkCycle;
      const imgRatio = bg.naturalWidth / bg.naturalHeight;
      const canRatio = W / H;
      let dw, dh;
      if (canRatio > imgRatio) {
        dw = W * zoom;
        dh = dw / imgRatio;
      } else {
        dh = H * zoom;
        dw = dh * imgRatio;
      }
      const panX = -rail.vanishOffset * W * 0.28;
      const dx = (W - dw) * 0.5 + panX;
      const dy = (H - dh) * 0.48 + bobY * 0.45;
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(bg, Math.round(dx), Math.round(dy), Math.round(dw), Math.round(dh));
    }

    // v8.6 Lighter edge vignette so sharpened 1280x720 HD corridor details remain vivid & crystal-clear
    const vig = ctx.createRadialGradient(W * 0.5, H * 0.46, Math.min(W, H) * 0.34, W * 0.5, H * 0.5, Math.max(W, H) * 0.78);
    vig.addColorStop(0, 'rgba(0, 0, 0, 0.0)');
    vig.addColorStop(1, state.bossEntity ? 'rgba(45, 5, 16, 0.34)' : 'rgba(2, 6, 16, 0.26)');
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, W, H);

    // Lightweight scene-specific live atmospheric particles (rain / embers / bubbles)
    if (st.theme === 'helipad' || st.theme === 'zombie_street') {
      if (Math.sin(state.elapsed * 7.3) > 0.975) {
        ctx.fillStyle = 'rgba(224, 242, 254, 0.18)'; ctx.fillRect(0, 0, W, H * 0.55);
      }
      ctx.strokeStyle = 'rgba(186, 230, 253, 0.22)'; ctx.lineWidth = 1.2;
      ctx.beginPath();
      for (let r = 0; r < 18; r++) {
        const rx = ((r * 83 + state.elapsed * 220) % (W + 80)) - 40;
        const ry = ((r * 131 + state.elapsed * 780) % (H + 40)) - 20;
        ctx.moveTo(rx, ry); ctx.lineTo(rx - 8, ry + 26);
      }
      ctx.stroke();
    } else if (st.theme === 'reactor') {
      ctx.fillStyle = 'rgba(251, 146, 60, 0.55)';
      for (let em = 0; em < 12; em++) {
        const ex = (em * 113 + Math.sin(state.elapsed * 2 + em) * 28) % W;
        const ey = H - ((em * 89 + state.elapsed * 72) % H);
        ctx.fillRect(ex, ey, 3, 3);
      }
    } else if (st.theme === 'underwater') {
      ctx.fillStyle = 'rgba(165, 243, 252, 0.28)';
      for (let b = 0; b < 10; b++) {
        ctx.beginPath();
        ctx.arc((b * 127 + state.elapsed * 16) % W, H - ((b * 91 + state.elapsed * 42) % H), 2.5 + (b % 3), 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (st.theme === 'flesh' || st.theme === 'catacomb_vault') {
      ctx.fillStyle = 'rgba(239, 68, 68, 0.42)';
      for (let sp = 0; sp < 14; sp++) {
        const sx = (sp * 97 + Math.sin(state.elapsed * 1.6 + sp) * 34) % W;
        const sy = H - ((sp * 79 + state.elapsed * 32) % H);
        ctx.beginPath(); ctx.arc(sx, sy, 2.2 + (sp % 3), 0, Math.PI * 2); ctx.fill();
      }
    } else if (st.theme === 'armory' || st.theme === 're_mansion' || st.theme === 'horror_hospital') {
      ctx.fillStyle = 'rgba(250, 204, 21, 0.55)';
      for (let sk = 0; sk < 10; sk++) {
        const sx = (sk * 139 + state.elapsed * 95) % W;
        const sy = ((sk * 83 + state.elapsed * 160) % H);
        ctx.fillRect(sx, sy, 3, 2);
      }
    } else if (st.theme === 'sra_core') {
      ctx.fillStyle = 'rgba(34, 211, 238, 0.48)';
      for (let m = 0; m < 14; m++) {
        const mx = (m * 103 + Math.cos(state.elapsed * 2.2 + m) * 24) % W;
        const my = H - ((m * 73 + state.elapsed * 58) % H);
        ctx.fillRect(mx, my, 2.5, 6);
      }
    }

    // Sleek holographic floor guide chevrons ONLY during automatic forward walking / turning!
    if (rail.walking) {
      ctx.save();
      ctx.strokeStyle = st.accent;
      for (let k = 0; k < 4; k++) {
        const z = ((k / 4 + rail.depthScroll * 1.4) % 1.0);
        const pM = project(0, z, 0);
        ctx.globalAlpha = (1 - Math.abs(z - 0.55)) * 0.65;
        ctx.lineWidth = 2 + z * 2.5;
        ctx.beginPath();
        ctx.moveTo(pM.x - 36 * z, pM.y - 2);
        ctx.lineTo(pM.x, pM.y - 16 * z - 2);
        ctx.lineTo(pM.x + 36 * z, pM.y - 2);
        ctx.stroke();
      }
      ctx.restore();
    }

    if (state.p1.odTimer > 0 || state.p2.odTimer > 0) {
      ctx.strokeStyle = 'rgba(244, 114, 182, ' + (0.45 + 0.35 * Math.sin(state.elapsed * 14)).toFixed(2) + ')';
      ctx.lineWidth = 10; ctx.strokeRect(5, 5, W - 10, H - 10);
    } else if (state.p1.shieldTimer > 0 || state.p2.shieldTimer > 0) {
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.65)'; ctx.lineWidth = 10; ctx.strokeRect(5, 5, W - 10, H - 10);
    }
  }

  // ---------- Third-Person Operator (Fix #5: Auto-Fade when reticle aims near operator) ----------
  // ---------- DOOM 2016 Style First-Person Hands & 6-Weapon Viewmodel ----------
  function drawFallbackRealisticWeapon(c, wId, rawId, spriteW, spriteH, isReMode) {
    c.save();
    const isPistol = rawId === 're_p_9mm' || wId === 'magnum';
    const isSmg = rawId === 're_p_smg' || wId === 'mg';
    const isShotgun = wId === 'sg';
    const isRpg = wId === 'rpg';
    // Gloved tactical hand
    c.fillStyle = '#1f2937';
    c.strokeStyle = '#0f172a';
    c.lineWidth = 2;
    c.beginPath();
    c.roundRect(-spriteW * 0.14, -spriteH * 0.34, spriteW * 0.34, spriteH * 0.36, 12);
    c.fill(); c.stroke();
    // Main gun body / slide / receiver
    const gunGrad = c.createLinearGradient(-spriteW * 0.28, -spriteH * 0.72, spriteW * 0.18, -spriteH * 0.25);
    gunGrad.addColorStop(0, '#475569');
    gunGrad.addColorStop(0.5, '#1e293b');
    gunGrad.addColorStop(1, '#090d16');
    c.fillStyle = gunGrad;
    c.strokeStyle = isReMode ? '#64748b' : '#38bdf8';
    c.lineWidth = 1.6;
    if (isPistol) {
      c.beginPath();
      c.moveTo(-spriteW * 0.22, -spriteH * 0.66);
      c.lineTo(spriteW * 0.08, -spriteH * 0.62);
      c.lineTo(spriteW * 0.16, -spriteH * 0.38);
      c.lineTo(spriteW * 0.04, -spriteH * 0.36);
      c.lineTo(-spriteW * 0.02, -spriteH * 0.50);
      c.lineTo(-spriteW * 0.22, -spriteH * 0.54);
      c.closePath();
      c.fill(); c.stroke();
      // Red tactical laser sight module under barrel for Victor's 9mm
      if (rawId === 're_p_9mm') {
        c.fillStyle = '#ef4444';
        c.fillRect(-spriteW * 0.21, -spriteH * 0.55, spriteW * 0.06, spriteH * 0.04);
      }
      // Barrel tip
      c.fillStyle = '#020617';
      c.fillRect(-spriteW * 0.24, -spriteH * 0.64, spriteW * 0.04, spriteH * 0.06);
    } else if (isShotgun || isRpg) {
      c.beginPath();
      c.roundRect(-spriteW * 0.34, -spriteH * 0.72, spriteW * 0.56, spriteH * 0.16, 4);
      c.fill(); c.stroke();
      c.fillStyle = isShotgun ? '#78350f' : '#365314';
      c.fillRect(-spriteW * 0.18, -spriteH * 0.56, spriteW * 0.24, spriteH * 0.08);
      c.fillStyle = '#020617';
      c.fillRect(-spriteW * 0.38, -spriteH * 0.70, spriteW * 0.05, spriteH * 0.12);
    } else if (isSmg) {
      c.beginPath();
      c.roundRect(-spriteW * 0.28, -spriteH * 0.68, spriteW * 0.44, spriteH * 0.17, 5);
      c.fill(); c.stroke();
      // Curved magazine & holo sight
      c.fillStyle = '#0f172a';
      c.fillRect(-spriteW * 0.10, -spriteH * 0.51, spriteW * 0.06, spriteH * 0.16);
      c.fillRect(-spriteW * 0.08, -spriteH * 0.74, spriteW * 0.10, spriteH * 0.06);
      c.fillStyle = '#4ade80';
      c.fillRect(-spriteW * 0.04, -spriteH * 0.725, spriteW * 0.025, spriteH * 0.025);
    } else {
      // Tactical silenced burst rifle (ZERO)
      c.beginPath();
      c.roundRect(-spriteW * 0.30, -spriteH * 0.68, spriteW * 0.50, spriteH * 0.15, 4);
      c.fill(); c.stroke();
      // Suppressor
      c.fillStyle = '#0f172a';
      c.fillRect(-spriteW * 0.42, -spriteH * 0.65, spriteW * 0.13, spriteH * 0.075);
      // Scope
      c.fillStyle = '#1e293b';
      c.fillRect(-spriteW * 0.08, -spriteH * 0.76, spriteW * 0.16, spriteH * 0.08);
      c.fillStyle = '#f43f5e';
      c.fillRect(-spriteW * 0.01, -spriteH * 0.73, spriteW * 0.025, spriteH * 0.025);
    }
    c.restore();
  }

  function drawFirstPersonWeapon(p) {
    const isPortrait = H > W;
    const isReMode = settings.campaign === 'raccoon';
    const rawId = (p.odTimer > 0 && !isReMode) ? 'rail' : p.weapon;
    const w = WEAPONS[rawId] || (isReMode ? WEAPONS.re_p_9mm : WEAPONS.p_mg);
    const wId = w.fpStyle || 'mg';
    const accent = isReMode ? '#fbbf24' : (p.odTimer > 0 ? '#f472b6' : w.color);
    let spr = null;
    if (isReMode) {
      const reKeys = [
        w.reFpKey,
        w.reFpFallbackKey,
        RE_FP_WEAPON_MAP[rawId],
        RE_FP_WEAPON_MAP[wId],
        (typeof RE_WEAPON_CARD_KEYS_20 !== 'undefined' && RE_WEAPON_CARD_KEYS_20[rawId]) || null
      ];
      for (let k = 0; k < reKeys.length; k++) {
        if (reKeys[k]) {
          const im = getReadyRemoteImg(reKeys[k]);
          if (im) { spr = im; break; }
        }
      }
    }
    if (!spr) spr = IMG['fp_' + wId] || IMG.fp_rifle || IMG.fp_mg;

    const aimNormX = (p.aimX / W) - 0.5;
    const aimNormY = (p.aimY / H) - 0.5;
    const walkBobX = rail.walking ? Math.sin(rail.stepClock * 8.5) * 14 : Math.sin(state.elapsed * 1.9) * 3.5;
    const walkBobY = rail.walking ? Math.abs(Math.cos(rail.stepClock * 8.5)) * 12 : Math.sin(state.elapsed * 3.4) * 3.0;
    const reloadDrop = p.reloading > 0 ? (Math.sin(Math.min(1, p.reloading) * Math.PI) * 58 + 26) : 0;
    const reloadTilt = p.reloading > 0 ? -0.28 : 0;
    const dodgeDip = p.dodgeTimer > 0 ? 52 : 0;
    const vibPower = p.recoil * (p.gunVib || 1.0);
    const vibX = p.recoil > 0.02 ? Math.sin(state.elapsed * 95 + (p.gunVibSeed || 0)) * 7.5 * vibPower : 0;
    const vibY = p.recoil > 0.02 ? Math.cos(state.elapsed * 118 + (p.gunVibSeed || 0)) * 5.8 * vibPower : 0;
    const vibRot = p.recoil > 0.02 ? Math.sin(state.elapsed * 88 + (p.gunVibSeed || 0)) * 0.042 * vibPower : 0;
    const recoilKick = p.recoil * 28 * (p.gunVib || 1.0);

    // v12.2 Sleek Non-Obstructive Weapon Scale + Crisp Gun-Only Recoil Vibration (raised slightly on portrait mobile)
    const spriteW = isPortrait ? Math.min(W * 0.56, 224) : Math.min(W * 0.32, 315);
    const spriteH = spriteW * 0.75; // 4:3 viewmodel aspect ratio
    const splitFp = settings.players === 2 && !net.active;
    const baseX = (splitFp ? (p.id === 1 ? W * 0.32 : W * 0.76) : (isPortrait ? W * 0.66 : W * 0.74)) + aimNormX * 44 + walkBobX + vibX;
    const baseY = H - (isPortrait ? 78 : 32) + walkBobY + recoilKick + vibY + reloadDrop + dodgeDip;

    // Auto-fade weapon to 44% opacity if aiming into lower-right or a close monster enters gun zone!
    let obstructsView = (p.aimX > baseX - spriteW * 0.5 && p.aimY > baseY - spriteH * 0.9);
    if (!obstructsView) {
      for (let i = 0; i < state.enemies.length; i++) {
        const en = state.enemies[i];
        if (en.z > 0.64 && en.nx > 0.05) { obstructsView = true; break; }
      }
    }

    ctx.save();
    ctx.globalAlpha = obstructsView ? 0.52 : 0.96;
    ctx.translate(baseX, baseY);
    ctx.rotate(aimNormX * 0.14 + reloadTilt - p.recoil * 0.055 + vibRot);

    // Muzzle Flash Burst (60ms additive blending, zero shadowBlur!)
    if ((p.muzzleTimer > 0 || p.recoil > 0.34) && p.reloading <= 0) {
      const fx = -spriteW * 0.22, fy = -spriteH * 0.66;
      const mfSpr = IMG.vfx_muzzle_flash;
      const mfAmt = Math.max(p.recoil, (p.muzzleTimer || 0) / 0.06);
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = Math.min(0.95, mfAmt * (isReMode ? 0.92 : 1.15));
      if (isReMode) {
        // Realistic compact amber-orange gunfire flash (zero sci-fi starburst)
        const rOut = spriteW * (0.11 + mfAmt * 0.08);
        ctx.fillStyle = '#f97316';
        ctx.beginPath(); ctx.ellipse(fx, fy, rOut * 1.2, rOut * 0.78, -0.35, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#fef08a';
        ctx.beginPath(); ctx.ellipse(fx, fy, rOut * 0.78, rOut * 0.52, -0.35, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#fffbeb';
        ctx.beginPath(); ctx.arc(fx, fy, rOut * 0.32, 0, Math.PI * 2); ctx.fill();
      } else if (mfSpr && mfSpr.complete && mfSpr.naturalWidth > 0) {
        const ms = spriteW * (0.36 + mfAmt * 0.24);
        ctx.translate(fx, fy);
        ctx.rotate((state.elapsed * 37) % (Math.PI * 2));
        ctx.drawImage(mfSpr, -ms * 0.5, -ms * 0.5, ms, ms);
      } else {
        ctx.fillStyle = accent;
        ctx.beginPath(); ctx.arc(fx, fy, spriteW * (0.10 + mfAmt * 0.08), 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
    }

    // Draw transparent WebP weapon viewmodel OR built-in realistic metallic gun fallback
    if (spr && spr.complete && spr.naturalWidth > 0) {
      ctx.drawImage(spr, -spriteW * 0.52, -spriteH * 0.94, spriteW, spriteH);
    } else {
      drawFallbackRealisticWeapon(ctx, wId, rawId, spriteW, spriteH, isReMode);
    }

    // Compact diegetic ammo chip tucked cleanly on lower receiver
    const chipX = spriteW * 0.12, chipY = -spriteH * 0.24;
    ctx.fillStyle = 'rgba(2,6,23,0.82)';
    ctx.strokeStyle = (w.isPrimary && p.mgMag <= Math.max(5, Math.round(p.maxMag * 0.15))) ? '#f43f5e' : accent;
    ctx.lineWidth = 1.5;
    ctx.fillRect(chipX - 20, chipY - 9, 40, 17);
    ctx.strokeRect(chipX - 20, chipY - 9, 40, 17);
    ctx.fillStyle = (w.isPrimary && p.mgMag <= Math.max(5, Math.round(p.maxMag * 0.15))) ? '#fda4af' : '#f8fafc';
    ctx.font = '900 9.5px sans-serif'; ctx.textAlign = 'center';
    const readout = p.odTimer > 0 ? '∞' : (w.isPrimary ? (p.mgMag + '/' + p.maxMag) : (p.ammo[rawId] + '發'));
    ctx.fillText(readout, chipX, chipY + 3);

    ctx.restore();
  }

  function drawThirdPersonOperator(p) {
    const pos = getOperatorPos(p);
    const spr = IMG[p.op.sprite];
    const h = Math.min(W, H) * 0.22;
    const w = h * 0.84;

    const nearAim = Math.hypot(p.aimX - pos.x, p.aimY - (pos.y - h * 0.5)) < h * 0.72;
    ctx.save();
    ctx.globalAlpha = nearAim ? 0.45 : 0.96;

    if (p.shieldTimer > 0) {
      ctx.fillStyle = 'rgba(56, 189, 248, 0.22)'; ctx.strokeStyle = '#7dd3fc'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(pos.x, pos.y - h * 0.45, h * 0.6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }
    if (p.odTimer > 0) {
      ctx.strokeStyle = '#f472b6'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(pos.x, pos.y - h * 0.45, h * 0.54, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.fillStyle = 'rgba(0,0,0,0.52)';
    ctx.beginPath(); ctx.ellipse(pos.x, pos.y + 4, w * 0.4, h * 0.1, 0, 0, Math.PI * 2); ctx.fill();
    const tpVibX = p.recoil > 0.02 ? Math.sin(state.elapsed * 95 + (p.gunVibSeed || 0)) * 4.5 * p.recoil : 0;
    const tpVibY = p.recoil > 0.02 ? p.recoil * 6.5 : 0;
    if (spr && spr.complete && spr.naturalWidth > 0) ctx.drawImage(spr, pos.x - w * 0.5 + tpVibX, pos.y - h + tpVibY, w, h);

    if (p.recoil > 0.35) {
      const mx = pos.x + (p.id === 1 ? 24 : -24), my = pos.y - h * 0.56;
      ctx.fillStyle = '#fef08a';
      ctx.beginPath(); ctx.arc(mx, my, 12 + p.recoil * 11, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }

  function drawCrates() {
    for (let i = 0; i < state.crates.length; i++) {
      const c = state.crates[i];
      const pos = project(c.nx, c.z, -24);
      const sz = 66 * pos.scale;
      const bob = Math.sin(state.elapsed * 5.2 + c.uid) * 4 * pos.scale;
      const spr = (c.reKey ? getReadyRemoteImg(c.reKey) : null) || (c.reFallbackKey ? getReadyRemoteImg(c.reFallbackKey) : null) || IMG[c.spriteKey || (c.kind === 'ammo' ? 'item_ammo_crate' : (c.kind === 'hp' ? 'item_medkit' : 'item_energy_cell'))];
      ctx.save();
      ctx.globalAlpha = (c.life < 1.8 && Math.floor(c.life * 8) % 2 === 0) ? 0.45 : 0.98;
      // Glowing floor halo ring
      ctx.strokeStyle = c.color;
      ctx.lineWidth = Math.max(2, 2.8 * pos.scale);
      ctx.beginPath();
      ctx.ellipse(pos.x, pos.y + sz * 0.42, sz * 0.48, sz * 0.14, 0, 0, Math.PI * 2);
      ctx.stroke();

      if (spr && spr.complete && spr.naturalWidth > 0) {
        ctx.drawImage(spr, pos.x - sz * 0.56, pos.y - sz * 0.56 + bob, sz * 1.12, sz * 1.12);
      } else {
        ctx.fillStyle = '#0f172a'; ctx.strokeStyle = c.color; ctx.lineWidth = 3;
        ctx.fillRect(pos.x - sz * 0.45, pos.y - sz * 0.45, sz * 0.9, sz * 0.9);
        ctx.strokeRect(pos.x - sz * 0.45, pos.y - sz * 0.45, sz * 0.9, sz * 0.9);
      }
      ctx.font = '900 ' + Math.max(11, Math.round(13 * pos.scale)) + 'px sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.lineWidth = 3.5; ctx.strokeStyle = '#020617'; ctx.strokeText(c.label, pos.x, pos.y - sz * 0.68 + bob);
      ctx.fillStyle = c.color; ctx.fillText(c.label, pos.x, pos.y - sz * 0.68 + bob);
      ctx.restore();
    }
  }

  function drawBarrels() {
    const spr = IMG.prop_barrel;
    for (let i = 0; i < state.barrels.length; i++) {
      const br = state.barrels[i], pos = project(br.nx, br.z, 0);
      const bh = Math.min(W, H) * 0.20 * pos.scale, bw = bh * 0.68;
      const pulse = 0.55 + 0.35 * Math.sin(state.elapsed * 7.5 + br.uid);
      ctx.save();
      // Subtle floor hazard aura ring
      ctx.strokeStyle = 'rgba(251, 146, 60, ' + pulse.toFixed(2) + ')';
      ctx.lineWidth = Math.max(2, 3 * pos.scale);
      ctx.beginPath();
      ctx.ellipse(pos.x, pos.y - bh * 0.05, bw * 0.62, bh * 0.14, 0, 0, Math.PI * 2);
      ctx.stroke();

      if (spr && spr.complete && spr.naturalWidth > 0) {
        ctx.drawImage(spr, pos.x - bw * 0.5, pos.y - bh, bw, bh);
        if (br.hitFlash > 0) {
          ctx.fillStyle = 'rgba(254, 240, 138, 0.55)';
          ctx.fillRect(pos.x - bw * 0.46, pos.y - bh * 0.96, bw * 0.92, bh * 0.92);
        }
      } else {
        ctx.fillStyle = br.hitFlash > 0 ? '#fef08a' : '#dc2626';
        ctx.strokeStyle = '#fbbf24'; ctx.lineWidth = 3;
        ctx.fillRect(pos.x - bw * 0.5, pos.y - bh, bw, bh);
        ctx.strokeRect(pos.x - bw * 0.5, pos.y - bh, bw, bh);
      }

      // Crisp floating prompt above barrel
      const tagY = pos.y - bh - 8;
      ctx.font = '900 ' + Math.max(11, Math.round(13 * pos.scale)) + 'px sans-serif';
      ctx.textAlign = 'center';
      ctx.lineWidth = 3.5; ctx.strokeStyle = '#020617';
      ctx.strokeText('☢ 射爆油桶!', pos.x, tagY);
      ctx.fillStyle = '#fde047';
      ctx.fillText('☢ 射爆油桶!', pos.x, tagY);
      ctx.restore();
    }
  }

  function drawDeathGhosts() {
    for (let i = 0; i < state.deathGhosts.length; i++) {
      const g = state.deathGhosts[i], t = Math.max(0, g.life / g.maxLife);
      const spr = IMG[g.spriteKey];
      ctx.save();
      ctx.globalAlpha = t * 0.78;
      const sc = 0.6 + 0.4 * t;
      const nw = g.w * sc, nh = g.h * sc;
      if (spr && spr.complete && spr.naturalWidth > 0) {
        ctx.drawImage(spr, g.cx - nw * 0.5, g.y + (1 - t) * 28, nw, nh);
      }
      ctx.strokeStyle = g.color; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(g.cx, g.cy, (1 - t) * Math.min(g.w, 120) * 0.85, 0, Math.PI * 2); ctx.stroke();
      ctx.restore();
    }
  }

  function drawBranchChoice() {
    if (!state.branchChoice) return;
    const bc = state.branchChoice;
    const drawGate = (gx, gy, label, sub, hp, maxHp, col, bg) => {
      const ratio = Math.max(0, Math.min(1, hp / Math.max(1, maxHp || 30)));
      const bw = Math.min(W * 0.38, 198);
      const bh = 96;
      ctx.save();
      ctx.fillStyle = bg;
      ctx.strokeStyle = col;
      ctx.lineWidth = 3.5;
      ctx.fillRect(gx - bw * 0.5, gy - bh * 0.5, bw, bh);
      ctx.strokeRect(gx - bw * 0.5, gy - bh * 0.5, bw, bh);
      ctx.font = '900 ' + (W < 500 ? 12.5 : 14.5) + 'px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = col;
      ctx.fillText(label, gx, gy - 24);
      ctx.font = '800 ' + (W < 500 ? 10 : 11) + 'px sans-serif';
      ctx.fillStyle = '#e2e8f0';
      ctx.fillText(sub, gx, gy - 2);
      // HP bar
      ctx.fillStyle = 'rgba(2, 6, 23, 0.85)';
      ctx.fillRect(gx - bw * 0.38, gy + 14, bw * 0.76, 8);
      ctx.fillStyle = col;
      ctx.fillRect(gx - bw * 0.38 + 1, gy + 15, Math.max(0, (bw * 0.76 - 2) * ratio), 6);
      ctx.font = '900 11px sans-serif';
      ctx.fillStyle = '#fde047';
      ctx.fillText('射擊選擇 (' + Math.ceil(bc.timer) + 's)', gx, gy + 34);
      ctx.restore();
    };
    drawGate(W * 0.28, H * 0.44, bc.leftLabel, bc.leftSub, bc.leftHp, bc.leftMaxHp, '#34d399', 'rgba(6, 40, 30, 0.90)');
    drawGate(W * 0.72, H * 0.44, bc.rightLabel, bc.rightSub, bc.rightHp, bc.rightMaxHp, '#f43f5e', 'rgba(58, 10, 20, 0.90)');
  }

  function drawAllies() {
    for (let i = 0; i < state.allies.length; i++) {
      const a = state.allies[i];
      const pos = project(a.nx, a.z, 0);
      const ah = Math.min(W, H) * 0.24 * pos.scale, aw = ah * 0.78;
      const spr = IMG[a.key];
      ctx.fillStyle = 'rgba(0,0,0,0.45)';
      ctx.beginPath(); ctx.ellipse(pos.x, pos.y, aw * 0.36, ah * 0.08, 0, 0, Math.PI * 2); ctx.fill();
      if (spr && spr.complete && spr.naturalWidth > 0) ctx.drawImage(spr, pos.x - aw * 0.5, pos.y - ah, aw, ah);
      if (a.isHostage) {
        ctx.save();
        ctx.strokeStyle = '#22c55e';
        ctx.lineWidth = 3;
        ctx.strokeRect(pos.x - aw * 0.54, pos.y - ah - 4, aw * 1.08, ah + 8);
        ctx.fillStyle = 'rgba(6, 78, 59, 0.95)';
        ctx.fillRect(pos.x - 62, pos.y - ah - 30, 124, 22);
        ctx.strokeRect(pos.x - 62, pos.y - ah - 30, 124, 22);
        ctx.fillStyle = '#bbf7d0';
        ctx.font = '900 11.5px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('救人!禁誤傷 ' + Math.max(0, a.timer).toFixed(1) + 's', pos.x, pos.y - ah - 19);
        ctx.restore();
      } else {
        ctx.fillStyle = 'rgba(6, 78, 59, 0.94)'; ctx.strokeStyle = '#34d399'; ctx.lineWidth = 2;
        ctx.fillRect(pos.x - 50, pos.y - ah - 28, 100, 22); ctx.strokeRect(pos.x - 50, pos.y - ah - 28, 100, 22);
        ctx.fillStyle = '#6ee7b7'; ctx.font = '900 12px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText('勿射！' + a.name, pos.x, pos.y - ah - 17);
      }
    }
  }

  function drawEnemies() {
    const list = state.enemies.slice().sort((a, b) => a.z - b.z);
    for (let i = 0; i < list.length; i++) {
      const e = list[i];
      const box = getEnemyBox(e);
      const s19RemoteKey = e.isBoss ? (S19_UBOSS_MAP[e.key] || S19_BOSS_MAP[e.key]) : (S19_ELITE_MAP[e.key] || S19_MOB_MAP[e.key]);
      const spr = (e.packRefKey ? getReadyRemoteImg(e.packRefKey) : null) || (s19RemoteKey ? getReadyRemoteImg(s19RemoteKey) : null) || IMG[e.spriteKey] || IMG[e.key];
      let alpha = 1.0;
      if (e.ability === 'phase' && e.stunTimer <= 0 && e.z < 0.72) alpha = 0.4 + 0.45 * Math.abs(Math.sin(state.elapsed * 3.5 + e.uid));
      else if (e.ability === 'decoyUnit') alpha = 0.7;

      const isFarLod = !e.isBoss && box.w < 34;
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.drawImage(SHADOW_CANVAS, box.cx - box.w * 0.46, box.bottomY - box.h * 0.09, box.w * 0.92, box.h * 0.18);

      // Elite / Epic Tier Ground Aura (skipped on distant LOD)
      if (!isFarLod && (e.tier === 'elite' || e.tier === 'epic')) {
        ctx.strokeStyle = e.tier === 'epic' ? '#e879f9' : '#fbbf24';
        ctx.lineWidth = e.tier === 'epic' ? 3.5 : 2.5;
        ctx.beginPath(); ctx.ellipse(box.cx, box.bottomY, box.w * 0.46, box.h * 0.11, 0, 0, Math.PI * 2); ctx.stroke();
      }

      // Clear red imminent-attack warning ring on close SCPs
      if (!e.isBoss && e.z > 0.74) {
        ctx.strokeStyle = '#f43f5e'; ctx.lineWidth = 3.5;
        ctx.beginPath(); ctx.ellipse(box.cx, box.bottomY, box.w * 0.48, box.h * 0.13, 0, 0, Math.PI * 2); ctx.stroke();
        ctx.font = '900 12px sans-serif'; ctx.textAlign = 'center';
        ctx.fillStyle = '#fda4af'; ctx.fillText('⚠ 即將攻擊!', box.cx, box.y - 22);
      }

      // Boss Wind-Up / Stagger Visual Posture
      ctx.save();
      if (e.isBoss && e.bossAnim === 'windup') {
        const shakeX = Math.sin(state.elapsed * 28) * 6;
        ctx.translate(shakeX, -8);
      } else if (e.isBoss && e.bossAnim === 'stagger') {
        ctx.translate(0, 12);
      }
      if (spr && spr.complete && spr.naturalWidth > 0) {
        ctx.drawImage(spr, box.x, box.y, box.w, box.h);
      } else if (settings.campaign === 'raccoon') {
        ctx.fillStyle = e.isBoss ? '#450a0a' : '#1f161a';
        ctx.beginPath();
        ctx.ellipse(box.cx, box.y + box.h * 0.56, box.w * 0.34, box.h * 0.38, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(box.cx, box.y + box.h * 0.22, Math.max(8, box.w * 0.16), 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = e.isBoss ? '#f87171' : '#a3e635';
        ctx.beginPath();
        ctx.arc(box.cx - box.w * 0.06, box.y + box.h * 0.20, Math.max(2, box.w * 0.03), 0, Math.PI * 2);
        ctx.arc(box.cx + box.w * 0.06, box.y + box.h * 0.20, Math.max(2, box.w * 0.03), 0, Math.PI * 2);
        ctx.fill();
      }

      if (e.hitFlash > 0) {
        ctx.globalCompositeOperation = 'source-atop';
        ctx.fillStyle = 'rgba(255, 255, 255, 0.62)';
        ctx.fillRect(box.x, box.y, box.w, box.h);
        ctx.globalCompositeOperation = 'source-over';
      }
      ctx.restore();

      // Fix #9: Enhanced Freeze & Burn overlays
      if (e.freezeTimer > 0) {
        ctx.strokeStyle = '#67e8f9'; ctx.lineWidth = 3.5;
        ctx.strokeRect(box.x + 4, box.y + 4, box.w - 8, box.h - 8);
      }
      if (e.burnTimer > 0) {
        ctx.fillStyle = 'rgba(249, 115, 22, 0.28)';
        ctx.fillRect(box.x, box.y, box.w, box.h);
      }

      if (e.isBoss && e.phase2Triggered) {
        ctx.strokeStyle = 'rgba(244, 63, 94, 0.68)'; ctx.lineWidth = 5;
        ctx.beginPath(); ctx.ellipse(box.cx, box.bottomY, box.w * 0.52, box.h * 0.14, 0, 0, Math.PI * 2); ctx.stroke();
      }
      if (!e.isBoss && !isFarLod && (e.hp < e.maxHp || e.tier === 'elite' || e.tier === 'epic')) {
        const bw = Math.max(44, box.w * 0.64), bh = e.tier === 'epic' ? 7 : 5;
        ctx.globalAlpha = 0.94; ctx.fillStyle = '#0f172a'; ctx.fillRect(box.cx - bw * 0.5, box.y - 11, bw, bh);
        ctx.fillStyle = '#fef08a'; ctx.fillRect(box.cx - bw * 0.5, box.y - 11, bw * Math.max(0, e.displayHp / e.maxHp), bh);
        ctx.fillStyle = e.tier === 'epic' ? '#e879f9' : (e.tier === 'elite' ? '#fbbf24' : '#f43f5e');
        ctx.fillRect(box.cx - bw * 0.5, box.y - 11, bw * Math.max(0, e.hp / e.maxHp), bh);
        if (e.tier === 'elite' || e.tier === 'epic') {
          ctx.font = '900 10px sans-serif'; ctx.textAlign = 'center';
          ctx.fillStyle = e.tier === 'epic' ? '#f5d0fe' : '#fef08a';
          ctx.fillText(e.tier === 'epic' ? '史詩' : '菁英', box.cx, box.y - 15);
        }
      }

      // Active Counter-Attacking Elite / Epic Interrupt Ring (Teleport vs Heavy Charge)!
      if (!e.isBoss && e.chargeRing) {
        const cr = e.chargeRing;
        const isTp = cr.kind === 'teleport';
        const rx = box.cx;
        const ry = box.y + box.h * (isTp ? 0.32 : 0.42);
        const baseR = Math.max(24, box.w * 0.26);
        const pctT = Math.max(0, cr.timer / cr.maxTime);
        const pctH = Math.max(0, cr.hp / cr.maxHp);
        ctx.save();
        ctx.globalAlpha = 1;
        // Body aura: violet flicker for teleport, pulsing red glow for heavy charge
        const glowPulse = 0.26 + 0.24 * Math.abs(Math.sin(state.elapsed * 16));
        ctx.strokeStyle = isTp ? ('rgba(192, 132, 252, ' + (glowPulse + 0.35).toFixed(2) + ')') : ('rgba(244, 63, 94, ' + (glowPulse + 0.4).toFixed(2) + ')');
        ctx.lineWidth = 4;
        ctx.strokeRect(box.x + 2, box.y + 2, box.w - 4, box.h - 4);
        if (!isTp) {
          ctx.fillStyle = 'rgba(225, 29, 72, ' + glowPulse.toFixed(2) + ')';
          ctx.fillRect(box.x, box.y, box.w, box.h);
        }
        // Shrinking outer countdown ring
        ctx.strokeStyle = isTp ? '#c084fc' : '#fbbf24'; ctx.lineWidth = 3.5;
        ctx.beginPath(); ctx.arc(rx, ry, baseR * (1 + pctT * 0.8), 0, Math.PI * 2); ctx.stroke();
        // Inner interrupt target circle
        ctx.fillStyle = isTp ? 'rgba(139, 92, 246, 0.34)' : 'rgba(225, 29, 72, 0.36)';
        ctx.strokeStyle = isTp ? '#e879f9' : '#f43f5e'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(rx, ry, baseR, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        // Remaining ring HP arc
        ctx.strokeStyle = '#34d399'; ctx.lineWidth = 4.5;
        ctx.beginPath(); ctx.arc(rx, ry, baseR - 3, -Math.PI * 0.5, -Math.PI * 0.5 + Math.PI * 2 * pctH); ctx.stroke();
        const tag = isTp ? '⚡ 瞬移預告! 打斷' : '💥 衝鋒蓄力! 打斷';
        ctx.font = '900 11.5px sans-serif'; ctx.textAlign = 'center';
        ctx.lineWidth = 3.5; ctx.strokeStyle = '#020617';
        ctx.strokeText(tag, rx, ry - baseR - 9);
        ctx.fillStyle = isTp ? '#f5d0fe' : '#fde047';
        ctx.fillText(tag, rx, ry - baseR - 9);
        ctx.restore();
      }
      // v12.4 Face-Lunge Weakpoint & 1.1s Countdown Ring (zero shadowBlur)
      if (!e.isBoss && e.lungeState) {
        const ls = e.lungeState;
        const rx = box.cx;
        const ry = box.y + box.h * 0.36;
        const baseR = Math.max(30, Math.min(72, box.w * 0.30));
        const pctT = Math.max(0, ls.timer / ls.maxTime);
        ctx.save();
        ctx.globalAlpha = 1;
        ctx.strokeStyle = '#ef4444';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(rx, ry, baseR * (1 + pctT * 0.65), 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = 'rgba(220, 38, 38, 0.28)';
        ctx.strokeStyle = '#fde047';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(rx, ry, baseR, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.strokeStyle = '#fde047';
        ctx.lineWidth = 4.5;
        ctx.beginPath();
        ctx.arc(rx, ry, baseR - 4, -Math.PI * 0.5, -Math.PI * 0.5 + Math.PI * 2 * pctT);
        ctx.stroke();
        ctx.font = '900 12px sans-serif';
        ctx.textAlign = 'center';
        ctx.lineWidth = 3;
        ctx.strokeStyle = '#020617';
        const lTag = `撲擊 ${ls.timer.toFixed(1)}s 射爆!`;
        ctx.strokeText(lTag, rx, Math.max(76, ry - baseR - 10));
        ctx.fillStyle = '#fde047';
        ctx.fillText(lTag, rx, Math.max(76, ry - baseR - 10));
        ctx.restore();
      }

      // Giant Boss Multi-Ring Weakpoint Bullseyes! (Requirement #2)
      if (e.isBoss && e.bullseyes.length > 0) {
        ctx.globalAlpha = 1;
        for (let bIdx = 0; bIdx < e.bullseyes.length; bIdx++) {
          const be = e.bullseyes[bIdx];
          const rx = box.cx + be.offX * box.w;
          const ry = box.y + box.h * (0.44 + be.offY);
          const baseR = Math.max(36, box.w * 0.16);
          const pctTime = Math.max(0, be.timer / be.maxTime);
          const pctHp = Math.max(0, be.hp / be.maxHp);

          // 3D Self-Luminous Boss Weakpoint Halo (Pack #23)
          const wpSpr = IMG.vfx_boss_weakpoint;
          if (wpSpr && wpSpr.complete && wpSpr.naturalWidth > 0) {
            ctx.save();
            ctx.globalCompositeOperation = 'lighter';
            ctx.globalAlpha = 0.82;
            ctx.translate(rx, ry);
            ctx.rotate(state.elapsed * 2.4 + bIdx);
            const ws = baseR * 2.75;
            ctx.drawImage(wpSpr, -ws * 0.5, -ws * 0.5, ws, ws);
            ctx.restore();
          }
          // Shrinking outer amber countdown ring
          ctx.strokeStyle = '#fbbf24'; ctx.lineWidth = 4;
          ctx.beginPath(); ctx.arc(rx, ry, baseR * (1 + pctTime * 0.85), 0, Math.PI * 2); ctx.stroke();

          // Concentric red-white-gold Bullseye target!
          ctx.fillStyle = 'rgba(225, 29, 72, 0.36)'; ctx.strokeStyle = '#f43f5e'; ctx.lineWidth = 4;
          ctx.beginPath(); ctx.arc(rx, ry, baseR, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

          ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.5;
          ctx.beginPath(); ctx.arc(rx, ry, baseR * 0.62, 0, Math.PI * 2); ctx.stroke();

          ctx.fillStyle = '#fde047';
          ctx.beginPath(); ctx.arc(rx, ry, baseR * 0.24, 0, Math.PI * 2); ctx.fill();

          // Crosshair lines across bullseye
          ctx.strokeStyle = '#fef08a'; ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(rx - baseR * 1.15, ry); ctx.lineTo(rx + baseR * 1.15, ry);
          ctx.moveTo(rx, ry - baseR * 1.15); ctx.lineTo(rx, ry + baseR * 1.15);
          ctx.stroke();

          // Bullseye HP gauge arc
          ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 6;
          ctx.beginPath(); ctx.arc(rx, ry, baseR - 4, -Math.PI * 0.5, -Math.PI * 0.5 + Math.PI * 2 * pctHp); ctx.stroke();

          ctx.font = '900 13px sans-serif'; ctx.textAlign = 'center';
          ctx.lineWidth = 3; ctx.strokeStyle = '#020617';
          ctx.strokeText('◎ ' + e.bullseyeLabel, rx, ry - baseR - 10);
          ctx.fillStyle = '#fef08a'; ctx.fillText('◎ ' + e.bullseyeLabel, rx, ry - baseR - 10);
        }
      }
      ctx.restore();
    }
  }

  function drawProjectileTrailsAndTags(is3DMode) {
    if (!state.projectiles || state.projectiles.length === 0) return;
    const projFn = (is3DMode && typeof ThreeEngine !== 'undefined' && ThreeEngine.ready && ThreeEngine.projectToScreen)
      ? (nx, z) => ThreeEngine.projectToScreen(nx, z, -1.85 / 0.012)
      : (nx, z) => project(nx, z, -48);
    const placedTags = [];
    for (let i = 0; i < state.projectiles.length; i++) {
      const pr = state.projectiles[i];
      const cur = projFn(pr.nx, pr.z);
      if (!cur) continue;
      const isVenom = pr.reStyle === 'venom';
      const isFlesh = pr.reStyle === 'flesh';
      const trailOuter = isVenom ? '#84cc16' : (isFlesh ? '#b91c1c' : '#f43f5e');
      const trailInner = isVenom ? '#d9f99d' : (isFlesh ? '#fca5a5' : '#fef08a');
      // Additive tapered trail ribbons (zero shadowBlur)
      if (pr.trail && pr.trail.length > 0) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.lineCap = 'round';
        const pts = pr.trail;
        for (let t = 0; t < pts.length; t++) {
          const p0 = projFn(pts[t].nx, pts[t].z);
          const p1 = (t + 1 < pts.length) ? projFn(pts[t + 1].nx, pts[t + 1].z) : cur;
          if (!p0 || !p1) continue;
          const frac = (t + 1) / (pts.length + 1);
          ctx.globalAlpha = frac * 0.55;
          ctx.strokeStyle = trailOuter;
          ctx.lineWidth = Math.max(2, 16 * frac * (cur.scale || 1));
          ctx.beginPath(); ctx.moveTo(p0.x, p0.y); ctx.lineTo(p1.x, p1.y); ctx.stroke();
          ctx.globalAlpha = frac * 0.72;
          ctx.strokeStyle = trailInner;
          ctx.lineWidth = Math.max(1, 6 * frac * (cur.scale || 1));
          ctx.beginPath(); ctx.moveTo(p0.x, p0.y); ctx.lineTo(p1.x, p1.y); ctx.stroke();
        }
        ctx.restore();
      }
      // In 3D mode, draw crisp intercept ring & anti-overlap label so incoming projectiles are easy to shoot down
      if (is3DMode) {
        const sc = cur.scale || 1;
        const r = Math.max(16, 36 * sc);
        let tagX = cur.x;
        let tagY = cur.y - r * 1.38;
        for (let k = 0; k < placedTags.length; k++) {
          if (Math.abs(tagX - placedTags[k].x) < 92 && Math.abs(tagY - placedTags[k].y) < 19) {
            tagY -= 20;
            tagX += (k % 2 === 0 ? 18 : -18);
          }
        }
        tagX = Math.max(54, Math.min(W - 54, tagX));
        tagY = Math.max(66, Math.min(H - 120, tagY));
        placedTags.push({ x: tagX, y: tagY });
        ctx.save();
        ctx.strokeStyle = pr.z >= 0.65 ? '#ef4444' : (isVenom ? '#a3e635' : (isFlesh ? '#f87171' : '#fde047'));
        ctx.lineWidth = pr.z >= 0.65 ? 3.5 : 2.5;
        ctx.beginPath(); ctx.arc(cur.x, cur.y, r * 1.18, 0, Math.PI * 2); ctx.stroke();
        ctx.font = '900 ' + Math.max(11, Math.round(12 * sc)) + 'px sans-serif';
        ctx.textAlign = 'center'; ctx.lineWidth = 3; ctx.strokeStyle = '#020617';
        ctx.strokeText('攔截! ' + pr.label, tagX, tagY);
        ctx.fillStyle = pr.z >= 0.65 ? '#fca5a5' : (isVenom ? '#d9f99d' : (isFlesh ? '#fecaca' : '#fef08a'));
        ctx.fillText('攔截! ' + pr.label, tagX, tagY);
        ctx.restore();
      }
    }
  }

  function drawProjectiles() {
    drawProjectileTrailsAndTags(false);
    for (let i = 0; i < state.projectiles.length; i++) {
      const pr = state.projectiles[i];
      const pos = project(pr.nx, pr.z, -48);
      const r = 38 * pos.scale;
      ctx.save(); ctx.translate(pos.x, pos.y); ctx.rotate(pr.rot);
      ctx.fillStyle = pr.hitFlash > 0 ? '#ffffff' : '#1e293b'; ctx.strokeStyle = pr.color; ctx.lineWidth = 4;
      ctx.beginPath();
      for (let k = 0; k < 6; k++) {
        const a = (k / 6) * Math.PI * 2, rad = k % 2 === 0 ? r : r * 0.78;
        if (k === 0) ctx.moveTo(Math.cos(a) * rad, Math.sin(a) * rad); else ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
      }
      ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();

      ctx.save();
      ctx.strokeStyle = '#fde047'; ctx.lineWidth = 3.5; ctx.beginPath(); ctx.arc(pos.x, pos.y, r * 1.25, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.arc(pos.x, pos.y, r * 1.08, -Math.PI * 0.5, -Math.PI * 0.5 + Math.PI * 2 * Math.max(0, pr.hp / pr.maxHp)); ctx.stroke();
      ctx.font = '900 ' + Math.max(12, Math.round(14 * pos.scale)) + 'px sans-serif';
      ctx.textAlign = 'center'; ctx.lineWidth = 3; ctx.strokeStyle = '#020617';
      ctx.strokeText('攔截! ' + pr.label, pos.x, pos.y - r * 1.45);
      ctx.fillStyle = '#fef08a'; ctx.fillText('攔截! ' + pr.label, pos.x, pos.y - r * 1.45);
      ctx.restore();
    }
  }

  // v9.7 Compact Semi-Transparent Tactical Crosshair + crisp hit feedback (zero shadowBlur)
  function drawReticle(p) {
    const x = Math.max(20, Math.min(W - 20, p.aimX || W * 0.5));
    const y = Math.max(24, Math.min(Math.max(64, H - 56), p.aimY || H * 0.45));
    const hasLaserMod = settings.campaign === 'raccoon' && getReWeaponModLv('laser_sight') > 0;
    const w = WEAPONS[p.weapon] || WEAPONS.p_mg;
    const hitFrac = p.hitMarkerTimer > 0 ? Math.min(1, p.hitMarkerTimer / 0.18) : 0;
    const hitCol = p.hitMarkerCol || '#fde047';
    const isCrit = hitFrac > 0 && (hitCol === '#fde047' || hitCol === '#fb7185');
    const col = p.odTimer > 0 ? '#f472b6' : (w.color || p.color || '#38bdf8');
    const spread = (p.firing ? 4 : 0) + p.hitPulse * 5;
    const r = (p.odTimer > 0 ? 24 : (w.fpStyle === 'sg' ? 22 : 17)) + spread;
    const rot = state.elapsed * (p.firing ? 5.2 : 1.4) * (p.id === 1 ? 1 : -1);
    const hasBoss = !!(state.bossEntity && state.bossEntity.hp > 0);

    ctx.save();
    ctx.translate(x, y);
    ctx.globalAlpha = state.phase === 'cutscene'
      ? 0.35
      : (hitFrac > 0 ? 0.96 : (hasBoss ? 0.55 : 0.72));

    // 1. Rotating outer tactical bracket arcs (tinted on hit)
    ctx.save();
    ctx.rotate(rot);
    for (let k = 0; k < 4; k++) {
      const a0 = k * Math.PI * 0.5 + 0.25, a1 = (k + 1) * Math.PI * 0.5 - 0.25;
      ctx.strokeStyle = 'rgba(2, 6, 23, 0.7)'; ctx.lineWidth = 3.8;
      ctx.beginPath(); ctx.arc(0, 0, r, a0, a1); ctx.stroke();
      ctx.strokeStyle = hitFrac > 0 ? hitCol : col; ctx.lineWidth = hitFrac > 0 ? 2.6 : 2;
      ctx.beginPath(); ctx.arc(0, 0, r, a0, a1); ctx.stroke();
    }
    ctx.restore();

    // 2. Compact crosshair ticks (+)
    const tIn = 5 + spread * 0.3, tOut = r + 5;
    ctx.lineCap = 'round';
    ctx.strokeStyle = 'rgba(2, 6, 23, 0.78)'; ctx.lineWidth = 3.4;
    ctx.beginPath();
    ctx.moveTo(-tOut, 0); ctx.lineTo(-tIn, 0);
    ctx.moveTo(tIn, 0);  ctx.lineTo(tOut, 0);
    ctx.moveTo(0, -tOut); ctx.lineTo(0, -tIn);
    ctx.moveTo(0, tIn);  ctx.lineTo(0, tOut);
    ctx.stroke();

    ctx.strokeStyle = p.hitPulse > 0.2 ? '#fef08a' : '#f8fafc'; ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(-tOut, 0); ctx.lineTo(-tIn, 0);
    ctx.moveTo(tIn, 0);  ctx.lineTo(tOut, 0);
    ctx.moveTo(0, -tOut); ctx.lineTo(0, -tIn);
    ctx.moveTo(0, tIn);  ctx.lineTo(0, tOut);
    ctx.stroke();

    // 3. Compact center dot (expands slightly on hit; red-dot laser sight when mod active)
    const dotR = (hasLaserMod ? 3.2 : 2.2) + hitFrac * 1.4;
    if (hasLaserMod) {
      ctx.strokeStyle = 'rgba(239, 68, 68, 0.72)'; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.arc(0, 0, Math.max(8, r * 0.42), 0, Math.PI * 2); ctx.stroke();
    }
    ctx.fillStyle = '#020617'; ctx.beginPath(); ctx.arc(0, 0, dotR + 1.6, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = hitFrac > 0 ? hitCol : (hasLaserMod ? '#ef4444' : (p.odTimer > 0 ? '#f472b6' : '#fde047'));
    ctx.beginPath(); ctx.arc(0, 0, dotR, 0, Math.PI * 2); ctx.fill();
    if (hasLaserMod) {
      ctx.fillStyle = '#fca5a5';
      ctx.beginPath(); ctx.arc(0, 0, 1.3, 0, Math.PI * 2); ctx.fill();
    }

    // 4. Enhanced hit marker: expanding impact ring + outlined X + crit diamond flash
    if (hitFrac > 0) {
      const ringR = r * (0.72 + (1 - hitFrac) * 0.65);
      ctx.globalAlpha = 0.85 * hitFrac;
      ctx.strokeStyle = '#020617'; ctx.lineWidth = 4.2;
      ctx.beginPath(); ctx.arc(0, 0, ringR, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = hitCol; ctx.lineWidth = 2.1;
      ctx.beginPath(); ctx.arc(0, 0, ringR, 0, Math.PI * 2); ctx.stroke();

      ctx.globalAlpha = 0.96;
      const hm = 9 + hitFrac * 8;
      ctx.strokeStyle = '#020617'; ctx.lineWidth = 5.2;
      ctx.beginPath();
      ctx.moveTo(-hm, -hm); ctx.lineTo(-3, -3);
      ctx.moveTo(hm, -hm); ctx.lineTo(3, -3);
      ctx.moveTo(-hm, hm); ctx.lineTo(-3, 3);
      ctx.moveTo(hm, hm); ctx.lineTo(3, 3);
      ctx.stroke();

      ctx.strokeStyle = hitCol; ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.moveTo(-hm, -hm); ctx.lineTo(-3, -3);
      ctx.moveTo(hm, -hm); ctx.lineTo(3, -3);
      ctx.moveTo(-hm, hm); ctx.lineTo(-3, 3);
      ctx.moveTo(hm, hm); ctx.lineTo(3, 3);
      ctx.stroke();

      if (isCrit) {
        const dSize = 6 + hitFrac * 4;
        ctx.save();
        ctx.rotate(state.elapsed * 6.0);
        ctx.strokeStyle = '#fef08a'; ctx.lineWidth = 1.9;
        ctx.beginPath();
        ctx.moveTo(0, -dSize); ctx.lineTo(dSize, 0);
        ctx.lineTo(0, dSize); ctx.lineTo(-dSize, 0);
        ctx.closePath();
        ctx.stroke();
        ctx.restore();
      }
    }

    // 4b. v9.9 Dual Resonance Overdrive cyan-gold charge ring (zero shadowBlur)
    const dr = state.dualResonance;
    if (dr && (dr.charge > 0.02 || dr.activeTimer > 0)) {
      const drPct = dr.activeTimer > 0 ? 1 : Math.min(1, dr.charge / (dr.maxCharge || 1.5));
      const drR = r + 10;
      ctx.globalAlpha = 0.92;
      ctx.strokeStyle = 'rgba(2, 6, 23, 0.72)';
      ctx.lineWidth = 5.5;
      ctx.beginPath();
      ctx.arc(0, 0, drR, -Math.PI * 0.5, -Math.PI * 0.5 + Math.PI * 2 * drPct);
      ctx.stroke();
      ctx.strokeStyle = dr.activeTimer > 0 ? '#fde047' : '#38bdf8';
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.arc(0, 0, drR, -Math.PI * 0.5, -Math.PI * 0.5 + Math.PI * 2 * drPct);
      ctx.stroke();
      if (drPct > 0.1) {
        ctx.strokeStyle = '#fde047';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.arc(0, 0, drR + 2.5, -Math.PI * 0.5, -Math.PI * 0.5 + Math.PI * 2 * drPct);
        ctx.stroke();
      }
      ctx.font = '900 10px monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'bottom';
      ctx.fillStyle = dr.activeTimer > 0 ? '#fef08a' : '#7dd3fc';
      ctx.fillText(dr.activeTimer > 0 ? 'OVERDRIVE' : ('⚡' + Math.round(drPct * 100) + '%'), 0, -drR - 4);
    }

    // 5. Slim live micro ammo / reload bar underneath reticle
    if (p.odTimer <= 0) {
      ctx.globalAlpha = hasBoss ? 0.5 : 0.72;
      let pct = 1, low = false;
      if (p.reloading > 0) {
        pct = 1 - Math.min(1, p.reloading / (w.reloadTime || 1.1));
        low = true;
      } else if (w.isPrimary) {
        const cap = Math.max(1, p.maxMag || w.mag || 48);
        pct = Math.max(0, Math.min(1, (p.mgMag || 0) / cap));
        low = pct <= 0.22;
      } else {
        const cap = Math.max(1, w.startAmmo || 8);
        pct = Math.max(0, Math.min(1, (p.ammo[p.weapon] || 0) / cap));
        low = (p.ammo[p.weapon] || 0) <= 1;
      }
      ctx.fillStyle = 'rgba(2, 6, 23, 0.78)';
      ctx.fillRect(-18, r + 7, 36, 4.5);
      ctx.fillStyle = p.reloading > 0 ? '#fbbf24' : (low ? '#f43f5e' : col);
      ctx.fillRect(-17, r + 8, 34 * pct, 2.5);
    }
    if (settings.players === 2) {
      ctx.font = '900 11px sans-serif'; ctx.textAlign = 'center';
      ctx.lineWidth = 3; ctx.strokeStyle = '#020617';
      const pTag = p.id === 1 ? 'P1' : 'P2';
      ctx.strokeText(pTag, 0, -r - 11);
      ctx.fillStyle = p.id === 1 ? '#38bdf8' : '#fbbf24';
      ctx.fillText(pTag, 0, -r - 11);
    }
    ctx.restore();
  }

  function drawEffects() {
    if (state.beams.length > 0) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.lineCap = 'round';
      for (let i = 0; i < state.beams.length; i++) {
        const b = state.beams[i], a = Math.max(0, b.life / b.maxLife);
        if (b.reBallistic || settings.campaign === 'raccoon') {
          // v12.2 RE Realistic Gunfire: compact directional muzzle flash + thin sharp ballistic tracer (NO SCP laser/starburst!)
          const dx = b.x2 - b.x1, dy = b.y2 - b.y1;
          const ang = Math.atan2(dy, dx);
          if (b.wpn === 'sg') {
            ctx.globalAlpha = a * 0.78;
            ctx.strokeStyle = '#fde68a';
            ctx.lineWidth = 1.5;
            for (let pIdx = -1; pIdx <= 1; pIdx++) {
              const ox = Math.sin(ang) * pIdx * 10;
              const oy = -Math.cos(ang) * pIdx * 10;
              ctx.beginPath();
              ctx.moveTo(b.x1 + dx * 0.25, b.y1 + dy * 0.25);
              ctx.lineTo(b.x2 + ox, b.y2 + oy);
              ctx.stroke();
            }
          } else if (b.wpn === 'flame') {
            ctx.globalAlpha = a * 0.52;
            ctx.strokeStyle = '#f97316';
            ctx.lineWidth = Math.max(6, 16 * a);
            ctx.beginPath(); ctx.moveTo(b.x1, b.y1); ctx.lineTo(b.x2, b.y2); ctx.stroke();
            ctx.globalAlpha = a * 0.75;
            ctx.strokeStyle = '#fde047';
            ctx.lineWidth = Math.max(2, 7 * a);
            ctx.beginPath(); ctx.moveTo(b.x1, b.y1); ctx.lineTo(b.x2, b.y2); ctx.stroke();
          } else {
            // Sharp thin fast-moving bullet tracer along final 70% of path
            const sx = b.x1 + dx * 0.28, sy = b.y1 + dy * 0.28;
            ctx.globalAlpha = a * 0.72;
            ctx.strokeStyle = b.wpn === 'rpg' ? '#fb923c' : '#fbbf24';
            ctx.lineWidth = Math.max(1.4, Math.min(3.5, b.width * 0.85 * a));
            ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(b.x2, b.y2); ctx.stroke();
            ctx.globalAlpha = a * 0.92;
            ctx.strokeStyle = '#fffbeb';
            ctx.lineWidth = Math.max(0.8, Math.min(1.8, b.width * 0.42 * a));
            ctx.beginPath(); ctx.moveTo(sx + dx * 0.16, sy + dy * 0.16); ctx.lineTo(b.x2, b.y2); ctx.stroke();
          }
          // Directional realistic muzzle flash cone
          if (a > 0.25) {
            ctx.save();
            ctx.translate(b.x1, b.y1);
            ctx.rotate(ang);
            const barrelBoost = settings.campaign === 'raccoon' ? (1 + getReWeaponModLv('long_barrel') * 0.18) : 1.0;
            const flLen = (b.wpn === 'sg' || b.wpn === 'magnum' ? 30 : 20) * a * barrelBoost;
            const flWid = flLen * 0.45;
            ctx.globalAlpha = a * 0.88;
            ctx.fillStyle = '#f97316';
            ctx.beginPath();
            ctx.moveTo(0, 0); ctx.lineTo(flLen, -flWid * 0.55); ctx.lineTo(flLen * 1.25, 0); ctx.lineTo(flLen, flWid * 0.55); ctx.closePath(); ctx.fill();
            ctx.fillStyle = '#fffbeb';
            ctx.beginPath();
            ctx.moveTo(0, 0); ctx.lineTo(flLen * 0.58, -flWid * 0.26); ctx.lineTo(flLen * 0.76, 0); ctx.lineTo(flLen * 0.58, flWid * 0.26); ctx.closePath(); ctx.fill();
            ctx.restore();
          }
          // Compact impact spark (fireball only for RPG)
          if (b.wpn === 'rpg') {
            ctx.globalAlpha = a * 0.45;
            ctx.fillStyle = '#f97316';
            ctx.beginPath(); ctx.arc(b.x2, b.y2, b.ringR * (1.1 - a * 0.35), 0, Math.PI * 2); ctx.fill();
          }
          const ir = (6 + Math.min(6, b.width)) * a;
          ctx.globalAlpha = a * 0.90;
          ctx.strokeStyle = '#fef08a';
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.moveTo(b.x2 - ir, b.y2); ctx.lineTo(b.x2 + ir, b.y2);
          ctx.moveTo(b.x2, b.y2 - ir); ctx.lineTo(b.x2, b.y2 + ir);
          ctx.stroke();
          continue;
        }
        // SCP Mode: vibrant sci-fi energy beams & starburst (preserved intact!)
        // Outer additive energy aura (zero shadowBlur!)
        ctx.globalAlpha = a * 0.32;
        ctx.strokeStyle = b.color;
        ctx.lineWidth = b.width * (1.7 + a * 0.8);
        ctx.beginPath(); ctx.moveTo(b.x1, b.y1); ctx.lineTo(b.x2, b.y2); ctx.stroke();
        // Main vibrant beam
        ctx.globalAlpha = a * 0.90;
        ctx.lineWidth = b.width * (0.72 + a * 0.55);
        ctx.beginPath(); ctx.moveTo(b.x1, b.y1); ctx.lineTo(b.x2, b.y2); ctx.stroke();
        // White-hot core
        ctx.globalAlpha = a * 0.96;
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = Math.max(2, b.width * 0.36 * a);
        ctx.beginPath(); ctx.moveTo(b.x1, b.y1); ctx.lineTo(b.x2, b.y2); ctx.stroke();
        // Multi-ray muzzle starburst flash
        if (a > 0.35) {
          const mr = (18 + b.width * 1.45) * a;
          ctx.strokeStyle = '#fef08a';
          ctx.lineWidth = Math.max(2, 4 * a);
          ctx.beginPath();
          for (let r = 0; r < 6; r++) {
            const ang = r * (Math.PI / 3) + i * 0.7;
            ctx.moveTo(b.x1, b.y1);
            ctx.lineTo(b.x1 + Math.cos(ang) * mr, b.y1 + Math.sin(ang) * mr);
          }
          ctx.stroke();
        }
        // Impact star-spark & blast ring
        if (b.wpn === 'rpg' || b.wpn === 'cryo') {
          ctx.globalAlpha = a * 0.42;
          ctx.fillStyle = b.wpn === 'rpg' ? '#f97316' : '#67e8f9';
          ctx.beginPath(); ctx.arc(b.x2, b.y2, b.ringR * (1.2 - a * 0.4), 0, Math.PI * 2); ctx.fill();
        }
        ctx.globalAlpha = a * 0.88;
        ctx.strokeStyle = b.color;
        ctx.lineWidth = 3.5;
        ctx.beginPath(); ctx.arc(b.x2, b.y2, b.ringR * (1.25 - a * 0.45), 0, Math.PI * 2); ctx.stroke();
        const ir = (14 + b.width * 0.9) * a;
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(b.x2 - ir, b.y2); ctx.lineTo(b.x2 + ir, b.y2);
        ctx.moveTo(b.x2, b.y2 - ir); ctx.lineTo(b.x2, b.y2 + ir);
        ctx.stroke();
      }
      ctx.restore();
    }

    // v8.7 Expanding Additive Shockwave Rings (zero shadowBlur!)
    if (state.shockwaves.length > 0) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < state.shockwaves.length; i++) {
        const sw = state.shockwaves[i];
        const t = Math.max(0, sw.life / sw.maxLife);
        const rad = sw.maxR * (1 - t * 0.82);
        ctx.globalAlpha = t * 0.82;
        ctx.strokeStyle = sw.color;
        ctx.lineWidth = Math.max(1.5, sw.lineWidth * t);
        ctx.beginPath();
        ctx.arc(sw.x, sw.y, rad, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    }

    // v8.7 Spinning Ejected Brass Shell Casings
    if (state.shells.length > 0) {
      ctx.save();
      for (let i = 0; i < state.shells.length; i++) {
        const sh = state.shells[i];
        ctx.save();
        ctx.globalAlpha = Math.min(1, (sh.life / sh.maxLife) * 1.4);
        ctx.translate(sh.x, sh.y);
        ctx.rotate(sh.rot);
        ctx.fillStyle = sh.color;
        ctx.fillRect(-5, -2.5, 10, 5);
        ctx.fillStyle = '#fef9c3';
        ctx.fillRect(-3, -1.5, 6, 1.5);
        ctx.restore();
      }
      ctx.restore();
    }

    // 3D Self-Luminous Combat VFX Sprites (Pack #23, additive blend)
    if (state.vfxSprites.length > 0) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < state.vfxSprites.length; i++) {
        const vf = state.vfxSprites[i];
        const spr = IMG[vf.key];
        if (!spr || !spr.complete || !spr.naturalWidth) continue;
        const t = Math.max(0, vf.life / vf.maxLife);
        const sc = 0.65 + (1 - t) * 0.55;
        const sz = vf.size * sc;
        ctx.save();
        ctx.globalAlpha = Math.min(0.95, t * 1.35);
        ctx.translate(vf.x, vf.y);
        ctx.rotate(vf.rot);
        ctx.drawImage(spr, -sz * 0.5, -sz * 0.5, sz, sz);
        ctx.restore();
      }
      ctx.restore();
    }

    for (let i = 0; i < state.particles.length; i++) {
      const pt = state.particles[i];
      ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife); ctx.fillStyle = pt.color;
      ctx.fillRect(pt.x - pt.r * 0.5, pt.y - pt.r * 0.5, pt.r, pt.r);
    }
    ctx.globalAlpha = 1;

    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    for (let i = 0; i < state.floats.length; i++) {
      const fl = state.floats[i];
      ctx.globalAlpha = Math.min(1, fl.life / fl.maxLife * 1.4);
      const px = fl.isCrit ? 16 : 12;
      ctx.font = '900 ' + px + 'px sans-serif';
      ctx.lineWidth = 2.5; ctx.strokeStyle = '#020617'; ctx.strokeText(fl.text, fl.x, fl.y);
      ctx.fillStyle = fl.color; ctx.fillText(fl.text, fl.x, fl.y);
    }
    ctx.globalAlpha = 1;

    if (state.skillBannerTimer > 0 && state.skillBannerSprite && IMG[state.skillBannerSprite]) {
      const spr = IMG[state.skillBannerSprite];
      if (spr.complete && spr.naturalWidth > 0) {
        ctx.save(); ctx.globalAlpha = Math.min(0.85, state.skillBannerTimer);
        const sh = H * 0.34; ctx.drawImage(spr, W * 0.5 - sh * 0.5, H * 0.22, sh, sh); ctx.restore();
      }
    }

    // Boss Claw/Blade Slash VFX across screen on hit!
    if (state.slashFxTimer > 0) {
      ctx.save();
      ctx.globalAlpha = state.slashFxTimer * 2;
      ctx.strokeStyle = '#f43f5e'; ctx.lineWidth = 14; ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(W * 0.18, H * 0.18); ctx.lineTo(W * 0.82, H * 0.78);
      ctx.moveTo(W * 0.26, H * 0.14); ctx.lineTo(W * 0.86, H * 0.68);
      ctx.stroke();
      ctx.restore();
    }

    // v12.4 Lunge 3-Claw Vivid Crimson Slash Marks (zero shadowBlur)
    if (state.clawSlashTimer > 0) {
      const ca = Math.min(1, state.clawSlashTimer / 0.55);
      ctx.save();
      ctx.lineCap = 'round';
      ctx.globalAlpha = ca * 0.92;
      ctx.strokeStyle = '#dc2626';
      ctx.lineWidth = Math.max(12, Math.min(W, H) * 0.026);
      ctx.beginPath();
      ctx.moveTo(W * 0.16, H * 0.10); ctx.lineTo(W * 0.74, H * 0.84);
      ctx.moveTo(W * 0.28, H * 0.08); ctx.lineTo(W * 0.84, H * 0.78);
      ctx.moveTo(W * 0.40, H * 0.07); ctx.lineTo(W * 0.92, H * 0.70);
      ctx.stroke();
      ctx.strokeStyle = '#fca5a5';
      ctx.lineWidth = Math.max(3, Math.min(W, H) * 0.006);
      ctx.beginPath();
      ctx.moveTo(W * 0.17, H * 0.11); ctx.lineTo(W * 0.73, H * 0.83);
      ctx.moveTo(W * 0.29, H * 0.09); ctx.lineTo(W * 0.83, H * 0.77);
      ctx.moveTo(W * 0.41, H * 0.08); ctx.lineTo(W * 0.91, H * 0.69);
      ctx.stroke();
      ctx.restore();
    }

    if (state.phase === 'playing' || state.phase === 'cutscene') {
      drawReticle(state.p1);
      if (settings.players === 2) drawReticle(state.p2);
    }
    if (state.flashTimer > 0) { ctx.fillStyle = 'rgba(248, 250, 252, ' + (state.flashTimer * 1.15).toFixed(2) + ')'; ctx.fillRect(0, 0, W, H); }
    if (state.hurtFlash > 0) { ctx.fillStyle = 'rgba(225, 29, 72, ' + (state.hurtFlash * 0.85).toFixed(2) + ')'; ctx.fillRect(0, 0, W, H); }
    // v12.4 Dynamic Horror Psychological Pressure Crimson Vignette (close threat or HP < 45%)
    if (state.phase === 'playing' && (state.dreadIntensity || 0) > 0.05) {
      const di = state.dreadIntensity;
      const pulse = 0.55 + 0.45 * Math.abs(Math.sin(state.elapsed * (3.2 + di * 3.8)));
      const a = Math.min(0.56, di * 0.42 * pulse);
      const grad = ctx.createRadialGradient(W * 0.5, H * 0.5, Math.min(W, H) * 0.28, W * 0.5, H * 0.5, Math.max(W, H) * 0.68);
      grad.addColorStop(0, 'rgba(127, 29, 29, 0)');
      grad.addColorStop(1, 'rgba(185, 28, 28, ' + a.toFixed(3) + ')');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, W, H);
    }
    if (state.phase === 'playing' && (state.p1.dodgeTimer > 0 || state.p2.dodgeTimer > 0)) {
      ctx.save();
      ctx.strokeStyle = 'rgba(52, 211, 153, 0.72)';
      ctx.lineWidth = 14;
      ctx.strokeRect(7, 7, W - 14, H - 14);
      ctx.restore();
    }
    // v12.0 RE Exclusive 2D Tactical Flashlight Cone/Vignette (synced with 3D SpotLight & flicker timer, zero shadowBlur)
    if (settings.campaign === 'raccoon' && (state.phase === 'playing' || state.phase === 'cutscene')) {
      const fx = state.p1 ? state.p1.aimX : W * 0.5;
      const fy = state.p1 ? state.p1.aimY : H * 0.45;
      const flick = (state.flashlightFlickerTimer > 0)
        ? (Math.sin(state.elapsed * 78) > -0.15 ? 0.24 : 0.62)
        : 0.36;
      const rad = Math.min(W, H) * (state.flashlightFlickerTimer > 0 ? 0.50 : 0.64);
      const flGrad = ctx.createRadialGradient(fx, fy, rad * 0.16, fx, fy, rad);
      flGrad.addColorStop(0, 'rgba(255, 250, 224, 0.08)');
      flGrad.addColorStop(0.55, 'rgba(8, 12, 24, ' + (flick * 0.38).toFixed(2) + ')');
      flGrad.addColorStop(1, 'rgba(6, 10, 20, ' + flick.toFixed(2) + ')');
      ctx.save();
      ctx.fillStyle = flGrad;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
    }
    if (state.edgePulse && state.edgePulse.timer > 0) {
      const ep = state.edgePulse.timer / state.edgePulse.maxTimer;
      const style = state.edgePulse.style || 'normal';
      ctx.save();
      if (style === 'blood') {
        ctx.strokeStyle = 'rgba(220, 38, 38, ' + (ep * 0.72).toFixed(2) + ')';
        ctx.lineWidth = Math.max(24, Math.min(W, H) * 0.055);
        ctx.strokeRect(2, 2, W - 4, H - 4);
        ctx.strokeStyle = 'rgba(127, 29, 29, ' + (ep * 0.48).toFixed(2) + ')';
        ctx.lineWidth = Math.max(46, Math.min(W, H) * 0.10);
        ctx.strokeRect(0, 0, W, H);
      } else if (style === 'electric') {
        ctx.globalCompositeOperation = 'lighter';
        ctx.strokeStyle = 'rgba(56, 189, 248, ' + (ep * 0.72).toFixed(2) + ')';
        ctx.lineWidth = Math.max(10, Math.min(W, H) * 0.024);
        ctx.strokeRect(4, 4, W - 8, H - 8);
        ctx.strokeStyle = 'rgba(224, 242, 254, ' + (ep * 0.90).toFixed(2) + ')';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        for (let i = 0; i <= 10; i++) {
          const sx = (W / 10) * i;
          const sy = (i % 2 === 0 ? 6 : 22) + (Math.random() - 0.5) * 10;
          if (i === 0) ctx.moveTo(sx, sy); else ctx.lineTo(sx, sy);
        }
        for (let i = 0; i <= 10; i++) {
          const sx = (W / 10) * i;
          const sy = H - (i % 2 === 0 ? 6 : 22) + (Math.random() - 0.5) * 10;
          if (i === 0) ctx.moveTo(sx, sy); else ctx.lineTo(sx, sy);
        }
        ctx.stroke();
      } else {
        ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = ep * 0.55;
        ctx.strokeStyle = state.edgePulse.color;
        ctx.lineWidth = Math.max(16, Math.min(W, H) * 0.036);
        ctx.strokeRect(4, 4, W - 8, H - 8);
      }
      ctx.restore();
    }
    // v12.0 Top-center status banners (8x Horde Rampage / Stalker side-room retreat)
    if (state.phase === 'playing') {
      if (state.hordeRampage && state.hordeRampage.active) {
        const aliveMob = state.enemies.filter((en) => !en.isBoss && en.hp > 0).length;
        const rem = Math.max(0, (state.hordeRampage.remaining || 0) + aliveMob);
        ctx.save();
        ctx.fillStyle = 'rgba(120, 53, 15, 0.88)';
        ctx.fillRect(W * 0.5 - 165, 62, 330, 26);
        ctx.strokeStyle = '#fbbf24';
        ctx.lineWidth = 2;
        ctx.strokeRect(W * 0.5 - 165, 62, 330, 26);
        ctx.fillStyle = '#fef08a';
        ctx.font = '900 12px sans-serif';
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText('🌊 8×怪潮暴走！射爆高亮陷阱困殺｜剩餘 ' + rem + ' 隻', W * 0.5, 75);
        ctx.restore();
      } else if (state.bossEntity && state.bossEntity.bossAnim === 'retreat_side') {
        const secs = Math.max(0, state.bossEntity.retreatDuration || 0).toFixed(1);
        ctx.save();
        ctx.fillStyle = 'rgba(69, 10, 10, 0.90)';
        ctx.fillRect(W * 0.5 - 165, 62, 330, 26);
        ctx.strokeStyle = '#f43f5e';
        ctx.lineWidth = 2;
        ctx.strokeRect(W * 0.5 - 165, 62, 330, 26);
        ctx.fillStyle = '#fecdd3';
        ctx.font = '900 12px sans-serif';
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText('⚠ 追蹤者遁入側房警戒破門偷襲 (' + secs + 's)', W * 0.5, 75);
        ctx.restore();
      }
    }
    if (state.bossStrobeTimer > 0) {
      const strobe = 0.18 + 0.36 * Math.abs(Math.sin(state.elapsed * 14));
      ctx.save();
      ctx.strokeStyle = 'rgba(244, 63, 94, ' + strobe.toFixed(2) + ')';
      ctx.lineWidth = Math.max(24, Math.min(W, H) * 0.06);
      ctx.strokeRect(0, 0, W, H);
      ctx.restore();
    }
    if (state.phase === 'playing') drawDangerIndicators();
    // v9.8 Sector H distant lightning 80ms flash (zero shadowBlur)
    if (state.lightningScreenFlash > 0) {
      const lf = Math.min(1, state.lightningScreenFlash / 0.08) * 0.28;
      ctx.fillStyle = 'rgba(224, 242, 254, ' + lf.toFixed(2) + ')';
      ctx.fillRect(0, 0, W, H);
    }
    // v9.8 Boss Phase 2 Rage Banner (zero shadowBlur)
    if (state.bossRageBannerTimer > 0) {
      const a = Math.min(1, state.bossRageBannerTimer / 0.5);
      const bw = Math.min(W * 0.88, 420);
      const bh = 46;
      const bx = (W - bw) * 0.5;
      const by = H * 0.24;
      ctx.save();
      ctx.globalAlpha = a;
      ctx.fillStyle = 'rgba(69, 10, 10, 0.9)';
      ctx.fillRect(bx, by, bw, bh);
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 3;
      ctx.strokeRect(bx, by, bw, bh);
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(bx + 4, by + 4, bw - 8, bh - 8);
      ctx.font = '900 ' + (W < 500 ? 17 : 22) + 'px sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillStyle = '#fef08a';
      ctx.fillText('⚠️ 異常狂暴 PHASE 2', W * 0.5, by + bh * 0.5 + 1);
      ctx.restore();
    }
    // v9.8 Just Guard Banner (zero shadowBlur)
    if (state.justGuardBannerTimer > 0) {
      const a = Math.min(1, state.justGuardBannerTimer / 0.4);
      const bw = Math.min(W * 0.86, 380);
      const bh = 42;
      const bx = (W - bw) * 0.5;
      const by = H * 0.30;
      ctx.save();
      ctx.globalAlpha = a;
      ctx.fillStyle = 'rgba(8, 47, 73, 0.92)';
      ctx.fillRect(bx, by, bw, bh);
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 3;
      ctx.strokeRect(bx, by, bw, bh);
      ctx.font = '900 ' + (W < 500 ? 16 : 20) + 'px sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillStyle = '#fde047';
      ctx.fillText('⚡ 完美掩護 JUST GUARD！', W * 0.5, by + bh * 0.5 + 1);
      ctx.restore();
    }
    // v9.9 2P Dual Resonance Overdrive Banner (zero shadowBlur)
    if (state.dualResonance && state.dualResonance.bannerTimer > 0) {
      const a = Math.min(1, state.dualResonance.bannerTimer / 0.45);
      const bw = Math.min(W * 0.92, 460);
      const bh = 48;
      const bx = (W - bw) * 0.5;
      const by = H * 0.17;
      ctx.save();
      ctx.globalAlpha = a;
      ctx.fillStyle = 'rgba(12, 24, 54, 0.94)';
      ctx.fillRect(bx, by, bw, bh);
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 3;
      ctx.strokeRect(bx, by, bw, bh);
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 1.6;
      ctx.strokeRect(bx + 4, by + 4, bw - 8, bh - 8);
      ctx.font = '900 ' + (W < 500 ? 15 : 21) + 'px sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillStyle = '#fef08a';
      ctx.fillText('⚡ 雙極共鳴超載 DUAL OVERDRIVE！', W * 0.5, by + bh * 0.5 + 1);
      ctx.restore();
    }
  }

  // v10.0 Edge directional red danger arrows & boss red-rush banner (zero shadowBlur)
  function drawDangerIndicators() {
    const threats = [];
    const spdScale = Math.max(0.1, settings.speedMult || 1);
    let activeRedRush = null;
    for (let i = 0; i < state.projectiles.length; i++) {
      const pr = state.projectiles[i];
      if (pr.z >= 0.36) {
        const eta = (1.0 - pr.z) / Math.max(0.01, pr.spd * spdScale);
        threats.push({ nx: pr.nx, urgency: Math.min(1, pr.z), justGuard: eta <= 0.45 });
      }
    }
    for (let i = 0; i < state.enemies.length; i++) {
      const en = state.enemies[i];
      if (en.hp <= 0) continue;
      if (en.isBoss && en.bossAnim === 'red_rush') {
        activeRedRush = en;
        threats.push({ nx: -0.75, urgency: 1, justGuard: en.redRushTimer <= 0.45 });
        threats.push({ nx: 0.75, urgency: 1, justGuard: en.redRushTimer <= 0.45 });
      } else if (en.isBoss && en.bullseyes && en.bullseyes.length > 0) {
        let minT = 99;
        for (let b = 0; b < en.bullseyes.length; b++) minT = Math.min(minT, en.bullseyes[b].timer);
        threats.push({ nx: en.nx, urgency: minT <= 1.0 ? 1 : 0.75, justGuard: minT <= 0.45 });
      } else if (en.chargeRing && en.chargeRing.timer > 0) {
        threats.push({ nx: en.nx, urgency: 0.85, justGuard: en.chargeRing.timer <= 0.45 });
      } else if (!en.isBoss && en.z >= 0.62) {
        const eta = (1.0 - en.z) / Math.max(0.01, en.spd * spdScale);
        threats.push({ nx: en.nx, urgency: Math.min(1, en.z), justGuard: eta <= 0.45 });
      }
    }
    const pulse = 0.62 + 0.38 * Math.abs(Math.sin(state.elapsed * 16));
    const maxDraw = Math.min(6, threats.length);
    for (let i = 0; i < maxDraw; i++) {
      const th = threats[i];
      const side = th.nx < -0.22 ? 'left' : (th.nx > 0.22 ? 'right' : 'top');
      ctx.save();
      ctx.globalAlpha = Math.max(0.55, th.urgency * pulse);
      const sz = Math.max(13, Math.min(22, Math.round(Math.min(W, H) * 0.036)));
      let cx = W * 0.5, cy = 76, rot = Math.PI * 0.5;
      if (side === 'left') { cx = 22; cy = H * 0.44 + (i % 3 - 1) * 48; rot = Math.PI; }
      else if (side === 'right') { cx = W - 22; cy = H * 0.44 + (i % 3 - 1) * 48; rot = 0; }
      else { cx = W * 0.5 + th.nx * W * 0.35; cy = 66; rot = -Math.PI * 0.5; }
      ctx.translate(cx, cy);
      ctx.rotate(rot);
      ctx.fillStyle = '#ef4444';
      ctx.strokeStyle = th.justGuard ? '#fde047' : '#fef2f2';
      ctx.lineWidth = th.justGuard ? 3 : 2;
      ctx.beginPath();
      ctx.moveTo(sz, 0); ctx.lineTo(-sz * 0.7, -sz * 0.72); ctx.lineTo(-sz * 0.3, 0); ctx.lineTo(-sz * 0.7, sz * 0.72);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.restore();
      if (th.justGuard) {
        ctx.save();
        ctx.globalAlpha = pulse;
        ctx.font = '900 13px sans-serif';
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        const sx = side === 'left' ? cx + 22 : (side === 'right' ? cx - 22 : cx);
        const sy = side === 'top' ? cy + 20 : cy;
        ctx.fillStyle = '#fde047';
        ctx.fillText('🛡', sx, sy);
        ctx.restore();
      }
    }
    if (activeRedRush) {
      const bw = Math.min(W * 0.9, 430);
      const bh = 40;
      const bx = (W - bw) * 0.5;
      const by = Math.max(58, H * 0.13);
      ctx.save();
      ctx.globalAlpha = 0.72 + 0.28 * pulse;
      ctx.fillStyle = 'rgba(127, 29, 29, 0.92)';
      ctx.fillRect(bx, by, bw, bh);
      ctx.strokeStyle = activeRedRush.redRushTimer <= 0.45 ? '#fde047' : '#ef4444';
      ctx.lineWidth = 3;
      ctx.strokeRect(bx, by, bw, bh);
      ctx.font = '900 ' + (W < 500 ? 13 : 16) + 'px sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillStyle = '#fef08a';
      ctx.fillText('⚠ 紅光突進重擊！按【掩護】JUST GUARD (' + Math.max(0, activeRedRush.redRushTimer).toFixed(2) + 's)', W * 0.5, by + bh * 0.5 + 1);
      ctx.restore();
    }
  }

  function drawTrapPrompts() {
    if (!state.traps || state.traps.length === 0) return;
    for (let i = 0; i < state.traps.length; i++) {
      const tr = state.traps[i];
      if (tr.state === 'spent') continue;
      if (tr.kind === 'hanging_crate' && tr.state === 'armed') {
        const pos = (typeof ThreeEngine !== 'undefined' && ThreeEngine.ready)
          ? ThreeEngine.projectToScreen(tr.nx, tr.z, -(tr.y + 1.45) / 0.012)
          : project(tr.nx, tr.z, -180);
        if (!pos) continue;
        const sc = Math.max(0.75, Math.min(1.25, pos.scale || 1));
        const r = 22 * sc + Math.sin(state.elapsed * 10) * 3;
        ctx.save();
        if (tr.highlighted) {
          ctx.strokeStyle = '#fde047';
          ctx.lineWidth = 3.5;
          ctx.beginPath(); ctx.arc(pos.x, pos.y, r + 8 + Math.sin(state.elapsed * 14) * 4, 0, Math.PI * 2); ctx.stroke();
        }
        ctx.strokeStyle = '#f43f5e';
        ctx.lineWidth = 3;
        ctx.strokeRect(pos.x - r, pos.y - r, r * 2, r * 2);
        ctx.fillStyle = 'rgba(69, 10, 10, 0.88)';
        ctx.fillRect(pos.x - 58, pos.y - r - 24, 116, 20);
        ctx.strokeStyle = '#fde047';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(pos.x - 58, pos.y - r - 24, 116, 20);
        ctx.font = '900 11px sans-serif';
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillStyle = '#fef08a';
        ctx.fillText('🎯 射斷紅光吊索！', pos.x, pos.y - r - 14);
        ctx.restore();
      } else if (tr.kind === 'tesla_gate' && (tr.state === 'armed' || tr.state === 'active')) {
        const pos = (typeof ThreeEngine !== 'undefined' && ThreeEngine.ready)
          ? ThreeEngine.projectToScreen((tr.switchSide || 1) * 0.78, tr.z, -2.65 / 0.012)
          : project((tr.switchSide || 1) * 0.78, tr.z, -135);
        if (!pos) continue;
        const sc = Math.max(0.75, Math.min(1.25, pos.scale || 1));
        const r = 24 * sc + Math.sin(state.elapsed * 9) * 3;
        const label = tr.state === 'armed' ? '⚡ 射擊電網開關！' : ('⚡ 高壓電弧 ' + tr.activeTimer.toFixed(1) + 's');
        ctx.save();
        if (tr.highlighted) {
          ctx.strokeStyle = '#fde047';
          ctx.lineWidth = 3.5;
          ctx.beginPath(); ctx.arc(pos.x, pos.y, r + 8 + Math.sin(state.elapsed * 14) * 4, 0, Math.PI * 2); ctx.stroke();
        }
        ctx.strokeStyle = tr.state === 'armed' ? '#38bdf8' : '#fde047';
        ctx.lineWidth = 3;
        ctx.strokeRect(pos.x - r, pos.y - r, r * 2, r * 2);
        ctx.fillStyle = 'rgba(8, 47, 73, 0.9)';
        ctx.fillRect(pos.x - 62, pos.y - r - 24, 124, 20);
        ctx.strokeStyle = tr.state === 'armed' ? '#38bdf8' : '#fde047';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(pos.x - 62, pos.y - r - 24, 124, 20);
        ctx.font = '900 11px sans-serif';
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillStyle = tr.state === 'armed' ? '#e0f2fe' : '#fde047';
        ctx.fillText(label, pos.x, pos.y - r - 14);
        ctx.restore();
      }
    }
    // Highlighted explosive barrels during 8x Horde Rampage (zero shadowBlur)
    if (state.barrels && state.barrels.length > 0) {
      for (let i = 0; i < state.barrels.length; i++) {
        const br = state.barrels[i];
        if (!br.highlighted) continue;
        const pos = project(br.nx, br.z, -80);
        if (!pos) continue;
        const r = 24 * Math.max(0.7, pos.scale || 1) + Math.sin(state.elapsed * 14) * 4;
        ctx.save();
        ctx.strokeStyle = '#fde047';
        ctx.lineWidth = 3.5;
        ctx.beginPath(); ctx.arc(pos.x, pos.y, r + 6, 0, Math.PI * 2); ctx.stroke();
        ctx.strokeStyle = '#f97316';
        ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.arc(pos.x, pos.y, r, 0, Math.PI * 2); ctx.stroke();
        ctx.restore();
      }
    }
  }

  function draw3DOverlayHud() {
    // Crisp 2D Tactical HUD Overlays aligned pixel-perfectly to 3D WebGL meshes!
    // 1. Barrel floating prompts
    for (let i = 0; i < state.barrels.length; i++) {
      const br = state.barrels[i], pos = project(br.nx, br.z, -145);
      ctx.save();
      ctx.font = '900 ' + Math.max(11, Math.round(13 * pos.scale)) + 'px sans-serif';
      ctx.textAlign = 'center'; ctx.lineWidth = 3.5; ctx.strokeStyle = '#020617';
      const lbl = br.highlighted ? '💥 射爆高爆油桶！' : '☢ 射爆油桶!';
      ctx.strokeText(lbl, pos.x, pos.y);
      ctx.fillStyle = br.highlighted ? '#fb923c' : '#fde047'; ctx.fillText(lbl, pos.x, pos.y);
      ctx.restore();
    }
    // 1b. Interactive Tactical Trap Prompt Boxes
    drawTrapPrompts();
    // 2. Crate labels
    for (let i = 0; i < state.crates.length; i++) {
      const c = state.crates[i], pos = project(c.nx, c.z, -145);
      ctx.save();
      ctx.font = '900 ' + Math.max(11, Math.round(13 * pos.scale)) + 'px sans-serif';
      ctx.textAlign = 'center'; ctx.lineWidth = 3.5; ctx.strokeStyle = '#020617';
      ctx.strokeText(c.label, pos.x, pos.y);
      ctx.fillStyle = c.color; ctx.fillText(c.label, pos.x, pos.y);
      ctx.restore();
    }
    // 3. Ally / Hostage "Do Not Shoot" Rescue badges (zero shadowBlur)
    for (let i = 0; i < state.allies.length; i++) {
      const a = state.allies[i], pos = project(a.nx, a.z, -210);
      ctx.save();
      if (a.isHostage) {
        const foot = project(a.nx, a.z, 0);
        const ah = Math.min(W, H) * 0.22 * foot.scale, aw = ah * 0.72;
        ctx.strokeStyle = '#22c55e';
        ctx.lineWidth = 3;
        ctx.strokeRect(foot.x - aw * 0.56, foot.y - ah - 4, aw * 1.12, ah + 8);
        ctx.fillStyle = 'rgba(6, 78, 59, 0.95)';
        ctx.fillRect(pos.x - 66, pos.y - 12, 132, 22);
        ctx.strokeRect(pos.x - 66, pos.y - 12, 132, 22);
        ctx.fillStyle = '#bbf7d0';
        ctx.font = '900 11.5px sans-serif';
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText('救人!禁誤傷 ' + Math.max(0, a.timer).toFixed(1) + 's', pos.x, pos.y - 1);
      } else {
        ctx.fillStyle = 'rgba(6, 78, 59, 0.92)'; ctx.strokeStyle = '#34d399'; ctx.lineWidth = 2;
        ctx.fillRect(pos.x - 52, pos.y - 12, 104, 22); ctx.strokeRect(pos.x - 52, pos.y - 12, 104, 22);
        ctx.fillStyle = '#6ee7b7'; ctx.font = '900 12px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText('勿射！' + a.name, pos.x, pos.y - 1);
      }
      ctx.restore();
    }
    // 4. Branch Choice Gate Labels
    if (state.branchChoice) drawBranchChoice();
    // 4b. v10.0 Fast incoming enemy projectile trails & intercept tags in 3D mode
    drawProjectileTrailsAndTags(true);
    // 4c. v12.5 RE Escape Puzzle overlay
    if (state.rePuzzle && state.rePuzzle.active) drawRePuzzleOverlay();

    // 5. Enemy HP bars, Counter-Attack Interrupt Rings & Boss Weakpoint Tactical Readouts
    const placedInterruptTags = [];
    for (let i = 0; i < state.enemies.length; i++) {
      const e = state.enemies[i];
      if (e.hp <= 0) continue;
      const box = getEnemyBox(e);
      if (!e.isBoss && e.hp < e.maxHp) {
        const bw = Math.max(40, Math.min(96, box.w * 0.8));
        const bx = box.cx - bw * 0.5, by = box.y - 12;
        ctx.fillStyle = 'rgba(2,6,23,0.85)'; ctx.fillRect(bx, by, bw, 7);
        ctx.fillStyle = e.tier === 'epic' ? '#f59e0b' : (e.tier === 'elite' ? '#c084fc' : '#ef4444');
        ctx.fillRect(bx + 1, by + 1, Math.max(0, (bw - 2) * (e.hp / e.maxHp)), 5);
      }
      if (e.isHostageChaser) {
        ctx.save();
        ctx.fillStyle = 'rgba(127, 29, 29, 0.92)';
        ctx.strokeStyle = '#ef4444';
        ctx.lineWidth = 2;
        ctx.fillRect(box.cx - 48, box.y - 34, 96, 20);
        ctx.strokeRect(box.cx - 48, box.y - 34, 96, 20);
        ctx.fillStyle = '#fecaca';
        ctx.font = '900 11px sans-serif';
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText('🎯 追兵!快擊斃', box.cx, box.y - 24);
        ctx.restore();
      }
      if (e.chargeRing && e.chargeRing.timer > 0 && box.y + box.h * 0.42 < H - 44) {
        const prog = 1 - (e.chargeRing.timer / (e.chargeRing.maxTime || e.chargeRing.max || 2.5));
        const r = Math.max(24, 52 * box.scale * (1.2 - prog * 0.5));
        let tagX = Math.max(54, Math.min(W - 54, box.cx));
        let tagY = Math.max(28, box.y + box.h * 0.42 - r - 6);
        for (let k = 0; k < placedInterruptTags.length; k++) {
          const pt = placedInterruptTags[k];
          if (Math.abs(tagX - pt.x) < 96 && Math.abs(tagY - pt.y) < 20) {
            tagY = Math.max(28, tagY - 20);
          }
        }
        placedInterruptTags.push({ x: tagX, y: tagY });
        ctx.save();
        ctx.strokeStyle = prog > 0.7 ? '#f43f5e' : '#fbbf24';
        ctx.lineWidth = 4;
        ctx.beginPath(); ctx.arc(box.cx, box.y + box.h * 0.42, r, 0, Math.PI * 2); ctx.stroke();
        ctx.font = '900 12px sans-serif'; ctx.textAlign = 'center';
        ctx.lineWidth = 3; ctx.strokeStyle = '#020617'; ctx.strokeText('⚡ 射爆打斷!', tagX, tagY);
        ctx.fillStyle = '#fde047'; ctx.fillText('⚡ 射爆打斷!', tagX, tagY);
        ctx.restore();
      }
      if (e.isBoss && e.bullseyes && e.bullseyes.length > 0) {
        for (let b = 0; b < e.bullseyes.length; b++) {
          const be = e.bullseyes[b];
          const rx = box.cx + be.offX * box.w;
          const ry = box.y + box.h * (0.44 + be.offY);
          if (ry > H - 44) continue;
          const rr = Math.max(26, box.w * 0.13);
          ctx.save();
          ctx.strokeStyle = '#fde047'; ctx.lineWidth = 3;
          ctx.beginPath(); ctx.arc(rx, ry, rr, 0, Math.PI * 2); ctx.stroke();
          ctx.strokeStyle = '#f43f5e'; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.moveTo(rx - rr - 6, ry); ctx.lineTo(rx + rr + 6, ry); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(rx, ry - rr - 6); ctx.lineTo(rx, ry + rr + 6); ctx.stroke();
          ctx.font = '900 11px sans-serif'; ctx.textAlign = 'center';
          ctx.lineWidth = 3; ctx.strokeStyle = '#020617'; ctx.strokeText('◎ 3D弱點', rx, ry - rr - 6);
          ctx.fillStyle = '#fde047'; ctx.fillText('◎ 3D弱點', rx, ry - rr - 6);
          ctx.restore();
        }
      }
    }
  }

  let renderFrameCount = 0;
  let lastDiagUpdateTs = 0;
  function updateDiagStatus(force) {
    try {
      if (typeof document !== 'undefined' && document.body && typeof state !== 'undefined' && state) {
        document.body.classList.toggle('in-gameplay', state.phase !== 'lobby' && state.phase !== 'portal');
        const isPauseVisible = !!(dom && dom.pauseModal && !dom.pauseModal.classList.contains('hidden'));
        document.body.classList.toggle('pause-open', state.phase === 'paused' || isPauseVisible);
      }
      const now = (typeof performance !== 'undefined' && performance.now) ? performance.now() : Date.now();
      if (!force && now - lastDiagUpdateTs < 250) return;
      lastDiagUpdateTs = now;
      const el = document.getElementById('diagStatus');
      if (!el) return;
      const st = (typeof ThreeEngine !== 'undefined' && ThreeEngine.getDiagStatus)
        ? ThreeEngine.getDiagStatus()
        : { gl: '2D', glb: '-' };
      el.textContent = `v12.5.2 | GL:${st.gl} | GLB:${st.glb} | 2D:${renderFrameCount}`;
    } catch (_e) {}
  }

  function render(dt) {
    renderFrameCount++;
    const rawDt = dt || 0.016;
    const renderDt = (state.phase === 'playing' && state.slowMoTimer > 0) ? (rawDt * state.slowMoScale) : rawDt;
    const use3D = (typeof ThreeEngine !== 'undefined' && ThreeEngine.ready);
    if (use3D) {
      try { ThreeEngine.render(renderDt, rawDt); } catch (err) { reportRuntimeError('3D Render', err); }
      ctx.clearRect(0, 0, W, H);
      ctx.save();
      if (state.phase !== 'lobby' && state.phase !== 'portal') {
        try { draw3DOverlayHud(); } catch (err) { reportRuntimeError('2D HUD', err); }
        try { drawDeathGhosts(); } catch (_err) {}
        try {
          if (net.active) {
            drawFirstPersonWeapon(getLocalPlayer());
          } else {
            drawFirstPersonWeapon(state.p1);
            if (settings.players === 2) drawFirstPersonWeapon(state.p2);
          }
        } catch (err) { reportRuntimeError('2D Gun', err); }
        try { drawEffects(); } catch (err) { reportRuntimeError('2D Fx', err); }
        try { if (state.jumpScare) drawJumpScareOverlay(); } catch (_err) {}
      }
      ctx.restore();
      return;
    }

    ctx.save();
    if (Math.abs(rail.rollAngle) > 0.001) {
      ctx.translate(W * 0.5, H * 0.5);
      ctx.rotate(rail.rollAngle);
      ctx.translate(-W * 0.5, -H * 0.5);
    }
    if (state.shakeTimer > 0) {
      ctx.translate((Math.random() - 0.5) * 2 * state.shakeAmp, (Math.random() - 0.5) * 2 * state.shakeAmp);
    }
    drawSceneEnvironment();
    drawBarrels();
    drawTrapPrompts();
    drawDeathGhosts();
    drawAllies();
    drawEnemies();
    drawProjectiles();
    if (state.branchChoice) drawBranchChoice();
    if (state.rePuzzle && state.rePuzzle.active) drawRePuzzleOverlay();
    if (state.phase !== 'lobby' && state.phase !== 'portal') {
      if (net.active) {
        drawFirstPersonWeapon(getLocalPlayer());
      } else {
        drawFirstPersonWeapon(state.p1);
        if (settings.players === 2) drawFirstPersonWeapon(state.p2);
      }
    }
    drawEffects();
    if (state.jumpScare) drawJumpScareOverlay();
    ctx.restore();
  }

  function loop(ts) {
    if (!lastTime) lastTime = ts;
    const dt = Math.min(0.05, Math.max(0.001, (ts - lastTime) / 1000));
    lastTime = ts;
    try { update(dt); } catch (err) { reportRuntimeError('Update', err); }
    try { render(dt); } catch (err) { reportRuntimeError('Render', err); }
    updateDiagStatus(false);
    rafId = requestAnimationFrame(loop);
  }

  // ---------- Pointer / Multi-Touch Controls ----------
  function assignPlayerForPointer(x) {
    if (net.active) return getLocalPlayer();
    if (settings.players === 1) return state.p1;
    const p1Active = Array.from(activePointers.values()).includes(1);
    const p2Active = Array.from(activePointers.values()).includes(2);
    if (x < W * 0.5) return p1Active && !p2Active ? state.p2 : state.p1;
    return p2Active && !p1Active ? state.p1 : state.p2;
  }

  function localAction(act, val) {
    if (isOnlineGuest()) {
      netSend({ t: 'act', act, val });
      return;
    }
    const lp = getLocalPlayer();
    if (act === 'slot') selectSlot(lp, val);
    else if (act === 'weapon') selectWeapon(lp, val);
    else if (act === 'reload') manualReload(lp);
    else if (act === 'swap') quickToggleWeapon(lp);
    else if (act === 'cycle') cycleWeapon(lp, val);
    else if (act === 'skill') activateOperatorSkill(lp);
    else if (act === 'dodge') triggerDodge(lp);
    else if (act === 'herb') useHerb();
    else if (act === 'cutscene') advanceCutsceneBeat();
    else if (act === 'skip_cutscene') finishCutscene();
  }

  canvas.addEventListener('pointerdown', function (e) {
    if (state.phase === 'cutscene') { localAction('cutscene'); return; }
    if (state.phase !== 'playing') return;
    if (e.pointerType === 'mouse' && e.button === 2) { e.preventDefault(); localAction('reload'); return; }
    e.preventDefault();
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left, y = e.clientY - rect.top;
    const p = assignPlayerForPointer(x);
    activePointers.set(e.pointerId, p.id);
    const clampedAimY = Math.max(24, Math.min(Math.max(64, H - 56), y));
    p.aimX = x; p.aimY = clampedAimY; p.firing = true;
    if (isOnlineGuest()) {
      p.recoil = Math.min(1, (p.recoil || 0) + 0.35);
      netSend({ t: 'inp', nx: +(x / Math.max(1, W)).toFixed(4), ny: +(clampedAimY / Math.max(1, H)).toFixed(4), f: 1, tap: 1 });
      return;
    }
    if (p.fireCd <= 0) fireShot(x, y, p);
  }, { passive: false });

  canvas.addEventListener('pointermove', function (e) {
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left, y = e.clientY - rect.top;
    const clampedAimY = Math.max(24, Math.min(Math.max(64, H - 56), y));
    const pid = activePointers.get(e.pointerId);
    if (pid) {
      const p = pid === 1 ? state.p1 : state.p2;
      p.aimX = x; p.aimY = clampedAimY;
      if (isOnlineGuest()) {
        const now = performance.now();
        if (now - net.inputTimer >= 38) {
          net.inputTimer = now;
          netSend({ t: 'inp', nx: +(x / Math.max(1, W)).toFixed(4), ny: +(clampedAimY / Math.max(1, H)).toFixed(4), f: p.firing ? 1 : 0 });
        }
      }
    } else if (e.pointerType === 'mouse' && state.phase === 'playing') {
      const lp = getLocalPlayer();
      lp.aimX = x; lp.aimY = clampedAimY;
      if (isOnlineGuest()) {
        const now = performance.now();
        if (now - net.inputTimer >= 65) {
          net.inputTimer = now;
          netSend({ t: 'inp', nx: +(x / Math.max(1, W)).toFixed(4), ny: +(clampedAimY / Math.max(1, H)).toFixed(4), f: lp.firing ? 1 : 0 });
        }
      }
    }
  }, { passive: true });

  function releasePointer(e) {
    const pid = activePointers.get(e.pointerId);
    if (pid) {
      activePointers.delete(e.pointerId);
      if (!Array.from(activePointers.values()).includes(pid)) {
        const p = pid === 1 ? state.p1 : state.p2;
        p.firing = false;
        if (isOnlineGuest()) {
          netSend({ t: 'inp', nx: +(p.aimX / Math.max(1, W)).toFixed(4), ny: +(p.aimY / Math.max(1, H)).toFixed(4), f: 0 });
        }
      }
    }
  }
  canvas.addEventListener('pointerup', releasePointer);
  canvas.addEventListener('pointercancel', releasePointer);
  canvas.addEventListener('pointerleave', releasePointer);

  window.addEventListener('keydown', function (e) {
    if (e.code === 'KeyP' || e.code === 'Escape') {
      if (state.phase === 'playing') openPause();
      else if (state.phase === 'paused') closePause();
      return;
    }
    if (state.phase === 'cutscene' && (e.code === 'Space' || e.code === 'Enter')) { advanceCutsceneBeat(); return; }
    if (state.phase !== 'playing') return;
    if (e.key === '1') localAction('slot', 0);
    else if (e.key === '2') localAction('slot', 1);
    else if (e.key === '3') localAction('slot', 2);
    else if (e.key === '4') localAction('weapon', 'flame');
    else if (e.key === '5') localAction('weapon', 'cryo');
    else if (e.key === '6') localAction('weapon', 'rpg');
    else if (e.code === 'KeyR') localAction('reload');
    else if (e.code === 'KeyQ') { e.preventDefault(); localAction('swap'); }
    else if (e.code === 'Tab') { e.preventDefault(); localAction('cycle', 1); }
    else if (e.code === 'KeyE' || e.code === 'Space') { e.preventDefault(); localAction('skill'); }
    else if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') { e.preventDefault(); localAction('dodge'); }
    else if (e.code === 'KeyH') { e.preventDefault(); localAction('herb'); }
  });

  // Mouse Wheel to smoothly cycle available weapons + Right-Click for quick manual reload
  window.addEventListener('wheel', function (e) {
    if (state.phase !== 'playing') return;
    if (Math.abs(e.deltaY) < 4) return;
    cycleWeapon(state.p1, e.deltaY > 0 ? 1 : -1);
  }, { passive: true });

  canvas.addEventListener('contextmenu', function (e) {
    e.preventDefault();
    if (state.phase === 'playing') manualReload(state.p1);
  });

  document.addEventListener('visibilitychange', function () {
    if (document.hidden && state.phase === 'playing') openPause();
  });

  function openPause() {
    if (state.phase !== 'playing') return;
    state.phase = 'paused';
    activePointers.clear(); state.p1.firing = false; state.p2.firing = false;
    if (typeof syncPauseJumpTab === 'function') syncPauseJumpTab(settings.campaign);
    if (dom.pauseTypewriterSaveBtn) dom.pauseTypewriterSaveBtn.classList.toggle('hidden', settings.campaign !== 'raccoon');
    AudioEngine.stopBgm(); dom.pauseModal.classList.remove('hidden');
    if (document.body) document.body.classList.add('pause-open');
  }
  function closePause() {
    if (state.phase !== 'paused') return;
    state.phase = 'playing'; dom.pauseModal.classList.add('hidden');
    if (document.body) document.body.classList.remove('pause-open');
    AudioEngine.startBgm(state.bossEntity ? 'boss' : 'combat');
  }

  function forceExitPauseToPlay(ensureCampaign) {
    if (ensureCampaign === 'raccoon' || ensureCampaign === 'site19') {
      setCampaignMode(ensureCampaign, true);
    }
    [
      dom.pauseModal, dom.portalModal, dom.lobbyModal, dom.reLobbyModal,
      dom.resultModal, dom.continueModal, dom.perkModal, dom.armoryModal
    ].forEach((m) => { if (m) m.classList.add('hidden'); });
    if (document.body) document.body.classList.remove('pause-open');
    activePointers.clear();
    if (state.p1) state.p1.firing = false;
    if (state.p2) state.p2.firing = false;
    if (state.phase === 'lobby' || state.phase === 'portal' || state.phase === 'continue' || state.phase === 'gameover' || state.phase === 'victory') {
      startGame();
    }
    state.phase = 'playing';
    state.cutsceneTimer = 0;
    rail.walking = false;
    if (dom.cutsceneBar) dom.cutsceneBar.classList.remove('show');
  }

  // ---------- UI Bindings ----------
  dom.skipCineBtn.addEventListener('click', () => localAction('skip_cutscene'));
  dom.emptyReloadPrompt.addEventListener('click', () => localAction('reload'));

  dom.muteBtn.addEventListener('click', function () {
    AudioEngine.init(); AudioEngine.setMuted(!AudioEngine.muted);
    dom.muteBtn.textContent = AudioEngine.muted ? '🔇 靜音' : '🔊 音效';
    if (!AudioEngine.muted) AudioEngine.startBgm((state.phase === 'lobby' || state.phase === 'portal') ? (dom.tabPane0.classList.contains('active') ? 'lobby' : 'weapons') : (state.bossEntity ? 'boss' : 'combat'));
  });
  dom.pauseBtn.addEventListener('click', function () {
    if (state.phase === 'playing') openPause(); else if (state.phase === 'paused') closePause();
  });

  dom.wSlot0Btn.addEventListener('click', () => localAction('slot', 0));
  dom.wSlot1Btn.addEventListener('click', () => localAction('slot', 1));
  dom.wSlot2Btn.addEventListener('click', () => localAction('slot', 2));

  function updateLoadoutUi() {
    const op = OPERATORS[settings.op1] || OPERATORS.mtf;
    const pW = WEAPONS[op.primary];
    const secList = getActiveSecondaryLoadout('site19');
    const secMap = { sg: dom.secSgBtn, rail: dom.secRailBtn, flame: dom.secFlameBtn, cryo: dom.secCryoBtn, rpg: dom.secRpgBtn, magnum: dom.secMagnumBtn };
    Object.keys(secMap).forEach((id) => {
      if (secMap[id]) secMap[id].classList.toggle('selected', secList.includes(id));
    });
    const summaryTxt = op.name + '（' + pW.name + ' ' + pW.mag + '發）＋ ' + secList.map((id) => WEAPONS[id].name).join(' ＋ ');
    dom.loadoutSummary.textContent = '目前配裝：' + summaryTxt;
    if (dom.deployRecapBox) dom.deployRecapBox.textContent = '出擊配裝：' + summaryTxt;
  }
  function toggleSecondary(id) {
    if (!id || !WEAPONS[id] || WEAPONS[id].isPrimary) return;
    const secList = getActiveSecondaryLoadout('site19');
    const idx = secList.indexOf(id);
    if (idx === -1) {
      secList.shift();
      secList.push(id);
      settings.secLoadout = secList;
      savePersistedLoadout(SEC_LOADOUT_KEY, settings.secLoadout);
    }
    updateLoadoutUi();
    if ((state.phase === 'lobby' || state.phase === 'portal') && !AudioEngine.muted) {
      AudioEngine.init();
      AudioEngine.startBgm('weapons');
    }
  }
  dom.secSgBtn.addEventListener('click', () => toggleSecondary('sg'));
  dom.secRailBtn.addEventListener('click', () => toggleSecondary('rail'));
  dom.secFlameBtn.addEventListener('click', () => toggleSecondary('flame'));
  dom.secCryoBtn.addEventListener('click', () => toggleSecondary('cryo'));
  dom.secRpgBtn.addEventListener('click', () => toggleSecondary('rpg'));
  if (dom.secMagnumBtn) dom.secMagnumBtn.addEventListener('click', () => toggleSecondary('magnum'));
  dom.p1SkillBtn.addEventListener('click', () => localAction('skill'));
  dom.p1ReloadBtn.addEventListener('click', () => localAction('reload'));
  dom.p1SwapBtn.addEventListener('click', () => localAction('swap'));
  dom.thumbSwapBtn.addEventListener('click', () => localAction('cycle', 1));
  dom.thumbReloadBtn.addEventListener('click', () => localAction('reload'));
  dom.thumbDodgeBtn.addEventListener('click', () => localAction('dodge'));
  if (dom.thumbHerbBtn) dom.thumbHerbBtn.addEventListener('click', () => localAction('herb'));
  function setThumbSide(side) {
    settings.thumbSide = side;
    dom.handRightBtn.classList.toggle('selected', side === 'right');
    dom.handLeftBtn.classList.toggle('selected', side === 'left');
    dom.thumbDock.classList.toggle('left-hand', side === 'left');
    updateHudDom(true);
  }
  dom.handRightBtn.addEventListener('click', () => setThumbSide('right'));
  dom.handLeftBtn.addEventListener('click', () => setThumbSide('left'));
  dom.devHandBtn.addEventListener('click', () => setThumbSide(settings.thumbSide === 'right' ? 'left' : 'right'));
  settings.viewMode = 'fp';

  dom.p2ReloadBtn.addEventListener('click', () => manualReload(state.p2));
  dom.p2WpnCycle.addEventListener('click', () => cycleWeapon2P(state.p2));
  dom.p2SkillBtn.addEventListener('click', () => activateOperatorSkill(state.p2));

  function pickOp1(id) {
    settings.op1 = id;
    dom.opMtfBtn.classList.toggle('selected', id === 'mtf');
    dom.opHeavyBtn.classList.toggle('selected', id === 'heavy');
    dom.opSniperBtn.classList.toggle('selected', id === 'sniper');
    updateLoadoutUi();
  }
  function pickOp2(id) {
    settings.op2 = id;
    dom.p2OpMtf.classList.toggle('selected', id === 'mtf');
    dom.p2OpHeavy.classList.toggle('selected', id === 'heavy');
    dom.p2OpSniper.classList.toggle('selected', id === 'sniper');
  }
  dom.opMtfBtn.addEventListener('click', () => pickOp1('mtf'));
  dom.opHeavyBtn.addEventListener('click', () => pickOp1('heavy'));
  dom.opSniperBtn.addEventListener('click', () => pickOp1('sniper'));
  dom.p2OpMtf.addEventListener('click', () => pickOp2('mtf'));
  dom.p2OpHeavy.addEventListener('click', () => pickOp2('heavy'));
  dom.p2OpSniper.addEventListener('click', () => pickOp2('sniper'));

  dom.modeCampaignBtn.addEventListener('click', function () {
    settings.mode = 'campaign'; dom.modeCampaignBtn.classList.add('selected'); dom.modeEndlessBtn.classList.remove('selected');
  });
  dom.modeEndlessBtn.addEventListener('click', function () {
    settings.mode = 'endless'; dom.modeEndlessBtn.classList.add('selected'); dom.modeCampaignBtn.classList.remove('selected');
  });
  dom.players1Btn.addEventListener('click', function () {
    settings.players = 1; dom.players1Btn.classList.add('selected'); dom.players2Btn.classList.remove('selected');
    dom.p2OpSelectWrap.style.display = 'none';
  });
  dom.players2Btn.addEventListener('click', function () {
    settings.players = 2; dom.players2Btn.classList.add('selected'); dom.players1Btn.classList.remove('selected');
    dom.p2OpSelectWrap.style.display = 'block';
  });

  dom.startBtn.addEventListener('click', startGame);
  dom.resumeBtn.addEventListener('click', closePause);
  dom.restartBtn.addEventListener('click', startGame);
  dom.backLobbyBtn.addEventListener('click', function () {
    if (typeof ThreeEngine !== 'undefined' && ThreeEngine.setGlbStandby) ThreeEngine.setGlbStandby();
    dom.pauseModal.classList.add('hidden'); dom.emptyReloadPrompt.style.display = 'none';
    dom.bestScoreLine.textContent = '歷史最高分：' + loadBestScore().toLocaleString();
    if (settings.campaign === 'raccoon') enterRaccoonLobby();
    else enterSite19Lobby();
  });

  dom.devSpeedBtn.addEventListener('click', function () {
    settings.speedMult = settings.speedMult === 1 ? 2 : 1;
    dom.devSpeedBtn.textContent = '遊戲速度：' + settings.speedMult + 'x';
    dom.devSpeedBtn.classList.toggle('selected', settings.speedMult === 2);
  });
  dom.devDiffBtn.addEventListener('click', function () {
    settings.difficulty = settings.difficulty === 'normal' ? 'hard' : 'normal';
    dom.devDiffBtn.textContent = '難度：' + (settings.difficulty === 'hard' ? '困難' : '普通');
    dom.devDiffBtn.classList.toggle('selected', settings.difficulty === 'hard');
  });
  dom.devGodBtn.addEventListener('click', function () {
    settings.godMode = !settings.godMode;
    dom.devGodBtn.textContent = '無敵模式：' + (settings.godMode ? '開' : '關');
    dom.devGodBtn.classList.toggle('selected', settings.godMode);
  });
  dom.devShakeBtn.addEventListener('click', function () {
    settings.shakeEnabled = !settings.shakeEnabled;
    dom.devShakeBtn.textContent = '畫面震動：' + (settings.shakeEnabled ? '開' : '關');
    dom.devShakeBtn.classList.toggle('selected', settings.shakeEnabled);
  });
  function syncPauseJumpTab(tab) {
    const isRe = tab === 'raccoon';
    if (dom.pauseJumpTabS19) dom.pauseJumpTabS19.classList.toggle('active', !isRe);
    if (dom.pauseJumpTabRe) dom.pauseJumpTabRe.classList.toggle('active', isRe);
    if (dom.pauseStageJumpSite19) dom.pauseStageJumpSite19.classList.toggle('hidden', isRe);
    if (dom.pauseStageJumpRaccoon) dom.pauseStageJumpRaccoon.classList.toggle('hidden', !isRe);
  }

  function setCampaignMode(camp, silent) {
    const next = camp === 'raccoon' ? 'raccoon' : 'site19';
    settings.campaign = next;
    const isRe = next === 'raccoon';
    document.body.classList.toggle('re-mode', isRe);
    if (dom.beamStyleBtn) {
      dom.beamStyleBtn.style.display = isRe ? 'none' : '';
      if (!isRe && typeof ThreeEngine !== 'undefined' && ThreeEngine.getBeamStyleLabel) {
        dom.beamStyleBtn.textContent = ThreeEngine.getBeamStyleLabel();
      }
    }
    if (dom.campaignSite19Btn) dom.campaignSite19Btn.classList.toggle('selected', !isRe);
    if (dom.campaignRaccoonBtn) dom.campaignRaccoonBtn.classList.toggle('selected', isRe);
    if (dom.lobbyStageJumpSite19) dom.lobbyStageJumpSite19.classList.toggle('hidden', isRe);
    if (dom.lobbyStageJumpRaccoon) dom.lobbyStageJumpRaccoon.classList.toggle('hidden', !isRe);
    syncPauseJumpTab(next);
    if (AudioEngine.setCampaign) AudioEngine.setCampaign(next);
    if (AudioEngine.setAbyssRush) AudioEngine.setAbyssRush(false);
    if (isRe) {
      ensureRaccoonAbyssPacks();
      if (typeof ThreeEngine !== 'undefined' && ThreeEngine.applyReTheme) ThreeEngine.applyReTheme(1);
      if (!silent && AudioEngine.sfxReTypewriter) AudioEngine.sfxReTypewriter();
    } else {
      if (dom.hudHeroPortrait) dom.hudHeroPortrait.classList.add('hidden');
      state.rePuzzle = null;
      state.flashlightFlickerTimer = 0;
      if (typeof ThreeEngine !== 'undefined' && ThreeEngine.restoreScpTheme) {
        ThreeEngine.restoreScpTheme('re_corridor');
      }
      if (typeof updateBossRushBestUi === 'function') updateBossRushBestUi();
    }
    if (!silent && !AudioEngine.muted) {
      AudioEngine.init();
      AudioEngine.stopBgm();
      AudioEngine.startBgm((state.phase === 'lobby' || state.phase === 'portal') ? 'lobby' : (state.bossEntity ? 'boss' : 'combat'));
    }
  }

  if (dom.campaignSite19Btn) dom.campaignSite19Btn.addEventListener('click', () => setCampaignMode('site19', false));
  if (dom.campaignRaccoonBtn) dom.campaignRaccoonBtn.addEventListener('click', () => setCampaignMode('raccoon', false));
  if (dom.pauseJumpTabS19) dom.pauseJumpTabS19.addEventListener('click', () => syncPauseJumpTab('site19'));
  if (dom.pauseJumpTabRe) dom.pauseJumpTabRe.addEventListener('click', () => { syncPauseJumpTab('raccoon'); ensureRaccoonAbyssPacks(); });

  dom.devSkipBtn.addEventListener('click', function () {
    if (dom.pauseModal) dom.pauseModal.classList.add('hidden');
    if (document.body) document.body.classList.remove('pause-open');
    activePointers.clear();
    enterStageWithCutscene((state.stageIdx + 1) % getActiveStages().length);
  });
  function jumpToStageTest(stageIdx, directBoss, forceCampaign) {
    if (forceCampaign === 'raccoon' || forceCampaign === 'site19') {
      setCampaignMode(forceCampaign, true);
    }
    const stagesList = getActiveStages();
    const targetIdx = Math.max(0, Math.min(stagesList.length - 1, stageIdx));
    const isReJump = settings.campaign === 'raccoon';
    if (isReJump) {
      ensureRaccoonAbyssPacks();
    } else {
      ensureSite19ExpansionPacks({ includeBosses: !!directBoss });
    }
    if (dom.pauseModal) dom.pauseModal.classList.add('hidden');
    if (dom.portalModal) dom.portalModal.classList.add('hidden');
    if (dom.lobbyModal) dom.lobbyModal.classList.add('hidden');
    if (dom.reLobbyModal) dom.reLobbyModal.classList.add('hidden');
    if (document.body) document.body.classList.remove('pause-open');
    activePointers.clear();
    if (state.p1) state.p1.firing = false;
    if (state.p2) state.p2.firing = false;
    const activeJumpSec = getActiveSecondaryLoadout(settings.campaign);
    const activeJumpOp1 = isReJump ? (settings.reOp1 || 're_victor') : settings.op1;
    if (state.phase === 'lobby' || state.phase === 'portal' || state.phase === 'continue' || state.phase === 'gameover' || state.phase === 'victory') {
      state.pendingStartStageIdx = targetIdx;
      startGame();
    } else {
      state.phase = 'playing';
      const curSec1 = state.p1 && Array.isArray(state.p1.loadout) ? state.p1.loadout.slice(1, 3) : [];
      if (!state.p1 || state.p1.op.id !== activeJumpOp1 || curSec1[0] !== activeJumpSec[0] || curSec1[1] !== activeJumpSec[1]) {
        state.p1 = makePlayerState(1, activeJumpOp1, activeJumpSec);
        state.p2 = makePlayerState(2, settings.op2, isOnlineCoop() ? net.guestSec : activeJumpSec);
        clampPlayerSecondaryAmmo(state.p1);
        clampPlayerSecondaryAmmo(state.p2);
        if (typeof syncActiveSurvivorPortrait === 'function') syncActiveSurvivorPortrait();
      }
    }
    if (directBoss) {
      state.stageIdx = targetIdx;
      state.segIdx = 2;
      state.segKills = 0;
      state.bossSpawned = false;
      state.bossEntity = null;
      state.rePuzzle = null;
      state.jumpScare = null;
      if (typeof ThreeEngine !== 'undefined' && ThreeEngine.setDoorLocked) ThreeEngine.setDoorLocked(false);
      state.enemies = []; state.projectiles = []; state.crates = []; state.traps = []; state.allies = [];
      rail.walking = false;
      state.phase = 'playing';
      dom.cutsceneBar.classList.remove('show');
      if (isReJump) {
        const stJump = getStageData();
        if (typeof ThreeEngine !== 'undefined' && ThreeEngine.applyReTheme) {
          ThreeEngine.applyReTheme(stJump ? (stJump.chapter || 8) : 8);
        }
        const reAmmo = getReScarceAmmo((metaData && metaData.lv && metaData.lv.ammo) || 0);
        state.p1 = makePlayerState(1, activeJumpOp1, activeJumpSec);
        state.p2 = makePlayerState(2, settings.op2, isOnlineCoop() ? net.guestSec : activeJumpSec);
        state.p1.ammo = Object.assign({}, reAmmo);
        state.p1.mgMag = state.p1.maxMag;
        state.p2.ammo = Object.assign({}, reAmmo);
        state.p2.mgMag = state.p2.maxMag;
        clampPlayerSecondaryAmmo(state.p1);
        clampPlayerSecondaryAmmo(state.p2);
      } else {
        const stJump = getStageData();
        if (typeof ThreeEngine !== 'undefined' && ThreeEngine.restoreScpTheme && stJump && stJump.theme) {
          ThreeEngine.restoreScpTheme(stJump.theme);
        }
        state.p1 = makePlayerState(1, activeJumpOp1, activeJumpSec);
        state.p2 = makePlayerState(2, settings.op2, isOnlineCoop() ? net.guestSec : activeJumpSec);
        const fill = (pl) => { pl.mgMag = pl.maxMag; pl.ammo.sg = 16; pl.ammo.rail = 8; pl.ammo.flame = 24; pl.ammo.cryo = 10; pl.ammo.rpg = 6; pl.ammo.magnum = 12; };
        fill(state.p1); fill(state.p2);
      }
      if (AudioEngine.setCampaign) AudioEngine.setCampaign(settings.campaign);
      if (AudioEngine.setAbyssRush) AudioEngine.setAbyssRush(false);
      AudioEngine.setStageIdx(targetIdx);
      AudioEngine.startBgm('boss', targetIdx);
      spawnBossForCurrentStage();
      updateHudDom(true);
      showRadio(isReJump
        ? ('🧪 驗收模式：已直達 ' + getStageData().zone + '（保留所選倖存者與稀缺彈數）！')
        : ('🧪 驗收模式：已直達 ' + getStageData().zone + ' 魔王戰（全彈補滿）！'), 3.2);
    } else {
      enterStageWithCutscene(targetIdx);
    }
  }

  dom.devBossBtn.addEventListener('click', function () {
    forceExitPauseToPlay();
    state.rePuzzle = null;
    spawnBossForCurrentStage();
    AudioEngine.startBgm('boss', state.stageIdx);
    updateHudDom(true);
  });
  if (dom.devBossDBtn) dom.devBossDBtn.addEventListener('click', function () { jumpToStageTest(3, true, 'site19'); });
  if (dom.lobbyQuickBossDBtn) dom.lobbyQuickBossDBtn.addEventListener('click', function () { jumpToStageTest(3, true, 'site19'); });
  if (dom.deployBossDBtn) dom.deployBossDBtn.addEventListener('click', function () { jumpToStageTest(3, true, 'site19'); });
  if (dom.lobbyQuickReBossBtn) dom.lobbyQuickReBossBtn.addEventListener('click', function () { jumpToStageTest(15, true, 'raccoon'); });
  if (dom.deployReBossNemesisBtn) dom.deployReBossNemesisBtn.addEventListener('click', function () { jumpToStageTest(11, true, 'raccoon'); });
  if (dom.deployReBossFinalBtn) dom.deployReBossFinalBtn.addEventListener('click', function () { jumpToStageTest(15, true, 'raccoon'); });
  if (dom.devReBossFinalBtn) dom.devReBossFinalBtn.addEventListener('click', function () { jumpToStageTest(15, true, 'raccoon'); });
  document.querySelectorAll('[data-lobby-stage]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      jumpToStageTest(parseInt(btn.getAttribute('data-lobby-stage'), 10) || 0, false, 'site19');
    });
  });
  document.querySelectorAll('[data-pause-stage]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      jumpToStageTest(parseInt(btn.getAttribute('data-pause-stage'), 10) || 0, false, 'site19');
    });
  });
  document.querySelectorAll('[data-re-lobby-stage]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      jumpToStageTest(parseInt(btn.getAttribute('data-re-lobby-stage'), 10) || 0, false, 'raccoon');
    });
  });
  document.querySelectorAll('[data-re-pause-stage]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      jumpToStageTest(parseInt(btn.getAttribute('data-re-pause-stage'), 10) || 0, false, 'raccoon');
    });
  });
  dom.devSkillBtn.addEventListener('click', function () {
    state.p1.skillCharge = 100; state.p2.skillCharge = 100;
    forceExitPauseToPlay(); activateOperatorSkill(state.p1);
  });
  dom.devAmmoBtn.addEventListener('click', function () {
    const fill = (pl) => {
      pl.mgMag = pl.maxMag;
      if (settings.campaign === 'raccoon') {
        ['sg', 'rail', 'flame', 'cryo', 'rpg', 'magnum'].forEach((sw) => {
          pl.ammo[sw] = getSecondaryAmmoCap(sw);
        });
      } else {
        pl.ammo.sg = 16; pl.ammo.rail = 8; pl.ammo.flame = 24; pl.ammo.cryo = 10; pl.ammo.rpg = 6;
      }
    };
    fill(state.p1); fill(state.p2);
    forceExitPauseToPlay(); updateHudDom(true);
  });
  if (dom.devTrapBtn) {
    dom.devTrapBtn.addEventListener('click', function () {
      forceExitPauseToPlay();
      spawnTestInteractiveTraps();
      updateHudDom(true);
    });
  }
  const onDevHordeClick = function () {
    forceExitPauseToPlay();
    triggerHordeRampageEvent(true);
    AudioEngine.startBgm('combat', state.stageIdx);
    updateHudDom(true);
  };
  if (dom.devRampageBtn) dom.devRampageBtn.addEventListener('click', onDevHordeClick);
  if (dom.devHordeBtn && dom.devHordeBtn !== dom.devRampageBtn) {
    dom.devHordeBtn.addEventListener('click', onDevHordeClick);
  }
  if (dom.devRePuzzleBtn) {
    dom.devRePuzzleBtn.addEventListener('click', function () {
      forceExitPauseToPlay('raccoon');
      ensurePack79Lazy();
      state.rePuzzle = null;
      startReEscapePuzzle(null, true);
      updateHudDom(true);
    });
  }
  if (dom.devReModKitBtn) {
    dom.devReModKitBtn.addEventListener('click', function () {
      forceExitPauseToPlay('raccoon');
      ensurePack79Lazy();
      grantRandomReWeaponMod('測試掉落');
      updateHudDom(true);
    });
  }
  [dom.lobbyJumpScareBtn, dom.reLobbyJumpScareBtn, dom.pauseJumpScareBtn].forEach((btn) => {
    if (btn) btn.addEventListener('click', toggleJumpScareSetting);
  });
  if (dom.devJumpScareBtn) {
    dom.devJumpScareBtn.addEventListener('click', function () {
      const kinds = ['blackout', 'ambush', 'boss_ghost'];
      const curIdx = (state.jumpScareTestIdx || 0) % kinds.length;
      const kind = kinds[curIdx];
      state.jumpScareTestIdx = (curIdx + 1) % kinds.length;
      forceExitPauseToPlay();
      triggerJumpScare(kind, true);
      updateHudDom(true);
    });
  }
  if (dom.devStalkerBtn) {
    dom.devStalkerBtn.addEventListener('click', function () {
      forceExitPauseToPlay();
      triggerStalkerDoorAmbush(true);
      updateHudDom(true);
    });
  }
  if (dom.devDualOverdriveBtn) {
    dom.devDualOverdriveBtn.addEventListener('click', function () {
      forceExitPauseToPlay();
      triggerDualResonanceOverdrive(state.bossEntity, true);
      updateHudDom(true);
    });
  }
  if (dom.lobbyBossRushStdBtn) dom.lobbyBossRushStdBtn.addEventListener('click', function () { startBossRush('standard'); });
  if (dom.lobbyBossRushAbyssBtn) dom.lobbyBossRushAbyssBtn.addEventListener('click', function () { startBossRush('abyss'); });
  if (dom.pauseBossRushStdBtn) dom.pauseBossRushStdBtn.addEventListener('click', function () {
    if (dom.pauseModal) dom.pauseModal.classList.add('hidden');
    if (document.body) document.body.classList.remove('pause-open');
    startBossRush('standard');
  });
  if (dom.pauseBossRushAbyssBtn) dom.pauseBossRushAbyssBtn.addEventListener('click', function () {
    if (dom.pauseModal) dom.pauseModal.classList.add('hidden');
    if (document.body) document.body.classList.remove('pause-open');
    startBossRush('abyss');
  });
  updateBossRushBestUi();

  dom.playAgainBtn.addEventListener('click', startGame);
  dom.resultLobbyBtn.addEventListener('click', function () {
    dom.resultModal.classList.add('hidden');
    if (typeof ThreeEngine !== 'undefined' && ThreeEngine.setGlbStandby) ThreeEngine.setGlbStandby();
    dom.bestScoreLine.textContent = '歷史最高分：' + loadBestScore().toLocaleString();
    if (settings.campaign === 'raccoon') enterRaccoonLobby();
    else enterSite19Lobby();
  });

  // ---------- v12.0 Dual-Game Portal & Independent Mode B RE Lobby ----------
  let reHeroIdx = 0;

  function openPortalModal() {
    state.phase = 'portal';
    activePointers.clear();
    if (state.p1) state.p1.firing = false;
    if (state.p2) state.p2.firing = false;
    if (document.body) {
      document.body.classList.remove('re-mode');
      document.body.classList.remove('pause-open');
    }
    if (dom.beamStyleBtn) dom.beamStyleBtn.style.display = '';
    if (dom.hudHeroPortrait) dom.hudHeroPortrait.classList.add('hidden');
    state.rePuzzle = null;
    state.jumpScare = null;
    state.flashlightFlickerTimer = 0;
    if (typeof ThreeEngine !== 'undefined') {
      if (ThreeEngine.setDoorLocked) ThreeEngine.setDoorLocked(false);
      if (ThreeEngine.setGlbStandby) ThreeEngine.setGlbStandby();
      if (ThreeEngine.restoreScpTheme) ThreeEngine.restoreScpTheme('re_corridor');
    }
    if (dom.lobbyModal) dom.lobbyModal.classList.add('hidden');
    if (dom.reLobbyModal) dom.reLobbyModal.classList.add('hidden');
    if (dom.pauseModal) dom.pauseModal.classList.add('hidden');
    if (dom.resultModal) dom.resultModal.classList.add('hidden');
    if (dom.continueModal) dom.continueModal.classList.add('hidden');
    if (dom.emptyReloadPrompt) dom.emptyReloadPrompt.style.display = 'none';
    if (dom.portalModal) dom.portalModal.classList.remove('hidden');
    if (typeof syncMeritLabels === 'function') syncMeritLabels();
    if (AudioEngine.sfxDoorUnlock) AudioEngine.sfxDoorUnlock();
    if (!AudioEngine.muted) {
      AudioEngine.init();
      AudioEngine.startBgm('lobby');
    }
  }

  function enterSite19Lobby() {
    settings.campaign = 'site19';
    state.phase = 'lobby';
    if (dom.portalModal) dom.portalModal.classList.add('hidden');
    if (dom.reLobbyModal) dom.reLobbyModal.classList.add('hidden');
    if (dom.lobbyModal) dom.lobbyModal.classList.remove('hidden');
    setCampaignMode('site19', true);
    switchLobbyTab(0);
    if (typeof syncMeritLabels === 'function') syncMeritLabels();
    if (AudioEngine.sfxDoorUnlock) AudioEngine.sfxDoorUnlock();
    if (!AudioEngine.muted) {
      AudioEngine.init();
      AudioEngine.startBgm('lobby');
    }
  }

  function enterRaccoonLobby() {
    settings.campaign = 'raccoon';
    state.phase = 'lobby';
    if (dom.portalModal) dom.portalModal.classList.add('hidden');
    if (dom.lobbyModal) dom.lobbyModal.classList.add('hidden');
    if (dom.reLobbyModal) dom.reLobbyModal.classList.remove('hidden');
    setCampaignMode('raccoon', true);
    ensurePack79Lazy();
    ensureRaccoonAbyssPacks();
    renderReHeroCarousel();
    applyPack79UiIcons();
    syncReSecLoadoutUi();
    renderReSaveCard();
    renderReChapterGrids();
    if (typeof syncMeritLabels === 'function') syncMeritLabels();
    if (AudioEngine.sfxDoorUnlock) AudioEngine.sfxDoorUnlock();
    if (!AudioEngine.muted) {
      AudioEngine.init();
      AudioEngine.startBgm('lobby');
    }
  }

  function switchReLobbyTab(idx) {
    const btns = [dom.reTabBtn0, dom.reTabBtn1, dom.reTabBtn2];
    const panes = [dom.reTabPane0, dom.reTabPane1, dom.reTabPane2];
    for (let i = 0; i < 3; i++) {
      if (btns[i]) btns[i].classList.toggle('active', i === idx);
      if (panes[i]) panes[i].classList.toggle('active', i === idx);
    }
    if (idx === 2) {
      renderReSaveCard();
      renderReChapterGrids();
    }
    syncReSecLoadoutUi();
    if (AudioEngine.sfxKeypadBeep) AudioEngine.sfxKeypadBeep();
  }

  function applyReWeaponCardIcons(assets) {
    if (typeof RE_WEAPON_CARD_KEYS_20 === 'undefined') return;
    const map = [
      ['reIconSgImg', RE_WEAPON_CARD_KEYS_20.sg],
      ['reIconMagnumImg', RE_WEAPON_CARD_KEYS_20.magnum],
      ['reIconFlameImg', RE_WEAPON_CARD_KEYS_20.flame],
      ['reIconCryoImg', RE_WEAPON_CARD_KEYS_20.cryo],
      ['reIconRailImg', RE_WEAPON_CARD_KEYS_20.rail],
      ['reIconRpgImg', RE_WEAPON_CARD_KEYS_20.rpg]
    ];
    map.forEach(([elId, key]) => {
      const imgEl = document.getElementById(elId);
      if (!imgEl || !key) return;
      if (assets && assets[key]) {
        imgEl.src = assets[key];
        imgEl.style.visibility = 'visible';
        return;
      }
      const ready = getReadyRemoteImg(key);
      if (ready && ready.src) {
        imgEl.src = ready.src;
        imgEl.style.visibility = 'visible';
      }
    });
  }

  function renderReHeroCarousel() {
    const slots = (typeof RE_SURVIVOR_SLOTS_79 !== 'undefined' && Array.isArray(RE_SURVIVOR_SLOTS_79)) ? RE_SURVIVOR_SLOTS_79 : [];
    if (slots.length === 0) return;
    reHeroIdx = ((reHeroIdx % slots.length) + slots.length) % slots.length;
    const slot = slots[reHeroIdx];
    const resolvedId = slot.opId || slot.id || 're_victor';
    settings.reOp1 = OPERATORS[resolvedId] ? resolvedId : 're_victor';
    if (dom.reHeroImg) {
      const rem = slot.portraitKey79 ? getReadyRemoteImg(slot.portraitKey79) : null;
      const fb = slot.fallbackImg && IMG[slot.fallbackImg] ? IMG[slot.fallbackImg] : null;
      const src = (rem && rem.src) || (fb && fb.src) || '';
      if (src) dom.reHeroImg.src = src;
    }
    if (dom.reHeroBadge) dom.reHeroBadge.textContent = slot.badge || ('倖存者 · 0' + (reHeroIdx + 1) + ' / 0' + slots.length);
    if (dom.reHeroSlotTag) dom.reHeroSlotTag.textContent = slot.roleTag || '平衡生存型';
    const displayName = slot.title || slot.name || '維克多・陳';
    if (dom.reHeroTitle) dom.reHeroTitle.textContent = displayName;
    const op = OPERATORS[settings.reOp1] || OPERATORS.re_victor;
    const hpVal = String(slot.hp != null ? slot.hp : (op.maxHp || 100)).replace(/^HP\s*/i, '');
    if (dom.reHeroHpPill) dom.reHeroHpPill.textContent = 'HP ' + hpVal;
    const primName = String(slot.primary || (WEAPONS[op.primary] ? WEAPONS[op.primary].name : '雷射9mm手槍')).replace(/^主武[：:]\s*/, '');
    if (dom.reHeroPrimaryPill) dom.reHeroPrimaryPill.textContent = '主武：' + primName;
    if (dom.reHeroDesc) dom.reHeroDesc.textContent = String(slot.desc || '搭配 3D 戰術手電筒與稀缺副武配裝。').replace(/<br\s*\/?>/gi, '\n');
    [dom.reHeroDot0, dom.reHeroDot1, dom.reHeroDot2].forEach((d, i) => {
      if (d) d.classList.toggle('active', i === reHeroIdx);
    });
    syncReSecLoadoutUi();
  }

  function syncReSecLoadoutUi() {
    const secList = getActiveSecondaryLoadout('raccoon');
    document.querySelectorAll('[data-re-sec]').forEach((btn) => {
      const id = btn.getAttribute('data-re-sec');
      btn.classList.toggle('selected', secList.includes(id));
    });
    applyReWeaponCardIcons(null);
    if (dom.reLoadoutSummary) {
      const slots = (typeof RE_SURVIVOR_SLOTS_79 !== 'undefined' && Array.isArray(RE_SURVIVOR_SLOTS_79)) ? RE_SURVIVOR_SLOTS_79 : [];
      const curSlot = slots[reHeroIdx] || { title: '維克多・陳' };
      const curName = curSlot.title || curSlot.name || '維克多・陳';
      const op = OPERATORS[settings.reOp1] || OPERATORS.re_victor;
      const primName = String(curSlot.primary || (WEAPONS[op.primary] ? WEAPONS[op.primary].name : '雷射9mm手槍')).replace(/^主武[：:]\s*/, '');
      const ammoPreview = getReScarceAmmo((metaData && metaData.lv && metaData.lv.ammo) || 0);
      const secText = secList.map((id) => {
        const wn = WEAPONS[id] ? WEAPONS[id].name : id;
        const cnt = (ammoPreview && typeof ammoPreview[id] === 'number') ? ammoPreview[id] : 2;
        return wn + '(' + cnt + ')';
      }).join(' ＋ ');
      dom.reLoadoutSummary.textContent = '生存配裝：' + curName + '（' + primName + '）＋ ' + secText;
    }
  }

  function renderReChapterGrids() {
    const stages = typeof RE_STAGES !== 'undefined' ? RE_STAGES : [];
    if (dom.reChapterGrid) {
      dom.reChapterGrid.innerHTML = '';
      stages.forEach((st, idx) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 're-chapter-btn' + (st.boss ? ' boss-stage' : '');
        const code = st.shortCode || ((Math.floor(idx / 2) + 1) + '-' + ((idx % 2) + 1));
        const label = (st.zone || '').split('·').pop().trim();
        btn.innerHTML = '<span class="re-ch-code">' + code + (st.boss ? ' 👑' : '') + '</span><span class="re-ch-name">' + label + '</span>';
        btn.addEventListener('click', function () {
          settings.campaign = 'raccoon';
          settings.mode = 'campaign';
          state.pendingStartStageIdx = idx;
          ensureRaccoonAbyssPacks();
          startGame();
        });
        dom.reChapterGrid.appendChild(btn);
      });
    }
    if (dom.pauseReChapterGrid) {
      dom.pauseReChapterGrid.innerHTML = '';
      stages.forEach((st, idx) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'stage-jump-btn' + (st.boss ? ' boss-jump' : '');
        const code = st.shortCode || ((Math.floor(idx / 2) + 1) + '-' + ((idx % 2) + 1));
        btn.textContent = code + (st.boss ? ' 👑' : '');
        btn.addEventListener('click', function () {
          jumpToStageTest(idx, false, 'raccoon');
        });
        dom.pauseReChapterGrid.appendChild(btn);
      });
    }
  }

  // Bind Portal & Switch Game buttons
  if (dom.enterSite19Btn) dom.enterSite19Btn.addEventListener('click', enterSite19Lobby);
  if (dom.enterRaccoonBtn) dom.enterRaccoonBtn.addEventListener('click', enterRaccoonLobby);
  if (dom.s19SwitchGameBtn) dom.s19SwitchGameBtn.addEventListener('click', openPortalModal);
  if (dom.reSwitchGameBtn) dom.reSwitchGameBtn.addEventListener('click', openPortalModal);
  if (dom.pauseSwitchPortalBtn) dom.pauseSwitchPortalBtn.addEventListener('click', openPortalModal);

  // Bind RE Lobby tabs & step nav
  if (dom.reTabBtn0) dom.reTabBtn0.addEventListener('click', () => switchReLobbyTab(0));
  if (dom.reTabBtn1) dom.reTabBtn1.addEventListener('click', () => switchReLobbyTab(1));
  if (dom.reTabBtn2) dom.reTabBtn2.addEventListener('click', () => switchReLobbyTab(2));
  if (dom.reNextToWeaponsBtn) dom.reNextToWeaponsBtn.addEventListener('click', () => switchReLobbyTab(1));
  if (dom.reBackToCharsBtn) dom.reBackToCharsBtn.addEventListener('click', () => switchReLobbyTab(0));
  if (dom.reNextToDeployBtn) dom.reNextToDeployBtn.addEventListener('click', () => switchReLobbyTab(2));
  if (dom.reBackToWeaponsBtn) dom.reBackToWeaponsBtn.addEventListener('click', () => switchReLobbyTab(1));

  // Bind RE Hero Carousel + touch swipe
  if (dom.reHeroPrevBtn) dom.reHeroPrevBtn.addEventListener('click', () => { reHeroIdx--; renderReHeroCarousel(); if (AudioEngine.sfxKeypadBeep) AudioEngine.sfxKeypadBeep(); });
  if (dom.reHeroNextBtn) dom.reHeroNextBtn.addEventListener('click', () => { reHeroIdx++; renderReHeroCarousel(); if (AudioEngine.sfxKeypadBeep) AudioEngine.sfxKeypadBeep(); });
  if (dom.reHeroDot0) dom.reHeroDot0.addEventListener('click', () => { reHeroIdx = 0; renderReHeroCarousel(); });
  if (dom.reHeroDot1) dom.reHeroDot1.addEventListener('click', () => { reHeroIdx = 1; renderReHeroCarousel(); });
  if (dom.reHeroDot2) dom.reHeroDot2.addEventListener('click', () => { reHeroIdx = 2; renderReHeroCarousel(); });
  if (dom.reHeroStage) {
    let reSwipeX = null;
    dom.reHeroStage.addEventListener('pointerdown', (e) => { reSwipeX = e.clientX; });
    dom.reHeroStage.addEventListener('pointerup', (e) => {
      if (reSwipeX === null) return;
      const dx = e.clientX - reSwipeX;
      reSwipeX = null;
      if (Math.abs(dx) > 40) {
        reHeroIdx += dx < 0 ? 1 : -1;
        renderReHeroCarousel();
      }
    });
  }

  // Bind RE scarce secondary cards (strictly isolated to settings.reSecLoadout)
  document.querySelectorAll('[data-re-sec]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-re-sec');
      if (!id || !WEAPONS[id] || WEAPONS[id].isPrimary) return;
      const secList = getActiveSecondaryLoadout('raccoon');
      if (!secList.includes(id)) {
        secList.shift();
        secList.push(id);
        settings.reSecLoadout = secList;
        savePersistedLoadout(RE_SEC_LOADOUT_KEY, settings.reSecLoadout);
      }
      syncReSecLoadoutUi();
      if (AudioEngine.sfxKeypadBeep) AudioEngine.sfxKeypadBeep();
    });
  });

  // Bind RE Save, Players, Hand, Start, Armory
  if (dom.reContinueSaveBtn) {
    dom.reContinueSaveBtn.addEventListener('click', () => {
      const save = loadReSave();
      if (!save) return;
      settings.campaign = 'raccoon';
      settings.mode = 'campaign';
      state.pendingStartStageIdx = save.stageIdx || 0;
      ensureRaccoonAbyssPacks();
      if (AudioEngine.sfxReTypewriter) AudioEngine.sfxReTypewriter();
      startGame();
    });
  }
  if (dom.reClearSaveBtn) {
    dom.reClearSaveBtn.addEventListener('click', () => {
      clearReSave();
      renderReSaveCard();
      if (AudioEngine.sfxKeypadBeep) AudioEngine.sfxKeypadBeep();
    });
  }
  if (dom.rePlayers1Btn) dom.rePlayers1Btn.addEventListener('click', () => {
    settings.players = 1;
    dom.rePlayers1Btn.classList.add('selected');
    if (dom.rePlayers2Btn) dom.rePlayers2Btn.classList.remove('selected');
    if (dom.players1Btn) dom.players1Btn.classList.add('selected');
    if (dom.players2Btn) dom.players2Btn.classList.remove('selected');
  });
  if (dom.rePlayers2Btn) dom.rePlayers2Btn.addEventListener('click', () => {
    settings.players = 2;
    dom.rePlayers2Btn.classList.add('selected');
    if (dom.rePlayers1Btn) dom.rePlayers1Btn.classList.remove('selected');
    if (dom.players2Btn) dom.players2Btn.classList.add('selected');
    if (dom.players1Btn) dom.players1Btn.classList.remove('selected');
  });
  if (dom.reHandRightBtn) dom.reHandRightBtn.addEventListener('click', () => {
    settings.thumbSide = 'right';
    dom.reHandRightBtn.classList.add('selected');
    if (dom.reHandLeftBtn) dom.reHandLeftBtn.classList.remove('selected');
    if (typeof setThumbSide === 'function') setThumbSide('right');
  });
  if (dom.reHandLeftBtn) dom.reHandLeftBtn.addEventListener('click', () => {
    settings.thumbSide = 'left';
    dom.reHandLeftBtn.classList.add('selected');
    if (dom.reHandRightBtn) dom.reHandRightBtn.classList.remove('selected');
    if (typeof setThumbSide === 'function') setThumbSide('left');
  });
  if (dom.reStartBtn) dom.reStartBtn.addEventListener('click', () => {
    settings.campaign = 'raccoon';
    settings.mode = 'campaign';
    state.pendingStartStageIdx = 0;
    ensureRaccoonAbyssPacks();
    startGame();
  });
  if (dom.reOpenArmoryBtn) dom.reOpenArmoryBtn.addEventListener('click', () => {
    renderArmoryUi();
    if (dom.armoryModal) dom.armoryModal.classList.remove('hidden');
  });
  if (dom.pauseTypewriterSaveBtn) {
    dom.pauseTypewriterSaveBtn.addEventListener('click', () => {
      saveReProgress(state.stageIdx, true);
      if (AudioEngine.sfxReTypewriter) AudioEngine.sfxReTypewriter();
      showRadio('⌨️ 打字機已存檔：' + getStageData().zone, 2.8);
      renderReSaveCard();
    });
  }
  if (dom.continueReviveBtn) dom.continueReviveBtn.addEventListener('click', confirmCoinRevive);
  if (dom.continueGiveUpBtn) dom.continueGiveUpBtn.addEventListener('click', giveUpContinue);

  dom.bestScoreLine.textContent = '歷史最高分：' + loadBestScore().toLocaleString();

  function switchLobbyTab(idx) {
    const btns = [dom.tabBtn0, dom.tabBtn1, dom.tabBtn2];
    const panes = [dom.tabPane0, dom.tabPane1, dom.tabPane2];
    for (let i = 0; i < 3; i++) {
      btns[i].classList.toggle('active', i === idx);
      panes[i].classList.toggle('active', i === idx);
    }
    updateLoadoutUi();
  }
  dom.tabBtn0.addEventListener('click', () => switchLobbyTab(0));
  dom.tabBtn1.addEventListener('click', () => switchLobbyTab(1));
  dom.tabBtn2.addEventListener('click', () => switchLobbyTab(2));
  dom.nextToWeaponsBtn.addEventListener('click', () => switchLobbyTab(1));
  dom.backToCharsBtn.addEventListener('click', () => switchLobbyTab(0));
  dom.nextToDeployBtn.addEventListener('click', () => switchLobbyTab(2));
  dom.backToWeaponsBtn.addEventListener('click', () => switchLobbyTab(1));


  // ---------- v8.1 (Restored from v7.4) DOOM-Style 1-Character-Per-Page Carousel ----------
  const HERO_PAGES = [
    { id: 'heavy',  badge: 'HEAVY · 01 / 03',    title: '重裝火神（重火力壓制兵）', img: 'hero_heavy',  fallbackImg: 'u_heavy',  emblem: '🔥', hp: 'HP 130', primary: '主武：彈鼓機槍 120發', color: '#fb923c', desc: '超高射速彈鼓掃射割草壓制，耐打穩重。<br>大招【O5 機甲掃蕩】：5秒無敵護盾＋全場重砲清彈！' },
    { id: 'mtf',    badge: 'ASSAULT · 02 / 03',  title: '九尾狐隊長（破門突擊隊）', img: 'hero_mtf',    fallbackImg: 'u_mtf',    emblem: '🦊', hp: 'HP 105', primary: '主武：連散衝鋒 28發',  color: '#38bdf8', desc: '廣域扇形掃倒貼臉怪海，換彈極快全能。<br>大招【超載光束】：8秒雙聯雷射無限連發＋2倍傷害！' },
    { id: 'sniper', badge: 'MARKSMAN · 03 / 03', title: '幽靈狙擊手（精準弱點專家）', img: 'hero_sniper', fallbackImg: 'u_sniper', emblem: '🎯', hp: 'HP 95',  primary: '主武：穿甲步槍 48發',  color: '#c084fc', desc: '單發貫穿雙目標，爆頭與魔王靶心傷害 2.8x。<br>大招【SRA 時停錨】：4.5秒全場定身＋全目標必爆擊！' }
  ];
  let heroPageIdx = 1;
  let heroImgReqId = 0;

  function makeHeroFallbackSvg(h) {
    const label = String(h.title || h.id || 'OPERATOR').split('（')[0];
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 480">` +
      `<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">` +
      `<stop offset="0%" stop-color="#0f172a"/><stop offset="55%" stop-color="${h.color}" stop-opacity="0.45"/><stop offset="100%" stop-color="#020617"/>` +
      `</linearGradient></defs>` +
      `<rect width="360" height="480" fill="url(#g)"/>` +
      `<circle cx="180" cy="195" r="88" fill="${h.color}" fill-opacity="0.18" stroke="${h.color}" stroke-width="3"/>` +
      `<text x="180" y="218" text-anchor="middle" font-size="84">${h.emblem || '🛡'}</text>` +
      `<text x="180" y="345" text-anchor="middle" font-family="sans-serif" font-weight="900" font-size="28" fill="#f8fafc">${label}</text>` +
      `<text x="180" y="382" text-anchor="middle" font-family="monospace" font-weight="700" font-size="16" fill="${h.color}">${h.badge}</text>` +
      `</svg>`;
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  }

  function renderHeroCarousel() {
    const h = HERO_PAGES[heroPageIdx];
    settings.op1 = h.id;
    const reqId = ++heroImgReqId;
    const imgEl = dom.heroCarouselImg;
    const wrapEl = imgEl ? imgEl.parentElement : null;
    const primarySrc = GAME_ASSETS[h.img] || '';
    const fallbackSrc = GAME_ASSETS[h.fallbackImg] || '';

    if (imgEl) {
      let stage = 0; // 0 = primary, 1 = unit fallback, 2 = svg fallback
      imgEl.alt = h.title;
      imgEl.dataset.heroId = h.id;
      imgEl.fetchPriority = 'high';
      imgEl.decoding = 'async';

      const preloaded = IMG[h.img];
      const alreadyReady = !!(preloaded && preloaded.complete && preloaded.naturalWidth > 0);
      if (!alreadyReady) {
        if (wrapEl) wrapEl.classList.add('is-loading');
        imgEl.style.opacity = '0';
      } else {
        if (wrapEl) wrapEl.classList.remove('is-loading');
        imgEl.style.opacity = '1';
      }

      imgEl.onload = () => {
        if (reqId !== heroImgReqId) return;
        if (wrapEl) wrapEl.classList.remove('is-loading');
        imgEl.style.opacity = '1';
      };
      imgEl.onerror = () => {
        if (reqId !== heroImgReqId) return;
        if (stage === 0 && fallbackSrc) {
          stage = 1;
          imgEl.src = fallbackSrc;
        } else if (stage < 2) {
          stage = 2;
          imgEl.src = makeHeroFallbackSvg(h);
          if (wrapEl) wrapEl.classList.remove('is-loading');
          imgEl.style.opacity = '1';
        }
      };

      const targetSrc = primarySrc || fallbackSrc || makeHeroFallbackSvg(h);
      if (!primarySrc && fallbackSrc) stage = 1;
      if (!primarySrc && !fallbackSrc) stage = 2;
      imgEl.src = targetSrc;
      if (imgEl.complete && imgEl.naturalWidth > 0 && reqId === heroImgReqId) {
        if (wrapEl) wrapEl.classList.remove('is-loading');
        imgEl.style.opacity = '1';
      }
    }

    dom.heroBadge.textContent = h.badge;
    dom.heroBadge.style.color = h.color;
    dom.heroBadge.style.background = h.color + '30';
    dom.heroTitle.textContent = h.title;
    dom.heroHpPill.textContent = h.hp;
    dom.heroPrimaryPill.textContent = h.primary;
    dom.heroDesc.innerHTML = h.desc;
    dom.heroStage.style.borderColor = h.color;
    dom.heroStage.style.boxShadow = '0 0 22px ' + h.color + '55';
    [dom.heroDot0, dom.heroDot1, dom.heroDot2].forEach((d, i) => d.classList.toggle('active', i === heroPageIdx));
    updateLoadoutUi();
  }
  function stepHeroPage(delta) {
    heroPageIdx = (heroPageIdx + delta + HERO_PAGES.length) % HERO_PAGES.length;
    AudioEngine.init();
    AudioEngine.sfxReload();
    renderHeroCarousel();
  }
  dom.heroPrevBtn.addEventListener('click', () => stepHeroPage(-1));
  dom.heroNextBtn.addEventListener('click', () => stepHeroPage(1));
  dom.heroDot0.addEventListener('click', () => { heroPageIdx = 0; renderHeroCarousel(); });
  dom.heroDot1.addEventListener('click', () => { heroPageIdx = 1; renderHeroCarousel(); });
  dom.heroDot2.addEventListener('click', () => { heroPageIdx = 2; renderHeroCarousel(); });

  let swipeStartX = 0;
  dom.heroCarousel.addEventListener('touchstart', (e) => { if (e.touches[0]) swipeStartX = e.touches[0].clientX; }, { passive: true });
  dom.heroCarousel.addEventListener('touchend', (e) => {
    if (!e.changedTouches[0]) return;
    const dx = e.changedTouches[0].clientX - swipeStartX;
    if (Math.abs(dx) > 40) stepHeroPage(dx < 0 ? 1 : -1);
  }, { passive: true });
  renderHeroCarousel();

  loadMeta();
  renderArmoryUi();
  dom.openArmoryBtn.addEventListener('click', () => { renderArmoryUi(); dom.armoryModal.classList.remove('hidden'); });
  dom.closeArmoryBtn.addEventListener('click', () => { dom.armoryModal.classList.add('hidden'); });
  updateLoadoutUi();
  // Auto-unlock Lobby BGM on first user gesture anywhere in the page (browser autoplay rule)
  function unlockLobbyAudio() {
    AudioEngine.init();
    if (!AudioEngine.muted && (state.phase === 'lobby' || state.phase === 'portal') && AudioEngine.bgmMode !== 'lobby') {
      AudioEngine.startBgm('lobby');
    }
  }
  document.addEventListener('pointerdown', unlockLobbyAudio, { passive: true });
  document.addEventListener('keydown', unlockLobbyAudio, { passive: true });

  // ---------- v8.6 Dual-Track 2-Phone Online Co-op Engine (Zero-Server WebRTC + 4-Digit PeerJS) ----------
  function setNetStatus(msg, color) {
    if (!dom.netStatusBox) return;
    dom.netStatusBox.textContent = msg;
    dom.netStatusBox.style.color = color || '#93c5fd';
  }

  function updateNetBadgeUi() {
    if (dom.netBadge) {
      dom.netBadge.classList.toggle('show', net.active);
      dom.netBadge.classList.toggle('guest', isOnlineGuest());
      if (net.active) {
        dom.netBadge.textContent = isOnlineHost() ? '📡 房主P1 · 3×怪/1.5×血' : '📡 隊友P2 · 3×怪/1.5×血';
      }
    }
    if (dom.openOnlineBtn) {
      dom.openOnlineBtn.classList.toggle('connected', net.active);
    }
    if (dom.netDisconnectBtn) {
      dom.netDisconnectBtn.style.display = (net.active || net.pc || net.peer) ? 'block' : 'none';
    }
  }

  function netDisconnect(silent) {
    const wasActive = net.active;
    try { if (net.dc) net.dc.close(); } catch (e) {}
    try { if (net.pc) net.pc.close(); } catch (e) {}
    try { if (net.conn) net.conn.close(); } catch (e) {}
    try { if (net.peer) net.peer.destroy(); } catch (e) {}
    net.dc = null; net.pc = null; net.conn = null; net.peer = null;
    net.active = false; net.isHost = false; net.roomCode = '';
    if (dom.netRoomCodeBox) dom.netRoomCodeBox.classList.add('hidden');
    updateNetBadgeUi();
    if (!silent && wasActive) {
      setNetStatus('🔌 雙機連線已中斷，已切回本機模式。', '#fbbf24');
      showRadio('🔌 雙機連線已中斷，可返回大廳重新配對。', 3.0);
    }
  }

  function packPlayer(p) {
    return [
      p.op.id, p.weapon, p.mgMag, p.maxMag,
      +(p.reloading || 0).toFixed(2), p.reloadMode || 'manual',
      Math.round(p.skillCharge || 0), +(p.odTimer || 0).toFixed(2),
      +(p.shieldTimer || 0).toFixed(2), +(p.critTimer || 0).toFixed(2),
      +(p.dodgeTimer || 0).toFixed(2), +(p.dodgeCd || 0).toFixed(2),
      p.score || 0,
      +(p.aimX / Math.max(1, W)).toFixed(3), +(p.aimY / Math.max(1, H)).toFixed(3),
      p.firing ? 1 : 0, +(p.recoil || 0).toFixed(2),
      p.loadout[0], p.loadout[1], p.loadout[2],
      p.ammo[p.loadout[1]] || 0, p.ammo[p.loadout[2]] || 0
    ];
  }

  function unpackPlayer(p, arr, isLocal) {
    if (!arr || !p) return;
    if (arr[0] && OPERATORS[arr[0]] && p.op.id !== arr[0]) {
      p.op = OPERATORS[arr[0]];
      p.primaryId = p.op.primary;
    }
    p.weapon = arr[1];
    p.mgMag = arr[2];
    p.maxMag = arr[3];
    p.reloading = arr[4];
    p.reloadMode = arr[5];
    p.skillCharge = arr[6];
    p.odTimer = arr[7];
    p.shieldTimer = arr[8];
    p.critTimer = arr[9];
    p.dodgeTimer = arr[10];
    p.dodgeCd = arr[11];
    p.score = arr[12];
    if (!isLocal) {
      p.aimX = arr[13] * W;
      p.aimY = arr[14] * H;
      p.firing = !!arr[15];
      p.recoil = arr[16];
    } else if (arr[16] > p.recoil) {
      p.recoil = arr[16];
    }
    p.loadout = [arr[17], arr[18], arr[19]];
    p.ammo[arr[18]] = arr[20];
    p.ammo[arr[19]] = arr[21];
  }

  function netSendSnapshot() {
    if (!isOnlineHost() || !netIsOpen()) return;
    const enList = state.enemies.map((e) => [
      e.uid, e.key, e.spriteKey, e.partBroken ? 1 : 0,
      Math.ceil(e.hp), e.maxHp, +e.nx.toFixed(3), +e.z.toFixed(3),
      +(e.hitFlash || 0).toFixed(2), +(e.stunTimer || 0).toFixed(2),
      +(e.burnTimer || 0).toFixed(2), +(e.freezeTimer || 0).toFixed(2),
      e.raged ? 1 : 0, e.isBoss ? 1 : 0, +(e.lungeOffset || 0).toFixed(2),
      e.chargeRing ? [Math.ceil(e.chargeRing.hp), e.chargeRing.maxHp, +e.chargeRing.timer.toFixed(2), e.chargeRing.maxTime] : null,
      e.isBoss && e.bullseyes && e.bullseyes.length ? e.bullseyes.map((b) => [+b.offX.toFixed(3), +b.offY.toFixed(3), Math.ceil(b.hp), b.maxHp, +b.timer.toFixed(2), b.maxTime]) : null
    ]);
    const prList = state.projectiles.map((pr) => [
      pr.uid, pr.label, pr.color, +pr.nx.toFixed(3), +pr.z.toFixed(3),
      Math.ceil(pr.hp), pr.maxHp, +pr.rot.toFixed(2), +(pr.hitFlash || 0).toFixed(2)
    ]);
    const brList = state.barrels.map((br) => [
      br.uid, +br.nx.toFixed(3), +br.z.toFixed(3), Math.ceil(br.hp), +(br.hitFlash || 0).toFixed(2)
    ]);
    const snap = {
      t: 'snap',
      ph: state.phase,
      st: state.stageIdx,
      sg: state.segIdx,
      wn: state.waveNum,
      sk: state.segKills,
      sq: state.segQuota,
      hp: Math.ceil(state.hp),
      mhp: state.maxHp,
      sc: state.score,
      cb: state.combo,
      kl: state.kills,
      rl: [rail.walking ? 1 : 0, rail.turnDir, +rail.vanishOffset.toFixed(3), +rail.rollAngle.toFixed(3), +rail.depthScroll.toFixed(2), rail.navLabel],
      hf: +(state.hurtFlash || 0).toFixed(2),
      ft: +(state.flashTimer || 0).toFixed(2),
      p1: packPlayer(state.p1),
      p2: packPlayer(state.p2),
      en: enList,
      pr: prList,
      br: brList,
      bm: net.pendingBeams.length ? net.pendingBeams.splice(0) : null,
      fl: net.pendingFloats.length ? net.pendingFloats.splice(0) : null,
      sx: net.pendingSfx.length ? net.pendingSfx.splice(0) : null,
      rad: state.radioTimer > 0 ? dom.radioSub.textContent : '',
      cbIdx: state.cutsceneBeatIdx,
      dr: [+(state.dualResonance.charge || 0).toFixed(2), +(state.dualResonance.activeTimer || 0).toFixed(2), +(state.dualResonance.bannerTimer || 0).toFixed(2), state.dualResonance.triggers || 0],
      br: [state.bossRush.active ? 1 : 0, state.bossRush.route === 'abyss' ? 1 : 0, state.bossRush.idx || 0, state.bossRush.total || 4]
    };
    netSend(snap);
  }

  function netApplySnapshot(snap) {
    if (!snap) return;
    net.lastSnapTs = performance.now();
    const prevStage = state.stageIdx;
    const prevPhase = state.phase;
    state.stageIdx = snap.st || 0;
    state.segIdx = snap.sg || 0;
    state.waveNum = snap.wn || 1;
    state.segKills = snap.sk || 0;
    state.segQuota = snap.sq || 18;
    state.hp = snap.hp;
    state.maxHp = snap.mhp || state.maxHp;
    state.score = snap.sc || 0;
    state.combo = snap.cb || 0;
    state.kills = snap.kl || 0;
    if (snap.hf > state.hurtFlash) state.hurtFlash = snap.hf;
    if (snap.ft > state.flashTimer) state.flashTimer = snap.ft;

    if (Array.isArray(snap.rl)) {
      rail.walking = !!snap.rl[0];
      rail.turnDir = snap.rl[1] || 0;
      rail.vanishOffset = snap.rl[2] || 0;
      rail.rollAngle = snap.rl[3] || 0;
      rail.depthScroll = snap.rl[4] || 0;
      rail.navLabel = snap.rl[5] || '⬆ 自動推進';
    }

    if (snap.ph && snap.ph !== 'perk' && snap.ph !== 'gameover' && snap.ph !== 'victory') {
      state.phase = snap.ph;
      if (snap.ph === 'cutscene') {
        const st = getStageData();
        const beats = st.storyBeats || [{ speaker: '【MTF 現場指揮官】', line: '全隊進入區域！' }];
        const bIdx = Math.min(beats.length - 1, snap.cbIdx || 0);
        dom.cineZone.textContent = settings.mode === 'campaign' ? st.zone : ('無盡 WAVE ' + state.waveNum);
        dom.cineSpeaker.textContent = beats[bIdx].speaker + '  (' + (bIdx + 1) + '/' + beats.length + ')';
        dom.cineLine.textContent = beats[bIdx].line;
        dom.cutsceneBar.classList.add('show');
        if (prevPhase !== 'cutscene' || prevStage !== state.stageIdx) AudioEngine.startBgm('combat');
      } else {
        dom.cutsceneBar.classList.remove('show');
      }
    }

    unpackPlayer(state.p1, snap.p1, false);
    unpackPlayer(state.p2, snap.p2, true);

    // Sync Enemies with smooth interpolation
    const prevByUid = new Map();
    for (let i = 0; i < state.enemies.length; i++) prevByUid.set(state.enemies[i].uid, state.enemies[i]);
    const nextEnemies = [];
    let bossRef = null;
    const rawEn = snap.en || [];
    for (let i = 0; i < rawEn.length; i++) {
      const a = rawEn[i];
      const def = SCP_DEFS[a[1]] || SCP_DEFS.e_infected;
      const old = prevByUid.get(a[0]);
      const e = old || {
        uid: a[0], key: a[1], spriteKey: a[2], dmgSprite: def.dmgSprite || null,
        breakText: def.breakText || '裝甲部位破壞！', name: def.name,
        tier: def.tier || (a[13] ? 'boss' : 'common'),
        size: def.size, sway: def.sway, ability: def.ability, isBoss: !!a[13],
        nx: a[6], z: a[7], baseNx: a[6], phaseT: Math.random() * 6.28,
        displayHp: a[4], bullseyeLabel: def.bullseyeLabel || '弱點靶心',
        counterLabel: def.counterLabel || '反擊彈', counterColor: def.counterColor || '#fbbf24',
        bullseyes: []
      };
      e.spriteKey = a[2];
      e.partBroken = !!a[3];
      e.hp = a[4]; e.maxHp = a[5];
      e.targetNx = a[6]; e.targetZ = a[7];
      e.nx += (e.targetNx - e.nx) * 0.55;
      e.z += (e.targetZ - e.z) * 0.55;
      e.hitFlash = a[8]; e.stunTimer = a[9]; e.burnTimer = a[10]; e.freezeTimer = a[11];
      e.raged = !!a[12]; e.isBoss = !!a[13]; e.lungeOffset = a[14];
      e.chargeRing = a[15] ? { hp: a[15][0], maxHp: a[15][1], timer: a[15][2], maxTime: a[15][3] } : null;
      e.bullseyes = a[16] ? a[16].map((b) => ({ offX: b[0], offY: b[1], hp: b[2], maxHp: b[3], timer: b[4], maxTime: b[5] })) : [];
      if (e.isBoss) bossRef = e;
      nextEnemies.push(e);
    }
    const hadBoss = !!state.bossEntity;
    state.enemies = nextEnemies;
    state.bossEntity = bossRef;
    if (bossRef && !hadBoss && state.phase === 'playing') AudioEngine.startBgm('boss');

    // Sync Projectiles
    state.projectiles = (snap.pr || []).map((a) => ({
      uid: a[0], label: a[1], color: a[2], nx: a[3], z: a[4],
      hp: a[5], maxHp: a[6], rot: a[7], hitFlash: a[8]
    }));

    // Sync Barrels
    state.barrels = (snap.br || []).map((a) => ({
      uid: a[0], nx: a[1], z: a[2], hp: a[3], hitFlash: a[4], life: 10
    }));

    // Replay Beams, Floats, Radio
    if (Array.isArray(snap.bm)) {
      for (let i = 0; i < snap.bm.length; i++) {
        const b = snap.bm[i];
        state.beams.push({ x1: b[0] * W, y1: b[1] * H, x2: b[2] * W, y2: b[3] * H, color: b[4], width: b[5], life: 0.14, maxLife: 0.14, ringR: b[6], wpn: b[7] });
      }
    }
    if (Array.isArray(snap.fl)) {
      for (let i = 0; i < snap.fl.length; i++) {
        const fl = snap.fl[i];
        addFloat(fl[0] * W, fl[1] * H, fl[2], fl[3], fl[4]);
      }
    }
    if (snap.rad && snap.rad !== dom.radioSub.textContent) {
      showRadio(snap.rad, 2.2);
    }
    if (Array.isArray(snap.dr)) {
      const prevTrig = state.dualResonance.triggers || 0;
      state.dualResonance.charge = snap.dr[0] || 0;
      state.dualResonance.activeTimer = snap.dr[1] || 0;
      state.dualResonance.bannerTimer = snap.dr[2] || 0;
      state.dualResonance.triggers = snap.dr[3] || 0;
      const sxHasDual = Array.isArray(snap.sx) && snap.sx.includes('dual_overdrive');
      if (state.dualResonance.triggers > prevTrig || sxHasDual) {
        AudioEngine.sfxDualOverdrive();
        if (typeof ThreeEngine !== 'undefined' && ThreeEngine.triggerDualOverdriveBeam) {
          ThreeEngine.triggerDualOverdriveBeam(bossRef ? bossRef.nx : 0, bossRef ? bossRef.z : 0.48, 2.5);
        }
      }
    }
    if (Array.isArray(snap.br)) {
      state.bossRush.active = !!snap.br[0];
      state.bossRush.route = snap.br[1] ? 'abyss' : 'standard';
      state.bossRush.idx = snap.br[2] || 0;
      state.bossRush.total = snap.br[3] || (state.bossRush.route === 'abyss' ? 10 : 4);
      if (state.bossRush.active) settings.mode = 'boss_rush';
    }
    updateHudDom(false);
  }

  function updateOnlineGuestVisuals(dt) {
    state.elapsed += dt;
    if (state.radioTimer > 0) { state.radioTimer -= dt; if (state.radioTimer <= 0) dom.radioSub.classList.remove('show'); }
    if (state.flashTimer > 0) state.flashTimer = Math.max(0, state.flashTimer - dt);
    if (state.hurtFlash > 0) state.hurtFlash = Math.max(0, state.hurtFlash - dt);
    if (state.shakeTimer > 0) state.shakeTimer = Math.max(0, state.shakeTimer - dt);
    if (state.p1.recoil > 0) state.p1.recoil = Math.max(0, state.p1.recoil - dt * 8);
    if (state.p2.recoil > 0) state.p2.recoil = Math.max(0, state.p2.recoil - dt * 8);
    if (state.p2.hitPulse > 0) state.p2.hitPulse = Math.max(0, state.p2.hitPulse - dt * 5);
    for (let i = 0; i < state.enemies.length; i++) {
      const e = state.enemies[i];
      if (e.displayHp > e.hp) e.displayHp = Math.max(e.hp, e.displayHp - e.maxHp * dt * 1.15);
      if (e.targetNx !== undefined) e.nx += (e.targetNx - e.nx) * Math.min(1, dt * 14);
      if (e.targetZ !== undefined) e.z += (e.targetZ - e.z) * Math.min(1, dt * 14);
    }
    for (let i = state.particles.length - 1; i >= 0; i--) {
      const pt = state.particles[i];
      pt.x += pt.vx * dt; pt.y += pt.vy * dt; pt.vy += 320 * dt; pt.life -= dt;
      if (pt.life <= 0) state.particles.splice(i, 1);
    }
    for (let i = state.floats.length - 1; i >= 0; i--) {
      const fl = state.floats[i]; fl.y -= 44 * dt; fl.life -= dt;
      if (fl.life <= 0) state.floats.splice(i, 1);
    }
    for (let i = state.beams.length - 1; i >= 0; i--) {
      state.beams[i].life -= dt; if (state.beams[i].life <= 0) state.beams.splice(i, 1);
    }
    updateHudDom(false);
  }

  function handleNetMessage(msg) {
    if (!msg || typeof msg !== 'object') return;
    if (msg.t === 'hello' && net.isHost) {
      net.guestOp = OPERATORS[msg.op] ? msg.op : 'heavy';
      net.guestSec = (Array.isArray(msg.secLoadout) && msg.secLoadout.length >= 2) ? msg.secLoadout.slice(0, 2) : ['sg', 'rpg'];
      net.active = true;
      settings.players = 2;
      settings.op2 = net.guestOp;
      dom.onlineModal.classList.add('hidden');
      setNetStatus('✅ 隊友已連線！正在啟動雙機合作（3×怪海 × 1.5×血量）...', '#4ade80');
      startGame();
      return;
    }
    if (msg.t === 'start' && !net.isHost) {
      net.active = true;
      settings.players = 2;
      settings.campaign = msg.campaign === 'raccoon' ? 'raccoon' : 'site19';
      settings.mode = msg.mode || 'campaign';
      settings.bossRushRoute = msg.bossRushRoute === 'abyss' ? 'abyss' : 'standard';
      if (AudioEngine.setCampaign) AudioEngine.setCampaign(settings.campaign);
      if (AudioEngine.setAbyssRush) AudioEngine.setAbyssRush(settings.mode === 'boss_rush' && settings.bossRushRoute === 'abyss');
      if (settings.campaign === 'raccoon') ensureRaccoonAbyssPacks();
      else ensureSite19ExpansionPacks({ includeBosses: settings.mode === 'boss_rush', includeUbosses: settings.mode === 'boss_rush' && settings.bossRushRoute === 'abyss' });
      settings.difficulty = msg.difficulty || 'normal';
      settings.op1 = msg.op1 || 'mtf';
      settings.op2 = msg.op2 || settings.op1;
      net.guestSec = msg.p2Sec || settings.secLoadout;
      dom.onlineModal.classList.add('hidden');
      dom.lobbyModal.classList.add('hidden');
      dom.pauseModal.classList.add('hidden');
      dom.resultModal.classList.add('hidden');
      dom.perkModal.classList.add('hidden');
      state.p1 = makePlayerState(1, settings.op1, msg.p1Sec);
      state.p2 = makePlayerState(2, settings.op2, msg.p2Sec);
      state.maxHp = msg.maxHp || 130;
      state.hp = state.maxHp;
      state.enemies = []; state.projectiles = []; state.barrels = []; state.beams = []; state.floats = [];
      dom.plateP2.style.display = 'block';
      dom.podP2.style.display = 'none';
      updateNetBadgeUi();
      hudCache = {};
      state.phase = 'cutscene';
      AudioEngine.init();
      AudioEngine.startBgm('combat');
      showRadio('📡 雙機連線成功！怪獸數量 3×・血量 1.5×，與房主並肩突圍！', 3.4);
      updateHudDom(true);
      return;
    }
    if (msg.t === 'snap' && isOnlineGuest()) {
      netApplySnapshot(msg);
      return;
    }
    if (msg.t === 'inp' && isOnlineHost()) {
      const p2 = state.p2;
      p2.aimX = Math.max(0, Math.min(W, (msg.nx || 0.5) * W));
      p2.aimY = Math.max(0, Math.min(H, (msg.ny || 0.45) * H));
      p2.firing = !!msg.f;
      if (msg.tap && state.phase === 'playing' && p2.fireCd <= 0 && p2.reloading <= 0) {
        fireShot(p2.aimX, p2.aimY, p2);
      }
      return;
    }
    if (msg.t === 'act' && isOnlineHost()) {
      const p2 = state.p2;
      if (msg.act === 'slot') selectSlot(p2, msg.val);
      else if (msg.act === 'weapon') selectWeapon(p2, msg.val);
      else if (msg.act === 'reload') manualReload(p2);
      else if (msg.act === 'swap') quickToggleWeapon(p2);
      else if (msg.act === 'cycle') cycleWeapon(p2, msg.val || 1);
      else if (msg.act === 'skill') activateOperatorSkill(p2);
      else if (msg.act === 'dodge') triggerDodge(p2);
      else if (msg.act === 'cutscene') advanceCutsceneBeat();
      else if (msg.act === 'skip_cutscene') finishCutscene();
      else if (msg.act === 'perk' && state.phase === 'perk') applyChosenPerk(msg.val);
      netSendSnapshot();
      return;
    }
    if (msg.t === 'perk_open' && isOnlineGuest()) {
      openPerkChoice(msg.nextIdx, msg.ids);
      return;
    }
    if (msg.t === 'perk_done' && isOnlineGuest()) {
      dom.perkModal.classList.add('hidden');
      AudioEngine.sfxSkill();
      showRadio('⚡ 全隊已裝備戰術強化【' + (msg.name || '') + '】！', 2.4);
      return;
    }
    if (msg.t === 'end' && isOnlineGuest()) {
      state.score = msg.sc || 0; state.kills = msg.kl || 0; state.headshots = msg.hs || 0;
      state.bullseyeBreaks = msg.bb || 0; state.shotsFired = msg.sf || 0; state.shotsHit = msg.sh || 0;
      state.eliteBreaks = msg.eb || 0; state.intercepts = msg.ic || 0; state.barrelKills = msg.bk || 0;
      state.perfectDodges = msg.pd || 0; state.synergyTriggers = msg.sy || 0;
      state.p1.score = msg.p1sc || 0; state.p2.score = msg.p2sc || 0;
      state.hp = msg.hp || 0; state.stageIdx = msg.st || state.stageIdx;
      endGame(!!msg.victory);
    }
  }

  function bindDataChannel(dc, isHostFlag) {
    net.dc = dc;
    net.isHost = isHostFlag;
    dc.onopen = () => {
      updateNetBadgeUi();
      if (isHostFlag) {
        setNetStatus('✅ P2P 直連成功！正在接收隊友配裝並開戰...', '#4ade80');
      } else {
        setNetStatus('✅ 已直連房主！正在傳送你的配裝並等待同步開局...', '#4ade80');
        netSend({ t: 'hello', op: settings.op1, secLoadout: settings.secLoadout });
      }
    };
    dc.onmessage = (evt) => { try { handleNetMessage(JSON.parse(evt.data)); } catch (e) {} };
    dc.onclose = () => netDisconnect(false);
    dc.onerror = () => setNetStatus('⚠️ P2P 通道異常，請重新配對。', '#fb7185');
  }

  function bindConnEvents(conn, isHostFlag) {
    net.conn = conn;
    net.isHost = isHostFlag;
    conn.on('open', () => {
      updateNetBadgeUi();
      if (isHostFlag) {
        setNetStatus('✅ 隊友已連入房間！正在接收隊友配裝並開戰...', '#4ade80');
      } else {
        setNetStatus('✅ 已連上房主！正在傳送你的配裝並同步開局...', '#4ade80');
        netSend({ t: 'hello', op: settings.op1, secLoadout: settings.secLoadout });
      }
    });
    conn.on('data', (msg) => handleNetMessage(msg));
    conn.on('close', () => netDisconnect(false));
    conn.on('error', () => setNetStatus('⚠️ 房號連線異常或隊友已離線。', '#fb7185'));
  }

  function copyTextSafe(txt, el) {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(txt).catch(() => { if (el) { el.select(); document.execCommand('copy'); } });
      } else if (el) {
        el.select(); document.execCommand('copy');
      }
      return true;
    } catch (e) { return false; }
  }

  function waitIceComplete(pc, timeoutMs) {
    return new Promise((resolve) => {
      if (pc.iceGatheringState === 'complete') { resolve(); return; }
      let done = false;
      const finish = () => { if (!done) { done = true; resolve(); } };
      const timer = setTimeout(finish, timeoutMs || 2600);
      pc.onicegatheringstatechange = () => { if (pc.iceGatheringState === 'complete') { clearTimeout(timer); finish(); } };
      pc.onicecandidate = (e) => { if (!e.candidate) { clearTimeout(timer); finish(); } };
    });
  }

  function encodeSignal(prefix, obj) {
    const b64 = btoa(unescape(encodeURIComponent(JSON.stringify(obj)))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
    return prefix + b64;
  }
  function decodeSignal(prefix, str) {
    const clean = (str || '').trim().replace(/\s+/g, '');
    if (!clean.startsWith(prefix)) return null;
    try {
      let b64 = clean.slice(prefix.length).replace(/-/g, '+').replace(/_/g, '/');
      while (b64.length % 4) b64 += '=';
      return JSON.parse(decodeURIComponent(escape(atob(b64))));
    } catch (e) { return null; }
  }

  function switchOnlineTab(tab) {
    const isDirect = tab === 'direct';
    dom.netTabDirectBtn.classList.toggle('active', isDirect);
    dom.netTabRoomBtn.classList.toggle('active', !isDirect);
    dom.netDirectPanel.classList.toggle('hidden', !isDirect);
    dom.netRoomPanel.classList.toggle('hidden', isDirect);
  }
  dom.netTabDirectBtn.addEventListener('click', () => switchOnlineTab('direct'));
  dom.netTabRoomBtn.addEventListener('click', () => switchOnlineTab('room'));
  dom.openOnlineBtn.addEventListener('click', () => { AudioEngine.init(); updateNetBadgeUi(); dom.onlineModal.classList.remove('hidden'); });
  dom.netBadge.addEventListener('click', () => { updateNetBadgeUi(); dom.onlineModal.classList.remove('hidden'); });
  dom.closeOnlineBtn.addEventListener('click', () => dom.onlineModal.classList.add('hidden'));
  dom.onlineModal.addEventListener('click', (evt) => { if (evt.target === dom.onlineModal) dom.onlineModal.classList.add('hidden'); });
  dom.netDisconnectBtn.addEventListener('click', () => netDisconnect(false));

  // Track 1: Zero-Server Direct WebRTC Handlers
  dom.netMakeOfferBtn.addEventListener('click', async () => {
    AudioEngine.init();
    if (typeof RTCPeerConnection === 'undefined') { setNetStatus('❌ 此瀏覽器不支援 WebRTC 點對點連線。', '#fb7185'); return; }
    netDisconnect(true);
    setNetStatus('⏳ 正在產生零伺服器邀請碼（約 2 秒）...', '#7dd3fc');
    try {
      const pc = new RTCPeerConnection(RTC_ICE_CFG);
      net.pc = pc;
      const dc = pc.createDataChannel('site19lg', { ordered: true });
      bindDataChannel(dc, true);
      pc.oniceconnectionstatechange = () => {
        if (pc.iceConnectionState === 'failed') setNetStatus('❌ NAT 穿透失敗，建議兩台手機連同一個 Wi-Fi 或開熱點再試！', '#fb7185');
      };
      const offer = await pc.createOffer();
      await pc.setLocalDescription(offer);
      await waitIceComplete(pc, 2600);
      const code = encodeSignal('S19O-', { sdp: pc.localDescription.sdp, type: pc.localDescription.type });
      dom.netOfferOut.value = code;
      copyTextSafe(code, dom.netOfferOut);
      updateNetBadgeUi();
      setNetStatus('✅ 邀請碼已產生並自動複製！請傳給隊友手機貼上，再將回應碼貼入下方！', '#4ade80');
    } catch (e) {
      setNetStatus('❌ 產生邀請碼失敗：' + (e && e.message ? e.message : '未知錯誤'), '#fb7185');
    }
  });
  dom.netCopyOfferBtn.addEventListener('click', () => {
    if (!dom.netOfferOut.value) return;
    copyTextSafe(dom.netOfferOut.value, dom.netOfferOut);
    setNetStatus('📋 已複製邀請碼！快傳給隊友手機貼上！', '#4ade80');
  });
  dom.netMakeAnswerBtn.addEventListener('click', async () => {
    AudioEngine.init();
    const offerObj = decodeSignal('S19O-', dom.netOfferIn.value);
    if (!offerObj || !offerObj.sdp) { setNetStatus('⚠️ 邀請碼格式不正確，請確認完整複製以 S19O- 開頭的字串！', '#fb7185'); return; }
    if (typeof RTCPeerConnection === 'undefined') { setNetStatus('❌ 此瀏覽器不支援 WebRTC 點對點連線。', '#fb7185'); return; }
    netDisconnect(true);
    setNetStatus('⏳ 正在解析邀請碼並產生回應碼（約 2 秒）...', '#7dd3fc');
    try {
      const pc = new RTCPeerConnection(RTC_ICE_CFG);
      net.pc = pc;
      pc.ondatachannel = (evt) => bindDataChannel(evt.channel, false);
      pc.oniceconnectionstatechange = () => {
        if (pc.iceConnectionState === 'failed') setNetStatus('❌ NAT 穿透失敗，建議兩台手機連同一個 Wi-Fi 或開熱點再試！', '#fb7185');
      };
      await pc.setRemoteDescription(new RTCSessionDescription(offerObj));
      const ans = await pc.createAnswer();
      await pc.setLocalDescription(ans);
      await waitIceComplete(pc, 2600);
      const code = encodeSignal('S19A-', { sdp: pc.localDescription.sdp, type: pc.localDescription.type });
      dom.netAnswerOut.value = code;
      copyTextSafe(code, dom.netAnswerOut);
      updateNetBadgeUi();
      setNetStatus('✅ 回應碼已產生並自動複製！傳回給房主按「完成配對」就會自動開戰！', '#4ade80');
    } catch (e) {
      setNetStatus('❌ 解析邀請碼失敗，請確認邀請碼未截斷。', '#fb7185');
    }
  });
  dom.netCopyAnswerBtn.addEventListener('click', () => {
    if (!dom.netAnswerOut.value) return;
    copyTextSafe(dom.netAnswerOut.value, dom.netAnswerOut);
    setNetStatus('📋 已複製回應碼！快傳回給房主手機！', '#4ade80');
  });
  dom.netAcceptAnswerBtn.addEventListener('click', async () => {
    AudioEngine.init();
    if (!net.pc) { setNetStatus('⚠️ 請先按「1. 產生邀請碼」再貼入隊友的回應碼！', '#fb7185'); return; }
    const ansObj = decodeSignal('S19A-', dom.netAnswerIn.value);
    if (!ansObj || !ansObj.sdp) { setNetStatus('⚠️ 回應碼格式不正確，請確認完整複製以 S19A- 開頭的字串！', '#fb7185'); return; }
    setNetStatus('⏳ 正在建立雙機點對點直連...', '#7dd3fc');
    try {
      await net.pc.setRemoteDescription(new RTCSessionDescription(ansObj));
    } catch (e) {
      setNetStatus('❌ 配對失敗，請雙方重新產生一次邀請碼。', '#fb7185');
    }
  });

  // Track 2: 4-Digit Room Code (PeerJS)
  dom.netHostBtn.addEventListener('click', () => {
    AudioEngine.init();
    if (typeof Peer === 'undefined') {
      setNetStatus('⚠️ 無法載入房號模組，請改用上方「📋 零伺服器直連碼」分頁！', '#fb7185');
      switchOnlineTab('direct');
      return;
    }
    netDisconnect(true);
    const code = String(1000 + Math.floor(Math.random() * 9000));
    net.roomCode = code;
    setNetStatus('⏳ 正在建立合作房間 ' + code + '...', '#7dd3fc');
    try {
      const peer = new Peer('site19-lg-' + code, { debug: 0, secure: true, config: RTC_ICE_CFG });
      net.peer = peer;
      updateNetBadgeUi();
      peer.on('open', () => {
        dom.netRoomCodeNum.textContent = code;
        dom.netRoomCodeBox.classList.remove('hidden');
        setNetStatus('📡 房間 ' + code + ' 已建立！請隊友手機輸入 ' + code + ' 加入（3×怪海 × 1.5×血量）', '#fde047');
      });
      peer.on('connection', (conn) => bindConnEvents(conn, true));
      peer.on('error', (err) => {
        const t = err && err.type ? err.type : 'server-error';
        setNetStatus('❌ 房號伺服器被阻擋或忙碌（' + t + '），請改用「📋 零伺服器直連碼」分頁！', '#fb7185');
      });
    } catch (e) {
      setNetStatus('❌ 無法連接房號伺服器，請改用「📋 零伺服器直連碼」！', '#fb7185');
    }
  });
  dom.netCopyCodeBtn.addEventListener('click', () => {
    const code = net.roomCode || dom.netRoomCodeNum.textContent;
    if (!code || code === '----') return;
    copyTextSafe(code);
    setNetStatus('📋 已複製房號 ' + code + '！快傳給隊友輸入加入！', '#4ade80');
  });
  dom.netJoinBtn.addEventListener('click', () => {
    AudioEngine.init();
    const code = (dom.netJoinInput.value || '').replace(/\D/g, '').slice(0, 4);
    if (code.length < 4) { setNetStatus('⚠️ 請輸入完整的 4 碼數字房號！', '#fb7185'); return; }
    if (typeof Peer === 'undefined') {
      setNetStatus('⚠️ 無法載入房號模組，請改用「📋 零伺服器直連碼」分頁！', '#fb7185');
      switchOnlineTab('direct');
      return;
    }
    netDisconnect(true);
    setNetStatus('⏳ 正在連線至房間 ' + code + '...', '#7dd3fc');
    try {
      const peer = new Peer(undefined, { debug: 0, secure: true, config: RTC_ICE_CFG });
      net.peer = peer;
      updateNetBadgeUi();
      peer.on('open', () => {
        const conn = peer.connect('site19-lg-' + code, { reliable: true });
        bindConnEvents(conn, false);
      });
      peer.on('error', (err) => {
        const t = err && err.type ? err.type : 'server-error';
        setNetStatus('❌ 找不到房間 ' + code + '（' + t + '），建議改用「📋 零伺服器直連碼」！', '#fb7185');
      });
    } catch (e) {
      setNetStatus('❌ 無法連線房號伺服器，請改用「📋 零伺服器直連碼」！', '#fb7185');
    }
  });

  // Export minimal test hooks only when running in Node VM smoke test
  if (typeof window !== 'undefined' && window.__SITE19_TEST_HOOK__) {
    window.__SITE19_TEST_HOOK__({ net, state, settings, spawnEnemy, enterStageWithCutscene, startGame, handleNetMessage, netSendSnapshot, isOnlineCoop, spawnTestInteractiveTraps, triggerDodge, damagePlayer });
  }

  let __booted = false;
  function bootApp() {
    if (__booted) return;
    __booted = true;
    Object.keys(IMG).forEach((k) => { const im = IMG[k]; if (im && im.decode) im.decode().catch(() => {}); });
    if (rafId) cancelAnimationFrame(rafId);

    if (typeof ThreeEngine !== 'undefined') {
      try {
        ThreeEngine.init();
      } catch (err) {
        reportRuntimeError('3D Init', err);
      }
      resizeCanvas();
      // v10.0 Only load GLB (and start 25s timeout) when entering a stage/boss in AVAILABLE_BOSS_GLBS
      if (typeof ThreeEngine.setGlbStandby === 'function') {
        ThreeEngine.setGlbStandby();
      }
      const beamBtn = document.getElementById('beamStyleBtn');
      if (beamBtn) {
        beamBtn.addEventListener('click', (ev) => {
          ev.stopPropagation();
          ThreeEngine.cycleBeamStyle();
          beamBtn.textContent = ThreeEngine.getBeamStyleLabel();
          if (typeof showRadio === 'function') showRadio('3D 光束模式切換：' + ThreeEngine.getBeamStyleLabel(), 1.6);
        });
      }
      const qualityBtn = document.getElementById('qualityBtn');
      if (qualityBtn) {
        const syncQualityBtn = () => {
          const isEco = ThreeEngine.getQualityMode() === 'eco';
          qualityBtn.textContent = ThreeEngine.getQualityLabel();
          qualityBtn.classList.toggle('eco-mode', isEco);
          if (AudioEngine.setEcoMode) AudioEngine.setEcoMode(isEco);
        };
        syncQualityBtn();
        qualityBtn.addEventListener('click', (ev) => {
          ev.stopPropagation();
          ThreeEngine.toggleQualityMode();
          syncQualityBtn();
          resizeCanvas();
          if (typeof showRadio === 'function') {
            showRadio(
              ThreeEngine.getQualityMode() === 'eco'
                ? '已切換為【省電模式】：降低粒子密度、改用立牌與合成音訊'
                : '已切換為【標準畫質】：完整粒子密度（DPR ≤ 1.5）',
              1.8
            );
          }
        });
      }

      // v9.6 Staggered background remote asset packs (never block startup or compete with boss_610.glb)
      setTimeout(() => {
        loadRemoteBadgesPack().then((pack) => {
          if (pack && pack.ready && pack.assets) {
            Object.assign(REMOTE_BADGES, pack.assets);
            if (typeof renderArmoryUi === 'function') renderArmoryUi();
            if (typeof updateBossRushBestUi === 'function') updateBossRushBestUi();
          }
        });
      }, 450);
      setTimeout(() => {
        loadRemotePbrPacks().then((pack) => {
          if (pack && pack.ready && ThreeEngine.setPbrPack) {
            ThreeEngine.setPbrPack(pack);
          }
        });
      }, 650);
      setTimeout(() => {
        loadRemoteTripoRefsPack().then((pack) => {
          if (pack && pack.ready && ThreeEngine.setTripoPack) {
            ThreeEngine.setTripoPack(pack);
          }
        });
      }, 850);
      setTimeout(() => {
        loadRemoteVfxPack().then((pack) => {
          if (pack && pack.ready && ThreeEngine.setVfxPack) {
            ThreeEngine.setVfxPack(pack);
          }
        });
      }, 1050);
    } else {
      resizeCanvas();
    }

    // v9.6 Dual-track Audio Source toggle (MP3 <-> Synth v3.2) in top HUD and Pause menu
    const audioSrcBtn = document.getElementById('audioSrcBtn');
    const pauseAudioSrcBtn = document.getElementById('pauseAudioSrcBtn');
    const syncAudioSrcBtns = () => {
      const label = AudioEngine.getAudioSourceLabel ? AudioEngine.getAudioSourceLabel() : '🎵 音源：MP3';
      if (audioSrcBtn) audioSrcBtn.textContent = label;
      if (pauseAudioSrcBtn) pauseAudioSrcBtn.textContent = label;
    };
    const onToggleAudioSrc = (ev) => {
      if (ev && ev.stopPropagation) ev.stopPropagation();
      AudioEngine.init();
      AudioEngine.sfxKeycardBeep();
      AudioEngine.toggleAudioSource();
      syncAudioSrcBtns();
      if (!AudioEngine.muted) {
        const mode = (state.phase === 'lobby' || state.phase === 'portal')
          ? (dom.tabPane0 && dom.tabPane0.classList.contains('active') ? 'lobby' : 'weapons')
          : (state.bossEntity ? 'boss' : 'combat');
        AudioEngine.stopBgm();
        AudioEngine.startBgm(mode, state.stageIdx);
      }
      if (typeof showRadio === 'function') {
        const vInfo = AudioEngine.getV32Info ? AudioEngine.getV32Info() : { version: '3.5.0', tracks: 23 };
        showRadio(
          AudioEngine.getAudioSource() === 'mp3'
            ? '已切換【真實 MP3 雙軌音訊】（0.8s 淡入淡出）'
            : ('已切換【Web Audio v' + vInfo.version + ' 合成音訊】（' + vInfo.tracks + ' 曲低通搖滾）'),
          1.8
        );
      }
    };
    syncAudioSrcBtns();
    if (audioSrcBtn) audioSrcBtn.addEventListener('click', onToggleAudioSrc);
    if (pauseAudioSrcBtn) pauseAudioSrcBtn.addEventListener('click', onToggleAudioSrc);

    // v12.0 Initial Portal & Mode B RE Lobby hydration (zero #79 fetch, zero eager RE pack fetch)
    if (typeof renderReHeroCarousel === 'function') renderReHeroCarousel();
    if (typeof syncReSecLoadoutUi === 'function') syncReSecLoadoutUi();
    if (typeof renderReSaveCard === 'function') renderReSaveCard();
    if (typeof renderReChapterGrids === 'function') renderReChapterGrids();
    if (typeof syncMeritLabels === 'function') syncMeritLabels();
    if (typeof syncJumpScareUi === 'function') syncJumpScareUi();
    state.phase = 'portal';
    if (dom.portalModal) dom.portalModal.classList.remove('hidden');
    if (dom.lobbyModal) dom.lobbyModal.classList.add('hidden');
    if (dom.reLobbyModal) dom.reLobbyModal.classList.add('hidden');
    if (dom.continueModal) dom.continueModal.classList.add('hidden');

    if (typeof navigator !== 'undefined' && 'serviceWorker' in navigator && typeof window !== 'undefined' && /^https?:$/i.test(window.location.protocol)) {
      try {
        navigator.serviceWorker.register('./sw.js?v=12.5.2').catch(() => {});
      } catch (_e) {}
    }

    updateDiagStatus(true);
    rafId = requestAnimationFrame(loop);
  }

  if (document.readyState !== 'loading') {
    bootApp();
  } else {
    document.addEventListener('DOMContentLoaded', bootApp, { once: true });
    window.addEventListener('load', bootApp, { once: true });
  }
})();
