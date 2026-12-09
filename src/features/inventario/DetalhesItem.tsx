import { useRef, type ReactNode, type UIEvent } from 'react'
import {
  ALCANCES,
  ELEMENTOS,
  EMPUNHADURAS,
  HABILIDADES_ARMA,
  PROFICIENCIAS,
  ROMANO,
  TIPOS_ARMA,
  margemTexto,
  valoresDe,
} from '@/data/itens'
import type { ItemInventario } from '@/types/itens'
import { ICONE_MALETA } from './icones'
import { ImagemItem } from './ImagemItem'

interface Props {
  item: ItemInventario | null
  /** Texto do estado vazio. */
  vazio: string
  /** Botões fixos embaixo (Editar ou Adicionar ao inventário). */
  acoes?: ReactNode
  /** Ações flutuando no canto superior direito, sobre o conteúdo, em vez de um rodapé. */
  acoesFlutuantes?: boolean
}

function Celula({ rotulo, valor, destaque, inteira }: { rotulo: string; valor?: string; destaque?: boolean; inteira?: boolean }) {
  return (
    <div className={destaque ? 'destaque' : undefined} style={inteira ? { gridColumn: '1 / -1' } : undefined}>
      <b>{rotulo}</b>
      {valor ? <span>{valor}</span> : <span className="nada">—</span>}
    </div>
  )
}

/** Detalhes do item: imagem, nome, selos, descrição, ficha técnica, habilidades e melhorias. */
export function DetalhesItem({ item, vazio, acoes, acoesFlutuantes }: Props) {
  const secaoRef = useRef<HTMLElement>(null)
  const topoRef = useRef<HTMLDivElement>(null)

  /* Com ações flutuantes, o nome e a imagem viram um cabeçalho compacto à medida que o
     topo sai de vista: --p vai de 0 (topo inteiro) a 1 (cabeçalho compacto). */
  function aoRolar(e: UIEvent<HTMLDivElement>) {
    const secao = secaoRef.current
    const topo = topoRef.current
    if (!secao || !topo) return
    const p = Math.min(1, Math.max(0, e.currentTarget.scrollTop / Math.max(1, topo.offsetHeight)))
    secao.style.setProperty('--p', p.toFixed(3))
    secao.classList.toggle('compacto', p > 0.6)
  }

  if (!item) {
    return (
      <section className="op-detalhes" aria-live="polite">
        <div className="vazio">
          <div>
            <svg viewBox="0 0 24 24" aria-hidden="true" dangerouslySetInnerHTML={{ __html: ICONE_MALETA }} />
            {vazio}
          </div>
        </div>
      </section>
    )
  }

  const v = valoresDe(item)
  const a = item.arma
  return (
    <section
      key={item.id}
      ref={secaoRef}
      className={`op-detalhes${acoes && acoesFlutuantes ? ' com-flutuante' : ''}`}
      aria-live="polite"
    >
      {acoesFlutuantes && (
        <div className="op-det-compacto" aria-hidden="true">
          <ImagemItem item={item} />
          <span>{item.nome}</span>
        </div>
      )}
      <div className="rolar" onScroll={acoesFlutuantes ? aoRolar : undefined}>
        <div className="op-det-topo" ref={topoRef}>
          <ImagemItem item={item} />
          <div>
            <h3 className={`op-det-nome${item.nome.length > 20 ? ' longo' : ''}`}>{item.nome}</h3>
            <div className="op-det-meta">
              <span>Cat. {ROMANO[v.categoria]}</span>
              <span>
                {v.espacos} {v.espacos === 1 ? 'espaço' : 'espaços'}
              </span>
              {item.elemento && (
                <span className="el" style={{ color: `var(${ELEMENTOS[item.elemento]})` }}>
                  {item.elemento}
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="op-det-sec">
          <h4>Descrição</h4>
          <p className={`op-det-desc${item.descricao ? '' : ' vazio-txt'}`}>{item.descricao || 'Sem descrição'}</p>
        </div>

        {a ? (
          <>
            <div className="op-det-sec">
              <h4>Ficha técnica</h4>
              <div className="op-ficha">
                <Celula rotulo="Tipo" valor={TIPOS_ARMA[a.tipo]} />
                <Celula rotulo="Proficiência" valor={PROFICIENCIAS[a.proficiencia]} />
                <Celula rotulo="Empunhadura" valor={EMPUNHADURAS[a.empunhadura]} />
                <Celula rotulo="Dano" valor={v.dano} destaque />
                <Celula rotulo="Dano secund." valor={v.danoSecundario} />
                <Celula rotulo="Tipo de dano" valor={item.tipoDano} />
                <Celula rotulo="Crítico" valor={v.criticoMargem !== undefined ? margemTexto(v.criticoMargem) : undefined} destaque />
                <Celula rotulo="Multiplicador" valor={v.criticoMult ? `x${v.criticoMult}` : undefined} destaque />
                <Celula rotulo="Alcance" valor={v.alcance && ALCANCES[v.alcance]} />
                <Celula rotulo="Munição" valor={a.municao} inteira />
              </div>
            </div>
            {!!a.habilidades?.length && (
              <div className="op-det-sec">
                <h4>Habilidades da arma</h4>
                <div className="op-tags">
                  {a.habilidades.map((h) => (
                    <span key={h}>{HABILIDADES_ARMA[h] ?? h}</span>
                  ))}
                </div>
              </div>
            )}
          </>
        ) : (
          v.dano && (
            <div className="op-det-sec">
              <h4>Ficha técnica</h4>
              <div className="op-ficha">
                <Celula rotulo="Dano" valor={v.dano} destaque />
                <Celula rotulo="Tipo de dano" valor={item.tipoDano} />
                <div />
              </div>
            </div>
          )
        )}

        <div className="op-det-sec">
          <h4>Melhorias</h4>
          {item.melhorias.length ? (
            <ul className="op-melhorias">
              {item.melhorias.map((m, i) => (
                <li key={i}>
                  <b>{m.nome}</b>
                  {m.efeito}
                </li>
              ))}
            </ul>
          ) : (
            <p className="op-det-desc vazio-txt">Nenhuma</p>
          )}
        </div>
      </div>
      {acoes && <div className={`op-det-acoes${acoesFlutuantes ? ' flutuante' : ''}`}>{acoes}</div>}
    </section>
  )
}
