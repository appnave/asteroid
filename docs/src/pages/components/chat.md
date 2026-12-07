---
title: QasChat
---

Página de chat com IA somente visual. Recebe conversas, mensagens, status e avisos por props, emite eventos para as ações do usuário e não faz requisições.

O chat segue o Design System do Asteroid e é construído sobre `QasBtn`, `QasInput`, `QasActionsMenu`, `QasDialog`, `QasDrawer`, `QasAlert`, `QasSkeleton` e `QasEmptyResultText`. O estilo (cor) `magic-ai` aparece no botão de nova conversa, no botão de enviar, no título da tela inicial e no "Pensando…".

<doc-api file="chat/QasChat" name="QasChat" />

:::info
- O componente ocupa 100% da altura do elemento pai, portanto o pai precisa ter uma altura definida.
- Cada item de `shortcuts` aceita `icon` (opcional), um nome de ícone exibido no atalho, por exemplo `{ icon: 'sym_r_insights', title, description, prompt }`.
- As mensagens seguem o formato `UIMessage` da AI SDK: `{ id, role, parts, metadata? }`.
- Parts renderizadas: `{ type: 'text', text }` (markdown seguro) e partes de ferramenta (`tool-<nome>` ou `dynamic-tool`). Parts de outros tipos são ignoradas.
- Estados da ferramenta: `output-available` mostra "Consulta concluída"; `output-error` e `output-denied` mostram "Não foi possível concluir a consulta"; qualquer outro estado (`input-streaming`, `input-available`...) mostra "Consultando…".
- Avisos na resposta vêm de `metadata.aborted === true` (interrompida) e de `metadata.finishReason` igual a `error` ou `length`.
- Com `status === 'error'`, o aviso de erro aparece na última mensagem: na resposta, ou abaixo da pergunta quando o erro veio antes de existir resposta.
- "Tentar novamente" aparece só na última mensagem, quando ela tem aviso de erro ou de interrupção, o `status` não é `submitted` nem `streaming` e o `notice` não é de bloqueio.
:::

## Convenções para quem usa o componente

O componente é somente visual: quem o usa controla `messages` e `status`. Para os avisos e o "Tentar novamente" funcionarem, siga estas convenções:

- **Envio**: ao receber `send`, anexe a mensagem do usuário em `messages` na hora (de forma otimista), antes da resposta do servidor.
- **Parar**: ao receber `stop`, interrompa a resposta e marque `metadata.aborted: true` na última mensagem do assistente. Se a pessoa parar durante `submitted` (antes de chegar qualquer resposta), anexe uma mensagem do assistente vazia com `metadata: { aborted: true }`, para o aviso de interrupção aparecer. Partes de ferramenta que ainda estavam rodando devem passar para `output-error`, senão continuam mostrando "Consultando…".
- **Motivo do fim**: envie o `finishReason` da resposta (`stop`, `length`, `error`...) em `metadata.finishReason` da mensagem do assistente, por exemplo com o `messageMetadata` da AI SDK.
- **Trocar de conversa**: ao receber `select-chat` ou `new-chat` com uma resposta em andamento, rode a mesma lógica de parar antes de trocar, para não deixar uma resposta rodando ou sem aviso.
- **Tentar novamente**: `retry` envia o `id` da última mensagem: a resposta com aviso (descarte-a e gere uma nova resposta para a mesma pergunta) ou a pergunta, quando o erro veio antes de existir resposta (mantenha a pergunta e gere a resposta).

## Uso

<doc-example file="QasChat/Basic" title="Básico" />
<doc-example file="QasChat/States" title="Estados" />
