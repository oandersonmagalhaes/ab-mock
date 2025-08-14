# Template Rules

This document explains how Rules (multiple responses per route) work in your Mock.

## Template

You can use variables in bodyTemplate:

- `{{params.id}}`
- `{{json query}}` (helper that serializes to JSON)
- `{{now}}` (current ISO datetime)
- `{{request.method}}`
- `{{json request.headers}}`
- `{{json body}}`

## Example

```json
{
  "id": "{{params.id}}",
  "receivedAt": "{{now}}",
  "auth": "{{request.headers.authorization}}"
}
```
