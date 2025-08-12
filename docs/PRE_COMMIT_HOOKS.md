# Sistema de Hooks de Pré-commit

Este projeto utiliza **Husky** e **lint-staged** para garantir a qualidade do código antes de cada commit.

## Configuração

### Ferramentas Instaladas

- **ESLint**: Linting para JavaScript/TypeScript
- **Prettier**: Formatação de código
- **Husky**: Hooks do Git
- **lint-staged**: Executa comandos apenas em arquivos staged

### Scripts Disponíveis

```bash
# Executar lint em todo o projeto
pnpm lint

# Verificar lint sem corrigir
pnpm lint:check

# Formatar todo o projeto
pnpm format

# Verificar formatação sem corrigir
pnpm format:check
```

## Como Funciona

### Hook de Pré-commit

Sempre que você executa `git commit`, o seguinte processo acontece automaticamente:

1. **lint-staged** executa nos arquivos modificados:
   - **ESLint** corrige problemas de código automaticamente
   - **Prettier** formata o código
2. **Testes** são executados para garantir que nada foi quebrado

3. Se tudo passar, o commit é aceito. Caso contrário, é rejeitado.

### Arquivos Configurados

#### `eslint.config.mjs`

- Configuração do ESLint com TypeScript
- Regras para React Hooks
- Integração com Prettier

#### `.prettierrc.json`

- Configuração de formatação
- Estilo: single quotes, semicolons, etc.

#### `.husky/pre-commit`

- Hook que executa antes de cada commit
- Roda lint-staged e testes

#### `package.json` - lint-staged

```json
{
  "lint-staged": {
    "*.{ts,tsx,js,jsx}": ["eslint --fix", "prettier --write"],
    "*.{json,md,css}": ["prettier --write"]
  }
}
```

## Troubleshooting

### Bypass do Hook (Use com cuidado!)

```bash
git commit --no-verify -m "commit message"
```

### Executar Manualmente

```bash
# Executar lint-staged manualmente
pnpm lint-staged

# Formatar arquivo específico
npx prettier --write arquivo.ts

# Lint arquivo específico
npx eslint arquivo.ts --fix
```

### Erros Comuns

1. **Erro de lint**: Corrija os problemas apontados pelo ESLint
2. **Erro de formatação**: Execute `pnpm format` para corrigir
3. **Teste falhando**: Corrija os testes antes de fazer commit

## Personalização

Para ajustar as regras de lint, edite o arquivo `eslint.config.mjs`.
Para ajustar a formatação, edite o arquivo `.prettierrc.json`.
