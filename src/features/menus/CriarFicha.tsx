import { useRef } from 'react'
import { converterCaixinha, pareceCaixinha, type ResumoCaixinha } from '@/lib/caixinhaQuantica'
import { CharacterImportError, parseCharacterJson } from '@/lib/characterIO'
import { criarFicha } from '@/store/fichasStore'
import type { Character } from '@/types/character'
// Ficha de teste que vem com o app (T-08): Criar ficha → Importar JSON → Ficha de teste.
import fichaTeste from '../../../examples/arthur-cervero.json?raw'
import { Bandeja } from './Bandeja'
import { IC_IMPORTAR, IC_ZERO, SETA, VOLTAR } from './icones'

interface Props {
  onVoltar: () => void
  /** "Começar do zero" está desabilitado ("Em breve"); fica para quando o passo a passo voltar. */
  onComecarDoZero?: () => void
  /** Abre (ou fecha, com `null`) uma bandeja sobre o véu da tela de menus. */
  onBandeja: (b: React.ReactNode | null) => void
}

type Origem = 'arquivo' | 'caixinha'

/**
 * Criar ficha (MN-11): "Começar do zero" (por enquanto desabilitado, "Em breve") ou "Importar JSON",
 * que abre uma bandeja com as opções: arquivo do Menu OP, ficha da Caixinha Quântica (MN-15) ou a
 * ficha de teste. Importar sempre cria uma
 * ficha nova (id novo) e abre direto; arquivo inválido mostra o erro e não cria nada.
 */
export function CriarFicha({ onVoltar, onBandeja }: Props) {
  const input = useRef<HTMLInputElement>(null)
  const origem = useRef<Origem>('arquivo')

  function escolher(o: Origem) {
    origem.current = o
    input.current?.click()
  }

  /** Abre (ou redesenha, com o erro da última tentativa) a bandeja de importação. */
  function abrirImportar(erro: string | null = null) {
    onBandeja(
      <BandejaImportar
        erro={erro}
        onEscolher={escolher}
        onTeste={() => void abrir(parseCharacterJson(fichaTeste))}
        onFechar={() => onBandeja(null)}
      />,
    )
  }

  async function lerArquivo(arquivo: File | undefined) {
    if (!arquivo) return
    const texto = await arquivo.text()
    if (input.current) input.current.value = ''
    try {
      if (origem.current === 'caixinha') {
        const { character, resumo } = converterCaixinha(texto)
        onBandeja(<ResumoImportacao resumo={resumo} onCancelar={() => abrirImportar()} onAbrir={() => abrir(character)} />)
        return
      }
      await abrir(parseCharacterJson(texto))
    } catch (e) {
      let msg = e instanceof CharacterImportError ? e.message : 'Não foi possível importar a ficha.'
      // Arquivo da Caixinha Quântica escolhido em "Escolher arquivo": aponta a opção certa.
      if (origem.current === 'arquivo') {
        try {
          if (pareceCaixinha(JSON.parse(texto))) msg = 'Este arquivo é da Caixinha Quântica: use a opção "Caixinha Quântica".'
        } catch {
          // JSON inválido: fica a mensagem original
        }
      }
      abrirImportar(msg)
    }
  }

  async function abrir(c: Character) {
    onBandeja(null)
    await criarFicha(c)
  }

  return (
    <section className="view" aria-label="Criar ficha">
      <header className="op-subcab">
        <button className="op-seta" aria-label="Voltar" onClick={onVoltar}>
          {VOLTAR}
        </button>
        <h1>Criar ficha</h1>
      </header>
      <div className="criar">
        <button className="op-escolha zero" disabled aria-disabled="true">
          {IC_ZERO}
          <h3>
            Começar do zero <em className="op-embreve">Em breve</em>
          </h3>
          <p>Monte o agente passo a passo: origem, classe, atributos, perícias e trilha.</p>
        </button>
        <button className="op-escolha" aria-haspopup="dialog" onClick={() => abrirImportar()}>
          {IC_IMPORTAR}
          <h3>Importar JSON</h3>
          <p>Traga uma ficha pronta e pule o passo a passo.</p>
        </button>
      </div>
      <input
        ref={input}
        type="file"
        accept="application/json,.json"
        hidden
        onChange={(e) => void lerArquivo(e.target.files?.[0])}
      />
    </section>
  )
}

/** Bandeja "Importar JSON": de onde vem a ficha. O erro da última tentativa aparece embaixo. */
function BandejaImportar({
  erro,
  onEscolher,
  onTeste,
  onFechar,
}: {
  erro: string | null
  onEscolher: (o: Origem) => void
  onTeste: () => void
  onFechar: () => void
}) {
  return (
    <Bandeja titulo="Importar JSON" onFechar={onFechar}>
      <div className="imp">
        <button className="op-opc" onClick={() => onEscolher('arquivo')}>
          {SETA}
          <span className="t">
            Escolher arquivo<small>JSON exportado pelo Menu OP</small>
          </span>
          <span />
        </button>
        <button className="op-opc" onClick={() => onEscolher('caixinha')}>
          {SETA}
          <span className="t">
            Caixinha Quântica<small>Importe a ficha do site para cá via JSON</small>
          </span>
          <span />
        </button>
        <button className="op-opc" onClick={onTeste}>
          {SETA}
          <span className="t">
            Ficha de teste<small>Apenas para testes de desenvolvedor</small>
          </span>
          <span />
        </button>
        {erro && (
          <p className="erro" role="alert">
            <b>Arquivo inválido.</b> {erro} Nada foi criado.
          </p>
        )}
      </div>
    </Bandeja>
  )
}

/** Resumo da importação da Caixinha Quântica: o que veio, o que foi para as notas e o que ficou de fora. */
function ResumoImportacao({ resumo, onCancelar, onAbrir }: { resumo: ResumoCaixinha; onCancelar: () => void; onAbrir: () => void }) {
  const r = resumo.recursos
  return (
    <Bandeja
      titulo="Importado da Caixinha Quântica"
      onFechar={onCancelar}
      acoes={
        <>
          <button className="op-btn2" onClick={onCancelar}>
            Cancelar
          </button>
          <button className="op-btn" onClick={onAbrir}>
            Abrir ficha
          </button>
        </>
      }
    >
      <div className="total">
        <b>{resumo.nome}</b>
        <span>{[resumo.classe, `NEX ${resumo.nex}%`].filter(Boolean).join(' · ')}</span>
      </div>
      <ul className="op-resumo">
        {(resumo.origem || resumo.trilha) && (
          <li>
            <span>
              {resumo.origem && (
                <>
                  <b>Origem</b> {resumo.origem}
                </>
              )}
              {resumo.origem && resumo.trilha && ' · '}
              {resumo.trilha && (
                <>
                  <b>Trilha</b> {resumo.trilha}
                </>
              )}
            </span>
          </li>
        )}
        <li>
          <span>
            <b>Atributos</b> e <b>{resumo.periciasTreinadas} perícias</b> (5/10/15 → treinado, veterano, expert)
          </span>
        </li>
        <li>
          <span>
            <b>PV</b> {r.pv.atual}/{r.pv.max} · <b>PE</b> {r.pe.atual}/{r.pe.max} · <b>SAN</b> {r.san.atual}/{r.san.max}
            {resumo.classe ? ' (máximos calculados pela classe)' : ''}
          </span>
        </li>
        {resumo.comoTexto.map((t) => (
          <li key={t} className="aviso">
            <span>
              {t} não está no livro: guardada como texto
            </span>
          </li>
        ))}
        {resumo.periciasNaoReconhecidas.length > 0 && (
          <li className="aviso">
            <span>
              {resumo.periciasNaoReconhecidas.length > 1 ? 'Perícias não reconhecidas' : 'Perícia não reconhecida'}:{' '}
              <b>{resumo.periciasNaoReconhecidas.join(', ')}</b>
            </span>
          </li>
        )}
        {resumo.nasNotas.length > 0 && (
          <li className="aviso">
            <span>
              {resumo.nasNotas.join(' e ')} {resumo.nasNotas.length > 1 ? 'foram' : 'foi'} para as <b>notas</b>
            </span>
          </li>
        )}
        <li className="fora">
          <span>
            <b>Inventário e rituais não foram importados</b> (podem ser homebrew)
          </span>
        </li>
      </ul>
    </Bandeja>
  )
}
