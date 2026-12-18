import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  base: '/',
  build: {
    manifest: true, // <-- Thêm cụm này để Vite xuất file manifest.json
  },
})