import * as THREE from 'three';
import { COLORS } from '../utils/colors.js';

export class Scene {
  constructor() {
    this.canvas = document.getElementById('webgl-canvas');
    this.width = window.innerWidth;
    this.height = window.innerHeight;

    this._initRenderer();
    this._initCamera();
    this._initScene();
    this._initLights();
    this._initResize();
  }

  _initRenderer() {
    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: true,
      alpha: false,
      powerPreference: 'high-performance',
      stencil: false,
    });

    this.renderer.setSize(this.width, this.height);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.setClearColor(new THREE.Color(COLORS.OCEAN_DEEP), 1);
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.0;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.shadowMap.enabled = false; // No shadows per spec
  }

  _initCamera() {
    this.camera = new THREE.PerspectiveCamera(
      75,
      this.width / this.height,
      0.1,
      200
    );
    // Start at SCENE_01 position
    this.camera.position.set(0, 8, 20);
    this.camera.lookAt(0, 0, 0);
  }

  _initScene() {
    this.scene = new THREE.Scene();
    this.scene.fog = new THREE.Fog(
      new THREE.Color(COLORS.OCEAN_DEEP),
      10,
      80
    );
    this.scene.background = new THREE.Color(COLORS.OCEAN_DEEP);
  }

  _initLights() {
    // Ambient — cool, diffuse underwater fill
    this.ambientLight = new THREE.AmbientLight(
      new THREE.Color(COLORS.OCEAN_HIGHLIGHT),
      0.3
    );
    this.scene.add(this.ambientLight);

    // Key light — from upper-front, slightly warm
    this.keyLight = new THREE.DirectionalLight(
      new THREE.Color(COLORS.TEXT_PRIMARY),
      0.7
    );
    this.keyLight.position.set(5, 15, 10);
    this.scene.add(this.keyLight);

    // Rim / fill — from back-below, cold blue
    this.fillLight = new THREE.DirectionalLight(
      new THREE.Color(COLORS.OCEAN_MID),
      0.2
    );
    this.fillLight.position.set(-8, -5, -12);
    this.scene.add(this.fillLight);
  }

  _initResize() {
    window.addEventListener('resize', this._onResize.bind(this));
  }

  _onResize() {
    this.width = window.innerWidth;
    this.height = window.innerHeight;

    this.camera.aspect = this.width / this.height;
    this.camera.updateProjectionMatrix();

    this.renderer.setSize(this.width, this.height);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  }

  // Update ambient light intensity based on current scene
  setAmbientIntensity(intensity) {
    this.ambientLight.intensity = intensity;
  }

  // Update scene fog based on current scene
  setFog(hexColor, near, far) {
    this.scene.fog.color.set(hexColor);
    this.scene.fog.near = near;
    this.scene.fog.far = far;
    this.scene.background.set(hexColor);
  }

  render() {
    this.renderer.render(this.scene, this.camera);
  }

  get aspectRatio() {
    return this.width / this.height;
  }
}
