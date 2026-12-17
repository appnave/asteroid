import { install } from '@appnave/quasar-ui-asteroid/src/asteroid'
import fontFace from 'asteroid-boot/font-face.js'
import debug from 'asteroid-boot/debug.js'
import overlayNavigation from 'asteroid-boot/overlay-navigation.js'
import beforeEach from 'asteroid-boot/before-each.js'
import theme from 'asteroid-boot/theme.js'

import axios from 'axios'
import { boot } from 'quasar/wrappers'

import { InitializeGlobalStores } from '@bildvitta/store-adapter'

export default boot(config => {
  config.app.use(InitializeGlobalStores)
  config.app.use(install)

  // adicionado para componentes que usam `inject` terem acesso ao axios e não quebrar na doc.
  config.app.provide('axios', axios)
  beforeEach(config)
  debug()
  fontFace()
  overlayNavigation(config)

  /*
   * a doc não usa a app-extension (que registra este boot quando o "useDarkMode" está ativo), então aplica aqui o
   * tema salvo pelo usuário.
   */
  theme()
})
