import type { CapacitorConfig } from '@capacitor/cli'

/** App nativo do Menu OP (BUILD-MOBILE.md). */
const config: CapacitorConfig = {
  appId: 'br.com.menuop.app', // MB-03
  appName: 'Menu OP',
  webDir: 'dist',
  backgroundColor: '#0a0a0b',
  plugins: {
    SystemBars: {
      hidden: true, // MB-04: abre sem barra de status nem de navegação
      style: 'DARK', // ícones claros sobre fundo escuro, quando as barras aparecem
      insetsHandling: 'css', // injeta --safe-area-inset-* (WebViews Android antigas erram o env())
      initialViewportFitValueHint: 'cover',
    },
  },
  ios: {
    contentInset: 'never',
  },
}

export default config
