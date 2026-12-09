/**
 * Este boot só é adicionado dinamicamente na aplicação caso a opção
 * "asteroidConfig.framework.featureToggle.useDarkMode" esteja ativada.
 *
 * Aplica o tema (claro, escuro ou do sistema) salvo pelo usuário antes da aplicação ser montada.
 */

import { useTheme } from 'asteroid'

export default () => {
  const { initTheme } = useTheme()

  initTheme()
}
