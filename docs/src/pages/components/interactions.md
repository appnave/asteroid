---
title: QasInteractions
---

Componente de interações entre usuários (ex. responder uma ocorrência, movimentar status, adicionar nota interna). Exibe uma timeline com infinite scroll invertido (mais recente embaixo, carrega as mais antigas ao rolar para cima) e um formulário sempre visível abaixo dela.

O próprio componente faz as requisições na `url`: `GET` para a listagem e `POST` para criar uma nova interação. Após criar com sucesso, a listagem é recarregada e rola até a mais recente.

<doc-api file="interactions/QasInteractions" name="QasInteractions" />

:::info
**GET** (`url`, com os parâmetros `offset` e `limit`): a API deve retornar as interações **da mais recente para a mais antiga**.

```json
{
  "count": 50,
  "results": [
    {
      "uuid": "…",
      "type": "received | sent | internal_note | <tipo customizado>",
      "author": { "name": "Theo" },
      "action_label": "opcional, sobrescreve o texto da ação",
      "status": { "label": "Em aberto", "color": "light-blue-2" },
      "message": "texto com\nquebras de linha",
      "attachments": [{ "name": "foto-sala-01.jpg", "url": "https://…" }],
      "created_at": "2021-11-09T10:15:00Z"
    }
  ]
}
```

`status` e `attachments` são opcionais. Tipos desconhecidos (abas customizadas) usam o layout de `sent`.

**POST** (`url`): o `type` é o valor da aba ativa e os anexos são enviados como objetos.

```json
{
  "type": "sent",
  "status": "open",
  "message": "…",
  "attachments": [{ "name": "foto.jpg", "url": "https://…", "format": "image/jpeg" }]
}
```

Erros de validação seguem o padrão do `QasFormView` (`errors` por campo).
:::

:::warning
Nos exemplos abaixo a listagem e o envio usam uma API falsa. O upload de anexos depende da API real do `/upload-credentials/`, então não funciona nesta documentação.
:::

## Uso

<doc-example file="QasInteractions/Basic" title="Básico" />

<doc-example file="QasInteractions/CustomTabs" title="Abas customizadas" />

<doc-example file="QasInteractions/Disabled" title="Desabilitado" />

<doc-example file="QasInteractions/WithError" title="Com erro no envio" />

<doc-example file="QasInteractions/Empty" title="Sem interações" />
