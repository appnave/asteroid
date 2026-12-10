import { handleProcess } from '@bildvitta/quasar-ui-asteroid/src/helpers'

import Echo from 'laravel-echo'
import Pusher from 'pusher-js'

import { camelizeKeys } from 'humps'

/**
 * Retorna a key pública do Reverb ("REVERB_APP_KEY"), ou string vazia caso não exista.
 *
 * @returns {string}
 */
export function getReverbKey () {
  return handleProcess(() => process.env.REVERB_APP_KEY, '')
}

/**
 * Indica se a aplicação está configurada para utilizar o Reverb ("REVERB_APP_KEY" definida).
 *
 * @returns {boolean}
 */
export function isReverbEnabled () {
  return !!getReverbKey()
}

/**
 * Retorna as opções de conexão do provedor de websocket.
 *
 * - Com "REVERB_APP_KEY": conecta no Reverb, com host, porta e TLS vindos do env
 * (porta e protocolo são opcionais, o padrão é "443" e "https").
 * - Sem "REVERB_APP_KEY": conecta no Ably (fallback para as aplicações que ainda não migraram).
 *
 * @returns {object}
 */
export function getConnectionOptions () {
  const reverbKey = getReverbKey()

  if (reverbKey) {
    return {
      broadcaster: 'reverb',
      key: reverbKey,
      wsHost: handleProcess(() => process.env.REVERB_HOST, 'localhost'),
      wsPort: Number(handleProcess(() => process.env.REVERB_PORT, 8080)),
      wssPort: Number(handleProcess(() => process.env.REVERB_PORT, 443)),
      forceTLS: handleProcess(() => process.env.REVERB_SCHEME, 'https') === 'https'
    }
  }

  return {
    broadcaster: 'pusher',
    key: handleProcess(() => process.env.ABLY_KEY, ''),
    wsHost: 'realtime-pusher.ably.io',
    wsPort: 443,
    encrypted: true,
    cluster: 'eu'
  }
}

/**
 * Função para setar configuração do Laravel Echo.
 *
 * @param {string} accessToken
 */
export function setLaravelEcho (accessToken) {
  window.Pusher = Pusher

  window.Echo = new Echo({
    ...getConnectionOptions(),
    disableStats: true,
    enabledTransports: ['ws', 'wss'],
    authEndpoint: `${process.env.SERVER_BASE_URL}/broadcasting/auth`,
    auth: {
      headers: {
        Authorization: accessToken
      }
    }
  })
}

/**
 * Função para setar o listener que vai enviar as mensagens via BroadcastChannel.postMessage
 * para as demais abas.
 *
 * @param {{
 *  user: { uuid: string },
 *  channel: BroadcastChannel
 * }} options
 */
export function setLaravelEchoListener ({ user, channel } = {}) {
  window.Echo.private(`notifications.${user.uuid}`).listen('.notification', message => {
    /**
     * Como é um websocket, não passa pelo axios interceptor, logo é necessário
     * transformar a resposta em camelCase manualmente.
     */
    channel.postMessage({ notification: camelizeKeys(message) })
  })
}
