# Tech Stack

## Backend

| Technology | Version | Role |
|---|---|---|
| Node.js + TypeScript | TS 5.9 | Runtime + static typing |
| Express | 5 | HTTP framework |
| Mongoose | 9 | MongoDB ODM |
| Zod | 4 | Schema validation |
| JWT | — | Access token (in-memory) + refresh token (httpOnly cookie) |
| bcryptjs | — | Password hashing |
| Nodemailer | — | Email delivery via SMTP |

## Frontend (separate repo)

| Technology | Version | Role |
|---|---|---|
| React | 19 | UI library |
| TanStack Start | — | SSR framework (SSR on first load, SPA navigation) |
| TanStack Router | — | File-based routing with type-safe params |
| Axios | — | HTTP client |
| Zod | 4 | Response validation |
| SCSS modules | — | Component-scoped styles |

## Database

| Technology | Role |
|---|---|
| MongoDB | Primary database |
| Mongoose soft deletes | `deletedAt: Date \| null` pattern — never hard-delete user data |
| TTL indexes | Auto-expire time-limited documents (sessions, verification tokens) |

## Auth model

- **Access token**: JWT, short-lived, stored in-memory on the client (never localStorage)
- **Refresh token**: long-lived, stored in httpOnly cookie
- **Sessions**: tracked in DB (`AuthSession` collection) — logout deletes the session record
- **RBAC**: hierarchical roles (`level` numeric) + slug-based permissions (`users.read`, `roles.manage`)

## TypeScript config highlights

- Strict mode on
- `noImplicitAny`, `strictNullChecks` enabled
- `ts-node` / `tsc --noEmit` for build verification before commit
