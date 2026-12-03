import { InteractionType } from '../enums/InteractionType.js'

export const defaultTabs = [
  {
    value: InteractionType.Sent,
    label: 'Responder ao cliente',
    icon: 'sym_r_chat',
    description: 'Visível para o usuário no app',
    descriptionIcon: 'sym_r_visibility'
  },
  {
    value: InteractionType.InternalNote,
    label: 'Nota interna',
    icon: 'sym_r_lock',
    description: 'Não visível para o usuário',
    descriptionIcon: 'sym_r_lock'
  }
]

/**
 * Normaliza as abas do formulário de interações.
 * Sem abas, retorna as padrões. A aba de nota interna é obrigatória, então caso não exista
 * nas abas customizadas, a padrão é adicionada ao final.
 *
 * @param {Array} tabs abas customizadas.
 * @returns {Array}
 */
export default function getNormalizedTabs (tabs = []) {
  if (!tabs.length) return defaultTabs

  const hasInternalNote = tabs.some(({ value }) => value === InteractionType.InternalNote)

  if (hasInternalNote) return tabs

  const internalNoteTab = defaultTabs.find(({ value }) => value === InteractionType.InternalNote)

  return [...tabs, internalNoteTab]
}
