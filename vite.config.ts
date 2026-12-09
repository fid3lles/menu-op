import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { fileURLToPath, URL } from 'node:url'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  build: {
    // A cena 3D (three + cannon-es) é um pacote à parte, carregado na primeira rolagem.
    chunkSizeWarningLimit: 700,
  },
  server: {
    // Permite abrir no celular pela rede local (http://IP-DO-PC:5173)
    host: true,
  },
})
