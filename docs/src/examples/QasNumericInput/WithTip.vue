<template>
  <div class="container spaced">
    <div>
      <qas-numeric-input v-model="money" label="Valor mínimo por parcela" mode="money" tip="Nenhuma parcela pode ficar abaixo deste valor." />
    </div>

    <div class="q-mt-lg">
      <qas-numeric-input v-model="percent" error error-message="Informe o percentual da série." label="Percentual da série" mode="percent" required tip="Com erro, o ícone acompanha a cor do label." />
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'

defineOptions({ name: 'WithTip' })

const money = ref(0.01)
const percent = ref(0)
</script>
