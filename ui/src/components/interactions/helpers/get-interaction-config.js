import { InteractionType } from '../enums/InteractionType.js'

const configs = {
  [InteractionType.Received]: {
    layout: InteractionType.Received,
    icon: 'sym_r_person',
    actionLabel: 'enviou uma mensagem pelo app'
  },

  [InteractionType.Sent]: {
    layout: InteractionType.Sent,
    icon: 'sym_r_chat',
    actionLabel: 'respondeu ao cliente'
  },

  [InteractionType.InternalNote]: {
    layout: InteractionType.InternalNote,
    icon: 'sym_r_lock',
    actionLabel: 'adicionou uma nota interna'
  }
}

/**
 * Retorna layout, ícone e texto da ação de um item da timeline.
 * Tipos desconhecidos (abas customizadas) usam o layout de "sent".
 * O texto da ação segue a precedência: action_label do item > actionLabels da prop > padrão do layout.
 *
 * @param {Object} options
 * @param {string} options.type tipo do item.
 * @param {Object} [options.actionLabels] textos da ação por tipo.
 * @param {string} [options.actionLabel] texto da ação vindo do item.
 * @returns {{ layout: string, icon: string, actionLabel: string }}
 */
export default function getInteractionConfig ({ type, actionLabels = {}, actionLabel }) {
  const config = configs[type] || configs[InteractionType.Sent]

  return {
    ...config,
    actionLabel: actionLabel || actionLabels[type] || config.actionLabel
  }
}
