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
import App from './App.tsx'
import './index.css'
import { iniciarAreasSegurasIos, iniciarTelaCheiaNativa } from './lib/plataforma'
import { carregarRetratoUrl } from './lib/retratoStorage'

// App nativo: sem barra de status nem de navegação (MB-04).
iniciarTelaCheiaNativa()
iniciarAreasSegurasIos()

// Começa a ler o retrato do IndexedDB já na abertura, antes da Ficha montar.
void carregarRetratoUrl()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
