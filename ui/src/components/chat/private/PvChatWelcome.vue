<template>
  <div class="pv-chat-welcome" data-cy="chat-welcome">
    <div class="pv-chat-welcome__content q-pa-md">
      <h1 class="pv-chat-welcome__title q-ma-none text-h3 text-magic-ai" data-cy="chat-welcome-title">{{ props.title }}</h1>
      <p class="q-mb-none q-mt-sm text-body1 text-grey-8">{{ props.subtitle }}</p>

      <div class="q-mt-lg">
        <slot />
      </div>

      <pv-chat-shortcuts
        v-if="props.shortcuts.length"
        class="q-mt-lg"
        :shortcuts="props.shortcuts"
        @pick="emit('pick', $event)"
      />
    </div>
  </div>
</template>

<script setup>
import PvChatShortcuts from './PvChatShortcuts.vue'

defineOptions({ name: 'PvChatWelcome' })

const props = defineProps({
  title: {
    type: String,
    default: ''
  },

  subtitle: {
    type: String,
    default: ''
  },

  shortcuts: {
    type: Array,
    default: () => []
  }
})

const emit = defineEmits(['pick'])
</script>

<style lang="scss">
.pv-chat-welcome {
  display: flex;
  flex-direction: column;
  height: 100%;
  overflow-y: auto;

  &__content {
    margin: auto;
    max-width: 760px;
    width: 100%;
  }

  // Sem isso o título some: o gradiente é removido e a cor transparente fica.
  @media (forced-colors: active) {
    &__title.text-magic-ai {
      -webkit-text-fill-color: currentColor;
      background: none;
      color: CanvasText;
    }
  }
}
</style>
