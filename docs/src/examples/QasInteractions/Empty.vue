<template>
  <div class="container q-py-lg">
    <qas-interactions v-bind="interactionsProps" />
  </div>
</template>

<script setup>
import { createInteractionsAxios, fields, formGeneratorProps } from 'src/mocks/interactions'

import { provide } from 'vue'

defineOptions({ name: 'Empty' })

provide('axios', createInteractionsAxios({ count: 0 }))

const interactionsProps = {
  entity: 'interactions',
  fields,
  formGeneratorProps,
  url: 'interactions'
}
</script>
