import type { ItemCatalogo } from '@/types/itens'

/**
 * Catálogo de itens do livro Ordem Paranormal RPG v1.3 (Cap. 3 e itens amaldiçoados).
 * Convertido dos JSON das skills (`op-equipamento/data/armas.json`, `equipamentos.json`,
 * `op-paranormal/data/itens-amaldicoados.json`), via o protótipo da TelaInventario do design system.
 * Só nomes, valores mecânicos e resumos curtos (R-03). A Coronhada fica de fora por não ser um item.
 */
export const CATALOGO: ItemCatalogo[] = [
  {
    "catalogoId": "arma:faca",
    "grupo": "arma",
    "nome": "Faca",
    "categoria": 0,
    "espacos": 1,
    "descricao": "Facas de cozinha pequenas: 1d3.",
    "dano": "1d4",
    "tipoDano": "Corte",
    "arma": {
      "tipo": "corpo_a_corpo",
      "proficiencia": "simples",
      "empunhadura": "leve",
      "criticoMargem": 19,
      "criticoMult": 2,
      "alcance": "curto",
      "habilidades": [
        "agil",
        "arremessavel"
      ]
    }
  },
  {
    "catalogoId": "arma:martelo",
    "grupo": "arma",
    "nome": "Martelo",
    "categoria": 0,
    "espacos": 1,
    "dano": "1d6",
    "tipoDano": "Impacto",
    "arma": {
      "tipo": "corpo_a_corpo",
      "proficiencia": "simples",
      "empunhadura": "leve",
      "criticoMargem": 20,
      "criticoMult": 2
    }
  },
  {
    "catalogoId": "arma:punhal",
    "grupo": "arma",
    "nome": "Punhal",
    "categoria": 0,
    "espacos": 1,
    "dano": "1d4",
    "tipoDano": "Perfuração",
    "arma": {
      "tipo": "corpo_a_corpo",
      "proficiencia": "simples",
      "empunhadura": "leve",
      "criticoMargem": 20,
      "criticoMult": 3,
      "habilidades": [
        "agil"
      ]
    }
  },
  {
    "catalogoId": "arma:bastao",
    "grupo": "arma",
    "nome": "Bastão",
    "categoria": 0,
    "espacos": 1,
    "dano": "1d6",
    "tipoDano": "Impacto",
    "arma": {
      "tipo": "corpo_a_corpo",
      "proficiencia": "simples",
      "empunhadura": "uma_mao",
      "criticoMargem": 20,
      "criticoMult": 2,
      "danoSecundario": "1d8"
    }
  },
  {
    "catalogoId": "arma:machete",
    "grupo": "arma",
    "nome": "Machete",
    "categoria": 0,
    "espacos": 1,
    "dano": "1d6",
    "tipoDano": "Corte",
    "arma": {
      "tipo": "corpo_a_corpo",
      "proficiencia": "simples",
      "empunhadura": "uma_mao",
      "criticoMargem": 19,
      "criticoMult": 2
    }
  },
  {
    "catalogoId": "arma:lanca",
    "grupo": "arma",
    "nome": "Lança",
    "categoria": 0,
    "espacos": 1,
    "dano": "1d6",
    "tipoDano": "Perfuração",
    "arma": {
      "tipo": "corpo_a_corpo",
      "proficiencia": "simples",
      "empunhadura": "uma_mao",
      "criticoMargem": 20,
      "criticoMult": 2,
      "alcance": "curto",
      "habilidades": [
        "arremessavel"
      ]
    }
  },
  {
    "catalogoId": "arma:cajado",
    "grupo": "arma",
    "nome": "Cajado",
    "categoria": 0,
    "espacos": 2,
    "descricao": "Pode ser usado com Combater com Duas Armas como se fosse uma arma de uma mão e uma arma leve.",
    "dano": "1d6/1d6",
    "tipoDano": "Impacto",
    "arma": {
      "tipo": "corpo_a_corpo",
      "proficiencia": "simples",
      "empunhadura": "duas_maos",
      "criticoMargem": 20,
      "criticoMult": 2,
      "habilidades": [
        "agil"
      ]
    }
  },
  {
    "catalogoId": "arma:arco",
    "grupo": "arma",
    "nome": "Arco",
    "categoria": 0,
    "espacos": 2,
    "dano": "1d6",
    "tipoDano": "Perfuração",
    "arma": {
      "tipo": "disparo",
      "proficiencia": "simples",
      "empunhadura": "duas_maos",
      "criticoMargem": 20,
      "criticoMult": 3,
      "alcance": "medio",
      "municao": "Flechas"
    }
  },
  {
    "catalogoId": "arma:besta",
    "grupo": "arma",
    "nome": "Besta",
    "categoria": 0,
    "espacos": 2,
    "descricao": "Recarregar: ação de movimento a cada disparo.",
    "dano": "1d8",
    "tipoDano": "Perfuração",
    "arma": {
      "tipo": "disparo",
      "proficiencia": "simples",
      "empunhadura": "duas_maos",
      "criticoMargem": 19,
      "criticoMult": 2,
      "alcance": "medio",
      "municao": "Flechas"
    }
  },
  {
    "catalogoId": "arma:pistola",
    "grupo": "arma",
    "nome": "Pistola",
    "categoria": 1,
    "espacos": 1,
    "dano": "1d12",
    "tipoDano": "Balístico",
    "arma": {
      "tipo": "fogo",
      "proficiencia": "simples",
      "empunhadura": "leve",
      "criticoMargem": 18,
      "criticoMult": 2,
      "alcance": "curto",
      "municao": "Balas curtas"
    }
  },
  {
    "catalogoId": "arma:revolver",
    "grupo": "arma",
    "nome": "Revólver",
    "categoria": 1,
    "espacos": 1,
    "dano": "2d6",
    "tipoDano": "Balístico",
    "arma": {
      "tipo": "fogo",
      "proficiencia": "simples",
      "empunhadura": "leve",
      "criticoMargem": 19,
      "criticoMult": 3,
      "alcance": "curto",
      "municao": "Balas curtas"
    }
  },
  {
    "catalogoId": "arma:fuzil-de-caca",
    "grupo": "arma",
    "nome": "Fuzil de caça",
    "categoria": 1,
    "espacos": 2,
    "dano": "2d8",
    "tipoDano": "Balístico",
    "arma": {
      "tipo": "fogo",
      "proficiencia": "simples",
      "empunhadura": "duas_maos",
      "criticoMargem": 19,
      "criticoMult": 3,
      "alcance": "medio",
      "municao": "Balas longas"
    }
  },
  {
    "catalogoId": "arma:machadinha",
    "grupo": "arma",
    "nome": "Machadinha",
    "categoria": 0,
    "espacos": 1,
    "dano": "1d6",
    "tipoDano": "Corte",
    "arma": {
      "tipo": "corpo_a_corpo",
      "proficiencia": "tatica",
      "empunhadura": "leve",
      "criticoMargem": 20,
      "criticoMult": 3,
      "alcance": "curto",
      "habilidades": [
        "arremessavel"
      ]
    }
  },
  {
    "catalogoId": "arma:nunchaku",
    "grupo": "arma",
    "nome": "Nunchaku",
    "categoria": 0,
    "espacos": 1,
    "dano": "1d8",
    "tipoDano": "Impacto",
    "arma": {
      "tipo": "corpo_a_corpo",
      "proficiencia": "tatica",
      "empunhadura": "leve",
      "criticoMargem": 20,
      "criticoMult": 2,
      "habilidades": [
        "agil"
      ]
    }
  },
  {
    "catalogoId": "arma:corrente",
    "grupo": "arma",
    "nome": "Corrente",
    "categoria": 0,
    "espacos": 1,
    "descricao": "+2 em testes para desarmar e derrubar.",
    "dano": "1d8",
    "tipoDano": "Impacto",
    "arma": {
      "tipo": "corpo_a_corpo",
      "proficiencia": "tatica",
      "empunhadura": "uma_mao",
      "criticoMargem": 20,
      "criticoMult": 2
    }
  },
  {
    "catalogoId": "arma:espada",
    "grupo": "arma",
    "nome": "Espada",
    "categoria": 1,
    "espacos": 1,
    "dano": "1d8",
    "tipoDano": "Corte",
    "arma": {
      "tipo": "corpo_a_corpo",
      "proficiencia": "tatica",
      "empunhadura": "uma_mao",
      "criticoMargem": 19,
      "criticoMult": 2,
      "danoSecundario": "1d10"
    }
  },
  {
    "catalogoId": "arma:florete",
    "grupo": "arma",
    "nome": "Florete",
    "categoria": 1,
    "espacos": 1,
    "dano": "1d6",
    "tipoDano": "Corte",
    "arma": {
      "tipo": "corpo_a_corpo",
      "proficiencia": "tatica",
      "empunhadura": "uma_mao",
      "criticoMargem": 18,
      "criticoMult": 2,
      "habilidades": [
        "agil"
      ]
    }
  },
  {
    "catalogoId": "arma:machado",
    "grupo": "arma",
    "nome": "Machado",
    "categoria": 1,
    "espacos": 1,
    "dano": "1d8",
    "tipoDano": "Corte",
    "arma": {
      "tipo": "corpo_a_corpo",
      "proficiencia": "tatica",
      "empunhadura": "uma_mao",
      "criticoMargem": 20,
      "criticoMult": 3
    }
  },
  {
    "catalogoId": "arma:maca",
    "grupo": "arma",
    "nome": "Maça",
    "categoria": 1,
    "espacos": 1,
    "dano": "2d4",
    "tipoDano": "Impacto",
    "arma": {
      "tipo": "corpo_a_corpo",
      "proficiencia": "tatica",
      "empunhadura": "uma_mao",
      "criticoMargem": 20,
      "criticoMult": 2
    }
  },
  {
    "catalogoId": "arma:acha",
    "grupo": "arma",
    "nome": "Acha",
    "categoria": 1,
    "espacos": 2,
    "dano": "1d12",
    "tipoDano": "Corte",
    "arma": {
      "tipo": "corpo_a_corpo",
      "proficiencia": "tatica",
      "empunhadura": "duas_maos",
      "criticoMargem": 20,
      "criticoMult": 3
    }
  },
  {
    "catalogoId": "arma:gadanho",
    "grupo": "arma",
    "nome": "Gadanho",
    "categoria": 1,
    "espacos": 2,
    "dano": "2d4",
    "tipoDano": "Corte",
    "arma": {
      "tipo": "corpo_a_corpo",
      "proficiencia": "tatica",
      "empunhadura": "duas_maos",
      "criticoMargem": 20,
      "criticoMult": 4
    }
  },
  {
    "catalogoId": "arma:katana",
    "grupo": "arma",
    "nome": "Katana",
    "categoria": 1,
    "espacos": 2,
    "descricao": "Veterano em Luta pode usá-la com uma mão.",
    "dano": "1d10",
    "tipoDano": "Corte",
    "arma": {
      "tipo": "corpo_a_corpo",
      "proficiencia": "tatica",
      "empunhadura": "duas_maos",
      "criticoMargem": 19,
      "criticoMult": 2,
      "habilidades": [
        "agil"
      ]
    }
  },
  {
    "catalogoId": "arma:marreta",
    "grupo": "arma",
    "nome": "Marreta",
    "categoria": 1,
    "espacos": 2,
    "descricao": "Use também para picaretas e outras ferramentas de construção.",
    "dano": "3d4",
    "tipoDano": "Impacto",
    "arma": {
      "tipo": "corpo_a_corpo",
      "proficiencia": "tatica",
      "empunhadura": "duas_maos",
      "criticoMargem": 20,
      "criticoMult": 2
    }
  },
  {
    "catalogoId": "arma:montante",
    "grupo": "arma",
    "nome": "Montante",
    "categoria": 1,
    "espacos": 2,
    "dano": "2d6",
    "tipoDano": "Corte",
    "arma": {
      "tipo": "corpo_a_corpo",
      "proficiencia": "tatica",
      "empunhadura": "duas_maos",
      "criticoMargem": 19,
      "criticoMult": 2
    }
  },
  {
    "catalogoId": "arma:motosserra",
    "grupo": "arma",
    "nome": "Motosserra",
    "categoria": 1,
    "espacos": 2,
    "descricao": "Cada 6 no dano rola um dado adicional (explosivo). Impõe -1d20 nos ataques. Ligar: ação de movimento.",
    "dano": "3d6",
    "tipoDano": "Corte",
    "arma": {
      "tipo": "corpo_a_corpo",
      "proficiencia": "tatica",
      "empunhadura": "duas_maos",
      "criticoMargem": 20,
      "criticoMult": 2
    }
  },
  {
    "catalogoId": "arma:arco-composto",
    "grupo": "arma",
    "nome": "Arco composto",
    "categoria": 1,
    "espacos": 2,
    "descricao": "Soma Força ao dano (exceção entre armas de disparo).",
    "dano": "1d10",
    "tipoDano": "Perfuração",
    "arma": {
      "tipo": "disparo",
      "proficiencia": "tatica",
      "empunhadura": "duas_maos",
      "criticoMargem": 20,
      "criticoMult": 3,
      "alcance": "medio",
      "municao": "Flechas"
    }
  },
  {
    "catalogoId": "arma:balestra",
    "grupo": "arma",
    "nome": "Balestra",
    "categoria": 1,
    "espacos": 2,
    "descricao": "Recarregar: ação de movimento a cada disparo.",
    "dano": "1d12",
    "tipoDano": "Perfuração",
    "arma": {
      "tipo": "disparo",
      "proficiencia": "tatica",
      "empunhadura": "duas_maos",
      "criticoMargem": 19,
      "criticoMult": 2,
      "alcance": "medio",
      "municao": "Flechas"
    }
  },
  {
    "catalogoId": "arma:submetralhadora",
    "grupo": "arma",
    "nome": "Submetralhadora",
    "categoria": 1,
    "espacos": 1,
    "dano": "2d6",
    "tipoDano": "Balístico",
    "arma": {
      "tipo": "fogo",
      "proficiencia": "tatica",
      "empunhadura": "uma_mao",
      "criticoMargem": 19,
      "criticoMult": 3,
      "alcance": "curto",
      "municao": "Balas curtas",
      "habilidades": [
        "automatica"
      ]
    }
  },
  {
    "catalogoId": "arma:espingarda",
    "grupo": "arma",
    "nome": "Espingarda",
    "categoria": 1,
    "espacos": 2,
    "descricao": "Metade do dano em alcance médio ou maior.",
    "dano": "4d6",
    "tipoDano": "Balístico",
    "arma": {
      "tipo": "fogo",
      "proficiencia": "tatica",
      "empunhadura": "duas_maos",
      "criticoMargem": 20,
      "criticoMult": 3,
      "alcance": "curto",
      "municao": "Cartuchos"
    }
  },
  {
    "catalogoId": "arma:fuzil-de-assalto",
    "grupo": "arma",
    "nome": "Fuzil de assalto",
    "categoria": 2,
    "espacos": 2,
    "dano": "2d10",
    "tipoDano": "Balístico",
    "arma": {
      "tipo": "fogo",
      "proficiencia": "tatica",
      "empunhadura": "duas_maos",
      "criticoMargem": 19,
      "criticoMult": 3,
      "alcance": "medio",
      "municao": "Balas longas",
      "habilidades": [
        "automatica"
      ]
    }
  },
  {
    "catalogoId": "arma:fuzil-de-precisao",
    "grupo": "arma",
    "nome": "Fuzil de precisão",
    "categoria": 3,
    "espacos": 2,
    "descricao": "Veterano em Pontaria que mirar: +5 na margem de ameaça.",
    "dano": "2d10",
    "tipoDano": "Balístico",
    "arma": {
      "tipo": "fogo",
      "proficiencia": "tatica",
      "empunhadura": "duas_maos",
      "criticoMargem": 19,
      "criticoMult": 3,
      "alcance": "longo",
      "municao": "Balas longas"
    }
  },
  {
    "catalogoId": "arma:bazuca",
    "grupo": "arma",
    "nome": "Bazuca",
    "categoria": 3,
    "espacos": 2,
    "descricao": "Dano no alvo e em todos num raio de 3 m (esses, não o alvo direto, fazem Reflexos DT Agi para metade). Pode mirar num ponto em alcance médio sem rolar ataque (não acerta ninguém diretamente). Recarregar: movimento a cada disparo.",
    "dano": "10d8",
    "tipoDano": "Impacto",
    "arma": {
      "tipo": "fogo",
      "proficiencia": "pesada",
      "empunhadura": "duas_maos",
      "criticoMargem": 20,
      "criticoMult": 2,
      "alcance": "medio",
      "municao": "Foguete"
    }
  },
  {
    "catalogoId": "arma:lanca-chamas",
    "grupo": "arma",
    "nome": "Lança-chamas",
    "categoria": 3,
    "espacos": 2,
    "descricao": "Linha de 1,5 m de largura até alcance curto; um teste de ataque contra a Defesa de todos na área; atingidos ficam em chamas.",
    "dano": "6d6",
    "tipoDano": "Fogo",
    "arma": {
      "tipo": "fogo",
      "proficiencia": "pesada",
      "empunhadura": "duas_maos",
      "criticoMargem": 20,
      "criticoMult": 2,
      "alcance": "curto",
      "municao": "Combustível"
    }
  },
  {
    "catalogoId": "arma:metralhadora",
    "grupo": "arma",
    "nome": "Metralhadora",
    "categoria": 2,
    "espacos": 2,
    "descricao": "Exige Força 4+ ou ação de movimento para apoiar no tripé; senão -5 nos ataques.",
    "dano": "2d12",
    "tipoDano": "Balístico",
    "arma": {
      "tipo": "fogo",
      "proficiencia": "pesada",
      "empunhadura": "duas_maos",
      "criticoMargem": 19,
      "criticoMult": 3,
      "alcance": "medio",
      "municao": "Balas longas",
      "habilidades": [
        "automatica"
      ]
    }
  },
  {
    "catalogoId": "municao:balas-curtas",
    "grupo": "municao",
    "nome": "Balas curtas",
    "categoria": 0,
    "espacos": 1,
    "descricao": "Dura 2 cenas. Usada em pistolas, revólveres, submetralhadoras."
  },
  {
    "catalogoId": "municao:balas-longas",
    "grupo": "municao",
    "nome": "Balas longas",
    "categoria": 1,
    "espacos": 1,
    "descricao": "Dura 1 cena. Usada em fuzis e metralhadoras."
  },
  {
    "catalogoId": "municao:cartuchos",
    "grupo": "municao",
    "nome": "Cartuchos",
    "categoria": 1,
    "espacos": 1,
    "descricao": "Dura 1 cena. Usada em espingardas."
  },
  {
    "catalogoId": "municao:combustivel",
    "grupo": "municao",
    "nome": "Combustível",
    "categoria": 1,
    "espacos": 1,
    "descricao": "Dura 1 cena. Usada em lança-chamas."
  },
  {
    "catalogoId": "municao:flechas",
    "grupo": "municao",
    "nome": "Flechas",
    "categoria": 0,
    "espacos": 1,
    "descricao": "Dura 1 missão. Usada em arcos e bestas."
  },
  {
    "catalogoId": "municao:foguete",
    "grupo": "municao",
    "nome": "Foguete",
    "categoria": 1,
    "espacos": 1,
    "descricao": "Dura 1 disparo. Usada em bazucas."
  },
  {
    "catalogoId": "protecao:protecao-leve",
    "grupo": "protecao",
    "nome": "Proteção leve",
    "categoria": 1,
    "espacos": 2,
    "descricao": "+5 Defesa. Jaqueta de couro pesada ou colete de kevlar."
  },
  {
    "catalogoId": "protecao:protecao-pesada",
    "grupo": "protecao",
    "nome": "Proteção pesada",
    "categoria": 2,
    "espacos": 5,
    "descricao": "+10 Defesa."
  },
  {
    "catalogoId": "protecao:escudo",
    "grupo": "protecao",
    "nome": "Escudo",
    "categoria": 1,
    "espacos": 2,
    "descricao": "+2 Defesa. Empunhado em uma mão; acumula com proteção."
  },
  {
    "catalogoId": "acessorio:kit-de-pericia",
    "grupo": "acessorio",
    "nome": "Kit de perícia",
    "categoria": 0,
    "espacos": 1,
    "descricao": "Necessário para certas perícias/usos; sem ele -5. Há um kit para cada perícia que o exige."
  },
  {
    "catalogoId": "acessorio:utensilio",
    "grupo": "acessorio",
    "nome": "Utensílio",
    "categoria": 1,
    "espacos": 1,
    "descricao": "+2 em uma perícia (exceto Luta e Pontaria); precisa ser empunhado. Mestre aprova."
  },
  {
    "catalogoId": "acessorio:vestimenta",
    "grupo": "acessorio",
    "nome": "Vestimenta",
    "categoria": 1,
    "espacos": 1,
    "descricao": "+2 em uma perícia (exceto Luta e Pontaria). Máx. 2 vestimentas com bônus ao mesmo tempo. Vestir/despir: ação completa."
  },
  {
    "catalogoId": "explosivo:granada-de-atordoamento",
    "grupo": "explosivo",
    "nome": "Granada de atordoamento",
    "categoria": 0,
    "espacos": 1,
    "descricao": "Raio 6 m em ponto em alcance médio (ação padrão, empunhada): atordoados 1 rodada (Fortitude DT Agi reduz para ofuscado e surdo por 1 rodada)."
  },
  {
    "catalogoId": "explosivo:granada-de-fragmentacao",
    "grupo": "explosivo",
    "nome": "Granada de fragmentação",
    "categoria": 1,
    "espacos": 1,
    "descricao": "Raio 6 m: 8d6 de perfuração (Reflexos DT Agi metade).",
    "dano": "8d6",
    "tipoDano": "Perfuração"
  },
  {
    "catalogoId": "explosivo:granada-de-fumaca",
    "grupo": "explosivo",
    "nome": "Granada de fumaça",
    "categoria": 0,
    "espacos": 1,
    "descricao": "Raio 6 m: seres na área ficam cegos e com camuflagem total; dura 2 rodadas."
  },
  {
    "catalogoId": "explosivo:granada-incendiaria",
    "grupo": "explosivo",
    "nome": "Granada incendiária",
    "categoria": 1,
    "espacos": 1,
    "descricao": "Raio 6 m: 6d6 de fogo e em chamas (Reflexos DT Agi metade e evita em chamas).",
    "dano": "6d6",
    "tipoDano": "Fogo"
  },
  {
    "catalogoId": "explosivo:mina-antipessoal",
    "grupo": "explosivo",
    "nome": "Mina antipessoal",
    "categoria": 1,
    "espacos": 1,
    "descricao": "Instalar: ação completa + Tática DT 15 (falha gasta a mina). Detonar: ação padrão a até alcance longo. Cone de 6 m: 12d6 de perfuração (Reflexos DT Int metade). Achar: Percepção DT = resultado da instalação.",
    "dano": "12d6",
    "tipoDano": "Perfuração"
  },
  {
    "catalogoId": "operacional:algemas",
    "grupo": "operacional",
    "nome": "Algemas",
    "categoria": 0,
    "espacos": 1,
    "descricao": "Prender quem não está indefeso: empunhar, agarrar e vencer novo teste de agarrar. Dois pulsos: -5 em testes com as mãos e impede conjuração; ou um pulso num objeto imóvel. Escapar: Acrobacia DT 30."
  },
  {
    "catalogoId": "operacional:arpeu",
    "grupo": "operacional",
    "nome": "Arpéu",
    "categoria": 0,
    "espacos": 1,
    "descricao": "Prender: Pontaria DT 15. Subir com corda: +5 em Atletismo."
  },
  {
    "catalogoId": "operacional:bandoleira",
    "grupo": "operacional",
    "nome": "Bandoleira",
    "categoria": 1,
    "espacos": 1,
    "descricao": "1x por rodada, saca ou guarda um item como ação livre."
  },
  {
    "catalogoId": "operacional:binoculos",
    "grupo": "operacional",
    "nome": "Binóculos",
    "categoria": 0,
    "espacos": 1,
    "descricao": "+5 em Percepção para observar coisas distantes."
  },
  {
    "catalogoId": "operacional:bloqueador-de-sinal",
    "grupo": "operacional",
    "nome": "Bloqueador de sinal",
    "categoria": 1,
    "espacos": 1,
    "descricao": "Celulares em alcance médio não se conectam."
  },
  {
    "catalogoId": "operacional:cicatrizante",
    "grupo": "operacional",
    "nome": "Cicatrizante",
    "categoria": 1,
    "espacos": 1,
    "descricao": "Ação padrão, consumível: cura 2d8+2 PV em você ou ser adjacente."
  },
  {
    "catalogoId": "operacional:corda",
    "grupo": "operacional",
    "nome": "Corda",
    "categoria": 0,
    "espacos": 1,
    "descricao": "10 m; +5 em Atletismo para descer buracos/prédios; amarrar."
  },
  {
    "catalogoId": "operacional:equipamento-de-sobrevivencia",
    "grupo": "operacional",
    "nome": "Equipamento de sobrevivência",
    "categoria": 0,
    "espacos": 2,
    "descricao": "+5 em Sobrevivência para acampar e orientar-se; permite esses testes sem treino."
  },
  {
    "catalogoId": "operacional:lanterna-tatica",
    "grupo": "operacional",
    "nome": "Lanterna tática",
    "categoria": 1,
    "espacos": 1,
    "descricao": "Cone de 9 m. Ação de movimento: ofusca ser em alcance curto por 1 rodada (depois imune na cena)."
  },
  {
    "catalogoId": "operacional:mascara-de-gas",
    "grupo": "operacional",
    "nome": "Máscara de gás",
    "categoria": 0,
    "espacos": 1,
    "descricao": "+10 em Fortitude contra efeitos que dependam de respiração."
  },
  {
    "catalogoId": "operacional:mochila-militar",
    "grupo": "operacional",
    "nome": "Mochila militar",
    "categoria": 1,
    "espacos": 0,
    "descricao": "Não ocupa espaço; +2 espaços de capacidade de carga."
  },
  {
    "catalogoId": "operacional:oculos-de-visao-termica",
    "grupo": "operacional",
    "nome": "Óculos de visão térmica",
    "categoria": 1,
    "espacos": 1,
    "descricao": "Elimina a penalidade em testes por camuflagem."
  },
  {
    "catalogoId": "operacional:pe-de-cabra",
    "grupo": "operacional",
    "nome": "Pé de cabra",
    "categoria": 0,
    "espacos": 1,
    "descricao": "+5 em testes de Força para arrombar portas; em combate conta como bastão."
  },
  {
    "catalogoId": "operacional:pistola-de-dardos",
    "grupo": "operacional",
    "nome": "Pistola de dardos",
    "categoria": 1,
    "espacos": 1,
    "descricao": "Arma leve, alcance curto; ataque à distância. Acerto: inconsciente até o fim da cena (Fortitude DT Agi reduz para desprevenido e lento 1 rodada). Vem com 2 dardos; caixa extra com 2 = categoria 0, 1 espaço."
  },
  {
    "catalogoId": "operacional:pistola-sinalizadora",
    "grupo": "operacional",
    "nome": "Pistola sinalizadora",
    "categoria": 0,
    "espacos": 1,
    "descricao": "Sinalizador; como arma de disparo leve, alcance curto, 2d6 de fogo. 2 cargas; caixa extra com 2 = categoria 0, 1 espaço.",
    "dano": "2d6",
    "tipoDano": "Fogo"
  },
  {
    "catalogoId": "operacional:soqueira",
    "grupo": "operacional",
    "nome": "Soqueira",
    "categoria": 0,
    "espacos": 1,
    "descricao": "+1 no dano desarmado e o torna letal. Aceita modificações e maldições de armas corpo a corpo."
  },
  {
    "catalogoId": "operacional:spray-de-pimenta",
    "grupo": "operacional",
    "nome": "Spray de pimenta",
    "categoria": 1,
    "espacos": 1,
    "descricao": "Ação padrão, ser adjacente: cego 1d4 rodadas (Fortitude DT Agi evita). 2 usos."
  },
  {
    "catalogoId": "operacional:taser",
    "grupo": "operacional",
    "nome": "Taser",
    "categoria": 1,
    "espacos": 1,
    "descricao": "Ação padrão, ser adjacente: 1d6 de eletricidade e atordoado 1 rodada (Fortitude DT Agi evita). 2 usos.",
    "dano": "1d6",
    "tipoDano": "Eletricidade"
  },
  {
    "catalogoId": "operacional:traje-hazmat",
    "grupo": "operacional",
    "nome": "Traje hazmat",
    "categoria": 1,
    "espacos": 2,
    "descricao": "+5 em resistência contra efeitos ambientais e resistência a químico 10."
  },
  {
    "catalogoId": "paranormal:amarras-de-elemento",
    "grupo": "paranormal",
    "nome": "Amarras de (elemento)",
    "categoria": 2,
    "espacos": 1,
    "descricao": "Contra criaturas vulneráveis ao elemento. Armadilha: gasta as amarras, ação completa e 2 PE; área 3x3 m; criatura que atravessa pela 1ª vez no turno faz Reflexos (DT Int) ou fica imóvel até o fim da cena (mesmo passando, é terreno difícil). Laçar: ação padrão + 1 PE, criatura em alcance curto faz Vontade (DT Agi) ou fica paralisada até o início do próximo turno, quando repete; manter custa 1 PE/rodada."
  },
  {
    "catalogoId": "paranormal:camera-de-aura-paranormal",
    "grupo": "paranormal",
    "nome": "Câmera de aura paranormal",
    "categoria": 2,
    "espacos": 1,
    "descricao": "Foto: ação padrão + 1 PE; revela auras paranormais em pessoas e objetos, na cor do elemento."
  },
  {
    "catalogoId": "paranormal:componentes-ritualisticos-de-elemento",
    "grupo": "paranormal",
    "nome": "Componentes ritualísticos de (elemento)",
    "categoria": 0,
    "espacos": 1,
    "descricao": "Necessários para conjurar rituais do elemento (Sangue, Morte, Conhecimento ou Energia; não existem de Medo)."
  },
  {
    "catalogoId": "paranormal:emissor-de-pulsos-paranormais",
    "grupo": "paranormal",
    "nome": "Emissor de pulsos paranormais",
    "categoria": 2,
    "espacos": 1,
    "descricao": "Ação completa + 1 PE: pulso de um elemento atrai criaturas desse elemento e afasta as do elemento oposto (Vontade DT Pre evita)."
  },
  {
    "catalogoId": "paranormal:escuta-de-ruidos-paranormais",
    "grupo": "paranormal",
    "nome": "Escuta de ruídos paranormais",
    "categoria": 2,
    "espacos": 1,
    "descricao": "Ação completa + 2 PE: grava ruídos paranormais por até 24 h; ouvir dá +5 em Ocultismo para identificar criatura."
  },
  {
    "catalogoId": "paranormal:medidor-de-estabilidade-da-membrana",
    "grupo": "paranormal",
    "nome": "Medidor de estabilidade da membrana",
    "categoria": 2,
    "espacos": 1,
    "descricao": "Treinado em Ocultismo avalia o estado da Membrana numa área (p. 97); indicativo, não definitivo. (adicionado na v1.3)"
  },
  {
    "catalogoId": "paranormal:scanner-de-manifestacao-paranormal-de-elemento",
    "grupo": "paranormal",
    "nome": "Scanner de manifestação paranormal de (elemento)",
    "categoria": 2,
    "espacos": 1,
    "descricao": "Ativar: ação padrão; consome 1 PE por rodada; indica a direção de todas as manifestações ativas do elemento em alcance longo (inclusive criaturas que o têm como complemento)."
  },
  {
    "catalogoId": "amaldicoado:coracao-pulsante",
    "grupo": "amaldicoado",
    "nome": "Coração Pulsante",
    "categoria": 2,
    "espacos": 1,
    "descricao": "Empunhado, ao sofrer dano, reação para reduzi-lo à metade. Cada uso: Fortitude DT 15 (+5 por uso adicional no dia) ou o item é destruído. Precisa ser drenado 1x por dia.",
    "elemento": "Sangue"
  },
  {
    "catalogoId": "amaldicoado:coroa-de-espinhos",
    "grupo": "amaldicoado",
    "nome": "Coroa de Espinhos",
    "categoria": 2,
    "espacos": 1,
    "descricao": "1x por rodada, reação: transforma dano mental que sofreria em dano de Sangue; não recupera SAN por descanso enquanto vestida. Ativa após uma semana vestida.",
    "elemento": "Sangue"
  },
  {
    "catalogoId": "amaldicoado:frasco-de-vitalidade",
    "grupo": "amaldicoado",
    "nome": "Frasco de Vitalidade",
    "categoria": 2,
    "espacos": 1,
    "descricao": "1 minuto e até 20 de dano para encher com seu sangue. Ação padrão para beber: recupera os PV armazenados; Fortitude DT 20 ou enjoado 1 rodada.",
    "elemento": "Sangue"
  },
  {
    "catalogoId": "amaldicoado:perola-de-sangue",
    "grupo": "amaldicoado",
    "nome": "Pérola de Sangue",
    "categoria": 2,
    "espacos": 1,
    "descricao": "Ação de movimento para absorver: +5 em testes de Agi, For e Vig (e perícias delas) até o fim da cena. Depois, Fortitude DT 20: falha = fatigado até o fim do dia; falha por 5+ = parada cardíaca (morrendo); se morrer, vira criatura de Sangue.",
    "elemento": "Sangue"
  },
  {
    "catalogoId": "amaldicoado:punhos-enraivecidos",
    "grupo": "amaldicoado",
    "nome": "Punhos Enraivecidos",
    "categoria": 2,
    "espacos": 1,
    "descricao": "Desarmado causa +1d8 de Sangue e é letal (v1.3). Ao acertar desarmado, novo ataque desarmado contra o mesmo alvo pagando 2 PE por ataque já feito no turno (2, 4…), até errar ou acabar PE.",
    "elemento": "Sangue"
  },
  {
    "catalogoId": "amaldicoado:seringa-de-transfiguracao",
    "grupo": "amaldicoado",
    "nome": "Seringa de Transfiguração",
    "categoria": 2,
    "espacos": 1,
    "descricao": "Ação padrão: suga sangue de alvo adjacente (involuntário: precisa acertar ataque corpo a corpo). Ação padrão: injeta em pessoa adjacente, que fica com a aparência do dono do sangue (Distorcer Aparência por 1 dia). Ao acabar, 1d6: 1 = perde 1 PV permanentemente.",
    "elemento": "Sangue"
  },
  {
    "catalogoId": "amaldicoado:amarras-mortais",
    "grupo": "amaldicoado",
    "nome": "Amarras Mortais",
    "categoria": 2,
    "espacos": 1,
    "descricao": "1x por rodada, ação padrão + 2 PE: manobra agarrar contra alvo Grande ou menor em alcance curto com +10. Ação de movimento para puxar o agarrado até ficar adjacente.",
    "elemento": "Morte"
  },
  {
    "catalogoId": "amaldicoado:casaco-de-lodo",
    "grupo": "amaldicoado",
    "nome": "Casaco de Lodo",
    "categoria": 2,
    "espacos": 1,
    "descricao": "Resistência a corte, impacto, Morte e perfuração 5; vulnerabilidade a balístico e Energia.",
    "elemento": "Morte"
  },
  {
    "catalogoId": "amaldicoado:coletora",
    "grupo": "amaldicoado",
    "nome": "Coletora",
    "categoria": 2,
    "espacos": 1,
    "descricao": "Punhal. Ação completa para matar uma pessoa morrendo e armazenar 1d8 PE (máx. 20), usáveis como seus após portá-la por uma semana. Enquanto porta: pesadelos e descanso sempre ruim.",
    "elemento": "Morte"
  },
  {
    "catalogoId": "amaldicoado:cranio-espiral",
    "grupo": "amaldicoado",
    "nome": "Crânio Espiral",
    "categoria": 2,
    "espacos": 1,
    "descricao": "1x por rodada, empunhado, ação livre: +1 ação padrão na rodada. Cada uso: Vontade DT 15 (+5 por uso adicional no dia); falha = recebe o benefício, mas envelhece 1d4 anos e não pode usá-lo mais naquele dia.",
    "elemento": "Morte"
  },
  {
    "catalogoId": "amaldicoado:frasco-de-lodo",
    "grupo": "amaldicoado",
    "nome": "Frasco de Lodo",
    "categoria": 2,
    "espacos": 1,
    "descricao": "Ação padrão, uso único: ferimento de até 1 rodada atrás recupera 6d8+20 PV; mais antigo: rola um dado, par recupera 3d8+10, ímpar causa 3d8+10 de Morte.",
    "elemento": "Morte"
  },
  {
    "catalogoId": "amaldicoado:vislumbre-do-fim",
    "grupo": "amaldicoado",
    "nome": "Vislumbre do Fim",
    "categoria": 2,
    "espacos": 1,
    "descricao": "Óculos. Ação de movimento: em pessoa comum, mostra contador até a morte; em Marcados ou criaturas, revela o pior teste de resistência e as vulnerabilidades.",
    "elemento": "Morte"
  },
  {
    "catalogoId": "amaldicoado:aneis-do-elo-mental",
    "grupo": "amaldicoado",
    "nome": "Anéis do Elo Mental",
    "categoria": 2,
    "espacos": 1,
    "descricao": "Par de anéis usados por 2 pessoas por 24 h: ligação telepática (Invadir Mente) enquanto usados. Ambos testam Vontade com os melhores dados e bônus entre os dois, mas dano mental de um é sofrido pelo outro e condições mentais/de medo afetam ambos.",
    "elemento": "Conhecimento"
  },
  {
    "catalogoId": "amaldicoado:lanterna-reveladora",
    "grupo": "amaldicoado",
    "nome": "Lanterna Reveladora",
    "categoria": 2,
    "espacos": 1,
    "descricao": "Ação padrão + 1 PE: liga por uma cena com propriedades de Terceiro Olho. Criaturas de Sangue iluminadas passam a priorizar atacar você.",
    "elemento": "Conhecimento"
  },
  {
    "catalogoId": "amaldicoado:mascara-das-pessoas-nas-sombras",
    "grupo": "amaldicoado",
    "nome": "Máscara das Pessoas nas Sombras",
    "categoria": 2,
    "espacos": 1,
    "descricao": "Resistência a Conhecimento 10. Ação de movimento + 2 PE: entra numa sombra adjacente e sai em outra visível em alcance médio. Pode atrair a Seita das Máscaras.",
    "elemento": "Conhecimento"
  },
  {
    "catalogoId": "amaldicoado:municao-jurada",
    "grupo": "amaldicoado",
    "nome": "Munição Jurada",
    "categoria": 2,
    "espacos": 1,
    "descricao": "Ritual de 1 hora vincula a bala a um ser conhecido: contra ele, +10 no ataque, margem de ameaça dobrada e +6d12 de Conhecimento. Enquanto a possui: –2 em Defesa e em ataques contra outros alvos.",
    "elemento": "Conhecimento"
  },
  {
    "catalogoId": "amaldicoado:pergaminho-da-pertinacia",
    "grupo": "amaldicoado",
    "nome": "Pergaminho da Pertinácia",
    "categoria": 2,
    "espacos": 1,
    "descricao": "Ação padrão: 5 PE temporários até o fim da cena. Cada uso: Ocultismo DT 15 (+5 por uso adicional no dia) ou se desfaz.",
    "elemento": "Conhecimento"
  },
  {
    "catalogoId": "amaldicoado:arcabuz-dos-moretti",
    "grupo": "amaldicoado",
    "nome": "Arcabuz dos Moretti",
    "categoria": 2,
    "espacos": 1,
    "descricao": "Arma simples de fogo, uma mão, +2 no ataque, dano de Energia, alcance curto, crítico x3, sem munição. Dano por disparo (1d6): 1) 2d4, 2) 2d6, 3) 2d8, 4) 2d10, 5) 2d12, 6) 2d20.",
    "elemento": "Energia"
  },
  {
    "catalogoId": "amaldicoado:bateria-reversa",
    "grupo": "amaldicoado",
    "nome": "Bateria Reversa",
    "categoria": 2,
    "espacos": 1,
    "descricao": "Ação padrão + 2 PE: descarrega dispositivo eletrônico em alcance curto. Cheia: ação padrão para recarregar dispositivo descarregado. Cada uso: Ocultismo DT 15 (+5 por uso adicional no dia); falha = explode, 12d6 de Energia a até 3 m.",
    "elemento": "Energia"
  },
  {
    "catalogoId": "amaldicoado:peitoral-da-segunda-chance",
    "grupo": "amaldicoado",
    "nome": "Peitoral da Segunda Chance",
    "categoria": 2,
    "espacos": 1,
    "descricao": "Ao cair a 0 PV, gasta 5 PE seus e reanima com 4d10 PV (falha sem PE). Cada ativação: 1 em 1d10 de morrer instantaneamente virando plasma.",
    "elemento": "Energia"
  },
  {
    "catalogoId": "amaldicoado:relogio-de-arnaldo",
    "grupo": "amaldicoado",
    "nome": "Relógio de Arnaldo",
    "categoria": 2,
    "espacos": 1,
    "descricao": "1x por rodada, 1 PE para rolar novamente qualquer dado com resultado 1; custo +1 por ativação no mesmo dia. Item único.",
    "elemento": "Energia"
  },
  {
    "catalogoId": "amaldicoado:talisma-da-sorte",
    "grupo": "amaldicoado",
    "nome": "Talismã da Sorte",
    "categoria": 2,
    "espacos": 1,
    "descricao": "Vestido, ao sofrer dano, reação + 3 PE e 1d4: 2–3 evita o dano; 4 evita e o talismã vira cinzas; 1 sofre o dobro e vira cinzas.",
    "elemento": "Energia"
  },
  {
    "catalogoId": "amaldicoado:teclado-de-conexao-neural",
    "grupo": "amaldicoado",
    "nome": "Teclado de Conexão Neural",
    "categoria": 2,
    "espacos": 1,
    "descricao": "Plugar: ação de movimento. Usa o computador sem barreira tecnológica ou de idioma, +10 para hackear e metade do tempo para localizar arquivos; sofre 1d6 de dano mental por rodada de uso.",
    "elemento": "Energia"
  },
  {
    "catalogoId": "amaldicoado:tela-do-pesadelo",
    "grupo": "amaldicoado",
    "nome": "Tela do Pesadelo",
    "categoria": 2,
    "espacos": 1,
    "descricao": "Ação padrão + 2 PE: a próxima pessoa que tocar faz Vontade (DT do usuário +5); falha = atordoada, 4d6 de dano mental e repete na rodada seguinte, até passar ou enlouquecer.",
    "elemento": "Energia"
  },
  {
    "catalogoId": "amaldicoado:veiculo-energizado",
    "grupo": "amaldicoado",
    "nome": "Veículo Energizado",
    "categoria": 2,
    "espacos": 1,
    "descricao": "Não precisa de combustível. Reação + Pilotagem DT 25: carro e ocupantes atravessam um objeto para evitar colisão.",
    "elemento": "Energia"
  },
  {
    "catalogoId": "amaldicoado:jaqueta-de-verissimo",
    "grupo": "amaldicoado",
    "nome": "Jaqueta de Veríssimo",
    "categoria": 4,
    "espacos": 1,
    "descricao": "Resistência a dano paranormal 15. Reação + 2 PE: torna-se alvo do dano que um aliado adjacente sofreria. Item único.",
    "elemento": "Medo"
  },
  {
    "catalogoId": "amaldicoado:dedo-decepado",
    "grupo": "amaldicoado",
    "nome": "Dedo Decepado",
    "categoria": 2,
    "espacos": 1,
    "descricao": "Recebe um poder paranormal do dono do dedo (define o elemento da maldição). Ao dormir ou relaxar, 1d4: 1 = não recupera PV, PE nem SAN. Ser visto com ele: –10 em Diplomacia. Ativa após uma semana vestido."
  },
  {
    "catalogoId": "amaldicoado:selos-paranormais",
    "grupo": "amaldicoado",
    "nome": "Selos Paranormais",
    "categoria": 1,
    "espacos": 1,
    "descricao": "Objeto com um ritual. Empunhar e ler em voz alta (ação padrão ou a execução do ritual, o que for maior); precisa conhecer o ritual ou passar em Ocultismo DT 20 + custo. Conjura e vira cinzas; aplica O Custo do Paranormal / Invocando o Medo. Sem componentes. Se conhece o ritual, aplica suas habilidades e pode usar formas avançadas pagando só o custo extra. Categoria = círculo do ritual."
  }
]
