<template>
  <div class="container q-py-lg">
    <qas-infinite-scroll v-model:list="messages" :limit-per-page="10" max-height="300px" reverse url="messages">
      <div v-for="message in messages" :key="message.id" class="q-pa-sm text-body1">
        {{ message.description }}
      </div>
    </qas-infinite-scroll>
  </div>
</template>

<script setup>
import { provide, ref } from 'vue'

defineOptions({ name: 'Reverse' })

const TOTAL = 40

// Lista do mais recente (Mensagem 40) para o mais antigo (Mensagem 1), como a API deve retornar no modo reverse.
const database = Array.from({ length: TOTAL }, (_, index) => {
  const id = TOTAL - index

  return { id, description: `Mensagem ${id}` }
})

// axios falso para a documentação, o QasInfiniteScroll usa o axios injetado.
provide('axios', {
  get (_, { params }) {
    const { offset, limit } = params

    return new Promise(resolve => {
      setTimeout(() => {
        resolve({ data: { count: TOTAL, results: database.slice(offset, offset + limit) } })
      }, 500)
    })
  }
})

const messages = ref([])
</script>
