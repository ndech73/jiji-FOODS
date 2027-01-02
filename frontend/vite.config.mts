import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  plugins: [react()],
  server: {
    // Lets the tunnel links open the app
    allowedHosts: ['.trycloudflare.com', '.ngrok-free.app', '.ngrok-free.dev'],
    proxy: {
      '/api': {
        target: 'http://localhost:4000',
        changeOrigin: true,
        // Your backend only trusts localhost, so tell it the request is local.
        // This works in testing only, not on a live server.
        headers: { origin: 'http://localhost:5173' },
      },
    },
  },
  test: {
    environment: 'node',
  },
});