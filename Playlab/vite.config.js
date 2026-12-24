import { fileURLToPath, URL } from 'node:url'

import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import vueDevTools from 'vite-plugin-vue-devtools'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [vue(), tailwindcss(), vueDevTools()],
  // Se importa solo dentro del worker: sin esto, Vite lo descubre tarde y recarga la página
  optimizeDeps: { include: ['@mediapipe/tasks-vision'] },
  build: {
    // Los efectos se piden con fetch(): incrustados como data:, los bloquearía la política de
    // seguridad de nginx.conf
    assetsInlineLimit: (archivo) => (archivo.endsWith('.mp3') ? false : undefined),
  },
  // El worker de gestos carga MediaPipe con import()
  worker: { format: 'es' },
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
})
