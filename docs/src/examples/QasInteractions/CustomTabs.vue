<template>
  <div class="container q-py-lg">
    <qas-interactions v-model:tab="tab" v-bind="interactionsProps" />
  </div>
</template>

<script setup>
import { createInteractionsAxios, fields, formGeneratorProps } from 'src/mocks/interactions'

import { provide, ref } from 'vue'

defineOptions({ name: 'CustomTabs' })

provide('axios', createInteractionsAxios({ count: 5 }))

// a aba de nota interna não foi passada, então é adicionada automaticamente ao final.
const tabs = [
  {
    value: 'broker',
    label: 'Responder ao corretor',
    icon: 'sym_r_support_agent',
    description: 'Visível para o corretor',
    descriptionIcon: 'sym_r_visibility',
    fieldsProps: {
      message: { label: 'Escreva uma resposta para o corretor...' }
    }
  }
]

const actionLabels = {
  broker: 'respondeu ao corretor'
}

const interactionsProps = {
  actionLabels,
  entity: 'interactions',
  fields,
  formGeneratorProps,
  tabs,
  url: 'interactions'
}

const tab = ref('broker')
</script>
