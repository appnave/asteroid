<template>
  <div class="items-center no-wrap pv-interactions-attachment q-gutter-x-xs row">
    <div class="ellipsis text-body1 text-grey-10">
      {{ props.name }}
    </div>

    <qas-actions-menu :button-props="{ color: 'grey-10' }" :list="actionsList" use-dropdown-always :use-label="false" />

    <qas-dialog-file-preview v-if="isPreviewable" v-model="isPreviewOpen" :title="props.name" :url="props.url" />
  </div>
</template>

<script setup>
import QasActionsMenu from '../../actions-menu/QasActionsMenu.vue'
import QasDialogFilePreview from '../../dialog-file-preview/QasDialogFilePreview.vue'

import downloadFile from '../../../helpers/download-file'
import isPreviewableFile from '../helpers/is-previewable-file'
import isSafeUrl from '../helpers/is-safe-url'

import { computed, ref } from 'vue'

defineOptions({ name: 'PvInteractionsAttachment' })

const props = defineProps({
  name: {
    type: String,
    default: ''
  },

  url: {
    type: String,
    default: ''
  }
})

// refs
const isPreviewOpen = ref(false)

// computeds
const isPreviewable = computed(() => isPreviewableFile(props.url))

const actionsList = computed(() => ({
  ...(isPreviewable.value && {
    visualize: {
      icon: 'sym_r_visibility',
      label: 'Visualizar',
      handler: () => { isPreviewOpen.value = true }
    }
  }),

  // URLs inseguras (ex: "javascript:") não têm ações.
  ...(isSafeUrl(props.url) && {
    download: {
      icon: 'sym_r_download',
      label: 'Baixar',
      handler: () => downloadFile({ url: props.url, name: props.name })
    }
  })
}))
</script>

<style lang="scss">
.pv-interactions-attachment {
  border: 1px solid var(--qas-border-grey);
  border-radius: var(--qas-generic-border-radius);
  max-width: 100%;
  padding: var(--qas-spacing-sm) var(--qas-spacing-sm) var(--qas-spacing-sm) var(--qas-spacing-md);
}
</style>
