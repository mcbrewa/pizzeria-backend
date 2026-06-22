# TypeScript Patterns

## Named boolean variables

Always extract `if` conditions into named variables with `is`/`has`/`can` prefix.

```ts
// Good
const isIdInvalid = !idValidation.success;
if (isIdInvalid) { return; }

const isNotOwner = resource.userId.toString() !== userId;
if (isNotOwner) { throw new ForbiddenError('Access denied'); }

// Bad — inline conditions hide intent
if (!idValidation.success) { return; }
if (resource.userId.toString() !== userId) { throw ...; }
```

## Type safety

- Never `any` — use the proper type or `unknown` with type narrowing
- Avoid `as` — prefer type guards, narrowing, generics
- Only exception for `as`: external APIs without types where narrowing is impossible
- Never non-null assertion `!` on values coming from middleware (`req.userId`, `req.sessionId`)

## Defense-in-depth (guard checks)

The controller defends itself — early return, never assumes middleware ran correctly:

```ts
const userId = req.userId;
const isNotAuthenticated = !userId;

if (isNotAuthenticated) {
  res.status(401).json(createErrorResponse(ErrorCodes.UNAUTHORIZED, 'Authentication required'));
  return;
}
// from here TypeScript knows: userId is string
```

## Naming conventions

| Element | Convention | Example |
|---|---|---|
| Controllers | PascalCase + Controller | `UserController` |
| Services | PascalCase + Service | `AuthSessionService` |
| Routers | PascalCase + Router | `UserRouter` |
| Zod schemas | camelCase + Schema | `createUserSchema` |
| DTO types | PascalCase + Dto | `UserDto` |
| Mappers | toXxxDto | `toUserDto` |
| Boolean variables | is/has/can prefix | `isIdInvalid`, `hasPermission` |

## General style rules

- Functions max ~50 lines
- No commented-out code
- No unused imports or variables
- Comments only when WHY is non-obvious: a hidden constraint, a subtle invariant, a bug workaround
- Never describe WHAT the code does — well-named identifiers already do that
