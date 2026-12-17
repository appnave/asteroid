<template>
  <div class="doc-note" :class="rootClass">
    <p v-if="title" class="doc-note__title">{{ title }}</p>
    <slot />
  </div>
</template>

<script>
export default {
  props: {
    title: {
      default: '',
      type: String
    },

    type: {
      default: 'block',
      type: String
    }
  },

  computed: {
    rootClass () {
      return `doc-note--${this.type}`
    }
  }
}
</script>

<style lang="scss">
@use 'sass:color';

.doc-note {
  $root: &;

  background-color: $grey-2;
  border: solid $grey-3;
  border-radius: $generic-border-radius;
  border-width: 0 5px;
  letter-spacing: 0.03em;
  margin: 16px 0;
  padding: 16px 24px;

  &--danger {
    background-color: color.scale($negative, $lightness: 95%);
    border-color: color.scale($negative, $lightness: 70%);

    .doc-code,
    .doc-token {
      background: color.scale($negative, $lightness: 90%);
    }
  }

  &--info {
    background-color: color.scale($primary, $lightness: 95%);
    border-color: color.scale($primary, $lightness: 70%);

    .doc-code,
    .doc-token {
      background: color.scale($primary, $lightness: 90%);
    }
  }

  &--tip {
    background-color: color.scale($positive, $lightness: 90%);
    border-color: color.scale($positive, $lightness: 50%);

    .doc-code,
    .doc-token {
      background: color.scale($positive, $lightness: 80%);
    }
  }

  &--warning {
    background-color: color.scale($warning, $lightness: 90%);
    border-color: color.scale($warning, $lightness: 60%);

    .doc-code,
    .doc-token {
      background: color.scale($warning, $lightness: 80%);
    }
  }

  // Modo escuro: fundo com a cor do tipo em baixa opacidade sobre a superfície escura.
  .body--dark & {
    background-color: var(--qas-content-background-color);
    border-color: var(--qas-border-grey);

    .doc-code,
    .doc-token {
      background: rgba(black, 0.3);
    }
  }

  .body--dark &--danger {
    background-color: color-mix(in srgb, var(--q-negative) 12%, transparent);
    border-color: color-mix(in srgb, var(--q-negative) 50%, transparent);
  }

  .body--dark &--info {
    background-color: color-mix(in srgb, var(--q-primary) 18%, transparent);
    border-color: color-mix(in srgb, var(--q-primary) 70%, transparent);
  }

  .body--dark &--tip {
    background-color: color-mix(in srgb, var(--q-positive) 12%, transparent);
    border-color: color-mix(in srgb, var(--q-positive) 50%, transparent);
  }

  .body--dark &--warning {
    background-color: color-mix(in srgb, var(--q-warning) 12%, transparent);
    border-color: color-mix(in srgb, var(--q-warning) 50%, transparent);
  }

  > p,
  > ul,
  > .doc-code {
    margin-bottom: 8px;
  }

  > :last-child {
    margin-bottom: 0;
  }

  &__title {
    font-weight: bold;
    letter-spacing: 0.1em;
    margin-bottom: 8px;
    text-transform: uppercase;
  }
}
</style>
