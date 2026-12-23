import { PODERES_PARANORMAIS } from '@/data/catalogoHabilidades'
import { CATALOGO_RITUAIS } from '@/data/catalogoRituais'
import { circuloAprender, faltaPrereq, paranormalDe, type Estado, type Vaga } from './regras'
import type { Mudar } from './TelaOnboarding'

const resumo = (t: string, max = 150) => (t.length > max ? `${t.slice(0, max)}…` : t)

/** Poder paranormal de uma vaga (Transcender, Cultista Arrependido) e, no Aprender Ritual, o ritual. */
export function EscolhaParanormal({ s, mudar, vaga, semPrereq }: { s: Estado; mudar: Mudar; vaga: Vaga; semPrereq?: boolean }) {
  const nome = s.par[vaga] ?? ''
  const poder = paranormalDe(nome)
  const fp = poder ? faltaPrereq(s, poder.prereq, vaga) : null
  const lista = semPrereq ? PODERES_PARANORMAIS.filter((p) => !p.prereq) : PODERES_PARANORMAIS
  const circ = circuloAprender(s.nex)
  return (
    <>
      <select
        className={`op-sel${nome ? '' : ' falta'}`}
        value={nome}
        aria-label="Poder paranormal"
        onChange={(e) =>
          mudar((x) => {
            x.par[vaga] = e.target.value
            delete x.aprender[vaga]
          })
        }
      >
        <option value="">— poder paranormal —</option>
        {lista.map((p) => (
          <option key={p.nome} value={p.nome}>
            {p.nome} · {p.elementoTexto}
          </option>
        ))}
      </select>
      {poder && (
        <span>
          <small>
            {poder.prereq && <em className={fp ? 'erro' : undefined}>Requer {poder.prereq} · </em>}
            {resumo(poder.efeito)}
          </small>
        </span>
      )}
      {poder?.nome === 'Aprender Ritual' && (
        <select
          className={`op-sel${s.aprender[vaga] ? '' : ' falta'}`}
          value={s.aprender[vaga] ?? ''}
          aria-label="Ritual do Aprender Ritual"
          onChange={(e) => mudar((x) => void (x.aprender[vaga] = e.target.value))}
        >
          <option value="">— ritual até {circ}º círculo —</option>
          {CATALOGO_RITUAIS.filter((r) => r.circulo <= circ).map((r) => (
            <option key={r.catalogoId} value={r.catalogoId}>
              {r.circulo}º · {r.nome}
            </option>
          ))}
        </select>
      )}
    </>
  )
}
