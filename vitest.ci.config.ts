/// <reference types="vitest" />

import fs from 'fs'
import path from 'path'
import { defineConfig } from 'vitest/config'

import baseConfig from './vitest.config.ts'
import ciComponentTests from './test/ci-tests.js'

// Config usada no CI: mesma do vitest.config.ts, mas roda somente:
// - os testes que não são de componente (helpers, composables, mixins, plugins, app-extension), sempre;
// - os testes de componente listados em test/ci-tests.js.

const alwaysIncludedTests = [
  'app-extension/src/**/*.test.js',
  'ui/src/!(components)/**/*.test.js'
]

// falha se algum teste da lista não existir (ex: arquivo renomeado ou removido), para ele não sair do CI sem aviso
const missingTests = ciComponentTests.filter(file => !fs.existsSync(path.resolve(__dirname, file)))

if (missingTests.length) {
  throw new Error(`Testes listados em test/ci-tests.js que não existem:\n${missingTests.join('\n')}`)
}

export default defineConfig({
  ...baseConfig,

  test: {
    ...baseConfig.test,

    include: [...alwaysIncludedTests, ...ciComponentTests],
    includeSource: []
  }
})
