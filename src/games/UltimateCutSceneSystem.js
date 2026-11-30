import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

// =========================================================================
// PUSAT KUSTOMISASI ULTI CUTSCENE (UBAH SETTING & FILE ANIMASI DI SINI)
// =========================================================================
export const ULTI_CUSTOM_CONFIG = {
  requiredSuper: 100,           // Energi Super yang dibutuhkan (100 = bar penuh)
  triggerKey: 'KeyT',           // Tombol keyboard khusus Ulti
  triggerOnFullSpecial: true,   // true = tekan SPECIAL (H / L / Touch) saat 100% langsung masuk Ulti

  characters: {
    player1: {
      moveName: 'Knee Jabs',
      animUrl: '/ulti-boy.glb',
      duration: 3.6,
      damage: 420,
      hitTimeRatio: 0.78,
      multiHitRatios: [0.28, 0.45, 0.62],
      idealDistance: 0.92,
      slowMoIntro: 0.45,
      accentColor: '#fbbf24',
      fireColors: [0xff6818, 0xffa52f, 0xffffcc],
    },
    player2: {
      moveName: 'TITAN OBLITERATION',
      animUrl: '/ulti-titan.glb',
      duration: 3.8,
      damage: 450,
      hitTimeRatio: 0.75,
      multiHitRatios: [0.30, 0.55],
      idealDistance: 1.15,
      slowMoIntro: 0.45,
      accentColor: '#f43f5e',
      fireColors: [0xd92d16, 0xff7222, 0xffffd0],
    },
    warming: {
      moveName: 'WARMING FURY',
      animUrl: '/ulti-warming.glb',
      duration: 3.8,
      damage: 450,
      hitTimeRatio: 0.75,
      multiHitRatios: [0.28, 0.52],
      idealDistance: 0.95,
      slowMoIntro: 0.45,
      accentColor: '#f43f5e',
      fireColors: [0xd92d16, 0xff7222, 0xffffd0],
    },
    quad: {
      moveName: 'QUAD OVERDRIVE',
      animUrl: '/ulti-quad.glb',
      duration: 3.6,
      damage: 430,
      hitTimeRatio: 0.75,
      multiHitRatios: [0.28, 0.52],
      idealDistance: 0.95,
      slowMoIntro: 0.45,
      accentColor: '#38bdf8',
      fireColors: [0xff5a12, 0xffa52f, 0xfff2ba],
    },
    uppercut: {
      moveName: 'SKY UPPERCUT',
      animUrl: '/ulti-uppercut.glb',
      duration: 3.4,
      damage: 420,
      hitTimeRatio: 0.75,
      multiHitRatios: [0.30, 0.55],
      idealDistance: 0.95,
      slowMoIntro: 0.45,
      accentColor: '#fbbf24',
      fireColors: [0xff6818, 0xffa52f, 0xffffcc],
    },
    fist: {
      moveName: 'IRON FIST',
      animUrl: '/ulti-fist.glb',
      duration: 3.4,
      damage: 420,
      hitTimeRatio: 0.75,
      multiHitRatios: [0.30, 0.55],
      idealDistance: 0.95,
      slowMoIntro: 0.45,
      accentColor: '#fbbf24',
      fireColors: [0xff6818, 0xffa52f, 0xffffcc],
    },
    kick: {
      moveName: 'CYCLONE KICK',
      animUrl: '/ulti-kick.glb',
      duration: 3.4,
      damage: 420,
      hitTimeRatio: 0.75,
      multiHitRatios: [0.30, 0.55],
      idealDistance: 0.95,
      slowMoIntro: 0.45,
      accentColor: '#f43f5e',
      fireColors: [0xd92d16, 0xff7222, 0xffffd0],
    },
    default: {
      moveName: 'ETERNAL FINISHER',
      animUrl: '/ulti-boy.glb',
      duration: 3.4,
      damage: 400,
      hitTimeRatio: 0.70,
      multiHitRatios: [0.30, 0.55],
      idealDistance: 0.95,
      slowMoIntro: 0.45,
      accentColor: '#38bdf8',
      fireColors: [0xff5a12, 0xffa52f, 0xfff2ba],
    },
  },
};

export class UltimateCutsceneSystem {
  constructor(game) {
    this.game = game;
    this.isActive = false;
    this.timer = 0;
    this.activeConfig = null;
    this.attacker = null;
    this.defender = null;
    this.damageApplied = false;
    this.triggeredMultiHits = new Set();

    this.clipCache = new Map();
    this.activeAction = null;
    this.activeMixer = null;
    this.gltfLoader = new GLTFLoader();

    this._createCinematicOverlayUI();
    this.preloadConfiguredAnimations();
  }

  _createCinematicOverlayUI() {
    if (document.getElementById('ulti-cutscene-overlay')) return;

    const wrapper = document.createElement('div');
    wrapper.id = 'ulti-cutscene-overlay';
    wrapper.style.cssText = `
      position: fixed; inset: 0; pointer-events: none; z-index: 45;
      display: none; flex-direction: column; justify-content: space-between;
    `;

    wrapper.innerHTML = `
      <div id="ulti-bar-top" style="
        height: 11vh; background: linear-gradient(to bottom, #000000 70%, transparent);
        transform: translateY(-100%); transition: transform 0.28s ease-out;
      "></div>
      <div id="ulti-title-box" style="
        text-align: center; opacity: 0; transform: scale(0.85);
        transition: all 0.25s cubic-bezier(0.16, 1, 0.3, 1);
        text-shadow: 0 4px 24px rgba(0,0,0,0.95);
      ">
        <div style="font-size: 0.85rem; letter-spacing: 0.35em; color: #e2e8f0; font-weight: 800;">
          ULTIMATE ART
        </div>
        <div id="ulti-move-title" style="
          font-size: clamp(1.6rem, 4vw, 3rem); font-weight: 900; letter-spacing: 0.08em;
          color: #fbbf24; font-style: italic;
        "></div>
      </div>
      <div id="ulti-bar-bottom" style="
        height: 11vh; background: linear-gradient(to top, #000000 70%, transparent);
        transform: translateY(100%); transition: transform 0.28s ease-out;
      "></div>
    `;
    document.body.appendChild(wrapper);
  }

  _toggleOverlay(show, title = '', color = '#fbbf24') {
    const overlay = document.getElementById('ulti-cutscene-overlay');
    const topBar = document.getElementById('ulti-bar-top');
    const botBar = document.getElementById('ulti-bar-bottom');
    const titleBox = document.getElementById('ulti-title-box');
    const titleText = document.getElementById('ulti-move-title');
    if (!overlay) return;

    if (show) {
      titleText.textContent = title;
      titleText.style.color = color;
      overlay.style.display = 'flex';
      requestAnimationFrame(() => {
        topBar.style.transform = 'translateY(0)';
        botBar.style.transform = 'translateY(0)';
        titleBox.style.opacity = '1';
        titleBox.style.transform = 'scale(1)';
      });
    } else {
      topBar.style.transform = 'translateY(-100%)';
      botBar.style.transform = 'translateY(100%)';
      titleBox.style.opacity = '0';
      titleBox.style.transform = 'scale(0.85)';
      setTimeout(() => {
        if (!this.isActive) overlay.style.display = 'none';
      }, 280);
    }
  }

  async preloadConfiguredAnimations() {
    for (const cfg of Object.values(ULTI_CUSTOM_CONFIG.characters)) {
      if (!cfg.animUrl || this.clipCache.has(cfg.animUrl)) continue;
      this._loadAnimationClip(cfg.animUrl).catch((err) => {
        console.warn(`[UltiSystem] Gagal preload ${cfg.animUrl}:`, err?.message || err);
      });
    }
  }

  _loadAnimationClip(url) {
    if (this.clipCache.has(url)) return Promise.resolve(this.clipCache.get(url));

    return new Promise((resolve, reject) => {
      this.gltfLoader.load(
        url,
        (gltf) => {
          const clip = gltf.animations?.[0] || null;
          if (clip) {
            clip.tracks = clip.tracks.filter(
              (track) => !track.name.endsWith('.position') && !track.name.endsWith('.scale')
            );
            this.clipCache.set(url, clip);
            resolve(clip);
          } else {
            reject(new Error(`Tidak ada klip animasi di ${url}`));
          }
        },
        undefined,
        (err) => reject(err)
      );
    });
  }

  _retargetClipToFighter(clip, fighter) {
    const clonedClip = clip.clone();
    const targetBones = [];
    const root = fighter.modelData?.modelRoot || fighter.modelWrapper || fighter.group;
    root?.traverse((obj) => {
      if (obj.isBone) targetBones.push(obj.name);
    });

    const exactSet = new Set(targetBones);
    const cleanKey = (name) => name
      .replace(/^.*\|/, '')
      .replace(/^mixamorig:?/i, '')
      .replace(/[^a-zA-Z0-9]/g, '')
      .toLowerCase();

    const normalizedMap = new Map();
    for (const bName of targetBones) {
      normalizedMap.set(cleanKey(bName), bName);
    }

    let matchedTracks = 0;
    clonedClip.tracks = clonedClip.tracks
      .filter((track) => !track.name.endsWith('.position') && !track.name.endsWith('.scale'))
      .map((track) => {
        const dotIdx = track.name.indexOf('.');
        if (dotIdx === -1) return track;

        const rawBone = track.name.slice(0, dotIdx);
        const prop = track.name.slice(dotIdx);

        if (exactSet.has(rawBone)) {
          matchedTracks++;
          return track;
        }

        const foundTarget = normalizedMap.get(cleanKey(rawBone));
        if (foundTarget) {
          track.name = `${foundTarget}${prop}`;
          matchedTracks++;
        }
        return track;
      });

    console.log(
      `[UltiSystem] Karakter "${fighter.characterKey}" | Tulang model: ${targetBones.length} | Cocok: ${matchedTracks}/${clonedClip.tracks.length}`,
      targetBones.slice(0, 5)
    );
    return { clip: clonedClip, matchedTracks };
  }

  canTrigger(attacker) {
    if (this.isActive || this.game.gamePhase !== 'fighting') return false;
    if (attacker.superMeter < ULTI_CUSTOM_CONFIG.requiredSuper) return false;
    if (['ko', 'knockdown', 'getup', 'hitstun'].includes(attacker.state)) return false;
    return true;
  }

  async tryTrigger(attacker, defender) {
    if (!this.canTrigger(attacker)) return false;

    const cfg = ULTI_CUSTOM_CONFIG.characters[attacker.characterKey]
      || ULTI_CUSTOM_CONFIG.characters.default;

    attacker.superMeter = Math.max(0, attacker.superMeter - ULTI_CUSTOM_CONFIG.requiredSuper);
    attacker.matchStats.specialsUsed += 1;

    this.isActive = true;
    this.timer = 0;
    this.damageApplied = false;
    this.triggeredMultiHits.clear();
    this.activeConfig = cfg;
    this.attacker = attacker;
    this.defender = defender;

    attacker.state = 'attack';
    attacker.activeAttack = null;
    attacker.vx = 0;
    attacker.vy = 0;
    attacker.y = 0;
    attacker.grounded = true;
    attacker.facing = defender.x >= attacker.x ? 1 : -1;

    const targetX = THREE.MathUtils.clamp(
      defender.x - attacker.facing * cfg.idealDistance,
      -this.game.arenaLimit,
      this.game.arenaLimit
    );
    attacker.x = targetX;
    attacker.group.position.set(attacker.x, 0, 0);

    defender.vx = 0;
    defender.vy = 0;
    defender.y = 0;
    defender.grounded = true;
    defender.facing = -attacker.facing;
    defender.state = 'hitstun';
    defender.stateTimer = cfg.duration;
    defender.playGLBState('hit', true);

    this.game.sound.playSpecial();
    this.game.vfx.spawnSpecialAura(attacker);
    this._toggleOverlay(true, cfg.moveName, cfg.accentColor);

    // Ambil mixer bawaan, atau buat mixer baru langsung pada root model jika karakter belum punya mixer
    const root = attacker.modelData?.modelRoot || attacker.modelWrapper || attacker.group;
    let mixer = attacker.modelData?.mixer;
    if (!mixer && root) {
      mixer = new THREE.AnimationMixer(root);
      if (attacker.modelData) attacker.modelData.mixer = mixer;
    }
    this.activeMixer = mixer;

    let clip = this.clipCache.get(cfg.animUrl);
    if (!clip && cfg.animUrl) {
      try {
        clip = await this._loadAnimationClip(cfg.animUrl);
      } catch (err) {
        console.warn('[UltiSystem] Gagal memuat file animasi:', cfg.animUrl, err);
        clip = null;
      }
    }

    if (mixer && clip) {
      const { clip: retargetedClip, matchedTracks } = this._retargetClipToFighter(clip, attacker);
      console.log('[UltiSystem] Memutar animasi:', cfg.animUrl, 'Cocok:', matchedTracks);

      mixer.stopAllAction();
      this.activeAction = mixer.clipAction(retargetedClip);
      this.activeAction.reset();
      this.activeAction.setEffectiveWeight(1);
      this.activeAction.setEffectiveTimeScale(1);
      this.activeAction.setLoop(THREE.LoopOnce);
      this.activeAction.clampWhenFinished = true;
      this.activeAction.play();
    } else {
      console.warn('[UltiSystem] Mixer/Klip kosong -> mixer:', Boolean(mixer), 'clip:', Boolean(clip));
      attacker.playGLBState('special', true);
    }

    return true;
  }

  update(rawDt, elapsed) {
    if (!this.isActive) return false;

    const cfg = this.activeConfig;
    const progress = THREE.MathUtils.clamp(this.timer / cfg.duration, 0, 1);

    const timeScale = this.timer < 0.8 ? cfg.slowMoIntro : 1.0;
    const dt = rawDt * timeScale;
    this.timer += rawDt;

    if (this.activeMixer) {
      this.activeMixer.update(dt);
    } else if (this.attacker.modelData?.mixer) {
      this.attacker.modelData.mixer.update(dt);
    }
    if (this.defender.modelData?.mixer) {
      this.defender.modelData.mixer.update(dt);
    }

    const atkYaw = this.attacker.facing === 1 ? Math.PI / 2 : -Math.PI / 2;
    this.attacker.modelWrapper.rotation.y = atkYaw + this.attacker.userYawOffset;
    const defYaw = this.defender.facing === 1 ? Math.PI / 2 : -Math.PI / 2;
    this.defender.modelWrapper.rotation.y = defYaw + this.defender.userYawOffset;

    const multiHits = cfg.multiHitRatios || [];
    multiHits.forEach((ratio, idx) => {
      if (!this.triggeredMultiHits.has(idx) && progress >= ratio) {
        this.triggeredMultiHits.add(idx);
        const contactPos = new THREE.Vector3(
          this.defender.x - this.attacker.facing * 0.25,
          1.2,
          0.3
        );
        this.game.sound.playHit(false);
        this.game.vfx.spawnHitSparks(contactPos, 0xf5d77f, 14);
        this.game.cameraShake = 0.22;

        const pushStep = this.attacker.facing * 0.14;
        this.defender.x = THREE.MathUtils.clamp(
          this.defender.x + pushStep,
          -this.game.arenaLimit,
          this.game.arenaLimit
        );
        this.attacker.x = THREE.MathUtils.clamp(
          this.defender.x - this.attacker.facing * cfg.idealDistance,
          -this.game.arenaLimit,
          this.game.arenaLimit
        );
        this.defender.group.position.x = this.defender.x;
        this.attacker.group.position.x = this.attacker.x;
        this.defender.playGLBState('hit', true);
      }
    });

    if (!this.damageApplied && progress >= cfg.hitTimeRatio) {
      this.damageApplied = true;
      this._triggerClimaxImpact();
    }

    this._updateCinematicCamera(rawDt, progress);

    this.game.dojo.update(elapsed);
    this.game.vfx.update(dt);
    this.game.updateHUD();
    this.game.renderer.render(this.game.scene, this.game.camera);

    if (this.timer >= cfg.duration) {
      this._finishCutscene();
    }

    return true;
  }

  _triggerClimaxImpact() {
    const cfg = this.activeConfig;
    const impactPos = new THREE.Vector3(this.defender.x, 1.3, 0.35);

    this.game.sound.playHit(true);
    this.game.vfx.spawnFireImpact(impactPos, cfg.fireColors, 1.85);
    this.game.vfx.spawnBurningEffect(this.defender, cfg.fireColors);
    this.game.vfx.spawnShockwave(impactPos, 0xfbbf24);
    this.game.vfx.spawnHitSparks(impactPos, 0xf5d77f, 32);
    this.game.cameraShake = 0.65;

    const finalDamage = cfg.damage;
    this.defender.hp = Math.max(0, this.defender.hp - finalDamage);
    this.attacker.comboCount += 1;
    this.attacker.comboDamage += finalDamage;
    this.attacker.comboResetTimer = 2.0;
    this.attacker.matchStats.totalDamage += finalDamage;
    this.attacker.matchStats.totalComboHits += 1;
    this.defender.playGLBState('hit', true);
  }

  _updateCinematicCamera(dt, progress) {
    const cam = this.game.camera;
    const atk = this.attacker;
    const def = this.defender;
    const dir = atk.facing;

    const targetPos = new THREE.Vector3();
    const lookTarget = new THREE.Vector3();

    if (progress < 0.25) {
      targetPos.set(atk.x + dir * 1.4, 1.65, 2.6);
      lookTarget.set(atk.x, 1.45, 0);
    } else if (progress < 0.72) {
      const orbitAngle = (progress - 0.25) * 1.4;
      const midX = (atk.x + def.x) * 0.5;
      targetPos.set(
        midX + Math.sin(orbitAngle) * 2.2 * dir,
        1.15,
        3.6
      );
      lookTarget.set(midX, 1.25, 0);
    } else {
      const midX = (atk.x + def.x) * 0.5;
      targetPos.set(midX, 1.9, 5.4);
      lookTarget.set(def.x, 1.2, 0);
    }

    cam.position.lerp(targetPos, Math.min(1, dt * 8));

    if (this.game.cameraShake > 0) {
      cam.position.x += (Math.random() - 0.5) * this.game.cameraShake;
      cam.position.y += (Math.random() - 0.5) * this.game.cameraShake;
      this.game.cameraShake = Math.max(0, this.game.cameraShake - dt * 1.6);
    }

    cam.lookAt(lookTarget);
  }

  _finishCutscene() {
    this.isActive = false;
    this._toggleOverlay(false);

    if (this.activeAction) {
      this.activeAction.stop();
      this.activeAction = null;
    }
    this.activeMixer = null;

    this.attacker.state = 'idle';
    this.attacker.playGLBState('idle', true);

    if (this.defender.hp <= 0) {
      this.defender.state = 'ko';
      this.defender.stateTimer = 999;
      this.defender.playGLBState('ko', true);
      this.game.handleRoundEnd(this.attacker, 'BRUTALITY K.O.!');
    } else {
      this.defender.vx = this.attacker.facing * 12.0;
      this.defender.state = 'knockdown';
      this.defender.stateTimer = 0.35;
      this.defender.playGLBState('hit', true);
    }

    this.attacker = null;
    this.defender = null;
  }
}