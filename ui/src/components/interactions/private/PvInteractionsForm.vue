<template>
  <div class="pv-interactions-form">
    <pv-interactions-tabs v-model="tab" :disable="props.disable" :tabs="props.tabs" />

    <qas-form-generator v-model="values" class="q-mt-md" v-bind="formGeneratorAttributes" />

    <qas-uploader ref="uploader" v-model="attachments" class="q-mt-md" v-bind="defaultUploaderProps">
      <template #bottom-list="{ context }">
        <div class="items-center justify-between q-col-gutter-md row">
          <div>
            <qas-btn v-bind="attachButtonProps" @click="context.dispatchUpload" />
          </div>

          <div>
            <qas-btn v-bind="submitButtonProps" />
          </div>
        </div>
      </template>
    </qas-uploader>
  </div>
</template>

<script setup>
import PvInteractionsTabs from './PvInteractionsTabs.vue'
import QasBtn from '../../btn/QasBtn.vue'
import QasFormGenerator from '../../form-generator/QasFormGenerator.vue'
import QasUploader from '../../uploader/QasUploader.vue'

import { computed, ref, useTemplateRef } from 'vue'

defineOptions({ name: 'PvInteractionsForm' })

const props = defineProps({
  disable: {
    type: Boolean
  },

  entity: {
    type: String,
    required: true
  },

  errors: {
    type: Object,
    default: () => ({})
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

  submitButtonLabel: {
    type: String,
    default: 'Adicionar interação'
  },

  submitting: {
    type: Boolean
  },

  tabs: {
    type: Array,
    default: () => []
  },

  uploaderProps: {
    type: Object,
    default: () => ({})
  }
})

// models
const values = defineModel({ type: Object, default: () => ({}) })
const tab = defineModel('tab', { type: String, default: '' })
const attachments = defineModel('attachments', { type: Array, default: () => [] })

// emits
const emit = defineEmits(['submit'])

// expose
defineExpose({ reset })

// template refs
const uploaderRef = useTemplateRef('uploader')

// refs
const isUploading = ref(false)

// computeds
const activeTab = computed(() => {
  return props.tabs.find(({ value }) => value === tab.value)
})

/**
 * Props dos campos mescladas com as props da aba ativa (ex: placeholder diferente para nota interna).
 */
const normalizedFieldsProps = computed(() => {
  const tabFieldsProps = activeTab.value?.fieldsProps || {}
  const fieldsProps = { ...props.fieldsProps }

  for (const key in tabFieldsProps) {
    fieldsProps[key] = { ...fieldsProps[key], ...tabFieldsProps[key] }
  }

  return fieldsProps
})

const isSubmitDisabled = computed(() => props.disable || props.submitting || isUploading.value)

const formGeneratorAttributes = computed(() => {
  return {
    ...props.formGeneratorProps,
    disable: props.disable,
    errors: props.errors,
    fields: props.fields,
    fieldsProps: normalizedFieldsProps.value
  }
})

const attachButtonProps = computed(() => {
  return {
    color: 'grey-10',
    disable: props.disable,
    icon: 'sym_r_attach_file',
    label: 'Anexar arquivo',
    variant: 'tertiary'
  }
})

const submitButtonProps = computed(() => {
  return {
    disable: isSubmitDisabled.value,
    label: props.submitButtonLabel,
    loading: props.submitting,
    variant: 'primary',

    // events
    onClick: onSubmitClick
  }
})

const defaultUploaderProps = computed(() => {
  return {
    columns: { col: 12, sm: 6, md: 4 },
    entity: props.entity,
    multiple: true,
    readonly: props.disable,
    useDownload: false,
    useEmptyResultText: false,
    useGalleryCard: false,
    useHeader: false,
    useObjectModel: true,
    ...props.uploaderProps,

    // events
    /**
     * Usa os eventos "start" e "finish" do QUploader (repassados pelo QasUploader), que consideram a busca das
     * credenciais, todos os arquivos e falhas, diferente do "update:uploading" que é atualizado por arquivo.
     */
    onStart: setUploading,
    onFinish: unsetUploading
  }
})

// functions
function reset () {
  uploaderRef.value?.reset()
}

function setUploading () {
  isUploading.value = true
}

function unsetUploading () {
  isUploading.value = false
}

function onSubmitClick () {
  emit('submit')
}
</script>
