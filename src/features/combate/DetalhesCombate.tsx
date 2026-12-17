import type { CSSProperties, ReactNode } from 'react'
import { useFaixaLateral } from '@/lib/useFaixaLateral'
import pistola from '@/assets/vazio-pistola.png'
import { DetalhesVazio, PainelDetalhes } from '@/components/PainelDetalhes'
import { ALCANCES } from '@/data/itens'
import { ELEMENTOS_RITUAL, simboloDe } from '@/data/rituais'
import type { Character } from '@/types/character'
import { custoBase, type FormaAtaque, type Modificador, type NomeForma } from './formas'
import {
  contaDoTeste,
  custoModificadores,
  dtDe,
  parametrosDeDano,
  resistenciaDe,
  testeDeAtaque,
  textoDoDano,
  criticoDe,
  formaDoMod,
  modAtivo,
  type OpcoesAtaque,
} from './rolagens'

interface Props {
  forma: FormaAtaque | null
  character: Character
  pe: number
  limite: number
  op: OpcoesAtaque
  mods: Modificador[]
  onOpcoes: (op: OpcoesAtaque) => void
  onRolar: (tipo: 'ataque' | 'dano' | 'critico' | 'conjurar') => void
}

/** d20 sólido dos botões de rolar da tela (SVG Repo, "dice d20"). */
const D20_CHEIO = (
  <svg className="cheio" viewBox="-16 0 512 512" aria-hidden="true">
    <path d="M106.75 215.06L1.2 370.95c-3.08 5 .1 11.5 5.93 12.14l208.26 22.07-108.64-190.1zM7.41 315.43L82.7 193.08 6.06 147.1c-2.67-1.6-6.06.32-6.06 3.43v162.81c0 4.03 5.29 5.53 7.41 2.09zM18.25 423.6l194.4 87.66c5.3 2.45 11.35-1.43 11.35-7.26v-65.67l-203.55-22.3c-4.45-.5-6.23 5.59-2.2 7.57zm81.22-257.78L179.4 22.88c4.34-7.06-3.59-15.25-10.78-11.14L17.81 110.35c-2.47 1.62-2.39 5.26.13 6.78l81.53 48.69zM240 176h109.21L253.63 7.62C250.5 2.54 245.25 0 240 0s-10.5 2.54-13.63 7.62L130.79 176H240zm233.94-28.9l-76.64 45.99 75.29 122.35c2.11 3.44 7.41 1.94 7.41-2.1V150.53c0-3.11-3.39-5.03-6.06-3.43zm-93.41 18.72l81.53-48.7c2.53-1.52 2.6-5.16.13-6.78l-150.81-98.6c-7.19-4.11-15.12 4.08-10.78 11.14l79.93 142.94zm79.02 250.21L256 438.32v65.67c0 5.84 6.05 9.71 11.35 7.26l194.4-87.66c4.03-1.97 2.25-8.06-2.2-7.56zm-86.3-200.97l-108.63 190.1 208.26-22.07c5.83-.65 9.01-7.14 5.93-12.14L373.25 215.06zM240 208H139.57L240 383.75 340.43 208H240z" />
  </svg>
)

const FONTE: Record<FormaAtaque['tipo'], string> = { arma: 'Arma', ritual: 'Ritual', habilidade: 'Habilidade', outro: 'Item' }
const NOME_FORMA: Record<NomeForma, string> = { normal: 'Normal', discente: 'Discente', verdadeiro: 'Verdadeiro' }

function Celula({ rotulo, valor, className, inteira }: { rotulo: string; valor?: string | null; className?: string; inteira?: boolean }) {
  return (
    <div className={className} style={inteira ? { gridColumn: '1 / -1' } : undefined}>
      <b>{rotulo}</b>
      {valor ? <span>{valor}</span> : <span className="nada">—</span>}
    </div>
  )
}

function Alternador({ rotulo, efeito, ligado, pe, fixo, onTrocar, children }: { rotulo: string; efeito: string; ligado: boolean; pe?: number; fixo?: boolean; onTrocar?: () => void; children?: ReactNode }) {
  return (
    <div className={`op-mod${fixo ? ' fixo' : ''}`}>
      <button className="op-switch" role="switch" aria-checked={ligado} aria-label={rotulo} disabled={fixo} onClick={onTrocar} />
      <span className="txt">
        {rotulo}
        <small>{efeito}</small>
      </span>
      <span className="pe">{fixo ? 'Sempre ativo' : pe ? `${pe} PE` : ''}</span>
      {children}
    </div>
  )
}

function Segmento<T extends string>({ opcoes, valor, onEscolher, rotulo }: { opcoes: { v: T; texto: string; bloqueio?: string }[]; valor: T; onEscolher: (v: T) => void; rotulo: string }) {
  return (
    <div className="op-seg" role="radiogroup" aria-label={rotulo}>
      {opcoes.map((o) => (
        <button
          key={o.v}
          type="button"
          role="radio"
          aria-checked={o.v === valor}
          className={o.v === valor ? 'on' : undefined}
          disabled={!!o.bloqueio}
          title={o.bloqueio}
          onClick={() => onEscolher(o.v)}
        >
          {o.texto}
        </button>
      ))}
    </div>
  )
}

/**
 * Rodapé da arma: "Rolar:" fixo à esquerda e os botões Acerto · Dano · Crítico numa faixa com
 * rolagem lateral (telas pequenas), com fade nas pontas do lado em que ainda há o que rolar.
 */
function AcoesArma({ bloqueado, onRolar }: { bloqueado: boolean; onRolar: Props['onRolar'] }) {
  const { faixa, medir, classe } = useFaixaLateral()
  return (
    <>
      <span className="rotulo">Rolar:</span>
      <div className={classe} ref={faixa} onScroll={medir}>
        <button className="op-btn" disabled={bloqueado} onClick={() => onRolar('ataque')} aria-label="Rolar acerto">
          {D20_CHEIO}
          Acerto
        </button>
        <button className="op-btn2" disabled={bloqueado} onClick={() => onRolar('dano')} aria-label="Rolar dano">
          Dano
        </button>
        <button className="op-btn2" disabled={bloqueado} onClick={() => onRolar('critico')} aria-label="Rolar crítico">
          Crítico
        </button>
      </div>
    </>
  )
}

/** Painel "Ataque selecionado" (TELA-COMBATE 5): resumo, opções, modificadores, avisos e botões. */
export function DetalhesCombate({ forma: f, character: c, pe, limite, op, mods, onOpcoes, onRolar }: Props) {
  if (!f)
    return (
      <DetalhesVazio
        className="rit cb"
        texto="Escolha uma forma de ataque."
        figura={<i className="vazio-foto" style={{ '--img': `url("${pistola}")` } as CSSProperties} aria-hidden="true" />}
      />
    )

  const set = (parcial: Partial<OpcoesAtaque>) => onOpcoes({ ...op, ...parcial })
  const modsDaForma = mods
  const custo = custoBase(f, op.forma)
  const custoMods = custoModificadores(op, modsDaForma, 'tudo')
  const total = custo + custoMods
  const falta = total > pe
  const ritual = f.tipo === 'ritual' ? f : null
  const opcaoRitual = ritual ? (ritual.formas[op.forma] ?? ritual.formas.normal) : undefined
  const acimaDoMaximo = !!ritual && custo > limite
  const bloqueado = falta || acimaDoMaximo || !!opcaoRitual?.bloqueio
  const cura = (f.tipo === 'ritual' || f.tipo === 'habilidade') && f.cura
  const dano = parametrosDeDano(c, f, op, modsDaForma)
  const tipoDano = f.tipo === 'ritual' ? opcaoRitual?.tipo : f.tipo === 'arma' ? f.tipoDano : f.tipoDano
  const dt = dtDe(c, f)
  const resist = resistenciaDe(f)
  const teste = f.tipo === 'arma' ? testeDeAtaque(c, f, op, modsDaForma) : null
  const crit = f.tipo === 'arma' ? criticoDe(f, modsDaForma, op) : null

  // Ficha técnica de ritual, habilidade e item: a primeira linha tem quantas colunas houver (1 a 3),
  // para não sobrar célula vazia quando o item só tem DT, por exemplo.
  const celulas: { rotulo: string; valor?: string | null; className?: string }[] = []
  if (f.tipo !== 'arma') {
    if (ritual || custo > 0) celulas.push({ rotulo: 'Custo', valor: custo ? `${custo} PE` : null, className: 'destaque custo' })
    if (dt) celulas.push({ rotulo: 'DT de resistência', valor: `DT ${dt}`, className: 'destaque' })
    if (ritual) celulas.push({ rotulo: 'Alcance', valor: ritual.ritual.alcance })
    if (ritual && !dt) celulas.push({ rotulo: 'Alvo', valor: ritual.ritual.alvoArea })
    if (!ritual && tipoDano) celulas.push({ rotulo: 'Tipo de dano', valor: tipoDano })
  }
  const colunasFicha = f.tipo === 'arma' ? 0 : Math.min(3, Math.max(1, celulas.length))

  const fonte = cura ? `${FONTE[f.tipo]} · Cura` : FONTE[f.tipo]

  const acoes = (
    <div className={`op-acoes-rolar${f.tipo === 'arma' ? ' arma op-rolar' : ''}`}>
      {f.tipo === 'arma' ? (
        <AcoesArma bloqueado={bloqueado} onRolar={onRolar} />
      ) : f.tipo === 'ritual' ? (
        <button className="op-btn" disabled={bloqueado} onClick={() => onRolar('conjurar')}>
          {D20_CHEIO}
          {falta ? 'PE insuficiente' : `Conjurar · ${custo} PE`}
        </button>
      ) : (
        <button className="op-btn" disabled={bloqueado} onClick={() => onRolar('dano')}>
          {D20_CHEIO}
          {falta ? 'PE insuficiente' : `${cura ? 'Rolar cura' : 'Rolar dano'}${total ? ` · ${total} PE` : ''}`}
        </button>
      )}
    </div>
  )

  return (
    <PainelDetalhes
      chave={f.id}
      className={`rit cb${f.elemento ? ` op-el-${f.elemento}` : ''}`}
      acoes={acoes}
      fundo={f.elemento && <i className="marca" style={{ '--img': `url("${simboloDe(f.elemento)}")` } as CSSProperties} aria-hidden="true" />}
      topo={
        <>
          <h3 className={`op-det-nome${f.nome.length > 22 ? ' longo' : ''}`}>{f.nome}</h3>
          <div className="op-det-meta">
            <span>{fonte}</span>
            {f.elemento && <span className="op-etq-el">{ELEMENTOS_RITUAL[f.elemento]}</span>}
            {ritual && <span>{ritual.circulo}º círculo</span>}
          </div>
          <p className="op-conta">
            {teste && (
              <>
                Ataque: <b>{teste.nomePericia}</b> · {contaDoTeste(teste)}
                <br />
              </>
            )}
            {cura ? 'Cura' : 'Dano'}: <b>{textoDoDano(dano)}{cura ? ' PV' : ''}</b>
            {tipoDano ? ` ${tipoDano}` : ''}
          </p>
        </>
      }
    >
      <div className="op-det-sec">
        <div className="op-ficha" style={colunasFicha ? { gridTemplateColumns: `repeat(${colunasFicha}, minmax(0, 1fr))` } : undefined}>
          {f.tipo === 'arma' ? (
            <>
              <Celula rotulo="Crítico" valor={`${crit!.margem}/x${crit!.mult}`} className="destaque" />
              <Celula rotulo="Alcance" valor={f.alcance ? ALCANCES[f.alcance] : f.tipoArma === 'corpo_a_corpo' ? 'Corpo a corpo' : null} />
              <Celula rotulo="Tipo de dano" valor={f.tipoDano} />
            </>
          ) : (
            <>
              {celulas.map((x) => (
                <Celula key={x.rotulo} {...x} />
              ))}
              {resist && <Celula rotulo="Resistência" valor={resist} inteira />}
            </>
          )}
        </div>
      </div>

      {f.tipo === 'arma' && !f.proficiente && (
        <div className="op-det-sec">
          <div className="op-aviso">
            <span>
              <b>Sem proficiência:</b> −2d20 no ataque.
            </span>
          </div>
        </div>
      )}
      {f.tipo === 'arma' && f.melhorias.length > 0 && (
        <div className="op-det-sec">
          <div className="op-aviso leve">Melhorias aplicadas: {f.melhorias.join(', ')}.</div>
        </div>
      )}

      {ritual && (
        <div className="op-det-sec">
          <h4>Forma</h4>
          <Segmento
            rotulo="Forma do ritual"
            valor={op.forma}
            onEscolher={(forma) => set({ forma })}
            opcoes={(['normal', 'discente', 'verdadeiro'] as const)
              .filter((k) => ritual.formas[k] || (k === 'discente' ? ritual.ritual.discente : k === 'verdadeiro' ? ritual.ritual.verdadeiro : false))
              .map((k) => {
                const o = ritual.formas[k]
                const extra = k === 'normal' ? 0 : (ritual.ritual[k]?.peExtra ?? 0)
                return { v: k, texto: `${NOME_FORMA[k]}${extra ? ` +${extra}` : ''}`, bloqueio: !o ? 'Sem dano nesta forma' : o.bloqueio }
              })}
          />
          {opcaoRitual?.nota && <p className="op-conta">{opcaoRitual.nota}</p>}
        </div>
      )}

      {f.tipo === 'arma' && (f.automatica || (f.desarmado && !f.letalPadrao) || f.danoSecundario || f.agil) && (
        <div className="op-det-sec">
          <h4>Opções da arma</h4>
          {f.automatica && (
            <Alternador rotulo="Rajada" efeito="−1d20 no ataque, +1 dado de dano" ligado={op.rajada} onTrocar={() => set({ rajada: !op.rajada })} />
          )}
          {f.desarmado && !f.letalPadrao && (
            <Alternador rotulo="Dano letal" efeito="−5 no ataque" ligado={op.letal} onTrocar={() => set({ letal: !op.letal })} />
          )}
          {f.danoSecundario && (
            <Segmento
              rotulo="Empunhadura"
              valor={op.duasMaos ? 'duas' : 'uma'}
              onEscolher={(v) => set({ duasMaos: v === 'duas' })}
              opcoes={[
                { v: 'uma', texto: `Uma mão · ${f.dano}` },
                { v: 'duas', texto: `Duas mãos · ${f.danoSecundario}` },
              ]}
            />
          )}
          {f.agil && <div className="op-aviso leve">Arma ágil: usa Agilidade no ataque e no dano.</div>}
        </div>
      )}

      {modsDaForma.length > 0 && (
        <div className="op-det-sec op-customizar">
          <h4>Customizar</h4>
          {modsDaForma.map((m) => {
            const ligado = modAtivo(m, op)
            const formas = m.formas ? (['normal', 'discente', 'verdadeiro'] as const).filter((k) => m.formas![k]) : []
            const efeito = m.formas ? m.formas[formaDoMod(m, op)]!.efeito : m.efeito
            return (
              <Alternador
                key={m.id}
                rotulo={m.nome}
                efeito={`${m.fonte} · ${efeito}`}
                pe={m.pe}
                fixo={m.passivo}
                ligado={ligado}
                onTrocar={() => set({ mods: { ...op.mods, [m.id]: !op.mods[m.id] } })}
              >
                {m.especial !== undefined && ligado && (
                  <Segmento
                    rotulo="Onde entra o Ataque Especial"
                    valor={op.especialNo}
                    onEscolher={(especialNo) => set({ especialNo })}
                    opcoes={[
                      { v: 'ataque', texto: 'No ataque' },
                      { v: 'dano', texto: 'No dano' },
                    ]}
                  />
                )}
                {ligado && formas.length > 1 && (
                  <Segmento
                    rotulo={`Forma de ${m.nome}`}
                    valor={formaDoMod(m, op)}
                    onEscolher={(v) => set({ modForma: { ...op.modForma, [m.id]: v } })}
                    opcoes={formas.map((k) => ({ v: k, texto: NOME_FORMA[k], bloqueio: m.formas![k]!.bloqueio }))}
                  />
                )}
              </Alternador>
            )
          })}
        </div>
      )}

      {acimaDoMaximo && (
        <div className="op-det-sec">
          <div className="op-aviso">
            <span>
              <b>Acima do limite:</b> uma conjuração gasta no máximo {limite} PE no seu NEX.
            </span>
          </div>
        </div>
      )}
      {!ritual && total > limite && (
        <div className="op-det-sec">
          <div className="op-aviso">
            <span>
              <b>Acima do limite:</b> {total} PE passa do limite de {limite} PE por turno.
            </span>
          </div>
        </div>
      )}
      {falta && (
        <div className="op-det-sec">
          <div className="op-aviso">
            <span>
              <b>PE insuficiente:</b> precisa de {total} PE, você tem {pe}.
            </span>
          </div>
        </div>
      )}

      {ritual && (
        <div className="op-det-sec">
          <h4>Custo do Paranormal</h4>
          {ritual.elemento === 'medo' ? (
            <p className="op-custo-par">
              Ritual de Medo: sem teste. Perde <b>{custo} SAN</b> e <b>{{ normal: 1, discente: 2, verdadeiro: 3 }[op.forma]} SAN permanente</b>.
            </p>
          ) : (
            <p className="op-custo-par">
              Ocultismo <b>DT {20 + custo}</b>. Falha: perde {custo} SAN; falha por 5 ou mais: também 1 SAN permanente.
            </p>
          )}
        </div>
      )}

      {f.tipo === 'habilidade' && (
        <div className="op-det-sec">
          <p className="op-det-desc">{f.habilidade.efeito}</p>
        </div>
      )}
      {f.tipo === 'outro' && f.item.descricao && (
        <div className="op-det-sec">
          <p className="op-det-desc">{f.item.descricao}</p>
        </div>
      )}
      {f.pagina && <p className="op-pagina">Livro de regras, p. {f.pagina}</p>}
    </PainelDetalhes>
  )
}
