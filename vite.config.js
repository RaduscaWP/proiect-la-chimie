import { defineConfig } from 'vite';

// vite-plugin-glsl is added in Phase 5 when .glsl imports are needed.
// For now, import raw shader strings via ?raw or inline them in JS modules.

export default defineConfig({
  root: '.',
  publicDir: 'public',
  build: {
    outDir: 'dist',
    assetsInlineLimit: 0,
  },
  server: {
    port: 3000,
  },
  assetsInclude: ['**/*.glsl', '**/*.vert', '**/*.frag'],
});
