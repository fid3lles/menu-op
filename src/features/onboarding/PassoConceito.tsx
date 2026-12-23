import { useRef, useState, type KeyboardEvent } from 'react'
import { useRolagem } from '@/features/dice/rolagem'
import { useFaixaLateral } from '@/lib/useFaixaLateral'
import { D20, MOLDURA_RETRATO } from '@/features/sheet/arte'
import { adicionaisNex, mudarNex } from './regras'
import type { PropsPasso, Retrato } from './TelaOnboarding'

interface Props extends PropsPasso {
  retrato: Retrato | null
  onRetrato: (r: Retrato | null) => void
  /** Anima a dica do slider de NEX (só na primeira vez que o passo aparece). */
  animarNex?: boolean
}

/** Retrato vazio: câmera (SVG Repo, "camera"). */
const CAMERA = (
  <svg viewBox="258 467 32 28" aria-hidden="true">
    <path d="M286 471h-3l-1-2c-.589-1.163-.896-2-2-2h-12c-1.104 0-1.47.954-2 2l-1 2h-3c-2.209 0-4 1.791-4 4v16c0 2.209 1.791 4 4 4h24c2.209 0 4-1.791 4-4v-16c0-2.209-1.791-4-4-4zm-12 20c-4.418 0-8-3.582-8-8s3.582-8 8-8 8 3.582 8 8-3.582 8-8 8zm0-14c-3.313 0-6 2.687-6 6s2.687 6 6 6 6-2.687 6-6-2.687-6-6-6z" />
  </svg>
)

/** O slider vai de 0 a 100 de 5 em 5; o último passo é o NEX 99% (o máximo do livro). */
const nexDoSlider = (v: number) => (v >= 100 ? 99 : v)
const sliderDoNex = (nex: number) => (nex >= 99 ? 100 : nex)

/** Passo 1 · Conceito: nome, jogador, NEX inicial, conceito, retrato e a Descrição opcional. */
export function PassoConceito({ s, mudar, retrato, onRetrato, animarNex = true }: Props) {
  const d = s.desc
  // Só a coluna dos campos rola, com o fade em cima/embaixo dela.
  const { faixa, medir, classe } = useFaixaLateral('y')
  // O losango do slider balança uma vez para os lados (só na primeira visita), mostrando que arrasta.
  const [mexeuNex, setMexeuNex] = useState(!animarNex)

  // Idade: 2d6+15 rolado no dice tray.
  function sortearIdade() {
    useRolagem.getState().rolar({
      titulo: 'Idade',
      dados: [6, 6],
      tema: 'teste',
      resolver: (v) => ({
        total: v[0] + v[1] + 15,
        dados: v.map((valor) => ({ valor, lados: 6 as const, estado: 'somado' as const })),
        soma: `${v[0]} + ${v[1]} + 15`,
        rotuloTotal: 'anos',
      }),
      aoResolver: (r) => mudar((x) => void (x.desc.idade = String(r.total))),
    })
  }

  return (
    <div className="onb-conceito">
      <div className="lado-retrato">
        <SeletorRetrato retrato={retrato} onRetrato={onRetrato} />
        {/* Nome digitado embaixo do retrato, em uma linha só (reticências se não couber). */}
        {s.nome.trim() && (
          <p className="op-det-nome nome-retrato" title={s.nome.trim()}>
            {s.nome.trim()}
          </p>
        )}
      </div>
      <div className={`campos ${classe}`} ref={faixa} onScroll={medir} onClick={() => requestAnimationFrame(medir)}>
        <div className="linha-2">
          <label className="op-campo2">
            <span>Nome do personagem *</span>
            <input
              value={s.nome}
              placeholder="Ex.: Arthur Cervero"
              maxLength={60}
              onChange={(e) => mudar((x) => void (x.nome = e.target.value))}
            />
          </label>
          <label className="op-campo2">
            <span>Nome do jogador *</span>
            <input value={s.jogador} placeholder="Ex.: João da Silva" maxLength={40} onChange={(e) => mudar((x) => void (x.jogador = e.target.value))} />
          </label>
        </div>

        <div className="op-campo2">
          <span className="rot-nex">
            NEX inicial *
          </span>
          <div className="onb-nex">
            <b className="valor">{s.nex}%</b>
            <div className="trilho">
              <input
                type="range"
                min={0}
                max={100}
                step={5}
                value={sliderDoNex(s.nex)}
                aria-label="NEX inicial"
                aria-valuetext={`${s.nex}%`}
                className={mexeuNex ? undefined : 'dica'}
                onPointerDown={() => setMexeuNex(true)}
                onKeyDown={() => setMexeuNex(true)}
                style={{ ['--p' as string]: `${sliderDoNex(s.nex)}%` }}
                onChange={(e) => {
                  setMexeuNex(true)
                  mudar((x) => mudarNex(x, nexDoSlider(Number(e.target.value))))
                }}
              />
              <div className="marcas" aria-hidden="true">
                {[0, 25, 50, 75, 100].map((m) => (
                  <span key={m}>{m === 100 ? '99%' : `${m}%`}</span>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="op-aviso leve dica-nex" role="status">
          {s.nex === 0 ? (
            <span>
              <b className="papel">NEX 0% · regra opcional:</b> pessoa comum, sem treinamento da Ordem. Classe{' '}
              <b className="branco">Mundano</b>, 3 pontos de atributo. Histórias mais de investigação e terror.
            </span>
          ) : (
            <span>
              <b className="papel">NEX {s.nex}%:</b> {adicionaisNex(s.nex).join(' · ')}.
              {s.nex > 5 && ' As escolhas de progressão aparecem nos próximos passos.'}
            </span>
          )}
        </div>

        <label className="op-campo2">
          <span>Conceito em uma frase</span>
          <input
            value={s.conceito}
            placeholder="Ex.: Ex-policial que viu algo que não devia"
            maxLength={140}
            onChange={(e) => mudar((x) => void (x.conceito = e.target.value))}
          />
        </label>

        <details className="op-desc">
          <summary>Descrição (opcional)</summary>
          <div className="linha-idade">
            <label className="op-campo2">
              <span>Idade</span>
              <span className="idade">
                <input
                  value={d.idade}
                  inputMode="numeric"
                  maxLength={3}
                  onChange={(e) => mudar((x) => void (x.desc.idade = e.target.value.replace(/\D/g, '')))}
                />
                <button type="button" className="dado" aria-label="Sortear idade (2d6+15)" title="Sortear idade (2d6+15)" onClick={sortearIdade}>
                  <svg viewBox="0 0 24 24" aria-hidden="true" dangerouslySetInnerHTML={{ __html: D20 }} />
                </button>
              </span>
            </label>
            <label className="op-campo2">
              <span>Aparência</span>
              <input value={d.aparencia} placeholder="Uma frase marcante" onChange={(e) => mudar((x) => void (x.desc.aparencia = e.target.value))} />
            </label>
          </div>
          <div className="op-campo2">
            <span>Personalidade · até 3 traços (um em conflito)</span>
            <div className="tracos">
              {d.personalidade.map((p, i) => (
                <input
                  key={i}
                  value={p}
                  placeholder={`Traço ${i + 1}`}
                  aria-label={`Traço de personalidade ${i + 1}`}
                  onChange={(e) => mudar((x) => void (x.desc.personalidade[i] = e.target.value))}
                />
              ))}
            </div>
          </div>
          <div className="linha-2 iguais">
            <label className="op-campo2">
              <span>Histórico</span>
              <textarea value={d.historico} placeholder="Um evento bom e um ruim" onChange={(e) => mudar((x) => void (x.desc.historico = e.target.value))} />
            </label>
            <label className="op-campo2">
              <span>Objetivo</span>
              <textarea value={d.objetivo} onChange={(e) => mudar((x) => void (x.desc.objetivo = e.target.value))} />
            </label>
          </div>
        </details>
      </div>
    </div>
  )
}

/** Mesmo seletor do Retrato da ficha: foto ou vídeo 3×4 com a moldura de runas. */
export function SeletorRetrato({ retrato, onRetrato }: { retrato: Retrato | null; onRetrato?: (r: Retrato | null) => void }) {
  const input = useRef<HTMLInputElement>(null)
  const teclado = (e: KeyboardEvent) => {
    if (!onRetrato) return
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      input.current?.click()
    }
  }
  const conteudo = (
    <>
      {retrato ? (
        retrato.video ? (
          <video key={retrato.url} src={retrato.url} autoPlay muted loop playsInline aria-label="Retrato do agente" />
        ) : (
          <img src={retrato.url} alt="Retrato do agente" />
        )
      ) : (
        <span className="vazio-onb">{CAMERA}</span>
      )}
      <svg className="moldura" aria-hidden="true" viewBox="0 0 240 320" preserveAspectRatio="none" dangerouslySetInnerHTML={{ __html: MOLDURA_RETRATO }} />
    </>
  )
  if (!onRetrato) return <span className="op-retrato">{conteudo}</span>
  return (
    <label className="op-retrato" tabIndex={0} title="Escolher foto ou vídeo 3×4" onKeyDown={teclado}>
      {conteudo}
      <input
        ref={input}
        type="file"
        accept="image/*,video/*"
        hidden
        onChange={(e) => {
          const f = e.target.files?.[0]
          if (f) onRetrato({ arquivo: f, url: URL.createObjectURL(f), video: f.type.startsWith('video/') })
          e.target.value = ''
        }}
      />
    </label>
  )
}
