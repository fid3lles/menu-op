import { BarraDePincel } from '@/components/BarraDePincel'
import { ELEMENTOS_RITUAL } from '@/data/rituais'
import { useBarraDePincel } from '@/lib/useBarraDePincel'
import type { Character } from '@/types/character'
import { GRUPOS_ATAQUE, custoBase, formaInicial, modificadoresDe, type FormaAtaque } from './formas'
import { OPCOES_PADRAO, criticoDe } from './rolagens'

interface Props {
  formas: FormaAtaque[]
  character: Character
  pe: number
  selecionado: string | null
  onSelecionar: (id: string) => void
}

/** Colunas da linha: info (perícia, elemento, custo ou tipo), dano e a última (crítico ou custo). */
function colunas(f: FormaAtaque, c: Character) {
  switch (f.tipo) {
    case 'arma': {
      // Crítico com os passivos (Técnica Letal, Golpe de Sorte…) já somados.
      const crit = criticoDe(f, modificadoresDe(c, f), OPCOES_PADRAO)
      return {
        info: <span className="info">{f.tipoArma === 'corpo_a_corpo' ? 'Luta' : 'Pontaria'}</span>,
        dano: f.danoSecundario ? `${f.dano}/${f.danoSecundario}` : f.dano,
        fim: <span className="crit">{`${crit.margem}/x${crit.mult}`}</span>,
      }
    }
    case 'ritual': {
      const forma = f.formas[formaInicial(f)]!
      return {
        info: (
          <span className="info">
            <span className="op-etq-el">{ELEMENTOS_RITUAL[f.elemento]}</span>
          </span>
        ),
        dano: f.cura ? `${forma.dano} PV` : forma.dano,
        fim: <span className="crit pe">{forma.pe} PE</span>,
      }
    }
    case 'habilidade':
      return {
        info: <span className="info pe">{f.custoPe ? `${f.custoPe} PE` : ''}</span>,
        dano: f.cura ? `${f.dano} PV` : f.dano,
        fim: <span className="crit" />,
      }
    case 'outro':
      return { info: <span className="info">{f.tipoDano ?? ''}</span>, dano: f.dano, fim: <span className="crit" /> }
  }
}

/** Lista de formas de ataque (TELA-COMBATE 4): linhas agrupadas por fonte; só a lista rola. */
export function ListaCombate({ formas, character, pe, selecionado, onSelecionar }: Props) {
  const barra = useBarraDePincel()
  return (
    <section className="op-inventario op-combate" aria-label="Formas de ataque">
      <div className="topo">
        <div className="op-faixa">Combate</div>
      </div>
      <div className="corpo">
        <ul className="op-lista-atk" ref={barra.lista} role="listbox" aria-label="Formas de ataque">
          {GRUPOS_ATAQUE.map((g) => {
            const doGrupo = formas.filter((f) => f.grupo === g.id)
            if (!doGrupo.length) return null
            return [
              <li key={`g-${g.id}`} className="op-hab-grupo" role="presentation">
                {g.nome}
                <small>{doGrupo.length}</small>
              </li>,
              ...doGrupo.map((f) => {
                const c = colunas(f, character)
                const sem = custoBase(f, formaInicial(f)) > pe
                const sub = f.tipo === 'ritual' ? `${f.circulo}º círculo · ${ELEMENTOS_RITUAL[f.elemento]}` : f.sub
                return (
                  <li
                    key={f.id}
                    className={`op-atk${f.elemento ? ` op-el-${f.elemento}` : ''}${f.id === selecionado ? ' sel' : ''}${sem ? ' off' : ''}`}
                    role="option"
                    aria-selected={f.id === selecionado}
                    tabIndex={0}
                    onClick={() => onSelecionar(f.id)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault()
                        onSelecionar(f.id)
                      }
                    }}
                  >
                    <span className="nome">
                      {f.nome}
                      {sub && <small>{sub}</small>}
                    </span>
                    {c.info}
                    <span className={`dano${(f.tipo === 'ritual' || f.tipo === 'habilidade') && f.cura ? ' cura' : ''}`}>{c.dano}</span>
                    {c.fim}
                  </li>
                )
              }),
            ]
          })}
        </ul>
        <BarraDePincel barra={barra} />
      </div>
    </section>
  )
}
