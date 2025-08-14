# Pre-commit Hooks System

This project uses **Husky** and **lint-staged** to ensure code quality before each commit.

## Configuration

### Installed Tools

- **ESLint**: Linting for JavaScript/TypeScript
- **Prettier**: Code formatting
- **Husky**: Git hooks
- **lint-staged**: Runs commands only on staged files

### Available Scripts

```bash
# Run lint on entire project
pnpm lint

# Check lint without fixing
pnpm lint:check

# Format entire project
pnpm format

# Check formatting without fixing
pnpm format:check
```

## How It Works

### Pre-commit Hook

Whenever you run `git commit`, the following process happens automatically:

1. **lint-staged** runs on modified files:
   - **ESLint** fixes code issues automatically
   - **Prettier** formats the code
2. **Tests** are run to ensure nothing is broken

3. If everything passes, the commit is accepted. Otherwise, it's rejected.

### Configured Files

#### `eslint.config.mjs`

- ESLint configuration with TypeScript
- Rules for React Hooks
- Integration with Prettier

#### `.prettierrc.json`

- Formatting configuration
- Style: single quotes, semicolons, etc.

#### `.husky/pre-commit`

- Hook that runs before each commit
- Runs lint-staged and tests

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

### Bypass Hook (Use with caution!)

```bash
git commit --no-verify -m "commit message"
```

### Run Manually

```bash
# Run lint-staged manually
pnpm lint-staged

# Format specific file
npx prettier --write file.ts

# Lint specific file
npx eslint file.ts --fix
```

### Common Errors

1. **Lint error**: Fix the issues pointed out by ESLint
2. **Formatting error**: Run `pnpm format` to fix
3. **Test failing**: Fix the tests before committing

## Customization

To adjust lint rules, edit the `eslint.config.mjs` file.
To adjust formatting, edit the `.prettierrc.json` file.
