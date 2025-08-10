# Regras de Resposta (MockRule) — Guia Completo

Este documento explica como funcionam as Regras (múltiplas respostas por rota) no seu Mock.

## Sintaxe de condições (whenJson)

O campo `whenJson` é um JSON que define condições sobre 4 domínios da requisição:

- params: parâmetros de rota (ex.: :id)
- query: querystring
- headers: cabeçalhos (comparações case-insensitive)
- body: corpo (JSON, form-data parseado, ou texto)

## Operadores suportados

- Igualdade simples: "id": "123"
- $eq: { "$eq": "123" }
- $ne: { "$ne": "Bearer 123" }
- $in: { "$in": ["A", "B", "C"] }
- $regex: { "$regex": "^abc" } (JS RegExp)
- $exists: { "$exists": true } (testa presença da chave)

Observação: Headers são normalizados para minúsculas. Use authorization, não Authorization.

## Exemplo

```json
{
  "headers": {
    "authorization": { "$ne": "Bearer 123" }
  },
  "params": {
    "id": { "$regex": "^[0-9]+$" }
  }
}
```
