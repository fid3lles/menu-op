import { useRef, useState, type UIEvent } from 'react'
import { ORIGENS } from '@/data/catalogoHabilidades'
import { ORIGENS_CRIACAO } from '@/data/criacao'
import { normalizar } from '@/data/itens'
import { PERICIAS, type PericiaId } from '@/data/pericias'
import { useRolagem } from '@/features/dice/rolagem'
import { useFaixaLateral } from '@/lib/useFaixaLateral'
import { EscolhaParanormal } from './EscolhaParanormal'
import { limparPericias, mudarOrigem, nomePericia, origemDe } from './regras'
import type { PropsPasso } from './TelaOnboarding'

const LUPA = (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <circle cx="11" cy="11" r="6.5" />
    <path d="M16 16l4.5 4.5" />
  </svg>
)

/** Passo 3 · Origem: as 26 do livro em cards, pesquisa, "Sortear 2d20" (Tabela 1.1) e os casos especiais. */
export function PassoOrigem({ s, mudar }: PropsPasso) {
  const [busca, setBusca] = useState('')
  // Só a grade de origens rola; a barra de pesquisa fica presa em cima e, como o cabeçalho dos
  // Detalhes dos rituais, ganha fundo, linha e sombra conforme rola (--p de 0 a 1).
  const raiz = useRef<HTMLDivElement>(null)
  const { faixa, medir, classe } = useFaixaLateral('y')
  function rolou(e: UIEvent<HTMLDivElement>) {
    medir()
    raiz.current?.style.setProperty('--p', Math.min(1, e.currentTarget.scrollTop / 40).toFixed(3))
  }
  const q = normalizar(busca)
  const lista = ORIGENS.filter((o) => !q || normalizar(o.nome).includes(q))
  const o = origemDe(s.origem)
  const dados = o ? ORIGENS_CRIACAO[o.id] : undefined

  function sortear() {
    useRolagem.getState().rolar({
      titulo: 'Origem · Tabela 1.1',
      dados: [20, 20],
      tema: 'teste',
      resolver: (v) => {
        const total = v[0] + v[1]
        const sorteada = ORIGENS.find((x) => {
          const f = ORIGENS_CRIACAO[x.id]?.faixa
          return f && total >= f[0] && total <= f[1]
        })
        return {
          total,
          dados: v.map((valor) => ({ valor, lados: 20 as const, estado: 'somado' as const })),
          soma: `${v[0]} + ${v[1]}`,
          rotuloTotal: sorteada?.nome ?? '2d20',
        }
      },
      aoResolver: (r) => {
        const sorteada = ORIGENS.find((x) => {
          const f = ORIGENS_CRIACAO[x.id]?.faixa
          return f && r.total >= f[0] && r.total <= f[1]
        })
        if (sorteada) {
          setBusca('')
          mudar((x) => mudarOrigem(x, sorteada.id))
        }
      },
    })
  }

  return (
    <div className="onb-origem" ref={raiz}>
      <div className="coluna-lista">
        <div className="barra">
          <label className="op-busca">
            {LUPA}
            <input value={busca} placeholder="Pesquisar origem..." aria-label="Pesquisar origem" onChange={(e) => setBusca(e.target.value)} />
          </label>
          <button className="op-btn2" onClick={sortear}>
            Sortear 2d20
          </button>
        </div>
        <div className={`op-cards tres ${classe}`} ref={faixa} onScroll={rolou}>
          {lista.map((x) => {
            const per = ORIGENS_CRIACAO[x.id]?.pericias ?? []
            return (
              <button key={x.id} className={`op-card${x.id === s.origem ? ' sel' : ''}`} aria-pressed={x.id === s.origem} onClick={() => mudar((d) => mudarOrigem(d, x.id))}>
                <h4>{x.nome}</h4>
                <div className="chips">
                  {per.length ? per.map((p) => <span key={p}>{nomePericia(p)}</span>) : <span>Mestre escolhe</span>}
                </div>
                <p>{x.poder.nome}</p>
              </button>
            )
          })}
          {!lista.length && <p className="op-det-desc vazio-txt">Nenhuma origem com esse nome.</p>}
        </div>
      </div>

      <div className="op-rev-bloco painel">
        {o && dados ? (
          <>
            <h4>
              {o.nome}
              <span className="op-tag-auto direita">
                2d20: {dados.faixa[0]}
                {dados.faixa[1] !== dados.faixa[0] && `–${dados.faixa[1]}`}
              </span>
            </h4>
            <p>
              <span className="op-tag-auto">Automático</span> Perícias:{' '}
              <b>{dados.pericias.length ? dados.pericias.map(nomePericia).join(', ') : 'definidas pelo mestre'}</b>
              {dados.profissao && ` (${dados.profissao})`}
            </p>
            <p>
              <span className="op-tag-auto">Automático</span> Poder: <b>{o.poder.nome}</b>
            </p>
            <p className="efeito">{o.poder.efeito}</p>

            {o.id === 'amnesico' && (
              <div className="op-campo2 extra">
                <span>
                  <span className="op-tag-esc">Escolha</span> Perícias que o mestre definiu
                </span>
                {[0, 1].map((i) => (
                  <select
                    key={i}
                    className={`op-sel${s.amn[i] ? '' : ' falta'}`}
                    value={s.amn[i]}
                    aria-label={`Perícia ${i + 1} do Amnésico`}
                    onChange={(e) =>
                      mudar((x) => {
                        x.amn[i] = e.target.value as PericiaId | ''
                        limparPericias(x)
                      })
                    }
                  >
                    <option value="">—</option>
                    {PERICIAS.filter((p) => p.id !== s.amn[1 - i]).map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.nome}
                      </option>
                    ))}
                  </select>
                ))}
              </div>
            )}
            {o.id === 'cultista_arrependido' && (
              <div className="op-campo2 extra">
                <span>
                  <span className="op-tag-esc">Escolha</span> Poder paranormal
                </span>
                <EscolhaParanormal s={s} mudar={mudar} vaga="cult" semPrereq />
                <p className="op-maquina nota">SAN inicial: metade da normal da classe (automático).</p>
              </div>
            )}
            {o.id === 'universitario' && <p className="op-maquina nota">+1 PE, +1 PE a cada NEX ímpar e limite de PE +1 (automático).</p>}
            {o.id === 'desgarrado' && <p className="op-maquina nota">+1 PV a cada 5% de NEX (automático).</p>}
            {o.id === 'vitima' && <p className="op-maquina nota">+1 SAN a cada 5% de NEX (automático).</p>}
          </>
        ) : (
          <p>Escolha uma origem para ver as perícias e o poder.</p>
        )}
      </div>
    </div>
  )
}
