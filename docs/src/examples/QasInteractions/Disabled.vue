<template>
  <div class="container q-py-lg">
    <qas-interactions v-bind="interactionsProps" />
  </div>
</template>

<script setup>
import { createInteractionsAxios, fields, formGeneratorProps } from 'src/mocks/interactions'

import { provide } from 'vue'

defineOptions({ name: 'Disabled' })

provide('axios', createInteractionsAxios({ count: 5 }))

const interactionsProps = {
  disable: true,
  entity: 'interactions',
  fields,
  formGeneratorProps,
  url: 'interactions'
}
</script>
