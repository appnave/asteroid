<template>
  <div class="pv-chat-notice" :class="classes" data-test="chat-notice" :data-type="props.notice.type" :role="role">
    <q-icon class="pv-chat-notice__icon" :name="icon" size="20px" />

    <div class="pv-chat-notice__content">
      <div v-if="props.notice.title" class="text-bold">
        {{ props.notice.title }}
      </div>

      <div>{{ props.notice.message }}</div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'

defineOptions({ name: 'PvChatNotice' })

const props = defineProps({
  notice: {
    type: Object,
    required: true
  }
})

const isBlocked = computed(() => props.notice.type === 'blocked')

const role = computed(() => isBlocked.value ? 'alert' : 'status')
const icon = computed(() => isBlocked.value ? 'sym_r_block' : 'sym_r_warning')

const classes = computed(() => ({
  'pv-chat-notice--blocked': isBlocked.value,
  'pv-chat-notice--warning': !isBlocked.value
}))
</script>

<style lang="scss">
.pv-chat-notice {
  align-items: flex-start;
  border: 1px solid;
  border-radius: $generic-border-radius;
  display: flex;
  font-size: 14px;
  gap: 8px;
  padding: 12px;

  &--blocked {
    background-color: rgba($negative, 0.08);
    border-color: $negative;
    color: $negative;
  }

  &--warning {
    background-color: rgba($warning, 0.12);
    border-color: $warning;
    color: $grey-9;

    .pv-chat-notice__icon {
      color: $warning;
    }
  }

  &__icon {
    flex-shrink: 0;
    margin-top: 1px;
  }
}
</style>
