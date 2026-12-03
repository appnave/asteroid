<template>
  <div class="chat-example">
    <qas-chat
      :active-chat-id="activeChatId"
      :chats
      :messages
      :shortcuts
      :status
      @delete-chat="deleteChat"
      @new-chat="newChat"
      @rename-chat="renameChat"
      @retry="retry"
      @select-chat="selectChat"
      @send="send"
      @stop="stop"
    />
  </div>
</template>

<script setup>
import { ref, onBeforeUnmount } from 'vue'

defineOptions({ name: 'Basic' })

const longUrl = 'https://exemplo.com.br/relatorios/operacao/vendas/2026/dezembro?filtro=pedidos-pendentes&ordenacao=data-decrescente&pagina=1&itens=100'

const answerText = `Encontrei os dados da sua consulta.

## Resumo

- **Pedidos pendentes:** 128
- **Pedidos atendidos hoje:** 342
- *Maior atraso:* 3 dias

Você pode ver o relatório completo em ${longUrl}.`

const shortcuts = [
  { icon: 'sym_r_insights', title: 'Resumo do dia', description: 'Veja os principais números de hoje.', prompt: 'Faça um resumo do dia.' },
  { icon: 'sym_r_pending_actions', title: 'Pedidos pendentes', description: 'Liste o que ainda precisa de atenção.', prompt: 'Quais pedidos estão pendentes?' },
  { icon: 'sym_r_leaderboard', title: 'Maiores clientes', description: 'Ranking do mês atual.', prompt: 'Quem são os maiores clientes do mês?' },
  { icon: 'sym_r_compare_arrows', title: 'Comparar períodos', description: 'Este mês contra o anterior.', prompt: 'Compare este mês com o mês anterior.' }
]

const chats = ref([
  { id: 'c1', title: 'Vendas da semana', updatedAt: '2026-12-03T10:00:00' },
  { id: 'c2', title: 'Pedidos em atraso', updatedAt: '2026-12-02T15:30:00' },
  { id: 'c3', title: 'Ranking de clientes', updatedAt: '2026-11-28T09:10:00' }
])

const conversations = ref({
  c1: [
    { id: 'c1-u1', role: 'user', parts: [{ type: 'text', text: 'Como foram as vendas da semana?' }] },
    { id: 'c1-a1', role: 'assistant', parts: [{ type: 'text', text: 'As vendas da semana somaram **R$ 48.200**, 12% acima da semana anterior.' }] }
  ],
  c2: [
    { id: 'c2-u1', role: 'user', parts: [{ type: 'text', text: 'Quais pedidos estão em atraso?' }] },
    { id: 'c2-a1', role: 'assistant', parts: [{ type: 'text', text: 'Há **128 pedidos** em atraso. O maior atraso é de *3 dias*.' }] }
  ],
  c3: [
    { id: 'c3-u1', role: 'user', parts: [{ type: 'text', text: 'Quem são os maiores clientes do mês?' }] },
    { id: 'c3-a1', role: 'assistant', parts: [{ type: 'text', text: 'Os três maiores clientes do mês somam **R$ 21.400** em compras.' }] }
  ]
})

const activeChatId = ref('')
const messages = ref([])
const status = ref('ready')

let timers = []
let counter = 0

function nextId (prefix) {
  counter += 1
  return `${prefix}-${counter}`
}

function later (callback, delay) {
  timers.push(setTimeout(callback, delay))
}

function clearTimers () {
  timers.forEach(clearTimeout)
  timers = []
}

function syncConversation () {
  if (activeChatId.value) conversations.value[activeChatId.value] = messages.value
}

function lastAssistant () {
  return messages.value[messages.value.length - 1]
}

function simulateAnswer () {
  status.value = 'submitted'

  later(() => {
    messages.value.push({
      id: nextId('a'),
      role: 'assistant',
      parts: [{ type: 'tool-buscar_dados', state: 'input-available' }]
    })

    status.value = 'streaming'

    later(() => {
      const message = lastAssistant()

      message.parts = [{ ...message.parts[0], state: 'output-available' }, { type: 'text', text: '' }]
      grow(message, 0)
    }, 600)
  }, 400)
}

function grow (message, size) {
  const next = Math.min(size + 6, answerText.length)

  message.parts[1].text = answerText.slice(0, next)

  if (next >= answerText.length) {
    status.value = 'ready'
    syncConversation()
    return
  }

  later(() => grow(message, next), 40)
}

function send (text) {
  if (!activeChatId.value) {
    const id = nextId('chat')

    chats.value.unshift({ id, title: text, updatedAt: new Date().toISOString() })
    conversations.value[id] = []
    activeChatId.value = id
    messages.value = []
  }

  messages.value.push({ id: nextId('u'), role: 'user', parts: [{ type: 'text', text }] })
  syncConversation()
  simulateAnswer()
}

function isBusy () {
  return ['submitted', 'streaming'].includes(status.value)
}

function stop () {
  clearTimers()

  const message = lastAssistant()

  if (message?.role === 'assistant') {
    // ferramenta que ainda rodava não fica com "Consultando…" para sempre
    message.parts = message.parts.map(part => {
      return part.type.startsWith('tool-') && part.state !== 'output-available' ? { ...part, state: 'output-error' } : part
    })

    message.metadata = { ...message.metadata, aborted: true }
  } else if (message && status.value === 'submitted') {
    // parou antes de chegar qualquer resposta: anexa uma resposta vazia interrompida
    messages.value.push({ id: nextId('a'), role: 'assistant', parts: [], metadata: { aborted: true } })
  }

  status.value = 'ready'
  syncConversation()
}

function retry (messageId) {
  clearTimers()

  const index = messages.value.findIndex(message => message.id === messageId)

  if (index !== -1) {
    // resposta com aviso: descarta e gera de novo; pergunta sem resposta: mantém a pergunta
    const isUser = messages.value[index].role === 'user'

    messages.value.splice(isUser ? index + 1 : index)
  }

  simulateAnswer()
}

// Trocar de conversa no meio de uma resposta roda a lógica de parar antes.
function stopIfBusy () {
  if (isBusy()) stop()
}

function newChat () {
  stopIfBusy()
  clearTimers()
  status.value = 'ready'
  activeChatId.value = ''
  messages.value = []
}

function selectChat (id) {
  stopIfBusy()
  clearTimers()
  status.value = 'ready'
  activeChatId.value = id
  messages.value = conversations.value[id] || []
}

function renameChat ({ id, title }) {
  const chat = chats.value.find(item => item.id === id)

  if (chat) chat.title = title
}

function deleteChat (id) {
  // sai da conversa antes de apagar, para o parar não regravá-la
  if (activeChatId.value === id) newChat()

  chats.value = chats.value.filter(chat => chat.id !== id)
  delete conversations.value[id]
}

onBeforeUnmount(clearTimers)
</script>

<style scoped>
.chat-example {
  height: 640px;
}
</style>
