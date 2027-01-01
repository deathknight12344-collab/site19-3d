// SITE-19 v12.5.1 Dual-Track Audio Engine v3.5 (Real MP3 0.8s Crossfade + bgm_library v3.5/v3.4/v3.3/v3.2 Fallback)
import TJK_BGM_V32, { createEngine as createV32Engine } from './bgm_library_v3.2.js';

const BGM_V35_TRACKS = {
  bgm_31_abyss_drone: {
    id: 'bgm_31_abyss_drone',
    code: '#31',
    name: '深淵低頻次聲波',
    bpm: 68
  },
  bgm_32_puzzle_heartbeat: {
    id: 'bgm_32_puzzle_heartbeat',
    code: '#32',
    name: '解謎心跳滴答',
    bpm: 82
  }
};

const SFX_V35_IDS = [
  'sfx_flashlight_flicker',
  'sfx_keypad_beep',
  'sfx_door_unlock',
  'sfx_re_typewriter',
  'sfx_jumpscare_sting'
];

const REAL_MP3_BASE = 'https://deathknight12344-collab.github.io/taojinke-assets/audio/';

// Strictly ONLY the 7 published MP3 tracks on taojinke-assets
const REAL_MP3_FILES = {
  assault: 'bgm_real_01_sci_fi_assault.mp3',          // #01
  bossApocalypse: 'bgm_real_04_boss_apocalypse.mp3',   // #04
  darkHorror: 'bgm_real_06_dark_horror_siege.mp3',     // #06
  tacticalLobby: 'bgm_real_09_tactical_lobby.mp3',     // #09
  mansionStealth: 'bgm_real_13_horror_mansion_stealth.mp3', // #13
  reactorMeltdown: 'bgm_real_14_reactor_meltdown.mp3', // #14
  victoryTriumph: 'bgm_real_18_victory_triumph.mp3'    // #18
};

const AUDIO_SRC_STORAGE_KEY = 'site19_audio_source';

function readInitialAudioSource() {
  try {
    if (typeof localStorage !== 'undefined') {
      return localStorage.getItem(AUDIO_SRC_STORAGE_KEY) === 'synth' ? 'synth' : 'mp3';
    }
  } catch (_e) {}
  return 'mp3';
}

function compareSemver(a, b) {
  const pa = String(a || '0.0.0').split('.').map((n) => parseInt(n, 10) || 0);
  const pb = String(b || '0.0.0').split('.').map((n) => parseInt(n, 10) || 0);
  for (let i = 0; i < 3; i++) {
    if ((pa[i] || 0) !== (pb[i] || 0)) return (pa[i] || 0) - (pb[i] || 0);
  }
  return 0;
}

// ---------- Dual-Track Anti-Clipping Arcade Audio Engine ----------
const AudioEngine = {
  ctx: null,
  master: null,
  comp: null,
  bgmBus: null,
  sfxBus: null,
  noiseBuf: null,
  muted: false,
  bgmTimer: null,
  bgmMode: 'none',
  bgmTrackId: null,
  bgmV2: null,
  _bgmV2Version: '0.0.0',
  step: 0,
  activeVoices: 0,
  MAX_VOICES: 30,

  // v9.6/v12.0 Dual-Track & Dual-Campaign state + Web Audio v3.5 scheduler
  currentStageIdx: 0,
  campaign: 'site19',
  isAbyssRush: false,
  ecoMode: false,
  audioSource: readInitialAudioSource(), // 'mp3' | 'synth'
  mp3Volume: 0.80,
  _mp3Decks: [null, null],
  _activeDeck: 0,
  _mp3Url: null,
  _mp3OpId: 0,
  _mp3FadeTimer: null,
  _v35Timer: null,
  _v35Step: 0,
  _v35TrackId: null,
  _v35DroneNodes: [],

  init() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
      return;
    }
    const AC = typeof window !== 'undefined' ? (window.AudioContext || window.webkitAudioContext) : null;
    if (!AC) return;
    this.ctx = new AC();
    this.comp = this.ctx.createDynamicsCompressor();
    this.comp.threshold.setValueAtTime(-10, this.ctx.currentTime);
    this.comp.knee.setValueAtTime(12, this.ctx.currentTime);
    this.comp.ratio.setValueAtTime(5.0, this.ctx.currentTime);
    this.comp.attack.setValueAtTime(0.003, this.ctx.currentTime);
    this.comp.release.setValueAtTime(0.09, this.ctx.currentTime);

    // v11.1 Louder balanced BGM (~0.80) & SFX (~0.92) output protected by DynamicsCompressorNode
    this.bgmBus = this.ctx.createGain();
    this.bgmBus.gain.setValueAtTime(0.80, this.ctx.currentTime);
    this.sfxBus = this.ctx.createGain();
    this.sfxBus.gain.setValueAtTime(0.92, this.ctx.currentTime);

    this.master = this.ctx.createGain();
    this.master.gain.setValueAtTime(this.muted ? 0.0001 : 1.0, this.ctx.currentTime);

    this.bgmBus.connect(this.comp);
    this.sfxBus.connect(this.comp);
    this.comp.connect(this.master);
    this.master.connect(this.ctx.destination);

    // Pre-allocate 1-second reusable white-noise buffer (zero GC per shot!)
    const len = Math.floor(this.ctx.sampleRate * 1.0);
    this.noiseBuf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const d = this.noiseBuf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;

    // Pre-allocate warm soft-clipping curve for punchy non-plastic ballistic transients
    const curve = new Float32Array(256);
    for (let i = 0; i < 256; i++) {
      const x = (i * 2) / 255 - 1;
      curve[i] = Math.tanh(x * 2.6);
    }
    this.driveCurve = curve;
  },

  setStageIdx(idx) {
    if (typeof idx === 'number' && !Number.isNaN(idx)) {
      this.currentStageIdx = Math.max(0, Math.floor(idx));
    }
  },

  setCampaign(c) {
    this.campaign = c === 'raccoon' ? 'raccoon' : 'site19';
    return this.campaign;
  },

  setAbyssRush(flag) {
    this.isAbyssRush = !!flag;
    return this.isAbyssRush;
  },

  _resolveSynthLib() {
    const g = typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : null);
    if (g && g.TJK_BGM_V3_4 && typeof g.TJK_BGM_V3_4.createEngine === 'function') {
      const engCls = g.TJK_BGM_V3_4.WarmRockAudioEngine;
      if (engCls && engCls.prototype && typeof engCls.prototype.play === 'function') {
        return g.TJK_BGM_V3_4;
      }
    }
    if (g && g.TJK_BGM_V3 && typeof g.TJK_BGM_V3.createEngine === 'function') {
      const engCls = g.TJK_BGM_V3.WarmRockAudioEngine;
      if (engCls && engCls.prototype && typeof engCls.prototype.play === 'function') {
        return g.TJK_BGM_V3;
      }
    }
    return TJK_BGM_V32;
  },

  _hasSynthTrack(trackId) {
    if (BGM_V35_TRACKS[trackId]) return true;
    const lib = this._resolveSynthLib();
    return !!(lib && Array.isArray(lib.TRACKS) && lib.TRACKS.some((t) => t && t.id === trackId));
  },

  setEcoMode(flag) {
    this.ecoMode = !!flag;
    if (this.ecoMode && this._mp3Url && !this.muted && this.bgmMode !== 'none') {
      const mode = this.bgmMode;
      this.stopBgm();
      this.startBgm(mode, this.currentStageIdx);
    }
  },

  getAudioSource() {
    return this.audioSource;
  },

  getAudioSourceLabel() {
    return this.audioSource === 'mp3' ? '🎵 音源：MP3' : '🎹 音源：合成';
  },

  setAudioSource(src) {
    this.audioSource = src === 'synth' ? 'synth' : 'mp3';
    try {
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem(AUDIO_SRC_STORAGE_KEY, this.audioSource);
      }
    } catch (_e) {}
    return this.audioSource;
  },

  toggleAudioSource() {
    return this.setAudioSource(this.audioSource === 'mp3' ? 'synth' : 'mp3');
  },

  getV32Info() {
    const lib = this._resolveSynthLib();
    const baseVer = lib ? (lib.version || '3.2.0') : '3.2.0';
    const baseTracks = lib && lib.TRACKS ? lib.TRACKS.length : 0;
    const baseSfx = lib && lib.SFX_LIST ? lib.SFX_LIST.length : 0;
    return {
      version: compareSemver(baseVer, '3.5.0') >= 0 ? baseVer : '3.5.0',
      tracks: baseTracks + Object.keys(BGM_V35_TRACKS).length,
      sfx: baseSfx + SFX_V35_IDS.length,
      mp3Count: Object.keys(REAL_MP3_FILES).length
    };
  },

  setMuted(flag) {
    this.muted = !!flag;
    if (this.ctx && this.master) {
      const now = this.ctx.currentTime;
      this.master.gain.cancelScheduledValues(now);
      this.master.gain.setValueAtTime(Math.max(0.0001, this.master.gain.value), now);
      this.master.gain.linearRampToValueAtTime(this.muted ? 0.0001 : 1.0, now + 0.04);
    }
    if (this.bgmV2) this.bgmV2.setMuted(this.muted);
    if (this.muted) this.stopBgm();
  },

  playTone(freq, freqEnd, dur, type, vol, delay, toBgm) {
    if (this.muted || !this.ctx || this.activeVoices >= this.MAX_VOICES) return;
    const now = this.ctx.currentTime + (delay || 0);
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type || 'triangle';
    osc.frequency.setValueAtTime(Math.max(24, freq), now);
    if (freqEnd && freqEnd !== freq) osc.frequency.exponentialRampToValueAtTime(Math.max(24, freqEnd), now + dur);
    const peak = Math.min(0.55, vol || 0.22);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(peak, now + Math.min(0.006, dur * 0.18));
    gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    osc.connect(gain); gain.connect(toBgm ? this.bgmBus : this.sfxBus);
    this.activeVoices++;
    osc.onended = () => { this.activeVoices = Math.max(0, this.activeVoices - 1); };
    osc.start(now); osc.stop(now + dur + 0.02);
  },

  playNoise(dur, filterFreq, vol, delay, filterType, qVal, toBgm) {
    if (this.muted || !this.ctx || !this.noiseBuf || this.activeVoices >= this.MAX_VOICES) return;
    const now = this.ctx.currentTime + (delay || 0);
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuf;
    const maxOffset = Math.max(0.01, 0.98 - dur);
    const offset = Math.random() * maxOffset;
    const flt = this.ctx.createBiquadFilter();
    flt.type = filterType || 'lowpass';
    flt.frequency.setValueAtTime(filterFreq || 1100, now);
    flt.Q.setValueAtTime(qVal || 0.85, now);
    const gain = this.ctx.createGain();
    const peak = Math.min(0.58, vol || 0.28);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(peak, now + 0.003);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    src.connect(flt); flt.connect(gain); gain.connect(toBgm ? this.bgmBus : this.sfxBus);
    this.activeVoices++;
    src.onended = () => { this.activeVoices = Math.max(0, this.activeVoices - 1); };
    src.start(now, offset, dur + 0.02);
  },

  playGunBlast(dur, fStart, fEnd, vol, delay, qVal) {
    if (this.muted || !this.ctx || !this.noiseBuf || this.activeVoices >= this.MAX_VOICES) return;
    const now = this.ctx.currentTime + (delay || 0);
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuf;
    const offset = Math.random() * Math.max(0.01, 0.96 - dur);

    const lp = this.ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(Math.max(80, fStart), now);
    lp.frequency.exponentialRampToValueAtTime(Math.max(60, fEnd), now + dur);
    lp.Q.setValueAtTime(qVal || 0.65, now);

    const gain = this.ctx.createGain();
    const peak = Math.min(0.62, vol || 0.36);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(peak, now + 0.0025);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);

    if (this.driveCurve) {
      const shaper = this.ctx.createWaveShaper();
      shaper.curve = this.driveCurve;
      src.connect(lp); lp.connect(shaper); shaper.connect(gain);
    } else {
      src.connect(lp); lp.connect(gain);
    }
    gain.connect(this.sfxBus);
    this.activeVoices++;
    src.onended = () => { this.activeVoices = Math.max(0, this.activeVoices - 1); };
    src.start(now, offset, dur + 0.02);
  },

  playChamberPunch(fStart, fEnd, dur, vol, cutoff, wave, delay) {
    if (this.muted || !this.ctx || this.activeVoices >= this.MAX_VOICES) return;
    const now = this.ctx.currentTime + (delay || 0);
    const osc = this.ctx.createOscillator();
    osc.type = wave || 'sawtooth';
    osc.frequency.setValueAtTime(Math.max(28, fStart), now);
    osc.frequency.exponentialRampToValueAtTime(Math.max(24, fEnd), now + dur);

    const lp = this.ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(cutoff || 420, now);
    lp.Q.setValueAtTime(0.7, now);

    const gain = this.ctx.createGain();
    const peak = Math.min(0.55, vol || 0.30);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(peak, now + 0.003);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);

    osc.connect(lp); lp.connect(gain); gain.connect(this.sfxBus);
    this.activeVoices++;
    osc.onended = () => { this.activeVoices = Math.max(0, this.activeVoices - 1); };
    osc.start(now); osc.stop(now + dur + 0.02);
  },

  sfxShoot(wpn, isOd) {
    const nowMs = performance.now();
    if (this._lastShoot && nowMs - this._lastShoot < 46) return;
    this._lastShoot = nowMs;
    const isAutoSg = (wpn === 'p_autosg');
    const isPulse = (wpn === 'p_pulse');

    if (isOd) {
      this.playGunBlast(0.11, 3200, 420, 0.42, 0, 0.65);
      this.playChamberPunch(165, 44, 0.085, 0.36, 520, 'sawtooth', 0);
      this.playNoise(0.016, 2800, 0.14, 0.014, 'highpass', 0.6);
    } else if (wpn === 'sg' || isAutoSg) {
      this.playGunBlast(isAutoSg ? 0.14 : 0.21, 2800, 240, isAutoSg ? 0.44 : 0.54, 0, 0.6);
      this.playChamberPunch(125, 34, isAutoSg ? 0.11 : 0.16, 0.46, 360, 'sawtooth', 0);
      this.playTone(76, 30, 0.14, 'triangle', 0.30, 0);
      if (!isAutoSg) this.playNoise(0.022, 2400, 0.12, 0.09, 'highpass', 0.65);
    } else if (wpn === 'rail' || isPulse) {
      this.playGunBlast(isPulse ? 0.095 : 0.15, 3600, 520, isPulse ? 0.36 : 0.44, 0, 0.7);
      this.playChamberPunch(240, 48, isPulse ? 0.075 : 0.12, 0.34, 880, 'sawtooth', 0);
      this.playTone(95, 36, 0.10, 'triangle', 0.24, 0);
    } else if (wpn === 'flame') {
      this.playGunBlast(0.19, 760, 260, 0.40, 0, 0.55);
      this.playChamberPunch(82, 46, 0.14, 0.22, 260, 'triangle', 0);
    } else if (wpn === 'cryo') {
      this.playGunBlast(0.16, 3100, 950, 0.32, 0, 0.55);
      this.playNoise(0.08, 1600, 0.16, 0.01, 'highpass', 0.55);
      this.playChamberPunch(120, 46, 0.08, 0.26, 340, 'triangle', 0);
    } else if (wpn === 'rpg') {
      this.playGunBlast(0.40, 1800, 140, 0.58, 0, 0.55);
      this.playChamberPunch(92, 26, 0.34, 0.52, 280, 'sawtooth', 0);
      this.playTone(68, 24, 0.36, 'triangle', 0.38, 0.02);
    } else if (wpn === 'magnum') {
      this.playGunBlast(0.22, 3400, 290, 0.54, 0, 0.65);
      this.playChamberPunch(152, 36, 0.16, 0.48, 480, 'sawtooth', 0);
      this.playGunBlast(0.16, 820, 220, 0.20, 0.035, 0.55);
    } else {
      this.playGunBlast(0.068, 3100, 480, 0.36, 0, 0.65);
      this.playChamberPunch(155, 48, 0.052, 0.32, 460, 'sawtooth', 0);
      this.playNoise(0.014, 2600, 0.11, 0.012, 'highpass', 0.6);
    }
  },
  sfxEmpty() { this.playNoise(0.025, 1900, 0.18, 0, 'bandpass', 2.0); },

  _ensureV32Engine() {
    const lib = this._resolveSynthLib();
    const targetVer = (lib && lib.version) ? String(lib.version) : '3.2.0';
    if (!this.bgmV2 || compareSemver(targetVer, this._bgmV2Version) > 0) {
      const prevMuted = this.muted;
      if (this.bgmV2 && typeof this.bgmV2.stop === 'function') {
        try { this.bgmV2.stop(); } catch (_e) {}
      }
      try {
        const nextEng = (lib && typeof lib.createEngine === 'function') ? lib.createEngine() : createV32Engine();
        if (nextEng) {
          if (typeof nextEng.setVolume === 'function') nextEng.setVolume(0.84);
          if (typeof nextEng.setMuted === 'function') nextEng.setMuted(prevMuted);
          this.bgmV2 = nextEng;
          this._bgmV2Version = targetVer;
        }
      } catch (_e) {}
    }
    return this.bgmV2;
  },

  playV3Sfx(sfxId) {
    if (this.muted) return;
    if (sfxId === 'sfx_flashlight_flicker') { this.sfxFlashlightFlicker(); return; }
    if (sfxId === 'sfx_keypad_beep') { this.sfxKeypadBeep(); return; }
    if (sfxId === 'sfx_door_unlock') { this.sfxDoorUnlock(); return; }
    if (sfxId === 'sfx_jumpscare_sting') { this.sfxJumpScareSting(); return; }
    const eng = this._ensureV32Engine();
    if (eng && typeof eng.playSfx === 'function') {
      try { eng.playSfx(sfxId); } catch (_e) {}
    }
  },

  // Existing combat SFX
  sfxReload() {
    this.playV3Sfx('sfx_reload_mag');
    this.playNoise(0.04, 1600, 0.16, 0, 'bandpass', 1.8);
  },
  sfxHeadshot() {
    this.playV3Sfx('sfx_crit_slash');
    this.playTone(640, 960, 0.075, 'triangle', 0.18);
  },
  sfxBullseye() {
    this.playV3Sfx('sfx_sniper_pierce');
    this.playTone(780, 1240, 0.085, 'triangle', 0.22);
  },
  sfxBreak() {
    const nowMs = performance.now();
    if (this._lastBreak && nowMs - this._lastBreak < 65) return;
    this._lastBreak = nowMs;
    this.playV3Sfx('sfx_explosion');
    this.playNoise(0.24, 980, 0.34, 0, 'lowpass', 0.7);
    this.playTone(140, 42, 0.22, 'sine', 0.32, 0);
  },
  sfxShieldBreak() { this.playV3Sfx('sfx_shield_break'); },
  sfxMultikill() { this.playV3Sfx('sfx_multikill'); },
  sfxSkill() {
    this.playV3Sfx('sfx_plasma_cannon');
    this.playTone(220, 440, 0.16, 'sawtooth', 0.20, 0);
    this.playTone(440, 880, 0.22, 'triangle', 0.22, 0.09);
  },
  sfxHurt() {
    this.playV3Sfx('sfx_hit_alarm');
    this.playNoise(0.20, 320, 0.36, 0, 'lowpass', 0.7);
    this.playTone(120, 38, 0.22, 'sine', 0.32);
  },
  sfxRescue() { this.playV3Sfx('sfx_loot_levelup'); },
  sfxFriendlyFire() { this.playTone(180, 110, 0.16, 'sawtooth', 0.24, 0); },
  sfxBlink() { this.playNoise(0.08, 1500, 0.20, 0, 'bandpass', 1.2); this.playTone(140, 68, 0.08, 'sine', 0.18); },
  sfxBossRoar() {
    this.playV3Sfx('sfx_boss_horn');
    this.playTone(128, 44, 0.48, 'sawtooth', 0.28);
    this.playNoise(0.36, 360, 0.28, 0, 'lowpass', 0.8);
  },
  sfxStep() { this.playTone(86, 42, 0.055, 'sine', 0.13); },

  // v3.2 SITE-19 Facility Horror SFX (6 new)
  sfxBreachSiren() { this.playV3Sfx('sfx_breach_siren'); },
  sfxBlastDoor() { this.playV3Sfx('sfx_blast_door'); },
  sfxScp173Scrape() { this.playV3Sfx('sfx_scp173_scrape'); },
  sfxScp096Scream() { this.playV3Sfx('sfx_scp096_scream'); },
  sfxAnchorHum() { this.playV3Sfx('sfx_anchor_hum'); },
  sfxKeycardBeep() { this.playV3Sfx('sfx_keycard_beep'); },

  // v9.8 Combat & Dynamic Environment SFX
  sfxBossPhase2() {
    this.playV3Sfx('sfx_boss_horn');
    this.playV3Sfx('sfx_breach_siren');
    this.playTone(110, 38, 0.55, 'sawtooth', 0.30, 0);
    this.playNoise(0.35, 420, 0.32, 0, 'lowpass', 0.8);
  },
  sfxTeslaArc() {
    this.playV3Sfx('sfx_railgun');
    this.playNoise(0.28, 2600, 0.28, 0, 'bandpass', 2.4);
    this.playTone(620, 220, 0.22, 'sawtooth', 0.18, 0.04);
    this.playNoise(0.22, 3400, 0.22, 0.12, 'highpass', 1.6);
  },
  // v12.4 Lunge Bite, Armor Deflection Clink, and Dynamic Heartbeat
  sfxLungeBite() {
    this.playNoise(0.18, 520, 0.42, 0, 'lowpass', 0.9);
    this.playNoise(0.11, 2200, 0.30, 0.02, 'bandpass', 1.6);
    this.playTone(135, 34, 0.24, 'sawtooth', 0.36, 0);
    this.playTone(92, 28, 0.20, 'sine', 0.38, 0.06);
  },
  sfxArmorClink() {
    this.playTone(2400, 1450, 0.065, 'triangle', 0.18, 0);
    this.playTone(3650, 2100, 0.055, 'sine', 0.13, 0.01);
    this.playNoise(0.04, 4200, 0.12, 0, 'highpass', 1.4);
  },
  sfxHeartbeat(intensity = 0.6) {
    const vol = Math.min(0.42, Math.max(0.10, 0.12 + intensity * 0.28));
    this.playTone(58, 36, 0.11, 'sine', vol, 0);
    this.playTone(46, 30, 0.13, 'sine', vol * 0.78, 0.14);
  },
  // v12.5.1 Jump Scare 3-variant sharp horror synth (0.35~0.55s, protected by DynamicsCompressorNode)
  _lastJumpScareVariant: -1,
  sfx_jumpscare_sting(shortMode = false) {
    return this.sfxJumpScareSting(shortMode);
  },
  sfxJumpScareSting(shortMode = false) {
    if (this.muted) return;
    if (!this.ctx) this.init();
    if (!this.ctx) return;
    if (this.ctx.state === 'suspended') {
      try { this.ctx.resume().catch(() => {}); } catch (_e) {}
    }
    const variants = [0, 1, 2];
    const pool = variants.filter((v) => v !== this._lastJumpScareVariant);
    const variant = pool[Math.floor(Math.random() * pool.length)];
    this._lastJumpScareVariant = variant;

    if (variant === 0) {
      // ① 怪獸撕裂尖嘯＋不協和滑音 (0.42~0.50s)
      const dur = shortMode ? 0.42 : 0.48;
      this.playChamberPunch(112, 28, dur * 0.85, 0.48, 300, 'sawtooth', 0);
      this.playTone(920, 2850, dur, 'sawtooth', 0.34, 0.0);
      this.playTone(1310, 3480, dur * 0.94, 'square', 0.22, 0.01);
      this.playTone(466, 195, dur * 0.90, 'sawtooth', 0.26, 0.02);
      this.playNoise(dur, 2600, 0.40, 0, 'highpass', 2.4);
    } else if (variant === 1) {
      // ② 深淵低吼咆哮＋重低音衝擊 (0.45~0.55s)
      const dur = shortMode ? 0.45 : 0.54;
      this.playChamberPunch(110, 26, dur, 0.58, 220, 'sawtooth', 0);
      this.playTone(148, 42, dur * 0.95, 'sawtooth', 0.36, 0.0);
      this.playTone(162, 48, dur * 0.92, 'triangle', 0.32, 0.015);
      this.playTone(96, 30, dur, 'sine', 0.40, 0.0);
      this.playNoise(dur * 0.90, 640, 0.46, 0.01, 'lowpass', 1.4);
      this.playNoise(dur * 0.65, 1180, 0.26, 0.03, 'bandpass', 2.0);
    } else {
      // ③ 恐怖片銳利金屬弦樂爆音 (0.35~0.45s)
      const dur = shortMode ? 0.36 : 0.44;
      this.playChamberPunch(130, 38, 0.20, 0.44, 340, 'triangle', 0);
      this.playTone(1480, 1525, dur, 'sawtooth', 0.22, 0.0);
      this.playTone(1568, 1530, dur, 'sawtooth', 0.22, 0.005);
      this.playTone(2093, 2170, dur * 0.95, 'square', 0.16, 0.008);
      this.playTone(2217, 2140, dur * 0.92, 'sawtooth', 0.17, 0.012);
      this.playNoise(Math.min(0.18, dur * 0.48), 4200, 0.34, 0.0, 'highpass', 3.0);
    }
  },
  sfxItemPickup() {
    if (this.muted) return;
    if (!this.ctx) this.init();
    if (!this.ctx) return;
    this.playTone(660, 990, 0.09, 'triangle', 0.18, 0);
    this.playTone(990, 1320, 0.12, 'sine', 0.16, 0.06);
  },
  sfxJustGuard() {
    this.playV3Sfx('sfx_shield_charge');
    this.playTone(880, 1480, 0.16, 'triangle', 0.26, 0);
    this.playTone(1320, 1760, 0.22, 'sine', 0.20, 0.05);
    this.playNoise(0.14, 900, 0.22, 0, 'bandpass', 1.2);
  },
  sfxThunder() {
    this.playNoise(0.45, 220, 0.22, 0.08, 'lowpass', 0.7);
    this.playTone(68, 32, 0.42, 'sine', 0.18, 0.08);
  },

  // v9.9 2P Dual Resonance Overdrive SFX
  sfxDualOverdrive() {
    this.playV3Sfx('sfx_plasma_cannon');
    this.playV3Sfx('sfx_shield_charge');
    this.playTone(280, 1120, 0.36, 'sawtooth', 0.24, 0);
    this.playTone(420, 1680, 0.44, 'triangle', 0.22, 0.06);
    this.playTone(140, 36, 0.52, 'sine', 0.34, 0.14);
    this.playNoise(0.42, 2400, 0.30, 0.14, 'bandpass', 1.4);
  },

  // v11.0/v12.0 Resident Evil / Raccoon Abyss Horror SFX (Web Audio v3.5 native + v3.4 compat)
  sfxReTypewriter() {
    if (this.muted) return;
    if (!this.ctx) this.init();
    if (this.ctx) {
      // Multi-tap mechanical typewriter clacks + carriage return bell
      this.playNoise(0.022, 1380, 0.22, 0.0, 'bandpass', 2.2);
      this.playTone(980, 740, 0.038, 'triangle', 0.14, 0.0);
      this.playNoise(0.020, 1520, 0.20, 0.075, 'bandpass', 2.4);
      this.playTone(1040, 780, 0.035, 'triangle', 0.13, 0.075);
      this.playNoise(0.024, 1260, 0.22, 0.15, 'bandpass', 2.0);
      this.playTone(2180, 2140, 0.28, 'sine', 0.12, 0.22); // carriage bell
      return;
    }
    this.playV3Sfx('sfx_re_typewriter');
  },
  sfxFlashlightFlicker() {
    if (this.muted) return;
    if (!this.ctx) this.init();
    const nowMs = typeof performance !== 'undefined' ? performance.now() : Date.now();
    if (this._lastFlicker && nowMs - this._lastFlicker < 90) return;
    this._lastFlicker = nowMs;
    this.playNoise(0.032, 2200, 0.22, 0.0, 'bandpass', 3.4);
    this.playTone(145, 72, 0.045, 'sawtooth', 0.12, 0.01);
    this.playNoise(0.028, 1900, 0.18, 0.068, 'bandpass', 3.1);
    this.playNoise(0.042, 2600, 0.20, 0.13, 'highpass', 1.8);
    this.playTone(110, 58, 0.065, 'square', 0.09, 0.13);
  },
  sfxKeypadBeep() {
    if (this.muted) return;
    if (!this.ctx) this.init();
    this.playTone(1180, 1180, 0.055, 'sine', 0.16, 0.0);
    this.playTone(1560, 1520, 0.075, 'triangle', 0.14, 0.065);
  },
  sfxDoorUnlock() {
    if (this.muted) return;
    if (!this.ctx) this.init();
    // Electronic chime + heavy deadbolt clunk + hydraulic hiss
    this.playTone(698.46, 698.46, 0.07, 'sine', 0.16, 0.0);
    this.playTone(1046.5, 1046.5, 0.10, 'sine', 0.18, 0.08);
    this.playChamberPunch(128, 42, 0.18, 0.34, 340, 'triangle', 0.19);
    this.playNoise(0.28, 1100, 0.18, 0.24, 'bandpass', 1.1);
  },
  sfxReHerbHeal() {
    if (this._hasSynthTrack('bgm_25_raccoon_siege')) {
      this.playV3Sfx('sfx_re_herb_heal');
      return;
    }
    this.playTone(392.0, 392.0, 0.28, 'sine', 0.16, 0);
    this.playTone(523.25, 523.25, 0.30, 'sine', 0.16, 0.07);
    this.playTone(659.25, 659.25, 0.36, 'sine', 0.16, 0.14);
  },
  sfxReMagnumBoom() {
    if (this._hasSynthTrack('bgm_25_raccoon_siege')) {
      this.playV3Sfx('sfx_re_magnum_boom');
      return;
    }
    this.playGunBlast(0.24, 3200, 260, 0.52, 0, 0.6);
    this.playChamberPunch(145, 34, 0.18, 0.44, 440, 'sawtooth', 0);
  },
  sfxReTyrantStomp() {
    if (this._hasSynthTrack('bgm_25_raccoon_siege')) {
      this.playV3Sfx('sfx_re_tyrant_stomp');
      return;
    }
    this.playTone(110, 32, 0.36, 'sine', 0.36, 0);
    this.playNoise(0.20, 420, 0.24, 0, 'lowpass', 0.8);
  },

  _stopV35Drone() {
    if (this._v35Timer) {
      clearInterval(this._v35Timer);
      this._v35Timer = null;
    }
    this._v35TrackId = null;
    if (Array.isArray(this._v35DroneNodes) && this._v35DroneNodes.length > 0) {
      for (let i = 0; i < this._v35DroneNodes.length; i++) {
        const n = this._v35DroneNodes[i];
        try {
          if (n && n.gain && n.gain.gain && this.ctx) {
            n.gain.gain.cancelScheduledValues(this.ctx.currentTime);
            n.gain.gain.setValueAtTime(Math.max(0.0001, n.gain.gain.value), this.ctx.currentTime);
            n.gain.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime + 0.08);
          }
          if (n && n.osc) n.osc.stop(this.ctx ? this.ctx.currentTime + 0.10 : 0);
        } catch (_e) {}
      }
      this._v35DroneNodes = [];
    }
  },

  _startV35Bgm(trackId) {
    if (this.muted) return false;
    if (!this.ctx) this.init();
    if (!this.ctx || !this.bgmBus) return false;
    const def = BGM_V35_TRACKS[trackId];
    if (!def) return false;

    this._stopV35Drone();
    this._v35TrackId = trackId;
    this._v35Step = 0;
    this.bgmTrackId = trackId;

    const now = this.ctx.currentTime;
    const stepMs = Math.round((60000 / def.bpm) / 2); // 8th-note steps

    if (trackId === 'bgm_31_abyss_drone') {
      // #31 68 BPM sub-bass infrasonic drone (38Hz + 41Hz beating) + dissonant sparse piano
      const makeDrone = (freq, wave, vol, cutoff) => {
        const osc = this.ctx.createOscillator();
        const lp = this.ctx.createBiquadFilter();
        const g = this.ctx.createGain();
        osc.type = wave;
        osc.frequency.setValueAtTime(freq, now);
        lp.type = 'lowpass';
        lp.frequency.setValueAtTime(cutoff, now);
        lp.Q.setValueAtTime(0.7, now);
        g.gain.setValueAtTime(0.0001, now);
        g.gain.linearRampToValueAtTime(vol, now + 0.65);
        osc.connect(lp); lp.connect(g); g.connect(this.bgmBus);
        osc.start(now);
        this._v35DroneNodes.push({ osc, gain: g });
      };
      makeDrone(38.0, 'sine', 0.22, 140);
      makeDrone(41.0, 'triangle', 0.12, 180);
      makeDrone(77.78, 'sawtooth', 0.04, 210); // Eb2 minor-9 tension

      const pianoSeq = [
        130.81, 0, 0, 0,  138.59, 0, 0, 0,  // C3, Db3 (dissonant semitone)
        185.00, 0, 0, 0,  123.47, 0, 0, 0,  // F#3 (tritone), B2
        130.81, 0, 0, 0,  0, 0, 196.00, 0,  // C3, G3
        146.83, 0, 138.59, 0, 116.54, 0, 0, 0 // D3, Db3, Bb2
      ];
      this._v35Timer = setInterval(() => {
        if (this.muted || this._v35TrackId !== trackId) return;
        const idx = this._v35Step % pianoSeq.length;
        const freq = pianoSeq[idx];
        if (freq > 0) {
          this.playTone(freq, freq * 0.992, 1.85, 'triangle', 0.11, 0, true);
          this.playTone(freq * 2.006, freq * 2.0, 0.95, 'sine', 0.045, 0.01, true);
        }
        if (idx % 16 === 0) {
          // Distant deep metallic facility boom
          this.playNoise(0.65, 220, 0.09, 0, 'lowpass', 0.9, true);
          this.playTone(55, 32, 0.72, 'sine', 0.14, 0, true);
        }
        this._v35Step++;
      }, stepMs);
      return true;
    }

    if (trackId === 'bgm_32_puzzle_heartbeat') {
      // #32 82 BPM heartbeat lub-dub + eerie clock ticks + tense low strings
      const bassSeq = [65.41, 0, 0, 0, 69.30, 0, 0, 0, 61.74, 0, 0, 0, 58.27, 0, 0, 0];
      this._v35Timer = setInterval(() => {
        if (this.muted || this._v35TrackId !== trackId) return;
        const s = this._v35Step % 16;
        // Heartbeat double-thump every 4 steps
        if (s % 4 === 0) {
          this.playTone(58, 28, 0.22, 'sine', 0.28, 0, true);
          this.playTone(52, 26, 0.18, 'sine', 0.21, 0.21, true);
        }
        // Mechanical clock tick-tock on every step
        const isTick = (s % 2 === 0);
        this.playNoise(0.018, isTick ? 1680 : 1240, isTick ? 0.11 : 0.075, 0, 'bandpass', 4.5, true);
        // Suspenseful dark bass pulse
        const bFreq = bassSeq[s];
        if (bFreq > 0) {
          this.playTone(bFreq, bFreq * 0.99, 1.3, 'triangle', 0.12, 0, true);
        }
        if (s === 14) {
          this.playTone(277.18, 261.63, 0.45, 'triangle', 0.055, 0, true);
        }
        this._v35Step++;
      }, stepMs);
      return true;
    }
    return false;
  },

  _clearMp3Fade() {
    if (this._mp3FadeTimer) {
      clearInterval(this._mp3FadeTimer);
      this._mp3FadeTimer = null;
    }
  },

  _stopMp3() {
    this._clearMp3Fade();
    this._mp3Url = null;
    for (let i = 0; i < this._mp3Decks.length; i++) {
      const a = this._mp3Decks[i];
      if (a) {
        try {
          a.pause();
          a.currentTime = 0;
          a.volume = 0;
        } catch (_e) {}
      }
    }
  },

  _stopSynthBgm() {
    if (this.bgmTimer) {
      clearInterval(this.bgmTimer);
      this.bgmTimer = null;
    }
    this._stopV35Drone();
    if (this.bgmV2) {
      try { this.bgmV2.stop(); } catch (_e) {}
    }
  },

  stopBgm() {
    this._mp3OpId += 1;
    this._stopMp3();
    this._stopSynthBgm();
    this.bgmMode = 'none';
    this.bgmTrackId = null;
  },

  _pickV2Track(mode, stageIdx) {
    const sIdx = stageIdx != null ? stageIdx : this.currentStageIdx;
    const pick = (...candidates) => {
      for (let i = 0; i < candidates.length; i++) {
        if (this._hasSynthTrack(candidates[i])) return candidates[i];
      }
      return 'bgm_19_site19_breach_3d';
    };

    if (this.campaign === 'raccoon') {
      if (mode === 'puzzle') return 'bgm_32_puzzle_heartbeat'; // #32
      if (mode === 'explore' || mode === 'lobby' || mode === 'weapons') return 'bgm_31_abyss_drone'; // #31
      if (mode === 'victory') return pick('bgm_08_wow_march', 'bgm_04_doom_lobby');
      if (mode === 'boss') {
        return sIdx >= 12
          ? pick('bgm_26_umbrella_escape', 'bgm_25_raccoon_siege', 'bgm_32_puzzle_heartbeat', 'bgm_20_scp682_boss_3d')
          : pick('bgm_25_raccoon_siege', 'bgm_32_puzzle_heartbeat', 'bgm_20_scp682_boss_3d');
      }
      // Combat / exploration strictly alternates eerie #31 Abyss Drone & #32 Heartbeat Clock
      if (sIdx <= 1 || sIdx === 6 || sIdx === 7 || sIdx === 8 || sIdx === 9) return 'bgm_31_abyss_drone';
      return 'bgm_32_puzzle_heartbeat';
    }

    if (mode === 'lobby') return 'bgm_04_doom_lobby';
    if (mode === 'weapons') return 'bgm_11_terran_rock';
    if (mode === 'victory') return 'bgm_08_wow_march';
    if (mode === 'boss') {
      if (this.isAbyssRush && this._hasSynthTrack('bgm_24_site19_abyss_rush')) {
        return 'bgm_24_site19_abyss_rush';
      }
      return sIdx >= 6 ? 'bgm_21_warhead_evac_3d' : 'bgm_20_scp682_boss_3d';
    }
    // Combat: G/H evacuation finale vs general containment corridors A~F
    return sIdx >= 6 ? 'bgm_21_warhead_evac_3d' : 'bgm_19_site19_breach_3d';
  },

  _pickRealMp3(mode, stageIdx) {
    const sIdx = stageIdx != null ? stageIdx : this.currentStageIdx;
    if (this.campaign === 'raccoon') {
      if (mode === 'explore' || mode === 'lobby' || mode === 'weapons') {
        return REAL_MP3_FILES.mansionStealth; // #13
      }
      if (mode === 'puzzle') {
        return (sIdx % 2 === 1) ? REAL_MP3_FILES.mansionStealth : REAL_MP3_FILES.darkHorror; // #13 / #06
      }
      if (mode === 'victory') return REAL_MP3_FILES.victoryTriumph; // #18
      if (mode === 'boss') {
        return sIdx >= 14 ? REAL_MP3_FILES.reactorMeltdown : REAL_MP3_FILES.darkHorror; // #14 finale / #06
      }
      // All 16 RE combat stages strictly alternate eerie #13 and #06 (no sci-fi reactorMeltdown)
      if (sIdx <= 1 || sIdx === 4 || sIdx === 5 || sIdx === 6 || sIdx === 10 || sIdx === 11) {
        return REAL_MP3_FILES.mansionStealth; // #13
      }
      return REAL_MP3_FILES.darkHorror; // #06
    }

    if (mode === 'lobby' || mode === 'weapons') return REAL_MP3_FILES.tacticalLobby;
    if (mode === 'victory') return REAL_MP3_FILES.victoryTriumph;
    if (mode === 'boss') return REAL_MP3_FILES.bossApocalypse;
    if (sIdx === 2 || sIdx === 3) return REAL_MP3_FILES.darkHorror;
    if (sIdx === 5) return REAL_MP3_FILES.mansionStealth;
    if (sIdx >= 6) return REAL_MP3_FILES.reactorMeltdown;
    return REAL_MP3_FILES.assault;
  },

  _startSynthBgm(trackId) {
    if (BGM_V35_TRACKS[trackId]) {
      if (this.bgmV2) {
        try { this.bgmV2.stop(); } catch (_e) {}
      }
      this._startV35Bgm(trackId);
      return;
    }
    this._stopV35Drone();
    const eng = this._ensureV32Engine();
    if (!eng) return;
    try {
      eng.setMuted(false);
      eng.play(trackId);
      this.bgmTrackId = trackId;
    } catch (_e) {}
  },

  _crossfadeToMp3(inDeckIdx, targetVol) {
    this._clearMp3Fade();
    const outDeckIdx = 1 - inDeckIdx;
    const inAudio = this._mp3Decks[inDeckIdx];
    const outAudio = this._mp3Decks[outDeckIdx];
    const startOutVol = outAudio ? outAudio.volume : 0;
    const durationMs = 800; // 0.8s smooth crossfade
    const stepMs = 32;
    const totalSteps = Math.max(1, Math.round(durationMs / stepMs));
    let curStep = 0;

    this._mp3FadeTimer = setInterval(() => {
      curStep += 1;
      const t = Math.min(1, curStep / totalSteps);
      if (inAudio) {
        try { inAudio.volume = Math.max(0, Math.min(1, targetVol * t)); } catch (_e) {}
      }
      if (outAudio && outAudio !== inAudio) {
        try { outAudio.volume = Math.max(0, Math.min(1, startOutVol * (1 - t))); } catch (_e) {}
      }
      if (t >= 1) {
        this._clearMp3Fade();
        if (outAudio && outAudio !== inAudio) {
          try {
            outAudio.pause();
            outAudio.volume = 0;
          } catch (_e) {}
        }
      }
    }, stepMs);
  },

  startBgm(mode, stageIdx) {
    if (stageIdx != null) this.setStageIdx(stageIdx);
    if (this.muted) return;

    const sIdx = this.currentStageIdx;
    const synthTrackId = this._pickV2Track(mode, sIdx);
    const mp3File = this._pickRealMp3(mode, sIdx);
    const canUseMp3 =
      this.audioSource === 'mp3' &&
      !this.ecoMode &&
      (typeof navigator === 'undefined' || navigator.onLine !== false) &&
      !!mp3File &&
      typeof Audio !== 'undefined';

    if (canUseMp3) {
      const url = REAL_MP3_BASE + mp3File;
      if (this.bgmMode === mode && this._mp3Url === url) return;

      const opId = ++this._mp3OpId;
      this.bgmMode = mode;
      this.bgmTrackId = mp3File;
      this._mp3Url = url;

      const nextIdx = 1 - this._activeDeck;
      let nextAudio = this._mp3Decks[nextIdx];
      if (!nextAudio) {
        nextAudio = new Audio();
        nextAudio.preload = 'none';
        nextAudio.loop = true;
        nextAudio.crossOrigin = 'anonymous';
        this._mp3Decks[nextIdx] = nextAudio;
      }

      const fallbackToSynth = () => {
        if (opId !== this._mp3OpId || this.muted) return;
        this._mp3Url = null;
        this._startSynthBgm(synthTrackId);
      };

      const onError = () => fallbackToSynth();
      nextAudio.onerror = onError;
      nextAudio.volume = 0;
      nextAudio.src = url;
      try {
        const playPromise = nextAudio.play();
        if (playPromise && typeof playPromise.then === 'function') {
          playPromise
            .then(() => {
              if (opId !== this._mp3OpId || this.muted) {
                try { nextAudio.pause(); } catch (_e) {}
                return;
              }
              this._stopSynthBgm();
              this._activeDeck = nextIdx;
              this._crossfadeToMp3(nextIdx, this.mp3Volume);
            })
            .catch(fallbackToSynth);
        } else {
          this._stopSynthBgm();
          this._activeDeck = nextIdx;
          this._crossfadeToMp3(nextIdx, this.mp3Volume);
        }
      } catch (_e) {
        fallbackToSynth();
      }
      return;
    }

    // Synth fallback (explicit synth mode, eco mode, or offline)
    if (this.bgmMode === mode && this.bgmTrackId === synthTrackId && ((this.bgmV2 && this.bgmV2.isPlaying) || this._v35TrackId === synthTrackId) && !this._mp3Url) {
      return;
    }
    this._mp3OpId += 1;
    this._stopMp3();
    this._stopSynthBgm();
    this.bgmMode = mode;
    this._startSynthBgm(synthTrackId);
  }
};

export { AudioEngine, REAL_MP3_BASE, REAL_MP3_FILES, BGM_V35_TRACKS, SFX_V35_IDS };
