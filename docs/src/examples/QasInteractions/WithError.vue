<template>
  <div class="container q-py-lg">
    <qas-interactions v-bind="interactionsProps" />
  </div>
</template>

<script setup>
import { createInteractionsAxios, fields, formGeneratorProps } from 'src/mocks/interactions'

import { provide } from 'vue'

defineOptions({ name: 'WithError' })

// o POST sempre retorna erro de validação.
provide('axios', createInteractionsAxios({ count: 5, failSubmit: true }))

const interactionsProps = {
  entity: 'interactions',
  fields,
  formGeneratorProps,
  url: 'interactions'
}
</script>
