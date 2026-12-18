/**
 * Testes que rodam no CI (GitHub Actions, workflow "Tests").
 *
 * Todo componente novo deve ter teste, mas só os testes listados aqui rodam no CI.
 * Para incluir um teste, adicione o caminho do arquivo (a partir da raiz do projeto) no grupo correspondente.
 * Os testes que não estão na lista continuam rodando localmente com `npm run test` / `npm run run:test`.
 *
 * Para rodar localmente apenas os testes do CI: `npm run run:test:ci`.
 */
export default [
  // app-extension
  'app-extension/src/helpers/laravel-echo.test.js',

  // componentes
  'ui/src/components/actions-menu/QasActionsMenu.test.js',
  'ui/src/components/actions/QasActions.test.js',
  'ui/src/components/alert/QasAlert.test.js',
  'ui/src/components/avatar/QasAvatar.test.js',
  'ui/src/components/badge/QasBadge.test.js',
  'ui/src/components/board-generator/QasBoardGenerator.test.js',
  'ui/src/components/box/QasBox.test.js',
  'ui/src/components/btn-dropdown/QasBtnDropdown.test.js',
  'ui/src/components/btn/QasBtn.test.js',
  'ui/src/components/card-image/QasCardImage.test.js',
  'ui/src/components/card/QasCard.test.js',
  'ui/src/components/checkbox/QasCheckbox.test.js',
  'ui/src/components/copy/QasCopy.test.js',
  'ui/src/components/date/QasDate.test.js',
  'ui/src/components/date-time-input/QasDateTimeInput.test.js',
  'ui/src/components/delete/QasDelete.test.js',
  'ui/src/components/dialog-file-preview/QasDialogFilePreview.test.js',
  'ui/src/components/dialog/QasDialog.test.js',
  'ui/src/components/empty-result-text/QasEmptyResultText.test.js',
  'ui/src/components/expansion-item/QasExpansionItem.test.js',
  'ui/src/components/field/QasField.test.js',
  'ui/src/components/filters/QasFilters.test.js',
  'ui/src/components/form-generator/QasFormGenerator.test.js',
  'ui/src/components/form-view/QasFormView.test.js',
  'ui/src/components/gallery-card/QasGalleryCard.test.js',
  'ui/src/components/gallery/QasGallery.test.js',
  'ui/src/components/grabbable/QasGrabbable.test.js',
  'ui/src/components/grid-generator/QasGridGenerator.test.js',
  'ui/src/components/grid-item/QasGridItem.test.js',
  'ui/src/components/header/QasHeader.test.js',
  'ui/src/components/infinite-scroll/QasInfiniteScroll.test.js',
  'ui/src/components/input/QasInput.test.js',
  'ui/src/components/label/QasLabel.test.js',
  'ui/src/components/lazy-loading-components/QasLazyLoadingComponents.test.js',
  'ui/src/components/list-items/QasListItems.test.js',
  'ui/src/components/list-view/QasListView.test.js',
  'ui/src/components/nested-fields/QasNestedFields.test.js',
  'ui/src/components/numeric-input/QasNumericInput.test.js',
  'ui/src/components/option-group/QasOptionGroup.test.js',
  'ui/src/components/page-header/QasPageHeader.test.js',
  'ui/src/components/pagination/QasPagination.test.js',
  'ui/src/components/password-input/QasPasswordInput.test.js',
  'ui/src/components/password-strength-checker/QasPasswordStrengthChecker.test.js',
  'ui/src/components/radio/QasRadio.test.js',
  'ui/src/components/reports-filters/QasReportsFilters.test.js',
  'ui/src/components/search-box/QasSearchBox.test.js',
  'ui/src/components/search-input/QasSearchInput.test.js',
  'ui/src/components/select-filter/QasSelectFilter.test.js',
  'ui/src/components/select-list-dialog/QasSelectListDialog.test.js',
  'ui/src/components/select-list/QasSelectList.test.js',
  'ui/src/components/select/QasSelect.lazy-loading.test.js',
  'ui/src/components/select/QasSelect.test.js',
  'ui/src/components/single-view/QasSingleView.test.js',
  'ui/src/components/sortable/QasSortable.test.js',
  'ui/src/components/status/QasStatus.test.js',
  'ui/src/components/stepper-form-view/QasStepperFormView.test.js',
  'ui/src/components/stepper/QasStepper.test.js',
  'ui/src/components/table-generator/QasTableGenerator.test.js',
  'ui/src/components/tabs-generator/QasTabsGenerator.test.js',
  'ui/src/components/text-truncate/QasTextTruncate.test.js',
  'ui/src/components/timeline/QasTimeline.test.js',
  'ui/src/components/tip/QasTip.test.js',
  'ui/src/components/toggle/QasToggle.test.js',
  'ui/src/components/toggle-visibility/QasToggleVisibility.test.js',
  'ui/src/components/tooltip/QasTooltip.test.js',
  'ui/src/components/transfer/QasTransfer.test.js',
  'ui/src/components/tree-generator/QasTreeGenerator.test.js',
  'ui/src/components/uploader/QasUploader.test.js',
  'ui/src/components/whatsapp-link/QasWhatsappLink.test.js',

  // composables
  'ui/src/composables/use-form.test.js',
  'ui/src/composables/use-overlay-navigation.test.js',
  'ui/src/composables/use-screen.test.js',

  // helpers
  'ui/src/helpers/camelize-fields-name.test.js',
  'ui/src/helpers/filter-list-by-handle.test.js',
  'ui/src/helpers/filter-object.test.js',
  'ui/src/helpers/filters.test.js',
  'ui/src/helpers/promise-handler.test.js',
  'ui/src/helpers/rules.test.js',

  // mixins
  'ui/src/mixins/form.test.js',

  // plugins
  'ui/src/plugins/notify-error/NotifyError.test.js',
  'ui/src/plugins/notify-success/NotifySuccess.test.js'
]
