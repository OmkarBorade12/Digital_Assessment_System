import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    host: true, // Listen on all addresses including LAN
    port: 5173,
    strictPort: false,
    hmr: {
      overlay: true, // Show errors as overlay
    },
    watch: {
      usePolling: true, // Better file watching for real-time updates
    },
  },
})
