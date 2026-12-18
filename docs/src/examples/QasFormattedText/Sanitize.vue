<template>
  <div class="container q-py-lg">
    <div class="q-col-gutter-md row">
      <div class="col-12 col-md-6">
        <div class="q-mb-sm text-grey-10 text-subtitle2">HTML recebido</div>

        <qas-box>
          <qas-formatted-text :html="sourceHtml" typography="caption" />
        </qas-box>
      </div>

      <div class="col-12 col-md-6">
        <div class="q-mb-sm text-grey-10 text-subtitle2">Resultado</div>

        <qas-box>
          <qas-formatted-text :html="html" />
        </qas-box>
      </div>
    </div>
  </div>
</template>

<script setup>
const html = `<h1 style="font-size: 48px; color: red">Título enorme com estilo inline</h1>
<p class="classe-do-back" onclick="alert('xss')">Parágrafo com classe e evento de clique.</p>
<style>p { color: red; }</style>
<iframe src="https://exemplo.com"></iframe>
<p><font color="blue">Tag desconhecida: o conteúdo é mantido.</font></p>
<p><a href="javascript:alert('xss')">Link com javascript:</a> e <a href="https://nave.com.br">link externo</a>.</p>
<table>
  <thead><tr><th>Campo</th><th>Variável</th></tr></thead>
  <tbody>
    <tr><td>User ID</td><td><code>USER_ID_DOCUSIGN</code></td></tr>
    <tr><td>API Account ID</td><td><code>ACCOUNT_ID_DOCUSIGN</code></td></tr>
  </tbody>
</table>`

// exibe o HTML recebido como código, escapando as tags
const sourceHtml = `<pre>${html.replaceAll('&', '&amp;').replaceAll('<', '&lt;')}</pre>`
</script>
