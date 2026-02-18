import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => ({
  plugins: [
    react(),
    tailwindcss(),
  ],
  server: {
    port: Number(process.env.PORT) || 5175,
    strictPort: false,
  },
  preview: {
    port: Number(process.env.PORT) || 5175,
  },
  build: {
    sourcemap: false,
    minify: true,
  },
  esbuild: mode === 'production' ? { drop: ['console', 'debugger'] } : {},
}))
