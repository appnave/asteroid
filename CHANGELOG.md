# Changelog
Todas as mudanças notáveis neste projeto serão documentadas neste arquivo.

O formato é baseado em [Keep a Changelog](https://keepachangelog.com/pt-BR/1.0.0/),
e este projeto adere ao [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

Para encontrar de uma forma mais detalhada todas as mudanças da `versão 2` para a `versão 3`, navegue até o arquivo `/docs/src/pages/start/upgrade-guide.md`.
Neste arquivo (CHANGELOG.MD) você encontrará somente as mudanças referentes a versão 4.

### Sobre os "BREAKING CHANGES"
Podemos ter pequenas breaking changes sem alterar o `major` version, apesar de serem pequenas, podem alterar o comportamento da funcionalidade caso não seja feita uma atualização, **preste muita atenção** nas breaking changes dentro das versões quando existirem.

### Sobre comentário N/A
Devemos adicionar o comentário `<!-- N/A -->` (Não adicionar), para que não precise adicionar um item do changelog ao lançar uma nova versão stable.
Caso adicionado no escopo inicial, todos os conteúdos abaixo não serão adicionados. Caso adicionado na linha, será considerado apenas ela.

## Não publicado
### Adicionado
- Modo escuro: novo feature toggle `asteroidConfig.framework.featureToggle.useDarkMode` (padrão `false`). Quando ativado, o boot `boot/theme` aplica o tema salvo pelo usuário (claro, escuro ou do sistema) e o `QasAppMenu` exibe o botão "Modo escuro"/"Modo claro" na lista inferior.
- `useTheme`: adicionado composable para controlar o tema (`currentTheme`, `isDark`, `isDarkModeEnabled`, `initTheme`, `setTheme` e `toggleTheme`), usando o plugin `Dark` do Quasar e salvando a escolha no LocalStorage (`qas-theme`).
- Tokens de cor do tema em variáveis CSS (`--qas-content-background-color`, `--qas-content-elevated-background-color`, `--qas-text-strong`, `--qas-text`, `--qas-text-subtle`, `--qas-text-disabled`, `--qas-disabled-background-color`, `--qas-highlight-background-color`, `--qas-hover-background-color`, `--qas-primary-text`, `--qas-primary-text-hover`, `--qas-primary-hover`, `--qas-on-primary`, `--qas-negative-text`, `--qas-negative-text-hover`, `--qas-negative-hover`, `--qas-magic-ai-text-gradient`, `--qas-magic-ai-hover`, `--qas-badge-neutral-background-color`, `--qas-badge-neutral-border`, `--qas-badge-neutral-strong-background-color`, `--qas-badge-neutral-strong-border` e `--qas-badge-neutral-strong-text`), com os valores do modo escuro em `body.body--dark`. O modo escuro segue o padrão do app.nave: fundo neutro quase preto (escala zinc), primária azul clara (`#60a5fa`) com texto escuro em cima (`--qas-on-primary`), botão negativo com texto branco e textos com contraste mínimo de 7:1 (WCAG AAA). O conteúdo branco sobre `bg-primary` (`text-white`) e o check do checkbox usam `--qas-on-primary` no modo escuro; o `QasBtn` primário, o `QasDate` e o `QasStepper` também.
- No modo escuro, as classes `text-grey-5` a `text-grey-10`, `text-black`, `text-primary`, `text-negative`, `bg-white`, `bg-grey-1` a `bg-grey-4`, `bg-light-blue-1`, `bg-indigo-1` e `bg-blue-1` são remapeadas para os tokens (assim como a `text-dark`, que ficaria invisível), e o texto escuro sobre fundos pastel de tons 2 e 3 (ex.: badges `indigo-2`) é mantido escuro. Assim as aplicações que usam essas classes recebem o tema sem alterar código.
- `QasAppMenu`: adicionadas as props `dark-brand` e `dark-mini-brand`, logotipos usados no modo escuro.
- `QasBadge`: no modo escuro a cor da prop `color` é convertida para uma versão escura do mesmo matiz: fundo e borda escuros da mesma cor, com a saturação da família (ex.: `indigo-1` usa a do `indigo-6`) para as cores claras da paleta não virarem cinza, fundo mais saturado quanto mais forte a cor (`red-2` e `red-14` continuam diferentes) e texto em um tom claro da mesma cor, com contraste mínimo de 7:1 (WCAG AAA). Cinzas claros (`grey-1` a `grey-5` e branco) viram um cinza escuro neutro e cinzas escuros (`grey-6` a `grey-10` e preto) viram um cinza claro com texto escuro. A prop `text-color` é ignorada no modo escuro, exceto com `use-subtle`. Cada cor é calculada uma única vez e reaproveitada pelos demais badges.

### Modificado
- Estilos base e componentes passaram a usar os tokens de cor no lugar de cores fixas (`$grey-*`, `white`). No tema claro o visual continua o mesmo.
- `setScrollGradient`: a cor padrão passou a ser `var(--qas-content-background-color)` e o gradiente agora usa `mask-image`, aceitando variáveis CSS em `styles.color` e acompanhando a troca de tema.
- `QasDialog`: o container deixou de usar a classe `bg-white` e passou a usar `--qas-content-elevated-background-color`.
- `QasExpansionItem`, `QasCheckbox`, `QasBoardGenerator` e o mixin `set-error-message`: a cor de erro passou a usar `--qas-negative-text` no lugar de `$negative`. No tema claro continua `red-14`, no escuro é `#ff958c`.
- Campos (`q-field`): no modo escuro a linha de foco usa `--qas-primary-text`, para ter contraste mínimo de 3:1 com o fundo.
- `QasBtn` e `QasItem`: os hovers das variantes negativa e magic AI passaram a usar os tokens `--qas-negative-hover`, `--qas-negative-text-hover` e `--qas-magic-ai-hover`. No tema claro continuam `red-6` e `deep-purple-6`.
- `QasChartView`: as cores de texto e de grade passaram a seguir o tema (removida a constante `textColor` de `chart-view/config`).
- `QasSkeleton`: no modo escuro o fundo passou a ser sólido (`--qas-disabled-background-color`); o padrão do Quasar é branco 5% transparente e, com `use-overlay`, deixava o conteúdo aparecer por baixo.
- `QasCardImage`: o skeleton da imagem deixou de ter borda arredondada, que deixava aparecer os cantos da imagem por baixo.
- Páginas de erro (`NotFound`, `Forbidden`, `Unauthorized` e `ServerError`): no modo escuro usam versões das ilustrações com o desenho preenchido de branco e contorno claro (`big-shoes-*-dark.png`), já que os traços pretos sumiam no fundo.
- Modo escuro: o indicador do "puxar para atualizar" (`QPullToRefresh`) deixa de ter fundo branco.

### Corrigido
- `QasAppMenu`: o hover dos itens da lista inferior usava a variável `--qas-primary-contrast`, que não existe, e não mudava de cor. Agora usa `--qas-primary-text-hover`.

## [4.0.0-beta.4] - 02-12-2026
### Adicionado
- `boot/notifications`: adicionado suporte ao Laravel Reverb como servidor de websocket. Quando a env `REVERB_APP_KEY` estiver definida, a conexão é feita no Reverb (`REVERB_HOST`, `REVERB_PORT` e `REVERB_SCHEME`); sem ela, continua conectando no Ably (`ABLY_KEY`), sem mudanças para as aplicações que ainda não migraram.
- `boot/notifications`: em desenvolvimento local (`localhost`), a conexão passa a ser estabelecida quando o Reverb estiver configurado (`REVERB_APP_KEY`). Sem ela, o comportamento continua o mesmo (sem conexão).

### Modificado
- `app-extension`: atualizado `laravel-echo` de `^1.15.3` para `^1.16.0`, versão que introduz o broadcaster `reverb`.

### Removido
- `laravel-echo`: removida configuração local do soketi (`localhost:6001`, key `app-key`), que nunca era utilizada, já que o boot não conectava em `localhost`.

## [4.0.0-beta.3] - 26-11-2026
### BREAKING CHANGES
- `setDefaultFiltersBeforeEnter` e `setDefaultFiltersBeforeEach`: Removido o parâmetro `next` (depreciado no `vue-router` 5), agora a rota de redirecionamento é retornada. Guards que repassam o `next` para essas funções devem removê-lo e retornar o resultado.

### Adicionado
- `QasTransferList`: Adicionado novo componente visual para exibir itens entre duas colunas (origem e destino).
- `QasActionsMenu`: Adicionado suporte às chaves `tooltip` e `disabledTooltip` nos itens do dropdown da prop `list`, seguindo o mesmo comportamento do `QasBtn` (antes só funcionava quando o item era renderizado como botão).
- `QasTableGenerator`:
  - Adicionado prop `groups`, onde é podemos exibir as informações na tabela de forma agrupada.
  - Adicionado prop `highlights`, onde é uma função de callback das linhas da tabela, podendo tratar quais linhas terão destaques.
  - Adicionado prop `useStickyLastRow` para manter a última linha da tabela fixa.
- `QasNestedFields`:
 - Adicionado prop `use-destroy-button` pra controlar se terá o botão de remoção das linhas.
 - Adicionado prop `disable` pra desabilitar os campos, botão de adicionar novas linhas e as ações laterais.
- `QasCopy`: adicionado estrutura de classes pra respeitar o ellipsis.

### Corrigido
- Corrigidos avisos de depreciação do `vue-router` no console.

## [4.0.0-beta.2] - 13-11-2026
### Adicionado
- `useProcessListener`: adicionado composable para escutar o evento `process.finished` (fim de processos assíncronos) via websocket, filtrando por `identifiers` (ou `match`) e disparando `onSuccess`/`onError`. Quando a conexão é restabelecida ou o usuário volta para a aba, chama o `onSync` caso exista processo em andamento (`isWaiting`).
- `useNotifications`: adicionado hook `onProcessFinished` (removido automaticamente ao desmontar o componente), estado `realtimeConnectionState` com o estado da conexão websocket repassado pela aba líder e a constante `isProcessEventsEnabled`.
- `asteroid.config.js`: adicionada feature toggle `framework.featureToggle.useProcessEvents` para habilitar a escuta do evento `process.finished` no mesmo canal das notificações (depende do `useNotifications`).
- `boot/notifications`: adicionado repasse do evento `process.finished` e do estado da conexão para todas as abas através do BroadcastChannel `notifications--process`.

### Corrigido
- `boot/notifications`: corrigido registro duplicado dos listeners quando o `updateUser` é disparado mais de uma vez para o mesmo usuário na sessão.
- `app-extension`: adicionado `pusher-js` e `laravel-echo` no `optimizeDeps` do Vite, evitando o erro "Pusher is not a constructor" em desenvolvimento.
- `build/release`: Corrigido erro ao ler as variáveis de ambiente após publicar uma versão beta ou stable.

### Modificado
- `boot/api`: a lógica de URL base foi extraída para o helper `get-base-url.js`, que guarda a URL resolvida na primeira chamada para que axios e Laravel Echo utilizem sempre a mesma URL.
- `laravel-echo`: o Laravel Echo passa a utilizar a mesma URL base do axios, respeitando o `$base` da query string em ambiente de preview.

### Removido
- Removido suporte ao Vetur, que já não era utilizado. A extensão recomendada passa a ser a Vue - Official (Volar), oficial para o Vue 3.
- `docs`: Removida dependência `@bildvitta/vuex-offline`, que não era utilizada.

## [4.0.0-beta.1] - 16-10-2026
### Modificado
- `QasUploader`: Modificado componente pra exibir o template da imagem do upload com base na chave `full_path` retornada pela API `upload-credentials`.

### Corrigido
- `QasUploader`: Corrigido adicionar uma imagem após já existir uma imagem no upload, antes não acontecia nada por conta da validação interna do `maxFiles`.
- `build/release`: Corrigido script de release que falhava ao instalar o `ui` no `app-extension` antes da versão ficar disponível no npm.

## [4.0.0-beta.0] - 29-09-2026
### BREAKING CHANGES
- Removido suporte ao webpack; a documentação e o fluxo de desenvolvimento passam a considerar apenas Vite.

### Adicionado
- `QasAppUser`: adicionado o postMessage `setUser` pra o `@appnave/quasar-app-extension-hub` atualizar o `user` no localStorage ao alterar o vínculo.

### Modificado
- Removido suporte ao webpack; a documentação e o fluxo de desenvolvimento passam a considerar apenas Vite.
[4.0.0-beta.0]: https://github.com/bildvitta/asteroid/compare/v4.0.0-beta.0-alpha.0...v4.0.0-beta.0?expand=1
[4.0.0-beta.1]: https://github.com/bildvitta/asteroid/compare/v4.0.0-beta.1-alpha.5...v4.0.0-beta.1?expand=1
[4.0.0-beta.2]: https://github.com/bildvitta/asteroid/compare/v4.0.0-beta.2-alpha.3...v4.0.0-beta.2?expand=1
[4.0.0-beta.3]: https://github.com/bildvitta/asteroid/compare/v4.0.0-beta.2...v4.0.0-beta.3?expand=1
[4.0.0-beta.4]: https://github.com/bildvitta/asteroid/compare/v4.0.0-beta.4-alpha.1...v4.0.0-beta.4?expand=1