# Regras de Template

Este documento explica como funcionam as Regras (múltiplas respostas por rota) no seu Mock.

## Template

Você pode usar variáveis no bodyTemplate:

- `{{params.id}}`
- `{{json query}}` (helper que serializa em JSON)
- `{{now}}` (ISO datetime atual)
- `{{request.method}}`
- `{{json request.headers}}`
- `{{json body}}`

## Exemplo

```json
{
  "id": "{{params.id}}",
  "receivedAt": "{{now}}",
  "auth": "{{request.headers.authorization}}"
}
```
