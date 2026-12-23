import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
// Fontes do design system, empacotadas no app (funcionam offline e no Capacitor).
import '@fontsource/cinzel/700.css'
import '@fontsource/cinzel/800.css'
import '@fontsource/alegreya-sans/400.css'
import '@fontsource/alegreya-sans/400-italic.css'
import '@fontsource/alegreya-sans/500.css'
import '@fontsource/alegreya-sans/700.css'
import '@fontsource/alegreya-sans/800.css'
import '@fontsource/special-elite/400.css'
// Logo "OP / MENU" do Menu principal.
import '@fontsource/cinzel-decorative/900.css'
import App from './App.tsx'
import './index.css'
import { iniciarAreasSegurasIos, iniciarTelaCheiaNativa } from './lib/plataforma'
import { montarQuadroPages } from './lib/quadroPages'

// GitHub Pages: a página de fora só mostra o quadro de 956×412; o app monta dentro dele.
if (!montarQuadroPages()) {
  // App nativo: sem barra de status nem de navegação (MB-04).
  iniciarTelaCheiaNativa()
  iniciarAreasSegurasIos()

  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <App />
    </StrictMode>,
  )
}
