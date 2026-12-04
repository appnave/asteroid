<template>
  <aside class="column full-height no-wrap">
    <div class="items-center no-wrap q-pb-sm q-pt-md q-px-sm row">
      <qas-btn class="col" v-bind="newChatButtonProps" />
    </div>

    <div class="col overflow-auto q-pb-sm q-px-sm">
      <div v-if="props.loading" class="q-gutter-sm" data-cy="chat-history-loading">
        <qas-skeleton v-for="index in 4" :key="index" height="44px" type="rect" />
      </div>

      <div v-else-if="!sortedChats.length" class="q-pa-md text-center" data-cy="chat-history-empty">
        <qas-empty-result-text text="Nenhuma conversa ainda" />
      </div>

      <q-list v-else>
        <pv-chat-history-item v-for="chat in sortedChats" :key="chat.id" v-bind="getItemProps(chat)" />
      </q-list>
    </div>
  </aside>
</template>

<script setup>
import PvChatHistoryItem from './PvChatHistoryItem.vue'
import QasBtn from '../../btn/QasBtn.vue'
import QasEmptyResultText from '../../empty-result-text/QasEmptyResultText.vue'
import QasSkeleton from '../../skeleton/QasSkeleton.vue'

import { sortChats } from '../helpers/chat-state.js'

import { computed } from 'vue'

defineOptions({ name: 'PvChatHistory' })

const props = defineProps({
  chats: {
    type: Array,
    default: () => []
  },

  activeChatId: {
    type: String,
    default: ''
  },

  loading: {
    type: Boolean,
    default: false
  }
})

// emits
const emit = defineEmits(['new-chat', 'select-chat', 'rename-chat', 'delete-chat'])

// consts
const newChatButtonProps = {
  'data-cy': 'chat-history-new',
  icon: 'sym_r_add',
  label: 'Nova conversa',
  useMagicAiColor: true,
  variant: 'secondary',

  // events
  onClick: onNewChat
}

// computeds
const sortedChats = computed(() => {
  return sortChats(props.chats)
})

// functions
function getItemProps (chat) {
  return {
    active: chat.id === props.activeChatId,
    chat,

    // events
    onDelete,
    onRename,
    onSelect
  }
}

function onNewChat () {
  emit('new-chat')
}

function onSelect (id) {
  emit('select-chat', id)
}

function onRename (payload) {
  emit('rename-chat', payload)
}

function onDelete (id) {
  emit('delete-chat', id)
}
</script>
