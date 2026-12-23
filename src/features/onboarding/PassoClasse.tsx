import type { ReactNode } from 'react'
import { CATALOGO_RITUAIS } from '@/data/catalogoRituais'
import { CLASSES_CRIACAO } from '@/data/criacao'
import { PERICIAS, type PericiaId } from '@/data/pericias'
import { COR_TEXTO_ELEMENTO } from '@/data/rituais'
import type { RitualCatalogo } from '@/types/rituais'
import { EscolhaParanormal } from './EscolhaParanormal'
import {
  atributosFinais,
  circuloMax,
  classeLivro,
  faltaPrereq,
  limparPericias,
  mudarClasse,
  NEX_AUMENTO,
  NEX_GRAU,
  nexDaVaga,
  nRitNex,
  periciasClasseFixas,
  periciasOrigem,
  periciasPares,
  poderesClasse,
  REPETIVEIS,
  vagasPoder,
  type ClasseId,
  type Estado,
  type Vaga,
} from './regras'
import type { Mudar, PropsPasso } from './TelaOnboarding'

const CLASSES: ClasseId[] = ['combatente', 'especialista', 'ocultista']
const resumo = (t: string, max = 140) => (t.length > max ? `${t.slice(0, max)}…` : t)

/** Passo 4 · Classe: a classe (Mundano no NEX 0%), escolhas do NEX 5% e a progressão até o NEX escolhido. */
export function PassoClasse({ s, mudar }: PropsPasso) {
  if (s.nex === 0) {
    const m = CLASSES_CRIACAO.mundano
    return (
      <div className="onb-classe">
        <h3 className="op-titulo-passo">
          Mundano <span className="op-tag-auto">Automático · NEX 0%</span>
        </h3>
        <div className="op-card sel fixo">
          <div className="tab-rec">
            <span className="pv">
              <small>PV</small>
              {m.pv + atributosFinais(s).vig}
            </span>
            <span className="pe">
              <small>PE</small>
              {m.pe + atributosFinais(s).pre}
            </span>
            <span className="san">
              <small>SAN</small>
              {m.san}
            </span>
          </div>
          <span className="no-nex">PV 8 + VIG · PE 1 + PRE · SAN 8</span>
          <div className="sec">
            <b>Perícias</b>
            <p>{textoPericias(m, atributosFinais(s).int)}</p>
          </div>
          <div className="sec">
            <b>Armas e proteções</b>
            <p>{m.proficiencias.join(' · ')}</p>
          </div>
          <div className="sec">
            <b>Habilidades</b>
            <p>
              <b className="branco">Empenho</b> — 1 PE: +2 num teste de perícia.
            </p>
          </div>
        </div>
      </div>
    )
  }

  const a = atributosFinais(s)
  const livro = classeLivro(s.classe)
  return (
    <div className="onb-classe">
      <div className="op-cards tres">
        {CLASSES.map((id) => {
          const c = CLASSES_CRIACAO[id]
          const hab = classeLivro(id)?.habilidades.filter((h) => h.nex <= 5) ?? []
          return (
            <button key={id} className={`op-card${s.classe === id ? ' sel' : ''}`} aria-pressed={s.classe === id} onClick={() => mudar((x) => mudarClasse(x, id))}>
              <h4 className="grande">{c.nome}</h4>
              <div className="tab-rec" aria-label={`PV ${c.pv + a.vig}, PE ${c.pe + a.pre}, SAN ${c.san} no NEX 5%`}>
                <span className="pv">
                  <small>PV</small>
                  {c.pv + a.vig}
                </span>
                <span className="pe">
                  <small>PE</small>
                  {c.pe + a.pre}
                </span>
                <span className="san">
                  <small>SAN</small>
                  {c.san}
                </span>
              </div>
              <span className="no-nex">no NEX 5%, com seus atributos</span>
              <div className="sec">
                <b>Perícias</b>
                <p>{textoPericias(c, a.int)}</p>
              </div>
              <div className="sec">
                <b>Armas e proteções</b>
                <p>{c.proficiencias.join(' · ')}</p>
              </div>
              <div className="sec">
                <b>Habilidades</b>
                <p>{hab.map((h) => h.nome).join(' · ')}</p>
              </div>
            </button>
          )
        })}
      </div>

      {s.classe === 'ocultista' && (
        <>
          <h4 className="op-titulo-passo menor">
            3 rituais de 1º círculo <span className="op-tag-esc">Escolha</span> <small>{s.rituais.length}/3</small>
          </h4>
          <ChipsRituais lista={CATALOGO_RITUAIS.filter((r) => r.circulo === 1)} escolhidos={s.rituais} max={3} onTrocar={(id) => mudar((x) => void alternar(x.rituais, id))} />
        </>
      )}
      {s.classe === 'especialista' && <p className="op-maquina nota">Perito: as 2 perícias são escolhidas no passo 5.</p>}

      {livro && s.nex > 5 && (
        <>
          <h4 className="op-titulo-passo menor">Progressão até NEX {s.nex}%</h4>
          <ul className="op-prog-lista">{linhasProgressao(s, mudar)}</ul>
        </>
      )}
    </div>
  )
}

/** "Luta ou Pontaria, Fortitude ou Reflexos e mais 1 + Intelecto (3) à escolha". */
function textoPericias(c: (typeof CLASSES_CRIACAO)[keyof typeof CLASSES_CRIACAO], int: number) {
  const nome = (id: string) => PERICIAS.find((x) => x.id === id)?.nome ?? id
  const partes = [...c.fixas.map(nome), ...c.pares.map(([x, y]) => `${nome(x)} ou ${nome(y)}`)]
  const livres = `${c.livres} + Intelecto (${Math.max(0, c.livres + int)}) à escolha`
  return partes.length ? `${partes.join(', ')} e mais ${livres}` : livres
}

function alternar(lista: string[], id: string) {
  const i = lista.indexOf(id)
  if (i < 0) lista.push(id)
  else lista.splice(i, 1)
}

function ChipsRituais({ lista, escolhidos, max, onTrocar }: { lista: RitualCatalogo[]; escolhidos: string[]; max: number; onTrocar: (id: string) => void }) {
  return (
    <div className="op-chips onb-rituais">
      {lista.map((r) => {
        const on = escolhidos.includes(r.catalogoId)
        return (
          <button
            key={r.catalogoId}
            className={`op-chip el${on ? ' on' : ''}`}
            aria-pressed={on}
            style={{ ['--c' as string]: `var(${COR_TEXTO_ELEMENTO[r.elemento]})` }}
            disabled={!on && escolhidos.length >= max}
            title={resumo(r.efeito, 200)}
            onClick={() => onTrocar(r.catalogoId)}
          >
            {r.circulo > 1 && <small>{r.circulo}º </small>}
            {r.nome}
          </button>
        )
      })}
    </div>
  )
}

/** Linhas da "Progressão até NEX X%", em ordem de NEX (TELA-ONBOARDING 5.3). */
function linhasProgressao(s: Estado, mudar: Mudar): ReactNode[] {
  const livro = classeLivro(s.classe)!
  const linhas: [number, ReactNode][] = []
  const habPrincipal = livro.habilidades[0]?.nome ?? ''

  for (const n of [25, 55, 85]) {
    if (s.nex < n) continue
    linhas.push([
      n,
      <li key={`auto${n}`} className="auto">
        <b>{n}%</b>
        <div className="o">
          <span>
            {s.classe === 'ocultista' ? `Novo círculo de rituais (${{ 25: 2, 55: 3, 85: 4 }[n]}º)` : `${habPrincipal} sobe de valor`}{' '}
            <span className="op-tag-auto">Automático</span>
          </span>
        </div>
      </li>,
    ])
  }

  if (s.nex >= 10) {
    const t = livro.trilhas.find((x) => x.nome === s.trilha)
    linhas.push([
      10,
      <li key="trilha">
        <b>10%</b>
        <div className="o">
          <span>
            Trilha <span className="op-tag-esc">Escolha</span>
          </span>
          <div className="op-seg quebra" role="radiogroup" aria-label="Trilha">
            {livro.trilhas.map((x) => (
              <button
                key={x.nome}
                type="button"
                role="radio"
                aria-checked={s.trilha === x.nome}
                className={s.trilha === x.nome ? 'on' : undefined}
                onClick={() =>
                  mudar((d) => {
                    d.trilha = x.nome
                    // A Versatilidade não pode ser da própria trilha.
                    if (d.pod.vers === `trilha:${x.nome}`) delete d.pod.vers
                  })
                }
              >
                {x.nome}
              </button>
            ))}
          </div>
          {t && (
            <span>
              <small>
                {t.poderes
                  .filter((p) => s.nex >= p.nex)
                  .map((p) => `${p.nex}% ${p.nome}`)
                  .join(' · ')}{' '}
                (automático)
              </small>
            </span>
          )}
        </div>
      </li>,
    ])
  }

  for (const v of vagasPoder(s)) linhas.push([nexDaVaga(v) + 0.2, <LinhaPoder key={`pod${v}`} s={s} mudar={mudar} vaga={v} />])

  const nr = nRitNex(s)
  if (nr) {
    const circ = circuloMax(s.nex)
    linhas.push([
      6,
      <li key="ritnex">
        <b>+{nr}</b>
        <div className="o">
          <span>
            1 ritual por NEX acima de 5% <span className="op-tag-esc">Escolha</span>{' '}
            <small>
              {s.ritNex.length}/{nr} · até {circ}º círculo · não contam no limite
            </small>
          </span>
          <ChipsRituais
            lista={CATALOGO_RITUAIS.filter((r) => r.circulo <= circ && !s.rituais.includes(r.catalogoId))}
            escolhidos={s.ritNex}
            max={nr}
            onTrocar={(id) => mudar((x) => void alternar(x.ritNex, id))}
          />
        </div>
      </li>,
    ])
  }

  for (const n of NEX_AUMENTO)
    if (s.nex >= n)
      linhas.push([
        n + 0.1,
        <li key={`aum${n}`} className="auto">
          <b>{n}%</b>
          <div className="o">
            <span>Aumento de atributo · no passo 2</span>
          </div>
        </li>,
      ])
  for (const n of NEX_GRAU)
    if (s.nex >= n)
      linhas.push([
        n + 0.1,
        <li key={`grau${n}`} className="auto">
          <b>{n}%</b>
          <div className="o">
            <span>Grau de treinamento · no passo 5</span>
          </div>
        </li>,
      ])

  return linhas.sort((x, y) => x[0] - y[0]).map((l) => l[1])
}

/** Poder de classe de uma vaga (ou a Versatilidade), com pré-requisito e as escolhas que ele abre. */
function LinhaPoder({ s, mudar, vaga }: { s: Estado; mudar: Mudar; vaga: Vaga }) {
  const livro = classeLivro(s.classe)!
  const valor = s.pod[vaga] ?? ''
  const poderes = poderesClasse(s)
  const poder = poderes.find((p) => p.nome === valor)
  const fp = poder ? faltaPrereq(s, poder.prereq, vaga) : null
  // Poderes já escolhidos em outras vagas (os repetíveis podem de novo).
  const usados = new Set(vagasPoder(s).filter((v) => v !== vaga).map((v) => s.pod[v]))
  const disponivel = (nome: string) => REPETIVEIS.includes(nome) || !usados.has(nome)

  const trocar = (nome: string) =>
    mudar((x) => {
      x.pod[vaga] = nome
      delete x.par[vaga]
      delete x.treino[vaga]
      delete x.aprender[vaga]
      limparPericias(x)
    })

  const opcoesPoder = poderes.map((p) => (
    <option key={p.nome} value={p.nome} disabled={!disponivel(p.nome)}>
      {p.nome}
      {p.prereq ? ` (${p.prereq})` : ''}
    </option>
  ))

  const treino = s.treino[vaga] ?? ['', '']
  const jaTreinadas = new Set<PericiaId>([...periciasOrigem(s), ...periciasClasseFixas(s), ...periciasPares(s)])

  return (
    <li>
      <b>{vaga === 'vers' ? '50%' : `${vaga}%`}</b>
      <div className="o">
        <span>
          {vaga === 'vers' ? 'Versatilidade' : `Poder de ${livro.nome.toLowerCase()}`} <span className="op-tag-esc">Escolha</span>
          {vaga === 'vers' && <small> poder de classe ou 1º poder de outra trilha</small>}
        </span>
        <select className={`op-sel${valor ? '' : ' falta'}`} value={valor} aria-label={vaga === 'vers' ? 'Versatilidade' : `Poder do NEX ${vaga}%`} onChange={(e) => trocar(e.target.value)}>
          <option value="">—</option>
          {vaga === 'vers' ? (
            <>
              <optgroup label="1º poder de outra trilha">
                {livro.trilhas
                  .filter((t) => t.nome !== s.trilha)
                  .map((t) => (
                    <option key={t.nome} value={`trilha:${t.nome}`}>
                      {t.nome}: {t.poderes[0]?.nome}
                    </option>
                  ))}
              </optgroup>
              <optgroup label="Poder de classe">{opcoesPoder}</optgroup>
            </>
          ) : (
            opcoesPoder
          )}
        </select>
        {poder && (
          <span>
            <small>
              {poder.prereq && <em className={fp ? 'erro' : undefined}>Requer {poder.prereq} · </em>}
              {resumo(poder.efeito)}
            </small>
          </span>
        )}
        {valor === 'Transcender' && (
          <>
            <span>
              <small className="san">Transcender: escolha um poder paranormal; não ganha SAN neste NEX.</small>
            </span>
            <EscolhaParanormal s={s} mudar={mudar} vaga={vaga} />
          </>
        )}
        {valor === 'Treinamento em Perícia' && (
          <div className="par-sel">
            {[0, 1].map((i) => (
              <select
                key={i}
                className={`op-sel${treino[i] ? '' : ' falta'}`}
                value={treino[i]}
                aria-label={`Perícia ${i + 1} do Treinamento em Perícia`}
                onChange={(e) =>
                  mudar((x) => {
                    const t = x.treino[vaga] ?? ['', '']
                    t[i] = e.target.value as PericiaId | ''
                    x.treino[vaga] = t
                    limparPericias(x)
                  })
                }
              >
                <option value="">— perícia —</option>
                {PERICIAS.filter((p) => !jaTreinadas.has(p.id) && p.id !== treino[1 - i]).map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.nome}
                  </option>
                ))}
              </select>
            ))}
          </div>
        )}
      </div>
    </li>
  )
}
