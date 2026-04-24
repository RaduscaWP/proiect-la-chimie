# CLAUDE.md — SCANAREA PLANETEI: URMA PLASTICULUI
## A Cinematic 3D Scroll Experience — Production Specification

---

## 0. BEFORE YOU WRITE A SINGLE LINE OF CODE

Read this entire document first. Then visit and study **https://www.igloo.inc** — this is your primary visual and mechanical reference. Study how:
- The camera moves through the scene on scroll
- Objects float with subtle animation
- The HUD labels attach to 3D objects
- Overlays open and close without leaving the canvas
- Transitions use chromatic aberration and displacement
- The atmosphere is cold, cinematic, technical

Do NOT start coding until you have understood igloo.inc fully. The goal is not to copy it — it is to internalize its philosophy and rebuild it for this project's theme: plastic pollution.

This project must feel like an **interactive ecological scanning system** — as if the user is operating a scientific instrument that analyzes the planet's plastic contamination. Not a school project. Not a landing page. An experience.

---

## 1. PROJECT VISION & PHILOSOPHY

### What This Is
**"SCANAREA PLANETEI: URMA PLASTICULUI"** (Planet Scan: The Plastic Footprint)

A full-screen, scroll-driven, cinematic 3D web experience that takes the user on a journey through a polluted ocean world. The user does not "read sections" — they traverse a living 3D environment where the camera, objects, lighting, audio, and UI all respond to scroll position in perfect synchronization.

### Core Concept
The user is operating a planetary scanning device. They are scientists analyzing Earth's plastic contamination. Every artifact they encounter is a data point in the scan. At the end, the scan reveals both the problem and the solution. The planet can still be saved.

### Emotional Arc
```
DREAD (poluare, plastic omniprezent)
→ CURIOSITY (artefacte scanate, date HUD)
→ SHOCK (statistici la click)
→ TENSION (sorting station, transformare)
→ HOPE (planeta curățată, mesaj final)
```

### Non-Negotiable Quality Standards
- **Zero AI slop aesthetics.** No purple gradients. No Inter font. No generic card layouts.
- **No HTML sections visible during the experience.** Only canvas + minimal DOM overlay.
- **No janky scroll.** Every camera movement must be buttery smooth.
- **No placeholder assets.** Every 3D object must be intentionally designed.
- **Performance first.** Must run at 60fps on a mid-range laptop.
- **Audio must enhance, never distract.** Ocean ambience + subtle interaction sounds only.

---

## 2. TECHNICAL STACK

### Core Dependencies
```json
{
  "three": "^0.165.0",
  "gsap": "^3.12.5",
  "@gsap/ScrollTrigger": "included with gsap",
  "three-mesh-bvh": "^0.7.4",
  "howler": "^2.2.4",
  "vite": "^5.3.0"
}
```

### Stack Justification
| Technology | Role | Why |
|---|---|---|
| **Three.js** | 3D engine, WebGL rendering | Full low-level control, no abstraction layer, industry standard for creative web |
| **GSAP ScrollTrigger** | Scroll-to-timeline mapping | Industry standard for this exact use case, used by every major creative studio |
| **three-mesh-bvh** | Raycasting on 3D objects | Without BVH, raycast on complex geometry is too slow for real-time interaction |
| **Howler.js** | Audio management | Cross-browser audio with fade in/out, spatial audio support |
| **Vite** | Build tool | Fastest dev server, native ES modules, no webpack hell |
| **Vanilla JS** | UI/DOM overlays | No framework needed for 4 overlays. React/Svelte would add 40KB for nothing. |
| **GLSL** | Custom shaders | Chromatic aberration, fog, caustics, plastic material — cannot be done without shaders |

### What NOT to Use
- ❌ React / Vue / Svelte — unnecessary overhead for DOM that's 5% of the experience
- ❌ React Three Fiber — abstracts away too much, lose shader control
- ❌ CSS animations for the 3D experience — everything in Three.js
- ❌ External 3D model CDNs — host all assets locally
- ❌ Cannon.js or any physics engine — not needed, fake the physics with math

---

## 3. PROJECT STRUCTURE

```
planet-scan/
├── CLAUDE.md                    ← this file
├── index.html                   ← minimal shell, just canvas + overlay divs
├── package.json
├── vite.config.js
├── public/
│   ├── audio/
│   │   ├── ocean-ambient.mp3    ← deep underwater ambience, looping
│   │   ├── plastic-crackle.mp3  ← subtle plastic sounds, looping layer
│   │   ├── scan-activate.mp3    ← artifact click sound
│   │   ├── overlay-open.mp3     ← UI panel open
│   │   └── overlay-close.mp3    ← UI panel close
│   └── textures/
│       ├── ocean-caustics.jpg   ← caustic light patterns for underwater
│       ├── plastic-normal.jpg   ← normal map for plastic surfaces
│       ├── noise.png            ← tileable noise for fog/displacement
│       └── particle.png         ← soft circle for particle system
├── src/
│   ├── main.js                  ← entry point, initializes everything
│   ├── core/
│   │   ├── Scene.js             ← Three.js scene setup, renderer, camera
│   │   ├── ScrollEngine.js      ← GSAP ScrollTrigger integration
│   │   ├── AudioManager.js      ← Howler.js wrapper
│   │   └── RaycastManager.js    ← three-mesh-bvh raycasting
│   ├── world/
│   │   ├── Ocean.js             ← ocean surface + underwater environment
│   │   ├── Atmosphere.js        ← fog, particles, ambient light
│   │   ├── CameraPath.js        ← camera positions per scene
│   │   └── Lighting.js          ← all lights, underwater caustics
│   ├── artifacts/
│   │   ├── ArtifactBase.js      ← base class for all artifacts
│   │   ├── PETBottle.js         ← artifact 01
│   │   ├── PlasticBag.js        ← artifact 02
│   │   ├── MicroplasticCloud.js ← artifact 03
│   │   ├── PollutedDrop.js      ← artifact 04
│   │   └── BiodegradableBag.js  ← artifact 05
│   ├── scenes/
│   │   ├── SceneManager.js      ← controls which scene is active
│   │   ├── HeroScene.js         ← polluted planet, opening
│   │   ├── ScanScene.js         ← artifact scanning sequence
│   │   ├── SortingStation.js    ← circular hub scene
│   │   └── FinalScene.js        ← clean planet, closing
│   ├── ui/
│   │   ├── HUD.js               ← HUD labels anchored to 3D objects
│   │   ├── Overlay.js           ← artifact detail panel
│   │   ├── LoadingScreen.js     ← loading + intro animation
│   │   └── ScanLine.js          ← decorative scan line effect
│   ├── shaders/
│   │   ├── chromaticAberration.glsl
│   │   ├── oceanSurface.glsl
│   │   ├── plasticMaterial.glsl
│   │   ├── fogVolume.glsl
│   │   ├── caustics.glsl
│   │   └── particles.glsl
│   └── utils/
│       ├── math.js              ← lerp, clamp, remap, bezier helpers
│       ├── colors.js            ← Three.js color constants
│       └── debug.js             ← optional dat.gui for development
```

---

## 4. DESIGN SYSTEM

### Color Palette
```javascript
// src/utils/colors.js
export const COLORS = {
  // Background / Environment
  OCEAN_DEEP:       '#0a1628', // Main background, deep ocean
  OCEAN_MID:        '#112240', // Mid-water, fog layers
  OCEAN_SURFACE:    '#1a3a5c', // Near surface, lighter blue
  OCEAN_HIGHLIGHT:  '#4a9bbe', // Light caustics, highlights

  // Pollution / Danger
  PLASTIC_DIRTY:    '#d4c5a9', // Yellowish dirty plastic color
  PLASTIC_CLEAR:    '#c8dde8', // Clear plastic, slightly tinted
  CONTAMINATION:    '#8fad6b', // Toxic green, used sparingly
  DANGER_HIGH:      '#e85d4a', // Risk indicator — RED
  DANGER_MED:       '#f0a500', // Risk indicator — AMBER

  // UI / HUD
  HUD_PRIMARY:      '#a8c5d8', // HUD text, opacity 0.65
  HUD_SECONDARY:    '#6a8fa0', // HUD secondary labels
  TEXT_PRIMARY:     '#e8f0f8', // Main readable text
  TEXT_DIM:         '#5a7a8a', // Dimmed decorative text

  // Solution / Hope
  CLEAN_BLUE:       '#2a7fc9', // Used only in solution section
  CLEAN_GREEN:      '#4a9e6a', // Used only in final scene

  // Overlay UI
  OVERLAY_BG:       'rgba(5, 15, 30, 0.92)',
  OVERLAY_BORDER:   'rgba(74, 155, 190, 0.3)',
};
```

### Typography
```css
/* Load via Google Fonts or self-host */
/* Display: Space Mono — technical, scanner aesthetic */
/* Body: Syne — modern, clean, slightly geometric */
/* HUD: Courier Prime — monospaced, scientific */

@import url('https://fonts.googleapis.com/css2?family=Space+Mono:wght@400;700&family=Syne:wght@300;400;600&family=Courier+Prime:wght@400&display=swap');

:root {
  --font-display: 'Space Mono', monospace;   /* Logo, section titles */
  --font-body: 'Syne', sans-serif;            /* Overlay text, descriptions */
  --font-hud: 'Courier Prime', monospace;    /* All HUD labels, coordinates */

  --size-hud: 10px;
  --size-small: 12px;
  --size-body: 14px;
  --size-title: 18px;
  --size-hero: clamp(28px, 5vw, 56px);

  --tracking-hud: 0.15em;
  --tracking-title: 0.08em;
}
```

### Spacing & Layout
```css
:root {
  /* Canvas is always 100vw x 100vh, fixed */
  /* Overlay panel: 380px wide, right-aligned */
  /* HUD labels: positioned via JS from 3D world coordinates */
  --overlay-width: 380px;
  --overlay-padding: 32px;
  --hud-line-height: 1.6;
}
```

---

## 5. HTML STRUCTURE

The HTML must be minimal. The WebGL canvas does 95% of the work.

```html
<!DOCTYPE html>
<html lang="ro">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Scanarea Planetei — Urma Plasticului</title>
  <link rel="stylesheet" href="/src/style.css">
</head>
<body>

  <!-- LOADING SCREEN — visible first, fades out -->
  <div id="loading-screen">
    <div class="loading-bar-container">
      <div class="loading-bar" id="loading-bar"></div>
    </div>
    <div class="loading-text">
      <span class="loading-label">INIȚIALIZARE SCANARE PLANETARĂ</span>
      <span class="loading-percent" id="loading-percent">0%</span>
    </div>
  </div>

  <!-- MAIN CANVAS — Three.js renders here -->
  <canvas id="webgl-canvas"></canvas>

  <!-- SCROLL CONTAINER — invisible, just creates scroll height -->
  <!-- Height is set dynamically by ScrollEngine.js -->
  <div id="scroll-container"></div>

  <!-- HUD OVERLAY — positioned by JS, always on top of canvas -->
  <div id="hud-container"></div>

  <!-- ARTIFACT DETAIL OVERLAY — opens on click -->
  <div id="overlay" class="overlay hidden">
    <button id="overlay-close" class="overlay-close">
      <span>[ ÎNCHIDE SCANARE ]</span>
    </button>
    <div class="overlay-content">
      <div class="overlay-id" id="overlay-id"></div>
      <div class="overlay-divider"></div>
      <div class="overlay-section">
        <span class="overlay-section-label">////// SUMAR</span>
        <p id="overlay-summary"></p>
      </div>
      <div class="overlay-section">
        <span class="overlay-section-label">////// IMPACT</span>
        <p id="overlay-impact"></p>
      </div>
      <div class="overlay-section">
        <span class="overlay-section-label">////// ACȚIUNE</span>
        <p id="overlay-action"></p>
      </div>
    </div>
    <!-- Decorative corner elements -->
    <div class="corner top-left"></div>
    <div class="corner top-right"></div>
    <div class="corner bottom-left"></div>
    <div class="corner bottom-right"></div>
  </div>

  <!-- AUDIO TOGGLE — bottom left, always visible -->
  <button id="audio-toggle" class="audio-toggle">
    <span id="audio-label">◁) SUNET: ACTIV</span>
  </button>

  <!-- SCAN LINE — decorative horizontal line that moves -->
  <div id="scan-line"></div>

  <!-- SCROLL HINT — fades out after first scroll -->
  <div id="scroll-hint">
    <span>Derulați pentru a iniția scanarea</span>
    <div class="scroll-arrow">↓</div>
  </div>

  <script type="module" src="/src/main.js"></script>
</body>
</html>
```

---

## 6. SCROLL TIMELINE — THE BACKBONE

This is the most critical system. Every camera position, object state, HUD visibility, and UI change is driven by a single normalized scroll value from 0.0 to 1.0.

```javascript
// src/core/ScrollEngine.js

/*
  SCROLL TIMELINE MAP
  Each scene has a scrollStart and scrollEnd (0.0 to 1.0)
  Between those values, camera lerps to the scene's position/target
  
  SCENE_00: 0.00 → 0.00  (static, intro)
  SCENE_01: 0.00 → 0.12  (polluted ocean hero — camera wide)
  SCENE_02: 0.12 → 0.25  (PET bottle artifact)
  SCENE_03: 0.25 → 0.38  (plastic bag artifact)
  SCENE_04: 0.38 → 0.52  (microplastic cloud artifact)
  SCENE_05: 0.52 → 0.62  (polluted water drop artifact)
  SCENE_06: 0.62 → 0.75  (sorting station — circular hub)
  SCENE_07: 0.75 → 0.87  (biodegradable alternative)
  SCENE_08: 0.87 → 1.00  (clean planet + final message)
*/

export const SCROLL_SCENES = [
  {
    id: 'SCENE_01',
    name: 'Planeta poluată',
    scrollStart: 0.00,
    scrollEnd: 0.12,
    camera: {
      position: { x: 0, y: 8, z: 20 },
      target: { x: 0, y: 0, z: 0 },
      fov: 75,
    },
    fog: { color: '#0a1628', near: 10, far: 80 },
    ambientIntensity: 0.3,
  },
  {
    id: 'SCENE_02',
    name: 'Artifact — PET Bottle',
    scrollStart: 0.12,
    scrollEnd: 0.25,
    camera: {
      position: { x: -3, y: 2, z: 8 },
      target: { x: 0, y: 0, z: 0 },
      fov: 65,
    },
    fog: { color: '#0d1f3c', near: 5, far: 40 },
    ambientIntensity: 0.4,
    activeArtifact: 'PET_BOTTLE',
  },
  {
    id: 'SCENE_03',
    name: 'Artifact — Plastic Bag',
    scrollStart: 0.25,
    scrollEnd: 0.38,
    camera: {
      position: { x: 4, y: 1, z: 7 },
      target: { x: 0, y: 0, z: 0 },
      fov: 65,
    },
    fog: { color: '#0e2040', near: 5, far: 35 },
    ambientIntensity: 0.35,
    activeArtifact: 'PLASTIC_BAG',
  },
  {
    id: 'SCENE_04',
    name: 'Artifact — Microplastic Cloud',
    scrollStart: 0.38,
    scrollEnd: 0.52,
    camera: {
      position: { x: -2, y: -1, z: 9 },
      target: { x: 0, y: 0.5, z: 0 },
      fov: 70,
    },
    fog: { color: '#0a1a35', near: 3, far: 30 },
    ambientIntensity: 0.25,
    activeArtifact: 'MICROPLASTIC',
  },
  {
    id: 'SCENE_05',
    name: 'Artifact — Polluted Drop',
    scrollStart: 0.52,
    scrollEnd: 0.62,
    camera: {
      position: { x: 2, y: 2, z: 8 },
      target: { x: 0, y: 0, z: 0 },
      fov: 60,
    },
    fog: { color: '#0c1e3a', near: 5, far: 35 },
    ambientIntensity: 0.4,
    activeArtifact: 'POLLUTED_DROP',
  },
  {
    id: 'SCENE_06',
    name: 'Sorting Station',
    scrollStart: 0.62,
    scrollEnd: 0.75,
    camera: {
      position: { x: 0, y: 12, z: 0 },
      target: { x: 0, y: 0, z: 0 },
      fov: 80,
    },
    fog: { color: '#0a1628', near: 8, far: 50 },
    ambientIntensity: 0.6,
    isSortingStation: true,
  },
  {
    id: 'SCENE_07',
    name: 'Artifact — Biodegradable',
    scrollStart: 0.75,
    scrollEnd: 0.87,
    camera: {
      position: { x: -3, y: 1, z: 7 },
      target: { x: 0, y: 0, z: 0 },
      fov: 65,
    },
    fog: { color: '#0a1e30', near: 5, far: 40 },
    ambientIntensity: 0.7,
    activeArtifact: 'BIODEGRADABLE',
  },
  {
    id: 'SCENE_08',
    name: 'Planeta curățată',
    scrollStart: 0.87,
    scrollEnd: 1.00,
    camera: {
      position: { x: 0, y: 6, z: 18 },
      target: { x: 0, y: 0, z: 0 },
      fov: 72,
    },
    fog: { color: '#112240', near: 15, far: 100 },
    ambientIntensity: 1.0,
  },
];
```

---

## 7. CAMERA SYSTEM

The camera must NEVER jump. Every transition is interpolated.

```javascript
// src/world/CameraPath.js

/*
  Camera movement principles:
  - Always lerp position and target, never set directly
  - Lerp factor: 0.05 (very smooth, slight lag behind scroll)
  - Never use OrbitControls (user doesn't control camera)
  - Add micro-drift: camera oscillates slightly (±0.05 units) on X/Y
  - When artifact is active: camera slightly orbit-focuses on artifact
  - During sorting station: camera does slow top-down rotation
  
  Camera movement types per scene:
  HERO:            wide establishing shot, slow push forward
  ARTIFACT:        3/4 view angle, slight orbit, push-in on approach
  SORTING:         top-down, slow 360° rotation while user is in scene
  FINAL:           matches hero but environment is transformed
  
  Transition between scenes:
  - Chromatic aberration spikes for 0.3s during transition peak
  - Fog density briefly increases then clears
  - Camera lerp speed temporarily increases (snappier cut feel)
*/

export class CameraPath {
  constructor(camera) {
    this.camera = camera;
    this.targetPosition = new THREE.Vector3();
    this.targetLookAt = new THREE.Vector3();
    this.currentLookAt = new THREE.Vector3();
    this.microDriftTime = 0;
    this.lerpFactor = 0.05;
    this.transitionLerp = 0.05; // increases during transitions
  }

  tick(deltaTime, scrollProgress) {
    // Find active scene
    const scene = this.getSceneAtScroll(scrollProgress);
    
    // Set targets
    this.targetPosition.set(
      scene.camera.position.x,
      scene.camera.position.y,
      scene.camera.position.z
    );
    this.targetLookAt.set(
      scene.camera.target.x,
      scene.camera.target.y,
      scene.camera.target.z
    );
    
    // Micro-drift (breathing effect)
    this.microDriftTime += deltaTime * 0.3;
    const driftX = Math.sin(this.microDriftTime) * 0.04;
    const driftY = Math.cos(this.microDriftTime * 0.7) * 0.02;
    
    // Apply lerp
    this.camera.position.lerp(this.targetPosition, this.lerpFactor);
    this.camera.position.x += driftX;
    this.camera.position.y += driftY;
    
    // LookAt lerp
    this.currentLookAt.lerp(this.targetLookAt, this.lerpFactor);
    this.camera.lookAt(this.currentLookAt);
  }
}
```

---

## 8. ARTIFACT DATA — COMPLETE SPECIFICATION

Each artifact is a 3D object with:
- A Three.js mesh (described below)
- Floating animation (sin wave Y offset)
- Slow Y-axis rotation
- HUD label anchored to it in screen space
- Raycasted click area
- Overlay data

### ARTIFACT_01 — PET BOTTLE
```javascript
export const ARTIFACT_PET_BOTTLE = {
  id: 'WASTE_01',
  name: 'Sticlă PET',
  position: { x: 0, y: 0, z: 0 },
  rotation: { x: 0.2, y: 0, z: -0.1 },
  scale: 1.0,
  
  // 3D description: transparent-ish cylinder with bottle neck
  // Material: MeshPhysicalMaterial, high transmission, slight tint #c8dde8
  // Inside the bottle: visible dirty water (darker fluid mesh)
  // Surface: slight roughness 0.1, ior 1.4
  
  geometry: 'bottle', // create procedurally
  material: {
    type: 'MeshPhysicalMaterial',
    color: '#c8dde8',
    transmission: 0.85,
    roughness: 0.08,
    ior: 1.4,
    thickness: 0.5,
    envMapIntensity: 1.2,
  },
  
  floatSpeed: 0.4,
  floatAmplitude: 0.08,
  rotationSpeed: 0.003,
  
  hud: {
    id: 'DEȘEU_01',
    lines: [
      { label: 'TIP', value: 'STICLĂ PET' },
      { label: 'MATERIAL', value: 'Polietilen tereftalat' },
      { label: 'STATUS', value: 'Non-biodegradabil' },
      { label: 'DESCOMPUNERE', value: '450 ani' },
      { label: 'RISC', value: 'RIDICAT', color: '#f0a500' },
    ],
    offset: { x: 120, y: -40 }, // screen-space offset from object center
    lineToObject: true, // draw thin line from HUD to object
  },
  
  overlay: {
    id: '/// DEȘEU_01 — STICLĂ PET',
    summary: 'Sticlele PET sunt cel mai frecvent deșeu plastic din lume. Produse din polietilen tereftalat, ele se acumulează în oceane și pe uscat, persistând sute de ani.',
    impact: 'O singură sticlă PET durează 450 de ani pentru a se descompune. La nivel global, se produc 500 de miliarde de sticle de plastic pe an — mai puțin de 30% sunt reciclate.',
    action: 'Alege sticle din sticlă sau metal reutilizabile. Separă plasticul PET și aruncă-l la containerul galben. Refuză plastic de unică folosință.',
  },
};
```

### ARTIFACT_02 — PLASTIC BAG
```javascript
export const ARTIFACT_PLASTIC_BAG = {
  id: 'WASTE_02',
  name: 'Pungă de plastic',
  position: { x: 0, y: 0, z: 0 },
  
  // 3D description: thin, semi-transparent organic shape
  // Simulates a floating plastic bag underwater — irregular, flowing edges
  // Use PlaneGeometry with displacement shader to create organic feel
  // Material: very thin, MeshPhysicalMaterial, high transmission
  
  material: {
    type: 'MeshPhysicalMaterial',
    color: '#d8e8f0',
    transmission: 0.92,
    roughness: 0.05,
    ior: 1.1,
    side: THREE.DoubleSide,
  },
  
  floatSpeed: 0.25,
  floatAmplitude: 0.12,
  rotationSpeed: 0.002,
  
  hud: {
    id: 'DEȘEU_02',
    lines: [
      { label: 'TIP', value: 'PUNGĂ PLASTIC' },
      { label: 'MATERIAL', value: 'Polietilenă' },
      { label: 'STATUS', value: 'Persistent' },
      { label: 'IMPACT', value: 'Oceane / Faună' },
      { label: 'RISC', value: 'CRITIC', color: '#e85d4a' },
    ],
    offset: { x: -140, y: 20 },
    lineToObject: true,
  },
  
  overlay: {
    id: '/// DEȘEU_02 — PUNGĂ PLASTIC',
    summary: 'Pungile de plastic imită meduze în apă, înșelând broaștele țestoase și păsările marine care le înghit. Sunt atât de ușoare încât pot pluti mii de kilometri pe curenții oceanici.',
    impact: 'Pungile de plastic omoară anual peste 1 milion de păsări marine și 100.000 de mamifere marine. O singură pungă poate ucide de mai multe ori — după ce victima se descompune, punga este eliberată și plutește din nou.',
    action: 'Folosește sacoșe reutilizabile din pânză sau hârtie. Refuză punga la casă de fiecare dată. Fiecare pungă refuzată contează.',
  },
};
```

### ARTIFACT_03 — MICROPLASTIC CLOUD
```javascript
export const ARTIFACT_MICROPLASTIC = {
  id: 'WASTE_03',
  name: 'Nor de microplastic',
  position: { x: 0, y: 0, z: 0 },
  
  // 3D description: NOT a solid object
  // A particle system — thousands of tiny fragments (< 5mm)
  // Particles drift slowly in multiple directions
  // Color: mix of off-white (#d4c5a9) and slight blue (#c8dde8)
  // Some particles catch light and glint
  // The "cloud" has a roughly spherical boundary but is diffuse
  
  type: 'particle_system',
  particleCount: 3000,
  particleSize: { min: 0.02, max: 0.08 },
  spread: { x: 2.5, y: 2.5, z: 2.5 },
  driftSpeed: 0.008,
  colors: ['#d4c5a9', '#c8dde8', '#a0b8c8'],
  
  hud: {
    id: 'DEȘEU_03',
    lines: [
      { label: 'TIP', value: 'MICROPLASTIC' },
      { label: 'DIMENSIUNE', value: '< 5 mm' },
      { label: 'STATUS', value: 'Invizibil / Toxic' },
      { label: 'IMPACT', value: 'Lanț alimentar uman' },
      { label: 'RISC', value: 'EXTREM', color: '#e85d4a' },
    ],
    offset: { x: 130, y: 30 },
    lineToObject: true,
  },
  
  overlay: {
    id: '/// DEȘEU_03 — MICROPLASTIC',
    summary: 'Microplasticele sunt fragmente invizibile de plastic (sub 5mm) rezultate din degradarea plasticului mare sau din fibre sintetice. Se găsesc în sânge uman, placentă, și creier.',
    impact: 'Fiecare persoană ingerează aproximativ 5 grame de microplastic pe săptămână — echivalentul unui card de credit. Microplasticele transportă substanțe chimice toxice direct în organism.',
    action: 'Folosește filtre pentru mașina de spălat care rețin microfibrelele. Evită produsele cosmetice cu microperle. Alege materiale naturale în locul celor sintetice.',
  },
};
```

### ARTIFACT_04 — POLLUTED WATER DROP
```javascript
export const ARTIFACT_POLLUTED_DROP = {
  id: 'WASTE_04',
  name: 'Picătură de apă poluată',
  position: { x: 0, y: 0, z: 0 },
  
  // 3D description: perfect teardrop / raindrop shape
  // MeshPhysicalMaterial, transmission high
  // INSIDE the drop: visible dark particles swirling (simple shader)
  // Outside: slight murky tint #b8c8d0
  // The drop has visible tension at the tip
  
  material: {
    type: 'MeshPhysicalMaterial',
    color: '#b8c8d0',
    transmission: 0.80,
    roughness: 0.02,
    ior: 1.33, // real water IOR
    thickness: 1.2,
  },
  
  hud: {
    id: 'DEȘEU_04',
    lines: [
      { label: 'TIP', value: 'APĂ CONTAMINATĂ' },
      { label: 'COMPOZIȚIE', value: 'H₂O + compuși chimici' },
      { label: 'STATUS', value: 'Nepotabilă' },
      { label: 'SURSA', value: 'Deșeuri industriale' },
      { label: 'RISC', value: 'RIDICAT', color: '#f0a500' },
    ],
    offset: { x: 140, y: -30 },
    lineToObject: true,
  },
  
  overlay: {
    id: '/// DEȘEU_04 — APĂ POLUATĂ',
    summary: 'Plasticul eliberează substanțe chimice toxice în apă pe măsură ce se degradează — ftalați, BPA, metale grele. Aceste substanțe ajung în sursa de apă potabilă.',
    impact: 'Circa 80% din poluarea marină provine din surse terestre. Râurile transportă milioane de tone de plastic anual în oceane, otrăvind ecosisteme întregi de la sursă.',
    action: 'Nu arunca deșeuri în râuri sau canale. Participă la acțiuni de curățare a malurilor. Alege produse cu ambalaje biodegradabile sau fără ambalaj.',
  },
};
```

### ARTIFACT_05 — BIODEGRADABLE BAG (Solution artifact)
```javascript
export const ARTIFACT_BIODEGRADABLE = {
  id: 'SOL_01',
  name: 'Pungă biodegradabilă',
  position: { x: 0, y: 0, z: 0 },
  
  // 3D description: similar shape to plastic bag but different texture
  // Material: appears slightly fibrous/organic, not perfectly clear
  // Color: warm cream/beige tones #e8d8b0
  // Small leaves or organic texture visible on surface
  // POSITIVE aura: slight green caustic light emanating from it
  
  material: {
    type: 'MeshStandardMaterial',
    color: '#c8b880',
    roughness: 0.6,
    metalness: 0.0,
  },
  
  isPositive: true, // Changes HUD color scheme, removes danger indicators
  
  hud: {
    id: 'SOL_01',
    lines: [
      { label: 'TIP', value: 'PUNGĂ BIODEGRADABILĂ' },
      { label: 'MATERIAL', value: 'Amidon de porumb' },
      { label: 'STATUS', value: 'Biodegradabil' },
      { label: 'DESCOMPUNERE', value: '90-180 zile' },
      { label: 'RISC', value: 'MINIM', color: '#4a9e6a' },
    ],
    offset: { x: -150, y: -20 },
    lineToObject: true,
  },
  
  overlay: {
    id: '/// SOL_01 — ALTERNATIVĂ BIODEGRADABILĂ',
    summary: 'Pungile biodegradabile sunt produse din materiale naturale — amidon de porumb, celuloza din plante — și se descompun natural în 90-180 de zile, fără a lăsa urme toxice.',
    impact: 'Adoptarea ambalajelor biodegradabile la scară largă ar reduce poluarea plastică cu până la 60%. Companiile din Moldova și România care adoptă aceste standarde beneficiază de facilități fiscale.',
    action: 'Cere produse în ambalaje biodegradabile. Susține magazinele care au eliminat punga de plastic. Promovează alternativele în comunitatea ta.',
  },
};
```

---

## 9. HUD SYSTEM

HUD labels must track 3D objects in real-time as they move and float.

```javascript
// src/ui/HUD.js

/*
  MECHANICS:
  1. For each active artifact, project its 3D position to screen space
  2. Position a DOM element at those screen coordinates
  3. Draw a thin SVG line from DOM element to the projected point
  4. Fade in HUD when camera enters artifact scene range
  5. Fade out HUD when camera leaves artifact scene range
  
  VISUAL STYLE:
  - Font: Courier Prime, 10px, letter-spacing 0.15em
  - All uppercase
  - Opacity: 0.65 default, 1.0 on hover
  - Color: #a8c5d8
  - Labels separated by thin horizontal rules
  - Right-aligned or left-aligned based on offset direction
  - Thin connector line: 1px, rgba(168, 197, 216, 0.4)
  - Small square bullet at object end of line: 3x3px
  
  ANIMATION:
  - On enter: opacity 0 → 0.65, translateY 10px → 0, stagger per line 50ms
  - On exit: opacity 0.65 → 0, translateY 0 → -5px
  - GSAP timeline, ease: 'power2.out'
*/

// Example DOM structure per HUD:
/*
<div class="hud-label" id="hud-WASTE_01" style="left: Xpx; top: Ypx">
  <div class="hud-id">DEȘEU_01</div>
  <div class="hud-line">
    <span class="hud-key">TIP</span>
    <span class="hud-val">STICLĂ PET</span>
  </div>
  <div class="hud-line">
    <span class="hud-key">MATERIAL</span>
    <span class="hud-val">Polietilen tereftalat</span>
  </div>
  ... etc
  <div class="hud-prompt">[ APASĂ PENTRU SCANARE ]</div>
</div>
*/
```

---

## 10. OVERLAY SYSTEM

```javascript
// src/ui/Overlay.js

/*
  OVERLAY BEHAVIOR:
  1. User clicks on artifact (raycaster detects intersection)
  2. GSAP slows down scroll (pointer-events: none on scroll container)
  3. Overlay slides in from right: translateX(100%) → translateX(0)
  4. Artifact remains visible in background, slightly dimmed
  5. Scan sound plays
  6. User reads info
  7. User clicks [ ÎNCHIDE SCANARE ]
  8. Overlay slides out: translateX(0) → translateX(100%)
  9. Scroll re-enables
  
  VISUAL STYLE:
  - Position: fixed, right: 0, top: 0, height: 100vh, width: 380px
  - Background: rgba(5, 15, 30, 0.92)
  - Border left: 1px solid rgba(74, 155, 190, 0.3)
  - Backdrop filter: blur(12px)
  - Padding: 48px 32px
  - Corner decorations: 12px L-shaped brackets at each corner (CSS pseudo-elements or SVG)
  - Section separator: 1px solid rgba(74, 155, 190, 0.15)
  
  CLOSE BUTTON:
  - Top left of overlay
  - Font: Space Mono, 10px, uppercase
  - Color: #4a9bbe
  - No background, no border
  - Hover: color brightens, slight text-shadow glow
  
  SECTION LABELS (////// SUMAR):
  - Font: Space Mono, 9px, tracking 0.2em
  - Color: #4a9bbe, opacity 0.8
  - Margin bottom: 12px
  
  BODY TEXT:
  - Font: Syne, 13px, line-height 1.8
  - Color: #e8f0f8, opacity 0.85
*/
```

---

## 11. OCEAN ENVIRONMENT

```javascript
// src/world/Ocean.js

/*
  The ocean is the world. It must feel alive.
  
  COMPONENTS:
  
  1. OCEAN SURFACE (above camera path)
     - Large PlaneGeometry (200 x 200), subdivided (128 x 128 segments)
     - Custom vertex shader: undulating waves via sin/cos noise
     - Material: semi-transparent, reflects sky faintly
     - Position: y = 15 (above the action)
  
  2. UNDERWATER FOG
     - THREE.Fog or volumetric fog via shader
     - Color: #0d1f3c
     - Density changes per scene (denser in pollution scenes, clearer in solution scenes)
  
  3. CAUSTIC LIGHT
     - Animated texture projected from above
     - Simulates sunlight filtering through water
     - Subtle, slow-moving, blue-tinted
     - Intensity: 0.3 in pollution scenes, 0.8 in clean scene
  
  4. FLOATING PARTICLES (ambient)
     - 500 tiny white particles drifting upward slowly
     - Represent particles of light/debris in water
     - Always present, very subtle
     - Size: 0.02 - 0.05 units
  
  5. OCEAN FLOOR (distant, barely visible)
     - Simple flat plane, rocky texture
     - Very dark, barely lit
     - Purpose: give sense of depth, horizon
  
  6. PLASTIC DEBRIS FIELD (hero scene only)
     - 200+ small plastic fragments randomly placed in view
     - Mix of fragment shapes (flat, angular, torn)
     - Colors: #d4c5a9, #c8dde8, #b0c0cc
     - Slowly rotating, drifting in subtle currents
     - On FINAL scene: these gradually fade out / sink (GSAP opacity 1 → 0)
*/
```

---

## 12. SHADER SPECIFICATIONS

### Chromatic Aberration (transition effect)
```glsl
// src/shaders/chromaticAberration.glsl
// Applied as post-processing pass during scene transitions
// Intensity: 0.0 baseline, spikes to 0.015 during transitions over 0.3s

uniform sampler2D tDiffuse;
uniform float intensity;
uniform vec2 resolution;

varying vec2 vUv;

void main() {
  vec2 offset = intensity * vec2(1.0 / resolution.x, 0.0);
  
  vec4 cr = texture2D(tDiffuse, vUv + offset);
  vec4 cg = texture2D(tDiffuse, vUv);
  vec4 cb = texture2D(tDiffuse, vUv - offset);
  
  gl_FragColor = vec4(cr.r, cg.g, cb.b, cg.a);
}
```

### Plastic Material Shader
```glsl
// src/shaders/plasticMaterial.glsl
// Fresnel-based transparency variation
// Makes plastic look correctly refractive at edges

uniform float fresnelPower;
uniform vec3 baseColor;
uniform float opacity;

varying vec3 vNormal;
varying vec3 vViewDir;

void main() {
  float fresnel = pow(1.0 - abs(dot(normalize(vNormal), normalize(vViewDir))), fresnelPower);
  vec3 color = mix(baseColor, vec3(1.0), fresnel * 0.3);
  gl_FragColor = vec4(color, opacity + fresnel * 0.2);
}
```

### Scan Line Effect
```glsl
// Horizontal scan line that sweeps across screen periodically
// Subtle, not intrusive — 1px line with soft glow
// Period: every 4 seconds, sweeps in 1.5s
// Color: rgba(74, 155, 190, 0.15)
```

---

## 13. SORTING STATION SCENE (SCENE_06)

This is the visual pivot point of the experience. The narrative shifts from problem to solution here.

```javascript
/*
  MECHANICS:
  - Camera moves to top-down view (looking straight down from y=12)
  - Camera slowly rotates 360° while user is in this scroll range
  - On the floor below: a circular arrangement of 4 containers
  - Each container represents a waste category:
    CONTAINER_A: Plastic (yellow)
    CONTAINER_B: Metal / Sticlă (green)
    CONTAINER_C: Hârtie (blue)
    CONTAINER_D: Organic (brown)
  
  - Artifacts from previous scenes drift IN to the circle
  - They sort themselves into the correct container
  - Particle burst when artifact enters container
  - Color of particles = container color
  
  - Text appears briefly (no HUD labels, just centered text):
    "SEPARAREA DEȘEURILOR
     PRIMA LINIE DE APĂRARE"
  
  - After sorting animation: camera slowly pulls back up and forward
  - Fog clears slightly, light warms
*/
```

---

## 14. AUDIO SYSTEM

```javascript
// src/core/AudioManager.js

/*
  LAYERS:
  1. BASE AMBIENT: ocean-ambient.mp3 — deep underwater, constant, loop
     Volume: 0.4, fade in over 2s at load
  
  2. POLLUTION LAYER: plastic-crackle.mp3 — subtle plastic sounds, loop
     Volume: 0.2 in hero, increases to 0.5 in artifact scenes
     Fades out completely in solution sections (SCENE_07, SCENE_08)
  
  3. INTERACTION SOUNDS:
     - Artifact hover: none (too distracting)
     - Artifact click: scan-activate.mp3, volume 0.6, play once
     - Overlay open: overlay-open.mp3, volume 0.4, play once
     - Overlay close: overlay-close.mp3, volume 0.4, play once
  
  4. AUDIO TOGGLE:
     - Bottom left: "◁) SUNET: ACTIV" / "◁) SUNET: OPRIT"
     - Toggles master volume 0 ↔ previous value
     - Fade in/out over 0.5s when toggling
  
  IMPORTANT: All audio must be triggered by user interaction first
  (browser autoplay policy). The audio toggle button is the user's
  first interaction. Start audio only after user clicks it once,
  or after first scroll.
*/
```

---

## 15. FINAL SCENE — CLEAN PLANET (SCENE_08)

```javascript
/*
  This scene must feel like a reward. Emotional payoff.
  
  CHANGES FROM HERO:
  - Same camera angle as SCENE_01 (visual echo, intentional)
  - Plastic debris field: fully faded out (opacity 0)
  - Ocean color: slightly warmer, more transparent
  - Caustic light: full intensity (0.8 → 1.0)
  - Fog: lighter, less dense
  - Ambient light: warmest in the experience
  
  CENTRAL ELEMENT:
  - A slowly rotating Earth-like sphere (simple, not photorealistic)
  - Mostly ocean-colored, with faint continent outlines
  - Clean, no plastic overlay
  - Subtle glow: #4a9e6a at 0.2 intensity
  
  PARTICLE REVEAL:
  - When camera arrives at final scene, sphere emits 500 particles outward
  - Particles: small, white-blue, fade out after 2s
  - Like the planet exhaling
  
  TEXT:
  - Center screen, large
  - Animated letter-by-letter reveal (GSAP stagger, 0.04s per char)
  
  "TU POȚI SCHIMBA ASTA."
  (Space Mono, 28px, #e8f0f8)
  
  Then after 1.5s delay:
  "Începe azi. Separă. Refuză. Acționează."
  (Syne, 16px, #a8c5d8, opacity 0.8)
  
  Then after 2s delay:
  Credits section:
  "/// ECHIPĂ: [names]"
  "/// SURSE: [links]"
  "/// PROIECT EDUCATIV — 2024"
  
  NO big buttons. NO social share. NO generic CTAs.
  The message is the CTA.
*/
```

---

## 16. LOADING SCREEN

```javascript
/*
  STYLE: Minimal, technical
  Background: #0a1628 (matches scene perfectly, no flash)
  
  CONTENT:
  - Top center: "INIȚIALIZARE SCANARE PLANETARĂ"
    Font: Space Mono, 11px, tracking 0.3em, uppercase, #4a9bbe
  
  - Center: scanning animation (NOT a spinner)
    Two concentric circles, one rotating slowly (3s), one counter-rotating (5s)
    Very thin stroke, #4a9bbe at opacity 0.4
    A horizontal scan line moving through the circles
  
  - Bottom center: progress bar
    Width: 200px, height: 1px
    Background: rgba(74, 155, 190, 0.2)
    Fill: rgba(74, 155, 190, 0.8)
    Animated via GSAP as assets load
  
  - Below bar: percentage counter (0% → 100%)
    Font: Courier Prime, 12px, #6a8fa0
  
  ON COMPLETE:
  - Percentage reaches 100%
  - 0.5s pause
  - Scanning animation expands to full screen (scale 1 → 30)
  - Fade out loading screen
  - Reveal scene with chromatic aberration burst
  - Audio fades in
*/
```

---

## 17. PERFORMANCE REQUIREMENTS

```javascript
/*
  TARGET: 60fps on mid-range laptop (Intel Iris Xe, 8GB RAM)
  
  STRATEGIES:
  
  1. GEOMETRY COMPLEXITY:
     - All artifact geometries: < 5000 polygons
     - Ocean surface: 128x128 subdivisions (adjustable via quality setting)
     - Particle systems: use Points, not individual meshes
  
  2. MATERIALS:
     - Limit MeshPhysicalMaterial to main artifacts only (expensive)
     - Everything else: MeshStandardMaterial
     - Reuse materials where possible (don't create new Material() per mesh)
  
  3. SHADOWS:
     - NO real-time shadows (too expensive underwater)
     - Fake shadows: baked textures or blurred circles below objects
  
  4. TEXTURE OPTIMIZATION:
     - All textures: power of 2 dimensions (512, 1024, 2048)
     - Compress: use .webp or KTX2 format via vite-plugin-ktx2
     - Caustic texture: 512x512 is sufficient
  
  5. RENDER OPTIMIZATION:
     - renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
     - Use frustum culling (Three.js default, don't disable)
     - Dispose of geometries/materials when switching scenes
  
  6. SCROLL PERFORMANCE:
     - NEVER do heavy computation in scroll handler
     - Compute scroll value → store in variable → use in requestAnimationFrame
     - Use GSAP ticker instead of custom RAF where possible
  
  7. QUALITY TIER (auto-detect):
     const tier = detectGPUTier(); // use detect-gpu library
     if (tier.tier < 2) { reduceParticles(); reduceOceanSubdivisions(); }
*/
```

---

## 18. WHAT NOT TO DO

This section is as important as everything above.

```
❌ DO NOT add a navigation bar
❌ DO NOT use section-based scrolling (snap scroll, section elements)
❌ DO NOT add a footer in the traditional sense
❌ DO NOT use Bootstrap, Tailwind, or any CSS framework
❌ DO NOT use stock 3D models from Sketchfab without modification
❌ DO NOT add social media icons
❌ DO NOT add cookie banners
❌ DO NOT use ambient occlusion maps that are too strong (kills underwater feel)
❌ DO NOT use bloom post-processing excessively (tasteful only)
❌ DO NOT animate text with bounce eases (use power2, power3, none of that elastic)
❌ DO NOT make the HUD text too large (max 11px)
❌ DO NOT use emoji anywhere in the UI
❌ DO NOT let the overlay cover the entire screen (keep canvas partially visible)
❌ DO NOT use CSS transitions for 3D elements (use GSAP exclusively)
❌ DO NOT break the scroll timeline (test at every scroll value 0.0-1.0)
❌ DO NOT add more than one font family per role (one display, one body, one mono)
❌ DO NOT use white backgrounds anywhere
❌ DO NOT add a "loading" spinner — use the scanning animation instead
❌ DO NOT make the experience require clicking to progress (scroll drives it)
```

---

## 19. IMPLEMENTATION ORDER

Build in this exact sequence. Do not skip ahead.

```
PHASE 1 — FOUNDATION (get canvas rendering)
  1. Vite project setup, install dependencies
  2. Basic Three.js scene (renderer, camera, one light)
  3. Render a single test cube, confirm 60fps
  4. Implement GSAP ScrollTrigger basic scroll value (0-1)
  5. Move camera with scroll (lerp between two positions)
  ✓ Milestone: Camera moves smoothly on scroll

PHASE 2 — WORLD (the ocean environment)
  6. Add ocean surface plane with wave shader
  7. Add fog system
  8. Add caustic light texture
  9. Add ambient floating particles
  10. Add ocean floor (basic)
  ✓ Milestone: Feels like being underwater

PHASE 3 — ARTIFACTS (one by one)
  11. PET Bottle geometry + material
  12. Float animation + Y rotation
  13. HUD system (DOM + 3D position tracking)
  14. Raycaster setup with three-mesh-bvh
  15. Overlay system (open/close/content)
  16. Wire PET Bottle to overlay
  17. Repeat for Plastic Bag, Microplastic, Polluted Drop, Biodegradable
  ✓ Milestone: All artifacts clickable with working overlays

PHASE 4 — SCROLL TIMELINE (the spine)
  18. Implement all 8 scene definitions
  19. Camera path through all scenes
  20. HUD fade in/out per scene
  21. Artifact fade in/out per scene (opacity + scale)
  22. Fog density changes per scene
  ✓ Milestone: Full scroll experience end-to-end

PHASE 5 — POLISH
  23. Chromatic aberration post-processing
  24. Transition effect spikes on scene change
  25. Loading screen
  26. Audio system (Howler.js)
  27. Audio toggle
  28. Scan line overlay
  29. Scroll hint (fades after first scroll)
  30. Final scene particles + text reveal
  31. Sorting station animation
  ✓ Milestone: Experience complete

PHASE 6 — OPTIMIZATION
  32. GPU tier detection
  33. Texture compression
  34. Geometry optimization pass
  35. Mobile responsive (scale down, touch scroll)
  36. Cross-browser test (Chrome, Firefox, Safari)
  ✓ Milestone: Production ready
```

---

## 20. REFERENCE AESTHETIC — FINAL CHECK

Before considering this complete, check these against igloo.inc:

| Criteria | igloo.inc | This project |
|---|---|---|
| Full-screen canvas? | ✓ | ✓ |
| Scroll drives camera? | ✓ | ✓ |
| 3D artifacts inspectable? | ✓ | ✓ |
| HUD labels on objects? | ✓ | ✓ |
| Click → overlay → close? | ✓ | ✓ |
| Chromatic aberration transitions? | ✓ | ✓ |
| Monochromatic palette? | ✓ | ✓ (ocean blues) |
| Technical/monospaced UI? | ✓ | ✓ |
| Audio with toggle? | ✓ | ✓ |
| Loop/return narrative? | ✓ | ✓ (planet start → planet end) |
| No traditional navigation? | ✓ | ✓ |
| Performance prioritized? | ✓ | ✓ |

---

## 21. FINAL NOTE TO CLAUDE CODE

You are not building a school project. You are building a portfolio piece that demonstrates mastery of WebGL, Three.js, GSAP, and creative frontend development.

Every decision — geometry shape, material property, font size, animation easing, color value — must be intentional. If you are unsure between two approaches, choose the one that is harder but better. Do not take shortcuts that are visible.

The user who sees this site should feel like they walked into a museum exhibit, not a webpage.

When in doubt: study igloo.inc again. Then make it yours.

---

*SCANAREA PLANETEI: URMA PLASTICULUI*
*Version 1.0 — Production Specification*
*Stack: Three.js + GSAP + Vanilla JS + Vite*