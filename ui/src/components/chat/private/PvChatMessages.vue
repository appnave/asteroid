<template>
  <div ref="container" class="pv-chat-messages" v-bind="containerProps">
    <div class="column no-wrap pv-chat-messages__column q-mx-auto q-pa-md">
      <div v-if="props.loading" class="column no-wrap pv-chat-messages__loading" data-cy="chat-messages-loading">
        <div class="justify-end row">
          <qas-skeleton height="36px" type="rect" width="40%" />
        </div>

        <qas-skeleton height="72px" type="rect" />

        <div class="justify-end row">
          <qas-skeleton height="36px" type="rect" width="30%" />
        </div>

        <qas-skeleton height="96px" type="rect" />
      </div>

      <template v-else>
        <pv-chat-message
          v-for="(message, index) in props.messages"
          :key="message.id"
          v-bind="getMessageProps(message, index)"
        />

        <pv-chat-thinking-state v-if="isThinkingVisible" />
      </template>
    </div>
  </div>
</template>

<script setup>
import PvChatMessage from './PvChatMessage.vue'
import PvChatThinkingState from './PvChatThinkingState.vue'
import QasSkeleton from '../../skeleton/QasSkeleton.vue'

import { isThinking } from '../helpers/chat-state.js'

import { computed, nextTick, onMounted, useTemplateRef, watch } from 'vue'

defineOptions({ name: 'PvChatMessages' })

const props = defineProps({
  messages: {
    type: Array,
    default: () => []
  },

  status: {
    type: String,
    default: 'ready'
  },

  loading: {
    type: Boolean,
    default: false
  },

  canRetry: {
    type: Boolean,
    default: true
  }
})

// emits
const emit = defineEmits(['retry'])

// expose
defineExpose({ scrollToBottom })

// template refs
const containerRef = useTemplateRef('container')

// consts
const BOTTOM_THRESHOLD = 80

// computeds
const isThinkingVisible = computed(() => {
  return isThinking(props.messages, props.status)
})

// role="log" anuncia as mensagens novas; aria-busy segura o anúncio até a resposta terminar,
// para o leitor de tela não ler cada pedaço do streaming.
const containerProps = computed(() => {
  return {
    'aria-busy': props.loading || props.status === 'streaming' ? 'true' : 'false',
    'aria-label': 'Mensagens da conversa',
    'aria-live': 'polite',
    'data-cy': 'chat-messages',
    role: 'log'
  }
})

// Só o que muda a altura da conversa: novas mensagens, status e o crescimento da última.
// Evita um watch deep, que percorreria a conversa inteira (inclusive saídas de ferramentas) a cada token.
const scrollTrigger = computed(() => {
  const lastMessage = props.messages.at(-1)
  const lastParts = lastMessage?.parts || []
  const lastPart = lastParts.at(-1)
  const { aborted, finishReason } = lastMessage?.metadata || {}

  return [
    props.messages.length,
    props.status,
    lastMessage?.id,
    lastParts.length,
    lastPart?.text?.length,
    lastPart?.state,
    aborted,
    finishReason
  ].join('|')
})

// watch
// Antes do DOM atualizar, guarda se a pessoa estava perto do fim.
watch(scrollTrigger, async () => {
  const wasNearBottom = isNearBottom()

  await nextTick()

  if (wasNearBottom) scrollToBottom()
}, { flush: 'pre' })

watch(() => props.loading, loading => {
  if (!loading) scrollToBottomAfterRender()
})

onMounted(scrollToBottomAfterRender)

// functions
function getMessageProps (message, index) {
  return {
    canRetry: props.canRetry,
    isLast: index === props.messages.length - 1,
    message,
    status: props.status,

    // events
    onRetry
  }
}

function onRetry (messageId) {
  emit('retry', messageId)
}

function isNearBottom () {
  const element = containerRef.value

  if (!element) return true

  return element.scrollHeight - element.scrollTop - element.clientHeight <= BOTTOM_THRESHOLD
}

function scrollToBottom () {
  const element = containerRef.value

  if (element) element.scrollTop = element.scrollHeight
}

// Ao abrir uma conversa existente (montagem ou fim do loading), vai para o fim.
async function scrollToBottomAfterRender () {
  await nextTick()

  scrollToBottom()
}
</script>

<style lang="scss">
.pv-chat-messages {
  height: 100%;
  overflow-y: auto;
  width: 100%;

  &__column {
    gap: var(--qas-spacing-lg);
    max-width: var(--qas-chat-max-width);
  }

  &__loading {
    gap: var(--qas-spacing-lg);
  }
}
</style>
