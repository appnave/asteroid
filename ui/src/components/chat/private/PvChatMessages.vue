<template>
  <div ref="container" class="pv-chat-messages" data-cy="chat-messages">
    <div class="pv-chat-messages__column">
      <div v-if="loading" class="pv-chat-messages__loading" data-cy="chat-messages-loading">
        <div class="pv-chat-messages__skeleton-question">
          <qas-skeleton height="36px" type="rect" width="40%" />
        </div>

        <qas-skeleton height="72px" type="rect" />

        <div class="pv-chat-messages__skeleton-question">
          <qas-skeleton height="36px" type="rect" width="30%" />
        </div>

        <qas-skeleton height="96px" type="rect" />
      </div>

      <template v-else>
        <pv-chat-message
          v-for="(message, index) in messages"
          :key="message.id"
          :can-retry="canRetry"
          :is-last="index === messages.length - 1"
          :message="message"
          :status="status"
          @retry="emit('retry', $event)"
        />

        <pv-chat-thinking-state v-if="thinking" />
      </template>
    </div>
  </div>
</template>

<script setup>
import { computed, nextTick, onMounted, ref, watch } from 'vue'

import QasSkeleton from '../../skeleton/QasSkeleton.vue'
import PvChatMessage from './PvChatMessage.vue'
import PvChatThinkingState from './PvChatThinkingState.vue'
import { isThinking } from '../helpers/chat-state'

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

const emit = defineEmits(['retry'])

const BOTTOM_THRESHOLD = 80

const container = ref(null)

const thinking = computed(() => isThinking(props.messages, props.status))

let wasNearBottom = true

function isNearBottom () {
  const el = container.value

  if (!el) return true

  return el.scrollHeight - el.scrollTop - el.clientHeight <= BOTTOM_THRESHOLD
}

function scrollToBottom () {
  const el = container.value

  if (el) el.scrollTop = el.scrollHeight
}

// Antes do DOM atualizar, guarda se a pessoa estava perto do fim.
watch(
  () => [props.messages, props.status],
  async () => {
    wasNearBottom = isNearBottom()

    await nextTick()

    if (wasNearBottom) scrollToBottom()
  },
  { deep: true, flush: 'pre' }
)

// Ao abrir uma conversa existente (montagem ou fim do loading), vai para o fim.
async function scrollToBottomAfterRender () {
  await nextTick()

  scrollToBottom()
}

watch(() => props.loading, loading => {
  if (!loading) scrollToBottomAfterRender()
})

onMounted(scrollToBottomAfterRender)

defineExpose({ scrollToBottom })
</script>

<style lang="scss">
.pv-chat-messages {
  height: 100%;
  overflow-y: auto;
  width: 100%;

  &__column {
    display: flex;
    flex-direction: column;
    gap: var(--qas-spacing-lg);
    margin: 0 auto;
    max-width: 760px;
    padding: var(--qas-spacing-md);
  }

  &__loading {
    display: flex;
    flex-direction: column;
    gap: var(--qas-spacing-lg);
  }

  &__skeleton-question {
    display: flex;
    justify-content: flex-end;
  }
}
</style>
