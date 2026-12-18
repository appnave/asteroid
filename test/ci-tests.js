/**
 * Testes de componentes que rodam no CI (GitHub Actions, workflow "Tests").
 *
 * Todo componente novo deve ter teste, mas só os componentes mais importantes rodam no CI.
 * Os testes que não são de componente (helpers, composables, mixins, plugins, app-extension)
 * rodam sempre no CI e não precisam ser listados aqui (ver vitest.ci.config.ts).
 *
 * Critério usado para escolher os componentes (levantamento de 18/12/2026 nos produtos
 * nave-vendas, nave-crm, nave-hub e nave-cadastros):
 * - usados diretamente em pelo menos 3 dos 4 produtos e em 20 arquivos ou mais;
 * - usados como base por 5 ou mais componentes do próprio asteroid;
 * - campos renderizados pelo QasField (formulários montados a partir dos fields da API);
 * - views (QasFormView, QasListView, QasSingleView, QasStepperFormView), que são a base das telas dos produtos.
 *
 * Para incluir um componente, adicione o caminho do teste (a partir da raiz do projeto) no grupo correspondente.
 * Os testes que não estão na lista continuam rodando localmente com `npm run test` / `npm run run:test`.
 *
 * Para rodar localmente apenas os testes do CI: `npm run run:test:ci`.
 */
export default [
  // views
  'ui/src/components/form-view/QasFormView.test.js',
  'ui/src/components/list-view/QasListView.test.js',
  'ui/src/components/single-view/QasSingleView.test.js',
  'ui/src/components/stepper-form-view/QasStepperFormView.test.js',

  // usados nos produtos
  'ui/src/components/actions-menu/QasActionsMenu.test.js',
  'ui/src/components/alert/QasAlert.test.js',
  'ui/src/components/badge/QasBadge.test.js',
  'ui/src/components/box/QasBox.test.js',
  'ui/src/components/btn/QasBtn.test.js',
  'ui/src/components/dialog/QasDialog.test.js',
  'ui/src/components/empty-result-text/QasEmptyResultText.test.js',
  'ui/src/components/field/QasField.test.js',
  'ui/src/components/filters/QasFilters.test.js',
  'ui/src/components/form-generator/QasFormGenerator.test.js',
  'ui/src/components/grid-generator/QasGridGenerator.test.js',
  'ui/src/components/header/QasHeader.test.js',
  'ui/src/components/label/QasLabel.test.js',
  'ui/src/components/nested-fields/QasNestedFields.test.js',
  'ui/src/components/page-header/QasPageHeader.test.js',
  'ui/src/components/table-generator/QasTableGenerator.test.js',
  'ui/src/components/tabs-generator/QasTabsGenerator.test.js',
  'ui/src/components/text-truncate/QasTextTruncate.test.js',

  // base de outros componentes
  'ui/src/components/checkbox/QasCheckbox.test.js',
  'ui/src/components/tip/QasTip.test.js',
  'ui/src/components/tooltip/QasTooltip.test.js',

  // campos renderizados pelo QasField
  'ui/src/components/date-time-input/QasDateTimeInput.test.js',
  'ui/src/components/input/QasInput.test.js',
  'ui/src/components/numeric-input/QasNumericInput.test.js',
  'ui/src/components/password-input/QasPasswordInput.test.js',
  'ui/src/components/radio/QasRadio.test.js',
  'ui/src/components/select/QasSelect.lazy-loading.test.js',
  'ui/src/components/select/QasSelect.test.js',
  'ui/src/components/toggle/QasToggle.test.js',
  'ui/src/components/uploader/QasUploader.test.js'
]
