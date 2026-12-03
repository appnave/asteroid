<template>
  <div class="no-wrap qas-chat row" data-test="chat">
    <pv-chat-history
      v-if="!isMobile"
      :active-chat-id="props.activeChatId"
      :chats="props.chats"
      :loading="props.loadingChats"
      @delete-chat="emit('delete-chat', $event)"
      @new-chat="onNewChat"
      @rename-chat="emit('rename-chat', $event)"
      @select-chat="onSelectChat"
    />

    <q-dialog
      v-if="isMobile"
      v-model="isHistoryOpen"
      full-height
      position="left"
      square
    >
      <div class="qas-chat__drawer" data-test="chat-mobile-history">
        <pv-chat-history
          :active-chat-id="props.activeChatId"
          :chats="props.chats"
          :loading="props.loadingChats"
          @delete-chat="emit('delete-chat', $event)"
          @new-chat="onNewChat"
          @rename-chat="emit('rename-chat', $event)"
          @select-chat="onSelectChat"
        >
          <template #header-append>
            <qas-btn
              aria-label="Fechar"
              class="q-ml-sm"
              color="grey-10"
              data-test="chat-mobile-close"
              icon="sym_r_close"
              variant="tertiary"
              @click="isHistoryOpen = false"
            />
          </template>
        </pv-chat-history>
      </div>
    </q-dialog>

    <div class="col column no-wrap qas-chat__main">
      <div v-if="isMobile" class="q-pa-sm">
        <qas-btn
          :aria-expanded="isHistoryOpen ? 'true' : 'false'"
          aria-haspopup="dialog"
          data-test="chat-mobile-toggle"
          icon="sym_r_menu"
          label="Conversas"
          variant="tertiary"
          @click="isHistoryOpen = true"
        />
      </div>

      <pv-chat-welcome
        v-if="isWelcome"
        class="col"
        :shortcuts="props.shortcuts"
        :subtitle="props.welcomeSubtitle"
        :title="props.welcomeTitle"
        @pick="onPick"
      >
        <pv-chat-prompt
          ref="promptRef"
          v-model="text"
          :disclaimer="props.disclaimer"
          :notice="props.notice"
          :placeholder="props.placeholder"
          :status="props.status"
          @send="onSend"
          @stop="emit('stop')"
        />
      </pv-chat-welcome>

      <div v-else class="col column no-wrap qas-chat__conversation" data-test="chat-conversation">
        <pv-chat-messages
          ref="messagesRef"
          :can-retry="canRetry"
          class="col qas-chat__messages"
          :loading="props.loadingMessages"
          :messages="props.messages"
          :status="props.status"
          @retry="emit('retry', $event)"
        />

        <div class="q-pa-md qas-chat__prompt">
          <pv-chat-prompt
            ref="promptRef"
            v-model="text"
            :disclaimer="props.disclaimer"
            :notice="props.notice"
            :placeholder="props.placeholder"
            :status="props.status"
            @send="onSend"
            @stop="emit('stop')"
          />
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

import { useQuasar } from 'quasar'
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
    validator: value => value === null || (['blocked', 'warning'].includes(value?.type) && typeof value?.message === 'string')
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

const emit = defineEmits(['send', 'stop', 'retry', 'new-chat', 'select-chat', 'rename-chat', 'delete-chat'])

const $q = useQuasar()

const messagesRef = useTemplateRef('messagesRef')
const promptRef = useTemplateRef('promptRef')

const text = ref('')
const isHistoryOpen = ref(false)

const isMobile = computed(() => $q.screen.lt.md)
const isWelcome = computed(() => !props.activeChatId && !props.messages.length)
// Aviso inválido nunca bloqueia: só 'blocked' esconde "Tentar novamente".
const canRetry = computed(() => props.notice?.type !== 'blocked')

// O painel do celular não sobrevive à troca para desktop (nem reabre sozinho ao voltar).
watch(isMobile, value => {
  if (!value) isHistoryOpen.value = false
})

// Após enviar, o pai pode demorar (rede) para criar a conversa e anexar a mensagem.
// Por isso a rolagem e o foco esperam a conversa aparecer, em vez de um tick fixo.
let isPendingSend = false

function finishSend () {
  if (isPendingSend && isWelcome.value) return

  messagesRef.value?.scrollToBottom()
  promptRef.value?.focus()
}

async function onSend (value) {
  isPendingSend = true

  emit('send', value)

  await nextTick()

  // Dentro de uma conversa existente o campo é o mesmo: foca já.
  if (!isWelcome.value) finishSend()
}

watch([isWelcome, () => props.messages.length], () => {
  if (!isPendingSend || isWelcome.value) return

  finishSend()
  isPendingSend = false
}, { flush: 'post' })

// Não deixa o aviso preso se a resposta terminou sem nova mensagem.
watch(() => props.status, status => {
  if (['ready', 'error'].includes(status)) isPendingSend = false
})

async function onPick (prompt) {
  text.value = prompt

  await nextTick()

  promptRef.value?.focus()
}

// Trocar de conversa descarta o foco/rolagem pendente de um envio anterior.
function onNewChat () {
  isPendingSend = false
  isHistoryOpen.value = false
  emit('new-chat')
}

function onSelectChat (id) {
  isPendingSend = false
  isHistoryOpen.value = false
  emit('select-chat', id)
}
</script>

<style lang="scss">
.qas-chat {
  height: 100%;
  min-height: 0;
  overflow: hidden;
  position: relative;

  &__main {
    min-height: 0;
    min-width: 0;
  }

  &__conversation,
  &__messages {
    min-height: 0;
  }

  &__prompt {
    margin: 0 auto;
    max-width: 760px;
    width: 100%;
  }

  &__drawer {
    background-color: $grey-1;
    height: 100%;
    max-width: 85vw;

    .pv-chat-history {
      border-right: 0;
      max-width: 100%;
    }
  }
}
</style>
