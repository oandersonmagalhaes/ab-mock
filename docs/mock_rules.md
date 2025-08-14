# Response Rules (MockRule) — Complete Guide

This document explains how Rules (multiple responses per route) work in your Mock.

## Condition syntax (whenJson)

The `whenJson` field is a JSON that defines conditions on 4 request domains:

- params: route parameters (e.g., :id)
- query: querystring
- headers: headers (case-insensitive comparisons)
- body: body (JSON, parsed form-data, or text)

## Supported operators

- Simple equality: "id": "123"
- $eq: { "$eq": "123" }
- $ne: { "$ne": "Bearer 123" }
- $in: { "$in": ["A", "B", "C"] }
- $regex: { "$regex": "^abc" } (JS RegExp)
- $exists: { "$exists": true } (tests for key presence)

Note: Headers are normalized to lowercase. Use authorization, not Authorization.

## Example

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
