import { defineConfig } from 'vite';

export default defineConfig({
  // The projects have their own setup, so Vite doesn't have to look at them
  optimizeDeps: { entries: ['index.html'] }
});
