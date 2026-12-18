---
title: QasFormattedText
---

Componente para exibir HTML recebido da API (descrições, instruções, conteúdos de configuração) seguindo o Design System, no lugar de uma `div` com `v-html`.

<doc-api file="formatted-text/QasFormattedText" name="QasFormattedText" />

:::info
Antes de renderizar, o HTML é sanitizado: tags como `script`, `style` e `iframe` são removidas com o conteúdo, tags desconhecidas são removidas mantendo o texto, e atributos `style`, `class`, `id`, eventos (`onclick`…) e URLs inseguras (`javascript:`) são descartados. Links externos abrem em uma nova aba.
:::

:::tip
Títulos, links, negritos, códigos, citações e tabelas recebem as classes utilitárias do DS (`text-h4`…`text-subtitle2`, `text-primary`, `bg-grey-2`…), então o HTML enviado pelo back não precisa (e não deve) trazer estilos.
:::

| Tag | Estilo aplicado |
|-----|-----------------|
| `h1` / `h2` / `h3` | `text-h4` / `text-h5` / `text-h6` |
| `h4` / `h5` / `h6` | `text-subtitle1` / `text-subtitle2` / `text-subtitle2` |
| `p`, `ul`, `ol`, `table` | Tipografia da prop `typography` (padrão `body2`) |
| `a` | `text-primary text-underline` |
| `strong`, `b` | `text-grey-10 text-weight-bold` |
| `code`, `pre` | `bg-grey-2` com fonte monoespaçada |

## Uso

<doc-example file="QasFormattedText/Basic" title="Básico" />

<doc-example file="QasFormattedText/Sanitize" title="Sanitização" />
