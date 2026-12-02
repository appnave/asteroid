<template>
  <div class="items-center justify-between pv-interactions-tabs q-col-gutter-md row">
    <div>
      <div class="inline-flex no-wrap pv-interactions-tabs__group">
        <qas-btn v-for="tab in props.tabs" :key="tab.value" v-bind="getTabProps(tab)" @click="onTabClick(tab)" />
      </div>
    </div>

    <div v-if="activeTab?.description" class="items-center no-wrap q-gutter-x-xs row text-body2 text-grey-8">
      <q-icon v-if="activeTab.descriptionIcon" :name="activeTab.descriptionIcon" size="xs" />

      <span>{{ activeTab.description }}</span>
    </div>
  </div>
</template>

<script setup>
import QasBtn from '../../btn/QasBtn.vue'

import { computed } from 'vue'

defineOptions({ name: 'PvInteractionsTabs' })

const props = defineProps({
  disable: {
    type: Boolean
  },

  tabs: {
    type: Array,
    default: () => []
  }
})

// models
const model = defineModel({ type: String, default: '' })

// computeds
const activeTab = computed(() => props.tabs.find(({ value }) => value === model.value))

// functions
function getTabProps (tab) {
  const isActive = tab.value === model.value

  return {
    class: ['pv-interactions-tabs__tab', { 'pv-interactions-tabs__tab--active': isActive }],
    color: isActive ? 'primary' : 'grey-10',
    disable: props.disable,
    icon: tab.icon,
    label: tab.label,
    size: 'md',
    useLabelOnSmallScreen: false,
    variant: 'tertiary'
  }
}

function onTabClick ({ value }) {
  model.value = value
}
</script>

<style lang="scss">
.pv-interactions-tabs {
  &__group {
    border: 1px solid var(--qas-border-grey);
    border-radius: var(--qas-generic-border-radius);
    column-gap: var(--qas-spacing-2xs);
    padding: var(--qas-spacing-2xs);
  }

  &__tab {
    border-radius: var(--qas-generic-border-radius);
    padding: var(--qas-spacing-2xs) var(--qas-spacing-xs) !important;

    &--active {
      background-color: $light-blue-1;
    }

    &--active.disabled {
      background-color: $grey-2;
    }
  }
}
</style>
