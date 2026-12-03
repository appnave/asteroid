<template>
  <div class="pv-chat-shortcuts">
    <button
      v-for="(shortcut, index) in props.shortcuts"
      :key="index"
      class="pv-chat-shortcuts__item"
      data-test="chat-shortcut"
      type="button"
      @click="emit('pick', shortcut.prompt)"
    >
      <span class="text-bold">{{ shortcut.title }}</span>
      <span v-if="shortcut.description" class="text-caption text-grey-7">{{ shortcut.description }}</span>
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

const emit = defineEmits(['pick'])
</script>

<style lang="scss">
.pv-chat-shortcuts {
  display: grid;
  gap: 12px;
  grid-template-columns: repeat(2, minmax(0, 1fr));

  @media (max-width: $breakpoint-xs-max) {
    grid-template-columns: minmax(0, 1fr);
  }

  &__item {
    background-color: transparent;
    border: 1px solid $separator-color;
    border-radius: $generic-border-radius;
    color: inherit;
    cursor: pointer;
    display: flex;
    flex-direction: column;
    font: inherit;
    gap: 4px;
    padding: 12px 16px;
    text-align: left;

    &:hover {
      background-color: $grey-2;
    }

    &:focus-visible {
      outline: 2px solid $primary;
      outline-offset: 2px;
    }
  }
}
</style>
