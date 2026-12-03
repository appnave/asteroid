<template>
  <div class="column no-wrap pv-chat-message" :class="classes">
    <div v-if="isUser" class="bg-grey-2 pv-chat-message__bubble q-px-md q-py-sm rounded-borders text-body1 text-grey-8" data-cy="chat-message-user">
      {{ userText }}
    </div>

    <div v-else class="column full-width no-wrap pv-chat-message__content text-body1 text-grey-8" data-cy="chat-message-assistant">
      <pv-chat-message-part v-for="(part, index) in parts" :key="index" :part="part" />
    </div>

    <div v-if="notice" class="items-center pv-chat-message__notice row text-body2 text-grey-8" data-cy="chat-message-notice">
      <span>{{ Notices[notice] }}</span>

      <qas-btn v-if="showRetry" v-bind="retryButtonProps" />
    </div>
  </div>
</template>

<script setup>
import PvChatMessagePart from './PvChatMessagePart.vue'
import QasBtn from '../../btn/QasBtn.vue'

import { getNotice, getVisibleParts } from '../helpers/chat-state.js'

import { computed } from 'vue'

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

// emits
const emit = defineEmits(['retry'])

// consts
const Notices = {
  aborted: 'Esta resposta foi interrompida.',
  error: 'Não foi possível responder.',
  length: 'A resposta atingiu o limite de tamanho.'
}

// computeds
const isUser = computed(() => props.message.role === 'user')
const isBusy = computed(() => ['submitted', 'streaming'].includes(props.status))

const classes = computed(() => {
  return {
    'items-end': isUser.value
  }
})

const parts = computed(() => {
  return getVisibleParts(props.message)
})

const userText = computed(() => {
  return parts.value
    .filter(part => part.type === 'text')
    .map(part => part.text)
    .join('\n')
})

const notice = computed(() => {
  return getNotice(props.message, { isLast: props.isLast, status: props.status })
})

// Só a última mensagem pode ser refeita, e nunca enquanto outra resposta está em andamento.
const showRetry = computed(() => {
  return props.canRetry && props.isLast && !isBusy.value && ['aborted', 'error'].includes(notice.value)
})

const retryButtonProps = computed(() => {
  return {
    'data-cy': 'chat-message-retry',
    label: 'Tentar novamente',
    variant: 'tertiary',

    // events
    onClick: onRetry
  }
})

// functions
function onRetry () {
  emit('retry', props.message.id)
}
</script>

<style lang="scss">
.pv-chat-message {
  gap: var(--qas-spacing-sm);

  &__bubble {
    max-width: 85%;
    overflow-wrap: anywhere;
    white-space: pre-wrap;
  }

  &__content,
  &__notice {
    gap: var(--qas-spacing-sm);
  }
}
</style>
