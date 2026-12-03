---
name: asteroid-coding-conventions
description: Convenções de código do Asteroid (Design System primeiro — tokens de tipografia, cores, espaçamento e classes utilitárias antes de CSS customizado —, nomenclatura, estrutura de componentes Vue com <script setup>, ordem das seções, v-bind de props, template refs, computeds, handlers, imports, YML de API e exemplos da doc). Use SEMPRE antes de criar, alterar ou revisar componentes, helpers, composables, testes ou exemplos da documentação em ui/ ou docs/.
---

# Convenções de Código do Asteroid

## Nomenclatura

### Componentes

| Contexto | Convenção | Exemplo |
|----------|-----------|---------|
| Nome do componente | `Qas` + PascalCase | `QasFormView`, `QasBtn` |
| Arquivo `.vue` | PascalCase (igual ao nome) | `QasFormView.vue` |
| Pasta do componente | kebab-case | `form-view/`, `btn/` |
| Uso no template | `qas-` + kebab-case | `<qas-form-view>`, `<qas-btn>` |
| Sub-componentes privados | `Pv` + PascalCase | `PvTableGeneratorTd.vue` |
| Arquivo de API | PascalCase + `.yml` | `QasFormView.yml` |

### Composables

| Contexto | Convenção | Exemplo |
|----------|-----------|---------|
| Arquivo | `use-<nome>.js` (kebab-case) | `use-form.js` |
| Export | `use<Nome>` (camelCase) | `useForm` |
| Composables privados | Em pasta `private/` | `composables/private/use-internal.js` |

### Helpers

| Contexto | Convenção | Exemplo |
|----------|-----------|---------|
| Arquivo | kebab-case | `is-empty.js`, `filter-object.js` |
| Export | camelCase (default export) | `isEmpty`, `filterObject` |
| Helpers privados | Em pasta `private/` | `helpers/private/has-parent.js` |

### Mixins

| Contexto | Convenção | Exemplo |
|----------|-----------|---------|
| Arquivo | kebab-case | `view.js`, `form.js` |
| Export | `<nome>Mixin` | `viewMixin`, `formMixin` |
| Propriedades internas | Prefixo `mx_` | `mx_isFetching`, `mx_setFields()` |

### CSS

| Contexto | Convenção | Exemplo |
|----------|-----------|---------|
| Classes de componente | BEM-like com `qas-` | `qas-form-view__btn`, `qas-btn--primary` |
| Variáveis CSS | `--qas-<nome>` | `--qas-background-color` |
| Variáveis Sass | `$<nome>` | `$primary`, `$generic-border-radius` |
| Mixins Sass | `set-<ação>` | `@include set-brand()`, `@include set-typography()` |

### Enums

| Contexto | Convenção | Exemplo |
|----------|-----------|---------|
| Arquivo | PascalCase | `Align.js`, `Status.js` |
| Export | Objeto PascalCase | `Align`, `Status` |

## Estrutura de Componente

### Options API (padrão atual — maioria dos componentes)

```vue
<template>
  <div class="qas-meu-componente">
    <qas-sub-componente :data-cy="`meu-componente-acao-${entity}`" />
  </div>
</template>

<script>
import { getAction } from '@bildvitta/store-adapter'
import QasSubComponente from '../sub-componente/QasSubComponente.vue'

export default {
  name: 'QasMeuComponente',
  
  components: {
    QasSubComponente
  },
  
  mixins: [viewMixin],
  
  props: {
    entity: {
      type: String,
      required: true
    },
    
    label: {
      type: String,
      default: ''
    }
  },
  
  emits: ['update:modelValue'],
  
  data () {
    return {
      isLoading: false
    }
  },
  
  computed: {
    classes () {
      return {
        'qas-meu-componente--active': this.isActive
      }
    }
  },
  
  methods: {
    handleClick () {
      // ...
    }
  }
}
</script>
```

### Composition API (`<script setup>` — padrão para novos componentes, sempre preferir quando possível)

```vue
<template>
  <div class="qas-meu-componente">
    <qas-list ref="list" v-bind="listProps" />

    <q-btn v-bind="buttonProps" />
  </div>
</template>

<script setup>
import QasList from '../list/QasList.vue'

import getPayload from './helpers/get-payload.js'
import promiseHandler from '../../helpers/promise-handler.js'
import { useScreen } from '../../composables'

import { computed, inject, ref, useTemplateRef, watch } from 'vue'

defineOptions({
  name: 'QasMeuComponente',
  inheritAttrs: false
})

const props = defineProps({
  label: {
    type: String,
    default: ''
  },

  variant: {
    type: String,
    default: 'primary',
    validator: value => ['primary', 'secondary', 'tertiary'].includes(value)
  }
})

// models
const model = defineModel({ type: String, default: '' })

// emits
const emit = defineEmits(['click', 'fetch-success'])

// expose
defineExpose({ refresh })

// globals
const axios = inject('axios')

// composables
const { isSmallScreen } = useScreen()

// template refs
const listRef = useTemplateRef('list')

// refs
const isLoading = ref(false)

// consts
const Messages = {
  Success: 'Salvo com sucesso.'
}

// computeds
const buttonProps = computed(() => {
  return {
    label: props.label,
    loading: isLoading.value,
    variant: props.variant,

    // events
    onClick
  }
})

const listProps = computed(() => {
  return {
    dense: isSmallScreen.value,

    // events
    onFetchSuccess
  }
})

const isPrimary = computed(() => props.variant === 'primary')

// watch
watch(model, refresh)

// functions
async function onClick () {
  const { data, error } = await promiseHandler(axios.post('/url', getPayload()), {
    useLoading: false,
    onLoading: setLoading
  })

  if (error) return

  emit('click', data)
}

function onFetchSuccess (payload) {
  emit('fetch-success', payload)
}

function setLoading (value) {
  isLoading.value = value
}

function refresh () {
  listRef.value?.refresh()
}
</script>
```

### Padrões de `<script setup>` (cobrados no code-review)

**Ordem das seções**, sempre com o comentário de cada uma (omita as que não existirem):

1. `defineOptions` e `const props = defineProps(...)`
2. `// models` (`defineModel`)
3. `// emits` (`defineEmits`)
4. `// expose` (`defineExpose`; funções declaradas com `function` são hoisted)
5. `// globals` (`inject`)
6. `// composables`
7. `// template refs`
8. `// refs`
9. `// consts` (constantes do componente, ex: mapas de mensagens, ids gerados)
10. `// computeds`
11. `// watch` (não `// watchers`)
12. `// functions`

**Template refs**: sempre `const xRef = useTemplateRef('x')` na seção `// template refs`, nunca `ref(null)`. Para acessar o elemento raiz de um componente filho, use `xRef.value?.$el` em vez de `querySelector`.

**Computeds**: se retornam objeto, chamada de função ou template string, use bloco com `return`. Só expressões simples (comparação, booleano, acesso a propriedade) ficam inline.

```js
// ❌
const tabs = computed(() => getNormalizedTabs(props.tabs))
const classes = computed(() => `qas-item--${props.type}`)
const attrs = computed(() => ({ label: props.label }))

// ✅
const tabs = computed(() => {
  return getNormalizedTabs(props.tabs)
})

const hasItems = computed(() => !!props.list.length)
```

**Handlers**: nada de arrow function inline em objetos de props, listas de ações (`handler`) ou eventos. Crie funções nomeadas em `// functions` e referencie no objeto (`handler: openPreview`, `onStart: setUploading`).

**Requests**: use `promiseHandler` (`helpers/promise-handler.js`) em vez de `try/catch/finally` manual. Para estado de loading local, `useLoading: false` + `onLoading: setX`.

**Lógica duplicada**: se duas funções montam o mesmo dado (ex: payload), extraia uma função (`getPayload()`) e use nas duas.

**Estado ligado a requests**: flags setadas antes de uma request (ex: `shouldScrollToBottom`) também precisam ser resetadas no caminho de erro, não só no sucesso.

**Nomes**:
- Computada usada em `v-bind` de um componente: sufixo `Props` (`listProps`, `submitButtonProps`). Quando mescla defaults com uma prop do usuário: `defaultXProps` (ex: `defaultHeaderProps`, `defaultUploaderProps`).
- Objetos/coleções que listam itens: sufixo `List` (ex: `statusList`, `actionsList`), não plural solto (`statuses`).

**Imports**: imports relativos de arquivos JS com a extensão `.js` (`'./helpers/get-valid-tab.js'`, `'../enums/InteractionType.js'`).

**Largura**: máximo de 120 colunas no JS.

## Padrões de Template

### Props via `v-bind`
- Componente com muitas props (a partir de ~4) ou com qualquer objeto literal no template → computada `xProps` + `v-bind="xProps"`.
- Eventos vão no **fim** do objeto, depois do comentário `// events`, como `onNomeDoEvento: funcaoNomeada`.
- `v-model`, `ref` e `class` continuam no template.
- Exceção: handler que depende do escopo de um slot (ex: `context.dispatchUpload`) fica no template.

```vue
<!-- ❌ -->
<qas-actions-menu :button-props="{ color: 'grey-10' }" :list="actionsList" use-dropdown-always :use-label="false" />
<pv-list :limit-per-page="limitPerPage" :max-height="maxHeight" :params="params" :url="url" @fetch-error="emit('fetch-error', $event)" />

<!-- ✅ -->
<qas-actions-menu v-if="hasActions" v-bind="actionsMenuProps" />
<pv-list ref="list" v-bind="listProps" />
```

### Listas
- `:key` estável vindo da API (`item.uuid`); não use o índice como fallback em listas paginadas/invertidas, pois os índices mudam a cada página.
- Não renderize menus/botões sem opções (ex: `v-if="hasActions"` quando a lista de ações pode ficar vazia).

### Exemplos da documentação
Os clientes copiam os exemplos, então seguem as mesmas regras: nada de objeto inline no template, props em `const` e `v-bind`.

```vue
<template>
  <qas-interactions v-model:tab="tab" v-bind="interactionsProps" />
</template>

<script setup>
const headerProps = {
  labelProps: { label: 'Interações da equipe' }
}

const interactionsProps = {
  entity: 'interactions',
  headerProps,
  url: 'interactions'
}
</script>
```

### Atributos de Teste
Todos componentes interagíveis incluem `data-cy` para E2E:
```html
<q-btn :data-cy="`form-view-submit-${entity}`" />
```

### Importação de Componentes
- Componentes `Qas*` são importados localmente (não usam registro global)
- Componentes `q-*` (Quasar) são usados diretamente (auto-importados)
- `unplugin-vue-components` faz auto-import nos projetos host, mas dentro do próprio UI os imports são explícitos

### Slots
Arquitetura slot-driven extensiva:
```vue
<slot name="header" v-bind="headerProps" />
<slot name="default" />
<slot name="actions" v-bind="{ submit, cancel }" />
<slot name="footer" />
```

## Estilo: Design System primeiro

O Asteroid **é** o Design System. Todo desenvolvimento (componentes, exemplos da doc, projetos que consomem o Asteroid) deve usar o que o DS já oferece **antes** de escrever CSS customizado. Ordem de preferência:

### 1. Componente e props do DS
Use um componente `Qas*` e suas props antes de montar elemento + CSS (ex: `qas-box` com `outlined`/`unelevated`/`spacing-y`, `qas-btn` com `variant`/`color`, `qas-badge`, `qas-header` com `labelProps`). Não sobrescreva o visual de um componente do DS se uma prop resolve.

### 2. Classes utilitárias (tokens já aplicados)

| O que | Use | Não use |
|-------|-----|---------|
| Tipografia | `text-h1`…`text-h6`, `text-subtitle1`, `text-subtitle2`, `text-body1`, `text-body2`, `text-caption`, `text-overline` (tokens em `ui/src/css/variables/typography.scss`) | `font-size`, `font-weight`, `line-height`, `letter-spacing` no CSS |
| Peso | `text-weight-{thin,light,regular,medium,bold,bolder}`; para 600 prefira o token certo (ex: `text-body2` + 600 = `text-subtitle2`) | `font-weight: 600` |
| Altura de linha | `qs-lh-{xs,sm,md,lg,xl}` | `line-height` solto |
| Cores | `text-<cor>` / `bg-<cor>` da paleta Quasar (`grey-1`…`grey-10`, `light-blue-1`, `yellow-2`…) e da marca (`primary`, `secondary`, `primary-contrast`, `secondary-contrast`, `positive`, `negative`, `warning`, `info`, `magic-ai`) | hex/rgb/hsl soltos |
| Espaçamento | `q-{p,m}{a,x,y,t,b,l,r}-{none,xs,sm,md,lg,xl,2xl,3xl,4xl,5xl}`, `q-gutter-*`, `q-col-gutter-*`, `q-gutter-x-*`/`q-gutter-y-*` | `padding`/`margin` em px |
| Layout | `row`, `column`, `col`, `col-*`, `items-*`, `justify-*`, `no-wrap`, `flex`, `flex-center`, `self-*` | `display: flex` + alinhamentos no CSS |
| Texto | `ellipsis`, `text-no-wrap`, `text-break`, `text-underline`, `text-no-decoration`, `text-center`… | equivalentes no CSS |
| Borda e raio | `bordered`, `border-grey`/`border-primary`/`border-secondary` + `border-top`/`border-bottom`/`border-left`/`border-right`, `rounded-borders`, `rounded-borders-sm`/`-lg` | `border`/`border-radius` com valores fixos |
| Outros | `opacity-10`…`opacity-90`, `secondary-scroll`, `container`/`container-{xs..lg}`, `unset` | |

Escala de espaçamento (`ui/src/css/variables/spacing.scss`): `none` 0 · `xs` 4px · `sm` 8px · `md` 16px · `lg` 24px · `xl` 32px · `2xl` 40px · `3xl` 48px · `4xl` 56px · `5xl` 64px.

Estilo que muda por estado/variante: prefira uma computada que retorna **classes utilitárias** (ex: `['bg-grey-2', 'text-grey-8']`) em vez de modificador BEM com CSS de cor.

### 3. CSS customizado (último recurso)
Só quando não existe utilitário (seletor de estado, pseudo-elemento, `column-gap`, `overflow-wrap`, dimensões específicas do layout) — e **sempre com tokens**:

- Espaçamento: `var(--qas-spacing-<tamanho>)`
- Cores: variáveis Sass da paleta/marca (`$grey-4`, `$primary`, `$light-blue-1`…) ou `var(--qas-border-grey)`, `var(--q-primary)`
- Raio e transição: `var(--qas-generic-border-radius)` / `$generic-border-radius`, `var(--qas-generic-transition)`
- Tipografia: `@include set-typography($body2)` (mapas `$h1`…`$caption`)
- Classes BEM com prefixo do componente (`qas-x__elemento`, `pv-x__elemento`)

Evite:
- valores mágicos (`13px`, `#333`) quando existe token;
- CSS que só replica uma classe utilitária;
- `!important` para brigar com o DS — prefira uma prop do componente; se for inevitável, deixe um comentário explicando o porquê.

## Documentação de API (YML)

### Estrutura Completa

```yaml
type: component

# Mixins de API do Quasar (herda props)
mixins:
  - quasar/dist/api/QBtn.json

meta:
  desc: "Descrição do componente em português brasileiro."

props:
  label:
    desc: "Label principal do componente."
    type: String
    default: "''"
    required: false
    examples: ["'Minha label'"]
    
  model-value:
    desc: "Valor do v-model."
    type: [String, Number]
    model: true           # Marca como v-model prop
    
  callback:
    desc: "Função de callback."
    type: Function
    params:
      value:
        desc: "Valor atual"
        type: String

events:
  click:
    desc: "Emitido ao clicar no componente."
    params:
      event:
        desc: "Evento nativo do click"
        type: Event

  "update:model-value":
    desc: "Emitido ao alterar o valor."
    params:
      value:
        desc: "Novo valor"
        type: [String, Number]

slots:
  default:
    desc: "Conteúdo principal do componente."
  header:
    desc: "Cabeçalho customizado."
    scope:
      title:
        desc: "Título atual"
        type: String
```

### Regras do YML
- **Todas as descrições em português brasileiro**
- Props em **kebab-case** no YML (mesmo sendo camelCase no JS)
- `model: true` para props que suportam `v-model`
- `mixins` faz merge com API JSON do Quasar
- Valores `default` entre aspas simples quando string

## Idioma

- **Código:** Inglês (nomes de variáveis, funções, componentes)
- **Documentação (YML, Markdown, CHANGELOG):** **Português brasileiro (pt-BR)**
- **Formatação padrão:** pt-BR (datas dd/MM/yyyy, moeda BRL, separador decimal vírgula)

## Store-Adapter Pattern

```js
// NUNCA chamar APIs diretamente. Sempre via store-adapter:
import { getAction, getState } from '@bildvitta/store-adapter'

// Fetch
getAction.call(this, { entity: this.entity, action: 'fetchList', payload })

// State
getState.call(this, { entity: this.entity, key: 'list' })
```

### Actions disponíveis:
- `fetchSingle` — Buscar registro único
- `fetchList` — Buscar lista
- `create` — Criar registro
- `update` — Atualizar parcialmente
- `replace` — Substituir completamente
- `destroy` — Excluir registro

## Debug

Componentes usam o módulo `debug` com namespace `asteroid-ui:qas-<nome>`:
```js
import createDebug from 'debug'
const debug = createDebug('asteroid-ui:qas-form-view')
debug('fetching entity %s', this.entity)
```

## Testes

- **Framework:** Vitest + jsdom + @vue/test-utils
- **Localização:** Testes inline nos helpers e testes em arquivos separados
- **Coverage:** Foco atual em helpers e componentes simples

## Git Flow

| Branch | Tipo de release | Tag NPM |
|--------|----------------|---------|
| `main` | Stable (ex: 3.20.0) | `latest` |
| `develop` | Beta (ex: 3.20.0-beta.1) | `beta` |
| `feature/*` | Alpha (ex: 3.20.0-alpha.1) | `alpha` |
