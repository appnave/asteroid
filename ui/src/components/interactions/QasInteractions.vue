<template>
  <qas-box class="qas-interactions">
    <qas-header v-bind="defaultHeaderProps" />

    <pv-interactions-list ref="list" :action-labels="props.actionLabels" :limit-per-page="props.limitPerPage" :max-height="props.maxHeight" :params="props.params" :url="props.url" @fetch-error="emit('fetch-error', $event)" @fetch-success="emit('fetch-success', $event)" />

    <qas-box class="q-mt-md" outlined unelevated>
      <pv-interactions-form ref="form" v-model="values" v-model:attachments="attachments" v-model:tab="tab" :disable="props.disable" :entity="props.entity" :errors="errors" :fields="props.fields" :fields-props="props.fieldsProps" :form-generator-props="props.formGeneratorProps" :submit-button-label="props.submitButtonLabel" :submitting="isSubmitting" :tabs="normalizedTabs" :uploader-props="props.uploaderProps" @submit="submitHandler" />
    </qas-box>
  </qas-box>
</template>

<script setup>
import PvInteractionsForm from './private/PvInteractionsForm.vue'
import PvInteractionsList from './private/PvInteractionsList.vue'
import QasBox from '../box/QasBox.vue'
import QasHeader from '../header/QasHeader.vue'

import getNormalizedTabs from './helpers/get-normalized-tabs'
import getValidTab from './helpers/get-valid-tab'
import getSubmitPayload from './helpers/get-submit-payload'
import { InteractionType } from './enums/InteractionType'

import NotifyError from '../../plugins/notify-error/NotifyError.js'
import NotifySuccess from '../../plugins/notify-success/NotifySuccess.js'

import { computed, inject, ref, watch } from 'vue'

defineOptions({ name: 'QasInteractions' })

const NotifyMessages = {
  Success: 'Informações salvas com sucesso.',
  ValidationError: 'Não conseguimos salvar as informações. Por favor, revise os campos e tente novamente.',
  Error: 'Não conseguimos salvar as informações. Por favor, tente novamente em alguns minutos.'
}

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

defineExpose({ refresh })

// emits
const emit = defineEmits(['submit-success', 'submit-error', 'fetch-success', 'fetch-error'])

// models
const tab = defineModel('tab', { type: String, default: InteractionType.Sent })

// globals
const axios = inject('axios')

// refs
const list = ref(null)
const form = ref(null)

const values = ref({})
const attachments = ref([])
const errors = ref({})
const isSubmitting = ref(false)

// computeds
const normalizedTabs = computed(() => getNormalizedTabs(props.tabs))

const defaultHeaderProps = computed(() => ({
  ...props.headerProps,

  labelProps: {
    label: 'Interações',
    ...props.headerProps.labelProps
  }
}))

// watchers
/**
 * Garante que a aba ativa exista (ex: abas customizadas sem "sent" e sem v-model:tab).
 */
watch(normalizedTabs, tabs => {
  const validTab = getValidTab({ tabs, value: tab.value })

  if (validTab !== tab.value) tab.value = validTab
}, { immediate: true })

// functions
/**
 * Se existe a propriedade "beforeSubmit", o controle de quando e como chamar o "submit" é feito
 * fora do componente (mesmo padrão do QasFormView).
 */
function submitHandler () {
  const payload = getSubmitPayload({ type: tab.value, values: values.value, attachments: attachments.value })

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

  isSubmitting.value = true

  try {
    const normalizedPayload = payload || getSubmitPayload({ type: tab.value, values: values.value, attachments: attachments.value })

    const response = await axios.post(url || props.url, normalizedPayload)

    values.value = {}
    attachments.value = []
    errors.value = {}

    form.value?.reset()

    NotifySuccess(response?.data?.status?.text || NotifyMessages.Success)

    emit('submit-success', response)

    refresh()
  } catch (error) {
    const responseErrors = error?.response?.data?.errors || {}
    const message = error?.response?.data?.status?.text
    const hasFieldError = !!Object.keys(responseErrors).length

    errors.value = responseErrors

    NotifyError(message || (hasFieldError ? NotifyMessages.ValidationError : NotifyMessages.Error))

    emit('submit-error', error)
  } finally {
    isSubmitting.value = false
  }
}

function refresh () {
  list.value?.refresh()
}
</script>
