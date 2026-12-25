import { useState } from 'react'
import { PERICIAS, type PericiaId } from '@/data/pericias'
import { dtRitual } from '@/data/rituais'
import simboloHabilidades from '@/assets/habilidades/simbolo-habilidades.png'
import { DetalhesVazio, PainelDetalhes } from '@/components/PainelDetalhes'
import { DetalhesHabilidade } from '@/features/habilidades/DetalhesHabilidade'
import { catalogoPoderes } from '@/features/habilidades/regras'
import { CatalogoRituais } from '@/features/rituais/CatalogoRituais'
import type { Circulo } from '@/types/rituais'
import { CatalogoEscolha, type ItemEscolha } from './CatalogoEscolha'
import { EscolhaParanormal } from './EscolhaParanormal'
import {
  atributosFinais,
  catalogoIdDe,
  circuloMax,
  idRitual,
  classeLivro,
  faltaPrereq,
  limparPericias,
  nexDoRitual,
  periciasClasseFixas,
  periciasOrigem,
  periciasPares,
  REPETIVEIS,
  ritualFicha,
  vagasPoder,
  type Estado,
  type Vaga,
} from './regras'
import type { Mudar } from './TelaOnboarding'

/** Poderes que pedem uma escolha a mais depois de escolhidos. */
const COM_COMPLEMENTO = ['Transcender', 'Treinamento em Perícia']

interface Base {
  s: Estado
  mudar: Mudar
  fechar: () => void
}

/**
 * Rituais: os 3 iniciais do Ocultista (`slot` "inicial") ou o ritual de progressão de índice `slot`.
 * É o catálogo da tela de Rituais da ficha, com o filtro de círculo travado no que o NEX permite.
 */
export function PopupRituais({ s, mudar, fechar, slot }: Base & { slot: 'inicial' | number }) {
  const inicial = slot === 'inicial'
  const nex = inicial ? 5 : nexDoRitual(slot)
  const circ = inicial ? 1 : circuloMax(nex)
  const ids = inicial ? s.rituais : s.ritNex[slot] ? [s.ritNex[slot]] : []
  const conhecidos = ids.map(ritualFicha).filter((r) => !!r)
  // Rituais já escolhidos em outro lugar da progressão não repetem.
  const outros = [...(inicial ? [] : s.rituais), ...s.ritNex.filter((id, i) => id && i !== slot)].map(catalogoIdDe)

  return (
    <CatalogoRituais
      aberto
      titulo={inicial ? 'Rituais iniciais · 1º círculo' : `Ritual do NEX ${nex}% · até ${circ}º círculo`}
      conhecidos={conhecidos}
      dt={dtRitual(nex, atributosFinais(s).pre)}
      circulos={([1, 2, 3, 4] as Circulo[]).filter((c) => c <= circ)}
      indisponiveis={outros}
      cheio={inicial && s.rituais.length >= 3}
      onFechar={fechar}
      onAdicionar={(r, el) => {
        const id = idRitual(r.catalogoId, el)
        if (inicial) return mudar((x) => void (x.rituais.length < 3 && x.rituais.push(id)))
        mudar((x) => {
          while (x.ritNex.length <= slot) x.ritNex.push('')
          x.ritNex[slot] = id
        })
        fechar()
      }}
      onRemover={(r) =>
        mudar((x) => {
          if (inicial) x.rituais = x.rituais.filter((id) => catalogoIdDe(id) !== r.catalogoId)
          else x.ritNex[slot] = ''
        })
      }
      rodape={
        <div className="onb-cat-rod">
          <span>
            {inicial ? (
              <>
                <b>{s.rituais.length}/3</b> escolhidos
              </>
            ) : (
              'Não conta no limite de rituais conhecidos'
            )}
          </span>
          <button className="op-btn" onClick={fechar}>
            Pronto
          </button>
        </div>
      }
    />
  )
}

/** Trilha da classe (NEX 10%): uma por linha, e à direita os 4 poderes dela. */
export function PopupTrilha({ s, mudar, fechar }: Base) {
  const livro = classeLivro(s.classe)!
  const itens: ItemEscolha[] = livro.trilhas.map((t) => ({
    id: t.nome,
    linha: { nome: t.nome, fonte: 'trilha' },
    detalhe: t.poderes
      .filter((p) => s.nex >= p.nex)
      .map((p) => p.nome)
      .join(' · '),
  }))
  return (
    <CatalogoEscolha
      titulo="Trilha · NEX 10%"
      busca="Pesquisar trilha"
      itens={itens}
      escolhido={s.trilha || null}
      onEscolher={(nome) => {
        mudar((d) => {
          d.trilha = nome
          // A Versatilidade não pode ser da própria trilha.
          if (d.pod.vers === `trilha:${nome}`) delete d.pod.vers
        })
        fechar()
      }}
      info={`Os poderes da trilha entram sozinhos nos NEX 10, 40, 65 e 99%`}
      cabecalho={{ titulo: `Trilhas de ${livro.nome.toLowerCase()}`, detalhe: 'poderes até o seu NEX' }}
      escolherNoRodape="Escolher trilha"
      onFechar={fechar}
      detalhes={(id, acoes) => {
        const t = livro.trilhas.find((x) => x.nome === id)
        if (!t) return <DetalhesVazio className="rit hab" imagem={simboloHabilidades} texto="Toque numa trilha para ver os poderes dela." />
        return (
          <PainelDetalhes
            chave={t.nome}
            className="rit hab"
            acoes={acoes}
            acoesFlutuantes
            compacto={<span>{t.nome}</span>}
            topo={
              <>
                <h3 className="op-det-nome">{t.nome}</h3>
                <div className="op-det-meta">
                  <span>Trilha de {livro.nome.toLowerCase()}</span>
                  <span>p. {t.pagina}</span>
                </div>
              </>
            }
          >
            {/* Linha do tempo da trilha, na vertical: o que já ganha em dourado, o último com o
                contorno animado da tela de Habilidades; os cards se ligam por uma linha no meio,
                tracejada até o que ainda vem. */}
            <ol className="onb-tr-linha">
              {t.poderes.map((p, i) => {
                const tem = s.nex >= p.nex
                const ultima = tem && !(t.poderes[i + 1] && s.nex >= t.poderes[i + 1].nex)
                const proxTem = !!t.poderes[i + 1] && s.nex >= t.poderes[i + 1].nex
                return (
                  <li key={p.nome} className={`${tem ? 'tem' : 'falta'}${ultima ? ' ultima' : ''}${proxTem ? ' seg-cheia' : ' seg-trac'}`}>
                    <div className="op-forma">
                      <div className="cab">
                        <b>{p.nome}</b>
                        <span className="pe">NEX {p.nex}%</span>
                        <small>{tem ? 'ganha na criação' : 'depois do seu NEX'}</small>
                      </div>
                      <p>{p.efeito}</p>
                    </div>
                  </li>
                )
              })}
            </ol>
          </PainelDetalhes>
        )
      }}
    />
  )
}

/** Poder de classe de uma vaga (ou a Versatilidade), e o complemento dos que pedem mais uma escolha. */
export function PopupPoder({ s, mudar, fechar, vaga }: Base & { vaga: Vaga }) {
  const livro = classeLivro(s.classe)!
  const valor = s.pod[vaga] ?? ''
  const [completando, setCompletando] = useState(COM_COMPLEMENTO.includes(valor))
  const catalogo = catalogoPoderes(livro).filter((p) => p.fonte === 'classe')
  const usados = new Set(vagasPoder(s).filter((v) => v !== vaga).map((v) => s.pod[v]))
  const nex = vaga === 'vers' ? 50 : Number(vaga)
  const titulo = vaga === 'vers' ? 'Versatilidade · NEX 50%' : `Poder de ${livro.nome.toLowerCase()} · NEX ${vaga}%`

  // Na Versatilidade, o 1º poder das outras trilhas também vale.
  const daTrilha =
    vaga === 'vers'
      ? livro.trilhas
          .filter((t) => t.nome !== s.trilha && t.poderes[0])
          .map((t) => ({ id: `trilha:${t.nome}`, trilha: t, poder: t.poderes[0]! }))
      : []
  const itens: ItemEscolha[] = [
    ...daTrilha.map(({ id, trilha, poder }) => ({
      id,
      linha: { nome: poder.nome, fonte: 'trilha' as const },
      detalhe: trilha.nome,
      grupo: '1º poder de outra trilha',
    })),
    ...catalogo.map((p) => {
      const fp = faltaPrereq(s, p.preRequisitos, vaga)
      return {
        id: p.nome,
        linha: p,
        detalhe: p.preRequisitos ? `Requer ${p.preRequisitos}` : undefined,
        alerta: !!fp,
        bloqueio: !REPETIVEIS.includes(p.nome) && usados.has(p.nome) ? 'Já tem' : undefined,
        grupo: vaga === 'vers' ? `Poderes de ${livro.nome.toLowerCase()}` : undefined,
      }
    }),
  ]

  function escolher(nome: string) {
    mudar((x) => {
      if (x.pod[vaga] !== nome) {
        delete x.par[vaga]
        delete x.treino[vaga]
        delete x.aprender[vaga]
      }
      x.pod[vaga] = nome
      limparPericias(x)
    })
    if (COM_COMPLEMENTO.includes(nome)) setCompletando(true)
    else fechar()
  }

  const complemento = completando && COM_COMPLEMENTO.includes(valor) && (
    <section className="op-detalhes rit hab onb-compl">
      <div className="rolar">
        <h3 className="op-det-nome">{valor}</h3>
        <div className="op-det-meta">
          <span>Escolhido · NEX {nex}%</span>
        </div>
        <div className="op-det-sec onb-prog-compl">
          {valor === 'Transcender' ? (
            <>
              <h4>Poder paranormal</h4>
              <small className="san">Não ganha Sanidade neste NEX.</small>
              <EscolhaParanormal s={s} mudar={mudar} vaga={vaga} />
            </>
          ) : (
            <>
              <h4>2 perícias treinadas</h4>
              <EscolhaTreino s={s} mudar={mudar} vaga={vaga} />
            </>
          )}
        </div>
      </div>
    </section>
  )

  return (
    <CatalogoEscolha
      titulo={titulo}
      busca="Pesquisar poder"
      itens={itens}
      escolhido={valor || null}
      onEscolher={escolher}
      substituto={complemento || undefined}
      onPrevia={() => setCompletando(false)}
      info={vaga === 'vers' ? 'Um poder de classe ou o 1º poder de outra trilha' : 'Pré-requisito em vermelho: ainda não cumpre'}
      cabecalho={{ titulo: `Poderes de ${livro.nome.toLowerCase()}`, detalhe: `NEX ${nex}%` }}
      escolherNoRodape="Escolher poder"
      onFechar={fechar}
      detalhes={(id, acoes) => {
        const t = daTrilha.find((x) => x.id === id)
        const p = catalogo.find((x) => x.nome === id)
        const h = t
          ? { nome: t.poder.nome, fonte: 'trilha' as const, subtitulo: t.trilha.nome, efeito: t.poder.efeito, pagina: t.trilha.pagina }
          : p
        // A chip "Classe (Combatente)" sai: o popup já é dos poderes da classe. Na Versatilidade,
        // o 1º poder de outra trilha mantém a dele, que diz de qual trilha vem.
        return <DetalhesHabilidade habilidade={h ?? null} nex={nex} previa semFonte={!t} vazio="Toque num poder para ver os detalhes." acoes={acoes} />
      }}
    />
  )
}

/** As 2 perícias do Treinamento em Perícia. */
function EscolhaTreino({ s, mudar, vaga }: { s: Estado; mudar: Mudar; vaga: Vaga }) {
  const treino = s.treino[vaga] ?? ['', '']
  const jaTreinadas = new Set<PericiaId>([...periciasOrigem(s), ...periciasClasseFixas(s), ...periciasPares(s)])
  return (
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
  )
}
