<template>
  <div class="container q-py-lg">
    <qas-interactions entity="interactions" :fields :form-generator-props="formGeneratorProps" url="interactions" />
  </div>
</template>

<script setup>
import { createInteractionsAxios, fields, formGeneratorProps } from 'src/mocks/interactions'

import { provide } from 'vue'

defineOptions({ name: 'Empty' })

provide('axios', createInteractionsAxios({ count: 0 }))
</script>
