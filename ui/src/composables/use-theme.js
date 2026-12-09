import asteroidConfig from 'asteroid-config'

import { Dark, LocalStorage } from 'quasar'
import { computed, ref } from 'vue'

const THEME_STORAGE_KEY = 'qas-theme'

const themes = ['light', 'dark', 'auto']

/**
 * Tema escolhido pelo usuário. Fica fora da função para ser compartilhado entre todos os componentes.
 */
const currentTheme = ref('light')

/**
 * Controla o tema (claro, escuro ou seguindo o sistema operacional) usando o plugin Dark do Quasar,
 * que adiciona a classe "body--dark" no body. A escolha é salva no LocalStorage.
 *
 * Só funciona com a opção "asteroidConfig.framework.featureToggle.useDarkMode" ativada, caso contrário
 * a aplicação fica sempre no tema claro.
 *
 * @returns {{
 *  currentTheme: import('vue').Ref<'light' | 'dark' | 'auto'>,
 *  isDark: import('vue').ComputedRef<boolean>,
 *  isDarkModeEnabled: boolean,
 *  initTheme: () => void,
 *  setTheme: (theme: 'light' | 'dark' | 'auto') => void,
 *  toggleTheme: () => void
 * }}
 *
 * @example
 * const { isDark, toggleTheme } = useTheme()
 */
export default function () {
  // consts
  const isDarkModeEnabled = !!asteroidConfig.framework.featureToggle?.useDarkMode

  // computeds
  const isDark = computed(() => Dark.isActive)

  // functions
  function setTheme (theme) {
    if (!isDarkModeEnabled || !themes.includes(theme)) return

    currentTheme.value = theme

    LocalStorage.set(THEME_STORAGE_KEY, theme)

    Dark.set(theme === 'auto' ? 'auto' : theme === 'dark')
  }

  function toggleTheme () {
    setTheme(Dark.isActive ? 'light' : 'dark')
  }

  /**
   * Aplica o tema salvo, chamado no boot da aplicação para evitar que a tela abra no tema errado.
   */
  function initTheme () {
    const savedTheme = LocalStorage.getItem(THEME_STORAGE_KEY)

    setTheme(themes.includes(savedTheme) ? savedTheme : 'light')
  }

  return {
    currentTheme,
    isDark,
    isDarkModeEnabled,
    initTheme,
    setTheme,
    toggleTheme
  }
}
