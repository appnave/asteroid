# QasInteractions — Design

Data: 2026-12-02

## Intenção

Componente genérico para **interações entre usuários sobre um registro** (responder uma ocorrência, mover status, adicionar nota interna etc.). Primeiro consumidor: produto **Relacionamento**. Deve ser reutilizável por outros produtos sem alterações no componente — por isso é dirigido por props e por um contrato de API padrão.

Sem tempo real por enquanto (sem websocket): a lista é atualizada após cada envio.

## Objetivos

- Timeline de interações (mais antiga no topo, mais recente embaixo) com infinite scroll carregando as mais antigas ao rolar **para cima**.
- Três layouts de item: **recebida**, **enviada** e **nota interna**.
- Anexos dos itens podem ser **visualizados** e **baixados**.
- Formulário sempre visível abaixo da timeline, desabilitável por prop.
- Campos do formulário vindos por prop; **anexar arquivo** sempre presente.
- Abas "Responder ao cliente" e "Nota interna" por padrão, customizáveis, com **"Nota interna" sempre presente**. A aba ativa mostra uma descrição à direita.
- Doc funcional (lista e envio mockados) para testar.

## Não-objetivos

- Websocket / atualização em tempo real.
- Editar ou excluir interações.
- **Excluir anexos** (apenas visualizar e baixar — decisão confirmada).

## Anti-objetivos

- Quebrar quem já usa `QasInfiniteScroll` (a mudança nele é aditiva, desligada por padrão).
- Cada produto precisar reimplementar requisições (por isso o componente faz as chamadas).

## Abordagens consideradas

### Responsabilidade pelas requisições
- **A) Componente faz tudo por URL** (padrão `QasFormView`/`QasDelete`) — **escolhida**. Plug-and-play entre produtos; exige contrato de API comum. Ganchos (`before-submit`, eventos de sucesso/erro) para quem precisar interceptar.
- B) Componente só lista e emite eventos para o produto enviar — descartada: cada produto repetiria código.

### Scroll invertido (carregar mais antigas ao rolar para cima)
- **1) Nova prop `reverse` no `QasInfiniteScroll`** — **escolhida**. Repassa `reverse` ao `QInfiniteScroll` (que já mantém a posição do scroll ao inserir no topo); cada nova página (que vem da mais recente para a mais antiga) é invertida e inserida no início da lista, então o model já fica em ordem de exibição. Aditiva, beneficia outros produtos.
- 2) Scroll próprio dentro do `QasInteractions` — descartada: duplica lógica de offset/limit/loading.
- 3) `column-reverse` via CSS — descartada: comportamento instável entre navegadores e detecção de "fim" confusa.

## Layout (dos prints do Figma — DS Asteroid, node 10848-1109)

```
┌ Interações da equipe ───────────────────────────────────────────────┐
│ (👤) Autor  enviou uma mensagem pelo app            09/11/2021 · 09:42 │ ▲
│  │   ┌ caixa cinza ──────────────────────────────────────────────┐    │ │ scroll
│  │   └───────────────────────────────────────────────────────────┘    │ │ (max-height)
│ (💬) Autor  respondeu ao cliente [Em aberto]        09/11/2021 · 10:15 │ │
│  │   ┌ caixa branca c/ borda ────────────────────────────────────┐    │ │
│  │   │ mensagem (preserva quebras de linha)                      │    │ │
│  │   │ Anexos                                                    │    │ │
│  │   │ [foto-sala-01.jpg ⋮] [foto-sala-02.jpg ⋮]  ⋮ → Visualizar/Baixar│
│  │   └───────────────────────────────────────────────────────────┘    │ │
│ (🔒) Autor  adicionou uma nota interna [Em aberto]  16/11/2021 · 17:08 │ │
│      ┌ caixa amarela c/ borda amarela ───────────────────────────┐    │ ▼
│      │ 🔒 Nota interna · só a equipe vê                          │    │
├──────────────────────────────────────────────────────────────────────┤
│ ┌[💬 Responder ao cliente][🔒 Nota interna]┐   👁 Visível para o usuário no app │
│ Status da ocorrência ▾          (campo vindo por prop, meia largura)  │
│ Escreva uma resposta para o cliente...   (campo vindo por prop)      │
│                                                              0 / 200 │
│ [arquivos selecionados (uploader)]                                  │
│ 📎 Anexar arquivo                              [Adicionar interação] │
└──────────────────────────────────────────────────────────────────────┘
```

Item da timeline por tipo:

| Tipo | Ícone (círculo) | Texto da ação padrão | Caixa |
|---|---|---|---|
| `received` | pessoa, fundo cinza | "enviou uma mensagem pelo app" | fundo cinza, sem borda |
| `sent` | chat, fundo azul-claro | "respondeu ao cliente" | branca com borda cinza |
| `internal_note` | cadeado, fundo/borda amarelos | "adicionou uma nota interna" | amarela com borda amarela + cabeçalho "🔒 Nota interna · só a equipe vê" |

Cabeçalho do item: **nome do autor** (negrito) + texto da ação (cinza) + `QasBadge` de status (se houver) + data/hora à direita (`dd/MM/yyyy · HH:mm`).

Abas: estilo segmentado (contorno em volta do grupo, aba ativa com fundo azul-claro e texto primary, ícone à esquerda). Estado desabilitado em cinza. O `QasTabsGenerator` usa estilo sublinhado, então será um componente privado.

Descrição da aba ativa (à direita): "👁 Visível para o usuário no app" (responder) / "🔒 Não visível para o usuário" (nota interna).

Estados do form: normal, erro (campos em vermelho com "Campo obrigatório." vindos da API) e desabilitado (tudo cinza, botão cinza).

## Contrato de API

`url` única, REST:

**GET `url`** — params `offset`, `limit` (+ `params` da prop). Ordenação **da mais recente para a mais antiga**.
```json
{
  "count": 50,
  "results": [
    {
      "uuid": "…",
      "type": "received | sent | internal_note | <tipo customizado>",
      "author": { "name": "Theo" },
      "action_label": "opcional — sobrescreve o texto da ação",
      "status": { "label": "Em aberto", "color": "…" },
      "message": "texto com\nquebras de linha",
      "attachments": [{ "name": "foto-sala-01.jpg", "url": "https://…" }],
      "created_at": "2021-11-09T10:15:00Z"
    }
  ]
}
```
`status` e `attachments` são opcionais.

**POST `url`** — payload:
```json
{ "type": "<value da aba ativa>", "...campos do form": "…", "attachments": [{ "name": "foto.jpg", "url": "<url>", "format": "image/jpeg" }] }
```
Erro de validação (padrão Asteroid, mesmo formato tratado pelo `QasFormView`) preenche os erros dos campos.

## Componentes e responsabilidades

Novo diretório `ui/src/components/interactions/`:

- **`QasInteractions.vue`** — orquestra: `QasBox` + `QasHeader` (título), lista e form; faz o POST; após sucesso, reseta o form (mantém a aba), limpa anexos, recarrega a lista (`refresh`) e rola até o fim.
- **`private/PvInteractionsList.vue`** — `QasInfiniteScroll` com `reverse` + `max-height` (o model já vem em ordem de exibição); abre rolado até o fim; renderiza `PvInteractionsItem`.
- **`private/PvInteractionsItem.vue`** — layout por tipo (tabela acima), mensagem com `white-space: pre-line`, `QasBadge` de status, anexos.
- **`private/PvInteractionsAttachment.vue`** — card com nome do arquivo + `QasActionsMenu` (Visualizar → `QasDialogFilePreview`; Baixar).
- **`private/PvInteractionsForm.vue`** — abas + descrição, `QasFormGenerator` com os campos da prop, anexos (`QasUploader` sem header/gallery card, disparado pelo botão "Anexar arquivo", arquivos exibidos pela listagem nativa do uploader, com progresso e remoção), botão "Adicionar interação" (`QasBtn`, desabilitado durante upload/envio).
- **`private/PvInteractionsTabs.vue`** — abas segmentadas.
- **`QasInteractions.yml`** — API da doc.

Registro em `ui/src/asteroid.js` (e onde mais os componentes são listados, ex.: `docs/components.d.ts`).

Alteração em **`QasInfiniteScroll`**: nova prop `reverse` (Boolean, default `false`) — repassa ao `QInfiniteScroll` e, quando ativa, insere cada página nova no **início** do model. Documentar no `.yml` e no `.md`.

## Props do QasInteractions (proposta)

| Prop | Tipo | Default | Descrição |
|---|---|---|---|
| `url` | String (obrigatória) | — | GET da lista e POST de criação |
| `entity` | String (obrigatória) | — | Repassada ao `QasUploader` (`/upload-credentials/`) |
| `fields` | Object | `{}` | Campos do form (formato Asteroid) |
| `fields-props` | Object | `{}` | Repassado ao `QasFormGenerator` |
| `form-generator-props` | Object | `{}` | Repassado ao `QasFormGenerator` |
| `tabs` | Array | as duas padrão | `{ value, label, icon, description, descriptionIcon, fieldsProps? }` |
| `tab` (v-model) | String | `'sent'` | Aba ativa |
| `disable` | Boolean | `false` | Desabilita abas, campos, anexar e botão |
| `header-props` | Object | `{ label: 'Interações' }` | Repassado ao `QasHeader` |
| `action-labels` | Object | textos padrão | Sobrescreve o texto da ação por tipo |
| `max-height` | String | `'500px'` | Altura máxima da área da timeline |
| `limit-per-page` | Number | 12 | Repassado ao `QasInfiniteScroll` |
| `params` | Object | `{}` | Params extras do GET |
| `uploader-props` | Object | `{}` | Repassado ao `QasUploader` |
| `before-submit` | Function | — | Mesmo padrão do `QasFormView` (`{ payload, resolve }`) |
| `submit-button-label` | String | `'Adicionar interação'` | — |

Eventos: `submit-success`, `submit-error`, `fetch-success`, `fetch-error`, `update:tab`.
Expose: `refresh()`.

## Regras

- **Nota interna obrigatória:** se `tabs` customizadas não incluírem `value: 'internal_note'`, o componente adiciona a aba padrão de nota interna ao final.
- Os `value` das abas padrão são iguais aos tipos da lista (`sent`, `internal_note`), então o `type` enviado no POST casa com o `type` que volta no GET.
- Tipo de item desconhecido (aba customizada) usa o layout de `sent`, com o texto vindo de `action_label` ou de `action-labels`.
- `fieldsProps` de uma aba é mesclado com `fields-props` da prop enquanto aquela aba está ativa (ex.: placeholder diferente para nota interna).
- "Visualizar" aparece só para anexos que o `QasDialogFilePreview` suporta (imagem/PDF); demais têm apenas "Baixar".

## Doc

- `docs/src/pages/components/interactions.md` com `<doc-api>` + contrato de API + exemplos; entrada em `docs/src/assets/menu.js`.
- Exemplos em `docs/src/examples/QasInteractions/`: **Básico funcional** (axios falso via `provide('axios', …)` com lista em memória — GET paginado e POST que adiciona item), **Desabilitado**, **Abas customizadas**.
- Exemplo novo de `reverse` em `docs/src/examples/QasInfiniteScroll/`.

## Decisões deixadas para quem implementar (marcadas como chamadas minhas)

- Nomes exatos de ícones (`sym_r_*`) e tokens de cor que mais se aproximam do Figma.
- Mock de upload na doc: se for viável interceptar `/upload-credentials/` no exemplo, fazer; caso contrário, documentar que o anexar precisa de backend real.
- O componente usa `inject('axios')` (como o `QasInfiniteScroll`), para o mock da doc funcionar via `provide`.
- Testes com Vitest no mesmo padrão de `QasStatus.test.js`/`QasAlert.test.js`, cobrindo: regra da nota interna obrigatória, mapeamento tipo → layout e `reverse` do `QasInfiniteScroll`.
