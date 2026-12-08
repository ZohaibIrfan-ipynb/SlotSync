import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// base './' lets the built app run from any folder or from GitHub Pages.
export default defineConfig({
  plugins: [react()],
  base: './',
  server: { port: 5173 },
  test: { environment: 'node' },
} as any);
