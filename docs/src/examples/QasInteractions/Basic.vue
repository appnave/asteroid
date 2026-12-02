<template>
  <div class="container q-py-lg">
    <qas-interactions v-model:tab="tab" entity="interactions" :fields :form-generator-props="formGeneratorProps" :header-props="{ labelProps: { label: 'Interações da equipe' } }" url="interactions" />

    <qas-debugger class="q-mt-md" :inspect="[{ tab }]" />
  </div>
</template>

<script setup>
import { createInteractionsAxios, fields, formGeneratorProps } from 'src/mocks/interactions'

import { provide, ref } from 'vue'

defineOptions({ name: 'Basic' })

// axios falso apenas para a documentação, em um projeto real o componente usa o axios da aplicação.
provide('axios', createInteractionsAxios())

const tab = ref('sent')
</script>
