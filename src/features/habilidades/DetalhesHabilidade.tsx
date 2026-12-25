import type { CSSProperties, ReactNode } from 'react'
import { DetalhesVazio, PainelDetalhes } from '@/components/PainelDetalhes'
import { ELEMENTOS_RITUAL, simboloDe } from '@/data/rituais'
import simboloHabilidades from '@/assets/habilidades/simbolo-habilidades.png'
import type { HabilidadeFicha } from '@/types/habilidades'
import { SeloFonte } from './LinhaHabilidade'
import { custoAtual, fonteDetalhada } from './regras'

type Detalhe = Omit<HabilidadeFicha, 'id'> & { id?: string }

interface Props {
  habilidade: Detalhe | null
  nex: number
  vazio: string
  acoes?: ReactNode
  /** Prévia do catálogo: sem "NEX em que ganhou" nem o aviso de automática. */
  previa?: boolean
  /** Sem a chip da fonte ("Classe (Combatente)"), quando a tela já diz de onde vem. */
  semFonte?: boolean
}

function Celula({ rotulo, valor, className, inteira, nada = '—' }: { rotulo: string; valor?: string; className?: string; inteira?: boolean; nada?: string }) {
  return (
    <div className={className} style={inteira ? { gridColumn: '1 / -1' } : undefined}>
      <b>{rotulo}</b>
      {valor ? <span>{valor}</span> : <span className="nada">{nada}</span>}
    </div>
  )
}

/**
 * Detalhes da habilidade (TELA-HABILIDADES 3.2): fonte, ficha técnica (NEX, custo no NEX atual,
 * página, pré-requisitos), efeito, afinidade, tabela "Evolui com o NEX" e o aviso de automática.
 * Poderes paranormais ganham a marca-d'água jateada do elemento, como nos Rituais.
 */
export function DetalhesHabilidade({ habilidade: h, nex, vazio, acoes, previa, semFonte }: Props) {
  // Estado vazio (lista e prévia do catálogo): o símbolo das habilidades, apagado.
  if (!h) return <DetalhesVazio className="rit hab" imagem={simboloHabilidades} texto={vazio} />

  const custo = custoAtual(h, nex)
  // Linha atual da escala: a última já alcançada.
  const atual = h.escala ? h.escala.filter((e) => nex >= e.nex).at(-1) : undefined
  return (
    <PainelDetalhes
      chave={h.id ?? h.catalogoId ?? h.nome}
      className={`rit hab${h.elemento ? ` op-el-${h.elemento}` : ''}`}
      acoes={acoes}
      acoesFlutuantes
      fundo={
        h.elemento && (
          <i className="marca" style={{ '--img': `url("${simboloDe(h.elemento)}")` } as CSSProperties} aria-hidden="true" />
        )
      }
      compacto={
        <>
          <SeloFonte habilidade={h} />
          <span>{h.nome}</span>
        </>
      }
      topo={
        <>
          <h3 className={`op-det-nome${h.nome.length > 22 ? ' longo' : ''}`}>{h.nome}</h3>
          {!semFonte && (
            <div className="op-det-meta">
              <span className={h.elemento ? 'el' : undefined}>{fonteDetalhada(h, ELEMENTOS_RITUAL)}</span>
              {h.fonte === 'paranormal' && h.subtitulo && <span>via {h.subtitulo}</span>}
            </div>
          )}
        </>
      }
    >
      <div className="op-det-sec">
        <div className="op-ficha">
          <Celula rotulo="NEX em que ganhou" valor={previa ? undefined : h.nexGanho ? `NEX ${h.nexGanho}%` : 'Criação'} />
          <Celula rotulo="Custo" valor={custo != null ? `${custo} PE` : undefined} className="destaque custo" />
          <Celula rotulo="Página" valor={h.pagina ? `p. ${h.pagina}` : undefined} />
          <Celula rotulo="Pré-requisitos" valor={h.preRequisitos} inteira nada="Nenhum" />
        </div>
      </div>

      <div className="op-det-sec">
        <h4>Efeito</h4>
        <p className={`op-det-desc${h.efeito ? '' : ' vazio-txt'}`}>{h.efeito || 'Sem descrição'}</p>
      </div>

      {h.afinidade && (
        <div className="op-det-sec">
          <div className="op-forma">
            <div className="cab">
              <b>Afinidade</b>
            </div>
            <p>{h.afinidade}</p>
          </div>
        </div>
      )}

      {h.escala && (
        <div className="op-det-sec">
          <h4>Evolui com o NEX</h4>
          <table className="op-escala">
            <thead>
              <tr>
                <th>NEX</th>
                <th>Valor</th>
              </tr>
            </thead>
            <tbody>
              {h.escala.map((e) => (
                <tr key={e.nex} className={e === atual ? 'atual' : undefined}>
                  <td>{e.nex}%</td>
                  <td>
                    {e.texto}
                    {e === atual && ' · atual'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {h.auto && !previa && (
        <div className="op-det-sec">
          <span className="op-auto">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M4 12a8 8 0 0 1 14-5.3M20 12a8 8 0 0 1-14 5.3" />
              <path d="M18 3v4h-4M6 21v-4h4" />
            </svg>
            Automática: entra e sai com o NEX, a classe, a origem e a trilha.
          </span>
        </div>
      )}
    </PainelDetalhes>
  )
}
