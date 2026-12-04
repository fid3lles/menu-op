# Menu OP — Planejamento e Regras de Negócio

> Documento de referência do projeto. Toda decisão de produto ou regra de jogo tomada deve ser registrada aqui.
> Em caso de dúvida sobre uma regra, este arquivo prevalece sobre suposições; para detalhes de regras do sistema, consultar as skills em `../skills-ordem-paranormal/`.

Última atualização: 2026-12-04

---

## 1. Visão do produto

Webapp de **ficha de personagem** para **Ordem Paranormal RPG**, capaz de:
- registrar as informações do personagem;
- **rolar dados com cálculos automáticos**, mostrando animação e a soma detalhada.

## 2. Fonte de regras

| # | Decisão |
|---|---------|
| R-01 | A **única fonte** de regras e dados é o livro **Ordem Paranormal RPG v1.3** (`../livro/ordem-paranormal-rpg-v1-3.pdf`). |
| R-02 | Dados do livro (classes, origens, perícias, rituais, itens etc.) vêm pré-cadastrados, mas **sempre podem ser editados pelo jogador** para permitir homebrew. |
| R-03 | Ao cadastrar conteúdo do livro no app, guardar **nomes e valores mecânicos**; evitar copiar textos descritivos extensos do livro. |

## 3. Plataforma e interface

| # | Decisão |
|---|---------|
| P-01 | Público inicial: **celulares** (Android e iOS). |
| P-02 | Interface **travada em paisagem**. |
| P-03 | Fase 1: roda no **navegador em tela cheia**. Fase 2: empacotado como **app nativo com Capacitor** (webview em tela cheia), para **Android e iOS**. |
| P-04 | No navegador, a trava de orientação é tentada via `requestFullscreen` + `screen.orientation.lock('landscape')` a partir de um toque do usuário. Onde não houver suporte (ex.: Safari/iOS), uma sobreposição pede para **girar o aparelho**. No Capacitor, a trava será nativa. |
| P-05 | Haverá **arrastar e soltar** na interface (biblioteca: dnd-kit, compatível com toque). |

## 4. Stack técnica

- React + **TypeScript** + Vite
- Tailwind CSS v4
- **Zustand** para estado e persistência
- **dnd-kit** (`@dnd-kit/core`, `@dnd-kit/sortable`) para drag-and-drop
- Capacitor (fase 2)

## 5. Dados e persistência

| # | Decisão |
|---|---------|
| D-01 | Os dados ficam **somente no aparelho do usuário** (sem servidor por enquanto). |
| D-02 | **Uma ficha por aparelho** por enquanto. |
| D-03 | Fase 1: `localStorage` (chave `menu-op:character`) via `persist` do Zustand. Fase 2: trocar por storage nativo do Capacitor (mais resistente à limpeza do sistema). |
| D-04 | A ficha tem `schemaVersion` para permitir **migração** de fichas salvas/importadas quando o modelo mudar. |
| D-05 | A ficha pode ser **exportada** e **importada** em **JSON** (também serve de backup). |

## 6. Fluxo de entrada

| # | Decisão |
|---|---------|
| F-01 | Sem ficha salva → tela de boas-vindas com **"Criar ficha"** e **"Importar JSON"**. |
| F-02 | "Criar ficha" abre um **onboarding** guiado de criação de personagem (conteúdo a definir). |
| F-03 | **Importar um JSON válido pula o onboarding** e abre a ficha direto. JSON inválido mostra mensagem de erro e não altera nada. |
| F-04 | Com ficha salva, o app abre direto na ficha. Apagar a ficha exige confirmação e volta para as boas-vindas. |

## 7. Rolador de dados

### 7.1 Apresentação
| # | Decisão |
|---|---------|
| DR-01 | Toda rolagem tem **animação dos dados**. |
| DR-02 | Toda rolagem mostra a **soma detalhada**: todos os d20 rolados, qual foi escolhido (maior/pior) e por quê, grau de treinamento, cada bônus/penalidade fixo e o total. |

### 7.2 Regras do teste (livro v1.3)
- Teste = rolar **N d20**, sendo N = valor do **atributo-base** ± **dados de bônus/penalidade**; ficar com o **maior**; somar o **grau de treinamento** da perícia (0 / +5 / +10 / +15) e **bônus fixos**. Resultado ≥ DT = sucesso.
- **Teste de atributo**: igual, sem bônus de perícia.
- **Atributo 0**: rolar **2d20 e ficar com o pior**.
- **20 natural** no dado escolhido = **sucesso automático**, qualquer que seja a DT (p. 76). "Escolher 20" não conta como 20 natural.
- DTs de referência: 5 fácil · 10 média · 15 difícil · 20 muito difícil · 25 formidável · 30 heroica · 35 quase impossível.

### 7.3 Decisão do projeto: penalidade que deixaria menos de 1 dado (p. 11, leitura literal)
| # | Decisão |
|---|---------|
| DR-03 | Se `atributo + bônus/penalidade de dados < 1`: rolar `atributo + |penalidade|` dados e **ficar com o pior**. |
| DR-04 | Atributo 0 **com** bônus de dados: rolar só os dados de bônus e ficar com o **maior**. |
| DR-05 | Atributo 0 **com** penalidade: rolar `2 + |penalidade|` dados e ficar com o **pior**. |

Algoritmo de referência:
```ts
function rolarTeste({ atributo, bonusDados = 0, bonusFixo = 0, grau = 0 }) {
  // grau: 0, 5, 10, 15 | bonusDados: soma de +O e –O (ex.: –2)
  let n: number
  let pegarPior = false
  if (atributo === 0) {
    if (bonusDados > 0) n = bonusDados
    else { n = 2 + Math.abs(bonusDados); pegarPior = true }
  } else {
    n = atributo + bonusDados
    if (n < 1) { n = atributo + Math.abs(bonusDados); pegarPior = true }
  }
  const dados = Array.from({ length: n }, () => 1 + Math.floor(Math.random() * 20))
  const escolhido = pegarPior ? Math.min(...dados) : Math.max(...dados)
  return { dados, escolhido, total: escolhido + grau + bonusFixo, natural20: escolhido === 20 }
}
```

## 8. Roadmap

- [x] Setup do projeto (Vite, TS, Tailwind, Zustand, dnd-kit, git)
- [x] Trava de paisagem / aviso de girar
- [x] Boas-vindas + importar/exportar JSON (validação mínima)
- [ ] Modelo completo da ficha (NEX, classe, trilha, origem, atributos, perícias, PV/SAN/PE, defesa, inventário, rituais, poderes)
- [ ] Dados do livro em `src/data` (editáveis)
- [ ] Onboarding de criação
- [ ] Tela da ficha em paisagem (painéis, arrastar e soltar)
- [ ] Rolador com animação e soma detalhada
- [ ] Migração para Capacitor (Android e iOS) e storage nativo

## 9. Pendências / a decidir

- Etapas e ordem do onboarding.
- Quais elementos da ficha serão reorganizáveis por arrastar e soltar.
- Histórico de rolagens (manter ou não, e quantas).
- Formato final do JSON (hoje: `schemaVersion`, `id`, `nome`, `jogador`, `atributos`, `notas`, datas).
