import * as THREE from "three";
import { DRACOLoader } from "three/addons/loaders/DRACOLoader.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { clone as cloneSkinnedModel } from "three/addons/utils/SkeletonUtils.js";
import { ANIMATION_CONFIG } from "../config/animation.config.js";

const normalizeClipName = (name) =>
  name.toLowerCase().replace(/[^a-z0-9]/g, "");
const poseBoneKeys = [
  "hips",
  "spine",
  "neck",
  "head",
  "leftShoulder",
  "leftUpperArm",
  "leftForeArm",
  "leftUpLeg",
  "leftLeg",
  "leftFoot",
  "leftToe",
  "rightShoulder",
  "rightUpperArm",
  "rightForeArm",
  "rightUpLeg",
  "rightLeg",
  "rightFoot",
  "rightToe",
];

export class CharacterLoader {
  constructor(maxAnisotropy = 8) {
    this.maxAnisotropy = maxAnisotropy;
    this.gltfLoader = new GLTFLoader();
    this.dracoLoader = new DRACOLoader();
    this.dracoLoader.setDecoderPath(
      "https://www.gstatic.com/draco/versioned/decoders/1.5.6/",
    );
    this.gltfLoader.setDRACOLoader(this.dracoLoader);
    this.modelCache = new Map();
  }

  setMaxAnisotropy(value) {
    this.maxAnisotropy = value;
  }

  loadGLTF(url, onProgress) {
    if (!this.modelCache.has(url)) {
      const request = this.gltfLoader
        .loadAsync(url, onProgress)
        .catch((error) => {
          this.modelCache.delete(url);
          const detail = error instanceof Error ? error.message : String(error);
          throw new Error(
            `Unable to load character model "${url}": ${detail}`,
            { cause: error },
          );
        });
      this.modelCache.set(url, request);
    } else {
      onProgress?.({ loaded: 1, total: 1, lengthComputable: true });
    }
    return this.modelCache.get(url);
  }

  async loadCharacter(config, options = {}) {
    this.validateConfig(config);
    const gltf = await this.loadGLTF(config.model, options.onProgress);
    const model = cloneSkinnedModel(gltf.scene);
    model.updateMatrixWorld(true);

    const originalBounds = new THREE.Box3().setFromObject(model);
    const originalSize = originalBounds.getSize(new THREE.Vector3());
    if (!Number.isFinite(originalSize.y) || originalSize.y <= 0) {
      throw new Error(
        `Character model "${config.model}" has no measurable height.`,
      );
    }

    const baseHeight =
      Number.isFinite(config.height) && config.height > 0 ? config.height : 1.8;
    const s = (baseHeight * 1.2) / originalSize.y;
    model.scale.set(s * 0.96, s * 1.12, s * 0.96);

    const normalizedBounds = new THREE.Box3().setFromObject(model);
    const center = normalizedBounds.getCenter(new THREE.Vector3());
    model.position.set(-center.x, -normalizedBounds.min.y, -center.z);

    const modelRoot = new THREE.Group();
    modelRoot.add(model);
    const groundOffset = Number.isFinite(config.groundOffset)
      ? config.groundOffset
      : 0;
    modelRoot.position.y = groundOffset;

    const humanoid = this.detectHumanoid(model);
    this.applyConfiguredPoses(
      model,
      gltf.animations || [],
      humanoid,
      config.poses,
    );
    const stats = this.inspectAndEnhance(model);
    const animationData = this.createAnimationData(
      model,
      gltf.animations || [],
      config.animations || {},
      config.poses,
    );

    return {
      isCustomGLB: true,
      sourceFileName: config.model.split("/").pop() || config.model,
      modelRoot,
      innerModel: model,
      humanoid,
      stats,
      groundRing: null,
      ownsResources: false,
      ...animationData,
    };
  }

  validateConfig(config) {
    if (!config || typeof config !== "object") {
      throw new TypeError("Character configuration must be an object.");
    }
    if (typeof config.model !== "string" || !config.model.trim()) {
      throw new TypeError("Character configuration requires a model URL.");
    }
    if (
      config.scale !== undefined &&
      (!Number.isFinite(config.scale) || config.scale <= 0)
    ) {
      throw new RangeError(
        `Character "${config.name || config.model}" has an invalid scale.`,
      );
    }
    if (
      config.height !== undefined &&
      (!Number.isFinite(config.height) || config.height <= 0)
    ) {
      throw new RangeError(
        `Character "${config.name || config.model}" has an invalid height.`,
      );
    }
    if (config.poses !== undefined) {
      if (
        !config.poses ||
        typeof config.poses !== "object" ||
        typeof config.poses.clip !== "string"
      ) {
        throw new TypeError(
          `Character "${config.name || config.model}" has invalid pose configuration.`,
        );
      }
      for (const poseName of ["guardTime", "jabTime", "crossTime"]) {
        const time = config.poses[poseName];
        if (time !== undefined && (!Number.isFinite(time) || time < 0)) {
          throw new RangeError(
            `Character "${config.name || config.model}" has an invalid ${poseName}.`,
          );
        }
      }
      if (
        config.poses.punchWindow !== undefined &&
        (!Number.isFinite(config.poses.punchWindow) ||
          config.poses.punchWindow < 0.2 ||
          config.poses.punchWindow > 1)
      ) {
        throw new RangeError(
          `Character "${config.name || config.model}" has an invalid punch window.`,
        );
      }
      if (
        config.poses.punchSpeed !== undefined &&
        (!Number.isFinite(config.poses.punchSpeed) ||
          config.poses.punchSpeed < 0.5 ||
          config.poses.punchSpeed > 2)
      ) {
        throw new RangeError(
          `Character "${config.name || config.model}" has an invalid punch speed.`,
        );
      }
      if (
        config.poses.punchAnimationDelay !== undefined &&
        (!Number.isFinite(config.poses.punchAnimationDelay) ||
          config.poses.punchAnimationDelay < 0 ||
          config.poses.punchAnimationDelay > 0.3)
      ) {
        throw new RangeError(
          `Character "${config.name || config.model}" has an invalid punch animation delay.`,
        );
      }
      if (config.poses.kickWindow !== undefined) {
        const kickWindow = config.poses.kickWindow;
        if (!kickWindow || typeof kickWindow !== "object") {
          throw new TypeError(
            `Character "${config.name || config.model}" has invalid kick animation timing.`,
          );
        }
        const { start, end, speed = 1 } = kickWindow;
        if (
          !Number.isFinite(start) ||
          !Number.isFinite(end) ||
          start < 0 ||
          end <= start ||
          !Number.isFinite(speed) ||
          speed < 0.5 ||
          speed > 3
        ) {
          throw new RangeError(
            `Character "${config.name || config.model}" has an invalid kick animation window.`,
          );
        }
      }
    }
    if (config.footwork !== undefined) {
      if (!config.footwork || typeof config.footwork !== "object") {
        throw new TypeError(
          `Character "${config.name || config.model}" has invalid footwork configuration.`,
        );
      }
      for (const setting of [
        "cadence",
        "stride",
        "kneeLift",
        "backstepScale",
        "sideKick",
        "stanceWidth",
        "hipSway",
      ]) {
        const value = config.footwork[setting];
        if (value !== undefined && (!Number.isFinite(value) || value < 0)) {
          throw new RangeError(
            `Character "${config.name || config.model}" has invalid footwork ${setting}.`,
          );
        }
      }
      if (
        config.footwork.cadence === 0 ||
        config.footwork.backstepScale > 1 ||
        config.footwork.sideKick > 1 ||
        config.footwork.stanceWidth > 0.5 ||
        config.footwork.hipSway > 0.3
      ) {
        throw new RangeError(
          `Character "${config.name || config.model}" has out-of-range footwork settings.`,
        );
      }
    }
  }

  applyConfiguredPoses(model, clips, humanoid, poseConfig) {
    if (!poseConfig || !humanoid.isCompatibleHumanoid) return;

    const clip = clips.find((candidate) => candidate.name === poseConfig.clip);
    if (!clip) {
      console.warn(
        `[CharacterLoader] Pose clip "${poseConfig.clip}" was not found in "${model.name || "character"}".`,
      );
      return;
    }

    if (Number.isFinite(poseConfig.guardTime)) {
      humanoid.guardPose = this.sampleFullAnimationPose(
        model,
        humanoid,
        clip,
        poseConfig.guardTime,
      );
      const guardPose = this.sampleAnimationPose(
        model,
        humanoid,
        clip,
        poseConfig.guardTime,
        poseBoneKeys,
      );
      humanoid.restPose = { ...humanoid.restPose, ...guardPose };
      for (const [key, pose] of Object.entries(guardPose)) {
        const bone = humanoid.bones[key];
        if (bone && pose) bone.quaternion.copy(pose);
      }
    }

    if (Number.isFinite(poseConfig.jabTime)) {
      humanoid.jabPose = this.sampleAnimationPose(
        model,
        humanoid,
        clip,
        poseConfig.jabTime,
        poseBoneKeys,
      );
    }
    if (Number.isFinite(poseConfig.crossTime)) {
      humanoid.crossPose = this.sampleAnimationPose(
        model,
        humanoid,
        clip,
        poseConfig.crossTime,
        poseBoneKeys,
      );
    }
  }

  sampleAnimationPose(model, humanoid, clip, time, boneKeys) {
    const mixer = new THREE.AnimationMixer(model);
    const action = mixer.clipAction(clip);
    action.play();
    mixer.setTime(THREE.MathUtils.clamp(time, 0, clip.duration));

    const pose = Object.fromEntries(
      boneKeys
        .filter((key) => humanoid.bones[key])
        .map((key) => [key, humanoid.bones[key].quaternion.clone()]),
    );

    mixer.stopAllAction();
    model.updateMatrixWorld(true);
    return pose;
  }

  sampleFullAnimationPose(model, humanoid, clip, time) {
    const mixer = new THREE.AnimationMixer(model);
    const action = mixer.clipAction(clip);
    action.play();
    mixer.setTime(THREE.MathUtils.clamp(time, 0, clip.duration));

    const pose = new Map(
      humanoid.allBones.map((bone) => [
        bone.uuid,
        {
          position: bone.position.clone(),
          quaternion: bone.quaternion.clone(),
          scale: bone.scale.clone(),
        },
      ]),
    );

    mixer.stopAllAction();
    model.updateMatrixWorld(true);
    return pose;
  }

  detectHumanoid(root) {
    const bones = [];
    root.traverse((object) => {
      if (object.isBone) bones.push(object);
    });

    const match = (patterns) =>
      bones.find((bone) =>
        patterns.some((pattern) => pattern.test(bone.name)),
      ) || null;
    const mapped = {
      hips: match([/hips/i, /pelvis/i, /root.*bone/i]),
      spine: match([/spine2/i, /spine1/i, /chest/i, /spine/i]),
      neck: match([/neck/i]),
      head: match([/head/i]),
      leftShoulder: match([
        /left.*shoulder/i,
        /clavicle.*l/i,
        /l_clavicle/i,
        /shoulder.*l/i,
      ]),
      leftUpperArm: match([
        /left.*upper.*arm/i,
        /upperarm.*l/i,
        /l_upperarm/i,
        /leftarm/i,
        /arm.*l/i,
      ]),
      leftForeArm: match([
        /left.*forearm/i,
        /left.*lower.*arm/i,
        /forearm.*l/i,
        /lowerarm.*l/i,
        /l_forearm/i,
      ]),
      rightShoulder: match([
        /right.*shoulder/i,
        /clavicle.*r/i,
        /r_clavicle/i,
        /shoulder.*r/i,
      ]),
      rightUpperArm: match([
        /right.*upper.*arm/i,
        /upperarm.*r/i,
        /r_upperarm/i,
        /rightarm/i,
        /arm.*r/i,
      ]),
      rightForeArm: match([
        /right.*forearm/i,
        /right.*lower.*arm/i,
        /forearm.*r/i,
        /lowerarm.*r/i,
        /r_forearm/i,
      ]),
      leftUpLeg: match([
        /left.*upleg/i,
        /left.*thigh/i,
        /thigh.*l/i,
        /l_thigh/i,
        /upleg.*l/i,
      ]),
      leftLeg: match([
        /left.*leg/i,
        /left.*calf/i,
        /left.*shin/i,
        /calf.*l/i,
        /shin.*l/i,
        /l_calf/i,
      ]),
      leftFoot: match([/left.*foot/i, /foot.*l/i, /l_foot/i]),
      leftToe: match([/left.*toe.*base/i, /toe.*l/i, /l_toe/i, /left.*toe/i]),
      rightUpLeg: match([
        /right.*upleg/i,
        /right.*thigh/i,
        /thigh.*r/i,
        /r_thigh/i,
        /upleg.*r/i,
      ]),
      rightLeg: match([
        /right.*leg/i,
        /right.*calf/i,
        /right.*shin/i,
        /calf.*r/i,
        /shin.*r/i,
        /r_calf/i,
      ]),
      rightFoot: match([/right.*foot/i, /foot.*r/i, /r_foot/i]),
      rightToe: match([
        /right.*toe.*base/i,
        /toe.*r/i,
        /r_toe/i,
        /right.*toe/i,
      ]),
    };
    const restPose = Object.fromEntries(
      Object.entries(mapped)
        .filter(([, bone]) => bone)
        .map(([key, bone]) => [key, bone.quaternion.clone()]),
    );
    const mappedCount = Object.values(mapped).filter(Boolean).length;

    return {
      isCompatibleHumanoid: Boolean(
        mapped.hips &&
        (mapped.leftUpperArm || mapped.rightUpperArm) &&
        (mapped.leftUpLeg || mapped.rightUpLeg),
      ),
      allBones: bones,
      mappedCount,
      totalBones: bones.length,
      bones: mapped,
      restPose,
    };
  }

  inspectAndEnhance(root) {
    const stats = { meshCount: 0, triangleCount: 0, textureCount: 0 };
    root.traverse((object) => {
      if (!object.isMesh) return;
      stats.meshCount += 1;
      object.castShadow = true;
      object.receiveShadow = true;
      object.frustumCulled = false;
      if (object.geometry?.index)
        stats.triangleCount += object.geometry.index.count / 3;
      else if (object.geometry?.attributes.position) {
        stats.triangleCount += object.geometry.attributes.position.count / 3;
      }

      const materials = Array.isArray(object.material)
        ? object.material
        : [object.material];
      for (const material of materials) {
        if (!material) continue;
        if (material.map) {
          material.map.colorSpace = THREE.SRGBColorSpace;
          material.map.anisotropy = this.maxAnisotropy;
          stats.textureCount += 1;
        }
        for (const texture of [
          material.emissiveMap,
          material.normalMap,
          material.roughnessMap,
        ]) {
          if (texture) {
            texture.anisotropy = this.maxAnisotropy;
            stats.textureCount += 1;
          }
        }
        material.needsUpdate = true;
      }
    });
    stats.triangleCount = Math.round(stats.triangleCount);
    return stats;
  }

  createAnimationWindow(sourceClip, name, start, end) {
    if (end <= start) return null;

    const tracks = sourceClip.tracks.map((track) => {
      const sampleTimes = [
        start,
        ...track.times.filter((time) => time > start && time < end),
        end,
      ];
      const interpolant = track.createInterpolant();
      const values = [];

      for (const time of sampleTimes) {
        const sample = interpolant.evaluate(time);
        for (let index = 0; index < track.getValueSize(); index += 1) {
          values.push(sample[index]);
        }
      }

      const windowTrack = track.clone();
      windowTrack.times = new track.times.constructor(
        sampleTimes.map((time) => time - start),
      );
      windowTrack.values = new track.values.constructor(values);
      return windowTrack;
    });

    return new THREE.AnimationClip(name, end - start, tracks);
  }

  createAnimationData(model, clips, characterMapping, poseConfig) {
    const mixer = clips.length > 0 ? new THREE.AnimationMixer(model) : null;
    const actions = {};
    const moveActions = {};
    const clipNames = clips.map((clip) => clip.name);
    if (!mixer) return { mixer, actions, moveActions, clipNames };

    const findSemanticClip = (semanticState) => {
      const configuredName = characterMapping[semanticState];
      const configuredNames = Array.isArray(configuredName)
        ? configuredName
        : configuredName
          ? [configuredName]
          : [];
      const candidates = [
        ...configuredNames,
        ...(ANIMATION_CONFIG.states[semanticState]?.aliases || []),
      ].map(normalizeClipName);

      return (
        clips.find((clip) => {
          const name = normalizeClipName(clip.name);
          return candidates.some(
            (candidate) => candidate && name === candidate,
          );
        }) ||
        clips.find((clip) => {
          const name = normalizeClipName(clip.name);
          return candidates.some(
            (candidate) => candidate && name.includes(candidate),
          );
        }) ||
        null
      );
    };

    for (const [gameState, semanticStates] of Object.entries(
      ANIMATION_CONFIG.gameStates,
    )) {
      let matchedClip = null;
      for (const semanticState of semanticStates) {
        matchedClip = findSemanticClip(semanticState);
        if (matchedClip) break;
      }
      if (!matchedClip) continue;

      const kickWindow =
        gameState === "kick" ? poseConfig?.kickWindow : undefined;
      if (kickWindow && kickWindow.end > matchedClip.duration) {
        throw new RangeError(
          `Character "${model.name || "character"}" has a kick animation window outside clip "${matchedClip.name}".`,
        );
      }
      const actionClip = kickWindow
        ? this.createAnimationWindow(
            matchedClip,
            `${matchedClip.name}-kick`,
            kickWindow.start,
            kickWindow.end,
          )
        : matchedClip;
      const action = mixer.clipAction(actionClip);
      if (ANIMATION_CONFIG.loopingStates.includes(gameState)) {
        action.setLoop(THREE.LoopRepeat, Infinity);
      } else {
        action.setLoop(THREE.LoopOnce, 1);
        action.clampWhenFinished = true;
      }
      if (kickWindow) action.timeScale = kickWindow.speed ?? 1;
      actions[gameState] = action;
    }

    const moveIds = new Set([
      ...Object.keys(ANIMATION_CONFIG.moves || {}),
      ...Object.keys(characterMapping),
    ]);
    for (const moveId of moveIds) {
      if (actions[moveId]) continue;
      const configured = characterMapping[moveId];
      const configuredNames = Array.isArray(configured)
        ? configured
        : configured
          ? [configured]
          : [];
      const candidates = [
        ...configuredNames,
        ...(ANIMATION_CONFIG.moves[moveId] || []),
      ].map(normalizeClipName);
      const matchedClip =
        clips.find((clip) => {
          const name = normalizeClipName(clip.name);
          return candidates.some(
            (candidate) => candidate && name === candidate,
          );
        }) ||
        clips.find((clip) => {
          const name = normalizeClipName(clip.name);
          return candidates.some(
            (candidate) => candidate && name.includes(candidate),
          );
        });
      if (!matchedClip) continue;

      const action = mixer.clipAction(matchedClip);
      action.setLoop(THREE.LoopOnce, 1);
      action.clampWhenFinished = true;
      moveActions[moveId] = action;
    }

    const sourceClip = clips.find((clip) => clip.name === poseConfig?.clip);
    for (const hand of ["jab", "cross"]) {
      const mappedClip = findSemanticClip(hand);
      let actionClip = mappedClip;

      if (
        !actionClip &&
        sourceClip &&
        Number.isFinite(poseConfig?.[`${hand}Time`]) &&
        poseConfig[`${hand}Time`] <= sourceClip.duration
      ) {
        const punchTime = poseConfig[`${hand}Time`];
        const punchWindow = poseConfig.punchWindow ?? 0.6;
        const start = Math.max(0, punchTime - punchWindow * 0.25);
        const end = Math.min(sourceClip.duration, start + punchWindow);
        if (end > start) {
          actionClip = this.createAnimationWindow(
            sourceClip,
            `${sourceClip.name}-${hand}`,
            start,
            end,
          );
        }
      }

      if (!actionClip) continue;
      const action = mixer.clipAction(actionClip);
      action.setLoop(THREE.LoopOnce, 1);
      action.clampWhenFinished = true;
      action.timeScale = poseConfig?.punchSpeed ?? 1.12;
      actions[hand] = action;
    }

    return { mixer, actions, moveActions, clipNames };
  }
}
