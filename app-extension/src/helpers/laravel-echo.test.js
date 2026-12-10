import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'

const echoOptions = vi.hoisted(() => ({ value: null }))

vi.mock('@bildvitta/quasar-ui-asteroid/src/helpers', () => ({
  handleProcess: (processEnv, defaultValue) => {
    try {
      return processEnv() || defaultValue
    } catch {
      return defaultValue
    }
  }
}))

vi.mock('laravel-echo', () => ({
  default: class {
    constructor (options) {
      echoOptions.value = options
    }
  }
}))

vi.mock('pusher-js', () => ({ default: class {} }))

const { getConnectionOptions, isReverbEnabled, setLaravelEcho } = await import('./laravel-echo.js')

const ENV_KEYS = ['REVERB_APP_KEY', 'REVERB_HOST', 'REVERB_PORT', 'REVERB_SCHEME', 'ABLY_KEY', 'SERVER_BASE_URL']

function setEnv (values) {
  ENV_KEYS.forEach(key => delete process.env[key])
  Object.assign(process.env, values)
}

describe('laravel-echo', () => {
  beforeEach(() => {
    echoOptions.value = null
    globalThis.window = globalThis.window || {}
  })

  afterEach(() => {
    ENV_KEYS.forEach(key => delete process.env[key])
  })

  describe('sem REVERB_APP_KEY (Ably)', () => {
    beforeEach(() => setEnv({ ABLY_KEY: 'app.key' }))

    it('não habilita o Reverb', () => {
      expect(isReverbEnabled()).toBe(false)
    })

    it('mantém a configuração do Ably', () => {
      expect(getConnectionOptions()).toEqual({
        broadcaster: 'pusher',
        key: 'app.key',
        wsHost: 'realtime-pusher.ably.io',
        wsPort: 443,
        encrypted: true,
        cluster: 'eu'
      })
    })
  })

  describe('com REVERB_APP_KEY (Reverb)', () => {
    it('habilita o Reverb', () => {
      setEnv({ REVERB_APP_KEY: 'hub-key' })

      expect(isReverbEnabled()).toBe(true)
    })

    it('usa 443 e TLS quando porta e protocolo não são definidos (staging/produção)', () => {
      setEnv({ REVERB_APP_KEY: 'hub-key', REVERB_HOST: 'ws.nave.dev.br' })

      expect(getConnectionOptions()).toEqual({
        broadcaster: 'reverb',
        key: 'hub-key',
        wsHost: 'ws.nave.dev.br',
        wsPort: 8080,
        wssPort: 443,
        forceTLS: true
      })
    })

    it('conecta sem TLS no Reverb local', () => {
      setEnv({ REVERB_APP_KEY: 'hub-key', REVERB_HOST: 'localhost', REVERB_PORT: '8080', REVERB_SCHEME: 'http' })

      expect(getConnectionOptions()).toEqual({
        broadcaster: 'reverb',
        key: 'hub-key',
        wsHost: 'localhost',
        wsPort: 8080,
        wssPort: 8080,
        forceTLS: false
      })
    })

    it('cria o Echo com o endpoint de autenticação e o token', () => {
      setEnv({
        REVERB_APP_KEY: 'hub-key',
        REVERB_HOST: 'ws.nave.dev.br',
        SERVER_BASE_URL: 'https://assistencia-server.nave.dev.br/api'
      })

      setLaravelEcho('Bearer token')

      expect(echoOptions.value).toMatchObject({
        broadcaster: 'reverb',
        key: 'hub-key',
        disableStats: true,
        enabledTransports: ['ws', 'wss'],
        authEndpoint: 'https://assistencia-server.nave.dev.br/api/broadcasting/auth',
        auth: { headers: { Authorization: 'Bearer token' } }
      })
    })
  })
})
