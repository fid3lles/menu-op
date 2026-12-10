import type { CSSProperties, ReactNode } from 'react'
import simboloOcultista from '@/assets/rituais/simbolo-ocultista.png'
import { DetalhesVazio, PainelDetalhes } from '@/components/PainelDetalhes'
import { CUSTO_CIRCULO, ELEMENTOS_RITUAL, sigiloDe } from '@/data/rituais'
import type { FormaRitual, RitualFicha } from '@/types/rituais'
import { SigiloRitual } from './CardRitual'


type RitualDetalhe = Omit<RitualFicha, 'id'> & { id?: string }

interface Props {
  ritual: RitualDetalhe | null
  /** DT de resistência da ficha (10 + limite de PE + Presença). */
  dt: number
  vazio: string
  acoes?: ReactNode
  /** Prévia do catálogo de um ritual de elemento à escolha: etiqueta "À escolha". */
  aEscolha?: boolean
  /** Conteúdo no lugar dos detalhes (ex.: escolha do elemento no catálogo). */
  substituto?: ReactNode
}

function Celula({ rotulo, valor, className, inteira }: { rotulo: string; valor?: string; className?: string; inteira?: boolean }) {
  return (
    <div className={className} style={inteira ? { gridColumn: '1 / -1' } : undefined}>
      <b>{rotulo}</b>
      {valor ? <span>{valor}</span> : <span className="nada">—</span>}
    </div>
  )
}

function Forma({ nome, forma, custo }: { nome: string; forma?: FormaRitual; custo: number }) {
  if (!forma) return null
  return (
    <div className="op-forma">
      <div className="cab">
        <b>{nome}</b>
        <span className="pe">+{forma.peExtra} PE</span>
        <small>
          total {custo + forma.peExtra} PE{forma.requisito ? ` · requer ${forma.requisito}` : ''}
        </small>
      </div>
      <p>{forma.efeito}</p>
    </div>
  )
}

/**
 * Detalhes do ritual: símbolo do elemento como marca-d'água, sigilo, ficha técnica (custo, DT,
 * execução…), efeito, formas Discente/Verdadeira, Custo do Paranormal e página do livro.
 */
export function DetalhesRitual({ ritual: r, dt, vazio, acoes, aEscolha, substituto }: Props) {
  if (substituto) {
    return <section className="op-detalhes rit">{substituto}</section>
  }
  if (!r) return <DetalhesVazio className="rit" imagem={simboloOcultista} texto={vazio} />

  const custo = CUSTO_CIRCULO[r.circulo]
  const medo = r.elemento === 'medo'
  return (
    <PainelDetalhes
      chave={r.id ?? r.catalogoId ?? r.nome}
      className={`rit op-el-${r.elemento}`}
      classeTopo="op-rit-topo"
      acoes={acoes}
      acoesFlutuantes
      fundo={<i className="marca" style={{ '--img': `url("${sigiloDe(r).url}")` } as CSSProperties} aria-hidden="true" />}
      compacto={
        <>
          <SigiloRitual ritual={r} />
          <span>{r.nome}</span>
        </>
      }
      topo={
        <>
          <SigiloRitual ritual={r} />
          <div>
            <h3 className={`op-det-nome${r.nome.length > 20 ? ' longo' : ''}`}>{r.nome}</h3>
            <div className="meta">
              {aEscolha ? (
                <span className="op-etq-el escolha">À escolha</span>
              ) : (
                <span className="op-etq-el">{ELEMENTOS_RITUAL[r.elemento]}</span>
              )}
              <span className="op-circ">{r.circulo}º círculo</span>
            </div>
          </div>
        </>
      }
    >
      <div className="op-det-sec">
        <div className="op-ficha">
          <Celula rotulo="Custo" valor={`${custo} PE`} className="destaque custo" />
          {r.resistencia && <Celula rotulo="DT de resistência" valor={`DT ${dt}`} className="destaque" />}
          <Celula rotulo="Execução" valor={r.execucao} />
          <Celula rotulo="Alcance" valor={r.alcance} />
          <Celula rotulo="Duração" valor={r.duracao} />
          <Celula rotulo="Resistência" valor={r.resistencia} />
          {!r.resistencia && <div />}
          <Celula rotulo="Alvo / Área" valor={r.alvoArea} inteira />
        </div>
      </div>

      <div className="op-det-sec">
        <h4>Efeito</h4>
        <p className={`op-det-desc${r.efeito ? '' : ' vazio-txt'}`}>{r.efeito || 'Sem descrição'}</p>
        <Forma nome="Discente" forma={r.discente} custo={custo} />
        <Forma nome="Verdadeiro" forma={r.verdadeiro} custo={custo} />
      </div>

      <div className="op-det-sec">
        <h4>Custo do Paranormal</h4>
        {medo ? (
          <p className="op-custo-par medo">
            Rituais de Medo <b>sempre</b> custam SAN igual ao custo ({custo} SAN) e <b>1 SAN permanente</b>
            {r.discente || r.verdadeiro ? ' (Discente 2, Verdadeiro 3)' : ''}.
          </p>
        ) : (
          <p className="op-custo-par">
            Ocultismo <b>DT {20 + custo}</b>. Falha: perde {custo} SAN; falha por 5 ou mais: também 1 SAN permanente.
          </p>
        )}
      </div>

      {r.requerTrilha && (
        <div className="op-det-sec">
          <h4>Requer trilha</h4>
          <p className="op-det-desc">{r.requerTrilha}</p>
        </div>
      )}
      {r.pagina && <p className="op-pagina">Livro de regras, p. {r.pagina}</p>}
    </PainelDetalhes>
  )
}
