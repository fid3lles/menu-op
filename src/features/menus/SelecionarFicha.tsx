import { useEffect, useState } from 'react'
import { carregarUrlDaFicha, midiaDaFichaEmCache, type MidiaUrl } from '@/lib/midiaStorage'
import { MOLDURA_RETRATO } from '@/features/sheet/arte'
import { apagarFicha, duplicarFicha, exportarFicha, quandoAberta, useFichas, type ResumoFicha } from '@/store/fichasStore'
import { Bandeja } from './Bandeja'
import { IC_APAGAR, IC_DUPLICAR, IC_EXPORTAR, KEBAB, SILHUETA, VOLTAR } from './icones'

interface Props {
  onVoltar: () => void
  onAbrir: (id: string) => void
  onBandeja: (b: React.ReactNode | null) => void
  avisar: (texto: string) => void
}

interface Pop {
  id: string
  x: number
  y: number
}

/**
 * Selecionar ficha (MN-12): grade de cards (retrato ou silhueta, nome, classe · NEX e última
 * abertura), mais recentes primeiro. O ⋮ de cada card exporta, duplica ou apaga.
 */
export function SelecionarFicha({ onVoltar, onAbrir, onBandeja, avisar }: Props) {
  const lista = useFichas((s) => s.lista)
  const novas = useFichas((s) => s.novas)
  const [pop, setPop] = useState<Pop | null>(null)

  // Apagar a última ficha volta ao Menu principal.
  useEffect(() => {
    if (lista.length === 0) onVoltar()
  }, [lista.length, onVoltar])

  function abrirPop(id: string, botao: HTMLElement) {
    const r = botao.getBoundingClientRect()
    setPop({
      id,
      x: Math.max(8, Math.min(r.left - 150, window.innerWidth - 200)),
      y: Math.max(8, Math.min(r.top - 110, window.innerHeight - 150)),
    })
  }

  function confirmarApagar(f: ResumoFicha) {
    onBandeja(
      <Bandeja
        titulo="Apagar ficha"
        onFechar={() => onBandeja(null)}
        acoes={
          <>
            <button className="op-btn2" onClick={() => onBandeja(null)}>
              Cancelar
            </button>
            <button
              className="op-btn"
              onClick={() => {
                onBandeja(null)
                void apagarFicha(f.id).then(() => avisar(`${f.nome} apagada`))
              }}
            >
              Apagar
            </button>
          </>
        }
      >
        <p className="op-det-desc">
          Apagar <b>{f.nome}</b>? Isso apaga também o retrato e as fotos dos itens.
        </p>
        <p className="op-maquina" style={{ color: 'var(--acento-texto)' }}>
          Não tem volta.
        </p>
      </Bandeja>,
    )
  }

  const alvo = pop && lista.find((f) => f.id === pop.id)

  return (
    <section className="view" aria-label="Selecionar ficha">
      <header className="op-subcab">
        <button className="op-seta" aria-label="Voltar" onClick={onVoltar}>
          {VOLTAR}
        </button>
        <h1>Selecionar ficha</h1>
        <span className="cont">
          <b>{lista.length}</b> {lista.length === 1 ? 'ficha' : 'fichas'}
        </span>
      </header>
      <div className="grade">
        {lista.map((f) => (
          <div key={f.id} className="card-ficha">
            <button className={`op-ficha-card${novas.includes(f.id) ? ' novo' : ''}`} onClick={() => onAbrir(f.id)}>
              <RetratoCard id={f.id} />
              <span className="nome">{f.nome}</span>
              <span className="meta">{[f.classe || 'Sem classe', `NEX ${f.nex ?? 5}%`].join(' · ')}</span>
              <span className="quando">{quandoAberta(f.ultimaAbertura)}</span>
            </button>
            <button
              className="op-kebab"
              aria-label={`Mais opções de ${f.nome}`}
              aria-haspopup="menu"
              onClick={(e) => abrirPop(f.id, e.currentTarget)}
            >
              {KEBAB}
            </button>
          </div>
        ))}
      </div>

      {alvo && pop && (
        <>
          {/* Toque fora fecha o menu flutuante. */}
          <div className="op-pop-fundo" onClick={() => setPop(null)} />
          <div className="op-popmenu" role="menu" style={{ left: pop.x, top: pop.y }}>
            <button
              role="menuitem"
              onClick={() => {
                setPop(null)
                void exportarFicha(alvo.id).then(() => avisar(`${alvo.nome}.json exportado (sem mídias)`))
              }}
            >
              {IC_EXPORTAR}
              Exportar JSON
            </button>
            <button
              role="menuitem"
              onClick={() => {
                setPop(null)
                void duplicarFicha(alvo.id).then(() => avisar('Cópia criada'))
              }}
            >
              {IC_DUPLICAR}
              Duplicar
            </button>
            <hr />
            <button
              role="menuitem"
              className="perigo"
              onClick={() => {
                setPop(null)
                confirmarApagar(alvo)
              }}
            >
              {IC_APAGAR}
              Apagar
            </button>
          </div>
        </>
      )}
    </section>
  )
}

/** Retrato da ficha na moldura de runas, ou a silhueta quando não tem foto. */
function RetratoCard({ id }: { id: string }) {
  const [midia, setMidia] = useState<MidiaUrl | null | undefined>(() => midiaDaFichaEmCache(id, 'retrato'))
  useEffect(() => {
    let vivo = true
    void carregarUrlDaFicha(id, 'retrato').then((m) => vivo && setMidia(m))
    return () => {
      vivo = false
    }
  }, [id])
  return (
    <span className="op-retrato">
      {midia ? (
        midia.video ? (
          <video className="foto" src={midia.url} muted playsInline />
        ) : (
          <img className="foto" src={midia.url} alt="" />
        )
      ) : (
        <span className="op-silhueta">{SILHUETA}</span>
      )}
      <svg
        className="moldura"
        aria-hidden="true"
        viewBox="0 0 240 320"
        preserveAspectRatio="none"
        dangerouslySetInnerHTML={{ __html: MOLDURA_RETRATO }}
      />
    </span>
  )
}
