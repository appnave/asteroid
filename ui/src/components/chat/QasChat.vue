<template>
  <div class="no-wrap qas-chat row" data-cy="chat">
    <pv-chat-history v-if="!isMobile" class="border-grey border-right qas-chat__history" v-bind="historyProps" />

    <qas-drawer v-if="isMobile" v-model="isHistoryOpen" position="left" title="Conversas">
      <div data-cy="chat-mobile-history">
        <pv-chat-history v-bind="historyProps" />
      </div>
    </qas-drawer>

    <div class="col column no-wrap qas-chat__main">
      <div v-if="isMobile" class="q-pa-sm">
        <qas-btn v-bind="historyButtonProps" />
      </div>

      <pv-chat-welcome v-if="isWelcome" class="col" v-bind="welcomeProps">
        <pv-chat-prompt ref="prompt" v-model="text" v-bind="promptProps" />
      </pv-chat-welcome>

      <div v-else class="col column no-wrap qas-chat__conversation" data-cy="chat-conversation">
        <pv-chat-messages ref="messages" class="col qas-chat__messages" v-bind="messagesProps" />

        <div class="q-mx-auto q-pa-md qas-chat__prompt">
          <pv-chat-prompt ref="prompt" v-model="text" v-bind="promptProps" />
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import PvChatHistory from './private/PvChatHistory.vue'
import PvChatMessages from './private/PvChatMessages.vue'
import PvChatPrompt from './private/PvChatPrompt.vue'
import PvChatWelcome from './private/PvChatWelcome.vue'
import QasBtn from '../btn/QasBtn.vue'
import QasDrawer from '../drawer/QasDrawer.vue'

import useScreen from '../../composables/use-screen.js'

import { computed, nextTick, ref, useTemplateRef, watch } from 'vue'

defineOptions({ name: 'QasChat' })

const props = defineProps({
  chats: {
    type: Array,
    default: () => []
  },

  activeChatId: {
    type: String,
    default: ''
  },

  messages: {
    type: Array,
    default: () => []
  },

  status: {
    type: String,
    default: 'ready',
    validator: value => ['ready', 'submitted', 'streaming', 'error'].includes(value)
  },

  shortcuts: {
    type: Array,
    default: () => []
  },

  loadingChats: {
    type: Boolean,
    default: false
  },

  loadingMessages: {
    type: Boolean,
    default: false
  },

  notice: {
    type: Object,
    default: null,
    validator: value => {
      return value === null || (['blocked', 'warning'].includes(value?.type) && typeof value?.message === 'string')
    }
  },

  welcomeTitle: {
    type: String,
    default: 'Como posso ajudar?'
  },

  welcomeSubtitle: {
    type: String,
    default: 'Pergunte o que quiser sobre os dados da sua operação.'
  },

  placeholder: {
    type: String,
    default: 'Pergunte alguma coisa…'
  },

  disclaimer: {
    type: String,
    default: 'O assistente pode errar. Confira as informações importantes.'
  }
})

// emits
const emit = defineEmits(['send', 'stop', 'retry', 'new-chat', 'select-chat', 'rename-chat', 'delete-chat'])

// composables
const screen = useScreen()

// template refs
const messagesRef = useTemplateRef('messages')
const promptRef = useTemplateRef('prompt')

// refs
const text = ref('')
const isHistoryOpen = ref(false)

// Após enviar, o pai pode demorar (rede) para criar a conversa e anexar a mensagem.
// Por isso a rolagem e o foco esperam a conversa aparecer, em vez de um tick fixo.
const isPendingSend = ref(false)

// computeds
const isMobile = computed(() => screen.untilLarge)
const isWelcome = computed(() => !props.activeChatId && !props.messages.length)

// Aviso inválido nunca bloqueia: só 'blocked' esconde "Tentar novamente".
const canRetry = computed(() => props.notice?.type !== 'blocked')

const historyProps = computed(() => {
  return {
    activeChatId: props.activeChatId,
    chats: props.chats,
    loading: props.loadingChats,

    // events
    onDeleteChat,
    onNewChat,
    onRenameChat,
    onSelectChat
  }
})

const historyButtonProps = computed(() => {
  return {
    'aria-expanded': isHistoryOpen.value ? 'true' : 'false',
    'aria-haspopup': 'dialog',
    'data-cy': 'chat-mobile-toggle',
    icon: 'sym_r_menu',
    label: 'Conversas',
    variant: 'tertiary',

    // events
    onClick: openHistory
  }
})

const welcomeProps = computed(() => {
  return {
    shortcuts: props.shortcuts,
    subtitle: props.welcomeSubtitle,
    title: props.welcomeTitle,

    // events
    onPick
  }
})

const promptProps = computed(() => {
  return {
    disclaimer: props.disclaimer,
    notice: props.notice,
    placeholder: props.placeholder,
    status: props.status,

    // events
    onSend,
    onStop
  }
})

const messagesProps = computed(() => {
  return {
    canRetry: canRetry.value,
    loading: props.loadingMessages,
    messages: props.messages,
    status: props.status,

    // events
    onRetry
  }
})

// watch
// O painel do celular não sobrevive à troca para desktop (nem reabre sozinho ao voltar).
watch(isMobile, value => {
  if (!value) isHistoryOpen.value = false
})

watch([isWelcome, () => props.messages.length], () => {
  if (!isPendingSend.value || isWelcome.value) return

  finishSend()
  isPendingSend.value = false
}, { flush: 'post' })

// Não deixa o aviso preso se a resposta terminou sem nova mensagem.
watch(() => props.status, status => {
  if (['ready', 'error'].includes(status)) isPendingSend.value = false
})

// functions
function finishSend () {
  if (isPendingSend.value && isWelcome.value) return

  messagesRef.value?.scrollToBottom()
  promptRef.value?.focus()
}

async function onSend (value) {
  isPendingSend.value = true

  emit('send', value)

  await nextTick()

  // Dentro de uma conversa existente o campo é o mesmo: foca já.
  if (!isWelcome.value) finishSend()
}

function onStop () {
  emit('stop')
}

function onRetry (messageId) {
  emit('retry', messageId)
}

async function onPick (prompt) {
  text.value = prompt

  await nextTick()

  promptRef.value?.focus()
}

function openHistory () {
  isHistoryOpen.value = true
}

// Trocar de conversa descarta o foco/rolagem pendente de um envio anterior.
function onNewChat () {
  isPendingSend.value = false
  isHistoryOpen.value = false
  emit('new-chat')
}

function onSelectChat (id) {
  isPendingSend.value = false
  isHistoryOpen.value = false
  emit('select-chat', id)
}

function onRenameChat (payload) {
  emit('rename-chat', payload)
}

function onDeleteChat (id) {
  emit('delete-chat', id)
}
</script>

<style lang="scss">
.qas-chat {
  --qas-chat-max-width: 760px;

  height: 100%;
  min-height: 0;
  overflow: hidden;
  position: relative;

  &__history {
    flex-shrink: 0;
    width: 280px;
  }

  &__main {
    min-height: 0;
    min-width: 0;
  }

  &__conversation,
  &__messages {
    min-height: 0;
  }

  // Sem `full-width`: ele zera as margens laterais com !important e impede o `q-mx-auto` de centralizar.
  &__prompt {
    max-width: var(--qas-chat-max-width);
    width: 100%;
  }
}
</style>
