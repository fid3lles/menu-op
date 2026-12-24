import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { flushSync } from 'react-dom'
import { CLASSES_CRIACAO } from '@/data/criacao'
import { PERICIAS, type PericiaId } from '@/data/pericias'
import { reduzirMovimento } from '@/store/opcoesStore'
import { RolagemComFade } from './RolagemComFade'
import { PopupPoder, PopupRituais, PopupTrilha } from './PopupProgressao'
import {
  atributosFinais,
  circuloMax,
  classeLivro,
  mudarClasse,
  NEX_AUMENTO,
  NEX_GRAU,
  NEX_PODER,
  NEXS,
  niveis,
  nomePericia,
  pendenciaVaga,
  ritualDe,
  type ClasseId,
  type Estado,
} from './regras'
import type { PropsPasso } from './TelaOnboarding'

const CLASSES: ClasseId[] = ['combatente', 'especialista', 'ocultista']

/** Passo 4 · Classe: a classe (Mundano no NEX 0%), escolhas do NEX 5% e a progressão até o NEX escolhido. */
export function PassoClasse({ s, mudar, bandeja }: PropsPasso) {
  const [vendoTodas, setVendoTodas] = useState(false)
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
  // Com uma classe escolhida, o card dela vai para a direita e a esquerda mostra as escolhas
  // (rituais, progressão). "Trocar classe" volta para a faixa com as três.
  const escolhida = !!s.classe && !vendoTodas

  function escolher(id: ClasseId) {
    transicao(() => {
      setVendoTodas(false)
      if (s.classe !== id) mudar((x) => mudarClasse(x, id))
    })
  }
  const trocar = () => transicao(() => setVendoTodas(true))

  const card = (id: ClasseId) => {
    const c = CLASSES_CRIACAO[id]
    const hab = classeLivro(id)?.habilidades.filter((h) => h.nex <= 5) ?? []
    const conteudo = (
      <>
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
      </>
    )
    const vt = { viewTransitionName: `onb-classe-${id}` } as CSSProperties
    if (escolhida)
      return (
        <div key={id} className="op-card sel escolhido" style={vt}>
          <RolagemComFade className="conteudo">{conteudo}</RolagemComFade>
          <button type="button" className="op-btn2 trocar" onClick={trocar}>
            Trocar classe
          </button>
        </div>
      )
    return (
      <button key={id} className={`op-card${s.classe === id ? ' sel' : ''}`} style={vt} aria-pressed={s.classe === id} onClick={() => escolher(id)}>
        {conteudo}
      </button>
    )
  }

  if (!escolhida)
    return (
      <div className="onb-classe">
        {/* Sem espaço para os três: rolagem lateral, com fade do lado em que ainda há cards. */}
        <RolagemComFade eixo="x" className="op-cards onb-classes">
          {CLASSES.map(card)}
        </RolagemComFade>
      </div>
    )

  return (
    <div className="onb-classe escolhida">
      <RolagemComFade className="lado-escolhas">
        <h4 className="op-titulo-passo menor com-dica primeiro">
          Progressão até NEX {s.nex}%
          <DicaProgressao nex={s.nex} />
        </h4>
        <ListaNiveis s={s} mudar={mudar} bandeja={bandeja} />
      </RolagemComFade>
      {card(s.classe!)}
    </div>
  )
}

/** Troca de tela com a View Transition do navegador (o card escolhido desliza para a direita). */
function transicao(fazer: () => void) {
  const doc = document as Document & { startViewTransition?: (cb: () => void) => unknown }
  if (!doc.startViewTransition || reduzirMovimento()) return fazer()
  doc.startViewTransition(() => flushSync(fazer))
}

/** "Luta ou Pontaria, Fortitude ou Reflexos e mais 1 + Intelecto (3) à escolha". */
function textoPericias(c: (typeof CLASSES_CRIACAO)[keyof typeof CLASSES_CRIACAO], int: number) {
  const nome = (id: string) => PERICIAS.find((x) => x.id === id)?.nome ?? id
  const partes = [...c.fixas.map(nome), ...c.pares.map(([x, y]) => `${nome(x)} ou ${nome(y)}`)]
  const livres = `${c.livres} + Intelecto (${Math.max(0, c.livres + int)}) à escolha`
  return partes.length ? `${partes.join(', ')} e mais ${livres}` : livres
}

/** Botão "?" ao lado de "Progressão até NEX X%": abre uma dica explicando as escolhas de progressão. */
function DicaProgressao({ nex }: { nex: number }) {
  const [aberta, setAberta] = useState(false)
  const caixa = useRef<HTMLSpanElement>(null)
  // Fecha ao tocar fora ou com Esc.
  useEffect(() => {
    if (!aberta) return
    const fora = (e: PointerEvent) => {
      if (!caixa.current?.contains(e.target as Node)) setAberta(false)
    }
    const tecla = (e: KeyboardEvent) => e.key === 'Escape' && setAberta(false)
    document.addEventListener('pointerdown', fora)
    document.addEventListener('keydown', tecla)
    return () => {
      document.removeEventListener('pointerdown', fora)
      document.removeEventListener('keydown', tecla)
    }
  }, [aberta])
  return (
    <span className="onb-dica" ref={caixa}>
      <button
        type="button"
        className="onb-dica-botao"
        aria-label="O que é a progressão?"
        aria-expanded={aberta}
        aria-describedby={aberta ? 'onb-dica-progressao' : undefined}
        onClick={() => setAberta((v) => !v)}
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path
            fill="currentColor"
            d="M12 22C6.477 22 2 17.523 2 12S6.477 2 12 2s10 4.477 10 10-4.477 10-10 10zm-.696-3.534c.63 0 1.332-.288 2.196-1.458l.911-1.22a.334.334 0 0 0-.074-.472.38.38 0 0 0-.505.06l-1.475 1.679a.241.241 0 0 1-.279.061.211.211 0 0 1-.12-.244l1.858-7.446a.499.499 0 0 0-.575-.613l-3.35.613a.35.35 0 0 0-.276.258l-.086.334a.25.25 0 0 0 .243.312h1.73l-1.476 5.922c-.054.234-.144.63-.144.918 0 .666.396 1.296 1.422 1.296zm1.83-10.536c.702 0 1.242-.414 1.386-1.044.036-.144.054-.306.054-.414 0-.504-.396-.972-1.134-.972-.702 0-1.242.414-1.386 1.044a1.868 1.868 0 0 0-.054.414c0 .504.396.972 1.134.972z"
          />
        </svg>
      </button>
      {aberta && (
        <span id="onb-dica-progressao" role="tooltip" className="onb-dica-texto">
          Como a ficha já começa com <b>NEX {nex}%</b>, você escolhe agora todos os poderes e vantagens que receberia na
          progressão da ficha até esse NEX: trilha, poderes de classe, aumentos e o que mais cada nível der.
        </span>
      )}
    </span>
  )
}

interface Item {
  chave: string
  titulo: string
  /** O que ganha (ou o que foi escolhido, em `valor`). */
  desc: string
  valor?: string
  /** Pendência do que já foi escolhido (pré-requisito, complemento). */
  erro?: string | null
  /** Abre o popup de escolha; sem ele, o item é automático. */
  abrir?: () => void
}

/** Os níveis de NEX até o da ficha, cada um com o que o personagem ganha e o botão de escolher. */
function ListaNiveis({ s, mudar, bandeja }: Pick<PropsPasso, 's' | 'mudar' | 'bandeja'>) {
  const livro = classeLivro(s.classe)!
  const fechar = () => bandeja(null)
  const abrir = (painel: (x: Estado) => ReactNode) => () => bandeja(painel)
  const trilha = livro.trilhas.find((t) => t.nome === s.trilha)
  const nomeRitual = (id: string) => ritualDe(id)?.nome ?? id

  function itens(n: number): Item[] {
    const out: Item[] = []
    if (n === 5) {
      const hab = livro.habilidades.filter((h) => h.nex === 5)
      out.push({
        chave: 'hab5',
        titulo: hab.length > 1 ? 'Habilidades de classe' : 'Habilidade de classe',
        desc:
          hab.map((h) => (h.escala?.[0] ? `${h.nome} (${h.escala[0].texto})` : h.nome)).join(' · ') +
          (s.classe === 'especialista' ? ' · perícias do Perito no passo 5' : ''),
      })
      if (s.classe === 'ocultista')
        out.push({
          chave: 'rit5',
          titulo: '3 rituais de 1º círculo',
          desc: 'Os primeiros rituais do Ocultista',
          valor: s.rituais.length ? `${s.rituais.map(nomeRitual).join(' · ')}${s.rituais.length < 3 ? ` (${s.rituais.length}/3)` : ''}` : undefined,
          erro: s.rituais.length && s.rituais.length < 3 ? `Faltam ${3 - s.rituais.length}` : null,
          abrir: abrir((x) => <PopupRituais s={x} mudar={mudar} fechar={fechar} slot="inicial" />),
        })
    }
    if (n === 10)
      out.push({
        chave: 'trilha',
        titulo: 'Trilha',
        desc: 'Escolha a especialização da classe',
        valor: trilha ? `${trilha.nome} · ${trilha.poderes[0]?.nome}` : undefined,
        abrir: abrir((x) => <PopupTrilha s={x} mudar={mudar} fechar={fechar} />),
      })
    if ([40, 65, 99].includes(n)) {
      const p = trilha?.poderes.find((x) => x.nex === n)
      out.push({ chave: `tr${n}`, titulo: 'Poder de trilha', desc: p ? `${trilha!.nome}: ${p.nome}` : 'Vem da trilha escolhida no NEX 10%' })
    }
    for (const h of livro.habilidades) {
      if (n > 5 && h.nex === n) out.push({ chave: `hab${h.nome}`, titulo: 'Habilidade de classe', desc: h.nome })
      const e = h.escala?.find((x) => x.nex === n && n > 5)
      if (e) out.push({ chave: `esc${h.nome}`, titulo: h.nome, desc: s.classe === 'ocultista' ? `Passa a lançar rituais de ${e.texto}` : `Sobe para ${e.texto}` })
    }
    const vaga = NEX_PODER.includes(n) ? String(n) : n === 50 ? 'vers' : null
    if (vaga) {
      const nome = s.pod[vaga]
      const valor = nome?.startsWith('trilha:') ? `${nome.slice(7)}: ${livro.trilhas.find((t) => t.nome === nome.slice(7))?.poderes[0]?.nome}` : nome
      out.push({
        chave: `pod${vaga}`,
        titulo: vaga === 'vers' ? 'Versatilidade' : `Poder de ${livro.nome.toLowerCase()}`,
        desc: vaga === 'vers' ? 'Um poder de classe ou o 1º poder de outra trilha' : 'Escolha um dos poderes da classe',
        valor: valor
          ? `${valor}${nome === 'Transcender' && s.par[vaga] ? ` · ${s.par[vaga]}` : ''}${
              nome === 'Treinamento em Perícia' && s.treino[vaga]?.every(Boolean) ? ` · ${s.treino[vaga]!.map((x) => nomePericia(x as PericiaId)).join(' e ')}` : ''
            }`
          : undefined,
        erro: pendenciaVaga(s, vaga),
        abrir: abrir((x) => <PopupPoder key={vaga} s={x} mudar={mudar} fechar={fechar} vaga={vaga} />),
      })
    }
    if (NEX_AUMENTO.includes(n)) out.push({ chave: `aum${n}`, titulo: 'Aumento de atributo', desc: '+1 em um atributo · distribuído no passo 2' })
    if ((NEX_GRAU as readonly number[]).includes(n)) out.push({ chave: `grau${n}`, titulo: 'Grau de treinamento', desc: 'Perícias sobem de grau · no passo 5' })
    if (s.classe === 'ocultista' && n >= 10) {
      const i = niveis(n) - 2
      const id = s.ritNex[i]
      out.push({
        chave: `rit${n}`,
        titulo: 'Ritual',
        desc: `Um ritual de até ${circuloMax(n)}º círculo`,
        valor: id ? nomeRitual(id) : undefined,
        abrir: abrir((x) => <PopupRituais key={i} s={x} mudar={mudar} fechar={fechar} slot={i} />),
      })
    }
    return out
  }

  return (
    <ol className="onb-niveis">
      {NEXS.filter((n) => n > 0 && n <= s.nex).map((n) => (
        <li key={n}>
          <b className="nex">{n}%</b>
          <div className="itens">
            {itens(n).map((it) => (
              <div key={it.chave} className={`item${it.abrir ? '' : ' auto'}${it.valor ? ' feito' : ''}`}>
                <div className="txt">
                  <span className="tit">{it.titulo}</span>
                  <small className={it.valor ? 'valor' : undefined}>{it.valor ?? it.desc}</small>
                  {it.erro && <small className="pend">{it.erro}</small>}
                </div>
                {it.abrir ? (
                  <button type="button" className={`op-btn2${it.valor ? '' : ' pendente'}`} onClick={it.abrir}>
                    {it.valor ? 'Trocar' : 'Escolher'}
                  </button>
                ) : (
                  <span className="op-tag-auto">Automático</span>
                )}
              </div>
            ))}
          </div>
        </li>
      ))}
    </ol>
  )
}
