<template>
  <!-- o HTML é sanitizado em getNormalizedHtml antes de ser renderizado -->
  <div :class="classes" v-html="normalizedHtml" />
</template>

<script setup>
import getNormalizedHtml from './helpers/get-normalized-html.js'

import { computed } from 'vue'

defineOptions({ name: 'QasFormattedText' })

const props = defineProps({
  color: {
    type: String,
    default: 'grey-8'
  },

  html: {
    type: String,
    default: ''
  },

  typography: {
    type: String,
    default: 'body2'
  }
})

// computeds
const classes = computed(() => {
  return ['qas-formatted-text', `text-${props.color}`, `text-${props.typography}`]
})

const normalizedHtml = computed(() => {
  return getNormalizedHtml(props.html)
})
</script>

<style lang="scss">
.qas-formatted-text {
  overflow-wrap: anywhere;

  // remove as margens padrão do navegador/Quasar, o espaçamento entre blocos é definido abaixo
  :where(blockquote, h1, h2, h3, h4, h5, h6, hr, ol, p, pre, table, ul) {
    margin: 0;
  }

  // espaçamento entre blocos
  :where(*) + :where(blockquote, div, hr, ol, p, pre, section, article, table, ul) {
    margin-top: var(--qas-spacing-md);
  }

  :where(*) + :where(h1, h2, h3, h4, h5, h6) {
    margin-top: var(--qas-spacing-lg);
  }

  :where(h1, h2, h3, h4, h5, h6) + * {
    margin-top: var(--qas-spacing-xs);
  }

  // listas
  ol,
  ul {
    padding-left: var(--qas-spacing-lg);
  }

  li + li,
  li > :where(ol, ul) {
    margin-top: var(--qas-spacing-xs);
  }

  // código
  code,
  pre {
    font-family: monospace;
  }

  pre {
    overflow-x: auto;
    white-space: pre-wrap;
  }

  hr {
    border: 0;
    border-top: 1px solid var(--qas-border-grey);
  }

  img {
    border-radius: var(--qas-generic-border-radius);
    height: auto;
    max-width: 100%;
  }

  // tabelas
  table {
    border-collapse: collapse;
    width: 100%;
  }

  td,
  th {
    border-bottom: 1px solid var(--qas-border-grey);
    padding: var(--qas-spacing-sm);
  }
}
</style>
