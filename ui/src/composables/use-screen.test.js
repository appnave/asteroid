import { describe, it, expect, afterEach } from 'vitest'
import { Screen, Platform } from 'quasar'
import useScreen from './use-screen.js'

afterEach(() => {
  Screen.xs = false
  Screen.sm = false
})

describe('useScreen', () => {
  it('isSmall reflete Screen.xs', () => {
    Screen.xs = true
    expect(useScreen().isSmall).toBe(true)

    Screen.xs = false
    expect(useScreen().isSmall).toBe(false)
  })

  it('isMedium reflete Screen.sm', () => {
    Screen.sm = true
    expect(useScreen().isMedium).toBe(true)
  })

  it('isMobile reflete Platform.is.mobile', () => {
    expect(useScreen().isMobile).toBe(Platform.is.mobile || false)
  })

  it('retorna objeto com todas as propriedades esperadas', () => {
    const screen = useScreen()
    const expectedKeys = [
      'isSmall', 'isMedium', 'isLarge', 'isXLarge', 'is2XLarge',
      'untilMedium', 'untilLarge', 'untilXLarge', 'until2XLarge',
      'isMobile'
    ]

    expectedKeys.forEach(key => expect(screen).toHaveProperty(key))
  })
})
