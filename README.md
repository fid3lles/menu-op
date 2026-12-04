# Menu OP

Ficha de personagem para **Ordem Paranormal RPG** (v1.3), com rolagem de dados e cálculos automáticos.
Feito para celular, travado em **paisagem**. Por enquanto roda no navegador em tela cheia; depois vira app nativo com Capacitor (Android e iOS).

## Stack

- React + TypeScript + Vite
- Tailwind CSS v4 (`@tailwindcss/vite`)
- Zustand (estado + persistência local)
- dnd-kit (arrastar e soltar)

## Rodando

```bash
npm install
npm run dev
```

O servidor de desenvolvimento aceita conexões da rede local, então dá para abrir no celular em `http://IP-DO-PC:5173`.

## Decisões

- **Uma ficha por aparelho**, salva localmente (`localStorage`, chave `menu-op:character`). No Capacitor, trocar por storage nativo.
- **Importar/exportar JSON**: importar uma ficha pula o onboarding. Exemplo em `examples/ficha-exemplo.json`.
- **Paisagem**: no navegador, tenta tela cheia + `screen.orientation.lock` ao tocar em "Criar ficha"; quando não há suporte (ex.: iOS Safari), um aviso pede para girar o aparelho.
- **Dados do livro com homebrew**: tudo que vier do livro deve poder ser editado pelo jogador.

Regras de negócio e decisões completas: [`docs/PLANEJAMENTO.md`](docs/PLANEJAMENTO.md).

## Estrutura

```
src/
  components/      componentes compartilhados
  features/
    onboarding/    boas-vindas, importação e criação de ficha
    sheet/         a ficha em si
    dice/          rolador e animação de dados
  data/            dados do livro (classes, origens, perícias...)
  lib/             utilitários (orientação, import/export)
  store/           stores do Zustand
  types/           tipos do domínio
```
