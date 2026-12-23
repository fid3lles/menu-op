import { useState } from 'react'
import { ATRIBUTOS, PERICIAS, type PericiaId } from '@/data/pericias'
import {
  abasPericias,
  atributosFinais,
  classeCriacao,
  grauDe,
  limparPericias,
  livresTotal,
  nGraus,
  nomePericia,
  repetidas,
  treinadas,
} from './regras'
import type { PropsPasso } from './TelaOnboarding'

type Aba = 'tr' | 'g35' | 'g70' | 'perito'
const ROTULO = { origem: 'ORIGEM', classe: 'CLASSE', poder: 'PODER' } as const
const NOME_GRAU = ['Treinado', 'Veterano', 'Expert']

/** Passo 5 · Perícias: treinadas (origem e classe já marcadas), graus em 35% e 70% e o Perito do Especialista. */
export function PassoPericias({ s, mudar }: PropsPasso) {
  const [aba, setAba] = useState<Aba>('tr')
  const c = classeCriacao(s)
  if (!c) return <p className="op-det-desc">Escolha a classe no passo 4.</p>

  const abas = abasPericias(s)
  const atual: Aba = abas.some((x) => x.id === aba) ? aba : 'tr'
  const t = treinadas(s)
  const total = livresTotal(s)
  const rest = total - s.per.livres.length
  const int = atributosFinais(s).int
  const rep = repetidas(s)

  return (
    <div className="onb-pericias">
      <div className="topo">
        {abas.length > 1 && (
          <div className="op-seg fixo" role="tablist">
            {abas.map((x) => (
              <button key={x.id} type="button" role="tab" aria-selected={atual === x.id} className={atual === x.id ? 'on' : undefined} onClick={() => setAba(x.id)}>
                {x.nome}
              </button>
            ))}
          </div>
        )}
        {atual === 'tr' ? (
          <span className="op-maquina conta">
            Livres:{' '}
            <b className={rest ? 'falta' : 'branco'}>
              {s.per.livres.length}/{total}
            </b>{' '}
            ({c.livres} + INT {int}
            {rep ? ` + ${rep} repetida${rep > 1 ? 's' : ''}` : ''})
          </span>
        ) : (
          <ContaGrau s={s} aba={atual} />
        )}
      </div>

      {atual === 'tr' ? (
        <>
          {c.pares.length > 0 && (
            <div className="pares">
              {c.pares.map((par, i) => (
                <div key={i} className="op-seg" role="radiogroup" aria-label={par.map(nomePericia).join(' ou ')}>
                  {par.map((id) => (
                    <button
                      key={id}
                      type="button"
                      role="radio"
                      aria-checked={s.per.pares[i] === id}
                      className={s.per.pares[i] === id ? 'on' : undefined}
                      onClick={() =>
                        mudar((x) => {
                          x.per.pares[i] = id
                          limparPericias(x)
                        })
                      }
                    >
                      {nomePericia(id)}
                    </button>
                  ))}
                </div>
              ))}
            </div>
          )}
          <div className="op-per-grade">
            {PERICIAS.map((p) => {
              const fonte = t.get(p.id)
              const fixa = !!fonte && fonte !== 'livre'
              const on = !!fonte
              const cheio = !on && rest <= 0
              return (
                <button
                  key={p.id}
                  className={`op-per${on ? ' on' : ''}${fixa ? ' fixa' : ''}`}
                  aria-pressed={on}
                  disabled={fixa || cheio}
                  onClick={() =>
                    mudar((x) => {
                      const i = x.per.livres.indexOf(p.id)
                      if (i < 0) x.per.livres.push(p.id)
                      else x.per.livres.splice(i, 1)
                      limparPericias(x)
                    })
                  }
                >
                  <span className="cx">{on ? '✓' : ''}</span>
                  <span className="nm">
                    {p.nome}
                    {p.somenteTreinada ? '*' : ''}
                  </span>
                  {fixa ? <span className="origem">{ROTULO[fonte]}</span> : <span className="at">{ATRIBUTOS[p.atributo].sigla}</span>}
                </button>
              )
            })}
          </div>
          {t.has('profissao') && (
            <label className="op-campo2 profissao">
              <span>Especialidade de Profissão *</span>
              <input value={s.per.profissao} placeholder="Ex.: advogado" onChange={(e) => mudar((x) => void (x.per.profissao = e.target.value))} />
            </label>
          )}
          <p className="op-maquina nota">* Somente treinada</p>
        </>
      ) : (
        <GradeGrau s={s} aba={atual} mudar={mudar} />
      )}
    </div>
  )
}

const listaDaAba = (s: PropsPasso['s'], aba: Exclude<Aba, 'tr'>): PericiaId[] =>
  [...treinadas(s).keys()].filter((id) => aba !== 'perito' || (id !== 'luta' && id !== 'pontaria'))
const maxDaAba = (s: PropsPasso['s'], aba: Exclude<Aba, 'tr'>) => (aba === 'perito' ? 2 : nGraus(s))

function ContaGrau({ s, aba }: { s: PropsPasso['s']; aba: Exclude<Aba, 'tr'> }) {
  const c = classeCriacao(s)!
  const escolhidas = s.per[aba]
  const max = Math.min(maxDaAba(s, aba), listaDaAba(s, aba).length)
  return (
    <span className="op-maquina conta">
      {aba === 'perito' ? (
        'Perito: 2 perícias treinadas, exceto Luta e Pontaria'
      ) : (
        <>
          Escolha <b className="branco">{nGraus(s)}</b> perícias para subir um grau ({aba === 'g35' ? 'treinado → veterano' : 'mais um grau'}). {c.nome}: {c.graus} + INT
        </>
      )}{' '}
      ·{' '}
      <b className={escolhidas.length < max ? 'falta' : 'branco'}>
        {escolhidas.length}/{max}
      </b>
    </span>
  )
}

function GradeGrau({ s, aba, mudar }: { s: PropsPasso['s']; aba: Exclude<Aba, 'tr'>; mudar: PropsPasso['mudar'] }) {
  const lista = listaDaAba(s, aba)
  const escolhidas = s.per[aba]
  const max = maxDaAba(s, aba)
  return (
    <div className="op-per-grade">
      {lista.map((id) => {
        const on = escolhidas.includes(id)
        const g = (grauDe(s, id) - 5) / 5
        return (
          <button
            key={id}
            className={`op-per${on ? ` on${aba === 'perito' ? '' : ' grau'}` : ''}`}
            aria-pressed={on}
            disabled={!on && escolhidas.length >= max}
            onClick={() =>
              mudar((x) => {
                const arr = x.per[aba]
                const i = arr.indexOf(id)
                if (i < 0) arr.push(id)
                else arr.splice(i, 1)
              })
            }
          >
            <span className="cx">{on ? (aba === 'perito' ? '◆' : '▲') : ''}</span>
            <span className="nm">{nomePericia(id)}</span>
            <span className="at">{NOME_GRAU[g] ?? 'Treinado'}</span>
          </button>
        )
      })}
    </div>
  )
}
