---
title: QasAppMenu
---

Model do componente, controla quando o menu lateral é aberto e fechado.

<doc-api file="app-menu/QasAppMenu" name="QasAppMenu" />

:::warning
##### Chat

Use a propriedade `useChat` para controlar se o componente vai ter ou não o chat, se tiver, precisa seguir:

- Adicione a env `GLEAP` no `quasar.config.js` (consumida no código via `import.meta.env.GLEAP`);
- É necessário ter as informações de usuário no local storage na chave `user`, e os dados de usuário sendo atualizado pelo postMessage `type === 'updateUser'`, as informações que devem contem em user:
  - uuid
  - name
  - email
  - callingCode
  - phone
  - companyLink
  - companyLinksOptions
  - mainCompanyOptions (somente na v2 do /me)
  - currentMainCompany (somente na v2 do /me)
:::

:::info
Não adicione prop "to" nos itens do menu que tem "children", é por ela que validamos se mostramos ou não a label no menu caso o children fique vazio (por questões de permissionamento).
:::

## Modo escuro

Com a opção `framework.featureToggle.useDarkMode` ativada no `asteroid.config.js`, o menu exibe na lista inferior o item "Modo escuro" (ou "Modo claro", quando o tema escuro está ativo), que alterna o tema da aplicação usando o [useTheme](/composables/use-theme). Com a opção desativada, o item não aparece.

Se o logotipo for escuro sobre fundo transparente, informe uma versão para fundo escuro nas propriedades `dark-brand` (menu aberto) e `dark-mini-brand` (modo "mini"). Quando não informadas, o menu usa o `brand` e o `mini-brand` também no modo escuro.

```html
<qas-app-menu
  brand="/logo.svg"
  dark-brand="/logo-dark.svg"
  dark-mini-brand="/logo-mini-dark.svg"
  mini-brand="/logo-mini.svg"
/>
```

Veja mais em [Modo escuro](/styles/dark-mode).

## Uso
<doc-example file="QasAppMenu/Basic" title="Básico" />

