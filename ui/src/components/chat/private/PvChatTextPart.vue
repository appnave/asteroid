<template>
  <div class="pv-chat-text-part" data-cy="chat-text-part" v-html="html" />
</template>

<script setup>
import { renderMarkdown } from '../helpers/render-markdown.js'

import { computed } from 'vue'

defineOptions({ name: 'PvChatTextPart' })

const props = defineProps({
  text: {
    type: String,
    default: ''
  }
})

// computeds
const html = computed(() => {
  return renderMarkdown(props.text)
})
</script>

<style lang="scss">
.pv-chat-text-part {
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
    margin: 0 0 var(--qas-spacing-sm);
  }

  ul,
  ol {
    padding-left: var(--qas-spacing-lg);
  }

  h1,
  h2 {
    @include set-typography($h4);

    margin: var(--qas-spacing-md) 0 var(--qas-spacing-xs);
  }

  h3 {
    @include set-typography($h5);

    margin: var(--qas-spacing-md) 0 var(--qas-spacing-xs);
  }

  h4,
  h5,
  h6 {
    @include set-typography($h6);

    margin: var(--qas-spacing-md) 0 var(--qas-spacing-xs);
  }

  blockquote {
    border-left: var(--qas-spacing-xs) solid $border-grey;
    color: $grey-8;
    margin: 0 0 var(--qas-spacing-sm);
    padding: 0 0 0 var(--qas-spacing-sm);

    > :last-child {
      margin-bottom: 0;
    }
  }

  hr {
    border: 0;
    border-top: 1px solid $border-grey;
    margin: var(--qas-spacing-md) 0;
  }

  code {
    background-color: $grey-2;
    border-radius: $generic-border-radius;
    padding: 0 var(--qas-spacing-xs);
  }

  pre {
    background-color: $grey-2;
    border-radius: $generic-border-radius;
    overflow-x: auto;
    padding: var(--qas-spacing-sm);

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
    border: 1px solid $border-grey;
    padding: var(--qas-spacing-xs) var(--qas-spacing-sm);
  }
}
</style>
