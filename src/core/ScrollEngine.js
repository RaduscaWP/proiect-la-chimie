import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

/*
  SCROLL TIMELINE MAP
  Each scene has a scrollStart and scrollEnd (0.0 to 1.0)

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

export class ScrollEngine {
  constructor() {
    this.progress = 0;
    this._onScrollCallbacks = [];

    this._initScrollContainer();
    this._initScrollTrigger();
  }

  _initScrollContainer() {
    const container = document.getElementById('scroll-container');
    // 15 viewport-heights of scroll = comfortable, unhurried experience
    this.totalScrollHeight = window.innerHeight * 15;
    container.style.height = `${this.totalScrollHeight}px`;

    window.addEventListener('resize', () => {
      this.totalScrollHeight = window.innerHeight * 15;
      container.style.height = `${this.totalScrollHeight}px`;
      ScrollTrigger.refresh();
    });
  }

  _initScrollTrigger() {
    ScrollTrigger.create({
      start: 0,
      end: 'max',
      onUpdate: (self) => {
        this.progress = self.progress;
        this._onScrollCallbacks.forEach(cb => cb(self.progress));
      },
    });
  }

  // Subscribe to scroll progress updates
  onScroll(callback) {
    this._onScrollCallbacks.push(callback);
  }

  // Returns the scene data for the given scroll progress
  getSceneAtProgress(progress) {
    const scenes = SCROLL_SCENES;
    for (let i = scenes.length - 1; i >= 0; i--) {
      if (progress >= scenes[i].scrollStart) {
        return { scene: scenes[i], index: i };
      }
    }
    return { scene: scenes[0], index: 0 };
  }

  // Returns the two scenes surrounding the current progress
  // and the normalized t between them (0-1)
  getInterpolationData(progress) {
    const scenes = SCROLL_SCENES;
    progress = Math.max(0, Math.min(1, progress));

    let currentIndex = 0;
    for (let i = scenes.length - 1; i >= 0; i--) {
      if (progress >= scenes[i].scrollStart) {
        currentIndex = i;
        break;
      }
    }

    const current = scenes[currentIndex];
    const next = scenes[Math.min(currentIndex + 1, scenes.length - 1)];
    const rangeStart = current.scrollStart;
    const rangeEnd = next.scrollStart !== undefined && currentIndex < scenes.length - 1
      ? next.scrollStart
      : 1.0;

    const range = rangeEnd - rangeStart;
    const t = range > 0 ? (progress - rangeStart) / range : 0;

    return {
      current,
      next,
      t: Math.max(0, Math.min(1, t)),
      currentIndex,
    };
  }
}
