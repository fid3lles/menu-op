import type { CSSProperties, ReactNode } from 'react'
import medidor from '@/assets/vazio-medidor.png'
import { DetalhesVazio, PainelDetalhes } from '@/components/PainelDetalhes'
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
  if (!item)
    return (
      <DetalhesVazio
        texto={vazio}
        figura={<i className="vazio-foto medidor" style={{ '--img': `url("${medidor}")` } as CSSProperties} aria-hidden="true" />}
      />
    )

  const v = valoresDe(item)
  const a = item.arma
  return (
    <PainelDetalhes
      chave={item.id}
      acoes={acoes}
      acoesFlutuantes={acoesFlutuantes}
      compacto={
        <>
          <ImagemItem item={item} />
          <span>{item.nome}</span>
        </>
      }
      topo={
        <>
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
        </>
      }
    >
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
    </PainelDetalhes>
  )
}
