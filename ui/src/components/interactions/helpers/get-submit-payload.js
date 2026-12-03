/**
 * Monta o payload do POST de uma nova interação.
 * O "type" (valor da aba ativa) prevalece sobre um campo de mesmo nome.
 *
 * @param {Object} options
 * @param {string} options.type valor da aba ativa.
 * @param {Object} options.values valores dos campos do formulário.
 * @param {Array} options.attachments anexos ({ name, url, format }).
 * @returns {Object}
 */
export default function getSubmitPayload ({ type, values = {}, attachments = [] }) {
  return {
    ...values,
    type,
    attachments
  }
}
