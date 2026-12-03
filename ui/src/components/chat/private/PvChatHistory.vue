<template>
  <aside class="column no-wrap pv-chat-history">
    <div class="items-center no-wrap q-pa-sm row">
      <qas-btn
        class="col"
        data-test="chat-history-new"
        icon="sym_r_add"
        label="Nova conversa"
        @click="emit('new-chat')"
      />

      <slot name="header-append" />
    </div>

    <div class="col overflow-auto q-pb-sm q-px-sm">
      <div v-if="props.loading" data-test="chat-history-loading">
        <q-skeleton v-for="index in 4" :key="index" class="q-mb-sm" height="44px" type="rect" />
      </div>

      <div v-else-if="!sortedChats.length" class="q-pa-md text-center" data-test="chat-history-empty">
        <qas-empty-result-text text="Nenhuma conversa ainda" />
      </div>

      <q-list v-else>
        <pv-chat-history-item
          v-for="chat in sortedChats"
          :key="chat.id"
          :active="chat.id === props.activeChatId"
          :chat="chat"
          @delete="emit('delete-chat', $event)"
          @rename="emit('rename-chat', $event)"
          @select="emit('select-chat', $event)"
        />
      </q-list>
    </div>
  </aside>
</template>

<script setup>
import { computed } from 'vue'

import PvChatHistoryItem from './PvChatHistoryItem.vue'
import QasBtn from '../../btn/QasBtn.vue'
import QasEmptyResultText from '../../empty-result-text/QasEmptyResultText.vue'
import { sortChats } from '../helpers/chat-state'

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

const emit = defineEmits(['new-chat', 'select-chat', 'rename-chat', 'delete-chat'])

const sortedChats = computed(() => sortChats(props.chats))
</script>

<style lang="scss">
.pv-chat-history {
  background-color: $grey-1;
  border-right: 1px solid $separator-color;
  flex-shrink: 0;
  height: 100%;
  width: 280px;
}
</style>
