import { describe, expect, it } from 'vitest'

import {
  formatChatDate,
  getNotice,
  getToolState,
  getVisibleParts,
  isThinking,
  isToolPart,
  sortChats
} from './chat-state.js'

const user = (extra = {}) => ({ role: 'user', parts: [{ type: 'text', text: 'Oi' }], ...extra })
const assistant = (parts, extra = {}) => ({ role: 'assistant', parts, ...extra })

describe('isToolPart', () => {
  it('deve reconhecer parts de ferramenta', () => {
    expect(isToolPart({ type: 'tool-search_users' })).toBe(true)
    expect(isToolPart({ type: 'dynamic-tool' })).toBe(true)
  })

  it('deve ignorar as demais parts', () => {
    expect(isToolPart({ type: 'text' })).toBe(false)
    expect(isToolPart({ type: 'reasoning' })).toBe(false)
    expect(isToolPart(undefined)).toBe(false)
  })
})

describe('getVisibleParts', () => {
  it('deve devolver lista vazia sem parts', () => {
    expect(getVisibleParts({})).toEqual([])
  })

  it('deve manter só texto com conteúdo e ferramentas', () => {
    const tool = { type: 'dynamic-tool' }
    const parts = [{ type: 'text', text: '' }, { type: 'reasoning' }, tool]

    expect(getVisibleParts({ parts })).toEqual([tool])
  })
})

describe('getToolState', () => {
  it('deve devolver done quando houver resultado', () => {
    expect(getToolState({ state: 'output-available' })).toBe('done')
  })

  it('deve devolver error para erro ou negação', () => {
    expect(getToolState({ state: 'output-error' })).toBe('error')
    expect(getToolState({ state: 'output-denied' })).toBe('error')
  })

  it('deve devolver running nos demais estados', () => {
    expect(getToolState({ state: 'input-streaming' })).toBe('running')
    expect(getToolState({ state: 'input-available' })).toBe('running')
    expect(getToolState({})).toBe('running')
    expect(getToolState(undefined)).toBe('running')
  })
})

describe('getNotice', () => {
  it('deve priorizar aborted sobre finishReason error', () => {
    const message = assistant([], { metadata: { aborted: true, finishReason: 'error' } })

    expect(getNotice(message, { isLast: true, status: 'error' })).toBe('aborted')
  })

  it('deve devolver error para resposta última com status error', () => {
    expect(getNotice(assistant([]), { isLast: true, status: 'error' })).toBe('error')
  })

  it('deve devolver error para finishReason error mesmo sem ser a última', () => {
    const message = assistant([], { metadata: { finishReason: 'error' } })

    expect(getNotice(message, { isLast: false, status: 'ready' })).toBe('error')
  })

  it('deve devolver length para finishReason length', () => {
    const message = assistant([], { metadata: { finishReason: 'length' } })

    expect(getNotice(message, { isLast: true, status: 'ready' })).toBe('length')
  })

  it('deve devolver null para resposta sem problema', () => {
    expect(getNotice(assistant([]), { isLast: true, status: 'ready' })).toBeNull()
  })

  it('deve devolver error para pergunta última com status error', () => {
    expect(getNotice(user(), { isLast: true, status: 'error' })).toBe('error')
  })

  it('deve devolver null para pergunta que não é a última', () => {
    expect(getNotice(user(), { isLast: false, status: 'error' })).toBeNull()
  })
})

describe('isThinking', () => {
  const text = { type: 'text', text: 'Olá' }

  it('deve ser falso com status ready', () => {
    expect(isThinking([user()], 'ready')).toBe(false)
  })

  it('deve ser falso com lista vazia', () => {
    expect(isThinking([], 'submitted')).toBe(false)
  })

  it('deve ser verdadeiro quando a última é a pergunta', () => {
    expect(isThinking([user()], 'submitted')).toBe(true)
  })

  it('deve ser verdadeiro com resposta sem parts visíveis', () => {
    expect(isThinking([user(), assistant([])], 'streaming')).toBe(true)
    expect(isThinking([user(), { role: 'assistant' }], 'streaming')).toBe(true)
  })

  it('deve ser falso com texto chegando', () => {
    expect(isThinking([user(), assistant([text])], 'streaming')).toBe(false)
  })

  it('deve ser verdadeiro quando a última part é ferramenta concluída', () => {
    const parts = [text, { type: 'dynamic-tool', state: 'output-available' }]

    expect(isThinking([user(), assistant(parts)], 'streaming')).toBe(true)
  })

  it('deve ser falso com ferramenta rodando', () => {
    const parts = [{ type: 'dynamic-tool', state: 'input-available' }]

    expect(isThinking([user(), assistant(parts)], 'streaming')).toBe(false)
  })
})

describe('sortChats', () => {
  it('deve ordenar do mais recente para o mais antigo', () => {
    const chats = [
      { id: 1, updatedAt: '2026-01-01T10:00:00Z' },
      { id: 2, updatedAt: '2026-03-01T10:00:00Z' },
      { id: 3, updatedAt: '2026-02-01T10:00:00Z' }
    ]

    expect(sortChats(chats).map(({ id }) => id)).toEqual([2, 3, 1])
  })

  it('deve mandar datas ausentes ou inválidas para o fim', () => {
    const chats = [
      { id: 1 },
      { id: 2, updatedAt: 'abc' },
      { id: 3, updatedAt: '2026-01-01T10:00:00Z' }
    ]

    expect(sortChats(chats)[0].id).toBe(3)
    expect(sortChats(chats).slice(1).map(({ id }) => id).sort()).toEqual([1, 2])
  })

  it('não deve alterar o array recebido', () => {
    const chats = [
      { id: 1, updatedAt: '2026-01-01T10:00:00Z' },
      { id: 2, updatedAt: '2026-03-01T10:00:00Z' }
    ]
    const copy = [...chats]

    const result = sortChats(chats)

    expect(result).not.toBe(chats)
    expect(chats).toEqual(copy)
  })
})

describe('formatChatDate', () => {
  it('deve formatar como dd/MM/yyyy HH:mm', () => {
    expect(formatChatDate(new Date(2026, 11, 3, 9, 5))).toBe('03/12/2026 09:05')
  })

  it('deve devolver vazio para valor vazio ou inválido', () => {
    expect(formatChatDate('')).toBe('')
    expect(formatChatDate(null)).toBe('')
    expect(formatChatDate('abc')).toBe('')
  })
})
