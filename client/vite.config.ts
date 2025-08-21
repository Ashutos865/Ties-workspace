// client/vite.config.ts
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// [https://vitejs.dev/config/](https://vitejs.dev/config/)
export default defineConfig({
  plugins: [react()],
  // Ensure the base URL for your application is set correctly.
  // For single-page apps like yours, it should typically be '/'.
  base: '/',
  server: {
    port: 5173,
    open: true,
    // This proxy ensures API calls go to your backend
    proxy: {
      '/api': {
        target: 'http://localhost:5000', // Ensure this matches your backend port
        changeOrigin: true,
        secure: false,
      },
    },
    // No need to add historyApiFallback here; Vite handles it automatically.
  },
})
