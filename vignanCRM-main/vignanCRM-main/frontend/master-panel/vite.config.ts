import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: { port: Number(process.env.PORT) || 5178, strictPort: false },
  preview: { port: Number(process.env.PORT) || 5178 },
  build: { sourcemap: false, minify: true },
})
