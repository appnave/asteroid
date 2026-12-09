import useTheme from './use-theme.js'

import { Dark, LocalStorage } from 'quasar'
import { beforeEach, describe, expect, it, vi } from 'vitest'

const asteroidConfig = vi.hoisted(() => {
  return {
    framework: {
      featureToggle: {
        useDarkMode: true
      }
    }
  }
})

vi.mock('asteroid-config', () => ({ default: asteroidConfig }))

vi.mock('quasar', () => {
  const Dark = {
    isActive: false,
    set: vi.fn(value => {
      Dark.isActive = value === true
    })
  }

  const storage = {}

  const LocalStorage = {
    getItem: vi.fn(key => storage[key] ?? null),
    set: vi.fn((key, value) => {
      storage[key] = value
    })
  }

  return { Dark, LocalStorage }
})

describe('useTheme', () => {
  beforeEach(() => {
    asteroidConfig.framework.featureToggle.useDarkMode = true
    Dark.isActive = false
    vi.clearAllMocks()
  })

  it('alterna entre claro e escuro e salva a escolha', () => {
    const { isDark, toggleTheme } = useTheme()

    toggleTheme()

    expect(Dark.set).toHaveBeenLastCalledWith(true)
    expect(LocalStorage.set).toHaveBeenLastCalledWith('qas-theme', 'dark')
    expect(isDark.value).toBe(true)

    toggleTheme()

    expect(Dark.set).toHaveBeenLastCalledWith(false)
    expect(LocalStorage.set).toHaveBeenLastCalledWith('qas-theme', 'light')
  })

  it('segue o sistema operacional com o tema "auto"', () => {
    const { currentTheme, setTheme } = useTheme()

    setTheme('auto')

    expect(Dark.set).toHaveBeenLastCalledWith('auto')
    expect(currentTheme.value).toBe('auto')
  })

  it('aplica o tema salvo ao iniciar', () => {
    LocalStorage.set('qas-theme', 'dark')

    useTheme().initTheme()

    expect(Dark.set).toHaveBeenLastCalledWith(true)
  })

  it('ignora temas inválidos', () => {
    useTheme().setTheme('blue')

    expect(Dark.set).not.toHaveBeenCalled()
  })

  it('não altera o tema com o "useDarkMode" desativado', () => {
    asteroidConfig.framework.featureToggle.useDarkMode = false

    const { isDarkModeEnabled, toggleTheme } = useTheme()

    toggleTheme()

    expect(isDarkModeEnabled).toBe(false)
    expect(Dark.set).not.toHaveBeenCalled()
  })
})
