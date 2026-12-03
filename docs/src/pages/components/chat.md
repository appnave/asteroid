---
title: QasChat
---

Página de chat com IA somente visual. Recebe conversas, mensagens, status e avisos por props, emite eventos para as ações do usuário e não faz requisições.

<doc-api file="chat/QasChat" name="QasChat" />

:::info
- O componente ocupa 100% da altura do elemento pai, portanto o pai precisa ter uma altura definida.
- As mensagens seguem o formato `UIMessage` da AI SDK: `{ id, role, parts, metadata? }`.
- Parts renderizadas: `{ type: 'text', text }` (markdown seguro) e partes de ferramenta (`tool-<nome>` ou `dynamic-tool`) com os estados `input-available` (rodando), `output-available` (concluída) e `output-error`.
- Avisos na resposta vêm de `metadata.aborted === true` e de `metadata.finishReason` igual a `error` ou `length`.
:::

## Uso

<doc-example file="QasChat/Basic" title="Básico" />
<doc-example file="QasChat/States" title="Estados" />
