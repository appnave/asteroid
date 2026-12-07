<template>
  <div class="pv-chat-prompt">
    <qas-alert v-if="props.notice" class="full-width q-mb-sm" v-bind="noticeProps">
      <span v-if="props.notice.title" class="block text-subtitle2">
        {{ props.notice.title }}
      </span>

      <span class="block">{{ props.notice.message }}</span>
    </qas-alert>

    <qas-input ref="input" v-model="model" class="pv-chat-prompt__input" v-bind="inputProps">
      <template #append>
        <qas-btn v-bind="submitButtonProps" />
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

// models
const model = defineModel({ type: String, default: '' })

// emits
const emit = defineEmits(['send', 'stop'])

// expose
defineExpose({ focus })

// template refs
const inputRef = useTemplateRef('input')

// computeds
const isBusy = computed(() => ['submitted', 'streaming'].includes(props.status))
const isBlocked = computed(() => props.notice?.type === 'blocked')
const trimmedText = computed(() => model.value.trim())

// Parar nunca é desativado; Enviar exige texto e ausência de bloqueio.
const isSubmitDisabled = computed(() => !isBusy.value && (isBlocked.value || !trimmedText.value))

const noticeProps = computed(() => {
  return {
    'data-cy': 'chat-notice',
    'data-type': props.notice?.type,
    role: isBlocked.value ? 'alert' : 'status',
    status: isBlocked.value ? 'error' : 'warning'
  }
})

const inputProps = computed(() => {
  return {
    'aria-label': props.placeholder || 'Pergunta',
    autogrow: true,
    'data-cy': 'chat-prompt-input',
    disable: isBlocked.value,
    hideBottomSpace: true,
    outlined: true,
    placeholder: props.placeholder,
    type: 'textarea',

    // events
    onKeydown
  }
})

const submitButtonProps = computed(() => {
  return {
    'aria-label': isBusy.value ? 'Parar' : 'Enviar',
    'data-cy': 'chat-prompt-submit',
    disable: isSubmitDisabled.value,
    icon: isBusy.value ? 'sym_r_stop' : 'sym_r_arrow_upward',
    useMagicAiColor: true,
    variant: 'primary',

    // events
    onClick: onSubmit
  }
})

// functions
function send () {
  if (isBusy.value || isBlocked.value || !trimmedText.value) return

  emit('send', trimmedText.value)
  model.value = ''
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
