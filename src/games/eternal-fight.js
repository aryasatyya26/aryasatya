import * as THREE from 'three';
import { CHARACTER_CONFIG } from '../config/characters.config.js';
import { AnimationController } from './AnimationController.js';
import { CharacterLoader as ConfiguredCharacterLoader } from './CharacterLoader.js';
import { UltimateCutsceneSystem, ULTI_CUSTOM_CONFIG } from './UltimateCutsceneSystem.js';

// =========================================================================
// 2. WEB AUDIO API PROCEDURAL SOUND SYNTHESIZER
// =========================================================================
class SoundEngine {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.punchAudio = new Audio('/punch.mp3');
    this.punchAudio.preload = 'auto';
    this.punchAudio.volume = 0.18;
    this.punchAudio.addEventListener('error', () => {
      console.error('[Street Fighting] Failed to load punch audio /punch.mp3.', this.punchAudio.error);
    }, { once: true });
  }

  init() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) this.ctx = new AudioCtx();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.muted) this.punchAudio.pause();
    return this.muted;
  }

  playWhoosh(pitch = 260) {
    if (this.muted) return;
    this.init();
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(pitch, now);
    osc.frequency.exponentialRampToValueAtTime(75, now + 0.14);
    gain.gain.setValueAtTime(0.15, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.16);
  }

  playHit(heavy = false) {
    if (this.muted) return;
    this.init();
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(heavy ? 145 : 190, now);
    osc.frequency.exponentialRampToValueAtTime(32, now + (heavy ? 0.28 : 0.18));
    gain.gain.setValueAtTime(heavy ? 0.4 : 0.26, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + (heavy ? 0.3 : 0.2));
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.32);
  }

  playPunch() {
    if (this.muted) return;
    this.punchAudio.pause();
    this.punchAudio.currentTime = 0;
    const playback = this.punchAudio.play();
    if (playback && typeof playback.catch === 'function') {
      playback.catch((error) => console.warn('[Street Fighting] Unable to play /punch.mp3.', error));
    }
  }

  playBlock() {
    if (this.muted) return;
    this.init();
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(240, now + 0.11);
    gain.gain.setValueAtTime(0.18, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.13);
  }

  playSpecial() {
    if (this.muted) return;
    this.init();
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const osc1 = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc1.type = 'sawtooth';
    osc2.type = 'sine';
    osc1.frequency.setValueAtTime(220, now);
    osc1.frequency.exponentialRampToValueAtTime(880, now + 0.25);
    osc1.frequency.exponentialRampToValueAtTime(110, now + 0.55);
    osc2.frequency.setValueAtTime(440, now);
    osc2.frequency.exponentialRampToValueAtTime(1320, now + 0.3);
    gain.gain.setValueAtTime(0.25, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.58);
    osc1.connect(gain);
    osc2.connect(gain);
    gain.connect(this.ctx.destination);
    osc1.start(now);
    osc2.start(now);
    osc1.stop(now + 0.6);
    osc2.stop(now + 0.6);
  }

  playGong() {
    if (this.muted) return;
    this.init();
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    [110, 164.8, 220, 330].forEach((freq, idx) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = idx % 2 === 0 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(freq, now);
      osc.frequency.exponentialRampToValueAtTime(freq * 0.96, now + 1.2);
      gain.gain.setValueAtTime(0.16 / (idx + 1), now);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + 1.3);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 1.35);
    });
  }
}

// =========================================================================
// 3. ATTACK FRAME DATA
// =========================================================================
const ATTACKS = {
  punch: {
    name: 'Iron Palm Jab',
    startup: 0.1,
    active: 0.14,
    recovery: 0.29,
    damage: 65,
    chipDamage: 12,
    range: 2.35,
    knockback: 4.5,
    hitstop: 0.055,
    superGain: 12,
    heavy: false
  },
  kick: {
    name: 'Crescent Roundhouse',
    startup: 0.14,
    active: 0.14,
    recovery: 0.25,
    damage: 115,
    chipDamage: 22,
    range: 2.85,
    knockback: 8.5,
    hitstop: 0.085,
    superGain: 20,
    heavy: true
  },
  special: {
    name: 'Dragon Spirit Nova',
    startup: 0.18,
    active: 0.22,
    recovery: 0.30,
    damage: 210,
    chipDamage: 40,
    range: 4.2,
    knockback: 14.0,
    hitstop: 0.12,
    superCost: 50,
    superGain: 0,
    heavy: true
  }
};

const CHARACTER_COMBAT_PROFILES = {
  player1: {
    style: 'DRAGON ARTS',
    description: 'Agile footwork, fast chains, and high-launching aerial attacks.',
    signature: 'Dragon Fist · Meteor Strike',
    walkSpeed: 6.8,
    dashSpeed: 15.2,
    kick: {
      name: 'Dragon Rising Kick',
      moveId: 'dragonRisingKick',
      animationState: 'dragonRisingKick',
      damage: 155,
      chipDamage: 22,
      startup: 0.16,
      active: 0.2,
      recovery: 0.42,
      range: 3.05,
      knockback: 4.5,
      launchY: 0,
      knockdown: false,
      hitstop: 0.055,
      superGain: 18,
      heavy: false,
      impactVfx: 'energy',
    },
    uppercut: {
      name: 'Rising Dragon Uppercut',
      moveId: 'dragonUppercut',
      animationState: 'dragonUppercut',
      damage: 118,
      chipDamage: 18,
      startup: 0.1,
      active: 0.16,
      recovery: 0.4,
      range: 2.75,
      knockback: 5.8,
      launchY: 8.6,
      knockdown: true,
      knockdownRecovery: 0.34,
      hitstop: 0.09,
      superGain: 15,
      heavy: true,
      impactVfx: 'energy',
    },
    dashPunch: {
      name: 'Shadow Dash',
      moveId: 'shadowDash',
      animationState: 'shadowDash',
      damage: 132,
      chipDamage: 20,
      startup: 0.05,
      active: 0.2,
      recovery: 0.36,
      range: 3.75,
      knockback: 9.5,
      launchY: 2.8,
      hitstop: 0.1,
      superGain: 16,
      heavy: true,
      dashSpeed: 14.6,
      impactVfx: 'energy',
    },
    special: {
      name: 'Dragon Fist',
      moveId: 'dragonFist',
      animationState: 'dragonFist',
      damage: 225,
      startup: 0.14,
      active: 0.25,
      recovery: 0.38,
      range: 4.6,
      knockback: 6.8,
      launchY: 0,
      knockdown: false,
      hitstop: 0.095,
      superCost: 50,
      superGain: 0,
      heavy: true,
      cinematic: true,
      impactVfx: 'fire',
    },
    comboSpecial: {
      name: 'Fatality Sequence',
      moveId: 'fatalitySequence',
      animationState: 'fatalitySequence',
      startup: 0.14,
      active: 0.62,
      recovery: 0.42,
      range: 3.65,
      knockback: 2.2,
      hitWindows: [
        { start: 0.17, end: 0.23 },
        { start: 0.4, end: 0.46 },
        { start: 0.66, end: 0.72 },
      ],
      hitDamages: [58, 72, 128],
      hitKnockbacks: [1.6, 2.2, 7.4],
      hitLaunchY: [0, 0, 7.2],
      hitKnockdown: [false, false, true],
      hitHeavy: [false, false, true],
      knockdownRecovery: 0.38,
      hitstop: 0.09,
      superCost: 50,
      superGain: 0,
      heavy: true,
      cinematic: true,
      impactVfx: 'energy',
    },
    finisher: {
      name: 'Final Impact',
      moveId: 'finalImpact',
      animationState: 'finalImpact',
      damage: 355,
      startup: 0.24,
      active: 0.24,
      recovery: 0.62,
      range: 4.1,
      knockback: 17,
      launchY: 6.8,
      knockdown: true,
      knockdownRecovery: 0.5,
      hitstop: 0.2,
      superCost: 50,
      superGain: 0,
      heavy: true,
      cinematic: true,
      slowMotion: 0.42,
      impactVfx: 'energy',
    },
    aerialSpecial: {
      name: 'Meteor Strike',
      moveId: 'meteorStrike',
      animationState: 'meteorStrike',
      damage: 285,
      startup: 0.24,
      active: 0.4,
      recovery: 0.54,
      range: 4.2,
      knockback: 12,
      launchY: 4.2,
      knockdown: true,
      knockdownRecovery: 0.46,
      hitstop: 0.16,
      superCost: 50,
      superGain: 0,
      heavy: true,
      dive: true,
      groundImpact: true,
      cinematic: true,
      impactVfx: 'energy',
    },
  },
  player2: {
    style: 'TITAN HEAVY ARTS',
    description: 'Heavy pressure, crushing strikes, and punishing knockback.',
    signature: 'Titan Smash · Ground Breaker',
    walkSpeed: 5.8,
    dashSpeed: 12.6,
    kick: {
      name: 'Ravager Kick',
      moveId: 'ravagerKick',
      animationState: 'ravagerKick',
      damage: 190,
      chipDamage: 28,
      startup: 0.2,
      active: 0.18,
      recovery: 0.52,
      range: 3.1,
      knockback: 4.5,
      launchY: 0,
      knockdown: false,
      hitstop: 0.055,
      superGain: 22,
      heavy: false,
      impactVfx: 'earth',
    },
    uppercut: {
      name: 'Titan Uppercut',
      moveId: 'titanUppercut',
      animationState: 'titanUppercut',
      damage: 148,
      chipDamage: 22,
      startup: 0.16,
      active: 0.18,
      recovery: 0.48,
      range: 2.9,
      knockback: 8.5,
      launchY: 7.5,
      knockdown: true,
      knockdownRecovery: 0.44,
      hitstop: 0.12,
      superGain: 16,
      heavy: true,
      impactVfx: 'earth',
    },
    dashPunch: {
      name: 'Predator Charge',
      moveId: 'predatorCharge',
      animationState: 'predatorCharge',
      damage: 188,
      chipDamage: 26,
      startup: 0.08,
      active: 0.22,
      recovery: 0.48,
      range: 4.1,
      knockback: 16,
      launchY: 3.8,
      knockdown: true,
      knockdownRecovery: 0.46,
      hitstop: 0.16,
      superGain: 18,
      heavy: true,
      dashSpeed: 12.4,
      impactVfx: 'earth',
    },
    special: {
      name: 'Titan Smash',
      moveId: 'titanSmash',
      animationState: 'titanSmash',
      damage: 260,
      startup: 0.24,
      active: 0.22,
      recovery: 0.58,
      range: 4.6,
      knockback: 9,
      launchY: 0,
      knockdown: false,
      hitstop: 0.14,
      superCost: 50,
      superGain: 0,
      heavy: true,
      cinematic: true,
      impactVfx: 'fire',
    },
    comboSpecial: {
      name: 'Crushing Combo',
      moveId: 'crushingCombo',
      animationState: 'crushingCombo',
      startup: 0.13,
      active: 0.66,
      recovery: 0.46,
      range: 3.75,
      knockback: 2.4,
      hitWindows: [
        { start: 0.16, end: 0.22 },
        { start: 0.41, end: 0.47 },
        { start: 0.67, end: 0.73 },
      ],
      hitDamages: [70, 88, 158],
      hitKnockbacks: [1.8, 2.2, 14],
      hitLaunchY: [0, 0, 4.4],
      hitKnockdown: [false, false, true],
      hitHeavy: [false, false, true],
      knockdownRecovery: 0.52,
      hitstop: 0.11,
      superCost: 50,
      superGain: 0,
      heavy: true,
      cinematic: true,
      impactVfx: 'earth',
    },
    finisher: {
      name: 'Execution Strike',
      moveId: 'executionStrike',
      animationState: 'executionStrike',
      startup: 0.2,
      active: 0.62,
      recovery: 0.66,
      range: 4,
      knockback: 4,
      hitWindows: [
        { start: 0.23, end: 0.29 },
        { start: 0.48, end: 0.54 },
        { start: 0.78, end: 0.84 },
      ],
      hitDamages: [70, 110, 230],
      hitKnockbacks: [2, 4, 18],
      hitLaunchY: [0, 0, 5.4],
      hitKnockdown: [false, false, true],
      hitHeavy: [false, false, true],
      knockdownRecovery: 0.62,
      hitstop: 0.2,
      superCost: 50,
      superGain: 0,
      heavy: true,
      cinematic: true,
      slowMotion: 0.38,
      impactVfx: 'earth',
    },
    aerialSpecial: {
      name: 'Ground Breaker',
      moveId: 'groundBreaker',
      animationState: 'groundBreaker',
      damage: 285,
      startup: 0.22,
      active: 0.44,
      recovery: 0.62,
      range: 4.25,
      knockback: 15,
      launchY: 6.2,
      knockdown: true,
      knockdownRecovery: 0.62,
      hitstop: 0.18,
      superCost: 50,
      superGain: 0,
      heavy: true,
      dive: true,
      groundImpact: true,
      cinematic: true,
      impactVfx: 'earth',
    },
  },
};

const createAdditionalCombatProfile = (base, overrides) => ({
  ...base,
  ...overrides,
  kick: { ...base.kick, ...(overrides.kick || {}) },
  special: { ...base.special, ...(overrides.special || {}) },
});

Object.assign(CHARACTER_COMBAT_PROFILES, {
  warming: createAdditionalCombatProfile(CHARACTER_COMBAT_PROFILES.player1, {
    style: 'WARM-UP RHYTHM',
    description: 'Loose footwork and a natural alternating boxing flow.',
    signature: 'Warm-up Flow · Jab/Cross',
    walkSpeed: 6.4,
    dashSpeed: 14.2,
    punch: {
      startup: 0.17,
      active: 0.14,
      recovery: 0.22,
    },
    kick: {
      name: 'Warm-up Roundhouse',
      moveId: 'warmingKick',
      animationState: 'kick',
      damage: 125,
      range: 3.05,
      knockback: 4.5,
      launchY: 0,
      knockdown: false,
      hitstop: 0.055,
      heavy: false,
    },
  }),
  uppercut: createAdditionalCombatProfile(CHARACTER_COMBAT_PROFILES.player1, {
    style: 'UPPERCUT BOXING',
    description: 'Compact guard and a committed rising power-punch style.',
    signature: 'Uppercut · Power Cross',
    walkSpeed: 6.1,
    dashSpeed: 13.8,
    special: {
      name: 'Native Uppercut',
      animationState: 'dragonFist',
    },
  }),
  fist: createAdditionalCombatProfile(CHARACTER_COMBAT_PROFILES.player1, {
    style: 'FIST SPECIALIST',
    description: 'Heavy, deliberate punches with a strong left-right rhythm.',
    signature: 'Heavy Fist · Straight Cross',
    walkSpeed: 6,
    dashSpeed: 13.6,
    kick: {
      name: 'Fist Fighter Kick',
      moveId: 'fistKick',
      animationState: 'kick',
      damage: 140,
      range: 3.05,
      knockback: 4.5,
      launchY: 0,
      knockdown: false,
      hitstop: 0.055,
      heavy: false,
    },
  }),
  kick: createAdditionalCombatProfile(CHARACTER_COMBAT_PROFILES.player2, {
    style: 'NATIVE KICK STYLE',
    description: 'Punch input triggers this model’s native kick animation.',
    signature: 'Native Kick · Punch Control',
    walkSpeed: 5.9,
    dashSpeed: 12.8,
    kick: {
      name: 'Native Kick Strike',
      moveId: 'nativeKick',
      animationState: 'kick',
      damage: 145,
      startup: 0.58,
      active: 0.12,
      recovery: 0.1,
      chainAfterRecovery: true,
      range: 3.15,
      knockback: 4.5,
      launchY: 0,
      knockdown: false,
      hitstop: 0.055,
      heavy: false,
    },
  }),
  quad: createAdditionalCombatProfile(CHARACTER_COMBAT_PROFILES.player1, {
    style: 'QUAD STRIKER',
    description: 'Measured right-left punches synchronized to Quad’s native fighting motion.',
    signature: 'Native Jab · Cross Rhythm',
    walkSpeed: 6.4,
    dashSpeed: 14,
    punch: {
      startup: 0.1,
      active: 0.14,
      recovery: 0.24,
    },
  }),
});

// =========================================================================
// 4. HUMANOID SKELETON DETECTOR, MATERIAL ENHANCER & PROCEDURAL FALLBACK
// =========================================================================
class ProceduralCharacterFactory {
  constructor(maxAnisotropy = 8) {
    this.maxAnisotropy = maxAnisotropy;
  }

  setMaxAnisotropy(val) {
    this.maxAnisotropy = val;
  }

  /**
   * Traverses a GLB scene to find standard humanoid skeleton bones
   * (Supports Mixamo, ReadyPlayerMe, VRM, Blender Rigify, Unreal, Unity naming).
   */
  detectHumanoidBones(root) {
    const allBones = [];
    root.traverse((obj) => {
      if (obj.isBone) allBones.push(obj);
    });

    const matchBone = (patterns) => {
      for (const pat of patterns) {
        const found = allBones.find((b) => pat.test(b.name));
        if (found) return found;
      }
      return null;
    };

    const bones = {
      hips: matchBone([/hips/i, /pelvis/i, /root.*bone/i]),
      spine: matchBone([/spine2/i, /spine1/i, /chest/i, /spine/i]),
      neck: matchBone([/neck/i]),
      head: matchBone([/head/i]),
      leftShoulder: matchBone([/left.*shoulder/i, /clavicle.*l/i, /l_clavicle/i, /shoulder.*l/i]),
      leftUpperArm: matchBone([/left.*arm/i, /left.*upper.*arm/i, /upperarm.*l/i, /l_upperarm/i, /arm.*l/i]),
      leftForeArm: matchBone([/left.*forearm/i, /left.*lower.*arm/i, /forearm.*l/i, /lowerarm.*l/i, /l_forearm/i]),
      rightShoulder: matchBone([/right.*shoulder/i, /clavicle.*r/i, /r_clavicle/i, /shoulder.*r/i]),
      rightUpperArm: matchBone([/right.*arm/i, /right.*upper.*arm/i, /upperarm.*r/i, /r_upperarm/i, /arm.*r/i]),
      rightForeArm: matchBone([/right.*forearm/i, /right.*lower.*arm/i, /forearm.*r/i, /lowerarm.*r/i, /r_forearm/i]),
      leftUpLeg: matchBone([/left.*upleg/i, /left.*thigh/i, /thigh.*l/i, /l_thigh/i, /upleg.*l/i]),
      leftLeg: matchBone([/left.*leg/i, /left.*calf/i, /left.*shin/i, /calf.*l/i, /shin.*l/i, /l_calf/i]),
      rightUpLeg: matchBone([/right.*upleg/i, /right.*thigh/i, /thigh.*r/i, /r_thigh/i, /upleg.*r/i]),
      rightLeg: matchBone([/right.*leg/i, /right.*calf/i, /right.*shin/i, /calf.*r/i, /shin.*r/i, /r_calf/i])
    };

    // Store rest quaternions so procedural bone animation blends cleanly from bind pose
    const restPose = {};
    Object.entries(bones).forEach(([key, bone]) => {
      if (bone) {
        restPose[key] = bone.quaternion.clone();
      }
    });

    const mappedCount = Object.values(bones).filter(Boolean).length;
    const isCompatibleHumanoid = Boolean(
      bones.hips && (bones.leftUpperArm || bones.rightUpperArm) && (bones.leftUpLeg || bones.rightUpLeg)
    );

    return {
      isCompatibleHumanoid,
      mappedCount,
      totalBones: allBones.length,
      bones,
      restPose
    };
  }

  /**
   * Section G: Character Material & Texture Enhancement
   * Preserves original GLB textures, sets SRGBColorSpace on albedo,
   * applies anisotropic filtering, prevents crushed pitch-black surfaces, and calibrates PBR roughness/metalness.
   */
  enhanceMaterialsAndStats(root) {
    let meshCount = 0;
    let triangleCount = 0;
    let textureCount = 0;

    root.traverse((child) => {
      if (child.isMesh) {
        meshCount++;
        child.castShadow = true;
        child.receiveShadow = true;
        child.frustumCulled = false; // Prevent skinned mesh clipping during fast kicks/jumps

        if (child.geometry) {
          const idx = child.geometry.index;
          const pos = child.geometry.attributes.position;
          if (idx) triangleCount += idx.count / 3;
          else if (pos) triangleCount += pos.count / 3;
        }

        const mats = Array.isArray(child.material) ? child.material : [child.material];
        mats.forEach((mat) => {
          if (!mat) return;

          // Ensure diffuse map uses SRGBColorSpace & max anisotropy
          if (mat.map) {
            mat.map.colorSpace = THREE.SRGBColorSpace;
            mat.map.anisotropy = this.maxAnisotropy;
            mat.map.needsUpdate = true;
            textureCount++;
          }
          if (mat.emissiveMap) {
            mat.emissiveMap.colorSpace = THREE.SRGBColorSpace;
            mat.emissiveMap.anisotropy = this.maxAnisotropy;
            textureCount++;
          }
          if (mat.normalMap) {
            mat.normalMap.anisotropy = this.maxAnisotropy;
            if (mat.normalScale) mat.normalScale.set(1.0, 1.0);
            textureCount++;
          }
          if (mat.roughnessMap) {
            mat.roughnessMap.anisotropy = this.maxAnisotropy;
            textureCount++;
          }

          // Prevent pitch-black crushed albedo while keeping original hue
          if (mat.color) {
            const lum = mat.color.r * 0.299 + mat.color.g * 0.587 + mat.color.b * 0.114;
            if (lum < 0.06 && !mat.map) {
              mat.color.setRGB(0.14, 0.15, 0.19);
            }
          }

          // Balanced PBR roughness/metalness if extreme values cause blown-out or dead-flat look
          if (typeof mat.roughness === 'number') {
            mat.roughness = THREE.MathUtils.clamp(mat.roughness, 0.22, 0.88);
          }
          if (typeof mat.metalness === 'number' && mat.metalness > 0.92 && !mat.metalnessMap) {
            mat.metalness = 0.82;
          }

          mat.needsUpdate = true;
        });
      }
    });

    return {
      meshCount,
      triangleCount: Math.round(triangleCount),
      textureCount
    };
  }

  /**
   * Builds a detailed, anatomically proportioned Martial Artist with a true Humanoid Bone Hierarchy
   * so even the default characters run through the exact same Humanoid Skeleton Engine!
   */
  createArticulatedMartialArtist(palette = 'gold') {
    const root = new THREE.Group();
    const isGold = palette === 'gold';

    // Materials with realistic fabric & skin PBR properties
    const giMat = new THREE.MeshStandardMaterial({
      color: isGold ? 0xf3efe6 : 0x1e222d,
      roughness: 0.78,
      metalness: 0.05
    });
    const trimMat = new THREE.MeshStandardMaterial({
      color: isGold ? 0xd4af37 : 0xe11d48,
      roughness: 0.35,
      metalness: 0.65
    });
    const skinMat = new THREE.MeshStandardMaterial({
      color: isGold ? 0xd99b72 : 0xc68663,
      roughness: 0.58,
      metalness: 0.02
    });
    const hairMat = new THREE.MeshStandardMaterial({
      color: isGold ? 0x18181b : 0xf8fafc,
      roughness: 0.65,
      metalness: 0.1
    });

    // Create true THREE.Bone hierarchy so Humanoid Rig logic works uniformly
    const hips = new THREE.Bone();
    hips.name = 'Hips';
    hips.position.set(0, 1.04, 0);
    root.add(hips);

    const spine = new THREE.Bone();
    spine.name = 'Spine';
    spine.position.set(0, 0.16, 0);
    hips.add(spine);

    const neck = new THREE.Bone();
    neck.name = 'Neck';
    neck.position.set(0, 0.48, 0);
    spine.add(neck);

    const head = new THREE.Bone();
    head.name = 'Head';
    head.position.set(0, 0.1, 0);
    neck.add(head);

    // Torso & Gi Geometry
    const pelvisMesh = new THREE.Mesh(new THREE.CapsuleGeometry(0.17, 0.14, 8, 16), giMat);
    pelvisMesh.rotation.z = Math.PI / 2;
    hips.add(pelvisMesh);

    const beltMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.185, 0.19, 0.07, 20), trimMat);
    beltMesh.position.y = 0.06;
    hips.add(beltMesh);

    const chestMesh = new THREE.Mesh(new THREE.CapsuleGeometry(0.19, 0.26, 8, 16), giMat);
    chestMesh.position.y = 0.24;
    spine.add(chestMesh);

    // Head & Headband
    const headMesh = new THREE.Mesh(new THREE.SphereGeometry(0.135, 20, 18), skinMat);
    headMesh.scale.set(0.92, 1.08, 0.98);
    headMesh.position.y = 0.12;
    head.add(headMesh);

    const hairMesh = new THREE.Mesh(new THREE.SphereGeometry(0.142, 18, 14, 0, Math.PI * 2, 0, Math.PI * 0.58), hairMat);
    hairMesh.position.set(0, 0.13, -0.01);
    hairMesh.rotation.x = -0.2;
    head.add(hairMesh);

    const headband = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.035, 20), trimMat);
    headband.position.y = 0.17;
    head.add(headband);

    // Build Arms with Bones
    const buildArmBones = (sideName, sign) => {
      const shoulder = new THREE.Bone();
      shoulder.name = `${sideName}Shoulder`;
      shoulder.position.set(sign * 0.16, 0.42, 0);
      spine.add(shoulder);

      const upperArm = new THREE.Bone();
      upperArm.name = `${sideName}UpperArm`;
      upperArm.position.set(sign * 0.1, -0.02, 0);
      shoulder.add(upperArm);

      const upperMesh = new THREE.Mesh(new THREE.CapsuleGeometry(0.062, 0.2, 6, 12), skinMat);
      upperMesh.position.y = -0.13;
      upperArm.add(upperMesh);

      const sleeveMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.095, 0.14, 14), giMat);
      sleeveMesh.position.y = -0.06;
      upperArm.add(sleeveMesh);

      const foreArm = new THREE.Bone();
      foreArm.name = `${sideName}ForeArm`;
      foreArm.position.set(0, -0.28, 0);
      upperArm.add(foreArm);

      const foreMesh = new THREE.Mesh(new THREE.CapsuleGeometry(0.052, 0.19, 6, 12), skinMat);
      foreMesh.position.y = -0.12;
      foreArm.add(foreMesh);

      const wrapMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.054, 0.13, 12), trimMat);
      wrapMesh.position.y = -0.18;
      foreArm.add(wrapMesh);

      const fistMesh = new THREE.Mesh(new THREE.SphereGeometry(0.062, 12, 12), trimMat);
      fistMesh.position.y = -0.26;
      foreArm.add(fistMesh);

      return { shoulder, upperArm, foreArm };
    };

    const leftArm = buildArmBones('Left', 1);
    const rightArm = buildArmBones('Right', -1);

    // Build Legs with Bones
    const buildLegBones = (sideName, sign) => {
      const upLeg = new THREE.Bone();
      upLeg.name = `${sideName}UpLeg`;
      upLeg.position.set(sign * 0.11, -0.05, 0);
      hips.add(upLeg);

      const thighMesh = new THREE.Mesh(new THREE.CapsuleGeometry(0.088, 0.3, 6, 12), giMat);
      thighMesh.position.y = -0.2;
      upLeg.add(thighMesh);

      const leg = new THREE.Bone();
      leg.name = `${sideName}Leg`;
      leg.position.set(0, -0.43, 0);
      upLeg.add(leg);

      const shinMesh = new THREE.Mesh(new THREE.CapsuleGeometry(0.072, 0.3, 6, 12), giMat);
      shinMesh.position.y = -0.2;
      leg.add(shinMesh);

      const shinGuard = new THREE.Mesh(new THREE.CylinderGeometry(0.064, 0.058, 0.22, 12), trimMat);
      shinGuard.position.y = -0.24;
      leg.add(shinGuard);

      const footMesh = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.07, 0.23), skinMat);
      footMesh.position.set(0, -0.43, 0.04);
      leg.add(footMesh);

      return { upLeg, leg };
    };

    const leftLeg = buildLegBones('Left', 1);
    const rightLeg = buildLegBones('Right', -1);

    // Subtle Fighter Stance Ring
    const groundRing = new THREE.Mesh(
      new THREE.RingGeometry(0.52, 0.62, 36),
      new THREE.MeshBasicMaterial({
        color: isGold ? 0xd4af37 : 0xe11d48,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.42
      })
    );
    groundRing.rotation.x = -Math.PI / 2;
    groundRing.position.y = 0.015;
    root.add(groundRing);

    const stats = this.enhanceMaterialsAndStats(root);
    const humanoid = this.detectHumanoidBones(root);

    return {
      isCustomGLB: false,
      sourceFileName: 'Built-in Procedural Martial Artist',
      modelRoot: root,
      mixer: null,
      actions: {},
      clipNames: [],
      humanoid,
      stats,
      groundRing,
      ownsResources: true
    };
  }
}

// =========================================================================
// 5. HUMANOID SKELETON PROCEDURAL ANIMATOR (DRIVES ACTUAL BONES SAFELY)
// =========================================================================
class HumanoidSkeletonAnimator {
  constructor() {
    this._euler = new THREE.Euler();
    this._quat = new THREE.Quaternion();
  }

  /**
   * Smoothly slerps a bone from its configured guard pose by a local Euler offset (in radians).
   * Never modifies mesh vertex scales or breaks geometry!
   */
  poseBone(humanoid, boneKey, rx, ry, rz, lerpAlpha = 0.25) {
    const bone = humanoid.bones[boneKey];
    const rest = humanoid.restPose[boneKey];
    if (!bone || !rest) return;

    this._euler.set(rx, ry, rz, 'XYZ');
    this._quat.setFromEuler(this._euler);
    const targetQuat = rest.clone().multiply(this._quat);
    bone.quaternion.slerp(targetQuat, lerpAlpha);
  }

  restoreGuardPose(humanoid, alpha) {
    if (!humanoid.guardPose) return;

    for (const bone of humanoid.allBones) {
      const pose = humanoid.guardPose.get(bone.uuid);
      if (!pose) continue;
      bone.position.lerp(pose.position, alpha);
      bone.quaternion.slerp(pose.quaternion, alpha);
      bone.scale.lerp(pose.scale, alpha);
    }
  }

  resetAllToGuard(humanoid, t, alpha = 0.22, stanceWidth = 0.13) {
    const breath = Math.sin(t * 2.4);
    const sway = Math.sin(t * 1.25);
    this.poseBone(humanoid, 'hips', 0.006, sway * 0.018, sway * 0.025, alpha);
    this.poseBone(humanoid, 'spine', 0.012 + breath * 0.009, -sway * 0.012, -sway * 0.016, alpha);
    this.poseBone(humanoid, 'neck', 0, -sway * 0.012, 0, alpha);
    this.poseBone(humanoid, 'head', -0.008, -sway * 0.018, 0, alpha);
    this.poseBone(humanoid, 'leftShoulder', 0, 0, 0.012 + breath * 0.008, alpha);
    this.poseBone(humanoid, 'leftUpperArm', sway * 0.018, 0, 0.012, alpha);
    this.poseBone(humanoid, 'leftForeArm', 0, 0, 0, alpha);
    this.poseBone(humanoid, 'rightShoulder', 0, 0, -0.012 - breath * 0.008, alpha);
    this.poseBone(humanoid, 'rightUpperArm', -sway * 0.018, 0, -0.012, alpha);
    this.poseBone(humanoid, 'rightForeArm', 0, 0, 0, alpha);
    this.poseBone(humanoid, 'leftUpLeg', -0.02 + sway * 0.014, 0, stanceWidth + 0.012, alpha);
    this.poseBone(humanoid, 'leftLeg', 0.035 + Math.max(0, -sway) * 0.025, 0, 0, alpha);
    this.poseBone(humanoid, 'rightUpLeg', 0.02 - sway * 0.014, 0, -stanceWidth - 0.012, alpha);
    this.poseBone(humanoid, 'rightLeg', 0.035 + Math.max(0, sway) * 0.025, 0, 0, alpha);
    this.poseBone(humanoid, 'leftFoot', -0.018 + Math.max(0, sway) * 0.018, 0, 0, alpha);
    this.poseBone(humanoid, 'leftToe', 0.015, 0, 0, alpha);
    this.poseBone(humanoid, 'rightFoot', -0.018 + Math.max(0, -sway) * 0.018, 0, 0, alpha);
    this.poseBone(humanoid, 'rightToe', 0.015, 0, 0, alpha);
  }

  posePunch(humanoid, hand, extension, alpha = 0.62) {
    const targetPose = hand === 'jab' ? humanoid.jabPose : humanoid.crossPose;
    if (!targetPose) return false;

    const poseKeys = [
      'hips',
      'spine',
      'neck',
      'head',
      'leftShoulder',
      'leftUpperArm',
      'leftForeArm',
      'rightShoulder',
      'rightUpperArm',
      'rightForeArm',
    ];
    let applied = false;
    for (const key of poseKeys) {
      const bone = humanoid.bones[key];
      const guardPose = humanoid.restPose[key];
      const punchPose = targetPose[key];
      if (!bone || !guardPose || !punchPose) continue;

      this._quat.copy(guardPose).slerp(punchPose, extension);
      bone.quaternion.slerp(this._quat, alpha);
      applied = true;
    }
    return applied;
  }

  update(fighter, t) {
    const humanoid = fighter.modelData.humanoid;
    if (!humanoid || !humanoid.isCompatibleHumanoid) return;

    const state = fighter.state;
    this.restoreGuardPose(humanoid, state === 'idle' ? 0.28 : 0.4);

    if (state === 'ko') {
      this.poseBone(humanoid, 'hips', -1.45, 0, 0, 0.18);
      this.poseBone(humanoid, 'spine', -0.25, 0, 0, 0.18);
      this.poseBone(humanoid, 'head', -0.3, 0, 0.2, 0.18);
      this.poseBone(humanoid, 'leftUpperArm', -2.1, 0, 0.5, 0.18);
      this.poseBone(humanoid, 'rightUpperArm', -1.9, 0, -0.5, 0.18);
      this.poseBone(humanoid, 'leftUpLeg', 0.1, 0, 0.15, 0.18);
      this.poseBone(humanoid, 'rightUpLeg', 0.15, 0, -0.15, 0.18);
      return;
    }

    if (state === 'knockdown' || state === 'getup') {
      const getupBlend = state === 'getup'
        ? THREE.MathUtils.clamp(1 - fighter.stateTimer / 0.28, 0, 1)
        : 0;
      this.poseBone(humanoid, 'hips', -1.25 * (1 - getupBlend), 0, 0, 0.42);
      this.poseBone(humanoid, 'spine', -0.48 * (1 - getupBlend), 0, 0, 0.42);
      this.poseBone(humanoid, 'head', -0.2 * (1 - getupBlend), 0, 0, 0.38);
      this.poseBone(humanoid, 'leftUpperArm', -1.8 * (1 - getupBlend), 0, 0.45, 0.38);
      this.poseBone(humanoid, 'rightUpperArm', -1.75 * (1 - getupBlend), 0, -0.45, 0.38);
      this.poseBone(humanoid, 'leftUpLeg', 0.6 * (1 - getupBlend), 0, 0.12, 0.4);
      this.poseBone(humanoid, 'rightUpLeg', 0.55 * (1 - getupBlend), 0, -0.12, 0.4);
      return;
    }

    if (state === 'idle') {
      if (fighter.idlePose === 'native') {
        this.restoreGuardPose(humanoid, 0.55);
        return;
      }
      this.resetAllToGuard(humanoid, t, 0.55, fighter.footwork.stanceWidth);
      return;
    }

    if (state === 'walk') {
      const direction = fighter.walkDirection < 0 ? -1 : 1;
      const footwork = fighter.footwork;
      const backstepScale = direction < 0 ? footwork.backstepScale : 1;
      const phase = fighter.walkPhase;
      const stride = Math.sin(phase) * direction * footwork.stride * backstepScale;
      const leadLift = Math.max(0, Math.cos(phase)) * footwork.kneeLift * backstepScale;
      const rearLift = Math.max(0, -Math.cos(phase)) * footwork.kneeLift * backstepScale;
      const leftLift = direction > 0 ? leadLift : rearLift;
      const rightLift = direction > 0 ? rearLift : leadLift;
      const hipSway = Math.sin(phase) * footwork.hipSway * backstepScale;
      const leftLiftPhase = direction > 0
        ? Math.max(0, Math.cos(phase))
        : Math.max(0, -Math.cos(phase));
      const rightLiftPhase = direction > 0
        ? Math.max(0, -Math.cos(phase))
        : Math.max(0, Math.cos(phase));
      const leftSideKick = leftLiftPhase ** 2 * footwork.sideKick * backstepScale;
      const rightSideKick = -(rightLiftPhase ** 2) * footwork.sideKick * backstepScale;
      this.poseBone(humanoid, 'hips', 0.015, stride * 0.22, hipSway, 0.38);
      this.poseBone(humanoid, 'spine', 0.025, -stride * 0.12, -hipSway * 0.6, 0.38);
      this.poseBone(humanoid, 'head', -0.015, -stride * 0.04, 0, 0.34);
      this.poseBone(humanoid, 'leftUpperArm', Math.sin(phase + Math.PI) * 0.035, 0, 0.015, 0.38);
      this.poseBone(humanoid, 'leftForeArm', 0, 0, 0, 0.38);
      this.poseBone(humanoid, 'rightUpperArm', Math.sin(phase) * 0.035, 0, -0.015, 0.38);
      this.poseBone(humanoid, 'rightForeArm', 0, 0, 0, 0.38);
      this.poseBone(humanoid, 'leftUpLeg', stride, 0, footwork.stanceWidth + leftSideKick, 0.42);
      this.poseBone(humanoid, 'leftLeg', leftLift, 0, 0, 0.42);
      this.poseBone(humanoid, 'rightUpLeg', -stride, 0, -footwork.stanceWidth + rightSideKick, 0.42);
      this.poseBone(humanoid, 'rightLeg', rightLift, 0, 0, 0.42);
      this.poseBone(humanoid, 'leftFoot', -leftLift * 0.45, 0, 0, 0.42);
      this.poseBone(humanoid, 'leftToe', Math.max(0, Math.sin(phase)) * 0.12, 0, 0, 0.42);
      this.poseBone(humanoid, 'rightFoot', -rightLift * 0.45, 0, 0, 0.42);
      this.poseBone(humanoid, 'rightToe', Math.max(0, -Math.sin(phase)) * 0.12, 0, 0, 0.42);
      return;
    }

    if (state === 'jump') {
      this.poseBone(humanoid, 'hips', 0.1, 0, 0, 0.25);
      this.poseBone(humanoid, 'spine', 0.12, 0, 0, 0.25);
      this.poseBone(humanoid, 'leftUpperArm', -1.5, 0, 0.45, 0.25);
      this.poseBone(humanoid, 'rightUpperArm', -1.5, 0, -0.45, 0.25);
      this.poseBone(humanoid, 'leftUpLeg', -0.68, 0, 0.1, 0.28);
      this.poseBone(humanoid, 'leftLeg', 1.05, 0, 0, 0.28);
      this.poseBone(humanoid, 'rightUpLeg', -0.32, 0, -0.1, 0.28);
      this.poseBone(humanoid, 'rightLeg', 0.78, 0, 0, 0.28);
      return;
    }

    if (state === 'block') {
      this.poseBone(humanoid, 'hips', 0.04, 0.03, 0, 0.38);
      this.poseBone(humanoid, 'spine', 0.06, 0, 0, 0.38);
      this.poseBone(humanoid, 'head', 0.03, 0, 0, 0.38);
      this.poseBone(humanoid, 'leftUpperArm', 0, 0, 0, 0.38);
      this.poseBone(humanoid, 'leftForeArm', 0, 0, 0, 0.38);
      this.poseBone(humanoid, 'rightUpperArm', 0, 0, 0, 0.38);
      this.poseBone(humanoid, 'rightForeArm', 0, 0, 0, 0.38);
      this.poseBone(humanoid, 'leftUpLeg', -0.04, 0, 0.02, 0.34);
      this.poseBone(humanoid, 'leftLeg', 0.08, 0, 0, 0.34);
      this.poseBone(humanoid, 'rightUpLeg', 0.03, 0, -0.02, 0.34);
      this.poseBone(humanoid, 'rightLeg', 0.08, 0, 0, 0.34);
      return;
    }

    if (state === 'dash') {
      this.poseBone(humanoid, 'hips', 0.22, 0, 0, 0.32);
      this.poseBone(humanoid, 'spine', 0.28, 0, 0, 0.32);
      this.poseBone(humanoid, 'leftUpLeg', -0.65, 0, 0.08, 0.32);
      this.poseBone(humanoid, 'rightUpLeg', 0.55, 0, -0.08, 0.32);
      return;
    }

    if (state === 'hitstun') {
      this.poseBone(humanoid, 'hips', -0.18, 0, 0, 0.38);
      this.poseBone(humanoid, 'spine', -0.38, 0.15, 0, 0.38);
      this.poseBone(humanoid, 'head', -0.35, -0.1, 0.12, 0.38);
      this.poseBone(humanoid, 'leftUpperArm', -0.35, 0, 0.65, 0.35);
      this.poseBone(humanoid, 'rightUpperArm', -0.35, 0, -0.65, 0.35);
      return;
    }

    if (state === 'attack' && fighter.activeAttack) {
      if (fighter.activeAttack.type === 'punch' && !fighter.activeAttack.animationStarted) return;
      const total = fighter.activeAttack.startup + fighter.activeAttack.active + fighter.activeAttack.recovery;
      const prog = Math.min(1, fighter.stateTimer / total);
      const ext = Math.sin(prog * Math.PI);

      if (
        fighter.activeAttack.type === 'punch'
        && !['dragonUppercut', 'titanUppercut'].includes(fighter.activeAttack.moveId)
      ) {
        const { startup, active, recovery } = fighter.activeAttack;
        const activeEnd = startup + active;
        const extension = fighter.stateTimer < startup
          ? 0.7 * (fighter.stateTimer / startup)
          : fighter.stateTimer < activeEnd
            ? 0.7 + 0.3 * ((fighter.stateTimer - startup) / active)
            : Math.max(0, 1 - (fighter.stateTimer - activeEnd) / recovery);
        if (this.posePunch(humanoid, fighter.activeAttack.hand, THREE.MathUtils.clamp(extension, 0, 1))) return;

        const isJab = fighter.activeAttack.hand === 'jab';
        const punchSide = isJab ? 'left' : 'right';
        const guardSide = isJab ? 'right' : 'left';
        const direction = isJab ? -1 : 1;
        this.poseBone(humanoid, 'hips', 0.06, -0.42 * ext * direction, 0, 0.45);
        this.poseBone(humanoid, 'spine', 0.1, -0.48 * ext * direction, 0, 0.45);
        this.poseBone(humanoid, 'head', -0.05, 0.35 * ext, 0, 0.4);
        this.poseBone(humanoid, `${punchSide}Shoulder`, 0, -0.3 * ext * direction, -0.1 * direction, 0.45);
        this.poseBone(humanoid, `${punchSide}UpperArm`, -1.52 * ext - 0.15, 0, -0.15 * direction, 0.48);
        this.poseBone(humanoid, `${punchSide}ForeArm`, -0.12, 0, 0, 0.48);
        this.poseBone(humanoid, `${guardSide}UpperArm`, -1.1, 0.4 * direction, 0.25 * direction, 0.4);
        this.poseBone(humanoid, `${guardSide}ForeArm`, -1.75, 0, 0, 0.4);
      } else if (fighter.activeAttack.type === 'kick') {
        const kickLeg = fighter.activeAttack.kickLeg || 'left';
        const side = 1;
        const progress = THREE.MathUtils.clamp(fighter.stateTimer / total, 0, 1);
        const smoothStep = (start, end, value) => {
          const amount = THREE.MathUtils.clamp((value - start) / (end - start), 0, 1);
          return amount * amount * (3 - 2 * amount);
        };
        const chamber = smoothStep(0.03, 0.2, progress) * (1 - smoothStep(0.28, 0.48, progress));
        const extension = smoothStep(0.24, 0.38, progress) * (1 - smoothStep(0.55, 0.76, progress));
        this.poseBone(humanoid, 'hips', 0.06 * chamber, 0.12 * ext * side, 0.08 * ext * side, 0.56);
        this.poseBone(humanoid, 'spine', 0.08 * chamber - 0.08 * extension, -0.1 * ext * side, -0.04 * ext * side, 0.56);
        this.poseBone(humanoid, 'head', -0.025 * extension, 0.08 * ext * side, 0, 0.48);
        const stanceWidth = fighter.footwork.stanceWidth;
        for (const [key, pose] of Object.entries(fighter.activeAttack.lockedBones || {})) {
          const bone = humanoid.bones[key];
          if (!bone) continue;
          bone.position.copy(pose.position);
          bone.quaternion.copy(pose.quaternion);
          bone.scale.copy(pose.scale);
        }
        this.poseBone(
          humanoid,
          `${kickLeg}UpLeg`,
          -1.32 * chamber - 1.82 * extension,
          0.08 * extension,
          stanceWidth + 0.1 * chamber + 0.06 * extension,
          0.72,
        );
        this.poseBone(humanoid, `${kickLeg}Leg`, 1.15 * chamber * (1 - extension), 0, 0, 0.72);
        this.poseBone(humanoid, `${kickLeg}Foot`, -0.28 * extension, 0, -0.03 * extension, 0.72);
        this.poseBone(humanoid, `${kickLeg}Toe`, -0.68 * extension, 0, 0, 0.72);
      } else if (
        fighter.activeAttack.type === 'special'
        || ['dragonUppercut', 'titanUppercut'].includes(fighter.activeAttack.moveId)
      ) {
        const moveId = fighter.activeAttack.moveId;
        const isHeavy = fighter.characterKey === 'player2';
        const leftArm = moveId === 'fatalitySequence' || moveId === 'crushingCombo'
          ? Math.sin(prog * Math.PI * 6) * 0.75
          : -1.35 * ext;

        if (moveId === 'dragonFist') {
          const startupProgress = THREE.MathUtils.clamp(
            fighter.stateTimer / Math.max(0.001, fighter.activeAttack.startup),
            0,
            1,
          );
          const activeEnd = fighter.activeAttack.startup + fighter.activeAttack.active;
          const recoveryProgress = THREE.MathUtils.clamp(
            (fighter.stateTimer - activeEnd) / Math.max(0.001, fighter.activeAttack.recovery),
            0,
            1,
          );
          const smoothStep = (value) => value * value * (3 - 2 * value);
          const cast = smoothStep(startupProgress) * (1 - smoothStep(recoveryProgress));
          this.poseBone(humanoid, 'hips', 0.08 * cast, -0.08 * cast, 0, 0.48);
          this.poseBone(humanoid, 'spine', 0.16 * cast, -0.08 * cast, 0, 0.52);
          this.poseBone(humanoid, 'head', -0.035 * cast, 0.025 * cast, 0, 0.42);
          this.poseBone(humanoid, 'leftShoulder', 0, -0.06 * cast, 0.12 * cast, 0.55);
          this.poseBone(humanoid, 'rightShoulder', 0, 0.06 * cast, -0.12 * cast, 0.55);
          this.poseBone(humanoid, 'leftUpperArm', -1.6 * cast, 0.08 * cast, 0.12 * cast, 0.62);
          this.poseBone(humanoid, 'rightUpperArm', -1.6 * cast, -0.08 * cast, -0.12 * cast, 0.62);
          this.poseBone(humanoid, 'leftForeArm', -0.12 * cast, 0, 0, 0.58);
          this.poseBone(humanoid, 'rightForeArm', -0.12 * cast, 0, 0, 0.58);
          this.poseBone(humanoid, 'leftUpLeg', -0.08 * cast, 0, 0.1, 0.4);
          this.poseBone(humanoid, 'rightUpLeg', 0.08 * cast, 0, -0.1, 0.4);
        } else if (moveId === 'titanSmash') {
          const startupProgress = THREE.MathUtils.clamp(
            fighter.stateTimer / Math.max(0.001, fighter.activeAttack.startup),
            0,
            1,
          );
          const activeEnd = fighter.activeAttack.startup + fighter.activeAttack.active;
          const recoveryProgress = THREE.MathUtils.clamp(
            (fighter.stateTimer - activeEnd) / Math.max(0.001, fighter.activeAttack.recovery),
            0,
            1,
          );
          const smoothStep = (value) => value * value * (3 - 2 * value);
          const cast = smoothStep(startupProgress) * (1 - smoothStep(recoveryProgress));
          this.poseBone(humanoid, 'hips', 0.12 * cast, -0.12 * cast, 0, 0.5);
          this.poseBone(humanoid, 'spine', 0.2 * cast, -0.12 * cast, 0, 0.54);
          this.poseBone(humanoid, 'leftShoulder', 0, -0.08 * cast, 0.14 * cast, 0.56);
          this.poseBone(humanoid, 'rightShoulder', 0, 0.08 * cast, -0.14 * cast, 0.56);
          this.poseBone(humanoid, 'leftUpperArm', -1.68 * cast, 0.1 * cast, 0.14 * cast, 0.64);
          this.poseBone(humanoid, 'rightUpperArm', -1.68 * cast, -0.1 * cast, -0.14 * cast, 0.64);
          this.poseBone(humanoid, 'leftForeArm', -0.1 * cast, 0, 0, 0.6);
          this.poseBone(humanoid, 'rightForeArm', -0.1 * cast, 0, 0, 0.6);
        } else if (moveId === 'dragonUppercut' || moveId === 'titanUppercut' || moveId === 'meteorStrike') {
          this.poseBone(humanoid, 'hips', -0.12 + 0.2 * ext, 0, 0, 0.48);
          this.poseBone(humanoid, 'spine', 0.42 * ext, 0, 0, 0.48);
          this.poseBone(humanoid, 'leftUpperArm', -2.25 * ext, 0.12, 0.16, 0.5);
          this.poseBone(humanoid, 'leftForeArm', -0.1, 0, 0, 0.5);
          this.poseBone(humanoid, 'rightUpperArm', -1.05 * ext, -0.1, -0.15, 0.44);
          this.poseBone(humanoid, 'leftUpLeg', -0.5 * ext, 0, 0.12, 0.4);
          this.poseBone(humanoid, 'rightUpLeg', 0.28 * ext, 0, -0.12, 0.4);
        } else if (moveId === 'shadowDash' || moveId === 'predatorCharge') {
          this.poseBone(humanoid, 'hips', 0.28 * ext, 0, 0, 0.5);
          this.poseBone(humanoid, 'spine', 0.38 * ext, 0, 0, 0.5);
          this.poseBone(humanoid, 'head', -0.12 * ext, 0, 0, 0.42);
          this.poseBone(humanoid, 'leftUpperArm', -1.25 * ext, 0.12, 0.18, 0.5);
          this.poseBone(humanoid, 'rightUpperArm', -1.45 * ext, -0.12, -0.18, 0.5);
          this.poseBone(humanoid, 'leftUpLeg', -0.62 * ext, 0, 0.14, 0.44);
          this.poseBone(humanoid, 'rightUpLeg', 0.52 * ext, 0, -0.14, 0.44);
        } else if (moveId === 'groundBreaker') {
          this.poseBone(humanoid, 'hips', -0.2 * ext, 0, 0, 0.52);
          this.poseBone(humanoid, 'spine', -0.35 * ext, 0, 0, 0.52);
          this.poseBone(humanoid, 'leftUpperArm', -0.7 * ext, 0.12, 0.15, 0.48);
          this.poseBone(humanoid, 'rightUpperArm', 0.65 * ext, -0.12, -0.15, 0.52);
          this.poseBone(humanoid, 'rightForeArm', -0.42 * ext, 0, 0, 0.5);
          this.poseBone(humanoid, 'leftUpLeg', -0.38 * ext, 0, 0.12, 0.45);
          this.poseBone(humanoid, 'rightUpLeg', 0.3 * ext, 0, -0.12, 0.45);
        } else if (moveId === 'fatalitySequence' || moveId === 'crushingCombo') {
          const alternating = Math.sin(prog * Math.PI * 5);
          this.poseBone(humanoid, 'hips', 0.1 * ext, -0.3 * alternating, 0, 0.5);
          this.poseBone(humanoid, 'spine', 0.12 * ext, -0.34 * alternating, 0, 0.5);
          this.poseBone(humanoid, 'leftUpperArm', -1.35 * ext + 0.55 * alternating, 0.12, 0.15, 0.48);
          this.poseBone(humanoid, 'rightUpperArm', -1.35 * ext - 0.55 * alternating, -0.12, -0.15, 0.48);
          this.poseBone(humanoid, 'leftForeArm', -0.18, 0, 0, 0.45);
          this.poseBone(humanoid, 'rightForeArm', -0.18, 0, 0, 0.45);
        } else if (moveId === 'finalImpact' || moveId === 'executionStrike') {
          this.poseBone(humanoid, 'hips', 0.26 * ext, 0, 0, 0.52);
          this.poseBone(humanoid, 'spine', 0.34 * ext, 0, 0, 0.52);
          this.poseBone(humanoid, 'leftUpperArm', -1.82 * ext, 0.14, 0.18, 0.52);
          this.poseBone(humanoid, 'rightUpperArm', -1.82 * ext, -0.14, -0.18, 0.52);
          this.poseBone(humanoid, 'leftForeArm', -0.22, 0, 0, 0.48);
          this.poseBone(humanoid, 'rightForeArm', -0.22, 0, 0, 0.48);
        } else {
          this.poseBone(humanoid, 'hips', 0.14 * ext, 0, 0, 0.46);
          this.poseBone(humanoid, 'spine', (isHeavy ? 0.28 : 0.2) * ext, 0, 0, 0.46);
          this.poseBone(humanoid, 'leftUpperArm', leftArm, 0.15, 0.2, 0.48);
          this.poseBone(humanoid, 'leftForeArm', -0.15, 0, 0, 0.46);
          this.poseBone(humanoid, 'rightUpperArm', -1.55 * ext, -0.15, -0.2, 0.48);
          this.poseBone(humanoid, 'rightForeArm', -0.15, 0, 0, 0.46);
        }
      }
    }
  }
}

// =========================================================================
// 6. FIGHTER CONTROLLER
// =========================================================================
class Fighter {
  constructor(id, name, palette, startX, facingDir, modelData, boneAnimator, characterKey) {
    this.id = id;
    this.name = name;
    this.palette = palette;
    this.characterKey = characterKey || (id === 1 ? 'player1' : 'player2');
    this.startX = startX;
    this.facing = facingDir;
    this.boneAnimator = boneAnimator;

    this.group = new THREE.Group();
    this.group.position.set(startX, 0, 0);

    this.modelWrapper = new THREE.Group();
    this.group.add(this.modelWrapper);

    this.userScale = 1.0;
    this.userYawOffset = 0;
    this.walkPhase = 0;
    this.walkDirection = 0;
    this.idlePose = 'procedural';
    this.footwork = {
      cadence: 1.45,
      stride: 0.28,
      kneeLift: 0.17,
      backstepScale: 0.7,
      sideKick: 0.18,
      stanceWidth: 0.13,
      hipSway: 0.03,
    };
    this.attackHitWindows = new Set();
    this.knockdownCount = 0;
    this.matchStats = {
      totalDamage: 0,
      totalComboHits: 0,
      totalCombos: 0,
      specialsUsed: 0,
    };
    this.setModelData(modelData);
    this.resetForRound();
  }

  setModelData(modelData) {
    if (this.modelData?.ownsResources && this.modelData.modelRoot) {
      this.modelData.modelRoot.traverse((obj) => {
        if (obj.isMesh) {
          obj.geometry?.dispose();
          const materials = Array.isArray(obj.material) ? obj.material : [obj.material];
          materials.forEach((material) => material?.dispose());
        }
      });
    }

    while (this.modelWrapper.children.length > 0) {
      this.modelWrapper.remove(this.modelWrapper.children[0]);
    }
    this.modelData = modelData;
    this.modelWrapper.add(modelData.modelRoot);
    this.animationController = new AnimationController(modelData);
    this.playGLBState('idle', true);
  }

  applyCharacterConfig(config, characterKey = this.characterKey) {
    this.characterKey = characterKey;
    this.idlePose = config.idlePose === 'native' ? 'native' : 'procedural';
    this.punchAnimationDelay = config.poses?.punchAnimationDelay ?? 0;
    this.userScale = Number.isFinite(config.scale) && config.scale > 0 ? config.scale : 1;
    this.userYawOffset = Number.isFinite(config.rotationY) ? config.rotationY : 0;
    this.modelWrapper.scale.setScalar(this.userScale);
    this.modelData.modelRoot.position.y = Number.isFinite(config.groundOffset) ? config.groundOffset : 0;
    this.footwork = {
      cadence: config.footwork?.cadence ?? 1.45,
      stride: config.footwork?.stride ?? 0.28,
      kneeLift: config.footwork?.kneeLift ?? 0.17,
      backstepScale: config.footwork?.backstepScale ?? 0.7,
      sideKick: config.footwork?.sideKick ?? 0.18,
      stanceWidth: config.footwork?.stanceWidth ?? 0.13,
      hipSway: config.footwork?.hipSway ?? 0.03,
    };
  }

  resetForRound() {
    this.maxHp = 1000;
    this.hp = 1000;
    this.superMeter = 25;
    this.x = this.startX;
    this.y = 0;
    this.vx = 0;
    this.vy = 0;
    this.grounded = true;

    this.state = 'idle';
    this.stateTimer = 0;
    this.hitAnimationSuppressed = false;
    this.activeAttack = null;
    this.attackHasConnected = false;
    this.knockdownCount = 0;
    this.nextPunchHand = 'jab';
    this.walkPhase = 0;
    this.walkDirection = 0;

    this.comboCount = 0;
    this.comboDamage = 0;
    this.comboResetTimer = 0;
    this.attackHitWindows.clear();

    this.group.position.set(this.x, 0, 0);
    this.modelWrapper.position.set(0, 0, 0);
    this.modelWrapper.rotation.set(0, 0, 0);
  }

  playGLBState(stateName, force = false, fadeDuration) {
    this.animationController.play(stateName, force, fadeDuration);
  }

  resetMatchStats() {
    this.matchStats.totalDamage = 0;
    this.matchStats.totalComboHits = 0;
    this.matchStats.totalCombos = 0;
    this.matchStats.specialsUsed = 0;
  }

  resolveAttack(type, { dashAttack }) {
    const profile = CHARACTER_COMBAT_PROFILES[this.characterKey] || CHARACTER_COMBAT_PROFILES.player1;

    if (type === 'punch') {
      if (dashAttack) return { ...ATTACKS.punch, ...profile.dashPunch };
      const hand = this.nextPunchHand;
      return {
        ...ATTACKS.punch,
        ...(profile.punch || {}),
        name: hand === 'jab' ? 'Jab' : 'Cross',
        moveId: 'jabCross',
        animationState: hand,
      };
    }

    if (type === 'kick') return { ...ATTACKS.kick, ...profile.kick };

    if (type === 'special') {
      return { ...ATTACKS.special, ...profile.special };
    }

    return ATTACKS[type] ? { ...ATTACKS[type] } : null;
  }

  startAttack(type) {
    const dashAttack = this.state === 'dash' && type === 'punch';
    const canChain = this.state === 'attack'
      && this.activeAttack
      && this.stateTimer >= (
        this.activeAttack.chainAfterRecovery
          ? this.activeAttack.startup + this.activeAttack.active + this.activeAttack.recovery
          : this.activeAttack.startup + this.activeAttack.active
      );
    if (
      this.state === 'hitstun'
      || this.state === 'knockdown'
      || this.state === 'getup'
      || this.state === 'ko'
      || this.state === 'victory'
      || (this.state === 'dash' && !dashAttack)
      || (this.state === 'attack' && !canChain)
    ) return false;

    const profile = CHARACTER_COMBAT_PROFILES[this.characterKey] || CHARACTER_COMBAT_PROFILES.player1;
    const attackType = type === 'punch' && CHARACTER_CONFIG[this.characterKey]?.punchAction === 'kick'
      ? 'kick'
      : type;
    const atk = this.resolveAttack(attackType, { dashAttack });
    if (!atk) return false;
    if (atk.superCost && this.superMeter < atk.superCost) return false;
    if (atk.superCost) this.superMeter = Math.max(0, this.superMeter - atk.superCost);

    const hand = attackType === 'punch' ? this.nextPunchHand : undefined;
    const kickLeg = attackType === 'kick'
      ? CHARACTER_CONFIG[this.characterKey]?.kickLeg || 'left'
      : undefined;
    const animationState = atk.animationState || hand || attackType;
    const animationDelay = attackType === 'punch' && !dashAttack ? this.punchAnimationDelay : 0;
    const usesNativeKickAnimation = attackType === 'kick'
      && this.animationController.hasState(animationState);
    const lockedBones = {};
    if (kickLeg && !usesNativeKickAnimation) {
      const supportingLeg = kickLeg === 'left' ? 'right' : 'left';
      for (const key of [
        `${supportingLeg}UpLeg`,
        `${supportingLeg}Leg`,
        `${supportingLeg}Foot`,
        `${supportingLeg}Toe`,
      ]) {
        const humanoid = this.modelData.humanoid;
        const bone = humanoid?.bones?.[key];
        if (!bone) continue;
        const guardPose = humanoid.guardPose?.get(bone.uuid);
        lockedBones[key] = {
          position: (guardPose?.position || bone.position).clone(),
          quaternion: (guardPose?.quaternion || humanoid.restPose?.[key] || bone.quaternion).clone(),
          scale: (guardPose?.scale || bone.scale).clone(),
        };
      }
    }
    this.state = 'attack';
    this.activeAttack = {
      type: attackType,
      inputType: type,
      ...atk,
      animationDelay,
      animationStarted: animationDelay === 0,
      ...(hand ? { hand } : {}),
      ...(kickLeg ? { kickLeg, lockedBones } : {}),
    };
    this.attackHitWindows.clear();
    this.attackHasConnected = false;
    if (hand) this.nextPunchHand = hand === 'jab' ? 'cross' : 'jab';
    this.stateTimer = 0;
    this.vx = dashAttack
      ? this.facing * (atk.dashSpeed || profile.dashSpeed)
      : attackType === 'special' ? 0 : this.facing * 2.1;
    if (atk.dive) {
      this.vy = Math.min(this.vy, -7.5);
      this.grounded = false;
    }
    if (attackType === 'special') this.matchStats.specialsUsed += 1;
    this.playGLBState(animationDelay > 0 ? 'idle' : animationState, true);
    return true;
  }

  startDash(dir) {
    if (
      this.state === 'attack'
      || this.state === 'hitstun'
      || this.state === 'knockdown'
      || this.state === 'getup'
      || this.state === 'ko'
      || this.state === 'victory'
      || this.state === 'dash'
    ) return false;
    this.state = 'dash';
    this.stateTimer = 0.3;
    const profile = CHARACTER_COMBAT_PROFILES[this.characterKey] || CHARACTER_COMBAT_PROFILES.player1;
    this.vx = dir * profile.dashSpeed;
    this.playGLBState('walk', true);
    return true;
  }

  jump() {
    if (
      !this.grounded
      || this.state === 'attack'
      || this.state === 'hitstun'
      || this.state === 'knockdown'
      || this.state === 'getup'
      || this.state === 'ko'
    ) return false;
    this.grounded = false;
    this.vy = 11.8;
    this.state = 'jump';
    this.playGLBState('special', true);
    return true;
  }

  takeHit(atk, attackerFacing) {
    if (this.state === 'ko') return { blocked: false, ko: false };

    const isBlocking = (this.state === 'block') && this.grounded;
    if (isBlocking) {
      this.hp = Math.max(1, this.hp - atk.chipDamage);
      this.vx = attackerFacing * (atk.knockback * 0.45);
      this.superMeter = Math.min(100, this.superMeter + 8);
      this.playGLBState('block', true);
      return { blocked: true, ko: false, damageDealt: atk.chipDamage };
    }

    const wasHitstun = this.state === 'hitstun';
    const isKick = atk.type === 'kick';
    this.hitAnimationSuppressed = isKick;
    const shouldKnockdown = !isKick && Boolean(atk.knockdown && this.knockdownCount === 0);
    this.hp = Math.max(0, this.hp - atk.damage);
    this.vx = attackerFacing * atk.knockback;
    if (isKick) {
      this.y = 0;
      this.vy = 0;
      this.grounded = true;
      this.group.position.y = 0;
    } else if (atk.launchY > 0) {
      this.vy = atk.launchY;
      this.grounded = false;
    } else {
      this.vy = atk.heavy && atk.type !== 'kick' ? 1.8 : 0;
      this.grounded = this.y <= 0 && this.vy <= 0;
    }
    this.superMeter = Math.min(100, this.superMeter + 10);
    this.activeAttack = null;

    if (this.hp <= 0) {
      this.state = 'ko';
      this.stateTimer = 999;
      this.playGLBState('ko', true);
      return { blocked: false, ko: true, damageDealt: atk.damage };
    }

    this.state = shouldKnockdown ? 'knockdown' : 'hitstun';
    if (shouldKnockdown) {
      this.knockdownCount += 1;
      this.stateTimer = THREE.MathUtils.clamp(atk.knockdownRecovery || 0.24, 0.14, 0.3);
    } else {
      const stunDuration = atk.heavy && !isKick ? 0.2 : 0.14;
      this.stateTimer = wasHitstun
        ? Math.min(this.stateTimer, stunDuration)
        : stunDuration;
    }
    this.playGLBState(isKick ? '__proceduralKickHitstun' : 'hit', true);
    return { blocked: false, ko: false, damageDealt: atk.damage };
  }

  update(dt, opponentX, inputState, arenaLimit, clockTime) {
    if (this.state !== 'attack' && this.state !== 'ko' && this.state !== 'dash') {
      this.facing = opponentX >= this.x ? 1 : -1;
    }
    this.walkDirection = 0;

    if (this.comboResetTimer > 0) {
      this.comboResetTimer -= dt;
      if (this.comboResetTimer <= 0) {
        this.comboCount = 0;
        this.comboDamage = 0;
      }
    }
    if (this.state === 'ko') {
      this.vx *= 0.88;
    } else if (this.state === 'victory') {
      this.vx = 0;
      this.stateTimer += dt;
    } else if (this.state === 'knockdown') {
      this.vx *= 0.94;
      this.stateTimer -= dt;
      if (!this.grounded) {
        const airDirection = (inputState.right ? 1 : 0) - (inputState.left ? 1 : 0);
        this.vx += airDirection * 3.2 * dt;
      }
      if (this.grounded && this.stateTimer <= 0) {
        this.state = 'getup';
        this.stateTimer = 0.28;
        this.playGLBState('hit', true);
      }
    } else if (this.state === 'getup') {
      this.vx *= 0.72;
      this.stateTimer -= dt;
      if (this.stateTimer <= 0) {
        this.state = 'idle';
        this.hitAnimationSuppressed = false;
        this.knockdownCount = 0;
        this.playGLBState('idle', true);
      }
    } else if (this.state === 'hitstun') {
      this.stateTimer -= dt;
      this.vx *= 0.86;
      if (this.stateTimer <= 0) {
        this.state = 'idle';
        this.knockdownCount = 0;
        this.playGLBState('idle');
      }
    } else if (this.state === 'dash') {
      this.stateTimer -= dt;
      this.vx *= 0.9;
      if (this.stateTimer <= 0) {
        this.state = 'idle';
        this.playGLBState('idle');
      }
    } else if (this.state === 'attack' && this.activeAttack) {
      this.stateTimer += dt;
      this.vx *= 0.84;
      if (!this.activeAttack.animationStarted && this.stateTimer >= this.activeAttack.animationDelay) {
        this.activeAttack.animationStarted = true;
        const attackAnimation = this.activeAttack.animationState
          || this.activeAttack.hand
          || this.activeAttack.type;
        this.playGLBState(attackAnimation, true, 0.06);
      }
      const totalDuration = this.activeAttack.startup + this.activeAttack.active + this.activeAttack.recovery;
      if (this.stateTimer >= totalDuration) {
        this.state = 'idle';
        this.activeAttack = null;
        this.playGLBState('idle');
      }
    } else {
      if (inputState.block && this.grounded) {
        this.state = 'block';
        this.vx *= 0.7;
        this.playGLBState('block');
      } else {
        const moveDir = (inputState.right ? 1 : 0) - (inputState.left ? 1 : 0);
        if (moveDir !== 0) {
          this.walkDirection = Math.sign(moveDir * this.facing);
          const profile = CHARACTER_COMBAT_PROFILES[this.characterKey] || CHARACTER_COMBAT_PROFILES.player1;
          this.vx = moveDir * profile.walkSpeed;
          if (this.grounded) {
            this.state = 'walk';
            this.playGLBState('walk');
          }
        } else {
          this.vx *= 0.72;
          if (this.grounded && this.state !== 'idle') {
            this.state = 'idle';
            this.playGLBState('idle');
          }
        }
      }
    }

    if (this.state === 'walk' && this.walkDirection !== 0) {
      const profile = CHARACTER_COMBAT_PROFILES[this.characterKey] || CHARACTER_COMBAT_PROFILES.player1;
      const speedScale = THREE.MathUtils.clamp(Math.abs(this.vx) / profile.walkSpeed, 0.3, 1);
      this.walkPhase = (this.walkPhase + dt * this.footwork.cadence * Math.PI * 2 * speedScale) % (Math.PI * 2);
    }

    if (!this.grounded || this.vy > 0) {
      this.vy -= 28.0 * dt;
      this.y += this.vy * dt;
      if (this.y <= 0) {
        this.y = 0;
        this.vy = 0;
        this.grounded = true;
        if (this.state === 'jump') {
          this.state = 'idle';
          this.playGLBState('idle');
        }
      }
    }

    this.x += this.vx * dt;
    this.x = THREE.MathUtils.clamp(this.x, -arenaLimit, arenaLimit);

    const minSeparation = 1.05;
    const dist = Math.abs(this.x - opponentX);
    if (dist < minSeparation && this.y < 1.2) {
      const pushDir = this.x <= opponentX ? -1 : 1;
      this.x += pushDir * (minSeparation - dist) * 0.5;
    }

    this.group.position.set(this.x, this.y, 0);
    const baseYaw = this.facing === 1 ? Math.PI / 2 : -Math.PI / 2;
    this.modelWrapper.rotation.y = baseYaw + this.userYawOffset;

    if (this.modelData.groundRing) {
      this.modelData.groundRing.rotation.z = clockTime * 1.2;
    }

    // Animation Priority Pipeline (Section D):
    // 1. Embedded GLB AnimationMixer clips (if available)
    // 2. Compatible Humanoid Skeleton Bone Retargeting (drives actual arm/leg/hip/spine/head bones)
    // 3. Static unrigged mesh safe root-only motion (never distorts geometry!)
    const delayedPunch = this.state === 'attack'
      && this.activeAttack?.type === 'punch'
      && !this.activeAttack.animationStarted;
    const animationState = delayedPunch
      ? '__punchPreparation'
      : this.state === 'hitstun' && this.hitAnimationSuppressed
      ? '__proceduralKickHitstun'
      : this.state === 'attack'
      ? this.activeAttack?.animationState || (this.activeAttack?.type === 'punch'
        ? this.activeAttack.hand
        : this.activeAttack?.type)
      : this.state === 'jump'
        ? 'special'
        : (this.state === 'knockdown' || this.state === 'getup')
          ? 'hit'
        : this.state;

    const hasAnimation = this.animationController.hasState(animationState);
    if (hasAnimation) {
      this.animationController.update(dt);
    } else if (this.modelData.humanoid && this.modelData.humanoid.isCompatibleHumanoid) {
      this.boneAnimator.update(this, clockTime);
    } else {
      this.animateStaticSafeRoot(clockTime);
    }
  }

  /**
   * Safe root-only recoil/bobbing for static unrigged GLBs so raw meshes are never warped or stretched.
   */
  animateStaticSafeRoot(t) {
    const w = this.modelWrapper;
    w.position.y = 0;
    w.rotation.x = 0;
    w.rotation.z = 0;

    if (this.state === 'ko') {
      w.rotation.x = -Math.PI / 2.1;
      w.position.y = 0.25;
    } else if (this.state === 'idle') {
      w.position.y = Math.abs(Math.sin(t * 4.2)) * 0.03;
    } else if (this.state === 'walk') {
      w.position.y = Math.abs(Math.sin(t * 10.5)) * 0.08;
    } else if (this.state === 'attack' && this.activeAttack) {
      const total = this.activeAttack.startup + this.activeAttack.active + this.activeAttack.recovery;
      const lunge = Math.sin(Math.min(1, this.stateTimer / total) * Math.PI);
      w.position.z = lunge * 0.35;
    } else if (this.state === 'hitstun') {
      w.rotation.x = -0.22;
    }
  }
}

// =========================================================================
// 7. TRADITIONAL SUNSET GRAND DOJO ARENA BUILDER (SECTION F)
// =========================================================================
class GrandDojoArena {
  constructor(scene, maxAnisotropy = 8) {
    this.scene = scene;
    this.maxAnisotropy = maxAnisotropy;
    this.lanternLights = [];
    this.petals = null;
    this.sunShafts = [];
    this.build();
  }

  createWoodTextures() {
    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 1024;
    const ctx = canvas.getContext('2d');

    // Rich warm cedar/oak base
    ctx.fillStyle = '#5c3a21';
    ctx.fillRect(0, 0, 1024, 1024);

    const plankCount = 16;
    const plankH = 1024 / plankCount;
    for (let i = 0; i < plankCount; i++) {
      const y = i * plankH;
      const shade = (i % 3 === 0 ? 8 : i % 2 === 0 ? -6 : 2);
      ctx.fillStyle = `rgb(${96 + shade}, ${60 + shade}, ${34 + Math.floor(shade * 0.6)})`;
      ctx.fillRect(0, y, 1024, plankH - 3);

      // Fine wood grain lines
      ctx.strokeStyle = 'rgba(36, 20, 9, 0.24)';
      ctx.lineWidth = 1.5;
      for (let g = 0; g < 14; g++) {
        ctx.beginPath();
        const gy = y + (g / 14) * plankH;
        ctx.moveTo(0, gy);
        ctx.bezierCurveTo(340, gy + Math.sin(i + g) * 4, 680, gy - Math.cos(i + g) * 4, 1024, gy);
        ctx.stroke();
      }

      // Plank seam
      ctx.fillStyle = '#241409';
      ctx.fillRect(0, y + plankH - 3, 1024, 3);
    }

    const map = new THREE.CanvasTexture(canvas);
    map.colorSpace = THREE.SRGBColorSpace;
    map.wrapS = THREE.RepeatWrapping;
    map.wrapT = THREE.RepeatWrapping;
    map.repeat.set(6, 6);
    map.anisotropy = this.maxAnisotropy;

    return map;
  }

  createSkyDome() {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d');

    const grad = ctx.createLinearGradient(0, 0, 0, 512);
    grad.addColorStop(0.0, '#14192d');   // Deep twilight zenith
    grad.addColorStop(0.38, '#3b2645');  // Dusk violet
    grad.addColorStop(0.65, '#9a4332');  // Warm sunset amber-crimson
    grad.addColorStop(0.84, '#e69b45');  // Golden horizon glow
    grad.addColorStop(1.0, '#2a1c18');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 512);

    // Soft glowing setting sun disc
    const sunGrad = ctx.createRadialGradient(256, 340, 10, 256, 340, 120);
    sunGrad.addColorStop(0, 'rgba(255, 245, 210, 0.95)');
    sunGrad.addColorStop(0.35, 'rgba(251, 176, 64, 0.45)');
    sunGrad.addColorStop(1, 'rgba(251, 176, 64, 0)');
    ctx.fillStyle = sunGrad;
    ctx.fillRect(0, 180, 512, 300);

    const skyTex = new THREE.CanvasTexture(canvas);
    skyTex.colorSpace = THREE.SRGBColorSpace;
    const skyDome = new THREE.Mesh(
      new THREE.SphereGeometry(75, 32, 24),
      new THREE.MeshBasicMaterial({ map: skyTex, side: THREE.BackSide, fog: false })
    );
    this.scene.add(skyDome);
  }

  createCalligraphyBanner() {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 512;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = '#f5eedc';
    ctx.fillRect(0, 0, 256, 512);
    ctx.strokeStyle = '#9c7828';
    ctx.lineWidth = 14;
    ctx.strokeRect(7, 7, 242, 498);

    ctx.fillStyle = '#181412';
    ctx.font = 'bold 115px serif';
    ctx.textAlign = 'center';
    ctx.fillText('武', 128, 175);
    ctx.fillText('道', 128, 325);

    // Red hanko seal stamp
    ctx.fillStyle = '#c81e1e';
    ctx.fillRect(156, 375, 42, 42);

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = this.maxAnisotropy;
    return tex;
  }

  build() {
    // Warm Sunset Twilight Atmosphere
    this.scene.background = new THREE.Color(0x281c28);
    this.scene.fog = new THREE.FogExp2(0x2c1e26, 0.016);
    this.createSkyDome();

    // 1. Multi-Directional Balanced Dojo Lighting (Characters clearly lit from all angles!)
    const hemiLight = new THREE.HemisphereLight(0xffdfb0, 0x4a3222, 1.15);
    this.scene.add(hemiLight);

    // Main Sunset Key Light with Soft Shadows
    this.keyLight = new THREE.DirectionalLight(0xffe6bd, 2.4);
    this.keyLight.position.set(6, 12, 8.5);
    this.keyLight.castShadow = true;
    this.keyLight.shadow.mapSize.set(2048, 2048);
    this.keyLight.shadow.camera.near = 1;
    this.keyLight.shadow.camera.far = 34;
    this.keyLight.shadow.bias = -0.0004;
    this.keyLight.shadow.normalBias = 0.02;
    const d = 11.5;
    this.keyLight.shadow.camera.left = -d;
    this.keyLight.shadow.camera.right = d;
    this.keyLight.shadow.camera.top = d;
    this.keyLight.shadow.camera.bottom = -d;
    this.scene.add(this.keyLight);

    // Cool Twilight Rim / Back Separation Light
    const rimLight = new THREE.DirectionalLight(0x93c5fd, 1.15);
    rimLight.position.set(-7, 7, -6.5);
    this.scene.add(rimLight);

    // Front Fill Bounce Light so faces & chest armor never look dark
    const frontFill = new THREE.DirectionalLight(0xffedd5, 0.65);
    frontFill.position.set(0, 3.2, 10);
    this.scene.add(frontFill);

    // 2. Hardwood Dojo Floor Platform
    const woodTex = this.createWoodTextures();
    const floorMat = new THREE.MeshStandardMaterial({
      map: woodTex,
      roughness: 0.42,
      metalness: 0.08
    });
    const floor = new THREE.Mesh(new THREE.BoxGeometry(26, 0.8, 18), floorMat);
    floor.position.set(0, -0.4, -1.5);
    floor.receiveShadow = true;
    this.scene.add(floor);

    // Raised Stone Dojo Perimeter Border
    const stoneMat = new THREE.MeshStandardMaterial({ color: 0x373a42, roughness: 0.75, metalness: 0.15 });
    const frontStep = new THREE.Mesh(new THREE.BoxGeometry(26.6, 0.9, 0.65), stoneMat);
    frontStep.position.set(0, -0.35, 7.6);
    frontStep.receiveShadow = true;
    this.scene.add(frontStep);

    // 3. Crisp Combat Arena Ring & Center Emblem
    const outerCombatRing = new THREE.Mesh(
      new THREE.RingGeometry(8.05, 8.32, 72),
      new THREE.MeshStandardMaterial({
        color: 0xd4af37,
        emissive: 0x6b4e09,
        emissiveIntensity: 0.5,
        roughness: 0.3,
        metalness: 0.8,
        side: THREE.DoubleSide
      })
    );
    outerCombatRing.rotation.x = -Math.PI / 2;
    outerCombatRing.position.y = 0.008;
    this.scene.add(outerCombatRing);

    const innerCrimsonRing = new THREE.Mesh(
      new THREE.RingGeometry(2.95, 3.12, 64),
      new THREE.MeshBasicMaterial({ color: 0xb91c1c, side: THREE.DoubleSide, transparent: true, opacity: 0.72 })
    );
    innerCrimsonRing.rotation.x = -Math.PI / 2;
    innerCrimsonRing.position.y = 0.007;
    this.scene.add(innerCrimsonRing);

    // 4. Dojo Architecture: Dark Cedar Pillars, Shoji Screens, Scroll, Roof Eaves & Torii Gate
    const cedarMat = new THREE.MeshStandardMaterial({ color: 0x261710, roughness: 0.55, metalness: 0.12 });
    const brassMat = new THREE.MeshStandardMaterial({ color: 0xd4af37, roughness: 0.28, metalness: 0.85 });
    const shojiMat = new THREE.MeshStandardMaterial({
      color: 0xfff3d6,
      emissive: 0xffb86c,
      emissiveIntensity: 0.42,
      roughness: 0.85
    });

    // Back Dojo Wall with Warm Translucent Shoji Panels
    [-8.5, -5.2, 5.2, 8.5].forEach((xPos) => {
      const shoji = new THREE.Mesh(new THREE.PlaneGeometry(2.9, 5.4), shojiMat);
      shoji.position.set(xPos, 2.7, -6.8);
      this.scene.add(shoji);

      // Wooden lattice frame around shoji
      const frame = new THREE.Mesh(new THREE.BoxGeometry(3.05, 5.6, 0.16), cedarMat);
      frame.position.set(xPos, 2.7, -6.88);
      this.scene.add(frame);
    });

    // Center Open Veranda View to Sunset Mountain & Torii Silhouette
    const mountainMat = new THREE.MeshStandardMaterial({ color: 0x271e30, roughness: 0.95 });
    const mt1 = new THREE.Mesh(new THREE.ConeGeometry(16, 13, 5), mountainMat);
    mt1.position.set(-9, 5.2, -26);
    this.scene.add(mt1);

    const mt2 = new THREE.Mesh(new THREE.ConeGeometry(20, 16, 6), mountainMat);
    mt2.position.set(8, 6.5, -30);
    this.scene.add(mt2);

    // Distant Red Torii Gate in Courtyard
    const toriiMat = new THREE.MeshStandardMaterial({ color: 0x991b1b, roughness: 0.5 });
    [-2.2, 2.2].forEach((tx) => {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.26, 5.2, 12), toriiMat);
      post.position.set(tx, 2.6, -13.5);
      this.scene.add(post);
    });
    const kasagi = new THREE.Mesh(new THREE.BoxGeometry(6.4, 0.35, 0.45), toriiMat);
    kasagi.position.set(0, 5.15, -13.5);
    this.scene.add(kasagi);
    const nuki = new THREE.Mesh(new THREE.BoxGeometry(5.4, 0.24, 0.28), toriiMat);
    nuki.position.set(0, 4.15, -13.5);
    this.scene.add(nuki);

    // Structural Cedar Pillars & Brass Brackets
    [-9.8, -3.5, 3.5, 9.8].forEach((px) => {
      const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.4, 7.6, 16), cedarMat);
      pillar.position.set(px, 3.8, -6.4);
      pillar.castShadow = true;
      pillar.receiveShadow = true;
      this.scene.add(pillar);

      const baseBrass = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.44, 0.28, 16), brassMat);
      baseBrass.position.set(px, 0.14, -6.4);
      this.scene.add(baseBrass);
    });

    // Overhead Crossbeam & Hanging Bushido Calligraphy Scroll
    const topBeam = new THREE.Mesh(new THREE.BoxGeometry(23, 0.55, 0.65), cedarMat);
    topBeam.position.set(0, 6.4, -6.4);
    this.scene.add(topBeam);

    const scrollTex = this.createCalligraphyBanner();
    const scrollMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(1.35, 2.7),
      new THREE.MeshStandardMaterial({ map: scrollTex, roughness: 0.65 })
    );
    scrollMesh.position.set(0, 4.5, -6.25);
    this.scene.add(scrollMesh);

    // Stone Toro Lanterns with Warm Amber Point Lights
    [-6.6, 6.6].forEach((lx) => {
      const base = new THREE.Mesh(new THREE.BoxGeometry(0.85, 1.3, 0.85), stoneMat);
      base.position.set(lx, 0.65, -5.4);
      base.castShadow = true;
      this.scene.add(base);

      const firebox = new THREE.Mesh(
        new THREE.BoxGeometry(0.55, 0.55, 0.55),
        new THREE.MeshBasicMaterial({ color: 0xffb74d })
      );
      firebox.position.set(lx, 1.55, -5.4);
      this.scene.add(firebox);

      const roof = new THREE.Mesh(new THREE.ConeGeometry(0.75, 0.55, 4), stoneMat);
      roof.rotation.y = Math.PI / 4;
      roof.position.set(lx, 2.08, -5.4);
      this.scene.add(roof);

      const ptLight = new THREE.PointLight(0xff9e44, 5.5, 13);
      ptLight.position.set(lx, 1.7, -4.9);
      this.scene.add(ptLight);
      this.lanternLights.push(ptLight);
    });

    // Drifting Cherry Blossom Petals
    this.buildCherryBlossoms(120);
  }

  buildCherryBlossoms(count) {
    if (this.petals) {
      this.scene.remove(this.petals);
      this.petals.geometry.dispose();
      this.petals.material.dispose();
    }
    const geo = new THREE.BufferGeometry();
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 22;
      pos[i * 3 + 1] = Math.random() * 6.8;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 14;
    }
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const mat = new THREE.PointsMaterial({
      color: 0xffb7c5,
      size: 0.09,
      transparent: true,
      opacity: 0.85
    });
    this.petals = new THREE.Points(geo, mat);
    this.scene.add(this.petals);
  }

  update(elapsed) {
    if (this.petals) {
      const arr = this.petals.geometry.attributes.position.array;
      for (let i = 0; i < arr.length; i += 3) {
        arr[i] += Math.sin(elapsed * 0.9 + i) * 0.006;
        arr[i + 1] -= 0.012;
        if (arr[i + 1] < 0.05) arr[i + 1] = 6.8;
      }
      this.petals.geometry.attributes.position.needsUpdate = true;
    }
  }
}

// =========================================================================
// 8. PARTICLE & ENERGY VFX SYSTEM
// =========================================================================
class VFXSystem {
  constructor(scene) {
    this.scene = scene;
    this.particles = [];
    this.shockwaves = [];
    this.fireAuras = [];
    this.fireBursts = [];
    this.fireStreams = [];
    this.burningEffects = [];
    this.maxParticlesMultiplier = 1.0;
    this.fireTexture = this.createFireTexture();
    this.flameStreamTexture = this.createFlameStreamTexture();
  }

  createFireTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 128;
    canvas.height = 128;
    const ctx = canvas.getContext('2d');
    const flameGradient = ctx.createLinearGradient(0, 128, 0, 0);
    flameGradient.addColorStop(0, 'rgba(255,255,220,0.98)');
    flameGradient.addColorStop(0.28, 'rgba(255,205,64,0.92)');
    flameGradient.addColorStop(0.68, 'rgba(255,91,16,0.72)');
    flameGradient.addColorStop(1, 'rgba(214,35,0,0)');

    ctx.beginPath();
    ctx.moveTo(64, 126);
    ctx.bezierCurveTo(25, 106, 28, 73, 45, 50);
    ctx.bezierCurveTo(42, 72, 61, 76, 62, 18);
    ctx.bezierCurveTo(75, 43, 101, 55, 87, 82);
    ctx.bezierCurveTo(108, 73, 112, 102, 64, 126);
    ctx.closePath();
    ctx.fillStyle = flameGradient;
    ctx.fill();

    const glow = ctx.createRadialGradient(64, 88, 4, 64, 88, 54);
    glow.addColorStop(0, 'rgba(255,245,190,0.8)');
    glow.addColorStop(0.4, 'rgba(255,157,30,0.38)');
    glow.addColorStop(1, 'rgba(255,75,0,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 24, 128, 104);

    return new THREE.CanvasTexture(canvas);
  }

  createFlameStreamTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 160;
    const ctx = canvas.getContext('2d');
    const outerGradient = ctx.createLinearGradient(0, 0, canvas.width, 0);
    outerGradient.addColorStop(0, 'rgba(255,244,190,0.92)');
    outerGradient.addColorStop(0.16, 'rgba(255,190,45,0.9)');
    outerGradient.addColorStop(0.52, 'rgba(255,98,15,0.74)');
    outerGradient.addColorStop(0.84, 'rgba(230,44,4,0.38)');
    outerGradient.addColorStop(1, 'rgba(200,24,0,0)');

    ctx.beginPath();
    ctx.moveTo(0, 80);
    ctx.bezierCurveTo(48, 62, 70, 18, 132, 42);
    ctx.bezierCurveTo(176, 12, 222, 42, 272, 50);
    ctx.bezierCurveTo(348, 28, 414, 60, 512, 80);
    ctx.bezierCurveTo(414, 100, 348, 132, 272, 110);
    ctx.bezierCurveTo(222, 118, 176, 148, 132, 118);
    ctx.bezierCurveTo(70, 142, 48, 98, 0, 80);
    ctx.closePath();
    ctx.fillStyle = outerGradient;
    ctx.fill();

    const coreGradient = ctx.createLinearGradient(0, 0, canvas.width * 0.82, 0);
    coreGradient.addColorStop(0, 'rgba(255,255,224,0.92)');
    coreGradient.addColorStop(0.24, 'rgba(255,224,105,0.88)');
    coreGradient.addColorStop(0.7, 'rgba(255,143,25,0.62)');
    coreGradient.addColorStop(1, 'rgba(255,95,10,0)');
    ctx.beginPath();
    ctx.moveTo(8, 80);
    ctx.bezierCurveTo(88, 73, 142, 63, 238, 76);
    ctx.bezierCurveTo(330, 84, 412, 70, 480, 80);
    ctx.bezierCurveTo(412, 90, 330, 76, 238, 84);
    ctx.bezierCurveTo(142, 97, 88, 87, 8, 80);
    ctx.closePath();
    ctx.fillStyle = coreGradient;
    ctx.fill();

    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    return texture;
  }

  spawnPunchAura(fighter) {
    const handSide = fighter.activeAttack?.hand === 'cross' ? 'right' : 'left';
    this.spawnFlameAura(fighter, handSide, {
      lifetime: 0.52,
      intensity: 0.72,
      colors: [0xff4b08, 0xffa52f, 0xffffc0],
    });
  }

  spawnSpecialAura(fighter) {
    const aurelius = fighter.characterKey === 'player1';
    const options = aurelius
      ? {
          lifetime: 0.9,
          intensity: 1.1,
          colors: [0xff5a12, 0xffa52f, 0xfff2ba],
        }
      : {
          lifetime: 0.9,
          intensity: 1.2,
          colors: [0xd92d16, 0xff6a1a, 0xffd58a],
        };
    const sides = ['left', 'right'];
    sides.forEach((side) => this.spawnFlameAura(fighter, side, options));
  }

  spawnFireStream(fighter, defender, colors) {
    for (const handSide of ['left', 'right']) {
      const sidePattern = handSide === 'left'
        ? /left|(?:^|[_-])l(?:$|[_-])/i
        : /right|(?:^|[_-])r(?:$|[_-])/i;
      const handBone = fighter.modelData.humanoid?.allBones?.find((bone) => (
        sidePattern.test(bone.name) && /hand|wrist/i.test(bone.name)
      )) || fighter.modelData.humanoid?.bones?.[`${handSide}ForeArm`] || null;
      const group = new THREE.Group();
      group.scale.x = fighter.facing;
      const layers = [
        { color: colors[0], opacity: 0.4, width: 0.92, reach: 1.02 },
        { color: colors[1], opacity: 0.56, width: 0.56, reach: 0.88 },
        { color: colors[2], opacity: 0.74, width: 0.26, reach: 0.72 },
      ];
      const sprites = layers.map((layer) => {
        const material = new THREE.SpriteMaterial({
          map: this.flameStreamTexture,
          color: layer.color,
          transparent: true,
          opacity: 0,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
          toneMapped: false,
        });
        const sprite = new THREE.Sprite(material);
        group.add(sprite);
        return { sprite, ...layer };
      });
      const tongues = Array.from({ length: 7 }, (_, index) => {
        const material = new THREE.SpriteMaterial({
          map: this.fireTexture,
          color: colors[index % colors.length],
          transparent: true,
          opacity: 0,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
          toneMapped: false,
        });
        const sprite = new THREE.Sprite(material);
        sprite.material.rotation = -Math.PI / 2;
        group.add(sprite);
        return {
          sprite,
          ratio: 0.12 + index * 0.115,
          offset: (Math.random() - 0.5) * 0.28,
          width: 0.2 + Math.random() * 0.14,
          height: 0.3 + Math.random() * 0.26,
          opacity: 0.28 + Math.random() * 0.22,
        };
      });
      this.scene.add(group);
      this.fireStreams.push({
        group,
        sprites,
        tongues,
        fighter,
        defender,
        handBone,
        handSide,
        life: 1.12,
        maxLife: 1.12,
        phase: Math.random() * Math.PI * 2,
      });
    }
  }

  spawnBurningEffect(fighter, colors) {
    const existing = this.burningEffects.find((effect) => effect.fighter === fighter);
    if (existing) {
      existing.life = existing.maxLife;
      existing.sprites.forEach((layer, index) => layer.sprite.material.color.setHex(colors[index % colors.length]));
      return;
    }

    const group = new THREE.Group();
    const sprites = Array.from({ length: 5 }, (_, index) => {
      const material = new THREE.SpriteMaterial({
        map: this.fireTexture,
        color: colors[index % colors.length],
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        toneMapped: false,
      });
      const sprite = new THREE.Sprite(material);
      const side = index % 2 === 0 ? -1 : 1;
      const layer = {
        sprite,
        x: side * (0.18 + Math.floor(index / 2) * 0.11),
        y: 0.1 + (index % 3) * 0.34,
        width: 0.32 + (index % 2) * 0.12,
        height: 0.52 + (index % 3) * 0.08,
        opacity: 0.42 + (index % 2) * 0.12,
        spin: side * (0.22 + index * 0.04),
      };
      sprite.position.set(layer.x, layer.y, 0);
      sprite.scale.set(layer.width, layer.height, 1);
      group.add(sprite);
      return layer;
    });
    this.scene.add(group);
    this.burningEffects.push({ group, sprites, fighter, life: 1.2, maxLife: 1.2, phase: Math.random() * 6 });
  }

  spawnFlameAura(fighter, handSide, { lifetime, intensity, colors }) {
    const sidePattern = handSide === 'left' ? /left|(?:^|[_-])l(?:$|[_-])/i : /right|(?:^|[_-])r(?:$|[_-])/i;
    const handBone = fighter.modelData.humanoid?.allBones?.find((bone) => (
      sidePattern.test(bone.name) && /hand|wrist/i.test(bone.name)
    )) || fighter.modelData.humanoid?.bones?.[`${handSide}ForeArm`] || null;
    const group = new THREE.Group();
    const layers = [
      { color: colors[0], opacity: 0.23 * intensity, width: 0.48 * intensity, height: 0.66 * intensity, y: 0, spin: 0.28 },
      { color: colors[1], opacity: 0.29 * intensity, width: 0.34 * intensity, height: 0.48 * intensity, y: 0.01, spin: -0.2 },
      { color: colors[2], opacity: 0.34 * intensity, width: 0.21 * intensity, height: 0.34 * intensity, y: 0.015, spin: 0.12 },
    ];
    const sprites = layers.map((layer) => {
      const material = new THREE.SpriteMaterial({
        map: this.fireTexture,
        color: layer.color,
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        toneMapped: false,
      });
      const sprite = new THREE.Sprite(material);
      sprite.position.y = layer.y;
      sprite.scale.set(layer.width, layer.height, 1);
      group.add(sprite);
      return { sprite, ...layer };
    });

    this.scene.add(group);
    this.fireAuras.push({
      group,
      sprites,
      fighter,
      handBone,
      handSide,
      life: lifetime,
      maxLife: lifetime,
      phase: Math.random() * Math.PI * 2,
    });
  }

  spawnFireImpact(position, colors, intensity = 1) {
    const group = new THREE.Group();
    group.position.copy(position);
    const layers = [
      { scale: [0.7, 0.86], opacity: 0.62, rotation: 0 },
      { scale: [0.52, 0.68], opacity: 0.72, rotation: 0.9 },
      { scale: [0.32, 0.48], opacity: 0.84, rotation: -0.65 },
    ];
    const sprites = layers.map((layer, index) => {
      const material = new THREE.SpriteMaterial({
        map: this.fireTexture,
        color: colors[index],
        transparent: true,
        opacity: layer.opacity,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        toneMapped: false,
      });
      const sprite = new THREE.Sprite(material);
      const scale = [layer.scale[0] * intensity, layer.scale[1] * intensity];
      sprite.scale.set(scale[0], scale[1], 1);
      sprite.material.rotation = layer.rotation;
      group.add(sprite);
      return { sprite, ...layer, scale };
    });
    this.scene.add(group);
    this.fireBursts.push({ group, sprites, life: 0.38, maxLife: 0.38 });
  }

  spawnHitSparks(pos, colorHex = 0xf5d77f, count = 18) {
    const finalCount = Math.max(4, Math.round(count * this.maxParticlesMultiplier));
    const geo = new THREE.OctahedronGeometry(0.075, 0);
    const mat = new THREE.MeshBasicMaterial({ color: colorHex });
    const burst = { remaining: finalCount, geometry: geo, material: mat };

    for (let i = 0; i < finalCount; i++) {
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.copy(pos);
      this.scene.add(mesh);

      const speed = 3 + Math.random() * 7;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.random() * Math.PI;
      this.particles.push({
        mesh,
        vx: Math.sin(phi) * Math.cos(theta) * speed,
        vy: Math.abs(Math.cos(phi)) * speed + 1.5,
        vz: Math.sin(phi) * Math.sin(theta) * speed,
        life: 0.32 + Math.random() * 0.22,
        maxLife: 0.54,
        burst,
      });
    }
  }

  spawnShockwave(pos, colorHex = 0x38bdf8) {
    const geo = new THREE.RingGeometry(0.15, 0.4, 32);
    const mat = new THREE.MeshBasicMaterial({
      color: colorHex,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.92
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.copy(pos);
    this.scene.add(mesh);

    this.shockwaves.push({
      mesh,
      life: 0.35,
      maxLife: 0.35
    });
  }

  update(dt) {
    for (let i = this.fireStreams.length - 1; i >= 0; i--) {
      const stream = this.fireStreams[i];
      stream.life -= dt;
      const progress = 1 - stream.life / stream.maxLife;
      const reachProgress = THREE.MathUtils.clamp(progress / 0.18, 0, 1);
      const envelope = Math.min(
        1,
        progress / 0.1,
        Math.max(0, (1 - progress) / 0.3),
      );
      const pulse = 0.94 + Math.sin(progress * Math.PI * 9 + stream.phase) * 0.06;
      const reach = THREE.MathUtils.clamp(
        Math.abs(stream.defender.x - stream.fighter.x) - 0.42,
        1.15,
        4.9,
      ) * reachProgress;
      stream.group.scale.x = stream.fighter.facing;
      if (stream.handBone) {
        stream.handBone.getWorldPosition(stream.group.position);
        stream.group.position.x += stream.fighter.facing * 0.06;
        stream.group.position.y += 0.02;
        stream.group.position.z += 0.16;
      } else {
        stream.group.position.set(
          stream.fighter.x + stream.fighter.facing * 0.46,
          stream.fighter.y + 1.2,
          0.46,
        );
      }

      for (const layer of stream.sprites) {
        const length = Math.max(0.01, reach * layer.reach);
        layer.sprite.position.set(length * 0.5, stream.handSide === 'left' ? 0.07 : -0.07, 0);
        layer.sprite.scale.set(length, layer.width * pulse, 1);
        layer.sprite.material.opacity = layer.opacity * envelope;
      }
      for (const tongue of stream.tongues) {
        tongue.sprite.position.set(reach * tongue.ratio, tongue.offset + Math.sin(progress * 18 + tongue.ratio * 24) * 0.035, 0.03);
        tongue.sprite.scale.set(tongue.width * pulse, tongue.height * pulse, 1);
        tongue.sprite.material.opacity = tongue.opacity * envelope;
        tongue.sprite.material.rotation += dt * (stream.fighter.facing > 0 ? -1.6 : 1.6);
      }

      if (stream.life <= 0) {
        this.scene.remove(stream.group);
        stream.sprites.forEach((layer) => layer.sprite.material.dispose());
        stream.tongues.forEach((tongue) => tongue.sprite.material.dispose());
        this.fireStreams.splice(i, 1);
      }
    }

    for (let i = this.burningEffects.length - 1; i >= 0; i--) {
      const effect = this.burningEffects[i];
      effect.life -= dt;
      const progress = 1 - effect.life / effect.maxLife;
      const envelope = Math.min(
        1,
        progress / 0.08,
        Math.max(0, (1 - progress) / 0.38),
      );
      const pulse = 0.94 + Math.sin(progress * Math.PI * 10 + effect.phase) * 0.08;
      effect.group.position.set(effect.fighter.x, effect.fighter.y + 0.72, 0.48);
      effect.sprites.forEach((layer) => {
        layer.sprite.position.y = layer.y + progress * 0.16;
        layer.sprite.scale.set(layer.width * pulse, layer.height * pulse, 1);
        layer.sprite.material.opacity = layer.opacity * envelope;
        layer.sprite.material.rotation += dt * layer.spin;
      });
      if (effect.life <= 0) {
        this.scene.remove(effect.group);
        effect.sprites.forEach((layer) => layer.sprite.material.dispose());
        this.burningEffects.splice(i, 1);
      }
    }

    for (let i = this.fireAuras.length - 1; i >= 0; i--) {
      const aura = this.fireAuras[i];
      aura.life -= dt;
      const progress = 1 - aura.life / aura.maxLife;
      const envelope = Math.sin(Math.PI * THREE.MathUtils.clamp(progress, 0, 1));
      const pulse = 1 + Math.sin(progress * Math.PI * 4 + aura.phase) * 0.045;

      if (aura.handBone) {
        aura.handBone.getWorldPosition(aura.group.position);
        aura.group.position.x += aura.fighter.facing * 0.06;
        aura.group.position.y += 0.025;
        aura.group.position.z += 0.12;
      } else {
        aura.group.position.set(
          aura.fighter.x + aura.fighter.facing * (aura.handSide === 'left' ? 0.3 : 0.48),
          aura.fighter.y + 1.12,
          0.42,
        );
      }

      for (const layer of aura.sprites) {
        const growth = 0.9 + progress * 0.22;
        layer.sprite.scale.set(
          layer.width * growth * pulse,
          layer.height * growth * pulse,
          1,
        );
        layer.sprite.position.y = layer.y + progress * 0.16;
        layer.sprite.material.opacity = layer.opacity * envelope;
        layer.sprite.material.rotation = aura.phase * 0.08 + progress * layer.spin;
      }

      if (aura.life <= 0) {
        this.scene.remove(aura.group);
        aura.sprites.forEach((layer) => layer.sprite.material.dispose());
        this.fireAuras.splice(i, 1);
      }
    }

    for (let i = this.fireBursts.length - 1; i >= 0; i--) {
      const burst = this.fireBursts[i];
      burst.life -= dt;
      const progress = 1 - burst.life / burst.maxLife;
      const fade = Math.pow(Math.max(0, 1 - progress), 1.35);
      const expansion = 0.72 + progress * 0.78;
      burst.sprites.forEach((layer, index) => {
        layer.sprite.scale.set(
          layer.scale[0] * expansion,
          layer.scale[1] * expansion,
          1,
        );
        layer.sprite.material.opacity = layer.opacity * fade;
        layer.sprite.material.rotation += dt * (index % 2 === 0 ? 1.2 : -1.5);
      });
      if (burst.life <= 0) {
        this.scene.remove(burst.group);
        burst.sprites.forEach((layer) => layer.sprite.material.dispose());
        this.fireBursts.splice(i, 1);
      }
    }

    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life -= dt;
      p.vy -= 18 * dt;
      p.mesh.position.x += p.vx * dt;
      p.mesh.position.y += p.vy * dt;
      p.mesh.position.z += p.vz * dt;
      p.mesh.scale.setScalar(Math.max(0.01, p.life / p.maxLife));

      if (p.life <= 0) {
        this.scene.remove(p.mesh);
        p.burst.remaining -= 1;
        if (p.burst.remaining === 0) {
          p.burst.geometry.dispose();
          p.burst.material.dispose();
        }
        this.particles.splice(i, 1);
      }
    }

    for (let i = this.shockwaves.length - 1; i >= 0; i--) {
      const s = this.shockwaves[i];
      s.life -= dt;
      const progress = 1 - s.life / s.maxLife;
      s.mesh.scale.setScalar(1 + progress * 7.5);
      s.mesh.material.opacity = Math.max(0, 1 - progress);

      if (s.life <= 0) {
        this.scene.remove(s.mesh);
        s.mesh.geometry.dispose();
        s.mesh.material.dispose();
        this.shockwaves.splice(i, 1);
      }
    }
  }
}

// =========================================================================
// 9. REACTIVE AI CONTROLLER
// =========================================================================
class AIController {
  constructor() {
    this.difficulty = 'normal';
    this.decisionTimer = 0;
    this.currentIntent = { left: false, right: false, block: false };
  }

  setDifficulty(diff) {
    this.difficulty = diff;
  }

  think(dt, self, opponent, onAttackStarted) {
    this.decisionTimer -= dt;
    const dist = Math.abs(self.x - opponent.x);
    const dirToOpp = opponent.x > self.x ? 1 : -1;

    const reactChance = this.difficulty === 'hard' ? 0.78 : this.difficulty === 'normal' ? 0.45 : 0.18;
    if (opponent.state === 'attack' && dist < 3.1 && Math.random() < reactChance * dt * 12) {
      this.currentIntent = { left: false, right: false, block: true };
      return this.currentIntent;
    }

    if (this.decisionTimer > 0) return this.currentIntent;

    this.decisionTimer = this.difficulty === 'hard' ? 0.16 : this.difficulty === 'normal' ? 0.28 : 0.46;
    this.currentIntent = { left: false, right: false, block: false };

    if (dist > 2.6) {
      if (dist > 5.0 && Math.random() < 0.25) {
        self.startDash(dirToOpp);
      } else {
        if (dirToOpp === 1) this.currentIntent.right = true;
        else this.currentIntent.left = true;
      }
    } else {
      const roll = Math.random();
      if (self.superMeter >= 50 && roll < 0.24) {
        if (self.startAttack('special')) onAttackStarted?.(self, 'special');
      } else if (roll < 0.48) {
        if (self.startAttack('punch')) onAttackStarted?.(self, 'punch');
      } else if (roll < 0.74) {
        if (self.startAttack('kick')) onAttackStarted?.(self, 'kick');
      } else if (roll < 0.86) {
        this.currentIntent.block = true;
      } else {
        if (dirToOpp === 1) this.currentIntent.left = true;
        else this.currentIntent.right = true;
      }
    }
    return this.currentIntent;
  }
}

// =========================================================================
// 10. MAIN GAME ENGINE (ULTRA GRAPHICS + QUALITY PRESETS + GAMEPLAY)
// =========================================================================
class EternalFightGame {
  constructor() {
    this.canvas = document.getElementById('game-canvas');

    // Section E: Ultra Graphics Renderer Configuration
    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: !window.matchMedia('(max-width: 900px)').matches,
      powerPreference: 'high-performance'
    });
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.setPixelRatio(
      Math.min(window.devicePixelRatio || 1, window.matchMedia('(max-width: 900px)').matches ? 1.35 : 1.75),
    );
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.18;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.shadowMap.autoUpdate = false;
    this.renderer.shadowMap.needsUpdate = true;

    const maxAniso = this.renderer.capabilities.getMaxAnisotropy();

    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(43, window.innerWidth / window.innerHeight, 0.1, 140);
    this.camera.position.set(0, 2.5, 9.0);

    this.sound = new SoundEngine();
    this.loader = new ProceduralCharacterFactory(maxAniso);
    this.assetLoader = new ConfiguredCharacterLoader(maxAniso);
    this.modelsReady = false;
    this.modelProgress = { player1: 0, player2: 0 };
    this.rosterSelection = { p1: 'player1', p2: 'player2' };
    this.rosterBusy = { p1: false, p2: false };
    this.rosterPending = { p1: null, p2: null };
    this.boneAnimator = new HumanoidSkeletonAnimator();
    this.dojo = new GrandDojoArena(this.scene, maxAniso);
    this.vfx = new VFXSystem(this.scene);
    this.ai = new AIController();
    this.ultiSystem = new UltimateCutsceneSystem(this);

    const isLowPowerDevice = navigator.hardwareConcurrency
      ? navigator.hardwareConcurrency <= 4
      : window.matchMedia('(max-width: 900px)').matches;
    this.graphicsQuality = isLowPowerDevice ? 'LOW' : 'HIGH';
    this.arenaLimit = 8.0;
    this.gamePhase = 'menu';
    this.gameMode = 'ai';
    this.roundNumber = 1;
    this.p1Wins = 0;
    this.p2Wins = 0;
    this.roundTimer = 99;
    this.timerAccumulator = 0;

    this.hitstopTimer = 0;
    this.cameraShake = 0;
    this.cinematicTimer = 0;
    this.cinematicPair = null;
    this.slowMotionTimer = 0;
    this.slowMotionScale = 1;

    this.keys = {};
    this.touchInput = { left: false, right: false, up: false, down: false };
    this.hudUpdateAccumulator = 0;
    this.pausedRenderAccumulator = 0;
    this.shadowRenderFrame = 0;
    this.hudElements = {
      p1HpFill: document.getElementById('p1-hp-fill'),
      p1HpTrail: document.getElementById('p1-hp-trail'),
      p2HpFill: document.getElementById('p2-hp-fill'),
      p2HpTrail: document.getElementById('p2-hp-trail'),
      p1SuperFill: document.getElementById('p1-super-fill'),
      p1SuperLabel: document.getElementById('p1-super-label'),
      p1SuperWrap: document.getElementById('super-wrap-p1'),
      p2SuperFill: document.getElementById('p2-super-fill'),
      p2SuperLabel: document.getElementById('p2-super-label'),
      p2SuperWrap: document.getElementById('super-wrap-p2'),
      p1ComboBox: document.getElementById('p1-combo-box'),
      p1ComboCount: document.getElementById('p1-combo-count'),
      p1ComboDmg: document.getElementById('p1-combo-dmg'),
      p2ComboBox: document.getElementById('p2-combo-box'),
      p2ComboCount: document.getElementById('p2-combo-count'),
      p2ComboDmg: document.getElementById('p2-combo-dmg'),
    };

    // FPS Telemetry tracking
    this.fpsFrames = 0;
    this.fpsLastTime = performance.now();
    this.currentFPS = 60;

    this.initFighters();
    this.loadConfiguredFighters();
    this.setGraphicsQuality(this.graphicsQuality);
    this.bindEvents();

    this.clock = new THREE.Clock();
    this.animate = this.animate.bind(this);
    requestAnimationFrame(this.animate);
  }

  /**
   * Section H & I: Real Functional Graphics Quality Presets (LOW / MEDIUM / HIGH)
   */
  setGraphicsQuality(preset) {
    this.graphicsQuality = preset;
    const dpr = window.devicePixelRatio || 1;

    if (preset === 'LOW') {
      this.renderer.setPixelRatio(1.0);
      this.renderer.shadowMap.enabled = true;
      this.renderer.shadowMap.type = THREE.BasicShadowMap;
      this.dojo.keyLight.shadow.mapSize.set(512, 512);
      this.dojo.lanternLights.forEach((l) => (l.intensity = 2.0));
      this.dojo.buildCherryBlossoms(30);
      this.vfx.maxParticlesMultiplier = 0.4;
    } else if (preset === 'MEDIUM') {
      this.renderer.setPixelRatio(Math.min(dpr, 1.5));
      this.renderer.shadowMap.enabled = true;
      this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      this.dojo.keyLight.shadow.mapSize.set(1024, 1024);
      this.dojo.lanternLights.forEach((l) => (l.intensity = 4.5));
      this.dojo.buildCherryBlossoms(75);
      this.vfx.maxParticlesMultiplier = 0.75;
    } else {
      // HIGH
      this.renderer.setPixelRatio(Math.min(dpr, 2.0));
      this.renderer.shadowMap.enabled = true;
      this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      this.dojo.keyLight.shadow.mapSize.set(2048, 2048);
      this.dojo.lanternLights.forEach((l) => (l.intensity = 6.0));
      this.dojo.buildCherryBlossoms(130);
      this.vfx.maxParticlesMultiplier = 1.0;
    }

    // Force shadow map reallocation
    if (this.dojo.keyLight.shadow.map) {
      this.dojo.keyLight.shadow.map.dispose();
      this.dojo.keyLight.shadow.map = null;
    }
    this.renderer.setSize(window.innerWidth, window.innerHeight);

    document.getElementById('gpu-quality-badge').textContent = preset;
    document.querySelectorAll('.gfx-btn').forEach((btn) => {
      const isSelected = btn.getAttribute('data-gfx') === preset;
      btn.className = isSelected
        ? 'gfx-btn px-2 py-0.5 rounded bg-amber-500/30 text-amber-200 border border-amber-400/50 transition-colors'
        : 'gfx-btn px-2 py-0.5 rounded text-slate-400 hover:text-white transition-colors';
    });
  }

  initFighters() {
    const p1Model = this.loader.createArticulatedMartialArtist('gold');
    const p2Model = this.loader.createArticulatedMartialArtist('crimson');
    const p1Config = CHARACTER_CONFIG[this.rosterSelection.p1];
    const p2Config = CHARACTER_CONFIG[this.rosterSelection.p2];

    this.p1 = new Fighter(1, p1Config.name, 'gold', -2.5, 1, p1Model, this.boneAnimator, this.rosterSelection.p1);
    this.p2 = new Fighter(2, p2Config.name, 'crimson', 2.5, -1, p2Model, this.boneAnimator, this.rosterSelection.p2);
    this.p1.applyCharacterConfig(p1Config, this.rosterSelection.p1);
    this.p2.applyCharacterConfig(p2Config, this.rosterSelection.p2);

    this.p1.group.visible = false;
    this.p2.group.visible = false;
    this.scene.add(this.p1.group);
    this.scene.add(this.p2.group);

    this.updateRosterSelectionDisplay();
    document.getElementById('hud-p1-name').textContent = p1Config.name.toUpperCase();
    document.getElementById('hud-p2-name').textContent = p2Config.name.toUpperCase();
  }

  async loadConfiguredFighters() {
    const slots = [
      { key: 'player1', config: CHARACTER_CONFIG[this.rosterSelection.p1], fighter: this.p1 },
      { key: 'player2', config: CHARACTER_CONFIG[this.rosterSelection.p2], fighter: this.p2 }
    ];

    await Promise.all(slots.map(async ({ key, config, fighter }) => {
      const progressElement = document.querySelector(`[data-character-progress="${key}"]`);
      try {
        const modelData = await this.assetLoader.loadCharacter(config, {
          onProgress: (event) => {
            if (!event.lengthComputable || !event.total) return;
            const progress = Math.min(1, event.loaded / event.total);
            this.modelProgress[key] = progress;
            if (progressElement) progressElement.textContent = `${Math.round(progress * 100)}%`;
            this.updateModelLoadProgress();
          }
        });
        fighter.setModelData(modelData);
        fighter.name = config.name;
        fighter.applyCharacterConfig(config, this.rosterSelection[key === 'player1' ? 'p1' : 'p2']);
        fighter.group.visible = true;
        if (progressElement) progressElement.textContent = 'READY';
      } catch (error) {
        console.error(`[Street Fighting] ${key} model failed; using procedural fallback.`, error);
        fighter.group.visible = true;
        this.modelProgress[key] = 1;
        if (progressElement) progressElement.textContent = 'FALLBACK';
        showToast(`${config.name} model failed to load; fallback fighter enabled.`);
      }
      this.updateModelLoadProgress();
    }));

    this.modelsReady = true;
    this.updateRosterControls();
    document.getElementById('character-loading-status').textContent = 'Ready — choose a game mode.';
  }

  updateModelLoadProgress() {
    const progress = Math.round(((this.modelProgress.player1 + this.modelProgress.player2) / 2) * 100);
    document.getElementById('character-loading-bar').style.width = `${progress}%`;
    document.getElementById('character-loading-status').textContent = `Loading fighters · ${progress}%`;
  }

  updateRosterSelectionDisplay() {
    const p1Config = CHARACTER_CONFIG[this.rosterSelection.p1];
    const p2Config = CHARACTER_CONFIG[this.rosterSelection.p2];
    const p1Profile = CHARACTER_COMBAT_PROFILES[this.rosterSelection.p1];
    const p2Profile = CHARACTER_COMBAT_PROFILES[this.rosterSelection.p2];
    document.getElementById('menu-p1-summary').textContent = p1Config.name;
    document.getElementById('menu-p2-summary').textContent = p2Config.name;
    document.getElementById('menu-p1-style').textContent = p1Profile.style;
    document.getElementById('menu-p1-signature').textContent = `${p1Profile.signature} · ${p1Profile.description}`;
    document.getElementById('menu-p2-style').textContent = p2Profile.style;
    document.getElementById('menu-p2-signature').textContent = `${p2Profile.signature} · ${p2Profile.description}`;
    const primaryAttackIsKick = CHARACTER_CONFIG[this.rosterSelection.p1].punchAction === 'kick';
    const primaryAttackLabel = document.getElementById('primary-attack-label');
    const primaryAttackButton = document.querySelector('[data-touch="punch"]');
    primaryAttackLabel.textContent = primaryAttackIsKick ? 'KICK' : 'PUNCH';
    primaryAttackButton.setAttribute(
      'aria-label',
      primaryAttackIsKick ? 'Kick using this character’s native kick animation' : 'Punch: alternates Jab and Cross',
    );
    document.getElementById('p1-legend-text').innerHTML = primaryAttackIsKick
      ? '<span class="text-amber-300 font-bold">P1:</span> [A/D] Move • [W] Jump • [S] Guard • [F] Native Kick • [G] Kick • [H] Special • [R] Dash'
      : '<span class="text-amber-300 font-bold">P1:</span> [A/D] Move • [W] Jump • [S] Guard • [F] Jab/Cross • [G] Kick • [H] Special • [R] Dash';
    document.querySelectorAll('[data-roster-select]').forEach((button) => {
      const selected = this.rosterSelection[button.dataset.rosterSlot] === button.dataset.characterId;
      const characterName = CHARACTER_CONFIG[button.dataset.characterId].name;
      const playerLabel = button.dataset.rosterSlot === 'p1' ? 'Player 1' : 'Player 2 / AI';
      button.setAttribute('aria-pressed', String(selected));
      button.setAttribute('aria-busy', String(this.rosterBusy[button.dataset.rosterSlot]));
      button.setAttribute('aria-label', `Choose ${characterName} for ${playerLabel}`);
    });
    document.querySelectorAll('[data-roster-name]').forEach((label) => {
      label.textContent = CHARACTER_CONFIG[label.dataset.rosterName].name.toUpperCase();
    });
  }

  updateRosterControls() {
    const ready = this.modelsReady && !this.rosterBusy.p1 && !this.rosterBusy.p2;
    document.querySelectorAll('[data-start-match]').forEach((button) => {
      button.disabled = !ready;
      button.setAttribute('aria-disabled', String(!ready));
    });
    document.querySelectorAll('[data-roster-select]').forEach((button) => {
      const slot = button.dataset.rosterSlot;
      button.disabled = !this.modelsReady || this.rosterBusy[slot];
    });
    this.updateRosterSelectionDisplay();
  }

  async selectRosterCharacter(slot, characterId) {
    if (this.gamePhase !== 'menu' || this.rosterBusy[slot]) return;
    const config = CHARACTER_CONFIG[characterId];
    const fighter = slot === 'p1' ? this.p1 : slot === 'p2' ? this.p2 : null;
    if (!config || !fighter || !Object.prototype.hasOwnProperty.call(this.rosterSelection, slot)) {
      console.error(`[Street Fighting] Invalid roster selection: ${slot} / ${characterId}.`);
      return;
    }
    if (this.rosterSelection[slot] === characterId) return;

    this.rosterBusy[slot] = true;
    this.rosterPending[slot] = characterId;
    this.updateRosterControls();
    document.getElementById('character-loading-status').textContent = `Loading ${config.name}...`;
    const progressElement = document.querySelector(`[data-character-progress="${slot === 'p1' ? 'player1' : 'player2'}"]`);
    if (progressElement) progressElement.textContent = 'LOADING';

    try {
      const modelData = await this.assetLoader.loadCharacter(config);
      fighter.setModelData(modelData);
      fighter.name = config.name;
      fighter.applyCharacterConfig(config, characterId);
      this.rosterSelection[slot] = characterId;
      if (progressElement) progressElement.textContent = 'READY';
    } catch (error) {
      console.error(`[Street Fighting] Failed to load ${config.name} from the roster.`, error);
      showToast(`${config.name} could not be loaded. The current fighter was kept.`);
      if (progressElement) progressElement.textContent = 'READY';
    } finally {
      this.rosterBusy[slot] = false;
      this.rosterPending[slot] = null;
      this.updateRosterControls();
      const loadingSlot = Object.keys(this.rosterBusy).find((key) => this.rosterBusy[key]);
      document.getElementById('character-loading-status').textContent = loadingSlot
        ? `Loading ${CHARACTER_CONFIG[this.rosterPending[loadingSlot]].name}...`
        : 'Ready — choose a game mode.';
      if (loadingSlot) {
        const loadingProgress = document.querySelector(`[data-character-progress="${loadingSlot === 'p1' ? 'player1' : 'player2'}"]`);
        if (loadingProgress) loadingProgress.textContent = 'LOADING';
      }
    }
  }

  onPunchStarted(fighter) {
    if (fighter.activeAttack?.type === 'kick') return;
    if (fighter.activeAttack?.animationStarted === false) {
      fighter.activeAttack.pendingPunchEffects = true;
      return;
    }
    this.vfx.spawnPunchAura(fighter);
    this.sound.playWhoosh(310);
  }

  flushDelayedPunchEffects(fighter) {
    const attack = fighter.activeAttack;
    if (!attack?.pendingPunchEffects || !attack.animationStarted) return;
    attack.pendingPunchEffects = false;
    this.onPunchStarted(fighter);
  }

  startSpecial(fighter, defender) {
    if (ULTI_CUSTOM_CONFIG.triggerOnFullSpecial && this.ultiSystem.canTrigger(fighter)) {
      this.ultiSystem.tryTrigger(fighter, defender);
      return true;
    }
    if (!fighter.startAttack('special')) {
      if (fighter.superMeter < 50) showToast('Need 50% Super Energy for Special!');
      return false;
    }

    this.sound.playSpecial();
    this.vfx.spawnSpecialAura(fighter);
    const fireColors = fighter.characterKey === 'player1'
      ? [0xff5a12, 0xffa52f, 0xfff2ba]
      : [0xd92d16, 0xff6a1a, 0xffd58a];
    this.vfx.spawnFireStream(fighter, defender, fireColors);
    if (fighter.activeAttack?.cinematic) {
      this.startCinematic(fighter, defender, fighter.activeAttack, false);
    }
    return true;
  }

  startMatch(mode) {
    if (!this.modelsReady) return;
    this.sound.init();
    this.gameMode = mode;
    this.ai.setDifficulty(document.getElementById('ai-difficulty-select').value);

    this.p1.name = CHARACTER_CONFIG[this.rosterSelection.p1].name.toUpperCase();
    this.p2.name = CHARACTER_CONFIG[this.rosterSelection.p2].name.toUpperCase();
    document.getElementById('pause-overlay').classList.add('hidden');

    document.getElementById('hud-p1-name').textContent = this.p1.name;
    document.getElementById('hud-p2-name').textContent = this.p2.name;
    document.getElementById('hud-p2-badge').textContent = mode === 'ai' ? 'AI' : 'P2';
    const p2PunchIsKick = CHARACTER_CONFIG[this.rosterSelection.p2].punchAction === 'kick';
    document.getElementById('p2-legend-text').innerHTML = mode === 'ai'
      ? '<span class="text-rose-300 font-bold">P2 (AI):</span> Autonomous Combat AI Active'
      : p2PunchIsKick
        ? '<span class="text-rose-300 font-bold">P2:</span> [←/→] Move • [↑] Jump • [↓] Guard • [J] Native Kick • [K] Kick • [L] Special • [U] Dash'
        : '<span class="text-rose-300 font-bold">P2:</span> [←/→] Move • [↑] Jump • [↓] Guard • [J] Jab/Cross • [K] Kick • [L] Special • [U] Dash';

    this.roundNumber = 1;
    this.p1Wins = 0;
    this.p2Wins = 0;
    this.p1.resetMatchStats();
    this.p2.resetMatchStats();
    document.getElementById('match-stats-summary').textContent = '';
    this.updateRoundOrbs();

    document.getElementById('main-menu').classList.add('hidden');
    document.getElementById('combat-hud').classList.remove('hidden');
    document.getElementById('combat-controls-bar').classList.remove('hidden');
    document.getElementById('btn-pause-toggle').classList.remove('hidden');
    document.getElementById('btn-exit-game').classList.remove('hidden');

    this.beginRound();
  }

  beginRound() {
    this.p1.resetForRound();
    this.p2.resetForRound();
    this.roundTimer = 99;
    this.timerAccumulator = 0;
    this.gamePhase = 'intro';
    this.updateHUD();

    document.getElementById('hud-round-text').textContent = `ROUND ${this.roundNumber}`;
    document.getElementById('match-over-actions').classList.add('hidden');

    this.showBanner(`ROUND ${this.roundNumber}`, 'PREPARE FOR BATTLE');
    this.sound.playGong();

    setTimeout(() => {
      if (this.gamePhase === 'intro') {
        this.showBanner('FIGHT!', '');
        this.gamePhase = 'fighting';
        setTimeout(() => this.hideBanner(), 750);
      }
    }, 1250);
  }

  showBanner(mainText, subText = '') {
    const overlay = document.getElementById('announcer-overlay');
    const mainEl = document.getElementById('announcer-main');
    const subEl = document.getElementById('announcer-sub');

    subEl.textContent = subText;
    mainEl.textContent = mainText;
    mainEl.classList.remove('animate-banner');
    void mainEl.offsetWidth;
    mainEl.classList.add('animate-banner');
    overlay.classList.remove('hidden');
  }

  hideBanner() {
    document.getElementById('announcer-overlay').classList.add('hidden');
  }

  pauseGame() {
    if (this.gamePhase !== 'fighting') return;
    this.gamePhase = 'paused';
    this.hitstopTimer = 0;
    this.keys = {};
    this.touchInput = { left: false, right: false, up: false, down: false };
    this.hideBanner();
    document.getElementById('pause-overlay').classList.remove('hidden');
  }

  resumeGame() {
    if (this.gamePhase !== 'paused') return;
    this.gamePhase = 'fighting';
    document.getElementById('pause-overlay').classList.add('hidden');
  }

  exitGame() {
    document.getElementById('pause-overlay').classList.add('hidden');
    if (window.parent !== window) {
      window.parent.postMessage({ type: 'portfolio:return-from-game' }, window.location.origin);
      return;
    }
    if (window.history.length > 1) window.history.back();
    else this.returnToMenu();
  }

  returnToMenu() {
    this.gamePhase = 'menu';
    this.hideBanner();
    document.getElementById('combat-hud').classList.add('hidden');
    document.getElementById('combat-controls-bar').classList.add('hidden');
    document.getElementById('btn-pause-toggle').classList.add('hidden');
    document.getElementById('btn-exit-game').classList.add('hidden');
    document.getElementById('main-menu').classList.remove('hidden');
    this.p1.resetForRound();
    this.p2.resetForRound();
  }

  startCinematic(attacker, defender, atk, impact = true) {
    this.cinematicTimer = Math.max(this.cinematicTimer, atk.slowMotion ? 1.15 : 0.72);
    this.cinematicPair = [attacker, defender];
    if (impact && atk.slowMotion) {
      this.slowMotionTimer = Math.max(this.slowMotionTimer, atk.slowMotion);
      this.slowMotionScale = 0.42;
    }
  }

  processAttackCollisions(attacker, defender) {
    if (attacker.state !== 'attack' || !attacker.activeAttack) return;

    const atk = attacker.activeAttack;
    const windows = atk.hitWindows?.length
      ? atk.hitWindows
      : [{ start: atk.startup, end: atk.startup + atk.active }];
    const activeWindowIndex = windows.findIndex((window, index) => (
      !attacker.attackHitWindows.has(index)
      && attacker.stateTimer >= window.start
      && attacker.stateTimer <= window.end
    ));
    if (activeWindowIndex < 0) return;

    const dx = defender.x - attacker.x;
    const absDist = Math.abs(dx);
    const correctFacing = (attacker.facing === 1 && dx >= -0.3) || (attacker.facing === -1 && dx <= 0.3);
    const verticalDiff = Math.abs(defender.y - attacker.y);

    if (correctFacing && absDist <= atk.range && verticalDiff < 1.65) {
      attacker.attackHitWindows.add(activeWindowIndex);
      attacker.attackHasConnected = attacker.attackHitWindows.size >= windows.length;
      if (
        atk.type === 'punch'
        || atk.type === 'kick'
        || atk.moveId === 'shadowDash'
        || atk.moveId === 'predatorCharge'
      ) {
        const forwardDistance = dx * attacker.facing;
        const contactDistance = atk.type === 'punch' || atk.type === 'kick' ? 1.28 : 1.5;
        if (forwardDistance > contactDistance) {
          attacker.x = THREE.MathUtils.clamp(
            defender.x - attacker.facing * contactDistance,
            -this.arenaLimit,
            this.arenaLimit,
          );
          attacker.group.position.x = attacker.x;
        }
      }

      const hitAttack = {
        ...atk,
        damage: atk.hitDamages?.[activeWindowIndex] ?? atk.damage,
        knockback: atk.type === 'kick'
          ? ATTACKS.punch.knockback
          : atk.hitKnockbacks?.[activeWindowIndex] ?? atk.knockback,
        launchY: atk.type === 'kick' ? 0 : atk.hitLaunchY?.[activeWindowIndex] ?? atk.launchY,
        knockdown: atk.type === 'kick' ? false : atk.hitKnockdown?.[activeWindowIndex] ?? atk.knockdown,
        heavy: atk.type === 'kick' ? false : atk.hitHeavy?.[activeWindowIndex] ?? atk.heavy,
      };
      const result = defender.takeHit(hitAttack, attacker.facing);
      const contactX = defender.x - attacker.facing * 0.28;
      const impactPos = new THREE.Vector3(
        atk.type === 'punch' || atk.type === 'kick' ? contactX : (attacker.x + defender.x) * 0.5,
        defender.y + (atk.launchY > 0 ? 1.45 : 1.2),
        0.38,
      );

      if (result.blocked) {
        if (atk.type !== 'kick') this.sound.playBlock();
        this.vfx.spawnHitSparks(impactPos, 0x38bdf8, 10);
        this.hitstopTimer = 0.04;
        this.cameraShake = 0.14;
      } else {
        if (atk.type === 'punch') {
          this.sound.playPunch();
        } else {
          if (atk.type !== 'kick') this.sound.playHit(atk.heavy);
          const impactColor = atk.impactVfx === 'earth'
            ? 0xd6a36a
            : attacker.palette === 'gold' ? 0xf5d77f : 0xf43f5e;
          this.vfx.spawnHitSparks(impactPos, impactColor, atk.heavy ? 24 : 15);
        }
        if (atk.type === 'special') {
          const aurelius = attacker.characterKey === 'player1';
          const fireColors = aurelius
            ? [0xff6818, 0xffa52f, 0xffffcc]
            : [0xd92d16, 0xff7222, 0xffffd0];
          this.vfx.spawnFireImpact(impactPos, fireColors, aurelius ? 1.28 : 1.42);
          this.vfx.spawnBurningEffect(defender, fireColors);
        }
        if (atk.type !== 'kick' && (atk.type === 'special' || atk.impactVfx)) {
          const impactColor = atk.impactVfx === 'earth'
            ? 0xd6a36a
            : attacker.characterKey === 'player1' ? 0xff9a28 : 0xff4821;
          this.vfx.spawnShockwave(impactPos, impactColor);
        }
        if (atk.groundImpact) {
          this.vfx.spawnShockwave(new THREE.Vector3(defender.x, 0.12, 0.2), 0xc49a6c);
          this.vfx.spawnHitSparks(new THREE.Vector3(defender.x, 0.16, 0.1), 0xc49a6c, 12);
        }

        attacker.superMeter = Math.min(100, attacker.superMeter + atk.superGain);
        attacker.comboCount += 1;
        attacker.comboDamage += result.damageDealt;
        attacker.comboResetTimer = 1.65;
        attacker.matchStats.totalDamage += result.damageDealt;
        attacker.matchStats.totalComboHits += 1;
        if (attacker.comboCount === 2) attacker.matchStats.totalCombos += 1;

        this.hitstopTimer = atk.hitstop;
        this.cameraShake = atk.heavy ? 0.36 : 0.15;
        if (atk.cinematic) this.startCinematic(attacker, defender, atk, true);

        if (result.ko) {
          this.handleRoundEnd(attacker, 'K.O.!');
        }
      }
    }
  }

  handleRoundEnd(winner, reasonText) {
    if (this.gamePhase !== 'fighting') return;
    this.gamePhase = 'roundOver';
    this.sound.playGong();

    if (winner) {
      if (winner.id === 1) this.p1Wins++;
      else this.p2Wins++;
      this.updateRoundOrbs();
      this.showBanner(reasonText, `${winner.name} WINS ROUND ${this.roundNumber}`);
    } else {
      this.showBanner('TIME OVER', 'DRAW ROUND');
    }

    setTimeout(() => {
      if (this.p1Wins >= 2 || this.p2Wins >= 2) {
        this.gamePhase = 'matchOver';
        const champion = this.p1Wins >= 2 ? this.p1 : this.p2;
        champion.state = 'victory';
        champion.activeAttack = null;
        champion.stateTimer = 0;
        champion.vx = 0;
        champion.playGLBState('victory', true);
        this.showBanner(`${champion.name} VICTORY`, 'GRAND DOJO CHAMPION');
        this.updateMatchStatsSummary();
        document.getElementById('match-over-actions').classList.remove('hidden');
      } else {
        this.roundNumber++;
        this.beginRound();
      }
    }, 2400);
  }

  updateMatchStatsSummary() {
    const summary = document.getElementById('match-stats-summary');
    const format = (fighter) => (
      `${fighter.name}: ${fighter.matchStats.totalDamage} damage · `
      + `${fighter.matchStats.totalComboHits} hits · `
      + `${fighter.matchStats.totalCombos} combos · `
      + `${fighter.matchStats.specialsUsed} specials`
    );
    summary.textContent = `${format(this.p1)}  |  ${format(this.p2)}`;
  }

  updateRoundOrbs() {
    const p1Orbs = document.getElementById('p1-round-orbs').children;
    const p2Orbs = document.getElementById('p2-round-orbs').children;

    for (let i = 0; i < 2; i++) {
      p1Orbs[i].className = i < this.p1Wins
        ? 'w-3.5 h-3.5 rounded-full bg-amber-400 shadow-[0_0_10px_#fbbf24] border border-white'
        : 'w-3 h-3 rounded-full border border-amber-400/70 bg-slate-900/80';

      p2Orbs[i].className = i < this.p2Wins
        ? 'w-3.5 h-3.5 rounded-full bg-rose-500 shadow-[0_0_10px_#f43f5e] border border-white'
        : 'w-3 h-3 rounded-full border border-rose-400/70 bg-slate-900/80';
    }
  }

  updateHUD() {
    const p1Pct = (this.p1.hp / this.p1.maxHp) * 100;
    const p2Pct = (this.p2.hp / this.p2.maxHp) * 100;
    const hud = this.hudElements;

    hud.p1HpFill.style.width = `${p1Pct}%`;
    hud.p1HpTrail.style.width = `${p1Pct}%`;
    hud.p2HpFill.style.width = `${p2Pct}%`;
    hud.p2HpTrail.style.width = `${p2Pct}%`;

    const s1 = Math.floor(this.p1.superMeter);
    const s2 = Math.floor(this.p2.superMeter);
    hud.p1SuperFill.style.width = `${s1}%`;
    hud.p1SuperLabel.textContent = s1 >= 50 ? `${s1}% [SPECIAL READY]` : `${s1}%`;
    hud.p1SuperWrap.classList.toggle('super-ready-glow', s1 >= 50);

    hud.p2SuperFill.style.width = `${s2}%`;
    hud.p2SuperLabel.textContent = s2 >= 50 ? `[SPECIAL READY] ${s2}%` : `${s2}%`;
    hud.p2SuperWrap.classList.toggle('super-ready-glow', s2 >= 50);

    const c1Box = hud.p1ComboBox;
    if (this.p1.comboCount >= 2) {
      c1Box.style.opacity = '1';
      hud.p1ComboCount.textContent = this.p1.comboCount;
      hud.p1ComboDmg.textContent = `${this.p1.comboDamage} DAMAGE · ${this.p1.activeAttack?.name || 'COMBO'}`;
    } else {
      c1Box.style.opacity = '0';
    }

    const c2Box = hud.p2ComboBox;
    if (this.p2.comboCount >= 2) {
      c2Box.style.opacity = '1';
      hud.p2ComboCount.textContent = this.p2.comboCount;
      hud.p2ComboDmg.textContent = `${this.p2.comboDamage} DAMAGE · ${this.p2.activeAttack?.name || 'COMBO'}`;
    } else {
      c2Box.style.opacity = '0';
    }
  }

  updateCamera(dt, elapsed) {
    const portraitFactor = THREE.MathUtils.clamp((0.9 - this.camera.aspect) / 0.45, 0, 1);
    const targetFov = THREE.MathUtils.lerp(43, 58, portraitFactor);
    const nextFov = THREE.MathUtils.lerp(this.camera.fov, targetFov, Math.min(1, dt * 4));
    if (Math.abs(nextFov - this.camera.fov) > 0.01) {
      this.camera.fov = nextFov;
      this.camera.updateProjectionMatrix();
    }
    const portraitDistanceScale = 1 + portraitFactor * 0.75;

    if (this.gamePhase === 'menu') {
      const angle = Math.sin(elapsed * 0.28) * 0.42;
      this.camera.position.x = Math.sin(angle) * 6.4 * portraitDistanceScale;
      this.camera.position.z = Math.cos(angle) * 7.2 * portraitDistanceScale;
      this.camera.position.y = 2.25;
      this.camera.lookAt(0, 1.15, 0);
      return;
    }

    const pair = this.cinematicTimer > 0 ? this.cinematicPair : null;
    const leftFighter = pair ? pair[0] : this.p1;
    const rightFighter = pair ? pair[1] : this.p2;
    const midX = (leftFighter.x + rightFighter.x) * 0.5;
    const midY = Math.max(leftFighter.y, rightFighter.y) * 0.4 + 1.2;
    const separation = Math.abs(this.p1.x - this.p2.x);
    const baseTargetZ = pair
      ? THREE.MathUtils.clamp(5.2 + separation * 0.36, 5.4, 8.2)
      : THREE.MathUtils.clamp(5.6 + separation * 0.6, 6.0, 11.4);
    const targetZ = baseTargetZ * portraitDistanceScale;

    this.camera.position.x = THREE.MathUtils.lerp(this.camera.position.x, midX, dt * (pair ? 9 : 7));
    this.camera.position.y = THREE.MathUtils.lerp(this.camera.position.y, midY + (pair ? 1.35 : 1.0), dt * 6);
    this.camera.position.z = THREE.MathUtils.lerp(this.camera.position.z, targetZ, dt * (pair ? 7 : 5));

    if (this.cameraShake > 0) {
      this.camera.position.x += (Math.random() - 0.5) * this.cameraShake;
      this.camera.position.y += (Math.random() - 0.5) * this.cameraShake;
      this.cameraShake = Math.max(0, this.cameraShake - dt * 1.8);
    }

    this.camera.lookAt(midX, midY, 0);
  }

  animate() {
    requestAnimationFrame(this.animate);
    const rawDt = Math.min(this.clock.getDelta(), 0.05);
    if (document.hidden) return;
    const elapsed = this.clock.getElapsedTime();
    if (this.ultiSystem && this.ultiSystem.update(rawDt, elapsed)) return;
    this.cinematicTimer = Math.max(0, this.cinematicTimer - rawDt);
    if (this.cinematicTimer === 0) this.cinematicPair = null;
    this.slowMotionTimer = Math.max(0, this.slowMotionTimer - rawDt);
    if (this.slowMotionTimer === 0) this.slowMotionScale = 1;
    const dt = rawDt * (this.slowMotionTimer > 0 ? this.slowMotionScale : 1);

    // Update Live FPS Meter
    this.fpsFrames++;
    const now = performance.now();
    if (now - this.fpsLastTime >= 500) {
      this.currentFPS = Math.round((this.fpsFrames * 1000) / (now - this.fpsLastTime));
      this.fpsFrames = 0;
      this.fpsLastTime = now;
      const fpsEl = document.getElementById('fps-indicator');
      if (fpsEl) {
        fpsEl.textContent = `${this.currentFPS} FPS`;
        fpsEl.className = this.currentFPS >= 50 ? 'text-emerald-400 font-semibold' : 'text-amber-400 font-semibold';
      }
    }

    if (this.gamePhase !== 'paused') this.dojo.update(elapsed);

    if (this.hitstopTimer > 0) {
      this.hitstopTimer -= rawDt;
      this.vfx.update(rawDt * 0.3);
      this.updateCamera(rawDt, elapsed);
      this.renderer.render(this.scene, this.camera);
      return;
    }

    if (this.gamePhase === 'fighting') {
      this.timerAccumulator += dt;
      if (this.timerAccumulator >= 1.0) {
        this.timerAccumulator -= 1.0;
        this.roundTimer = Math.max(0, this.roundTimer - 1);
        document.getElementById('hud-timer').textContent = String(this.roundTimer).padStart(2, '0');
        if (this.roundTimer === 0) {
          const winner = this.p1.hp > this.p2.hp ? this.p1 : this.p2.hp > this.p1.hp ? this.p2 : null;
          this.handleRoundEnd(winner, 'TIME OVER');
        }
      }

      const p1Input = {
        left: Boolean(this.keys['KeyA'] || this.touchInput.left),
        right: Boolean(this.keys['KeyD'] || this.touchInput.right),
        block: Boolean(this.keys['KeyS'] || this.touchInput.down)
      };
      if (this.keys['KeyW'] || this.touchInput.up) this.p1.jump();

      let p2Input;
      if (this.gameMode === 'ai') {
        p2Input = this.ai.think(dt, this.p2, this.p1, (fighter, type) => {
          if (type === 'punch') this.onPunchStarted(fighter);
          if (type === 'special') {
            this.sound.playSpecial();
            this.vfx.spawnSpecialAura(fighter);
            const fireColors = fighter.characterKey === 'player1'
              ? [0xff5a12, 0xffa52f, 0xfff2ba]
              : [0xd92d16, 0xff6a1a, 0xffd58a];
            this.vfx.spawnFireStream(fighter, this.p1, fireColors);
            if (fighter.activeAttack?.cinematic) {
              this.startCinematic(fighter, this.p1, fighter.activeAttack, false);
            }
          }
        });
      } else {
        p2Input = {
          left: Boolean(this.keys['ArrowLeft']),
          right: Boolean(this.keys['ArrowRight']),
          block: Boolean(this.keys['ArrowDown'])
        };
        if (this.keys['ArrowUp']) this.p2.jump();
      }

      this.p1.update(dt, this.p2.x, p1Input, this.arenaLimit, elapsed);
      this.p2.update(dt, this.p1.x, p2Input, this.arenaLimit, elapsed);
      this.flushDelayedPunchEffects(this.p1);
      this.flushDelayedPunchEffects(this.p2);

      this.processAttackCollisions(this.p1, this.p2);
      this.processAttackCollisions(this.p2, this.p1);
      this.hudUpdateAccumulator += dt;
      if (this.hudUpdateAccumulator >= 1 / 12) {
        this.hudUpdateAccumulator = 0;
        this.updateHUD();
      }
    } else if (this.gamePhase !== 'paused') {
      const neutral = { left: false, right: false, block: false };
      this.p1.update(dt, this.p2.x, neutral, this.arenaLimit, elapsed);
      this.p2.update(dt, this.p1.x, neutral, this.arenaLimit, elapsed);
    }

    if (this.gamePhase === 'paused') {
      this.pausedRenderAccumulator += rawDt;
      if (this.pausedRenderAccumulator < 1 / 12) return;
      this.pausedRenderAccumulator = 0;
      this.renderer.render(this.scene, this.camera);
      return;
    }

    this.vfx.update(dt);
    this.updateCamera(rawDt, elapsed);
    this.shadowRenderFrame++;
    const shadowInterval = this.graphicsQuality === 'LOW' ? 4 : 2;
    if (this.shadowRenderFrame % shadowInterval === 0) {
      this.renderer.shadowMap.needsUpdate = true;
    }
    this.renderer.render(this.scene, this.camera);
  }

  bindEvents() {
    document.querySelectorAll('[data-roster-select]').forEach((button) => {
      button.addEventListener('click', () => {
        this.selectRosterCharacter(button.dataset.rosterSlot, button.dataset.characterId);
      });
    });

    window.addEventListener('resize', () => {
      if (this.resizeFrame) cancelAnimationFrame(this.resizeFrame);
      this.resizeFrame = requestAnimationFrame(() => {
        this.camera.aspect = window.innerWidth / window.innerHeight;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.resizeFrame = null;
      });
    });

    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        this.keys = {};
        this.touchInput = { left: false, right: false, up: false, down: false };
      }
      this.clock?.getDelta();
    });

    window.addEventListener('keydown', (e) => {
      if (document.activeElement && document.activeElement.tagName === 'INPUT') return;
      if (e.repeat) return;

      if (e.code === 'Escape' || e.code === 'KeyP') {
        if (this.gamePhase === 'fighting') this.pauseGame();
        else if (this.gamePhase === 'paused') this.resumeGame();
        return;
      }

      this.keys[e.code] = true;
      if (this.gamePhase !== 'fighting') return;

      if (e.code === 'KeyF') {
        if (this.p1.startAttack('punch')) this.onPunchStarted(this.p1);
      } else if (e.code === 'KeyG') {
        this.p1.startAttack('kick');
      } else if (e.code === 'KeyH') {
        this.startSpecial(this.p1, this.p2);
      } else if (e.code === 'KeyR') {
        const dir = this.keys['KeyA'] ? -1 : this.keys['KeyD'] ? 1 : this.p1.facing;
        if (this.p1.startDash(dir)) this.sound.playWhoosh(420);
        } else if (e.code === ULTI_CUSTOM_CONFIG.triggerKey) {
        this.ultiSystem.tryTrigger(this.p1, this.p2);
      }

      if (this.gameMode === '2p') {
        if (e.code === 'KeyJ') {
          if (this.p2.startAttack('punch')) this.onPunchStarted(this.p2);
        } else if (e.code === 'KeyK') {
          this.p2.startAttack('kick');
        } else if (e.code === 'KeyL') {
          this.startSpecial(this.p2, this.p1);
        } else if (e.code === 'KeyU') {
          const dir = this.keys['ArrowLeft'] ? -1 : this.keys['ArrowRight'] ? 1 : this.p2.facing;
          if (this.p2.startDash(dir)) this.sound.playWhoosh(420);
        }
      }
    });

    window.addEventListener('keyup', (e) => {
      this.keys[e.code] = false;
    });
  }
}

const game = new EternalFightGame();
window.game = game;

function showToast(msg) {
  const box = document.getElementById('toast-box');
  document.getElementById('toast-text').textContent = msg;
  box.style.opacity = '1';
  clearTimeout(window._toastTimer);
  window._toastTimer = setTimeout(() => {
    box.style.opacity = '0';
  }, 2600);
}

// Graphics Quality Preset Buttons
document.querySelectorAll('.gfx-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    const preset = btn.getAttribute('data-gfx');
    game.setGraphicsQuality(preset);
    showToast(`Graphics Preset set to ${preset}`);
  });
});

// Main Menu & Match Controls
document.getElementById('btn-mode-ai').addEventListener('click', () => game.startMatch('ai'));
document.getElementById('btn-mode-2p').addEventListener('click', () => game.startMatch('2p'));
document.getElementById('btn-rematch').addEventListener('click', () => game.startMatch(game.gameMode));
document.getElementById('btn-character-selection').addEventListener('click', () => game.returnToMenu());

document.getElementById('btn-audio-toggle').addEventListener('click', () => {
  const isMuted = game.sound.toggleMute();
  document.getElementById('audio-icon').className = isMuted
    ? 'fa-solid fa-volume-xmark text-rose-400'
    : 'fa-solid fa-volume-high text-amber-400';
  document.getElementById('audio-label').textContent = isMuted ? 'MUTED' : 'SFX ON';
});

// Mobile / Touch Controls
document.querySelectorAll('[data-touch]').forEach((btn) => {
  const action = btn.getAttribute('data-touch');
  const press = (e) => {
    e.preventDefault();
    if (game.ultiSystem?.isActive) {
      Object.keys(game.touchInput).forEach((k) => { game.touchInput[k] = false; });
      return;
    }
    if (action in game.touchInput) {
      game.touchInput[action] = true;
    } else if (game.gamePhase === 'fighting') {
      if (action === 'punch' && game.p1.startAttack('punch')) game.onPunchStarted(game.p1);
      if (action === 'kick') game.p1.startAttack('kick');
      if (action === 'dash' && game.p1.startDash(game.p1.facing)) game.sound.playWhoosh(420);
      if (action === 'special') game.startSpecial(game.p1, game.p2);
    }
  };
  const release = (e) => {
    e.preventDefault();
    if (action in game.touchInput) game.touchInput[action] = false;
  };
  btn.addEventListener('touchstart', press, { passive: false });
  btn.addEventListener('touchend', release, { passive: false });
  btn.addEventListener('mousedown', press);
  btn.addEventListener('mouseup', release);
  btn.addEventListener('mouseleave', release);
  btn.addEventListener('pointerdown', press);
  btn.addEventListener('pointerup', release);
});

document.getElementById('btn-pause-toggle').addEventListener('click', () => game.pauseGame());
document.getElementById('btn-pause-resume').addEventListener('click', () => game.resumeGame());
document.getElementById('btn-pause-rematch').addEventListener('click', () => {
  document.getElementById('pause-overlay').classList.add('hidden');
  game.startMatch(game.gameMode);
});
document.getElementById('btn-pause-exit').addEventListener('click', () => game.exitGame());
document.getElementById('btn-exit-game').addEventListener('click', () => game.exitGame());