# AI Collaboration & Git Workflow

## AI interaction rules

- **Always ask before implementing** — never write or edit code without confirmation
- Always ask before large refactors
- Never add functionality outside the spec — minimal changes to complete the task
- Never delete files without confirmation
- Don't touch unrelated code while working on something else
- Non-obvious technical decisions get a short explanation of why

## Feature workflow

1. **Document** — describe the feature in `context/current-feature.md` before starting
2. **Confirm** — agree on the approach with the developer
3. **Implement** — follow the spec and project patterns
4. **Verify** — `npm run build` (TypeScript check) + manual logic review
5. **Provide git commands** — ready to paste, never auto-commit
6. **Archive** — after completion copy the spec to `context/features/[name].md`
7. **Reset** — restore `current-feature.md` to empty template

## Fix / hotfix workflow

1. Identify root cause — never work around the problem
2. Minimal change — only what's necessary
3. `npm run build` → provide git commands

## Git conventions

```bash
# Stage specific files — never git add .
git add src/file1.ts src/file2.ts

# Commit message
git commit -m "feat: short description of WHAT and WHY"
```

| Prefix | When |
|---|---|
| `feat:` | new functionality |
| `fix:` | bug fix |
| `refactor:` | change without behavior change |
| `chore:` | config, dependencies, tooling |
| `docs:` | documentation only |

Rules:
- Commit messages in English
- One commit = one logical change
- Never auto-commit without asking
- Push only on explicit request

## Code review checklist

| Area | Questions |
|---|---|
| Security | Auth guard? Permission guard? Input validated? |
| Pattern consistency | Named booleans? toDto mapper? handleControllerError? |
| Logic | Edge cases covered? Soft delete filtered? Ownership checked? |
| Performance | N+1 queries? Aggregation where needed? |
| Types | No `any`? No `as`? Narrowing instead of assertion? |

## Implementation priorities

1. **Correctness** — feature works according to spec
2. **Security** — auth, validation, type safety
3. **Consistency** — patterns match the rest of the project
4. **Performance** — optimize only when necessary
