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
### Corrigido
- `QasSelectFilter`: Corrigido o valor selecionado, que era perdido ao abrir um overlay por cima da tela. Ao voltar para a tela pelo menu, o filtro voltava para o valor padrão.

## [4.0.0-beta.6] - 21-12-2026
### Adicionado
- `QasFormattedText`: novo componente para exibir HTML vindo da API (ex: descrições e instruções de configuração) seguindo o Design System. O HTML é sanitizado (remove scripts, estilos inline, eventos e URLs inseguras) e recebe as classes de tipografia, cores e espaçamento do DS.

### Modificado
- CI (GitHub Actions): os testes de componente agora rodam somente se estiverem listados em `test/ci-tests.js`, que tem os componentes mais usados nos produtos, os que servem de base para outros componentes, os campos do `QasField` e as views. Os testes de helpers, composables, mixins, plugins e app-extension continuam rodando sempre. Adicionado o script `npm run run:test:ci` para rodar localmente os mesmos testes do CI.

## [4.0.0-beta.5] - 14-12-2026
### BREAKING CHANGES
- `QasDialog`: com `use-form`, o evento `validate` agora emite um boolean no lugar de uma Promise. Se o seu código usa `.then()` no valor recebido pelo `@validate`, troque para usar o boolean direto.
- `QasGridGenerator`: `use-empty-result` agora funciona. Campos com lista ou objeto vazio passam a exibir "-" e, com `false`, campos vazios são escondidos.

### Adicionado
- Testes unitários nos componentes, composables, helpers, mixins e plugins.
- `QasInfiniteScroll`: Adicionado o model `metadata`, preenchido com o `metadata` retornado pela API a cada busca e também enviado no evento `fetch-success`.

### Corrigido
- `filterObject` (helper): Corrigido erro ao chamar sem o segundo argumento, que quebrava com `Cannot read properties of undefined`. Adicionado valor padrão `[]` para `models`.
- `QasBoardGenerator`:
  - Corrigido o erro sem tratamento no console ao clicar em "Tentar novamente" ou "Ver mais" quando a coluna falha de novo.
  - Removido `console.log` de depuração ao buscar as colunas.
- `QasDateTimeInput`: Corrigida a validação de datas que não existem (ex: `31/04` ou `29/02` em ano não bissexto), que eram salvas como a data seguinte sem aviso. Agora exibe "Data inválida.".
- `QasDialogFilePreview`:
  - Corrigido o aviso "Erro ao carregar imagem.", que continuava aparecendo ao abrir outra imagem depois de uma falha.
  - Corrigido o download, que salvava o arquivo como "undefined" por usar um prop inexistente (`fileName`) com o argumento errado no helper. Agora usa o prop `fileName` quando fornecido, ou o nome derivado da URL pelo próprio navegador como fallback.
- `QasFilters`: Corrigido erro ao abrir ou navegar em uma tela com filtros na URL quando a entidade não tem store (ex: `QasListView` com `use-store` false).
- `QasFormView`:
  - Corrigida a prop `ignore-keys-in-unsaved-changes`, que não ignorava as chaves ao verificar se havia alterações não salvas.
  - Corrigido o evento `delete-success`, que continuava sendo ouvido após o componente ser desmontado.
- `QasGallery`: Corrigido o `update:modelValue` ao excluir sem `use-object-model`, que emitia lista de objetos `{ url }` em vez da lista de URLs original.
- `QasGridGenerator`: Corrigida a prop `use-empty-result`, que não tinha efeito. Com `false`, os campos vazios são escondidos. No padrão (`true`), campos com lista ou objeto vazio, que antes eram escondidos, agora aparecem com "-".
- `QasHeader`: Corrigido o slot `actions`, que não era exibido quando o header não tinha label nem descrição.
- `QasInfiniteScroll`:
  - Corrigido o `refresh`, que não buscava a lista de novo depois de um erro (ex: ao trocar de aba no histórico da venda).
  - Corrigido o `refresh` com uma busca em andamento (ex: ao trocar de filtro ou aba enquanto a próxima página carrega), que misturava a resposta antiga na lista nova. Agora a resposta antiga é descartada.
  - Corrigida a primeira página, que só era buscada ao rolar a tela quando o conteúdo já ocupava a tela (ex: conteúdo acima da lista ou skeleton). Agora a primeira página é sempre buscada ao montar o componente e no `refresh`.
- `QasOptionGroup`: Corrigido o `type="checkbox"` (e `toggle`), que não tinha efeito e sempre renderizava radio buttons. A prop `type` agora é repassada ao `QOptionGroup` do Quasar.
- `QasPasswordStrengthChecker`: Corrigido erro que quebrava o componente quando a senha não atendia nenhum critério (ex: só "ç" ou espaço). Agora exibe "Muito fraco".
- `QasReportsFilters`: Corrigido o botão "Filtrar", que ficava habilitado quando um filtro obrigatório era limpo.
- `QasSearchBox` e `QasSelect`: Corrigida a prop `options-to-exclude`, que removia as opções direto do array recebido em `list`/`options`, alterando a lista do componente pai.
- `QasSelect`, `QasSearchBox`, `QasSelectList` e `QasSelectListDialog`: Corrigido o aviso de prop obrigatória (`entity` e `name`) no lazy loading, que nunca era exibido. Agora a mensagem aparece no console e a requisição não é feita.
- `QasSelectListDialog`: Corrigido o item que, removido e adicionado de novo sem lazy loading, aparecia com o `value` no lugar do `label`.
- `QasStepperFormView`: Corrigidos os passos com `name`, que nunca eram marcados como concluídos.
- `QasTableGenerator`: Corrigida a limpeza do scroll (observer, gradiente e eventos), que não era executada ao desmontar o componente, inclusive o listener de `resize` quando a tabela não ultrapassava a largura da tela.
- `QasTableGenerator` e `QasGridGenerator`: Corrigido erro que quebrava o componente quando um campo `select` com `multiple` vinha sem valor.
- `QasTextTruncate`: Corrigido o dialog, que exibia o HTML do conteúdo como texto (ex: `<b>`, `&amp;`) quando o texto vinha pelo slot.
- `QasTooltip`: Corrigida a referência compartilhada `activeTooltip`, que não era limpa ao desmontar o componente.
- `QasTransfer`: Corrigida a quantidade de itens, que não aparecia nos títulos das colunas, e a sincronização com `options` e `v-model`: os selecionados não duplicam mais quando as `options` mudam, e limpar o model por fora limpa as selecionadas.
- `QasTreeGenerator`: Corrigida a validação de campo obrigatório no nome do ramo, que permitia salvar com o campo vazio.
- `QasWhatsappLink`: Corrigido o texto da mensagem, que era cortado ao conter caracteres como `#` e `&`.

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
[4.0.0-beta.5]: https://github.com/bildvitta/asteroid/compare/v4.0.0-beta.5-alpha.3...v4.0.0-beta.5?expand=1
[4.0.0-beta.6]: https://github.com/bildvitta/asteroid/compare/v4.0.0-beta.6-alpha.4...v4.0.0-beta.6?expand=1