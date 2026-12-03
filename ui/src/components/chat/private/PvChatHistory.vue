<template>
  <aside class="column no-wrap pv-chat-history">
    <div class="items-center no-wrap q-pa-sm row">
      <qas-btn
        class="col"
        data-cy="chat-history-new"
        icon="sym_r_add"
        label="Nova conversa"
        use-magic-ai-color
        variant="secondary"
        @click="emit('new-chat')"
      />

      <slot name="header-append" />
    </div>

    <div class="col overflow-auto q-pb-sm q-px-sm">
      <div v-if="props.loading" class="q-gutter-sm" data-cy="chat-history-loading">
        <qas-skeleton v-for="index in 4" :key="index" height="44px" type="rect" />
      </div>

      <div v-else-if="!sortedChats.length" class="q-pa-md text-center" data-cy="chat-history-empty">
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
import QasSkeleton from '../../skeleton/QasSkeleton.vue'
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
  border-right: 1px solid $border-grey;
  flex-shrink: 0;
  height: 100%;
  width: 280px;
}
</style>
