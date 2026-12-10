import type { ElementoRitual } from '@/types/rituais'
import type { EscalaHabilidade } from '@/types/habilidades'

/**
 * Classes, trilhas, origens e poderes paranormais do livro v1.3 (Cap. 1, pp. 16–35; Cap. 5, pp. 110–116),
 * a partir das skills `op-personagem` (classes.json, origens.json) e `op-paranormal`
 * (poderes-paranormais.json). Textos reescritos (R-03).
 */

export interface HabilidadeClasse {
  nome: string
  nex: number
  efeito: string
  escala?: EscalaHabilidade[]
  pagina: number
}
export interface PoderClasse {
  nome: string
  prereq?: string
  efeito: string
  pagina: number
}
export interface Trilha {
  nome: string
  pagina: number
  poderes: { nex: number; nome: string; efeito: string }[]
}
export interface Classe {
  id: 'combatente' | 'especialista' | 'ocultista'
  nome: string
  habilidades: HabilidadeClasse[]
  poderes: PoderClasse[]
  trilhas: Trilha[]
}
export interface Origem {
  id: string
  nome: string
  poder: { nome: string; custoPe?: number; efeito: string }
  pagina: number
}
export interface PoderParanormal {
  nome: string
  /** Elemento fixo; vazio quando é o do ritual ou à escolha (`elementoTexto`). */
  elemento?: ElementoRitual
  elementoTexto: string
  prereq?: string
  efeito: string
  afinidade?: string
  pagina: number
}

export const CLASSES: Classe[] = [
  {
    id: "combatente",
    nome: "Combatente",
    habilidades: [
      { nome: "Ataque Especial", nex: 5, efeito: "Ao atacar, gaste 2 PE para +5 no teste de ataque ou na rolagem de dano. Escala: NEX 25% 3 PE/+10; 55% 4 PE/+15; 85% 5 PE/+20. Cada +5 pode ir para ataque ou dano (ex.: NEX 55%, 4 PE = +5 ataque e +10 dano).", escala: [{ nex: 5, texto: "2 PE · +5", pe: 2 }, { nex: 25, texto: "3 PE · +10", pe: 3 }, { nex: 55, texto: "4 PE · +15", pe: 4 }, { nex: 85, texto: "5 PE · +20", pe: 5 }], pagina: 23 },
    ],
    poderes: [
      { nome: "Armamento Pesado", prereq: "For 2", efeito: "Proficiência com armas pesadas.", pagina: 25 },
      { nome: "Artista Marcial", efeito: "Ataques desarmados causam 1d6, podem causar dano letal e se tornam ágeis. NEX 35%: 1d8; NEX 70%: 1d10.", pagina: 25 },
      { nome: "Ataque de Oportunidade", efeito: "Quando um ser sai voluntariamente de espaço adjacente, gaste reação e 1 PE para um ataque corpo a corpo contra ele.", pagina: 25 },
      { nome: "Combater com Duas Armas", prereq: "Agi 3, treinado em Luta ou Pontaria", efeito: "Empunhando duas armas (ao menos uma leve) e usando agredir, faz dois ataques (um com cada). Sofre -1d20 em todos os testes de ataque até o próximo turno.", pagina: 25 },
      { nome: "Combate Defensivo", prereq: "Int 2", efeito: "Ao usar agredir, pode combater defensivamente: até o próximo turno, -1d20 nos ataques e +5 na Defesa.", pagina: 25 },
      { nome: "Golpe Demolidor", prereq: "For 2, treinado em Luta", efeito: "Ao usar a manobra quebrar ou atacar um objeto, gaste 1 PE para causar dois dados de dano extra do mesmo tipo da arma.", pagina: 25 },
      { nome: "Golpe Pesado", efeito: "Empunhando arma corpo a corpo, o dano dela aumenta em mais um dado do mesmo tipo. (texto v1.3)", pagina: 25 },
      { nome: "Incansável", efeito: "1x por cena, gaste 2 PE para uma ação de investigação adicional, usando Força ou Agilidade como atributo-base do teste.", pagina: 25 },
      { nome: "Presteza Atlética", efeito: "Em teste de facilitar a investigação, gaste 1 PE para usar Força ou Agilidade no lugar do atributo-base. Se passar, o próximo aliado que usar seu bônus também recebe +1d20.", pagina: 25 },
      { nome: "Proteção Pesada", prereq: "NEX 30%", efeito: "Proficiência com proteções pesadas.", pagina: 25 },
      { nome: "Reflexos Defensivos", prereq: "Agi 2", efeito: "+2 em Defesa e em testes de resistência.", pagina: 25 },
      { nome: "Saque Rápido", prereq: "treinado em Iniciativa", efeito: "Saca ou guarda itens como ação livre. Com a regra opcional de munição, 1x por rodada recarrega arma de disparo como ação livre.", pagina: 25 },
      { nome: "Segurar o Gatilho", prereq: "NEX 60%", efeito: "Ao acertar com arma de fogo, pode fazer outro ataque com a mesma arma no mesmo alvo pagando 2 PE por ataque já feito no turno (2 PE, depois 4 PE...), até errar ou atingir o limite de PE.", pagina: 25 },
      { nome: "Sentido Tático", prereq: "Int 2, treinado em Percepção e Tática", efeito: "Ação de movimento + 2 PE para analisar o ambiente: bônus em Defesa e testes de resistência igual ao Intelecto até o fim da cena.", pagina: 26 },
      { nome: "Tanque de Guerra", prereq: "Proteção Pesada", efeito: "Com proteção pesada, a Defesa e a resistência a dano dela aumentam em +2.", pagina: 26 },
      { nome: "Tiro Certeiro", prereq: "treinado em Pontaria", efeito: "Com arma de disparo, soma Agilidade ao dano e ignora a penalidade contra alvos em combate corpo a corpo (mesmo sem mirar).", pagina: 26 },
      { nome: "Tiro de Cobertura", efeito: "Ação padrão + 1 PE: dispara arma de fogo na direção de um ser no alcance. Pontaria vs Vontade do alvo; se vencer, até o início do seu próximo turno o alvo não sai do lugar e sofre -5 em ataques. Alvo em local extremamente perigoso recebe +5 na Vontade (a critério do mestre). Efeito de medo.", pagina: 26 },
      { nome: "Transcender", efeito: "Recebe um poder paranormal (p. 114), mas não ganha Sanidade neste aumento de NEX.", pagina: 26 },
      { nome: "Treinamento em Perícia", efeito: "Torna-se treinado em duas perícias. A partir de NEX 35% pode subir treinadas para veterano; a partir de 70%, veterano para expert.", pagina: 26 },
    ],
    trilhas: [
      {
        nome: "Aniquilador",
        pagina: 26,
        poderes: [
          { nex: 10, nome: "A Favorita", efeito: "Escolha uma arma favorita (ex.: katana, fuzil de assalto); a categoria dela é reduzida em I." },
          { nex: 40, nome: "Técnica Secreta", efeito: "Categoria da favorita reduzida em II. Ao atacar com ela, gaste 2 PE para aplicar um efeito (+2 PE por efeito adicional): Amplo (atinge um alvo adicional no alcance e adjacente ao original, mesmo teste de ataque); Destruidor (+1 no multiplicador de crítico)." },
          { nex: 65, nome: "Técnica Sublime", efeito: "Adiciona à Técnica Secreta: Letal (+2 na margem de ameaça; escolhido duas vezes = +5); Perfurante (ignora até 5 de RD de qualquer tipo)." },
          { nex: 99, nome: "Máquina de Matar", efeito: "Categoria da favorita reduzida em III, +2 na margem de ameaça e dano aumenta em um dado do mesmo tipo." },
        ],
      },
      {
        nome: "Comandante de Campo",
        pagina: 26,
        poderes: [
          { nex: 10, nome: "Inspirar Confiança", efeito: "Reação + 2 PE: um aliado em alcance curto rola novamente um teste recém-realizado." },
          { nex: 40, nome: "Estrategista", efeito: "Ação padrão + 1 PE por aliado (máx. = Intelecto) em alcance curto: no próximo turno deles, ganham uma ação de movimento adicional." },
          { nex: 65, nome: "Brecha na Guarda", efeito: "1x por rodada, quando um aliado causa dano a inimigo em seu alcance curto, reação + 2 PE para você ou outro aliado em alcance curto fazer um ataque adicional contra ele. Inspirar confiança e estrategista passam a alcance médio." },
          { nex: 99, nome: "Oficial Comandante", efeito: "Ação padrão + 5 PE: cada aliado que você vê em alcance médio recebe uma ação padrão adicional no próximo turno dele." },
        ],
      },
      {
        nome: "Guerreiro",
        pagina: 27,
        poderes: [
          { nex: 10, nome: "Técnica Letal", efeito: "+2 na margem de ameaça com todos os ataques corpo a corpo." },
          { nex: 40, nome: "Revidar", efeito: "Ao bloquear um ataque, reação + 2 PE para um ataque corpo a corpo no atacante." },
          { nex: 65, nome: "Força Opressora", efeito: "Ao acertar corpo a corpo, 1 PE para manobra derrubar ou empurrar como ação livre. Empurrar: +5 para cada 10 de dano causado. Derrubar vencido: 1 PE para ataque adicional contra o alvo caído." },
          { nex: 99, nome: "Potência Máxima", efeito: "Ataque Especial com armas corpo a corpo tem todos os bônus numéricos dobrados." },
        ],
      },
      {
        nome: "Operações Especiais",
        pagina: 27,
        poderes: [
          { nex: 10, nome: "Iniciativa Aprimorada", efeito: "+5 em Iniciativa e uma ação de movimento adicional na primeira rodada." },
          { nex: 40, nome: "Ataque Extra", efeito: "1x por rodada, ao atacar, gaste 2 PE para um ataque adicional." },
          { nex: 65, nome: "Surto de Adrenalina", efeito: "1x por rodada, gaste 5 PE para uma ação padrão ou de movimento adicional." },
          { nex: 99, nome: "Sempre Alerta", efeito: "Ação padrão adicional no início de cada cena de combate." },
        ],
      },
      {
        nome: "Tropa de Choque",
        pagina: 27,
        poderes: [
          { nex: 10, nome: "Casca Grossa", efeito: "+1 PV por 5% de NEX; ao bloquear, soma Vigor à resistência a dano recebida." },
          { nex: 40, nome: "Cai Dentro", efeito: "Quando oponente em alcance curto ataca um aliado, reação + 1 PE: oponente faz Vontade (DT Vig); se falhar, deve atacar você. Só funciona se você puder ser atacado e estiver no alcance. Quem passa fica imune até o fim da cena." },
          { nex: 65, nome: "Duro de Matar", efeito: "Ao sofrer dano não paranormal, reação + 2 PE para reduzi-lo à metade. Em NEX 85%, vale também para dano paranormal." },
          { nex: 99, nome: "Inquebrável", efeito: "Machucado: +5 Defesa e RD 5. Morrendo: não fica indefeso e pode agir (regras de morte seguem normais)." },
        ],
      },
    ],
  },
  {
    id: "especialista",
    nome: "Especialista",
    habilidades: [
      { nome: "Eclético", nex: 5, efeito: "Ao testar uma perícia, gaste 2 PE para receber os benefícios de ser treinado nela.", pagina: 28 },
      { nome: "Perito", nex: 5, efeito: "Escolha duas perícias treinadas (exceto Luta e Pontaria). Ao testá-las, gaste 2 PE para somar +1d6. Escala: NEX 25% 3 PE/+1d8; 55% 4 PE/+1d10; 85% 5 PE/+1d12.", escala: [{ nex: 5, texto: "2 PE · +1d6", pe: 2 }, { nex: 25, texto: "3 PE · +1d8", pe: 3 }, { nex: 55, texto: "4 PE · +1d10", pe: 4 }, { nex: 85, texto: "5 PE · +1d12", pe: 5 }], pagina: 28 },
      { nome: "Engenhosidade", nex: 40, efeito: "Ao usar Eclético, +2 PE para receber benefícios de veterano. Em NEX 75%, +4 PE para benefícios de expert.", pagina: 29 },
    ],
    poderes: [
      { nome: "Artista Marcial", efeito: "Ataques desarmados causam 1d6, podem causar dano letal e contam como armas ágeis. NEX 35%: 1d8; NEX 70%: 1d10.", pagina: 29 },
      { nome: "Balística Avançada", efeito: "Proficiência com armas táticas de fogo e +2 em rolagens de dano com armas de fogo.", pagina: 29 },
      { nome: "Conhecimento Aplicado", prereq: "Int 2", efeito: "Em teste de perícia (exceto Luta e Pontaria), gaste 2 PE para mudar o atributo-base para Int.", pagina: 29 },
      { nome: "Hacker", prereq: "treinado em Tecnologia", efeito: "+5 em Tecnologia para invadir sistemas; hackear qualquer sistema leva uma ação completa.", pagina: 29 },
      { nome: "Mãos Rápidas", prereq: "Agi 3, treinado em Crime", efeito: "Ao testar Crime, pague 1 PE para fazê-lo como ação livre.", pagina: 29 },
      { nome: "Mochila de Utilidades", efeito: "Um item à escolha (exceto armas) conta como uma categoria abaixo e ocupa 1 espaço a menos.", pagina: 29 },
      { nome: "Movimento Tático", prereq: "treinado em Atletismo", efeito: "Gaste 1 PE para ignorar penalidade de deslocamento por terreno difícil e por escalar até o fim do turno.", pagina: 29 },
      { nome: "Na Trilha Certa", efeito: "Ao ter sucesso em teste para procurar pistas, gaste 1 PE para +1d20 no próximo teste. Custos e bônus cumulativos (2º sucesso: 2 PE para +2d20 total, etc.).", pagina: 29 },
      { nome: "Nerd", efeito: "1x por cena, 2 PE para teste de Atualidades (DT 20); se passar, recebe uma informação útil para a cena (dica de pista, fraqueza de inimigo...).", pagina: 29 },
      { nome: "Ninja Urbano", efeito: "Proficiência com armas táticas de corpo a corpo e de disparo (exceto de fogo) e +2 em dano com armas corpo a corpo e de disparo.", pagina: 29 },
      { nome: "Pensamento Ágil", efeito: "1x por rodada, em cena de investigação, gaste 2 PE para uma ação de procurar pistas adicional.", pagina: 30 },
      { nome: "Perito em Explosivos", efeito: "Soma Intelecto à DT para resistir a seus explosivos e pode excluir dos efeitos da explosão alvos em número igual ao Intelecto.", pagina: 30 },
      { nome: "Primeira Impressão", efeito: "+2d20 no primeiro teste de Diplomacia, Enganação, Intimidação ou Intuição que fizer em uma cena.", pagina: 30 },
      { nome: "Transcender", efeito: "Recebe um poder paranormal, mas não ganha Sanidade neste aumento de NEX.", pagina: 30 },
      { nome: "Treinamento em Perícia", efeito: "Torna-se treinado em duas perícias (NEX 35%+: treinado→veterano; NEX 70%+: veterano→expert).", pagina: 30 },
    ],
    trilhas: [
      {
        nome: "Atirador de Elite",
        pagina: 30,
        poderes: [
          { nex: 10, nome: "Mira de Elite", efeito: "Proficiência com armas de fogo que usam balas longas; soma Intelecto ao dano com essas armas." },
          { nex: 40, nome: "Disparo Letal", efeito: "Ao usar a ação mirar, gaste 1 PE para +2 na margem de ameaça do próximo ataque até o fim do seu próximo turno." },
          { nex: 65, nome: "Disparo Impactante", efeito: "Ao atacar com arma de fogo, gaste 2 PE para, em vez de causar dano, fazer uma manobra: derrubar, desarmar, empurrar ou quebrar. (texto v1.3)" },
          { nex: 99, nome: "Atirar para Matar", efeito: "Acerto crítico com arma de fogo causa dano máximo, sem rolar." },
        ],
      },
      {
        nome: "Infiltrador",
        pagina: 30,
        poderes: [
          { nex: 10, nome: "Ataque Furtivo", efeito: "1x por rodada, ao atingir alvo desprevenido (corpo a corpo ou alcance curto) ou que esteja flanqueando, gaste 1 PE para +1d6 de dano do mesmo tipo da arma. NEX 40%: +2d6; 65%: +3d6; 99%: +4d6." },
          { nex: 40, nome: "Gatuno", efeito: "+5 em Atletismo e Crime; pode usar deslocamento normal ao se esconder sem penalidade." },
          { nex: 65, nome: "Assassinar", efeito: "Ação de movimento + 3 PE para analisar alvo em alcance curto. Até o fim do próximo turno, o primeiro Ataque Furtivo que causar dano tem os dados extras dobrados; se sofrer dano, alvo fica inconsciente ou morrendo, à sua escolha (Fortitude DT Agi evita)." },
          { nex: 99, nome: "Sombra Fugaz", efeito: "Em teste de Furtividade após atacar ou ação chamativa, gaste 3 PE para não sofrer a penalidade de -3d20." },
        ],
      },
      {
        nome: "Médico de Campo",
        pagina: 31,
        poderes: [
          { nex: 10, nome: "Paramédico", efeito: "Ação padrão + 2 PE: cura 2d10 PV de si mesmo ou de aliado adjacente. +1d10 em NEX 40%, 65% e 99%, gastando +1 PE por dado adicional." },
          { nex: 40, nome: "Equipe de Trauma", efeito: "Ação padrão + 2 PE: remove uma condição negativa (exceto morrendo) de aliado adjacente." },
          { nex: 65, nome: "Resgate", efeito: "1x por rodada, em alcance curto de aliado machucado ou morrendo, aproxima-se dele como ação livre (se o deslocamento permitir). Ao curar PV ou remover condições do aliado, ambos recebem +5 Defesa até o início do seu próximo turno. Carregar um personagem ocupa metade dos espaços." },
          { nex: 99, nome: "Reanimação", efeito: "1x por cena, ação completa + 10 PE: traz de volta à vida um personagem morto na mesma cena (exceto morte por dano massivo)." },
        ],
      },
      {
        nome: "Negociador",
        pagina: 31,
        poderes: [
          { nex: 10, nome: "Eloquência", efeito: "Ação completa + 1 PE por alvo em alcance curto: Diplomacia, Enganação ou Intimidação vs Vontade. Se vencer, alvos ficam fascinados enquanto você se concentrar (ação padrão/rodada). Alvo hostil ou em combate recebe +5 e novo teste por rodada. Quem passa fica imune por um dia." },
          { nex: 40, nome: "Discurso Motivador", efeito: "Ação padrão + 4 PE: você e aliados em alcance curto ganham +1d20 em testes de perícia até o fim da cena. NEX 65%+: 8 PE para +2d20." },
          { nex: 65, nome: "Eu Conheço um Cara", efeito: "1x por missão, pede um favor à rede de contatos (ex.: trocar equipamento do grupo como uma 2ª fase de preparação, local de descanso, resgate). Mestre decide." },
          { nex: 99, nome: "Truque de Mestre", efeito: "Gaste 5 PE para simular qualquer habilidade que viu um aliado usar na cena; ignora pré-requisitos mas paga todos os custos e usa seus parâmetros." },
        ],
      },
      {
        nome: "Técnico",
        pagina: 30,
        poderes: [
          { nex: 10, nome: "Inventário Otimizado", efeito: "Soma Intelecto à Força para calcular capacidade de carga (ex.: For 1 + Int 3 = 20 espaços)." },
          { nex: 40, nome: "Remendão", efeito: "Ação completa + 1 PE: remove a condição quebrado de equipamento adjacente até o fim da cena. Equipamentos gerais têm categoria reduzida em I para você." },
          { nex: 65, nome: "Improvisar", efeito: "Ação completa + 2 PE + 2 PE por categoria: cria versão funcional de um equipamento geral (segue regras de espaço e categoria); vira inútil no fim da cena." },
          { nex: 99, nome: "Preparado para Tudo", efeito: "Ação de movimento + 3 PE por categoria: encontra na bolsa qualquer item (exceto armas); depois segue as regras de inventário." },
        ],
      },
    ],
  },
  {
    id: "ocultista",
    nome: "Ocultista",
    habilidades: [
      { nome: "Escolhido pelo Outro Lado", nex: 5, efeito: "Lança rituais de 1º círculo; 2º em NEX 25%, 3º em 55%, 4º em 85%. Começa com 3 rituais de 1º círculo. A cada aumento de NEX aprende 1 ritual de qualquer círculo que possa lançar; esses não contam no limite de rituais conhecidos.", escala: [{ nex: 5, texto: "1º círculo" }, { nex: 25, texto: "2º círculo" }, { nex: 55, texto: "3º círculo" }, { nex: 85, texto: "4º círculo" }], pagina: 32 },
    ],
    poderes: [
      { nome: "Camuflar Ocultismo", efeito: "Ação livre para tornar invisíveis a outros os símbolos e sigilos em objetos ou na pele. Ao lançar ritual, +2 PE para lançá-lo sem componentes e sem gesticular (pode com mãos presas); outros só percebem com Ocultismo DT 25.", pagina: 33 },
      { nome: "Criar Selo", efeito: "Fabrica selos paranormais de rituais que conhece (p. 151): uma ação de interlúdio e PE iguais ao custo do ritual. Máximo de selos ativos = Presença.", pagina: 33 },
      { nome: "Envolto em Mistério", efeito: "Em geral, +5 em Enganação e Intimidação contra pessoas não treinadas em Ocultismo (mestre define).", pagina: 33 },
      { nome: "Especialista em Elemento", efeito: "Escolha um elemento: DT para resistir a seus rituais desse elemento +2.", pagina: 33 },
      { nome: "Ferramentas Paranormais", efeito: "Reduz a categoria de um item paranormal em I e ativa itens paranormais sem pagar o custo em PE.", pagina: 33 },
      { nome: "Fluxo de Poder", prereq: "NEX 60%", efeito: "Mantém dois efeitos sustentados de rituais com apenas uma ação livre, pagando o custo de cada um.", pagina: 33 },
      { nome: "Guiado pelo Paranormal", efeito: "1x por cena, 2 PE para uma ação de investigação adicional.", pagina: 34 },
      { nome: "Identificação Paranormal", efeito: "+10 em Ocultismo para identificar criaturas, objetos ou rituais.", pagina: 34 },
      { nome: "Improvisar Componentes", efeito: "1x por cena, ação completa + Investigação (DT 15): encontra objetos que servem como componentes ritualísticos de um elemento à escolha (mestre define se é possível).", pagina: 34 },
      { nome: "Intuição Paranormal", efeito: "Ao usar facilitar investigação, soma Intelecto ou Presença no teste (à escolha).", pagina: 34 },
      { nome: "Mestre em Elemento", prereq: "Especialista em Elemento (mesmo elemento), NEX 45%", efeito: "Custo de rituais do elemento escolhido -1 PE.", pagina: 34 },
      { nome: "Ritual Potente", prereq: "Int 2", efeito: "Soma Intelecto nas rolagens de dano ou efeitos de cura de seus rituais.", pagina: 34 },
      { nome: "Ritual Predileto", efeito: "Escolha um ritual que conhece: custo -1 PE (acumula com outras reduções).", pagina: 34 },
      { nome: "Tatuagem Ritualística", efeito: "Rituais de alcance pessoal que têm você como alvo custam -1 PE.", pagina: 34 },
      { nome: "Transcender", efeito: "Recebe um poder paranormal, mas não ganha Sanidade neste aumento de NEX.", pagina: 34 },
      { nome: "Treinamento em Perícia", efeito: "Torna-se treinado em duas perícias (NEX 35%+: treinado→veterano; NEX 70%+: veterano→expert).", pagina: 34 },
    ],
    trilhas: [
      {
        nome: "Conduíte",
        pagina: 34,
        poderes: [
          { nex: 10, nome: "Ampliar Ritual", efeito: "+2 PE para aumentar o alcance em um passo (curto→médio→longo→extremo) ou dobrar a área." },
          { nex: 40, nome: "Acelerar Ritual", efeito: "1x por rodada, +4 PE no custo para conjurar como ação livre." },
          { nex: 65, nome: "Anular Ritual", efeito: "Quando alvo de ritual, gaste PE igual ao custo pago e faça Ocultismo oposto ao conjurador; se vencer, anula o ritual." },
          { nex: 99, nome: "Canalizar o Medo", efeito: "Aprende o ritual Canalizar o Medo." },
        ],
      },
      {
        nome: "Flagelador",
        pagina: 34,
        poderes: [
          { nex: 10, nome: "Poder do Flagelo", efeito: "Ao conjurar, pode pagar PE com PV à taxa de 2 PV por PE. PV gastos assim só voltam com descanso." },
          { nex: 40, nome: "Abraçar a Dor", efeito: "Ao sofrer dano não paranormal, reação + 2 PE para reduzi-lo à metade." },
          { nex: 65, nome: "Absorver Agonia", efeito: "Ao reduzir um ou mais inimigos a 0 PV com um ritual, recebe PE temporários iguais ao círculo do ritual." },
          { nex: 99, nome: "Medo Tangível", efeito: "Aprende o ritual Medo Tangível." },
        ],
      },
      {
        nome: "Graduado",
        pagina: 35,
        poderes: [
          { nex: 10, nome: "Saber Ampliado", efeito: "Aprende um ritual de 1º círculo; a cada novo círculo acessado, aprende um ritual adicional dele. Não contam no limite." },
          { nex: 40, nome: "Grimório Ritualístico", efeito: "Grimório com rituais de 1º ou 2º círculo em número igual ao Intelecto (+1 por novo círculo acessado). Não contam no limite. Para conjurar: empunhar o grimório e gastar ação completa folheando. Ocupa 1 espaço; se perdido, replica com duas ações de interlúdio." },
          { nex: 65, nome: "Rituais Eficientes", efeito: "DT para resistir a todos os seus rituais +5." },
          { nex: 99, nome: "Conhecendo o Medo", efeito: "Aprende o ritual Conhecendo o Medo." },
        ],
      },
      {
        nome: "Intuitivo",
        pagina: 35,
        poderes: [
          { nex: 10, nome: "Mente Sã", efeito: "Resistência paranormal +5 (+5 em testes de resistência contra efeitos paranormais)." },
          { nex: 40, nome: "Presença Poderosa", efeito: "Soma Presença ao limite de PE por turno, apenas para conjurar rituais (não para DT)." },
          { nex: 65, nome: "Inabalável", efeito: "Resistência a dano mental e paranormal 10. Quando um efeito paranormal permite Vontade para reduzir dano à metade, não sofre dano se passar." },
          { nex: 99, nome: "Presença do Medo", efeito: "Aprende o ritual Presença do Medo." },
        ],
      },
      {
        nome: "Lâmina Paranormal",
        pagina: 35,
        poderes: [
          { nex: 10, nome: "Lâmina Maldita", efeito: "Aprende Amaldiçoar Arma. Se já o conhece, pode gastar +1 PE ao lançá-lo para reduzir a execução para movimento. Ao conjurá-lo, pode usar Ocultismo em vez de Luta/Pontaria para ataques com a arma amaldiçoada. (texto v1.3)" },
          { nex: 40, nome: "Gladiador Paranormal", efeito: "Ao acertar ataque corpo a corpo em inimigo, recebe 2 PE temporários (máx. por cena = limite de PE); somem no fim da cena." },
          { nex: 65, nome: "Conjuração Marcial", efeito: "1x por rodada, ao lançar ritual de execução padrão, 2 PE para um ataque corpo a corpo como ação livre." },
          { nex: 99, nome: "Lâmina do Medo", efeito: "Aprende o ritual Lâmina do Medo." },
        ],
      },
    ],
  },
]

export const ORIGENS: Origem[] = [
  { id: "academico", nome: "Acadêmico", poder: { nome: "Saber é Poder", custoPe: 2, efeito: "Ao fazer um teste usando Intelecto, pode gastar 2 PE para receber +5 nesse teste." }, pagina: 18 },
  { id: "agente_de_saude", nome: "Agente de Saúde", poder: { nome: "Técnica Medicinal", efeito: "Sempre que cura um personagem, soma seu Intelecto ao total de PV curados." }, pagina: 19 },
  { id: "amnesico", nome: "Amnésico", poder: { nome: "Vislumbres do Passado", efeito: "Teste de Intelecto (DT 10) para reconhecer pessoas ou lugares de antes da perda de memória. Se passar, recebe 1d4 PE temporários e, a critério do mestre, uma informação útil." }, pagina: 19 },
  { id: "artista", nome: "Artista", poder: { nome: "Magnum Opus", efeito: "Determina que uma pessoa numa cena de interação o reconheça; recebe +5 em testes de Presença e de perícias baseadas em Presença contra ela. A critério do mestre, o bônus vale em outras situações em que seria reconhecido." }, pagina: 17 },
  { id: "atleta", nome: "Atleta", poder: { nome: "110%", custoPe: 2, efeito: "Em teste de perícia usando Força ou Agilidade (exceto Luta e Pontaria), pode gastar 2 PE para receber +5." }, pagina: 17 },
  { id: "chef", nome: "Chef", poder: { nome: "Ingrediente Secreto", efeito: "Em interlúdio, pode usar a ação alimentar-se para cozinhar um prato especial: você e todos do grupo que fizeram alimentar-se recebem o benefício de dois pratos (se o mesmo benefício for escolhido duas vezes, acumula)." }, pagina: 17 },
  { id: "criminoso", nome: "Criminoso", poder: { nome: "O Crime Compensa", efeito: "No fim de uma missão, escolha um item encontrado nela. Na próxima missão, pode incluí-lo no inventário sem contar no limite de itens por patente." }, pagina: 17 },
  { id: "cultista_arrependido", nome: "Cultista Arrependido", poder: { nome: "Traços do Outro Lado", efeito: "Possui um poder paranormal à escolha, mas começa o jogo com metade da Sanidade normal da sua classe." }, pagina: 18 },
  { id: "desgarrado", nome: "Desgarrado", poder: { nome: "Calejado", efeito: "+1 PV para cada 5% de NEX." }, pagina: 18 },
  { id: "engenheiro", nome: "Engenheiro", poder: { nome: "Ferramenta Favorita", efeito: "Um item à escolha (exceto armas) conta como uma categoria abaixo (ex.: categoria II conta como I)." }, pagina: 18 },
  { id: "executivo", nome: "Executivo", poder: { nome: "Processo Otimizado", custoPe: 2, efeito: "Em teste de perícia durante um teste estendido, ou numa ação para revisar documentos (físicos ou digitais), pode pagar 2 PE para receber +5." }, pagina: 18 },
  { id: "investigador", nome: "Investigador", poder: { nome: "Faro para Pistas", custoPe: 1, efeito: "Ao fazer teste para procurar pistas, pode gastar 1 PE para receber +5." }, pagina: 19 },
  { id: "lutador", nome: "Lutador", poder: { nome: "Mão Pesada", efeito: "+2 em rolagens de dano com ataques corpo a corpo." }, pagina: 19 },
  { id: "magnata", nome: "Magnata", poder: { nome: "Patrocinador da Ordem", efeito: "Seu limite de crédito é sempre considerado um acima do atual." }, pagina: 19 },
  { id: "mercenario", nome: "Mercenário", poder: { nome: "Posição de Combate", custoPe: 2, efeito: "No primeiro turno de cada cena de ação, pode gastar 2 PE para receber uma ação de movimento adicional." }, pagina: 19 },
  { id: "militar", nome: "Militar", poder: { nome: "Para Bellum", efeito: "+2 em rolagens de dano com armas de fogo." }, pagina: 19 },
  { id: "operario", nome: "Operário", poder: { nome: "Ferramenta de Trabalho", efeito: "Escolha uma arma simples ou tática que, a critério do mestre, sirva como ferramenta da sua profissão. Você sabe usá-la e recebe +1 em testes de ataque, rolagens de dano e margem de ameaça com ela." }, pagina: 19 },
  { id: "policial", nome: "Policial", poder: { nome: "Patrulha", efeito: "+2 em Defesa." }, pagina: 19 },
  { id: "religioso", nome: "Religioso", poder: { nome: "Acalentar", efeito: "+5 em testes de Religião para acalmar. Quando acalma uma pessoa, ela recebe Sanidade igual a 1d6 + sua Presença." }, pagina: 19 },
  { id: "servidor_publico", nome: "Servidor Público", poder: { nome: "Espírito Cívico", custoPe: 1, efeito: "Ao fazer teste para ajudar, pode gastar 1 PE para aumentar o bônus concedido em +2." }, pagina: 19 },
  { id: "teorico_da_conspiracao", nome: "Teórico da Conspiração", poder: { nome: "Eu Já Sabia", efeito: "Resistência a dano mental igual ao seu Intelecto." }, pagina: 19 },
  { id: "ti", nome: "T.I.", poder: { nome: "Motor de Busca", custoPe: 2, efeito: "A critério do mestre, com acesso à internet, pode gastar 2 PE para substituir um teste de perícia qualquer por um teste de Tecnologia." }, pagina: 18 },
  { id: "trabalhador_rural", nome: "Trabalhador Rural", poder: { nome: "Desbravador", custoPe: 2, efeito: "Em teste de Adestramento ou Sobrevivência, pode gastar 2 PE para receber +5. Não sofre penalidade de deslocamento por terreno difícil." }, pagina: 19 },
  { id: "trambiqueiro", nome: "Trambiqueiro", poder: { nome: "Impostor", custoPe: 2, efeito: "Pode gastar 2 PE para substituir um teste de perícia qualquer por um teste de Enganação." }, pagina: 19 },
  { id: "universitario", nome: "Universitário", poder: { nome: "Dedicação", efeito: "+1 PE, e +1 PE adicional a cada NEX ímpar (15%, 25%...). Limite de PE por turno +1 (NEX 5% = 2, NEX 10% = 3...); isso não afeta a DT de seus efeitos." }, pagina: 19 },
  { id: "vitima", nome: "Vítima", poder: { nome: "Cicatrizes Psicológicas", efeito: "+1 de Sanidade para cada 5% de NEX." }, pagina: 19 },
]

export const PODERES_PARANORMAIS: PoderParanormal[] = [
  { nome: "Aprender Ritual", elementoTexto: "Elemento do ritual", efeito: "Aprende um ritual de 1º círculo e pode trocar um ritual conhecido por outro. NEX 45%+: até 2º círculo; NEX 75%+: até 3º círculo. Repetível, sujeito ao limite de rituais (Intelecto). Conta como poder do elemento do ritual.", pagina: 114 },
  { nome: "Resistir a <Elemento>", elementoTexto: "Elemento escolhido", efeito: "Resistência 10 contra um elemento (Conhecimento, Energia, Morte ou Sangue). Conta como poder desse elemento.", afinidade: "Resistência 20.", pagina: 114 },
  { nome: "Expansão de Conhecimento", elemento: "conhecimento", elementoTexto: "Conhecimento", prereq: "Conhecimento 1", efeito: "Aprende um poder de classe de outra classe (cumprindo pré-requisitos).", afinidade: "Aprende um segundo poder de outra classe.", pagina: 114 },
  { nome: "Percepção Paranormal", elemento: "conhecimento", elementoTexto: "Conhecimento", efeito: "Em investigação, ao procurar pistas, pode rolar novamente um dado com resultado menor que 10 (fica com o novo).", afinidade: "Até dois dados.", pagina: 114 },
  { nome: "Precognição", elemento: "conhecimento", elementoTexto: "Conhecimento", prereq: "Conhecimento 1", efeito: "+2 em Defesa e testes de resistência.", afinidade: "Imune a desprevenido.", pagina: 114 },
  { nome: "Sensitivo", elemento: "conhecimento", elementoTexto: "Conhecimento", efeito: "+5 em Diplomacia, Intimidação e Intuição.", afinidade: "Em testes opostos com essas perícias, o oponente sofre –1d20.", pagina: 114 },
  { nome: "Visão do Oculto", elemento: "conhecimento", elementoTexto: "Conhecimento", efeito: "+5 em Percepção e enxerga no escuro.", afinidade: "Ignora camuflagem.", pagina: 115 },
  { nome: "Afortunado", elemento: "energia", elementoTexto: "Energia", efeito: "1x por rolagem, rola novamente um resultado 1 em qualquer dado que não seja d20.", afinidade: "Também 1x por teste, rola novamente um 1 em d20.", pagina: 115 },
  { nome: "Campo Protetor", elemento: "energia", elementoTexto: "Energia", prereq: "Energia 1", efeito: "Ao usar esquiva, 1 PE para +5 em Defesa.", afinidade: "Também +5 em Reflexos e, até o início do próximo turno, passar em Reflexos que reduziria dano à metade anula o dano.", pagina: 115 },
  { nome: "Causalidade Fortuita", elemento: "energia", elementoTexto: "Energia", efeito: "Em investigação, DT para procurar pistas –5 até encontrar uma pista.", afinidade: "DT sempre –5.", pagina: 115 },
  { nome: "Golpe de Sorte", elemento: "energia", elementoTexto: "Energia", prereq: "Energia 1", efeito: "+1 na margem de ameaça dos seus ataques.", afinidade: "+1 no multiplicador de crítico.", pagina: 115 },
  { nome: "Manipular Entropia", elemento: "energia", elementoTexto: "Energia", prereq: "Energia 1", efeito: "Quando outro ser em alcance curto faz teste de perícia, 2 PE para fazê-lo rolar novamente um dos dados.", afinidade: "Rola novamente todos os dados que você escolher.", pagina: 115 },
  { nome: "Encarar a Morte", elemento: "morte", elementoTexto: "Morte", efeito: "Em cenas de ação, limite de PE por turno +1 (não afeta DT).", afinidade: "+2 (total +3).", pagina: 115 },
  { nome: "Escapar da Morte", elemento: "morte", elementoTexto: "Morte", prereq: "Morte 1", efeito: "1x por cena, dano que o deixaria com 0 PV o deixa com 1 PV (não funciona contra dano massivo).", afinidade: "Evita o dano completamente; contra dano massivo, fica com 1 PV.", pagina: 115 },
  { nome: "Potencial Aprimorado", elemento: "morte", elementoTexto: "Morte", efeito: "+1 PE por NEX (retroativo e cresce ao subir; ex.: escolhido em NEX 30% = +6 PE).", afinidade: "+2 PE por NEX no total.", pagina: 115 },
  { nome: "Potencial Reaproveitado", elemento: "morte", elementoTexto: "Morte", efeito: "1x por rodada, ao passar em teste de resistência, ganha 2 PE temporários cumulativos (somem no fim da cena).", afinidade: "3 PE temporários.", pagina: 115 },
  { nome: "Surto Temporal", elemento: "morte", elementoTexto: "Morte", prereq: "Morte 2", efeito: "1x por cena, no seu turno, 3 PE para uma ação padrão adicional.", afinidade: "1x por turno.", pagina: 115 },
  { nome: "Anatomia Insana", elemento: "sangue", elementoTexto: "Sangue", prereq: "Sangue 2", efeito: "50% de chance (par em 1d4) de ignorar o dano extra de crítico ou ataque furtivo.", afinidade: "Imune a críticos e ataques furtivos.", pagina: 116 },
  { nome: "Arma de Sangue", elemento: "sangue", elementoTexto: "Sangue", efeito: "Ação de movimento + 2 PE: garras, chifres ou lâmina de sangue (arma simples, corpo a corpo, leve, sem empunhar, 1d6 de Sangue) até o fim da cena. 1x por turno, ao usar agredir, 1 PE para ataque adicional com ela.", afinidade: "A arma fica permanente e causa 1d10 de Sangue.", pagina: 116 },
  { nome: "Sangue de Ferro", elemento: "sangue", elementoTexto: "Sangue", efeito: "+2 PV por NEX (retroativo e cresce ao subir; ex.: escolhido em NEX 50% = +20 PV).", afinidade: "+5 em Fortitude e imune a venenos e doenças.", pagina: 116 },
  { nome: "Sangue Fervente", elemento: "sangue", elementoTexto: "Sangue", prereq: "Sangue 2", efeito: "Enquanto machucado, +1 em Agilidade ou Força (escolha a cada ativação).", afinidade: "Bônus +2.", pagina: 116 },
  { nome: "Sangue Vivo", elemento: "sangue", elementoTexto: "Sangue", prereq: "Sangue 1", efeito: "Na primeira vez que fica machucado na cena, cura acelerada 2 (nunca acima de metade dos PV; termina no fim da cena ou ao deixar de estar machucado).", afinidade: "Cura acelerada 5.", pagina: 116 },
]
