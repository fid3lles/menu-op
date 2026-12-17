/**
 * Conteúdo do popup "Créditos e agradecimentos" (menu Opções). Edite à vontade: cada seção vira um
 * título e uma lista de linhas. Trechos entre **asteriscos duplos** aparecem em dourado (nomes).
 */
export interface SecaoCreditos {
  titulo: string
  linhas: string[]
  /** Frase em destaque no fim da seção, centralizada e em itálico. */
  citacao?: string
  /** Linha de aviso em destaque (ex.: direitos reservados). */
  destaque?: string
}

export const CREDITOS: SecaoCreditos[] = [
  {
    titulo: 'Menu OP',
    linhas: ['Ficha de personagem feita por fã, sem vínculo oficial com Ordem Paranormal.', 'Desenvolvimento: **Gabriel Fidelles**.'],
  },
  {
    titulo: 'Ordem Paranormal RPG',
    linhas: [
      'Criado por **Rafael Lange (Cellbit)**. Livro publicado pela Jambô Editora.',
      'Regras, rituais, itens e habilidades seguem o livro Ordem Paranormal RPG v1.3.',
      'Sigilos dos rituais e símbolos dos elementos vêm das artes do livro.',
    ],
    destaque:
      'Ordem Paranormal, seu universo, nomes, regras e artes pertencem aos seus criadores. Todos os direitos reservados.',
  },
  {
    titulo: 'Ícones',
    linhas: [
      'Ícones da interface: SVG Repo.',
      'Ícone de trocar trilha: "refresh", da coleção 16pxls, de Paul Mackenzie (CC BY-SA 4.0).',
    ],
  },
  {
    titulo: 'Fontes',
    linhas: ['Alegreya Sans e Cinzel (SIL Open Font License).', 'Special Elite (Apache License 2.0).'],
  },
  {
    titulo: 'Tecnologia',
    linhas: ['React, Vite, Tailwind CSS e Zustand.', 'Dados 3D com three.js e cannon-es.', 'App nativo com Capacitor.'],
  },
  {
    titulo: 'Agradecimentos',
    linhas: [
      'A todos que testaram o app;',
      'Aos que deram feedbacks valiosíssimos;',
      'A comunidade que produziu conteúdo de excelente qualidade;',
      'Ao **Cellbit** que idealizou um excelente universo criativo;',
      'Aos meus amigos de mesa;',
      'A equipe **Kali**;',
      'Aos personagens que mais amei: **Alejandro** e **Felipe**;',
      'E aos que mergulharam no universo de Ordem Paranormal comigo pela primeira vez:',
      '**Bigas (Fred)**',
      '**Amarela (Angelina)**',
      '**Lay (Luna & Rainha de Cristal)**',
      '**Guijas (Mestre & Guto & Hélio)**',
      '**Ge (José)**',
      '**Will (Lass)**',
      '**Pedro (Raul & Anjo da morte)**',
      '**Zune (A melhor mesa de som ambulante)**',
      '**Zubu (Galore)**',
    ],
    citacao: '"Science compels us to explode the sun!"',
  },
]
