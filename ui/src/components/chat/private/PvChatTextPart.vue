<template>
  <div class="pv-chat-text-part" data-test="chat-text-part" v-html="html" />
</template>

<script setup>
import { computed } from 'vue'

import { renderMarkdown } from '../helpers/render-markdown'

defineOptions({ name: 'PvChatTextPart' })

const props = defineProps({
  text: {
    type: String,
    default: ''
  }
})

const html = computed(() => renderMarkdown(props.text))
</script>

<style lang="scss">
.pv-chat-text-part {
  line-height: 1.6;
  overflow-wrap: anywhere;

  > :first-child {
    margin-top: 0;
  }

  > :last-child {
    margin-bottom: 0;
  }

  p,
  ul,
  ol,
  pre,
  table {
    margin: 0 0 12px;
  }

  ul,
  ol {
    padding-left: 24px;
  }

  // Títulos dentro da resposta: escala de resposta, não a de página do Quasar.
  h1,
  h2,
  h3,
  h4,
  h5,
  h6 {
    font-weight: 600;
    letter-spacing: normal;
    line-height: 1.4;
    margin: 20px 0 8px;
  }

  h1 {
    font-size: 1.25rem;
  }

  h2 {
    font-size: 1.125rem;
  }

  h3,
  h4,
  h5,
  h6 {
    font-size: 1rem;
  }

  blockquote {
    border-left: 3px solid $separator-color;
    color: $grey-7;
    margin: 0 0 12px;
    padding: 0 0 0 12px;

    > :last-child {
      margin-bottom: 0;
    }
  }

  hr {
    border: 0;
    border-top: 1px solid $separator-color;
    margin: 16px 0;
  }

  code {
    background-color: $grey-2;
    border-radius: 4px;
    font-size: 0.9em;
    padding: 1px 4px;
  }

  pre {
    background-color: $grey-2;
    border-radius: $generic-border-radius;
    overflow-x: auto;
    padding: 12px;

    code {
      background-color: transparent;
      padding: 0;
    }
  }

  table {
    border-collapse: collapse;
  }

  th,
  td {
    border: 1px solid $separator-color;
    padding: 4px 8px;
  }
}
</style>
