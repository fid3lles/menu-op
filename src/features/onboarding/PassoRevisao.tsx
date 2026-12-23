import { ATRIBUTOS } from '@/data/pericias'
import { capacidadeCarga } from '@/data/itens'
import { automaticas } from '@/features/habilidades/regras'
import { SeletorRetrato } from './PassoConceito'
import {
  ATRS,
  atributosFinais,
  classeCriacao,
  grauDe,
  habilidadesEscolhidas,
  limitePeTurno,
  montarFicha,
  nomePericia,
  origemDe,
  recursos,
  rituaisEscolhidos,
  ritualDe,
  treinadas,
} from './regras'
import type { PropsPasso, Retrato } from './TelaOnboarding'

/** Passo 6 · Revisão: tudo calculado para conferência, com "Editar" que volta ao passo de cada bloco. */
export function PassoRevisao({ s, irPara, retrato }: PropsPasso & { retrato: Retrato | null }) {
  const c = classeCriacao(s)
  const o = origemDe(s.origem)
  const a = atributosFinais(s)
  const R = recursos(s)
  const t = treinadas(s)
  const lim = limitePeTurno(s.nex)
  // Habilidades como a ficha vai mostrar: automáticas (origem, classe, trilha) + escolhidas.
  const ficha = montarFicha(s)
  const habilidades = [...automaticas(ficha), ...habilidadesEscolhidas(s)]
  const rituais = rituaisEscolhidos(s)
    .map((id) => ritualDe(id)?.nome)
    .filter(Boolean)
  const d = s.desc
  const descricao = [d.idade && `${d.idade} anos`, d.aparencia].filter(Boolean).join(' · ')
  const tracos = d.personalidade.filter((x) => x.trim())

  const editar = (i: number) => (
    <button className="op-link" onClick={() => irPara(i)}>
      Editar
    </button>
  )

  return (
    <div className="op-rev">
      <div>
        <SeletorRetrato retrato={retrato} />
        <h3 className="op-det-nome nome">{s.nome.trim() || 'Sem nome'}</h3>
        <p className="op-maquina sub">
          {s.jogador.trim() && `${s.jogador.trim()} · `}NEX {s.nex}%
        </p>
      </div>

      <div className="coluna">
        <div className="op-rev-bloco">
          <h4>Identidade{editar(0)}</h4>
          <p>
            <b>{c?.nome ?? '—'}</b>
            {s.trilha && ` · ${s.trilha}`} · {o?.nome ?? '—'}
          </p>
          {s.conceito.trim() && <p className="conceito">“{s.conceito.trim()}”</p>}
          {descricao && <p>{descricao}</p>}
          {tracos.length > 0 && <p>{tracos.join(' · ')}</p>}
        </div>
        <div className="op-rev-bloco">
          <h4>Atributos{editar(1)}</h4>
          <div className="op-rev-atr">
            {ATRS.map((k) => (
              <div key={k}>
                <b>{a[k]}</b>
                {ATRIBUTOS[k].sigla}
              </div>
            ))}
          </div>
        </div>
        <div className="op-rev-bloco">
          <h4>
            Recursos <span className="op-tag-auto tag-h">Automático</span>
          </h4>
          <div className="op-rev-rec">
            <span className="pv">
              <small>PV</small>
              {R?.pv ?? '—'}
            </span>
            <span className="san">
              <small>SAN</small>
              {R?.san ?? '—'}
            </span>
            <span className="pe">
              <small>PE</small>
              {R?.pe ?? '—'}
            </span>
          </div>
          <p className="calc">
            Defesa <b>{10 + a.agi}</b> · Limite PE <b>{lim}/turno</b> · DT rituais <b>{10 + lim + a.pre}</b> · Carga <b>{capacidadeCarga(a.for)}</b> · Desl. <b>9 m</b>
          </p>
        </div>
      </div>

      <div className="coluna">
        <div className="op-rev-bloco">
          <h4>Perícias{editar(4)}</h4>
          <p>
            {[...t.keys()].map((id, i) => (
              <span key={id}>
                {i > 0 && ' · '}
                <b>
                  {nomePericia(id)}
                  {id === 'profissao' && s.per.profissao.trim() && ` (${s.per.profissao.trim()})`}
                </b>{' '}
                +{grauDe(s, id)}
                {s.per.perito.includes(id) && ' ◆'}
              </span>
            ))}
          </p>
        </div>
        <div className="op-rev-bloco">
          <h4>Habilidades{editar(3)}</h4>
          <p>{habilidades.map((h) => h.nome + (h.fonte === 'origem' ? ' (origem)' : h.fonte === 'paranormal' ? ' (paranormal)' : '')).join(' · ') || '—'}</p>
          {rituais.length > 0 && (
            <p className="rituais">
              <b>Rituais:</b> {rituais.join(', ')}
            </p>
          )}
        </div>
        <div className="op-aviso leve">
          <span>
            {s.nex === 0
              ? 'Equipamento: 1 item de categoria I e itens de categoria 0. Use o Inventário.'
              : 'O equipamento é recebido na preparação da missão — use o Inventário.'}
          </span>
        </div>
      </div>
    </div>
  )
}
