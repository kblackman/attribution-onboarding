import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// Relative base so the build works at any GitHub Pages path (kblackman.github.io/<repo>/).
export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss()],
  // one version of the case study (index.html; portfolio.html redirects to it for old links) and prototype.html, the
  // clickable setup flow (src/prototype/)
  build: { rollupOptions: { input: { main: 'index.html', portfolio: 'portfolio.html', prototype: 'prototype.html' } } },
})
