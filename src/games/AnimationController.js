import * as THREE from "three";

export class AnimationController {
  constructor(modelData) {
    this.modelData = modelData;
    this.currentAction = null;
  }

  hasState(stateName) {
    return Boolean(this.modelData.actions?.[stateName] || this.modelData.moveActions?.[stateName]);
  }

  play(stateName, force = false, fadeDuration = 0.12) {
    const nextAction = this.modelData.actions?.[stateName] || this.modelData.moveActions?.[stateName];
    if (!nextAction) {
      if (this.currentAction) {
        this.currentAction.stop();
        this.currentAction = null;
      }
      return false;
    }

    if (this.currentAction === nextAction && !force) return true;

    if (this.currentAction) this.currentAction.fadeOut(fadeDuration);
    nextAction.reset().fadeIn(fadeDuration).play();
    this.currentAction = nextAction;
    return true;
  }

  update(deltaTime) {
    if (this.modelData.mixer && this.currentAction) {
      this.modelData.mixer.update(deltaTime);
    }
  }
}
