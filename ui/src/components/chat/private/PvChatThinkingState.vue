<template>
  <div class="pv-chat-thinking-state" data-test="chat-thinking" role="status">
    <span class="pv-chat-thinking-state__text">Pensando…</span>
  </div>
</template>

<script setup>
defineOptions({ name: 'PvChatThinkingState' })
</script>

<style lang="scss">
.pv-chat-thinking-state {
  &__text {
    animation: pv-chat-thinking-shimmer 1.6s linear infinite;
    background: linear-gradient(90deg, $grey-6 0%, $grey-9 50%, $grey-6 100%);
    background-clip: text;
    background-size: 200% 100%;
    color: transparent;
    display: inline-block;
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;

    @media (prefers-reduced-motion: reduce) {
      animation: none;
    }

    // Sem isso o texto some: o gradiente é removido e a cor transparente fica.
    @media (forced-colors: active) {
      -webkit-text-fill-color: currentColor;
      background: none;
      color: CanvasText;
    }
  }
}

@keyframes pv-chat-thinking-shimmer {
  from {
    background-position: 200% 0;
  }

  to {
    background-position: -200% 0;
  }
}
</style>
