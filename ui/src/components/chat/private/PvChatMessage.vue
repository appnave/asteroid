<template>
  <div class="pv-chat-message" :class="`pv-chat-message--${message.role === 'user' ? 'user' : 'assistant'}`">
    <div v-if="isUser" class="pv-chat-message__bubble" data-test="chat-message-user">
      {{ userText }}
    </div>

    <div v-else class="pv-chat-message__content" data-test="chat-message-assistant">
      <pv-chat-message-part v-for="(part, index) in parts" :key="index" :part="part" />
    </div>

    <div v-if="notice" class="pv-chat-message__notice" data-test="chat-message-notice">
      <span>{{ NOTICES[notice] }}</span>

      <qas-btn v-if="showRetry" data-test="chat-message-retry" label="Tentar novamente" variant="tertiary" @click="emit('retry', message.id)" />
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'

import PvChatMessagePart from './PvChatMessagePart.vue'
import QasBtn from '../../btn/QasBtn.vue'
import { getNotice, getVisibleParts } from '../helpers/chat-state'

defineOptions({ name: 'PvChatMessage' })

const props = defineProps({
  message: {
    type: Object,
    required: true
  },

  isLast: {
    type: Boolean,
    default: false
  },

  status: {
    type: String,
    default: 'ready'
  },

  canRetry: {
    type: Boolean,
    default: true
  }
})

const emit = defineEmits(['retry'])

const NOTICES = {
  aborted: 'Esta resposta foi interrompida.',
  error: 'Não foi possível responder.',
  length: 'A resposta atingiu o limite de tamanho.'
}

const isUser = computed(() => props.message.role === 'user')
const parts = computed(() => getVisibleParts(props.message))
const userText = computed(() => parts.value.filter(part => part.type === 'text').map(part => part.text).join('\n'))
const notice = computed(() => getNotice(props.message, { isLast: props.isLast, status: props.status }))
const isBusy = computed(() => ['submitted', 'streaming'].includes(props.status))

// Só a última mensagem pode ser refeita, e nunca enquanto outra resposta está em andamento.
const showRetry = computed(() => {
  return props.canRetry && props.isLast && !isBusy.value && ['aborted', 'error'].includes(notice.value)
})
</script>

<style lang="scss">
.pv-chat-message {
  display: flex;
  flex-direction: column;
  gap: 8px;

  &--user {
    align-items: flex-end;
  }

  &__bubble {
    background-color: $grey-3;
    border-radius: $generic-border-radius;
    max-width: 85%;
    overflow-wrap: anywhere;
    padding: 8px 12px;
    white-space: pre-wrap;
  }

  &__content {
    display: flex;
    flex-direction: column;
    gap: 8px;
    width: 100%;
  }

  &__notice {
    align-items: center;
    color: $grey-7;
    display: flex;
    flex-wrap: wrap;
    font-size: 13px;
    gap: 8px;
  }
}
</style>
