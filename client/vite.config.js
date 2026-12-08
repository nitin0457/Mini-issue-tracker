import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    // same-origin in the browser, so the auth cookie works without CORS
    proxy: { '/api': 'http://localhost:5000' },
  },
});
