import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { fileURLToPath, URL } from 'node:url'
import { defineConfig, type Plugin } from 'vite'

/**
 * As fontes do @fontsource trazem `.woff2` e uma cópia `.woff` de reserva para navegadores antigos.
 * As WebViews do iOS 16+ e do Android atual usam só o `.woff2`: tirar o `.woff` poupa ~550 KB no app.
 */
function soWoff2(): Plugin {
  return {
    name: 'menu-op:so-woff2',
    enforce: 'pre',
    transform(codigo, id) {
      if (!id.includes('@fontsource') || !id.endsWith('.css')) return null
      return codigo.replace(/,\s*url\([^)]+\.woff\) format\('woff'\)/g, '')
    },
  }
}

// https://vite.dev/config/
// `--mode pages`: versão do GitHub Pages, servida em https://fid3lles.github.io/menu-op/
// (por isso o `base`), com o app travado num quadro de 956×412 (src/lib/quadroPages.ts).
export default defineConfig(({ mode }) => ({
  base: mode === 'pages' ? '/menu-op/' : '/',
  plugins: [soWoff2(), react(), tailwindcss()],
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
}))
