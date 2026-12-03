/**
 * Mock de API para a documentação do QasInteractions.
 * O componente usa o axios injetado (inject('axios')), então basta fazer `provide('axios', createInteractionsAxios())`.
 */

const DELAY = 500

const statusList = {
  open: { label: 'Em aberto' },
  processing: { label: 'Em processo' },
  finished: { label: 'Finalizado', color: 'green-2' }
}

export const fields = {
  status: {
    name: 'status',
    label: 'Status da ocorrência',
    type: 'select',
    options: Object.entries(statusList).map(([value, { label }]) => ({ label, value }))
  },

  message: {
    name: 'message',
    label: 'Escreva uma resposta para o cliente...',
    type: 'textarea',
    maxLength: 200
  }
}

export const formGeneratorProps = {
  columns: {
    status: { col: 12, sm: 6 },
    message: { col: 12 }
  }
}

const authors = ['Frederico Augusto Figueiredo Silveira', 'Theo', 'Kátia Juliana Lima de O. Forastier']

const attachments = [
  { name: 'foto-sala-01.jpg', url: 'https://placehold.co/1200x800.png?text=foto-sala-01' },
  { name: 'foto-sala-02.jpg', url: 'https://placehold.co/1200x800.jpg?text=foto-sala-02&X-Amz-Signature=123' },
  { name: 'contrato.pdf', url: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf' },
  { name: 'planilha.xlsx', url: 'https://example.com/planilha.xlsx' }
]

/**
 * Gera uma interação fake, "index" maior = mais recente.
 */
function createInteraction (index) {
  const types = ['received', 'sent', 'internal_note']
  const type = types[index % types.length]
  const date = new Date(2021, 10, 1, 8, 0)

  date.setHours(date.getHours() + index * 5)

  const messages = {
    received: `Olá, gostaria de saber como fica a vistoria do meu apartamento. Ela pode ser presencial? (#${index})`,
    sent: `Olá Frederico, como vai?\n\nFicamos felizes que você está utilizando nosso aplicativo, estamos analisando sua solicitação.\nUm abraço, Theo (#${index})`,
    internal_note: `Cliente já ligou duas vezes, priorizar o retorno. (#${index})`
  }

  return {
    uuid: `interaction-${index}`,
    type,
    author: { name: type === 'received' ? authors[0] : authors[1 + (index % 2)] },
    ...(type !== 'received' && { status: statusList.open }),
    message: messages[type],
    attachments: index % 6 === 1 ? attachments : [],
    created_at: date.toISOString()
  }
}

/**
 * Cria um axios falso em memória.
 *
 * @param {Object} options
 * @param {number} [options.count=30] quantidade inicial de interações.
 * @param {boolean} [options.failSubmit=false] faz o POST sempre retornar erro de validação.
 */
export function createInteractionsAxios ({ count = 30, failSubmit = false } = {}) {
  // ordenado do mais recente para o mais antigo, como a API deve retornar.
  const database = Array.from({ length: count }, (_, index) => createInteraction(count - 1 - index))

  if (count) {
    database[0] = {
      ...database[0],
      message: `${database[0].message}\n\nLink grande sem espaços: https://www.exemplo.com.br/ocorrencias/123456789/anexos/abcdefghijklmnopqrstuvwxyzabcdefghijklmnopqrstuvwxyz`
    }
  }

  function delay (callback) {
    return new Promise((resolve, reject) => setTimeout(() => callback(resolve, reject), DELAY))
  }

  return {
    get (_, { params = {} } = {}) {
      const { offset = 0, limit = 12 } = params

      return delay(resolve => {
        resolve({ data: { count: database.length, results: database.slice(offset, offset + limit) } })
      })
    },

    post (_, payload = {}) {
      return delay((resolve, reject) => {
        if (failSubmit || !payload.message) {
          return reject({
            response: {
              data: {
                errors: {
                  message: ['Campo obrigatório.'],
                  ...(failSubmit && { status: ['Campo obrigatório.'] })
                }
              }
            }
          })
        }

        const result = {
          uuid: `interaction-${Date.now()}`,
          type: payload.type,
          author: { name: 'Você' },
          ...(payload.status && { status: statusList[payload.status] }),
          message: payload.message,
          attachments: payload.attachments || [],
          created_at: new Date().toISOString()
        }

        database.unshift(result)

        resolve({ data: { status: { text: 'Interação adicionada com sucesso.' }, result } })
      })
    }
  }
}
