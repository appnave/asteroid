<template>
  <qas-box class="pv-interactions-attachment" outlined spacing-y="sm" unelevated>
    <div class="items-center no-wrap q-gutter-x-xs row">
      <div class="ellipsis text-body1 text-grey-10">
        {{ props.name }}
      </div>

      <qas-actions-menu v-if="hasActions" v-bind="actionsMenuProps" />
    </div>

    <qas-dialog-file-preview v-if="isPreviewable" v-model="isPreviewOpen" :title="props.name" :url="props.url" />
  </qas-box>
</template>

<script setup>
import QasActionsMenu from '../../actions-menu/QasActionsMenu.vue'
import QasBox from '../../box/QasBox.vue'
import QasDialogFilePreview from '../../dialog-file-preview/QasDialogFilePreview.vue'

import downloadFile from '../../../helpers/download-file.js'
import isPreviewableFile from '../helpers/is-previewable-file.js'
import isSafeUrl from '../helpers/is-safe-url.js'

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
const isPreviewable = computed(() => {
  return isPreviewableFile(props.url)
})

const actionsList = computed(() => {
  return {
    ...(isPreviewable.value && {
      visualize: {
        icon: 'sym_r_visibility',
        label: 'Visualizar',
        handler: openPreview
      }
    }),

    // URLs inseguras (ex: "javascript:") não têm ações.
    ...(isSafeUrl(props.url) && {
      download: {
        icon: 'sym_r_download',
        label: 'Baixar',
        handler: download
      }
    })
  }
})

// sem ações (ex: URL insegura), o menu não é exibido para não mostrar um botão sem opções.
const hasActions = computed(() => !!Object.keys(actionsList.value).length)

const actionsMenuProps = computed(() => {
  return {
    buttonProps: { color: 'grey-10' },
    list: actionsList.value,
    useDropdownAlways: true,
    useLabel: false
  }
})

// functions
function openPreview () {
  isPreviewOpen.value = true
}

function download () {
  downloadFile({ url: props.url, name: props.name })
}
</script>

<style lang="scss">
.pv-interactions-attachment {
  max-width: 100%;
}
</style>
