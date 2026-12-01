import { defineConfig } from 'vite';
import { resolve } from 'node:path';

export default defineConfig({
  base: './',
  appType: 'mpa',
  build: {
    target: 'es2022', // top-level await nas páginas
    rollupOptions: {
      input: {
        index: resolve(import.meta.dirname, 'index.html'),
        membros: resolve(import.meta.dirname, 'membros.html'),
        explorar: resolve(import.meta.dirname, 'explorar.html'),
        jogo: resolve(import.meta.dirname, 'jogo.html'),
      },
    },
  },
  test: { include: ['tests/**/*.test.js'] },
});
