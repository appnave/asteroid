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
