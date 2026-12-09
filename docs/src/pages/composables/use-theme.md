---
title: useTheme
---

Composable para controlar o tema da aplicação: claro, escuro ou seguindo o sistema operacional.

Por baixo usa o plugin [Dark](https://quasar.dev/quasar-plugins/dark) do Quasar, que adiciona a classe `body--dark` no `body`. Essa classe redefine os [tokens de cor do Asteroid](/styles/dark-mode), por isto os componentes trocam de tema sem nenhuma alteração. A escolha do usuário é salva no LocalStorage, na chave `qas-theme`.

:::warning
O composable só funciona com a opção `framework.featureToggle.useDarkMode` ativada no `asteroid.config.js`. Com ela desativada (padrão), o `setTheme` e o `toggleTheme` não fazem nada e a aplicação fica sempre no tema claro.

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
:::

## Desestruturação completa

```js
import { useTheme } from 'asteroid'

const {
  currentTheme, // Ref<'light' | 'dark' | 'auto'>: tema escolhido pelo usuário
  isDark, // ComputedRef<boolean>: se o tema escuro está ativo no momento (considera o "auto")
  isDarkModeEnabled, // boolean: valor do "featureToggle.useDarkMode"
  initTheme, // () => void: aplica o tema salvo no LocalStorage (ou "light" se não houver)
  setTheme, // (theme: 'light' | 'dark' | 'auto') => void: aplica e salva o tema
  toggleTheme // () => void: alterna entre claro e escuro
} = useTheme()
```

| Nome | Tipo | Descrição |
|------|------|-----------|
| `currentTheme` | `Ref<string>` | Tema escolhido pelo usuário: `light`, `dark` ou `auto`. É compartilhado entre todos os componentes. |
| `isDark` | `ComputedRef<boolean>` | `true` quando o tema escuro está ativo. Com o tema `auto`, reflete a preferência do sistema operacional. |
| `isDarkModeEnabled` | `boolean` | Indica se o `featureToggle.useDarkMode` está ativado. |
| `initTheme` | `() => void` | Aplica o tema salvo no LocalStorage. Se não houver tema salvo (ou for inválido), aplica o `light`. |
| `setTheme` | `(theme) => void` | Aplica o tema (`light`, `dark` ou `auto`) e salva no LocalStorage. Valores inválidos são ignorados. |
| `toggleTheme` | `() => void` | Alterna entre `light` e `dark` a partir do tema ativo no momento. |

## Inicialização

Com o `useDarkMode` ativado, a app-extension registra automaticamente um boot que chama o `initTheme` antes da aplicação ser montada, assim a tela já abre no tema salvo pelo usuário. Não é necessário chamar o `initTheme` na aplicação.

:::info
O [QasAppMenu](/components/app-menu) já exibe o item "Modo escuro" / "Modo claro" no menu quando o `useDarkMode` está ativado. Use o `useTheme` apenas quando precisar de outro ponto de troca de tema ou precisar saber o tema ativo.
:::

## Uso

### Botão de alternar tema

```html
<template>
  <qas-btn v-bind="themeButtonProps" />
</template>

<script setup>
import { useTheme } from 'asteroid'
import { computed } from 'vue'

// composables
const { isDark, toggleTheme } = useTheme()

// computeds
const themeButtonProps = computed(() => {
  return {
    'aria-label': isDark.value ? 'Ativar modo claro' : 'Ativar modo escuro',
    icon: isDark.value ? 'sym_r_light_mode' : 'sym_r_dark_mode',
    variant: 'tertiary',

    // events
    onClick: toggleTheme
  }
})
</script>
```

### Seguir o tema do sistema operacional

```js
import { useTheme } from 'asteroid'

const { setTheme } = useTheme()

setTheme('auto')
```

### Usar o tema ativo em JavaScript

Prefira sempre resolver as cores no CSS com os [tokens](/styles/dark-mode). Quando não for possível, como em bibliotecas que recebem cores por JavaScript (gráficos, mapas), use o `isDark`:

```js
import { useTheme } from 'asteroid'
import { computed } from 'vue'

const { isDark } = useTheme()

const chartTextColor = computed(() => {
  return isDark.value ? '#a9b3c4' : '#424242'
})
```
