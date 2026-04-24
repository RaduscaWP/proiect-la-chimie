import * as THREE from 'three';
import { COLORS } from '../utils/colors.js';

export class Atmosphere {
  constructor(scene) {
    this._scene = scene;
    this._time = 0;
    this._dummy = new THREE.Object3D();  // Reused every frame — no allocations in tick

    this._createAmbientParticles();
    this._createDebrisField();
  }

  // ── Ambient particles — 500 tiny motes drifting upward ──────

  _createAmbientParticles() {
    const COUNT = 500;

    const positions = new Float32Array(COUNT * 3);

    for (let i = 0; i < COUNT; i++) {
      // Spread across the full volume the camera traverses
      positions[i * 3]     = (Math.random() - 0.5) * 50;   // x ±25
      positions[i * 3 + 1] = (Math.random() - 0.5) * 40;   // y ±20
      positions[i * 3 + 2] = (Math.random() - 0.5) * 35;   // z ±17
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));

    const mat = new THREE.PointsMaterial({
      size: 0.045,
      color: new THREE.Color(COLORS.HUD_PRIMARY),
      transparent: true,
      opacity: 0.30,
      sizeAttenuation: true,
      depthWrite: false,
    });

    this._particles = new THREE.Points(geo, mat);
    this._scene.add(this._particles);

    this._particlePositions = positions;
    this._particleCount = COUNT;

    // Per-particle upward drift speeds (very slow)
    this._driftSpeeds = new Float32Array(COUNT);
    for (let i = 0; i < COUNT; i++) {
      this._driftSpeeds[i] = 0.003 + Math.random() * 0.005;
    }
  }

  // ── Debris field — 220 plastic fragments in hero scene ──────

  _createDebrisField() {
    const COUNT = 220;

    // Flat, angular shard shape — looks like torn plastic
    const geo = new THREE.BoxGeometry(0.10, 0.018, 0.14);

    this._debrisMat = new THREE.MeshStandardMaterial({
      // White base: per-instance color (setColorAt) multiplies against this.
      // If non-white, instance colors get tinted/muddied.
      color: 0xffffff,
      roughness: 0.75,
      metalness: 0.0,
      transparent: true,
      opacity: 0.75,
    });

    this._debris = new THREE.InstancedMesh(geo, this._debrisMat, COUNT);
    this._debris.instanceMatrix.setUsage(THREE.DynamicDrawUsage);

    // Plastic fragment color palette
    const palette = [
      new THREE.Color(COLORS.PLASTIC_DIRTY),   // yellowish dirty
      new THREE.Color(COLORS.PLASTIC_CLEAR),   // clear tinted
      new THREE.Color('#b0c0cc'),               // faded grey-blue
      new THREE.Color('#c5d2d8'),               // pale blue-white
      new THREE.Color('#d8cebb'),               // worn beige
    ];

    this._debrisData = [];

    for (let i = 0; i < COUNT; i++) {
      const x = (Math.random() - 0.5) * 35;
      const y = (Math.random() - 0.5) * 22;
      const z = (Math.random() - 0.5) * 25;

      const sx = 0.4 + Math.random() * 1.8;
      const sy = 0.3 + Math.random() * 0.8;
      const sz = 0.4 + Math.random() * 1.8;

      const rx = Math.random() * Math.PI * 2;
      const ry = Math.random() * Math.PI * 2;
      const rz = Math.random() * Math.PI * 2;

      this._dummy.position.set(x, y, z);
      this._dummy.rotation.set(rx, ry, rz);
      this._dummy.scale.set(sx, sy, sz);
      this._dummy.updateMatrix();
      this._debris.setMatrixAt(i, this._dummy.matrix);
      this._debris.setColorAt(i, palette[i % palette.length]);

      // Per-fragment animation params
      this._debrisData.push({
        pos:      new THREE.Vector3(x, y, z),
        rot:      new THREE.Euler(rx, ry, rz),
        scale:    new THREE.Vector3(sx, sy, sz),
        rotV:     new THREE.Vector3(
          (Math.random() - 0.5) * 0.007,
          (Math.random() - 0.5) * 0.010,
          (Math.random() - 0.5) * 0.006
        ),
        drift:    new THREE.Vector3(
          (Math.random() - 0.5) * 0.0018,
          (Math.random() - 0.5) * 0.0008,
          (Math.random() - 0.5) * 0.0018
        ),
        floatPhase: Math.random() * Math.PI * 2,
      });
    }

    this._debris.instanceMatrix.needsUpdate = true;
    if (this._debris.instanceColor) this._debris.instanceColor.needsUpdate = true;

    this._debrisCount = COUNT;
    this._scene.add(this._debris);
  }

  // Sets debris opacity (called from tick when final scene fades in)
  _setDebrisOpacity(v) {
    this._debrisMat.opacity = v * 0.75;
  }

  // ── tick ─────────────────────────────────────────────────────

  tick(dt, scrollProgress) {
    this._time += dt;

    this._tickParticles();
    this._tickDebris(scrollProgress);
  }

  _tickParticles() {
    const pos = this._particlePositions;

    for (let i = 0; i < this._particleCount; i++) {
      const base = i * 3;

      // Drift upward
      pos[base + 1] += this._driftSpeeds[i];

      // Gentle lateral oscillation
      pos[base]     += Math.sin(this._time * 0.4 + i * 0.13) * 0.0008;

      // Wrap: respawn at bottom when they exit the top
      if (pos[base + 1] > 18) {
        pos[base + 1] = -22;
        pos[base]     = (Math.random() - 0.5) * 50;
        pos[base + 2] = (Math.random() - 0.5) * 35;
      }
    }

    this._particles.geometry.attributes.position.needsUpdate = true;
  }

  _tickDebris(scrollProgress) {
    const dummy = this._dummy;

    for (let i = 0; i < this._debrisCount; i++) {
      const d = this._debrisData[i];

      // Slow tumble rotation
      d.rot.x += d.rotV.x;
      d.rot.y += d.rotV.y;
      d.rot.z += d.rotV.z;

      // Gentle current drift
      d.pos.addScaledVector(d.drift, 1);

      // Subtle float oscillation
      const floatY = Math.sin(this._time * 0.28 + d.floatPhase) * 0.025;

      dummy.position.set(d.pos.x, d.pos.y + floatY, d.pos.z);
      dummy.rotation.copy(d.rot);
      dummy.scale.copy(d.scale);
      dummy.updateMatrix();

      this._debris.setMatrixAt(i, dummy.matrix);
    }

    this._debris.instanceMatrix.needsUpdate = true;

    // Fade out debris as we approach / enter the final clean scene
    if (scrollProgress > 0.82) {
      const t = Math.min((scrollProgress - 0.82) / 0.08, 1.0);
      // Smoothstep fade
      const smooth = t * t * (3 - 2 * t);
      this._setDebrisOpacity(1.0 - smooth);
    } else {
      this._setDebrisOpacity(1.0);
    }
  }
}
