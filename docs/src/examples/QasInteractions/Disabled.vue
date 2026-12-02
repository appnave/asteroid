<template>
  <div class="container q-py-lg">
    <qas-interactions disable entity="interactions" :fields :form-generator-props="formGeneratorProps" url="interactions" />
  </div>
</template>

<script setup>
import { createInteractionsAxios, fields, formGeneratorProps } from 'src/mocks/interactions'

import { provide } from 'vue'

defineOptions({ name: 'Disabled' })

provide('axios', createInteractionsAxios({ count: 5 }))
</script>
