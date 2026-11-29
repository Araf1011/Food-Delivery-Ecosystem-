import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    proxy: {
      "/api": {      // This means requests beginning with /api are forwarded to Django.
        target: "http://localhost:8000",
        changeOrigin: true,
      },
    },
  },
})
