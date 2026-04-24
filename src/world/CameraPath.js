import * as THREE from 'three';
import { SCROLL_SCENES } from '../core/ScrollEngine.js';
import { lerp, smoothstep } from '../utils/math.js';

/*
  Camera movement principles:
  - Always lerp position and target, never set directly
  - Lerp factor: 0.05 (very smooth, slight lag behind scroll)
  - Never use OrbitControls (user doesn't control camera)
  - Micro-drift: camera oscillates slightly (±0.05 units) on X/Y
  - Sorting station: camera does slow top-down rotation while in scene
*/

export class CameraPath {
  constructor(camera) {
    this.camera = camera;
    this.targetPosition = new THREE.Vector3(0, 8, 20);
    this.targetLookAt = new THREE.Vector3(0, 0, 0);
    this.currentLookAt = new THREE.Vector3(0, 0, 0);
    this.microDriftTime = 0;
    this.lerpFactor = 0.05;
    this.currentFov = 75;

    // Sorting station rotation accumulator
    this._sortingAngle = 0;
    this._sortingRadius = 12; // distance from center
  }

  // Compute the interpolated camera state at a given scroll progress
  _getInterpolatedCamera(progress) {
    const scenes = SCROLL_SCENES;
    progress = Math.max(0, Math.min(1, progress));

    // Find the current scene and next scene
    let currentIndex = 0;
    for (let i = scenes.length - 1; i >= 0; i--) {
      if (progress >= scenes[i].scrollStart) {
        currentIndex = i;
        break;
      }
    }

    const current = scenes[currentIndex];
    const next = scenes[Math.min(currentIndex + 1, scenes.length - 1)];

    // Compute t within the transition zone between current and next scene
    const transitionStart = current.scrollEnd !== undefined ? current.scrollEnd : current.scrollStart;
    const transitionEnd = next.scrollStart;
    let t = 0;

    if (transitionEnd > transitionStart && progress > transitionStart) {
      t = (progress - transitionStart) / (transitionEnd - transitionStart);
      t = Math.max(0, Math.min(1, t));
      // Smooth step makes transitions feel more cinematic
      t = t * t * (3 - 2 * t);
    }

    const pos = {
      x: lerp(current.camera.position.x, next.camera.position.x, t),
      y: lerp(current.camera.position.y, next.camera.position.y, t),
      z: lerp(current.camera.position.z, next.camera.position.z, t),
    };

    const target = {
      x: lerp(current.camera.target.x, next.camera.target.x, t),
      y: lerp(current.camera.target.y, next.camera.target.y, t),
      z: lerp(current.camera.target.z, next.camera.target.z, t),
    };

    const fov = lerp(current.camera.fov, next.camera.fov, t);

    return { pos, target, fov, scene: current };
  }

  tick(deltaTime, scrollProgress) {
    const { pos, target, fov, scene } = this._getInterpolatedCamera(scrollProgress);

    // Micro-drift (breathing effect — camera gently oscillates)
    this.microDriftTime += deltaTime * 0.3;
    const driftX = Math.sin(this.microDriftTime) * 0.04;
    const driftY = Math.cos(this.microDriftTime * 0.7) * 0.025;

    // Sorting station: camera orbits slowly while in scene
    if (scene.isSortingStation) {
      this._sortingAngle += deltaTime * 0.12; // ~7°/s
      const r = 1.5; // small orbit radius around top-down center
      pos.x = Math.cos(this._sortingAngle) * r;
      pos.z = Math.sin(this._sortingAngle) * r;
    }

    // Set targets
    this.targetPosition.set(pos.x, pos.y, pos.z);
    this.targetLookAt.set(target.x, target.y, target.z);

    // Lerp camera position (lag factor = cinematic feel)
    this.camera.position.lerp(this.targetPosition, this.lerpFactor);
    this.camera.position.x += driftX;
    this.camera.position.y += driftY;

    // Lerp look-at
    this.currentLookAt.lerp(this.targetLookAt, this.lerpFactor);
    this.camera.lookAt(this.currentLookAt);

    // Lerp FOV (tightens on close-up artifact shots)
    this.currentFov = lerp(this.currentFov, fov, this.lerpFactor);
    if (Math.abs(this.camera.fov - this.currentFov) > 0.01) {
      this.camera.fov = this.currentFov;
      this.camera.updateProjectionMatrix();
    }
  }
}
