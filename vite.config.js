import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  // IMPORTANT: Set this to your repository name for GitHub Pages
  base: '/',
  build: {
    rollupOptions: {
      // Two pages: the portfolio at / and the project book at /lab/
      input: ['index.html', 'lab/index.html'],
    },
  },
})
