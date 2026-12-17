/**
 * Pedidos de rolagem: qualquer parte do app pede uma rolagem ao dice tray com `useRolagem.getState().rolar(...)`.
 * O pedido diz quais dados jogar e como transformar os valores que caíram no resultado (`resolver`).
 */
import { create } from 'zustand'
import type { Lados } from '@/lib/dano'
import {
  explicarEscolha,
  planejarTeste,
  resolverTeste,
  somaDetalhada,
  type ParametrosTeste,
} from '@/lib/dice'
import { listaDeDados, planejarDano, resolverDano, somaDetalhadaDano, type ParametrosDano } from '@/lib/dano'

export type EstadoDado = 'mantido' | 'descartado' | 'somado'
export type TemaDado = 'teste' | 'dano'

export interface ResumoRolagem {
  total: number
  /** Um item por dado jogado, na mesma ordem. */
  dados: { valor: number; lados: Lados; estado: EstadoDado }[]
  /** Soma detalhada (fonte máquina de escrever). */
  soma: string
  motivo?: string | null
  /** Ex.: "20 natural · sucesso", "Crítico x3". */
  selo?: string
  /** Selo de falha (vermelho) em vez do neutro, ex.: "Falhou · −3 SAN". */
  seloFalha?: boolean
  /** Selo de sucesso (claro), ex.: "Passou · sem perda de SAN". */
  seloOk?: boolean
  /** Pergunta ao jogador (ex.: "A cura é em você?"): fica fixa junto dos botões, centralizada. */
  pergunta?: string
  critico?: boolean
  /** Rótulo sob o total (ex.: "Pontaria", "PV recuperados", "Balístico"). */
  rotuloTotal?: string
  /** Penalidades aplicadas (em vermelho), ex.: "−2d20 sem proficiência". */
  avisos?: string[]
  /** Notas finais (ex.: "O mestre diz se acertou", DT de resistência do alvo). */
  notas?: string[]
}

/** Botão de continuação no painel do dice tray (ex.: "Rolar dano" depois do ataque). */
export interface AcaoRolagem {
  rotulo: string
  /** Botão principal (preenchido). */
  principal?: boolean
  /** Destaque extra com brilho (ex.: "Rolar crítico" quando houve ameaça). */
  realce?: boolean
  /** Ação que faz outra rolagem: aparece depois de "Rolar:" (ex.: "Dano", "Crítico"). */
  rolagem?: boolean
  onClick: () => void
}

export interface PedidoRolagem {
  titulo: string
  dados: Lados[]
  tema: TemaDado
  resolver: (valores: number[]) => ResumoRolagem
  /** Quem pediu (ex.: o atributo da ficha, para destacar o disco). */
  origem?: string
  /** Aparência do resultado: dano (vermelho) ou cura (claro, total com "+"). */
  estilo?: 'dano' | 'cura'
  /** Efeitos da rolagem na ficha (ex.: perder SAN no Custo do Paranormal), uma vez por resultado. */
  aoResolver?: (resumo: ResumoRolagem) => void
  /** Botões de continuação mostrados com o resultado, no lugar de "Rolar" de novo. */
  acoes?: (resumo: ResumoRolagem) => AcaoRolagem[]
}

interface EstadoRolagem {
  pedido: (PedidoRolagem & { id: number }) | null
  rolar: (pedido: PedidoRolagem) => void
  /** Joga de novo os mesmos dados do pedido atual. */
  rolarDeNovo: () => void
  fechar: () => void
}

let proximoId = 1

export const useRolagem = create<EstadoRolagem>()((set, get) => ({
  pedido: null,
  rolar: (pedido) => set({ pedido: { ...pedido, id: proximoId++ } }),
  rolarDeNovo: () => {
    const atual = get().pedido
    if (atual) set({ pedido: { ...atual, id: proximoId++ } })
  },
  fechar: () => set({ pedido: null }),
}))

/** Teste de atributo ou perícia (d20). */
export function pedidoDeTeste(titulo: string, params: ParametrosTeste, nomeGrau?: string, origem?: string): PedidoRolagem {
  const plano = planejarTeste(params)
  return {
    titulo,
    origem,
    tema: 'teste',
    dados: Array.from({ length: plano.n }, () => 20 as const),
    resolver: (valores) => {
      const r = resolverTeste(plano, valores)
      return {
        total: r.total,
        dados: r.dados.map((valor, i) => ({ valor, lados: 20, estado: i === r.indice ? 'mantido' : 'descartado' })),
        soma: somaDetalhada(r, nomeGrau),
        motivo: explicarEscolha(r),
        selo: r.natural20 ? '20 natural · sucesso' : undefined,
        critico: r.natural20,
      }
    },
  }
}

/** Rolagem de dano (normal ou crítico). Pronta para a tela de Combate/Inventário. */
export function pedidoDeDano(titulo: string, params: ParametrosDano, origem?: string): PedidoRolagem {
  const plano = planejarDano(params)
  return {
    titulo,
    origem,
    tema: 'dano',
    dados: listaDeDados(plano),
    resolver: (valores) => {
      const r = resolverDano(plano, valores)
      return {
        total: r.total,
        dados: r.valores.map((valor, i) => ({ valor, lados: listaDeDados(plano)[i], estado: 'somado' })),
        soma: somaDetalhadaDano(r),
        selo: plano.critico ? `Crítico x${plano.multiplicador}` : undefined,
        critico: plano.critico,
      }
    },
  }
}

// Em desenvolvimento, permite testar rolagens pelo console do navegador, ex.:
// menuOp.dano('Revólver', { dano: '2d6', critico: true, multiplicador: 3 })
if (import.meta.env.DEV && typeof window !== 'undefined') {
  ;(window as unknown as Record<string, unknown>).menuOp = {
    teste: (titulo: string, params: ParametrosTeste) => useRolagem.getState().rolar(pedidoDeTeste(titulo, params)),
    dano: (titulo: string, params: ParametrosDano) => useRolagem.getState().rolar(pedidoDeDano(titulo, params)),
  }
}
