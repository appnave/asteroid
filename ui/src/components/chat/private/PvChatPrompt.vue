<template>
  <div class="pv-chat-prompt">
    <pv-chat-notice v-if="props.notice" class="q-mb-sm" :notice="props.notice" />

    <div class="items-end no-wrap pv-chat-prompt__field row">
      <q-input
        ref="input"
        :aria-label="inputLabel"
        autogrow
        borderless
        class="col pv-chat-prompt__input"
        data-test="chat-prompt-input"
        :disable="isInputDisabled"
        :model-value="props.modelValue"
        :placeholder="props.placeholder"
        type="textarea"
        @keydown="onKeydown"
        @update:model-value="emit('update:modelValue', $event)"
      />

      <qas-btn
        :aria-label="buttonLabel"
        class="q-ml-sm"
        data-test="chat-prompt-submit"
        :disable="isSubmitDisabled"
        :icon="buttonIcon"
        round
        @click="onSubmit"
      />
    </div>

    <div class="q-mt-sm text-caption text-center text-grey-7" data-test="chat-prompt-footer">
      {{ props.disclaimer }}
    </div>
  </div>
</template>

<script setup>
import PvChatNotice from './PvChatNotice.vue'
import QasBtn from '../../btn/QasBtn.vue'

import { computed, useTemplateRef } from 'vue'

defineOptions({ name: 'PvChatPrompt' })

const props = defineProps({
  modelValue: {
    type: String,
    default: ''
  },

  status: {
    type: String,
    default: 'ready'
  },

  placeholder: {
    type: String,
    default: 'Pergunte alguma coisa…'
  },

  disclaimer: {
    type: String,
    default: 'O assistente pode errar. Confira as informações importantes.'
  },

  notice: {
    type: Object,
    default: null
  }
})

const emit = defineEmits(['update:modelValue', 'send', 'stop'])

const inputRef = useTemplateRef('input')

const isBusy = computed(() => ['submitted', 'streaming'].includes(props.status))
const isBlocked = computed(() => props.notice?.type === 'blocked')
const trimmedText = computed(() => props.modelValue.trim())

const isInputDisabled = computed(() => isBlocked.value)
// Parar nunca é desativado; Enviar exige texto e ausência de bloqueio.
const isSubmitDisabled = computed(() => !isBusy.value && (isBlocked.value || !trimmedText.value))

const inputLabel = computed(() => props.placeholder || 'Pergunta')

const buttonLabel = computed(() => isBusy.value ? 'Parar' : 'Enviar')
const buttonIcon = computed(() => isBusy.value ? 'sym_r_stop' : 'sym_r_arrow_upward')

function send () {
  if (isBusy.value || isBlocked.value || !trimmedText.value) return

  emit('send', trimmedText.value)
  emit('update:modelValue', '')
}

function onSubmit () {
  if (isBusy.value) return emit('stop')

  send()
}

// keyCode 229: o Safari dispara o Enter que confirma a composição (IME) sem isComposing.
function onKeydown (event) {
  if (event.key !== 'Enter' || event.shiftKey || event.isComposing || event.keyCode === 229) return

  event.preventDefault()
  send()
}

function focus () {
  inputRef.value?.focus()
}

defineExpose({ focus })
</script>

<style lang="scss">
.pv-chat-prompt {
  &__field {
    border: 1px solid $separator-color;
    border-radius: $generic-border-radius;
    padding: 4px 8px 4px 12px;
  }

  &__input textarea {
    max-height: 200px;
    overflow-y: auto;
  }
}
</style>
