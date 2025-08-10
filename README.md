# Mockoon-like em Next.js (MVP)

Admin de mocks com tema dark, edição em tempo real (SSE), Monaco Editor, Prisma + SQLite, e engine de mock com templates Handlebars.

## Stack

- Next.js 14 (App Router) + TypeScript
- Prisma + SQLite (troque para Postgres quando quiser)
- Tailwind (dark)
- SSE para realtime (pronto para trocar por Redis Pub/Sub)

## Screenshots

> Ajuste os nomes dos arquivos se diferirem. Todos os paths são relativos a este README.

![Dashboard inicial](docs/images/dashboard.png)  
Tela principal listando mocks e botão rápido para adicionar Novo mock.

![Criar novo mock](docs/images/many-rules.png)  
Você pode criar várias regras para uma rota, incluindo cenários de lentidão e falha e habilitar/desabilitar facilmente.

### Steps

Você definirá regras específicas que sejam importantes, como autorização, identificadores e etc.

![Várias regras](docs/images/step-1-complex-rules.png)

Vai definir o que deve retornar caso aquela regra seja atendida.

![Retornos](docs/images/step-2-return.png)

Com a regra definida será gerado um cURL para testar aquele cenário específico.

![cURL](docs/images/ste-2-tab-curl.png)

- Monaco Editor com estado persistente (Zustand)

## Setup rápido

```bash
pnpm i
pnpm prisma:push
pnpm seed           # cria Workspace Default e envs: dev/staging/prod
pnpm dev            # http://localhost:3000
```

> Se usar npm/yarn, ajuste os comandos.

## Como usar

1. Abra o dashboard em `/`.
2. Selecione o env (dev/staging/prod).
3. Clique em **Novo mock** e edite método, path, status, headers (JSON) e body (Handlebars).
4. Use **Ctrl/Cmd+S** dentro do editor para salvar.
5. Teste chamando: `GET /mock/hello?env=dev` (ou o path criado).

## Templates Handlebars

- `{{params.id}}` — parâmetros de rota (ex.: `/users/:id`).
- `{{now}}` — ISO datetime atual.
- `{{json query}}` — serializa o objeto `query` (querystring).
- Contexto disponível:
  ```json
  {
    "params": { "id": "42" },
    "query": { "foo": "bar" },
    "now": "2025-08-09T00:00:00.000Z",
    "request": { "headers": { ... }, "method": "GET" },
    "body": { ... } // json, form-data parseado, ou texto
  }
  ```
  ```json
  {
    "params": { "id": "42" },
    "query": { "foo": "bar" },
    "now": "2025-08-09T00:00:00.000Z",
    "request": { "headers": { ... }, "method": "GET" },
    "body": { ... } // json, form-data parseado, ou texto
  }
  ```

## Observações de concorrência

- Updates usam ETag/If-Match com um campo `version` inteiro.
- Em caso de 409 (conflito), o front recarrega os dados.

## Escala horizontal

- Substitua o `lib/events.ts` por um adaptador Redis Pub/Sub.
- SSE permanece igual para os clients.

## Tailwind

- Já configurado com dark mode por classe em `<html class="dark">`.

## Mudar para Postgres

- Em `prisma/schema.prisma`, troque o datasource para `provider = "postgresql"` e ajuste `DATABASE_URL` no `.env`.
- Rode `pnpm prisma:push`.

## Licença

MIT (exemplo educacional/MVP).
