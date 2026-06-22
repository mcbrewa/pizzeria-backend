# Architecture Patterns

## Request flow

```
Request → Router → Middleware → Controller → Service → Database
```

Each layer has a single responsibility. No skipping layers.

## Layered Composition Root (manual DI)

DI is wired manually in a `config/container/` directory, split by layer:

```
config/container/
  services.ts     — instantiate all services
  controllers.ts  — instantiate controllers, inject services
  middleware.ts   — instantiate middleware, inject services
  routers.ts      — instantiate routers, inject controllers + middleware
  index.ts        — re-export routers + middleware
```

`app.ts` imports **only** from `config/container` — never instantiates anything itself.

`dotenv` must load before the container: `import 'dotenv/config'` as the very first import in `server.ts`.

## Layer responsibilities

| Layer | Class | Responsibility |
|---|---|---|
| Router | `XxxRouter implements IXxxRouter` | Route mounting, middleware chain, `getRouter()` |
| Controller | `XxxController` | HTTP validation, guard checks, DTO mapping |
| Service | `XxxService implements IXxxService` | Business logic, DB queries, custom errors |

## Router pattern (class-based)

```ts
type XxxRouterConfig = {
  xxxController: IXxxController;
  requireAuth: RequestHandler;
  requirePermission: (slug: string) => RequestHandler;
};

class XxxRouter implements IXxxRouter {
  private router = Router();

  constructor(private config: XxxRouterConfig) {
    this.setupRoutes();
  }

  private setupRoutes(): void {
    const { xxxController, requireAuth, requirePermission } = this.config;
    this.router.get('/resource', requireAuth, requirePermission('resource.read'), xxxController.getAll);
  }

  getRouter(): Router {
    return this.router;
  }
}
```

## Middleware factory pattern

Middleware receives its dependencies via a factory function, not via imports:

```ts
// Factory — dependency-injected
export function createRequireAuth(config: { authService: IAuthService }): RequestHandler {
  return async (req, res, next) => { ... };
}

// Usage in container
const requireAuth = createRequireAuth({ authService });
```

## File structure

### Controller
```
controllers/
  ControllerName/
    index.ts    — controller class (arrow function methods)
    types.ts    — config type, DTO types, mappers (toXxxDto)
    schemas.ts  — Zod schemas
```

### Service
```
services/
  ServiceName/
    index.ts    — implementation class
    types.ts    — IXxxService interface + config type + input/output types
```

### Router
```
routes/
  XxxRoutes/
    index.ts    — router class
    types.ts    — config type, IXxxRouter interface
```

## Database patterns

- **Soft deletes**: `deletedAt: Date | null` on documents, always filter `{ deletedAt: null }` in queries
- **TTL indexes**: for time-limited documents (sessions, tokens) — set `expiresAt` + TTL index on that field
- **Aggregation over N+1**: use MongoDB aggregation pipelines instead of multiple sequential queries when joining across collections

## Route ordering rule

Static routes must be declared **before** param routes — otherwise Express treats the static segment as a parameter value:

```ts
// Good
router.get('/active-sessions', ...);  // static first
router.get('/:id', ...);              // param after

// Bad — Express reads 'active-sessions' as :id value
router.get('/:id', ...);
router.get('/active-sessions', ...);
```
