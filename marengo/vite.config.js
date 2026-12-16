import { resolve } from 'node:path';
export default {
  base: './',
  build: {
    assetsInlineLimit: 0,
    rollupOptions: { input: { main: resolve(import.meta.dirname, 'index.html'), strada: resolve(import.meta.dirname, 'strada.html') } }
  }
};
