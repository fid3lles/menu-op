import { CLASSES, ORIGENS, PODERES_PARANORMAIS, type Classe, type Origem, type Trilha } from '@/data/catalogoHabilidades'
import { normalizar } from '@/data/itens'
import type { ElementoRitual } from '@/types/rituais'
import { NEX_PADRAO, type Character } from '@/types/character'
import type { FonteHabilidade, HabilidadeFicha, PoderCatalogo } from '@/types/habilidades'

/** Ordem dos grupos da lista (TELA-HABILIDADES 3.1). */
export const FONTES: FonteHabilidade[] = ['origem', 'classe', 'trilha', 'paranormal', 'outra']
export const NOME_GRUPO: Record<FonteHabilidade, string> = {
  origem: 'Origem',
  classe: 'Classe',
  trilha: 'Trilha',
  paranormal: 'Paranormais',
  outra: 'Outras',
}
export const NOME_FONTE: Record<FonteHabilidade, string> = {
  origem: 'Origem',
  classe: 'Classe',
  trilha: 'Trilha',
  paranormal: 'Paranormal',
  outra: 'Outra',
}
/** NEX em que a trilha dá poderes (HB-01). */
export const NEX_TRILHA = 10

const slug = (s: string) => normalizar(s).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

/** "Ao atacar, gaste 2 PE…" → 2. */
export function custoDoTexto(txt: string): number | undefined {
  const m = /gast[ae] (\d+) PE/i.exec(txt)
  return m ? Number(m[1]) : undefined
}

export const classeDe = (nome?: string): Classe | undefined =>
  nome ? CLASSES.find((c) => normalizar(c.nome) === normalizar(nome.trim())) : undefined
export const origemDe = (nome?: string): Origem | undefined =>
  nome ? ORIGENS.find((o) => normalizar(o.nome) === normalizar(nome.trim())) : undefined
export const trilhaDe = (classe?: Classe, nome?: string): Trilha | undefined =>
  classe && nome ? classe.trilhas.find((t) => normalizar(t.nome) === normalizar(nome.trim())) : undefined

/** Custo em PE no NEX atual: habilidades que escalam (HB-04) leem a tabela. */
export function custoAtual(h: Pick<HabilidadeFicha, 'custoPe' | 'escala'>, nex: number): number | undefined {
  if (h.custoPe != null) return h.custoPe
  const linhas = h.escala?.filter((e) => e.pe != null && nex >= e.nex)
  return linhas?.length ? linhas[linhas.length - 1].pe : undefined
}

/**
 * Habilidades automáticas (3.1.1): poder da origem, habilidades de classe e poderes da trilha
 * alcançados pelo NEX atual. Entram e saem sozinhas; as edições do jogador ficam por cima.
 */
export function automaticas(c: Character): HabilidadeFicha[] {
  const nex = c.nex ?? NEX_PADRAO
  const classe = classeDe(c.classe)
  const origem = origemDe(c.origem)
  const trilha = trilhaDe(classe, c.trilha)
  const out: HabilidadeFicha[] = []
  if (origem) {
    out.push({
      id: `auto:origem:${origem.id}`,
      nome: origem.poder.nome,
      fonte: 'origem',
      subtitulo: origem.nome,
      nexGanho: 0,
      custoPe: origem.poder.custoPe ?? custoDoTexto(origem.poder.efeito),
      efeito: origem.poder.efeito,
      pagina: origem.pagina,
      auto: true,
    })
  }
  if (classe) {
    for (const h of classe.habilidades) {
      if (nex < h.nex) continue
      out.push({
        id: `auto:classe:${classe.id}:${slug(h.nome)}`,
        nome: h.nome,
        fonte: 'classe',
        subtitulo: classe.nome,
        nexGanho: h.nex,
        custoPe: h.escala?.some((e) => e.pe != null) ? undefined : custoDoTexto(h.efeito),
        efeito: h.efeito,
        escala: h.escala,
        pagina: h.pagina,
        auto: true,
      })
    }
  }
  if (trilha) {
    for (const h of trilha.poderes) {
      if (nex < h.nex) continue
      out.push({
        id: `auto:trilha:${slug(trilha.nome)}:${slug(h.nome)}`,
        nome: h.nome,
        fonte: 'trilha',
        subtitulo: trilha.nome,
        nexGanho: h.nex,
        custoPe: custoDoTexto(h.efeito),
        efeito: h.efeito,
        pagina: trilha.pagina,
        auto: true,
      })
    }
  }
  const editadas = c.habilidadesEditadas ?? {}
  return out.map((h) => (editadas[h.id] ? { ...h, ...editadas[h.id], id: h.id, auto: true } : h))
}

/** Todas as habilidades da ficha, na ordem dos grupos (as automáticas primeiro em cada grupo). */
export function habilidadesDaFicha(c: Character): HabilidadeFicha[] {
  const todas = [...automaticas(c), ...(c.habilidades ?? [])]
  return FONTES.flatMap((f) => todas.filter((h) => h.fonte === f))
}

/** Catálogo de escolhas: poderes de classe (da classe da ficha, ou de todas) e poderes paranormais. */
export function catalogoPoderes(classe?: Classe): PoderCatalogo[] {
  const classes = classe ? [classe] : CLASSES
  const deClasse = classes.flatMap((cl) =>
    cl.poderes.map(
      (p): PoderCatalogo => ({
        catalogoId: `classe:${cl.id}:${slug(p.nome)}`,
        nome: p.nome,
        fonte: 'classe',
        subtitulo: cl.nome,
        custoPe: custoDoTexto(p.efeito),
        preRequisitos: p.prereq,
        efeito: p.efeito,
        pagina: p.pagina,
      }),
    ),
  )
  const paranormais = PODERES_PARANORMAIS.map(
    (p): PoderCatalogo => ({
      catalogoId: `paranormal:${slug(p.nome)}`,
      nome: p.nome,
      fonte: 'paranormal',
      subtitulo: 'Transcender',
      elemento: p.elemento,
      custoPe: custoDoTexto(p.efeito),
      preRequisitos: p.prereq,
      efeito: p.efeito,
      afinidade: p.afinidade,
      pagina: p.pagina,
    }),
  )
  return [...deClasse, ...paranormais]
}

/** Texto da fonte nos detalhes: "Classe (Ocultista)", "Paranormal (Conhecimento)". */
export function fonteDetalhada(h: Pick<HabilidadeFicha, 'fonte' | 'subtitulo' | 'elemento'>, nomeEl: Record<ElementoRitual, string>) {
  if (h.fonte === 'paranormal') return h.elemento ? `Paranormal (${nomeEl[h.elemento]})` : 'Paranormal'
  if (h.fonte === 'outra' || !h.subtitulo) return NOME_FONTE[h.fonte]
  return `${NOME_FONTE[h.fonte]} (${h.subtitulo})`
}
