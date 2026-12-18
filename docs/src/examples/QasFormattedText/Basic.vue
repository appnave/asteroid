<template>
  <div class="container q-py-lg">
    <qas-box>
      <qas-formatted-text :html="html" />
    </qas-box>
  </div>
</template>

<script setup>
const html = `
  <div style="font-size: 0.875rem; line-height: 1.4;">
<h3 style="font-size: 1rem; margin: 0 0 6px;">Configuração da DocuSign</h3>

  <p>Use o <a href="https://appdemo.docusign.com/" target="_blank" rel="noopener noreferrer" style="color: inherit; text-decoration: underline dotted;">ambiente de desenvolvimento</a> para testes ou o <a href="https://app.docusign.com/auth" target="_blank" rel="noopener noreferrer" style="color: inherit; text-decoration: underline dotted;">ambiente de produção</a> para envios reais.</p>

  <p><strong>1. Dados da conta</strong><br>
  Em Admin → Aplicativos e chaves (Apps and Keys) → My Account Information, copie:</p>
<ul>
<li>User ID → <code>USER_ID_DOCUSIGN</code></li>
<li>API Account ID → <code>ACCOUNT_ID_DOCUSIGN</code></li>
<li>Account Base URI → <code>URL_DOCUSIGN</code></li>
</ul>
<p>Em <code>URL_AUTH_DOCUSIGN</code>, use <code>https://account-d.docusign.com</code> para desenvolvimento ou <code>https://account.docusign.com</code> para produção.</p>

  <p><strong>2. Aplicativo</strong><br>
  Em Apps and Keys, clique em <strong>Add App / Integration Key</strong> para cadastrar o aplicativo no ambiente de desenvolvimento. Se já existir, localize-o na lista. Em produção, use um aplicativo com Go-Live concluído.</p>
<ul>
<li>Copie a Integration Key da linha do aplicativo → <code>INTEGRATION_KEY_DOCUSIGN</code>.</li>
<li>Em Actions → Edit → Service Integration → Generate RSA, copie a chave privada → <code>PRIVATE_KEY_DOCUSIGN</code>.</li>
<li>Em Additional Settings → Add URI, cole a URL de retorno exibida no Nave e salve na DocuSign.</li>
</ul>

  <p><strong>3. Chave HMAC</strong><br>
  Em Connect, abra a aba <strong>Connect Keys</strong> e clique em <strong>Add Secret Key</strong>. Copie a chave → <code>HMAC_DOCUSIGN</code>.</p>

  <p><strong>4. Salve e teste no Nave</strong></p>
<ul>
<li>Se for usar WhatsApp, marque Sim em <code>ACCEPTS_WHATSAPP_DOCUSIGN</code>.</li>
<li>Se usar verificação de identidade, copie o Workflow ID para <code>IDV_WORKFLOW_ID_DOCUSIGN</code>.</li>
</ul>
<p><strong>Salve antes de abrir o link de consentimento ou testar.</strong> Autorize com o usuário de <code>USER_ID_DOCUSIGN</code>, teste a conexão e ative a integração.</p>

  <h3 style="font-size: 1rem; margin: 12px 0 6px;">Posição das assinaturas</h3>
<p>No Nave, cadastre a Tag de código <strong>List Signers</strong> (<code>list_signers</code>) com este conteúdo:</p>
<pre style="white-space: pre-wrap; overflow-wrap: anywhere;"><code>{{#each all_signers}}
{{{anchor}}}_______________________
{{#if name}}{{name}}{{else}}{{type}}{{/if}}
{{/each}}</code></pre>
<p>Insira a tag no ponto do template em que as assinaturas devem aparecer.</p>
</div>
tem menu de contexto
`
</script>
