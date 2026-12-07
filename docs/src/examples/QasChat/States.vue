<template>
  <div class="q-gutter-y-md">
    <q-option-group v-model="state" inline :options="options" />

    <div class="chat-example">
      <qas-chat v-bind="chatProps" />
    </div>
  </div>
</template>

<script setup>
import { computed, ref } from 'vue'

defineOptions({ name: 'States' })

const options = [
  { label: 'Carregando histórico', value: 'loading-chats' },
  { label: 'Carregando mensagens', value: 'loading-messages' },
  { label: 'Erro', value: 'error' },
  { label: 'Interrompida', value: 'aborted' },
  { label: 'Limite de tamanho', value: 'length' },
  { label: 'Alerta', value: 'warning' },
  { label: 'Bloqueio', value: 'blocked' }
]

const state = ref('error')

const chats = [
  { id: 'c1', title: 'Vendas da semana', updatedAt: '2026-12-03T10:00:00' },
  { id: 'c2', title: 'Pedidos em atraso', updatedAt: '2026-12-02T15:30:00' }
]

const question = {
  id: 'u1',
  role: 'user',
  parts: [{ type: 'text', text: 'Como foram as vendas da semana?' }]
}

const answer = {
  id: 'a1',
  role: 'assistant',
  parts: [{ type: 'text', text: 'As vendas da semana somaram **R$ 48.200**, 12% acima da semana anterior.' }]
}

const answerMetadata = {
  aborted: { aborted: true },
  length: { finishReason: 'length' },
  error: { finishReason: 'error' }
}

const currentMessages = computed(() => {
  if (state.value === 'loading-messages') return []

  const metadata = answerMetadata[state.value]

  return [question, metadata ? { ...answer, metadata } : answer]
})

const chatProps = computed(() => {
  return {
    activeChatId: 'c1',
    chats,
    loadingChats: state.value === 'loading-chats',
    loadingMessages: state.value === 'loading-messages',
    messages: currentMessages.value,
    notice: currentNotice.value,
    status: state.value === 'error' ? 'error' : 'ready'
  }
})

const currentNotice = computed(() => {
  if (state.value === 'warning') {
    return { type: 'warning', message: 'Restam 3 perguntas hoje.' }
  }

  if (state.value === 'blocked') {
    return {
      type: 'blocked',
      title: 'Limite diário atingido',
      message: 'Você usou todas as perguntas de hoje. O limite renova à meia-noite.'
    }
  }

  return null
})
</script>

<style scoped>
.chat-example {
  height: 640px;
}
</style>
