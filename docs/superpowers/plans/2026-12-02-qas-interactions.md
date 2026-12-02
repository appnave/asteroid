# QasInteractions Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Criar o componente `QasInteractions` (timeline de interações + formulário de envio) e a prop `reverse` no `QasInfiniteScroll`, com doc funcional.

**Architecture:** `QasInteractions` orquestra cinco componentes privados (`PvInteractions*`) e faz as requisições sozinho (GET via `QasInfiniteScroll` em modo `reverse`, POST próprio, padrão `QasFormView`). Regras puras (abas, layout por tipo, payload, preview de arquivo, merge de páginas, alvo de scroll) ficam em helpers testados com Vitest; os `.vue` são verificados por lint e pela doc.

**Tech Stack:** Vue 3 `<script setup>`, Quasar 2, Vitest + jsdom, docs Quasar app (`docs/`).

**Spec:** `docs/superpowers/specs/2026-12-02-qas-interactions-design.md`

## Global Constraints

- Branch: `feature/qas-interactions` (já criada). Commits com `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.
- Novos componentes em `<script setup>` com `defineOptions({ name })`; imports `Qas*` explícitos e relativos (`../badge/QasBadge.vue`); `q-*` sem import.
- Privados com prefixo `Pv` em `ui/src/components/interactions/private/`.
- Código em inglês; YML, Markdown, CHANGELOG e textos de UI em pt-BR.
- Componente injeta `axios` via `inject('axios')` (permite mock na doc via `provide`).
- Tipos de interação: `received`, `sent`, `internal_note`. Valores das abas padrão: `sent` e `internal_note`.
- Textos fixos (copiar literalmente):
  - Ações: `received` → "enviou uma mensagem pelo app"; `sent` → "respondeu ao cliente"; `internal_note` → "adicionou uma nota interna".
  - Abas: "Responder ao cliente" (descrição "Visível para o usuário no app", ícone `sym_r_visibility`); "Nota interna" (descrição "Não visível para o usuário", ícone `sym_r_lock`).
  - Cabeçalho da nota: "Nota interna · só a equipe vê". Título dos anexos: "Anexos". Botões: "Anexar arquivo", "Adicionar interação". Itens de menu: "Visualizar", "Baixar". Header padrão: "Interações".
  - Data do item: `dd/MM/yyyy · HH:mm` (helper `date` de `ui/src/helpers/filters.js`).
  - Notificações (mesmas do `QasFormView`): sucesso "Informações salvas com sucesso."; erro de validação "Não conseguimos salvar as informações. Por favor, revise os campos e tente novamente."; erro genérico "Não conseguimos salvar as informações. Por favor, tente novamente em alguns minutos.". Preferir `response.data.status.text` quando vier.
- Anexos: **apenas visualizar e baixar** (sem excluir).
- Teste: `npx vitest run <arquivo>`. Lint: `npx eslint <paths>`. (Atenção: `QasAlert.test.js` já falha na `develop` por causa do alias de `vue-router`; não é regressão.)

**Decisão sobre a spec (registrar no doc da spec no Task 6):** o POST envia `attachments` como objetos `{ name, url, format }` (model `use-object-model` do `QasUploader`) em vez de só URLs — o backend precisa do `name` para devolver `attachments: [{ name, url }]` na lista. E, no modo `reverse`, cada página é **invertida e inserida no início**, então o model do `QasInfiniteScroll` já fica em ordem de exibição (antiga → recente); o `PvInteractionsList` não reordena.

## Review Focus

1. **Dentro de overlay (drawer) com `max-height`** — o scroll da timeline deve ser o próprio container, não o do drawer. Hoje o `QasInfiniteScroll` prioriza o overlay e usa seletor global `'.qas-infinite-scroll'`. Coberto por `getInfiniteScrollTarget` no Task 1.
2. **URL de anexo assinada (S3 com `?X-Amz-...`)** — "Visualizar" deve aparecer para `.pdf`/imagens mesmo com query string. Coberto em `isPreviewableFile` no Task 2.
3. **Erro no envio (400/500)** — valores digitados e anexos continuam no form; erros aparecem sob os campos. Verificação manual na doc (Task 6, mock com modo de erro).
4. **Envio durante upload ou clique duplo** — "Adicionar interação" desabilitado enquanto `isUploading || isSubmitting`. Verificação manual (Task 4/6).
5. **Mensagem longa sem espaços / com quebras de linha** — quebra dentro da caixa (`white-space: pre-line; overflow-wrap: anywhere`). Item de mock na doc com URL longa (Task 6).

---

### Task 1: `reverse` no QasInfiniteScroll (+ correção do alvo de scroll)

**Files:**
- Create: `ui/src/helpers/private/merge-infinite-list.js`
- Create: `ui/src/helpers/private/get-infinite-scroll-target.js`
- Test: `ui/src/helpers/private/infinite-scroll.test.js`
- Modify: `ui/src/components/infinite-scroll/QasInfiniteScroll.vue` (prop, `attributes`, `fetchList`, ref no root)
- Modify: `ui/src/components/infinite-scroll/QasInfiniteScroll.yml`
- Create: `docs/src/examples/QasInfiniteScroll/Reverse.vue`
- Modify: `docs/src/pages/components/infinite-scroll.md`

**Interfaces:**
- Produces: `mergeInfiniteList({ list: Array, results: Array, reverse: Boolean }) => Array`; `getInfiniteScrollTarget({ element: HTMLElement|null, isOverlay: Boolean, maxHeight: String }) => HTMLElement|String|undefined`; prop `reverse: Boolean` (default `false`) em `QasInfiniteScroll`. Exposes existentes (`refresh`, `remove`, `fetchList`) inalterados.

- [ ] **Step 1: Write the failing tests**

```js
import { describe, it, expect } from 'vitest'
import mergeInfiniteList from './merge-infinite-list'
import getInfiniteScrollTarget from './get-infinite-scroll-target'

describe('mergeInfiniteList', () => {
  it('appends results when not reverse', () => {
    expect(mergeInfiniteList({ list: [1, 2], results: [3, 4], reverse: false })).toEqual([1, 2, 3, 4])
  })

  it('reverses the page and prepends it when reverse (API newest first)', () => {
    // lista exibida: 3 (antiga) → 1 (recente); nova página da API: 4, 5 (mais antigas, recente primeiro)
    expect(mergeInfiniteList({ list: [3, 2, 1], results: [4, 5], reverse: true })).toEqual([5, 4, 3, 2, 1])
  })

  it('does not mutate inputs', () => {
    const results = [4, 5]
    mergeInfiniteList({ list: [1], results, reverse: true })
    expect(results).toEqual([4, 5])
  })
})

describe('getInfiniteScrollTarget', () => {
  const element = document.createElement('div')

  it('uses own element when maxHeight is set, even inside overlay', () => {
    expect(getInfiniteScrollTarget({ element, isOverlay: true, maxHeight: '400px' })).toBe(element)
  })

  it('uses overlay content when inside overlay without maxHeight', () => {
    expect(getInfiniteScrollTarget({ element, isOverlay: true, maxHeight: '' })).toBe('.pv-layout-overlay-drawer__content')
  })

  it('returns undefined (window) otherwise', () => {
    expect(getInfiniteScrollTarget({ element, isOverlay: false, maxHeight: '' })).toBeUndefined()
  })
})
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run ui/src/helpers/private/infinite-scroll.test.js`
Expected: FAIL — módulos não encontrados.

- [ ] **Step 3: Implement os dois helpers (default export cada) e ligar no `QasInfiniteScroll`**

- `fetchList`: `const newList = mergeInfiniteList({ list: modelList.value, results: data.results || [], reverse: props.reverse })` (offset continua `newList.length`).
- `attributes`: `scrollTarget: getInfiniteScrollTarget({ element: root.value, isOverlay, maxHeight: props.maxHeight })`, `reverse: props.reverse`, antes do spread de `infiniteScrollProps`. Adicionar `ref="root"` no `div.qas-infinite-scroll`. Atualizar o comentário existente explicando a nova precedência (maxHeight > overlay > janela).
- `.yml`: prop `reverse` — "Habilita o modo invertido (estilo chat): o scroll começa no fim e carrega mais itens ao chegar no topo. A API deve retornar os itens do mais recente para o mais antigo; cada página é invertida e inserida no início da lista."

- [ ] **Step 4: Run tests to verify they pass**

Run: `npx vitest run ui/src/helpers/private/infinite-scroll.test.js`
Expected: PASS (6 testes).

- [ ] **Step 5: Doc — exemplo `Reverse.vue`** com `max-height="300px"`, `reverse`, e um axios falso via `provide('axios', { get })` que pagina 40 itens "Mensagem N" (N maior = mais recente, retornados do mais recente para o mais antigo). Adicionar `<doc-example file="QasInfiniteScroll/Reverse" title="Invertido (estilo chat)" />` no `.md`.

- [ ] **Step 6: Lint e commit**

Run: `npx eslint ui/src/helpers/private ui/src/components/infinite-scroll docs/src/examples/QasInfiniteScroll` → sem erros.

```bash
git add ui/src/helpers/private ui/src/components/infinite-scroll docs/src/examples/QasInfiniteScroll docs/src/pages/components/infinite-scroll.md
git commit -m "feat(infinite-scroll): add reverse mode and prefer own container as scroll target"
```

---

### Task 2: Regras puras do QasInteractions

**Files:**
- Create: `ui/src/components/interactions/enums/InteractionType.js`
- Create: `ui/src/components/interactions/helpers/get-normalized-tabs.js`
- Create: `ui/src/components/interactions/helpers/get-interaction-config.js`
- Create: `ui/src/components/interactions/helpers/get-submit-payload.js`
- Create: `ui/src/components/interactions/helpers/is-previewable-file.js`
- Test: `ui/src/components/interactions/helpers/interactions.test.js`

**Interfaces:**
- Produces:
  - `InteractionType = { Received: 'received', Sent: 'sent', InternalNote: 'internal_note' }` (export nomeado).
  - `defaultTabs` (export nomeado de `get-normalized-tabs.js`): `[{ value: 'sent', label: 'Responder ao cliente', icon: 'sym_r_chat', description: 'Visível para o usuário no app', descriptionIcon: 'sym_r_visibility' }, { value: 'internal_note', label: 'Nota interna', icon: 'sym_r_lock', description: 'Não visível para o usuário', descriptionIcon: 'sym_r_lock' }]`.
  - `getNormalizedTabs(tabs: Array) => Array` (default export).
  - `getInteractionConfig({ type: String, actionLabels?: Object, actionLabel?: String }) => { layout: 'received'|'sent'|'internal_note', icon: String, actionLabel: String }` (default export). Ícones: received `sym_r_person`, sent `sym_r_chat`, internal_note `sym_r_lock`.
  - `getSubmitPayload({ type: String, values: Object, attachments: Array }) => Object` (default export).
  - `isPreviewableFile(url: String) => Boolean` (default export).

- [ ] **Step 1: Write the failing tests**

```js
describe('getNormalizedTabs', () => {
  it('returns defaults when empty', () => expect(getNormalizedTabs([])).toEqual(defaultTabs))

  it('appends default internal note when missing', () => {
    const tabs = [{ value: 'broker', label: 'Responder ao corretor' }]
    expect(getNormalizedTabs(tabs)).toEqual([...tabs, defaultTabs[1]])
  })

  it('keeps custom internal note as given, without duplicating', () => {
    const tabs = [{ value: 'internal_note', label: 'Nota' }, { value: 'sent', label: 'Cliente' }]
    expect(getNormalizedTabs(tabs)).toEqual(tabs)
  })
})

describe('getInteractionConfig', () => {
  it.each([
    ['received', 'received', 'sym_r_person', 'enviou uma mensagem pelo app'],
    ['sent', 'sent', 'sym_r_chat', 'respondeu ao cliente'],
    ['internal_note', 'internal_note', 'sym_r_lock', 'adicionou uma nota interna']
  ])('maps %s', (type, layout, icon, actionLabel) => {
    expect(getInteractionConfig({ type })).toEqual({ layout, icon, actionLabel })
  })

  it('falls back to sent layout for unknown type', () => {
    expect(getInteractionConfig({ type: 'broker' }).layout).toBe('sent')
  })

  it('prefers item action_label, then actionLabels prop', () => {
    expect(getInteractionConfig({ type: 'sent', actionLabels: { sent: 'respondeu' } }).actionLabel).toBe('respondeu')
    expect(getInteractionConfig({ type: 'sent', actionLabels: { sent: 'x' }, actionLabel: 'item' }).actionLabel).toBe('item')
  })
})

describe('getSubmitPayload', () => {
  it('merges type, values and attachments', () => {
    const attachments = [{ name: 'a.jpg', url: 'https://x/a.jpg', format: 'image/jpeg' }]
    expect(getSubmitPayload({ type: 'sent', values: { message: 'Oi', status: 'open' }, attachments }))
      .toEqual({ type: 'sent', message: 'Oi', status: 'open', attachments })
  })

  it('type wins over a field named type', () => {
    expect(getSubmitPayload({ type: 'internal_note', values: { type: 'x' }, attachments: [] }).type).toBe('internal_note')
  })
})

describe('isPreviewableFile', () => {
  it.each([
    ['https://s3/a.pdf', true],
    ['https://s3/a.JPG?X-Amz-Signature=1', true],
    ['https://s3/a.png', true],
    ['https://s3/a.docx', false],
    ['', false]
  ])('%s → %s', (url, expected) => expect(isPreviewableFile(url)).toBe(expected))
})
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run ui/src/components/interactions/helpers/interactions.test.js`
Expected: FAIL — módulos não encontrados.

- [ ] **Step 3: Implement helpers e enum**

`isPreviewableFile`: remove query (`split('?')[0]`), compara extensão em minúsculas com `pdf, jpg, jpeg, png, gif, bmp, webp, svg`. `getInteractionConfig`: tipo desconhecido usa config de `sent`; label = `actionLabel || actionLabels[type] || padrão do layout`.

- [ ] **Step 4: Run tests to verify they pass**

Run: `npx vitest run ui/src/components/interactions/helpers/interactions.test.js` → PASS.

- [ ] **Step 5: Lint e commit**

```bash
npx eslint ui/src/components/interactions
git add ui/src/components/interactions
git commit -m "feat(interactions): add tabs, item config, payload and preview helpers"
```

---

### Task 3: Timeline (lista, item, anexo)

**Files:**
- Create: `ui/src/components/interactions/private/PvInteractionsAttachment.vue`
- Create: `ui/src/components/interactions/private/PvInteractionsItem.vue`
- Create: `ui/src/components/interactions/private/PvInteractionsList.vue`

**Interfaces:**
- Consumes: `getInteractionConfig`, `isPreviewableFile` (Task 2); `QasInfiniteScroll` com `reverse` (Task 1).
- Produces:
  - `PvInteractionsAttachment` — props `name: String`, `url: String`. Card com nome + `QasActionsMenu` (`list`: `visualize` só se `isPreviewableFile(url)` → abre `QasDialogFilePreview` com `title=name`; `download` → `downloadFile({ url, name })` de `ui/src/helpers/download-file.js`).
  - `PvInteractionsItem` — props `item: Object` (contrato da spec), `actionLabels: Object`. Usa `getInteractionConfig({ type: item.type, actionLabels, actionLabel: item.action_label })`. Linha vertical da timeline entre itens; ícone em círculo por layout; header (autor negrito, ação em `text-grey-8`, `QasBadge` com `item.status.label`/`item.status.color` se houver, data à direita); caixa por layout (cores abaixo); mensagem com `white-space: pre-line; overflow-wrap: anywhere`; seção "Anexos" com `PvInteractionsAttachment` em `row q-gutter-sm` se houver anexos.
  - `PvInteractionsList` — props `url`, `params`, `limitPerPage`, `maxHeight`, `actionLabels`; emits `fetch-success`, `fetch-error` (repasse); expose `refresh()`. Renderiza `QasInfiniteScroll` com `reverse`, `v-model:list` local e `PvInteractionsItem` por item (key `item.uuid`). `refresh()` chama o `refresh` do infinite scroll e, no próximo `fetch-success`, rola o container até o fim (`scrollTop = scrollHeight`).
- Cores (BEM `qas-interactions-item--<layout>`): received: círculo e caixa `$grey-2`, sem borda; sent: círculo `$light-blue-1`/ícone `primary`, caixa branca com borda `var(--qas-border-grey)`; internal_note: círculo e caixa `$yellow-1` com borda `$yellow-8`. Raio `var(--qas-generic-border-radius)`.

- [ ] **Step 1: Implementar os três componentes conforme Interfaces.**
- [ ] **Step 2: Lint**

Run: `npx eslint ui/src/components/interactions` → sem erros.

- [ ] **Step 3: Commit**

```bash
git add ui/src/components/interactions/private
git commit -m "feat(interactions): add timeline list, item and attachment"
```

(Verificação visual acontece no Task 6, quando a doc existir.)

---

### Task 4: Formulário (abas + campos + anexar)

**Files:**
- Create: `ui/src/components/interactions/private/PvInteractionsTabs.vue`
- Create: `ui/src/components/interactions/private/PvInteractionsForm.vue`

**Interfaces:**
- Consumes: `getNormalizedTabs` (Task 2).
- Produces:
  - `PvInteractionsTabs` — props `tabs: Array` (já normalizadas), `modelValue: String`, `disable: Boolean`; emits `update:modelValue`. Grupo segmentado: contorno `var(--qas-border-grey)`, padding `2xs`; aba = `QasBtn` `variant="tertiary"` com ícone à esquerda; ativa com fundo `$light-blue-1` e texto `primary`; desabilitado tudo cinza. À direita, `q-icon` + texto `text-grey-8` com `descriptionIcon`/`description` da aba ativa.
  - `PvInteractionsForm` — props `fields`, `fieldsProps`, `formGeneratorProps`, `errors`, `tabs`, `disable`, `submitting: Boolean`, `entity: String`, `uploaderProps`, `submitButtonLabel`; models `v-model` (values Object), `v-model:tab` (String), `v-model:attachments` (Array de `{ name, url, format }`); emit `submit`.
    - Campos: `QasFormGenerator` com `fields`, `errors`, `disable`, `fieldsProps` = merge de `fieldsProps` com `activeTab.fieldsProps`.
    - Anexar: `QasUploader` oculto (`multiple`, `use-object-model`, `:use-header="false"`, `:use-gallery-card="false"`, `:use-empty-result-text="false"`, `:entity`, `v-model="attachments"`, `v-model:uploading="isUploading"`, `v-bind="uploaderProps"`). Botão "Anexar arquivo" (`QasBtn` tertiary, ícone `sym_r_attach_file`) chama `uploaderRef.dispatchUpload()`. Arquivos aparecem como `QasBadge removable` (label = `name`) acima da linha de botões; remover tira do array.
    - Botão "Adicionar interação" (`QasBtn` primary) com `:loading="submitting"` e `:disable="disable || isUploading || submitting"`; emite `submit`.
    - Se `use-object-model` do `QasUploader` exigir `fields` ou abrir dialog de edição, passar o que for preciso para não abrir nada; anotar o que foi feito na resposta do task.

- [ ] **Step 1: Implementar `PvInteractionsTabs` e `PvInteractionsForm` conforme Interfaces.**
- [ ] **Step 2: Lint** — `npx eslint ui/src/components/interactions` → sem erros.
- [ ] **Step 3: Commit**

```bash
git add ui/src/components/interactions/private
git commit -m "feat(interactions): add segmented tabs and interaction form"
```

---

### Task 5: QasInteractions (orquestração, API, registro)

**Files:**
- Create: `ui/src/components/interactions/QasInteractions.vue`
- Create: `ui/src/components/interactions/QasInteractions.yml`
- Modify: `ui/src/asteroid.js` (export em ordem alfabética, após `QasInput`)

**Interfaces:**
- Consumes: `PvInteractionsList` (`refresh()`), `PvInteractionsForm`, `getNormalizedTabs`, `getSubmitPayload`, `NotifySuccess`/`NotifyError` (`../../plugins/...`).
- Produces (API pública, igual à spec): props `url` (req.), `entity` (req.), `fields`, `fieldsProps`, `formGeneratorProps`, `tabs` (default `[]` → padrão via `getNormalizedTabs`), `disable`, `headerProps` (default `{ label: 'Interações' }`), `actionLabels`, `maxHeight` (default `'500px'`), `limitPerPage` (12), `params`, `uploaderProps`, `beforeSubmit: Function`, `submitButtonLabel` (default `'Adicionar interação'`); model `tab` (`defineModel('tab', { default: 'sent' })`); emits `submit-success`, `submit-error`, `fetch-success`, `fetch-error`; expose `refresh()`.
- Estrutura: `QasBox` > `QasHeader v-bind="headerProps"` > `PvInteractionsList` > separador > `PvInteractionsForm`.
- Fluxo de envio:
  - `submitHandler()`: monta `payload = getSubmitPayload({ type: tab, values, attachments })`; se `beforeSubmit`, chama `beforeSubmit({ payload: { payload, url: props.url }, resolve: submit })`; senão `submit()`.
  - `submit({ payload, url } = {})`: `if (props.disable) return`; `axios.post(url || props.url, payload || <payload atual>)`.
    - Sucesso: limpa `values` (`{}`), `attachments` (`[]`), `errors` (`{}`), mantém `tab`, `NotifySuccess(status.text || padrão)`, emite `submit-success(response)`, chama `list.refresh()`.
    - Erro: `errors = error.response.data.errors || {}`; `NotifyError(status.text || validationError|error)` (mesma lógica do `QasFormView`); mantém valores e anexos; emite `submit-error(error)`.
- `.yml`: todas as props, eventos, model e método `refresh` em pt-BR, incluindo o contrato de API (GET/POST) resumido no `meta.desc` ou na doc.

- [ ] **Step 1: Implementar `QasInteractions.vue` e `.yml`, registrar em `asteroid.js`.**
- [ ] **Step 2: Rodar testes e lint**

Run: `npx vitest run ui/src/helpers/private ui/src/components/interactions && npx eslint ui/src/components/interactions ui/src/asteroid.js`
Expected: testes PASS, lint sem erros.

- [ ] **Step 3: Commit**

```bash
git add ui/src/components/interactions ui/src/asteroid.js
git commit -m "feat(interactions): add QasInteractions component"
```

---

### Task 6: Doc funcional, changelog e verificação visual

**Files:**
- Create: `docs/src/mocks/interactions.js` — `createInteractionsAxios({ count = 30, failSubmit = false } = {})` retorna `{ get, post }` em memória: `get(url, { params: { offset, limit } })` → `{ data: { count, results } }` do mais recente para o mais antigo, com atraso de ~500ms; `post(url, payload)` → insere item `{ uuid, type: payload.type, author: { name: 'Você' }, status, message: payload.message, attachments, created_at: now }` e resolve `{ data: { status: { text: 'Interação adicionada.' }, result } }`; com `failSubmit`, rejeita com `{ response: { data: { errors: { message: ['Campo obrigatório.'] } } } }`. `fields` exportado: `status` (select "Status da ocorrência" com opções Em aberto/Em processo/Finalizado, `col: 6`) e `message` (textarea "Escreva uma resposta para o cliente...", `max_length: 200`). Mocks incluem os três tipos, um item com 3 anexos (2 `.jpg`, 1 `.pdf`, um deles com query string), um com quebras de linha e um com URL longa sem espaços.
- Create: `docs/src/examples/QasInteractions/Basic.vue` — `provide('axios', createInteractionsAxios())`, `header-props="{ label: 'Interações da equipe' }"`.
- Create: `docs/src/examples/QasInteractions/Disabled.vue`, `CustomTabs.vue` (abas `[{ value: 'broker', label: 'Responder ao corretor', icon: 'sym_r_support_agent', description: 'Visível para o corretor', descriptionIcon: 'sym_r_visibility', fieldsProps: { message: { placeholder: 'Escreva para o corretor...' } } }]` → mostra a nota interna adicionada automaticamente), `WithError.vue` (`failSubmit: true`), `Empty.vue` (`count: 0`).
- Create: `docs/src/pages/components/interactions.md` — `<doc-api file="interactions/QasInteractions" name="QasInteractions" />`, bloco `:::info` com o contrato GET/POST da spec (com `attachments` como objetos), `:::warning` se o upload não funcionar na doc, e os 5 exemplos.
- Modify: `docs/src/assets/menu.js` — `{ name: 'Interactions', path: '/components/interactions' }` após `Input`.
- Modify: `CHANGELOG.md` — seção `## Não publicado` no topo (abaixo do texto introdutório) com:
  - Adicionado: `QasInteractions`: novo componente de interações entre usuários (timeline com infinite scroll invertido, nota interna, anexos com visualizar/baixar e formulário com campos via prop).
  - Adicionado: `QasInfiniteScroll`: nova prop `reverse` (modo chat).
  - Corrigido: `QasInfiniteScroll`: com `max-height`, o scroll passa a ser o próprio container mesmo dentro de overlay.
- Modify: `.agents/skills/asteroid-ui/SKILL.md` — `QasInteractions` na linha **Display**.
- Modify: `docs/superpowers/specs/2026-12-02-qas-interactions-design.md` — `attachments` do POST como objetos `{ name, url, format }`; merge `reverse` invertendo a página.

- [ ] **Step 1: Criar mocks, exemplos, página, menu, changelog e atualizações de skill/spec.**
- [ ] **Step 2: Lint** — `npx eslint docs/src/examples/QasInteractions docs/src/mocks/interactions.js` → sem erros.
- [ ] **Step 3: Verificação visual** — subir a doc (`cd docs && npx quasar dev`) e conferir em `/components/interactions`:
  - Abre rolado até o fim; rolar ao topo carrega mais antigas sem pular a posição; "Básico" carrega 30 itens no total e para.
  - Três layouts batem com os prints (ícones, cores, badge, data `dd/MM/yyyy · HH:mm`); nota interna com cabeçalho; quebras de linha preservadas; URL longa quebra.
  - Menu do anexo: `.jpg`/`.pdf` (inclusive com query) têm Visualizar + Baixar; Visualizar abre o `QasDialogFilePreview`.
  - Trocar aba troca a descrição à direita; "Abas customizadas" mostra "Nota interna" no final e o placeholder do corretor.
  - Enviar adiciona o item no fim e rola até ele; form limpo e aba mantida.
  - "Com erro": erro sob o campo, valores mantidos, toast de validação.
  - "Desabilitado": tudo cinza e botão inativo. "Vazio": texto de resultado vazio e form utilizável.
  - Exemplo `QasInfiniteScroll/Reverse` funciona.
- [ ] **Step 4: Commit**

```bash
git add docs CHANGELOG.md .agents/skills/asteroid-ui/SKILL.md
git commit -m "docs(interactions): add functional docs, examples and changelog"
```
