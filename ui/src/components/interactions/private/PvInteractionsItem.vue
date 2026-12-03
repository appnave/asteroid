<template>
  <div class="no-wrap pv-interactions-item row" :class="classes">
    <div class="column items-center pv-interactions-item__aside">
      <div class="flex flex-center pv-interactions-item__icon">
        <q-icon :name="config.icon" size="xs" />
      </div>

      <div class="col pv-interactions-item__line" />
    </div>

    <div class="col pv-interactions-item__content">
      <div class="items-center justify-between pv-interactions-item__header row">
        <div class="items-center q-gutter-x-xs row">
          <span class="pv-interactions-item__author text-body2 text-grey-10">
            {{ props.item.author?.name }}
          </span>

          <span class="text-body2 text-grey-8">
            {{ config.actionLabel }}
          </span>

          <qas-badge v-if="hasStatus" v-bind="badgeProps" />
        </div>

        <div class="text-caption text-grey-8 text-no-wrap">
          {{ formattedDate }}
        </div>
      </div>

      <qas-box class="pv-interactions-item__box q-mt-xs" :outlined="hasOutline" unelevated>
        <div v-if="isInternalNote" class="items-center q-gutter-x-xs q-mb-sm row text-body2 text-grey-10">
          <q-icon name="sym_r_lock" size="xs" />

          <span>Nota interna · só a equipe vê</span>
        </div>

        <div class="pv-interactions-item__message text-body2 text-grey-10">
          {{ props.item.message }}
        </div>

        <div v-if="hasAttachments" class="q-mt-md">
          <div class="q-mb-sm text-grey-10 text-subtitle1">
            Anexos
          </div>

          <div class="q-gutter-sm row">
            <pv-interactions-attachment v-for="(attachment, index) in props.item.attachments" :key="index" :name="attachment.name" :url="attachment.url" />
          </div>
        </div>
      </qas-box>
    </div>
  </div>
</template>

<script setup>
import PvInteractionsAttachment from './PvInteractionsAttachment.vue'
import QasBadge from '../../badge/QasBadge.vue'
import QasBox from '../../box/QasBox.vue'

import getInteractionConfig from '../helpers/get-interaction-config.js'
import { InteractionType } from '../enums/InteractionType.js'
import { dateTime } from '../../../helpers/filters.js'

import { computed } from 'vue'

defineOptions({ name: 'PvInteractionsItem' })

const props = defineProps({
  actionLabels: {
    type: Object,
    default: () => ({})
  },

  item: {
    type: Object,
    default: () => ({})
  }
})

// computeds
const config = computed(() => {
  return getInteractionConfig({
    type: props.item.type,
    actionLabels: props.actionLabels,
    actionLabel: props.item.action_label
  })
})

const isInternalNote = computed(() => config.value.layout === InteractionType.InternalNote)

// mensagem recebida não tem borda.
const hasOutline = computed(() => config.value.layout !== InteractionType.Received)

const classes = computed(() => {
  return `pv-interactions-item--${config.value.layout}`
})

const hasStatus = computed(() => !!props.item.status?.label)

const hasAttachments = computed(() => !!props.item.attachments?.length)

const badgeProps = computed(() => {
  const { label, color } = props.item.status || {}

  return {
    label,
    ...(color && { color })
  }
})

const formattedDate = computed(() => {
  return props.item.created_at ? dateTime(props.item.created_at, "dd/MM/yyyy '·' HH:mm") : ''
})
</script>

<style lang="scss">
.pv-interactions-item {
  $icon-size: 40px;

  column-gap: var(--qas-spacing-md);

  &__aside {
    width: $icon-size;
  }

  &__icon {
    border-radius: 50%;
    height: $icon-size;
    width: $icon-size;
  }

  &__line {
    background-color: $grey-4;
    min-height: var(--qas-spacing-lg);
    width: 2px;
  }

  &__content {
    min-width: 0;
    padding-bottom: var(--qas-spacing-xl);
    padding-top: var(--qas-spacing-xs);
  }

  &__header {
    column-gap: var(--qas-spacing-md);
    row-gap: var(--qas-spacing-xs);
  }

  &__author {
    font-weight: 600;
  }

  &__message {
    overflow-wrap: anywhere;
    white-space: pre-line;
  }

  &--received {
    .pv-interactions-item__icon {
      background-color: $grey-2;
      color: $grey-8;
    }

    // !important para sobrescrever o "bg-white" do QasBox.
    .pv-interactions-item__box {
      background-color: $grey-2 !important;
    }
  }

  &--sent {
    .pv-interactions-item__icon {
      background-color: $light-blue-1;
      color: $primary;
    }

  }

  &--internal_note {
    .pv-interactions-item__icon {
      background-color: $yellow-2;
      border: 1px solid $yellow-8;
      color: $grey-10;
    }

    // !important para sobrescrever o "bg-white" e o "border-grey" do QasBox.
    .pv-interactions-item__box {
      background-color: $yellow-2 !important;
      border-color: $yellow-8 !important;
    }
  }
}
</style>
