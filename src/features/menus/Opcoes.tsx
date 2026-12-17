import { useRef, useState } from 'react'
import { PopupCreditos } from '@/components/PopupCreditos'
import { CREDITOS } from '@/data/creditos'
import { CharacterImportError } from '@/lib/characterIO'
import { ehNativo } from '@/lib/plataforma'
import { apagarTudo, aplicarBackup, exportarBackup, lerBackup, useFichas, type BackupLido } from '@/store/fichasStore'
import { mudarOpcao, useOpcoes } from '@/store/opcoesStore'
import { Bandeja } from './Bandeja'
import { VOLTAR } from './icones'

interface Props {
  versao: string
  onVoltar: () => void
  onBandeja: (b: React.ReactNode | null) => void
  avisar: (texto: string) => void
}

type Secao = 'dados' | 'backup' | 'apagar' | 'sobre'
const SECOES: [Secao, string][] = [
  ['dados', 'Dados e animação'],
  ['backup', 'Backup'],
  ['apagar', 'Apagar dados'],
  ['sobre', 'Sobre'],
]

/** Opções (MN-13): dados e animação, backup, apagar dados e sobre. Salvas no aparelho, fora das fichas. */
export function Opcoes({ versao, onVoltar, onBandeja, avisar }: Props) {
  const [secao, setSecao] = useState<Secao>('dados')
  const opcoes = useOpcoes()
  const total = useFichas((s) => s.lista.length)
  const arquivo = useRef<HTMLInputElement>(null)
  const [erroBackup, setErroBackup] = useState<string | null>(null)
  const [creditos, setCreditos] = useState(false)

  async function importar(f: File | undefined) {
    if (!f) return
    setErroBackup(null)
    const texto = await f.text()
    if (arquivo.current) arquivo.current.value = ''
    let lido: BackupLido
    try {
      lido = lerBackup(texto)
    } catch (e) {
      setErroBackup(e instanceof CharacterImportError ? e.message : 'Não foi possível ler o backup.')
      return
    }
    const concluir = async (modo: 'substituir' | 'copia') => {
      onBandeja(null)
      const n = await aplicarBackup(lido, modo)
      avisar(`${n} ${n === 1 ? 'ficha importada' : 'fichas importadas'}`)
    }
    if (!lido.repetidas.length) return void concluir('copia')
    // Fichas com o mesmo id: o jogador escolhe substituir ou criar cópias.
    onBandeja(
      <Bandeja
        titulo="Fichas que já existem"
        onFechar={() => onBandeja(null)}
        acoes={
          <>
            <button className="op-btn2" onClick={() => void concluir('copia')}>
              Criar cópias
            </button>
            <button className="op-btn" onClick={() => void concluir('substituir')}>
              Substituir
            </button>
          </>
        }
      >
        <p className="op-det-desc">
          {lido.repetidas.length === 1 ? 'Esta ficha do backup já existe' : `${lido.repetidas.length} fichas do backup já existem`} neste
          aparelho: <b>{lido.repetidas.map((c) => c.nome).join(', ')}</b>.
        </p>
        <p className="op-det-desc" style={{ color: 'var(--texto-2)' }}>
          Substituir troca a ficha do aparelho pela do arquivo. Criar cópias mantém as duas. As outras fichas do backup entram de qualquer jeito.
        </p>
      </Bandeja>,
    )
  }

  return (
    <section className="view" aria-label="Opções">
      <header className="op-subcab">
        <button className="op-seta" aria-label="Voltar" onClick={onVoltar}>
          {VOLTAR}
        </button>
        <h1>Opções</h1>
      </header>
      <div className="op-opcoes">
        <nav role="tablist" aria-label="Seções">
          {SECOES.map(([id, nome]) => (
            <button
              key={id}
              role="tab"
              aria-selected={secao === id}
              className={id === 'apagar' ? 'perigo' : undefined}
              onClick={() => setSecao(id)}
            >
              {nome}
            </button>
          ))}
        </nav>
        <div className="sec" role="tabpanel">
          {secao === 'dados' && (
            <>
              <h2>Dados e animação</h2>
              <Pref
                titulo="Som dos dados"
                detalhe="Barulho dos dados rolando no tray."
                selo="Em breve"
                ligado={false}
                desativado
                onTrocar={() => mudarOpcao('som', !opcoes.som)}
              />
              <Pref
                titulo="Vibração"
                detalhe="Vibra quando os dados param."
                selo="App nativo"
                ligado={opcoes.vibracao}
                desativado={!ehNativo}
                onTrocar={() => mudarOpcao('vibracao', !opcoes.vibracao)}
              />
              <Pref
                titulo="Pular animação"
                detalhe="Os dados já aparecem parados com o resultado."
                ligado={opcoes.pularAnimacao}
                onTrocar={() => mudarOpcao('pularAnimacao', !opcoes.pularAnimacao)}
              />
              <div className="op-pref">
                <span className="txt">
                  Reduzir movimento<small>Segue o aparelho, ou force ligado/desligado.</small>
                </span>
                <div className="op-seg" role="radiogroup" aria-label="Reduzir movimento">
                  {(
                    [
                      ['auto', 'Aparelho'],
                      ['sim', 'Ligado'],
                      ['nao', 'Desligado'],
                    ] as const
                  ).map(([v, t]) => (
                    <button
                      key={v}
                      type="button"
                      role="radio"
                      aria-checked={opcoes.reduzirMovimento === v}
                      className={opcoes.reduzirMovimento === v ? 'on' : undefined}
                      onClick={() => mudarOpcao('reduzirMovimento', v)}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>
            </>
          )}

          {secao === 'backup' && (
            <>
              <h2>Backup</h2>
              <div className="op-pref">
                <span className="txt">
                  Exportar todas as fichas
                  <small>
                    Um arquivo só com {total === 1 ? 'a ficha' : `as ${total} fichas`}. Fotos e vídeos ficam de fora.
                  </small>
                </span>
                <button
                  className="op-btn2"
                  disabled={total === 0}
                  onClick={() => void exportarBackup().then((n) => avisar(`Backup exportado (${n} ${n === 1 ? 'ficha' : 'fichas'})`))}
                >
                  Exportar
                </button>
              </div>
              <div className="op-pref">
                <span className="txt">
                  Importar backup
                  <small>
                    Adiciona as fichas do arquivo às que já existem, sem apagar nenhuma. Se uma já existir, pergunta se substitui ou cria
                    cópia.
                  </small>
                </span>
                <button className="op-btn2" onClick={() => arquivo.current?.click()}>
                  Importar
                </button>
              </div>
              {erroBackup && (
                <p className="erro" role="alert" style={{ marginTop: 10 }}>
                  {erroBackup}
                </p>
              )}
              <input ref={arquivo} type="file" accept="application/json,.json" hidden onChange={(e) => void importar(e.target.files?.[0])} />
            </>
          )}

          {secao === 'apagar' && (
            <>
              <h2 style={{ color: 'var(--acento-texto)' }}>Apagar dados</h2>
              <div className="lim">
                <p className="op-det-desc">
                  Apaga <b>todas as fichas e mídias</b> deste aparelho ({total} {total === 1 ? 'ficha' : 'fichas'}). Não tem volta: exporte um
                  backup antes.
                </p>
                <div style={{ marginTop: 12 }}>
                  <button
                    className="op-btn"
                    style={{ width: '100%' }}
                    disabled={total === 0}
                    onClick={() => onBandeja(<ApagarTudo total={total} onFechar={() => onBandeja(null)} onApagado={() => {
                          avisar('Todas as fichas foram apagadas')
                          onVoltar()
                        }} />)}
                  >
                    Apagar todas as fichas…
                  </button>
                </div>
              </div>
            </>
          )}

          {secao === 'sobre' && (
            <>
              <h2>Sobre</h2>
              <div className="lim">
                <p className="op-det-desc">
                  <b>Menu OP</b> · versão {versao}
                </p>
                <p className="op-det-desc" style={{ marginTop: 8, color: 'var(--texto-2)' }}>
                  Ficha de agente para celular. As regras vêm do livro <b>Ordem Paranormal RPG v1.3</b> (Jambô · Cellbit).
                </p>
                <p className="op-aviso leve">App feito por fã. Não é oficial nem tem ligação com a Jambô Editora ou com a Ordem Paranormal.</p>
                <p className="op-det-desc" style={{ marginTop: 12, color: 'var(--texto-2)' }}>
                  Desenvolvimento: <b style={{ color: 'var(--pe)' }}>{desenvolvedor}</b>
                </p>
                <button className="op-btn2" style={{ marginTop: 12 }} onClick={() => setCreditos(true)}>
                  Créditos e agradecimentos
                </button>
              </div>
            </>
          )}
        </div>
      </div>
      {creditos && <PopupCreditos onFechar={() => setCreditos(false)} />}
    </section>
  )
}

/** Nome de quem desenvolveu o app, tirado dos créditos. */
const desenvolvedor =
  CREDITOS[0]?.linhas
    .find((l) => l.startsWith('Desenvolvimento'))
    ?.match(/\*\*(.+?)\*\*/)?.[1] ?? 'Gabriel Fidelles'

function Pref({
  titulo,
  detalhe,
  selo,
  ligado,
  desativado,
  onTrocar,
}: {
  titulo: string
  detalhe: string
  selo?: string
  ligado: boolean
  desativado?: boolean
  onTrocar: () => void
}) {
  return (
    <div className="op-pref">
      <span className="txt">
        {titulo}
        {selo && <em>{selo}</em>}
        <small>{detalhe}</small>
      </span>
      <button className="op-switch" role="switch" aria-checked={ligado} aria-label={titulo} disabled={desativado} onClick={onTrocar} />
    </div>
  )
}

/**
 * Confirmação forte de "Apagar dados": digitar APAGAR e tocar, ou segurar o botão por 2 s
 * (o botão enche de claro enquanto segura).
 */
function ApagarTudo({ total, onFechar, onApagado }: { total: number; onFechar: () => void; onApagado: () => void }) {
  const [texto, setTexto] = useState('')
  const [segurando, setSegurando] = useState(false)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const ok = texto.trim().toUpperCase() === 'APAGAR'

  const apagar = () => {
    clearTimeout(timer.current)
    onFechar()
    void apagarTudo().then(onApagado)
  }
  const soltar = () => {
    clearTimeout(timer.current)
    setSegurando(false)
  }

  return (
    <Bandeja
      titulo="Apagar todos os dados"
      onFechar={onFechar}
      acoes={
        <>
          <button className="op-btn2" onClick={onFechar}>
            Cancelar
          </button>
          <button
            className={`op-btn op-segurar${segurando ? ' segurando' : ''}`}
            onClick={() => ok && apagar()}
            onPointerDown={() => {
              if (ok) return
              setSegurando(true)
              timer.current = setTimeout(apagar, 2000)
            }}
            onPointerUp={soltar}
            onPointerLeave={soltar}
            onPointerCancel={soltar}
            onContextMenu={(e) => e.preventDefault()}
          >
            <i />
            Apagar tudo
          </button>
        </>
      }
    >
      <p className="op-det-desc">
        Isso apaga {total === 1 ? 'a ficha' : <b>as {total} fichas</b>}, retratos e fotos de itens deste aparelho.
      </p>
      <label className="campo">
        Digite APAGAR para confirmar
        <input
          className="op-campo-apagar"
          autoComplete="off"
          autoCapitalize="characters"
          spellCheck={false}
          value={texto}
          onChange={(e) => setTexto(e.target.value)}
        />
      </label>
      <p className="op-maquina">ou segure o botão por 2 segundos.</p>
    </Bandeja>
  )
}
