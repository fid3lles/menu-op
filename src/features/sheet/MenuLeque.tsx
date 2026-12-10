import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { SECOES_MENU, type SecaoMenu } from '@/data/secoesMenu'

interface Props {
  onEscolher: (secao: SecaoMenu) => void
  /** Seção aberta agora: no leque, ela dá lugar à opção "Ficha" (voltar para a tela principal). */
  atual?: SecaoMenu
}

/**
 * MenuLeque: botão redondo meio escondido no canto inferior direito da tela, com uma seta apontando
 * para onde o leque abre. Aberto, as seções aparecem só como texto, inclinadas como as varetas de um
 * leque, e a seta inverte. Tocar em qualquer lugar que não seja uma opção (ou Esc) fecha.
 */
export function MenuLeque({ onEscolher, atual }: Props) {
  const opcoes = SECOES_MENU.map((s) => (s.id === atual ? { ...s, id: 'ficha' as const, nome: 'Ficha' } : s))
  const [aberto, setAberto] = useState(false)
  const botao = useRef<HTMLButtonElement>(null)
  const primeira = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!aberto) return
    primeira.current?.focus({ preventScroll: true })
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setAberto(false)
        botao.current?.focus()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [aberto])

  return (
    <div className={`op-leque${aberto ? ' aberto' : ''}`}>
      <div className="veu" onPointerDown={() => setAberto(false)} />
      <nav className="opcoes" aria-label="Seções da ficha" aria-hidden={!aberto}>
        {opcoes.map((s, i) => (
          <button
            key={s.id}
            ref={i === 0 ? primeira : undefined}
            className="opcao"
            style={{ '--a': `${s.angulo}deg`, '--i': i } as CSSProperties}
            tabIndex={aberto ? 0 : -1}
            onClick={() => {
              setAberto(false)
              onEscolher(s.id)
            }}
          >
            {s.nome}
          </button>
        ))}
      </nav>
      <button
        ref={botao}
        className="op-leque-botao"
        aria-expanded={aberto}
        aria-label={aberto ? 'Fechar menu' : 'Abrir menu'}
        onClick={() => setAberto((v) => !v)}
      >
        {/* Grade de 4 quadrados (SVG Repo); aberto, vira um ×. */}
        <svg className="ic grade" viewBox="0 0 1024 1024" aria-hidden="true">
          <path d="M160 448a32 32 0 01-32-32V160.064a32 32 0 0132-32h256a32 32 0 0132 32V416a32 32 0 01-32 32H160zm448 0a32 32 0 01-32-32V160.064a32 32 0 0132-32h255.936a32 32 0 0132 32V416a32 32 0 01-32 32H608zM160 896a32 32 0 01-32-32V608a32 32 0 0132-32h256a32 32 0 0132 32v256a32 32 0 01-32 32H160zm448 0a32 32 0 01-32-32V608a32 32 0 0132-32h255.936a32 32 0 0132 32v256a32 32 0 01-32 32H608z" />
        </svg>
        <svg className="ic fechar" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M6 6l12 12M18 6 6 18" />
        </svg>
      </button>
    </div>
  )
}
