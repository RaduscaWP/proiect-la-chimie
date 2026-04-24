import * as THREE from 'three';
import { COLORS } from '../utils/colors.js';

// ── Inline GLSL — wave surface ────────────────────────────────

const waveVert = /* glsl */`
  uniform float uTime;
  varying vec2 vUv;
  varying float vElevation;

  void main() {
    vUv = uv;

    // PlaneGeometry lies in XY plane (z = 0).
    // Displacement along local Z becomes world Y after mesh.rotation.x = -PI/2.
    float x = position.x;
    float y = position.y;

    float e = 0.0;
    e += sin(x * 0.28 + uTime * 0.65) * 0.22;
    e += sin(y * 0.32 + uTime * 0.50) * 0.20;
    e += sin(x * 0.55 + y * 0.42 + uTime * 1.05) * 0.09;
    e += sin(x * 0.14 + y * 0.20 + uTime * 0.36) * 0.38;
    e += sin(x * 0.80 + y * 0.65 + uTime * 1.45) * 0.04;

    vElevation = e;

    gl_Position = projectionMatrix * modelViewMatrix * vec4(position.x, position.y, position.z + e, 1.0);
  }
`;

const waveFrag = /* glsl */`
  uniform vec3 uDeepColor;
  uniform vec3 uSurfaceColor;
  uniform float uOpacity;
  varying float vElevation;

  void main() {
    float t = clamp((vElevation + 0.55) * 0.7, 0.0, 1.0);
    vec3 col = mix(uDeepColor, uSurfaceColor, t);
    gl_FragColor = vec4(col, uOpacity);
  }
`;

// ── Inline GLSL — caustic light projection ───────────────────

const causticVert = /* glsl */`
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const causticFrag = /* glsl */`
  uniform float uTime;
  uniform float uIntensity;
  varying vec2 vUv;

  // Wave-interference caustic approximation
  float caustic(vec2 p) {
    vec2 q = p * 7.0;
    float c = 0.0;
    c += sin(q.x * 1.40 + uTime * 0.48 + sin(q.y * 1.15 + uTime * 0.28) * 1.6);
    c += sin(q.y * 1.25 + uTime * 0.38 + sin(q.x * 0.88 + uTime * 0.52) * 1.4);
    c += sin((q.x + q.y) * 1.05 + uTime * 0.58);
    c += sin((q.x - q.y) * 0.85 + uTime * 0.33);
    return pow(clamp(abs(c) * 0.25, 0.0, 1.0), 1.7);
  }

  void main() {
    float c = caustic(vUv);
    // Cold teal-blue light, characteristic of underwater caustics
    vec3 col = vec3(0.26, 0.58, 0.72) * c;
    gl_FragColor = vec4(col, c * uIntensity);
  }
`;

export class Ocean {
  constructor(scene) {
    this._scene = scene;
    this._time = 0;
    this._targetCausticIntensity = 0.28;

    this._createSurface();
    this._createFloor();
    this._createCaustics();
  }

  _createSurface() {
    // 128×128 subdivisions as per spec, adjustable for lower GPU tiers
    const geo = new THREE.PlaneGeometry(200, 200, 128, 128);

    this._waveMat = new THREE.ShaderMaterial({
      uniforms: {
        uTime:         { value: 0 },
        uDeepColor:    { value: new THREE.Color(COLORS.OCEAN_MID) },
        uSurfaceColor: { value: new THREE.Color(COLORS.OCEAN_SURFACE) },
        uOpacity:      { value: 0.52 },
      },
      vertexShader:  waveVert,
      fragmentShader: waveFrag,
      transparent: true,
      side: THREE.DoubleSide,
      depthWrite: false,
    });

    this._surface = new THREE.Mesh(geo, this._waveMat);
    this._surface.rotation.x = -Math.PI / 2;
    this._surface.position.y = 15;
    this._surface.renderOrder = 1;
    this._scene.add(this._surface);
  }

  _createFloor() {
    // Barely visible — purpose is depth/horizon, not detail
    const geo = new THREE.PlaneGeometry(300, 300);
    const mat = new THREE.MeshStandardMaterial({
      color: 0x030609,
      roughness: 1.0,
      metalness: 0.0,
    });

    this._floor = new THREE.Mesh(geo, mat);
    this._floor.rotation.x = -Math.PI / 2;
    this._floor.position.y = -20;
    this._scene.add(this._floor);
  }

  _createCaustics() {
    // Large plane covering the camera's world space.
    // depthTest: false + renderOrder: 999 = renders as a screen overlay.
    // AdditiveBlending adds caustic light on top of all 3D objects below.
    const geo = new THREE.PlaneGeometry(200, 200, 1, 1);

    this._causticMat = new THREE.ShaderMaterial({
      uniforms: {
        uTime:      { value: 0 },
        uIntensity: { value: 0.28 },
      },
      vertexShader:  causticVert,
      fragmentShader: causticFrag,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      depthTest: false,
      side: THREE.DoubleSide,
    });

    this._causticPlane = new THREE.Mesh(geo, this._causticMat);
    this._causticPlane.rotation.x = -Math.PI / 2;
    this._causticPlane.position.y = 5;
    this._causticPlane.renderOrder = 999;
    this._scene.add(this._causticPlane);
  }

  // Called from main.js when the active scene changes
  setCausticIntensity(intensity) {
    this._targetCausticIntensity = intensity;
  }

  tick(dt) {
    this._time += dt;
    this._waveMat.uniforms.uTime.value = this._time;
    this._causticMat.uniforms.uTime.value = this._time;

    // Smooth lerp toward target intensity
    const cur = this._causticMat.uniforms.uIntensity.value;
    this._causticMat.uniforms.uIntensity.value += (this._targetCausticIntensity - cur) * 0.025 * (dt / 0.016);
  }
}
