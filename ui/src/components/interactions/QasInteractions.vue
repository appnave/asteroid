<template>
  <qas-box class="qas-interactions">
    <qas-header v-bind="defaultHeaderProps" />

    <pv-interactions-list ref="list" v-bind="listProps" />

    <qas-box class="q-mt-md" outlined unelevated>
      <pv-interactions-form ref="form" v-model="values" v-model:attachments="attachments" v-model:tab="tab" v-bind="formProps" />
    </qas-box>
  </qas-box>
</template>

<script setup>
import PvInteractionsForm from './private/PvInteractionsForm.vue'
import PvInteractionsList from './private/PvInteractionsList.vue'
import QasBox from '../box/QasBox.vue'
import QasHeader from '../header/QasHeader.vue'

import getNormalizedTabs from './helpers/get-normalized-tabs.js'
import getValidTab from './helpers/get-valid-tab.js'
import getSubmitPayload from './helpers/get-submit-payload.js'
import promiseHandler from '../../helpers/promise-handler.js'
import { InteractionType } from './enums/InteractionType.js'

import NotifyError from '../../plugins/notify-error/NotifyError.js'
import NotifySuccess from '../../plugins/notify-success/NotifySuccess.js'

import { computed, inject, ref, useTemplateRef, watch } from 'vue'

defineOptions({ name: 'QasInteractions' })

const props = defineProps({
  actionLabels: {
    type: Object,
    default: () => ({})
  },

  beforeSubmit: {
    type: Function,
    default: undefined
  },

  disable: {
    type: Boolean
  },

  entity: {
    type: String,
    required: true
  },

  fields: {
    type: Object,
    default: () => ({})
  },

  fieldsProps: {
    type: Object,
    default: () => ({})
  },

  formGeneratorProps: {
    type: Object,
    default: () => ({})
  },

  headerProps: {
    type: Object,
    default: () => ({})
  },

  limitPerPage: {
    type: Number,
    default: 12
  },

  maxHeight: {
    type: String,
    default: '500px'
  },

  params: {
    type: Object,
    default: () => ({})
  },

  submitButtonLabel: {
    type: String,
    default: 'Adicionar interação'
  },

  tabs: {
    type: Array,
    default: () => []
  },

  uploaderProps: {
    type: Object,
    default: () => ({})
  },

  url: {
    type: String,
    required: true
  }
})

// models
const tab = defineModel('tab', { type: String, default: InteractionType.Sent })

// emits
const emit = defineEmits(['submit-success', 'submit-error', 'fetch-success', 'fetch-error'])

// expose
defineExpose({ refresh })

// globals
const axios = inject('axios')

// template refs
const listRef = useTemplateRef('list')
const formRef = useTemplateRef('form')

// refs
const values = ref({})
const attachments = ref([])
const errors = ref({})
const isSubmitting = ref(false)

// consts
const NotifyMessages = {
  Success: 'Informações salvas com sucesso.',
  ValidationError: 'Não conseguimos salvar as informações. Por favor, revise os campos e tente novamente.',
  Error: 'Não conseguimos salvar as informações. Por favor, tente novamente em alguns minutos.'
}

// computeds
const normalizedTabs = computed(() => {
  return getNormalizedTabs(props.tabs)
})

const defaultHeaderProps = computed(() => {
  return {
    ...props.headerProps,

    labelProps: {
      label: 'Interações',
      ...props.headerProps.labelProps
    }
  }
})

const listProps = computed(() => {
  return {
    actionLabels: props.actionLabels,
    limitPerPage: props.limitPerPage,
    maxHeight: props.maxHeight,
    params: props.params,
    url: props.url,

    // events
    onFetchError,
    onFetchSuccess
  }
})

const formProps = computed(() => {
  return {
    disable: props.disable,
    entity: props.entity,
    errors: errors.value,
    fields: props.fields,
    fieldsProps: props.fieldsProps,
    formGeneratorProps: props.formGeneratorProps,
    submitButtonLabel: props.submitButtonLabel,
    submitting: isSubmitting.value,
    tabs: normalizedTabs.value,
    uploaderProps: props.uploaderProps,

    // events
    onSubmit: submitHandler
  }
})

// watch
/**
 * Garante que a aba ativa exista (ex: abas customizadas sem "sent" e sem v-model:tab).
 */
watch(normalizedTabs, tabs => {
  const validTab = getValidTab({ tabs, value: tab.value })

  if (validTab !== tab.value) tab.value = validTab
}, { immediate: true })

// functions
function getPayload () {
  return getSubmitPayload({ type: tab.value, values: values.value, attachments: attachments.value })
}

/**
 * Se existe a propriedade "beforeSubmit", o controle de quando e como chamar o "submit" é feito
 * fora do componente (mesmo padrão do QasFormView).
 */
function submitHandler () {
  const payload = getPayload()

  if (typeof props.beforeSubmit === 'function') {
    return props.beforeSubmit({
      payload: { payload, url: props.url },
      resolve: submit
    })
  }

  submit({ payload })
}

async function submit ({ payload, url } = {}) {
  if (props.disable) return

  const { data: response, error } = await promiseHandler(
    axios.post(url || props.url, payload || getPayload()),
    {
      useLoading: false,
      onLoading: setSubmitting
    }
  )

  if (error) {
    onSubmitError(error)
    return
  }

  onSubmitSuccess(response)
}

function onSubmitSuccess (response) {
  values.value = {}
  attachments.value = []
  errors.value = {}

  formRef.value?.reset()

  NotifySuccess(response?.data?.status?.text || NotifyMessages.Success)

  emit('submit-success', response)

  refresh()
}

function onSubmitError (error) {
  const responseErrors = error?.response?.data?.errors || {}
  const message = error?.response?.data?.status?.text
  const hasFieldError = !!Object.keys(responseErrors).length

  errors.value = responseErrors

  NotifyError(message || (hasFieldError ? NotifyMessages.ValidationError : NotifyMessages.Error))

  emit('submit-error', error)
}

function setSubmitting (value) {
  isSubmitting.value = value
}

function onFetchError (error) {
  emit('fetch-error', error)
}

function onFetchSuccess (payload) {
  emit('fetch-success', payload)
}

function refresh () {
  listRef.value?.refresh()
}
</script>
