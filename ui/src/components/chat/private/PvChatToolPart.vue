<template>
  <div class="pv-chat-tool-part" :data-state="state" data-test="chat-tool-part">
    <q-spinner v-if="state === 'running'" class="pv-chat-tool-part__icon" size="16px" />
    <q-icon v-else class="pv-chat-tool-part__icon" :name="icon" size="16px" />

    <span>{{ label }}</span>
  </div>
</template>

<script setup>
import { computed } from 'vue'

import { getToolState } from '../helpers/chat-state'

defineOptions({ name: 'PvChatToolPart' })

const props = defineProps({
  part: {
    type: Object,
    required: true
  }
})

const LABELS = {
  running: 'Consultando…',
  done: 'Consulta concluída',
  error: 'Não foi possível concluir a consulta'
}

const state = computed(() => getToolState(props.part))
const label = computed(() => LABELS[state.value])
const icon = computed(() => state.value === 'done' ? 'sym_r_check_circle' : 'sym_r_error')
</script>

<style lang="scss">
.pv-chat-tool-part {
  align-items: center;
  color: $grey-7;
  display: flex;
  font-size: 13px;
  gap: 6px;

  &__icon {
    flex-shrink: 0;
  }
}
</style>
