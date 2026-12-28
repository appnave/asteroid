---
title: QasNumericInput
---

Componente de input para decimal, inteiro, dinheiro e porcentagem.

<doc-api file="numeric-input/QasNumericInput" name="QasNumericInput" />


:::warning
Este componente implementa o [QField](https://quasar.dev/vue-components/field#introduction), o que significa que ele repassa props e eventos para o componente.
:::

:::tip
Este componente utiliza a biblioteca [autonumeric](http://autonumeric.org/).
:::

## Uso

<doc-example file="QasNumericInput/Basic" title="Básico" />

<doc-example file="QasNumericInput/Places" title="Com diferentes casas decimais" />

:::tip
Utilize a propriedade `use-negative` com o valor `true` para permitir valores negativos.
:::

<doc-example file="QasNumericInput/Negative" title="Valores negativos" />

:::tip
Utilize a propriedade `tip` para exibir uma dica ao lado da label.
:::

<doc-example file="QasNumericInput/WithTip" title="Com dica" />
