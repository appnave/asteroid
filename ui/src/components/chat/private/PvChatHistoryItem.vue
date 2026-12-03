<template>
  <q-item
    :active="props.active"
    :aria-current="props.active ? 'true' : undefined"
    class="pv-chat-history-item"
    clickable
    data-test="chat-history-item"
    @click="emit('select', props.chat.id)"
  >
    <q-item-section class="pv-chat-history-item__content">
      <div class="ellipsis pv-chat-history-item__title text-body2">{{ title }}</div>

      <div v-if="date" class="text-caption text-grey-7" data-test="chat-history-item-date">{{ date }}</div>
    </q-item-section>

    <q-item-section side>
      <qas-btn
        aria-label="Ações da conversa"
        color="grey-10"
        data-test="chat-history-item-menu"
        icon="sym_r_more_vert"
        variant="tertiary"
        @click.stop
      >
        <q-menu v-model="isMenuOpen" anchor="bottom right" self="top right">
          <q-list dense>
            <q-item clickable @click="openRename">
              <q-item-section>Renomear</q-item-section>
            </q-item>

            <q-item clickable @click="openDelete">
              <q-item-section>Excluir</q-item-section>
            </q-item>
          </q-list>
        </q-menu>
      </qas-btn>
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
        <q-input
          v-model="renameValue"
          autofocus
          data-test="chat-history-rename-input"
          dense
          label="Título"
          outlined
        />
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

import QasBtn from '../../btn/QasBtn.vue'
import QasDialog from '../../dialog/QasDialog.vue'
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

const isMenuOpen = ref(false)
const isRenameOpen = ref(false)
const isDeleteOpen = ref(false)
const renameValue = ref('')

const trimmedTitle = computed(() => props.chat.title?.trim() || '')
const title = computed(() => trimmedTitle.value || 'Conversa sem título')
const date = computed(() => formatChatDate(props.chat.updatedAt))

function openRename () {
  isMenuOpen.value = false
  renameValue.value = trimmedTitle.value
  isRenameOpen.value = true
}

function openDelete () {
  isMenuOpen.value = false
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
.pv-chat-history-item {
  border-radius: $generic-border-radius;

  &__content {
    min-width: 0;
  }
}
</style>
