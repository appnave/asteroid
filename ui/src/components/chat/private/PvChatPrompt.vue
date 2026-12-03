<template>
  <div class="pv-chat-prompt">
    <qas-alert
      v-if="props.notice"
      class="full-width q-mb-sm"
      data-cy="chat-notice"
      :data-type="props.notice.type"
      :role="noticeRole"
      :status="noticeStatus"
    >
      <span v-if="props.notice.title" class="block text-subtitle2">
        {{ props.notice.title }}
      </span>

      <span class="block">{{ props.notice.message }}</span>
    </qas-alert>

    <qas-input
      ref="input"
      :aria-label="inputLabel"
      autogrow
      class="pv-chat-prompt__input"
      data-cy="chat-prompt-input"
      :disable="isInputDisabled"
      hide-bottom-space
      :model-value="props.modelValue"
      outlined
      :placeholder="props.placeholder"
      type="textarea"
      @keydown="onKeydown"
      @update:model-value="emit('update:modelValue', $event)"
    >
      <template #append>
        <qas-btn
          :aria-label="buttonLabel"
          data-cy="chat-prompt-submit"
          :disable="isSubmitDisabled"
          :icon="buttonIcon"
          use-magic-ai-color
          variant="primary"
          @click="onSubmit"
        />
      </template>
    </qas-input>

    <div class="q-mt-sm text-caption text-center text-grey-6" data-cy="chat-prompt-footer">
      {{ props.disclaimer }}
    </div>
  </div>
</template>

<script setup>
import QasAlert from '../../alert/QasAlert.vue'
import QasBtn from '../../btn/QasBtn.vue'
import QasInput from '../../input/QasInput.vue'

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

const noticeStatus = computed(() => isBlocked.value ? 'error' : 'warning')
const noticeRole = computed(() => isBlocked.value ? 'alert' : 'status')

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
  // Foca o textarea direto: o focus() do QasInput depende do seu mounted, que pode vir depois do pai.
  inputRef.value?.$el?.querySelector('textarea')?.focus()
}

defineExpose({ focus })
</script>

<style lang="scss">
.pv-chat-prompt {
  &__input textarea {
    max-height: 200px;
    overflow-y: auto;
  }

  // Bloqueado, o campo fica desativado, mas o "Parar" (no append) precisa continuar clicável e com foco visível.
  &__input.q-field--disabled .q-field__append {
    pointer-events: auto;

    .q-btn:focus-visible {
      outline: 2px solid currentcolor !important;
      outline-offset: 2px;
    }
  }
}
</style>
