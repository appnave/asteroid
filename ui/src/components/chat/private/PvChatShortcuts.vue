<template>
  <div class="pv-chat-shortcuts">
    <button
      v-for="(shortcut, index) in props.shortcuts"
      :key="index"
      class="bg-white column full-height items-start no-wrap pv-chat-shortcuts__item q-pa-md rounded-borders shadow-2"
      data-cy="chat-shortcut"
      type="button"
      @click="onPick(shortcut)"
    >
      <q-icon v-if="shortcut.icon" class="q-mb-md text-primary" :name="shortcut.icon" size="md" />

      <span class="text-subtitle1">{{ shortcut.title }}</span>
      <span v-if="shortcut.description" class="q-mt-xs text-body2 text-grey-8">{{ shortcut.description }}</span>
    </button>
  </div>
</template>

<script setup>
defineOptions({ name: 'PvChatShortcuts' })

const props = defineProps({
  shortcuts: {
    type: Array,
    default: () => []
  }
})

// emits
const emit = defineEmits(['pick'])

// functions
function onPick ({ prompt }) {
  emit('pick', prompt)
}
</script>

<style lang="scss">
.pv-chat-shortcuts {
  display: grid;
  gap: var(--qas-spacing-md);
  grid-template-columns: repeat(2, minmax(0, 1fr));

  @media (max-width: $breakpoint-xs-max) {
    grid-template-columns: minmax(0, 1fr);
  }

  // Reset do <button> nativo para virar card.
  &__item {
    border: 2px solid transparent;
    color: inherit;
    cursor: pointer;
    font: inherit;
    text-align: left;
    transition: border-color var(--qas-generic-transition);
    word-wrap: break-word;

    &:hover {
      border-color: var(--q-primary-contrast);
    }

    &:focus-visible {
      border-color: var(--q-primary-contrast);
      outline: 2px solid var(--q-primary);
      outline-offset: 2px;
    }
  }
}
</style>
