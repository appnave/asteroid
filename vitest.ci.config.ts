/// <reference types="vitest" />

import fs from 'fs'
import path from 'path'
import { defineConfig } from 'vitest/config'

import baseConfig from './vitest.config.ts'
import ciTests from './test/ci-tests.js'

// Config usada no CI: mesma do vitest.config.ts, mas roda somente os testes listados em test/ci-tests.js.

// falha se algum teste da lista não existir (ex: arquivo renomeado ou removido), para ele não sair do CI sem aviso
const missingTests = ciTests.filter(file => !fs.existsSync(path.resolve(__dirname, file)))

if (missingTests.length) {
  throw new Error(`Testes listados em test/ci-tests.js que não existem:\n${missingTests.join('\n')}`)
}

export default defineConfig({
  ...baseConfig,

  test: {
    ...baseConfig.test,

    include: ciTests,
    includeSource: []
  }
})
