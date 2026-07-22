import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import {resolve} from 'node:path'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  build: {
    // Paragon's CSS uses var() inside media queries, which lightningcss rejects;
    // the imported paragon files are pre-minified anyway
    cssMinify: false,
    lib: {
      entry: resolve(import.meta.dirname, 'src/Editor.tsx'),
      name: 'ParagonRTE',
      fileName: 'paragon-rich-text-editor'
    },
    rolldownOptions: {
      external: ['react', '@openedx/paragon', '@openedx/paragon/icons'],
      output: {
        globals: {
          react: 'react'
        }

      }
    }
  },
})
