import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  build: {
    // Paragon's CSS uses var() inside media queries, which lightningcss rejects;
    // the imported paragon files are pre-minified anyway
    cssMinify: false,
  },
})
