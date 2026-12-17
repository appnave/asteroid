---
title: Modo escuro
---

O Asteroid tem suporte a modo escuro. As cores dos componentes vêm de **tokens** (variáveis CSS `--qas-*`) que têm um valor no tema claro e outro no tema escuro. A troca é feita pelo plugin [Dark](https://quasar.dev/quasar-plugins/dark) do Quasar, que adiciona a classe `body--dark` no `body`: com ela, os tokens são redefinidos e todos os componentes mudam de tema sem nenhuma alteração.

Você pode testar nesta documentação pelo botão de tema no topo da página.

## Como ativar

O modo escuro é desativado por padrão. Para ativar, use a opção `useDarkMode` no `asteroid.config.js` da aplicação:

```js
// asteroid.config.js
export default {
  framework: {
    featureToggle: {
      useDarkMode: true
    }
  }
}
```

Com a opção ativada:

- A app-extension registra um boot que aplica, antes da aplicação ser montada, o tema salvo pelo usuário (claro, escuro ou do sistema). Na primeira vez, o tema é o claro;
- O [QasAppMenu](/components/app-menu) exibe o item "Modo escuro" / "Modo claro" na lista inferior do menu, que alterna o tema;
- O composable [useTheme](/composables/use-theme) passa a funcionar, para controlar o tema por código.

A escolha do usuário é salva no LocalStorage, na chave `qas-theme`.

:::info
Com a opção desativada, os tokens continuam existindo com os valores do tema claro, então usar os tokens em uma aplicação que ainda não tem modo escuro não muda nada visualmente.
:::

## Tokens

Os tokens ficam em `ui/src/css/variables/theme.scss`. Os valores claros ficam no `:root` e os escuros no `body.body--dark`.

| Token | Uso | Claro | Escuro |
|-------|-----|-------|--------|
| `--qas-background-color` | Fundo da página | `rgba(15, 83, 175, 0.03)` | `#09090b` |
| `--qas-content-background-color` | Superfícies (cards, menus, diálogos, campos) | `#ffffff` | `#18181b` |
| `--qas-content-elevated-background-color` | Superfícies elevadas, sobre outra superfície | `#ffffff` | `#222226` |
| `--qas-border-grey` | Bordas e separadores | `#e0e0e0` (`$grey-4`) | `#2e2e33` |
| `--qas-text-strong` | Títulos e textos de destaque | `#212121` (`$grey-10`) | `#fafafa` |
| `--qas-text` | Texto padrão | `#424242` (`$grey-8`) | `#d4d4d8` |
| `--qas-text-subtle` | Textos secundários, legendas e placeholders | `#9e9e9e` (`$grey-6`) | `#adadb5` |
| `--qas-text-disabled` | Textos desabilitados (ex.: dias fora do mês no QasDate) | `#e0e0e0` (`$grey-4`) | `#52525b` |
| `--qas-highlight-background-color` | Fundo de destaque (linhas destacadas e grupos do QasTableGenerator) | `#e1f5fe` (`$light-blue-1`) | `#162740` |
| `--qas-disabled-background-color` | Fundo de elementos desabilitados | `#e0e0e0` (`$grey-4`) | `#2e2e33` |
| `--qas-hover-background-color` | Fundo de hover de itens | `var(--qas-background-color)` | `rgba(255, 255, 255, 4%)` |
| `--qas-primary-text` | Texto e ícones na cor primária | `var(--q-primary)` | `#8ab4f8` |
| `--qas-primary-text-hover` | Hover de texto na cor primária | `var(--q-primary-contrast)` | `#b4cefb` |
| `--qas-primary-hover` | Hover de preenchimento na cor primária | `var(--q-primary-contrast)` | `#93c5fd` |
| `--qas-on-primary` | Texto e ícones sobre o preenchimento primário (botão, avatar, dia do calendário, check do checkbox) | `#fff` | `#09090b` |
| `--qas-negative-text` | Texto na cor negativa (erros) | `var(--q-negative)` (`red-14`) | `#ff958c` |
| `--qas-negative-text-hover` | Hover de texto na cor negativa | `#f44336` (`red-6`) | `#ffb3ac` |
| `--qas-negative-hover` | Hover de preenchimento na cor negativa | `#f44336` (`red-6`) | `#8e0000` |
| `--qas-magic-ai-text-gradient` | Gradiente aplicado em textos de magic AI | `var(--qas-magic-ai-gradient)` | `linear-gradient(90deg, #8ab4f8 0%, #f48fb1 100%)` |
| `--qas-magic-ai-hover` | Hover de botões e itens de magic AI | `#673ab7` (`deep-purple-6`) | `#bfaae0` |
| `--qas-badge-neutral-background-color` | Fundo de badges cinza, preto e branco | `#e0e0e0` (`$grey-4`) | `#3f3f46` |
| `--qas-badge-neutral-border` | Borda de badges cinza, preto e branco | `#e0e0e0` (`$grey-4`) | `#52525b` |
| `--qas-badge-neutral-strong-background-color` | Fundo de badges cinza escuro e preto | `#212121` (`$grey-10`) | `#d4d4d8` |
| `--qas-badge-neutral-strong-border` | Borda de badges cinza escuro e preto | `#212121` (`$grey-10`) | `#d4d4d8` |
| `--qas-badge-neutral-strong-text` | Texto de badges cinza escuro e preto | `#fff` | `#09090b` |

No tema escuro também são redefinidas variáveis do Quasar:

| Variável | Escuro |
|----------|--------|
| `--q-primary` | `#60a5fa` (preenchimento da primária, azul claro como no app.nave) |
| `--q-primary-contrast` | `#b4cefb` |
| `--q-negative` | `#b00000` (preenchimento da negativa) |
| `--q-dark` | `#222226` |
| `--q-dark-page` | `#09090b` |
| `--qas-magic-ai-gradient` | `linear-gradient(90deg, #0f54ae 0%, #a3124a 100%)` |

:::tip
O tema escuro segue o padrão do app.nave: fundo neutro quase preto (escala zinc). A cor primária é um azul claro (`--q-primary`, `#60a5fa`) com **texto escuro** em cima (`--qas-on-primary`), assim o preenchimento fica visível sobre o fundo escuro (botão, radio, checkbox, toggle, stepper, calendário, avatar). Textos e ícones na cor primária usam `--qas-primary-text`. No tema claro a primária continua com texto branco. O conteúdo branco que o Quasar coloca sobre `bg-primary` (`text-white`) e o check do checkbox recebem `--qas-on-primary` automaticamente no modo escuro.
:::

### Usando os tokens

```scss
.app-customer-card {
  background-color: var(--qas-content-background-color);
  border: 1px solid var(--qas-border-grey);
  color: var(--qas-text);

  &__title {
    color: var(--qas-text-strong);
  }

  &__caption {
    color: var(--qas-text-subtle);
  }
}
```

## Classes remapeadas

Para que as aplicações recebam o tema escuro sem alterar código, as classes de cor do Quasar mais usadas são remapeadas para os tokens quando o `body--dark` está ativo (`ui/src/css/utils/theme.scss`):

| Classe | No modo escuro usa |
|--------|--------------------|
| `text-black`, `text-dark`, `text-grey-10`, `text-grey-9` | `--qas-text-strong` |
| `text-grey-8`, `text-grey-7` | `--qas-text` |
| `text-grey-6`, `text-grey-5` | `--qas-text-subtle` |
| `text-primary` | `--qas-primary-text` |
| `text-primary-contrast` | `--qas-primary-text-hover` |
| `text-negative` | `--qas-negative-text` |
| `bg-white` | `--qas-content-background-color` |
| `bg-grey-1`, `bg-grey-2`, `bg-grey-3` | `--qas-content-elevated-background-color` |
| `bg-grey-4` | `--qas-disabled-background-color` |
| `bg-light-blue-1`, `bg-indigo-1`, `bg-blue-1` | `--qas-highlight-background-color` |

Fora de badges, os fundos pastel de tons 2 e 3 (ex.: `bg-indigo-2`, `bg-light-blue-3`) continuam claros no modo escuro. Por isso, texto escuro sobre eles (`text-black`, `text-grey-8` a `text-grey-10`) não é remapeado e mantém o contraste.

## Badges

No modo escuro o `QasBadge` converte automaticamente a cor recebida na prop `color` (ex.: `red-14`, `yellow-4`, `positive`) para uma versão escura do **mesmo matiz**, com fundo e borda escuros da mesma cor e texto em um tom claro dela, com contraste mínimo de 7:1. A saturação vem da família da cor (`indigo-1` usa a do `indigo-6`), para as cores claras da paleta não virarem cinza, e o fundo fica mais saturado quanto mais forte a cor, para tons da mesma família (`red-2` e `red-14`) continuarem diferentes. Assim um status amarelo continua amarelo, sem precisar de uma prop de cor para o modo escuro.

- O texto sempre tem contraste mínimo de 7:1 com o fundo (WCAG AAA), por isso a prop `text-color` é ignorada no modo escuro.
- Cinzas claros (`grey-1` a `grey-5`) e branco usam o cinza escuro neutro (`--qas-badge-neutral-background-color`, `--qas-badge-neutral-border` e `--qas-text-strong`). Cinzas escuros (`grey-6` a `grey-10`) e preto usam o cinza claro com texto escuro (`--qas-badge-neutral-strong-*`), para continuarem diferentes dos cinzas claros, como "Vendido" (`grey-10`) e "Cancelado" (`grey-4`).
- Badges com `use-subtle` não mudam, já usam um fundo translúcido da cor.
- Tons diferentes da mesma cor (ex.: `red-14` e `red-4`) ficam parecidos no modo escuro, então não diferencie status só pela intensidade da mesma cor.

## Contraste

Os tokens do modo escuro seguem o WCAG AAA: textos com contraste mínimo de 7:1 nas superfícies (página, card, menu, dialog e linha destacada), inclusive o texto dos botões primário (`#09090b` sobre `#60a5fa`, 7,8:1) e negativo (branco sobre `#b00000`). A linha de foco dos campos tem no mínimo 3:1. Elementos desabilitados não entram na regra, como define o WCAG.

Itens ativos (`q-item--active`, `q-router-link--active`) e abas ativas (`q-tab--active`) também usam o `--qas-primary-text`.

## Boas práticas para as aplicações

- **Não use cores fixas** (`#fff`, `white`, `$grey-*`, `rgba(0, 0, 0, ...)`) em textos, fundos e bordas. Use os tokens `--qas-*` no CSS ou as classes remapeadas acima no template;
- Prefira as classes `text-grey-*` / `bg-white` / `bg-grey-*` que já são remapeadas a criar CSS novo;
- Cores fora da tabela acima (`text-grey-4`, `bg-blue-1`, `text-white` etc.) **não** mudam no modo escuro. Se usar, confira as duas versões;
- Cores de status (`positive`, `warning`, `info`) são as mesmas nos dois temas;
- Quando precisar da cor em JavaScript (gráficos, mapas, canvas), use o `isDark` do [useTheme](/composables/use-theme) em vez de ler a classe do `body`;
- Se precisar de um ajuste específico para o escuro, use o seletor `.body--dark`:

```scss
.app-highlight {
  background-color: $light-blue-1;

  .body--dark & {
    background-color: color-mix(in srgb, var(--qas-primary-text) 8%, transparent);
  }
}
```

- Sempre confira a tela nos dois temas antes de abrir a PR.

### Logotipo

Logotipos escuros sobre fundo transparente somem no modo escuro. Informe uma versão para fundo escuro no [QasAppMenu](/components/app-menu) pelas propriedades `dark-brand` e `dark-mini-brand`. Sem elas, o menu usa o `brand` e o `mini-brand` também no escuro.

```html
<qas-app-menu
  brand="/logo.svg"
  dark-brand="/logo-dark.svg"
  dark-mini-brand="/logo-mini-dark.svg"
  mini-brand="/logo-mini.svg"
  ...
/>
```

## O que continua claro

Conteúdos que representam um documento físico continuam no tema claro mesmo com o modo escuro ativo, para que o resultado seja o mesmo para todos os usuários:

- Impressão (`@media print`);
- Visualização e geração de PDF;
- Área de assinatura (o traço é gravado na imagem, por isto o fundo precisa continuar branco).

Siga a mesma regra em conteúdos da aplicação que serão impressos, exportados ou enviados para terceiros.
