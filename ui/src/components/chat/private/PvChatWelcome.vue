<template>
  <div class="pv-chat-welcome" data-test="chat-welcome">
    <div class="pv-chat-welcome__content q-pa-md">
      <h1 class="q-ma-none text-h4" data-test="chat-welcome-title">{{ props.title }}</h1>
      <p class="q-mb-none q-mt-sm text-grey-7">{{ props.subtitle }}</p>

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
}
</style>
