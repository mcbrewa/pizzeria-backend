# API Patterns

## Validation split

| Layer | What it validates | On failure |
|---|---|---|
| Controller | HTTP request shape (Zod schema + `validateRequest()`) | Returns `400 Bad Request` |
| Service | Business rules (ownership, state, conflicts) | Throws custom error |

Never mix these. A service never returns HTTP responses. A controller never contains business rules.

## Controller pattern

```ts
class XxxController {
  constructor(private config: XxxControllerConfig) {}

  getById = async (req: Request, res: Response): Promise<void> => {
    try {
      // 1. Guard check — defense against missing auth context
      const userId = req.userId;
      const isNotAuthenticated = !userId;
      if (isNotAuthenticated) {
        res.status(401).json(createErrorResponse(ErrorCodes.UNAUTHORIZED, 'Authentication required'));
        return;
      }

      // 2. Input validation
      const idValidation = mongoIdSchema.safeParse(req.params.id);
      const isIdInvalid = !idValidation.success;
      if (isIdInvalid) {
        res.status(400).json(createErrorResponse(ErrorCodes.INVALID_ID, 'Invalid ID format'));
        return;
      }

      // 3. Delegate to service
      const result = await this.config.xxxService.getById(idValidation.data);

      // 4. Map to DTO and respond
      res.status(200).json(createSuccessResponse(toXxxDto(result)));
    } catch (error) {
      handleControllerError(error, res);
    }
  };
}
```

## Service pattern

```ts
class XxxService implements IXxxService {
  constructor(private config: XxxServiceConfig) {}

  async getById(id: string): Promise<XxxDocument> {
    const resource = await XxxModel.findOne({ _id: id, deletedAt: null });
    const isNotFound = !resource;
    if (isNotFound) { throw new NotFoundError('Resource not found'); }
    return resource;
  }
}
```

## Service design rules

**Max 3 dependencies per constructor.** More than 3 is a signal the service does too much.

```ts
// Good — 3 dependencies, one responsibility
type EmailVerificationServiceConfig = {
  userService: IUserService;
  verificationTokenService: IVerificationTokenService;
  emailService: IEmailService;
};

// Bad — 8 dependencies = service doing too much, split it
type AuthServiceConfig = {
  userService: IUserService;
  passwordService: IPasswordService;
  tokenService: ITokenService;
  authSessionService: IAuthSessionService;
  userRoleService: IUserRoleService;
  roleService: IRoleService;
  verificationTokenService: IVerificationTokenService;
  emailService: IEmailService;
};
```

**Orchestration service exception**: may have more dependencies only if it contains zero business logic — it only coordinates other services. Always name it clearly and document why.

**Split signals:**
| Symptom | Solution |
|---|---|
| Service handles >1 domain (e.g., auth + email + passwords) | Extract a service per domain |
| Many methods don't share the same dependencies | Methods belong in different services |
| Adding a new feature requires another dependency | Stop — refactor first |

## Error handling

Custom error classes: `NotFoundError`, `ConflictError`, `UnauthorizedError`, `ForbiddenError`, `ValidationError`

`handleControllerError()` maps these to HTTP status codes. Unknown errors → `500 Internal Server Error`.

```ts
// Responses
createSuccessResponse(data)                        // { success: true, data }
createErrorResponse(ErrorCodes.NOT_FOUND, 'msg')   // { success: false, code, message }
```

## DTOs and shared schemas

- **Shared DTOs**: `controllers/common/dtos.ts` — used across multiple controllers
- **Local DTOs**: controller's own `types.ts` — move to `common/dtos.ts` when reused
- **Shared Zod schemas**: `controllers/common/schemas.ts` — `mongoId`, `email`, `password`, `pagination`
- Never redefine common schemas; import from `common/schemas.ts`

## Auth and RBAC middleware

```ts
// On every protected route — validates JWT, sets req.userId + req.sessionId
requireAuth

// Permission check — slug-based RBAC
requirePermission('resource.action')   // e.g. 'users.read', 'roles.manage'
```

Always apply `requireAuth` before `requirePermission`.

## Query params

Use `z.coerce.number()` for numeric query params — automatically converts string → number:

```ts
const schema = z.object({
  page: z.coerce.number().min(1).default(1),
  limit: z.coerce.number().min(1).max(100).default(20),
});
```
