<template>
  <q-item
    :active="props.active"
    active-class="q-router-link--active"
    :aria-current="props.active ? 'true' : undefined"
    clickable
    data-cy="chat-history-item"
    @click="emit('select', props.chat.id)"
  >
    <q-item-section class="pv-chat-history-item__content">
      <div class="ellipsis text-subtitle2">{{ title }}</div>

      <div v-if="date" class="text-caption text-grey-6" data-cy="chat-history-item-date">{{ date }}</div>
    </q-item-section>

    <q-item-section side @click.stop>
      <qas-actions-menu :button-props="{ 'aria-label': 'Ações da conversa' }" data-cy="chat-history-item-menu" :list="actions" use-dropdown-always :use-label="false" />
    </q-item-section>

    <qas-dialog
      v-model="isRenameOpen"
      :cancel="{ label: 'Cancelar' }"
      :ok="{ label: 'Salvar' }"
      title="Renomear conversa"
      use-form
      @ok="saveRename"
    >
      <template #description>
        <qas-input v-model="renameValue" autofocus data-cy="chat-history-rename-input" label="Título" />
      </template>
    </qas-dialog>

    <qas-dialog
      v-model="isDeleteOpen"
      :cancel="{ label: 'Cancelar' }"
      description="Esta conversa será excluída e não poderá ser recuperada."
      :ok="{ label: 'Excluir' }"
      title="Excluir conversa?"
      @ok="confirmDelete"
    />
  </q-item>
</template>

<script setup>
import { computed, ref } from 'vue'

import QasActionsMenu from '../../actions-menu/QasActionsMenu.vue'
import QasDialog from '../../dialog/QasDialog.vue'
import QasInput from '../../input/QasInput.vue'
import { formatChatDate } from '../helpers/chat-state'

defineOptions({ name: 'PvChatHistoryItem' })

const props = defineProps({
  chat: {
    type: Object,
    required: true
  },

  active: {
    type: Boolean,
    default: false
  }
})

const emit = defineEmits(['select', 'rename', 'delete'])

const isRenameOpen = ref(false)
const isDeleteOpen = ref(false)
const renameValue = ref('')

const actions = {
  rename: { icon: 'sym_r_edit', label: 'Renomear', handler: openRename },
  delete: { icon: 'sym_r_delete', label: 'Excluir', handler: openDelete }
}

const trimmedTitle = computed(() => props.chat.title?.trim() || '')
const title = computed(() => trimmedTitle.value || 'Conversa sem título')
const date = computed(() => formatChatDate(props.chat.updatedAt))

function openRename () {
  renameValue.value = trimmedTitle.value
  isRenameOpen.value = true
}

function openDelete () {
  isDeleteOpen.value = true
}

function saveRename () {
  const trimmed = String(renameValue.value ?? '').trim()

  // com use-form o QasDialog não fecha sozinho no ok
  isRenameOpen.value = false

  if (!trimmed || trimmed === trimmedTitle.value) return

  emit('rename', { id: props.chat.id, title: trimmed })
}

function confirmDelete () {
  isDeleteOpen.value = false
  emit('delete', props.chat.id)
}
</script>

<style lang="scss">
.pv-chat-history-item__content {
  min-width: 0;
}
</style>
