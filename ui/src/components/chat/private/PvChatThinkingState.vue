<template>
  <div class="pv-chat-thinking-state" data-cy="chat-thinking" role="status">
    <span class="pv-chat-thinking-state__text text-body2 text-magic-ai">Pensando…</span>
  </div>
</template>

<script setup>
defineOptions({ name: 'PvChatThinkingState' })
</script>

<style lang="scss">
.pv-chat-thinking-state {
  &__text.text-magic-ai {
    animation: pv-chat-thinking-shimmer 1.6s linear infinite;
    background-size: 200% 100%;
    display: inline-block;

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
