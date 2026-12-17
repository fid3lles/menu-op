import { CREDITOS } from '@/data/creditos'
import { PopupTexto } from './PopupTexto'

/** Trechos entre **asteriscos duplos** viram nomes em dourado. */
const comNomes = (linha: string) =>
  linha.split(/\*\*(.+?)\*\*/g).map((parte, i) => (i % 2 ? <b key={i} className="nome">{parte}</b> : parte))

/** Popup "Créditos e agradecimentos" (menu ⋮ da ficha e Opções → Sobre). */
export function PopupCreditos({ onFechar }: { onFechar: () => void }) {
  return (
    <PopupTexto titulo="Créditos e agradecimentos" onFechar={onFechar}>
      <div className="op-creditos">
        {CREDITOS.map((secao) => (
          <section key={secao.titulo}>
            <h3>{secao.titulo}</h3>
            {secao.linhas.map((l) => (
              <p key={l}>{comNomes(l)}</p>
            ))}
            {secao.destaque && <p className="destaque">{secao.destaque}</p>}
            {secao.citacao && <p className="citacao">{secao.citacao}</p>}
          </section>
        ))}
      </div>
    </PopupTexto>
  )
}
