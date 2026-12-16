import { fileURLToPath, URL } from 'node:url'
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

// Обычная сборка (npm run build) — база '/', работает локально.
// Сборка для GitHub Pages (npm run build:gh) — база '/HOTEL-API/',
// потому что сайт живёт по адресу https://santa-clauss.github.io/HOTEL-API/
export default defineConfig(({ mode }) => ({
  base: mode === 'github' ? '/HOTEL-API/' : '/',
  plugins: [vue()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url))
    }
  }
}))
