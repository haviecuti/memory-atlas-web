import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig(({ mode }) => ({
  plugins: [react(), tailwindcss()],
  server: { port: 5174 },
  // `--mode single`: one JS and one CSS file, inlined into one HTML by scripts/single-file.mjs
  ...(mode === 'single' && {
    base: './',
    publicDir: false,
    build: {
      outDir: 'dist-single',
      cssCodeSplit: false,
      assetsInlineLimit: Number.MAX_SAFE_INTEGER,
      rollupOptions: { output: { inlineDynamicImports: true } },
    },
  }),
}))
