import * as THREE from 'three';
import { gsap } from 'gsap';
import { Scene } from './core/Scene.js';
import { ScrollEngine } from './core/ScrollEngine.js';
import { CameraPath } from './world/CameraPath.js';
import { Ocean } from './world/Ocean.js';
import { Atmosphere } from './world/Atmosphere.js';

// ── Core systems ─────────────────────────────────────────────
const sceneCore    = new Scene();
const scrollEngine = new ScrollEngine();
const cameraPath   = new CameraPath(sceneCore.camera);

// ── World ────────────────────────────────────────────────────
const ocean      = new Ocean(sceneCore.scene);
const atmosphere = new Atmosphere(sceneCore.scene);

// ── Caustic intensity map per scene ─────────────────────────
// Pollution → dark and murky  |  Solution → clear and bright
const CAUSTIC_MAP = {
  SCENE_01: 0.22,
  SCENE_02: 0.25,
  SCENE_03: 0.20,
  SCENE_04: 0.15,  // microplastic cloud — darkest
  SCENE_05: 0.22,
  SCENE_06: 0.35,  // sorting station — transition
  SCENE_07: 0.55,  // biodegradable — hopeful
  SCENE_08: 0.80,  // clean planet — full light
};

// ── Loading screen ───────────────────────────────────────────
const loadingScreen  = document.getElementById('loading-screen');
const loadingBar     = document.getElementById('loading-bar');
const loadingPercent = document.getElementById('loading-percent');

function simulateLoading(onComplete) {
  const prog = { value: 0 };
  gsap.to(prog, {
    value: 100,
    duration: 2.2,
    ease: 'power2.inOut',
    onUpdate() {
      const pct = Math.round(prog.value);
      loadingBar.style.width   = `${pct}%`;
      loadingPercent.textContent = `${pct}%`;
    },
    onComplete() {
      gsap.delayedCall(0.45, onComplete);
    },
  });
}

function hideLoadingScreen() {
  gsap.to(loadingScreen, {
    opacity: 0,
    duration: 0.9,
    ease: 'power2.inOut',
    onComplete() {
      loadingScreen.style.display = 'none';
    },
  });
}

// ── Scroll hint fades on first scroll ────────────────────────
const scrollHint = document.getElementById('scroll-hint');
let   hintDone   = false;
window.addEventListener('scroll', () => {
  if (!hintDone && window.scrollY > 10) {
    hintDone = true;
    gsap.to(scrollHint, {
      opacity: 0, duration: 0.6,
      onComplete() { scrollHint.style.display = 'none'; },
    });
  }
}, { passive: true });

// ── Scan line — sweeps screen periodically ───────────────────
function initScanLine() {
  const line = document.getElementById('scan-line');
  (function sweep() {
    gsap.fromTo(line,
      { top: '-2px', opacity: 0 },
      {
        top: '100vh', opacity: 1,
        duration: 1.6, ease: 'none',
        onComplete() {
          gsap.set(line, { opacity: 0 });
          gsap.delayedCall(4.5, sweep);
        },
      }
    );
  })();
}

// ── Scene state tracking ─────────────────────────────────────
let _lastSceneId = '';

function updateSceneState(progress) {
  const { scene } = scrollEngine.getSceneAtProgress(progress);

  // Only update on actual scene change
  if (scene.id === _lastSceneId) return;
  _lastSceneId = scene.id;

  if (scene.fog) {
    sceneCore.setFog(scene.fog.color, scene.fog.near, scene.fog.far);
  }
  if (scene.ambientIntensity !== undefined) {
    sceneCore.setAmbientIntensity(scene.ambientIntensity);
  }
  if (CAUSTIC_MAP[scene.id] !== undefined) {
    ocean.setCausticIntensity(CAUSTIC_MAP[scene.id]);
  }
}

// ── Animation loop ───────────────────────────────────────────
gsap.ticker.fps(60);

let prevTime = -1;

gsap.ticker.add((time) => {
  if (prevTime < 0) { prevTime = time; return; }

  // Cap dt to 100ms to absorb tab-blur spikes
  const dt = Math.min(time - prevTime, 0.1);
  prevTime = time;

  const progress = scrollEngine.progress;

  cameraPath.tick(dt, progress);
  ocean.tick(dt);
  atmosphere.tick(dt, progress);
  updateSceneState(progress);

  sceneCore.render();
});

// ── Boot ─────────────────────────────────────────────────────
simulateLoading(() => {
  hideLoadingScreen();
  // Slight delay before scan line starts (let scene settle)
  gsap.delayedCall(0.5, initScanLine);
});
