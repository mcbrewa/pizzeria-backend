# Project Overview

## Opis

REST API dla aplikacji zarządzania użytkownikami z RBAC. Backend serwuje dane dla panelu admina (zarządzanie użytkownikami, rolami, permisami, adresami). Frontend: TanStack Start + React 19 (osobne repo w `C:\Users\brw\Desktop\tanstakstartfront\frontend`).

## Stack technologiczny

| Technologia | Wersja | Rola |
|---|---|---|
| Node.js + TypeScript | TS 5.9 | Runtime + typowanie |
| Express | 5 | Framework HTTP |
| Mongoose | 9 | ODM dla MongoDB |
| Zod | 4 | Walidacja schematów |
| JWT | — | Access token (in-memory) + refresh token (httpOnly cookie) |
| bcryptjs | — | Haszowanie haseł |
| Nodemailer | — | Wysyłka emaili (SMTP) |

## Architektura

```
Request → Router → Middleware → Controller → Service → MongoDB
```

### Composition Root (`src/config/container/`)

DI ręczne, rozdzielone na warstwy:

```
services.ts → controllers.ts → middleware.ts → routers.ts → index.ts
```

`index.ts` re-exportuje routers + middleware — `app.ts` importuje **wyłącznie** z `config/container`.
`dotenv` musi się załadować przed containerem: `import 'dotenv/config'` jako pierwszy import w `server.ts`.

### Wzorzec każdej warstwy

| Warstwa | Klasa | Odpowiedzialność |
|---|---|---|
| Router | `XxxRouter implements IXxxRouter` | Mounting, middleware chain, `getRouter()` |
| Controller | `XxxController` | Walidacja HTTP, guard checks, mapowanie → DTO |
| Service | `XxxService implements IXxxService` | Logika biznesowa, zapytania DB, custom errors |

Szczegółowe wzorce implementacji dostępne jako skill commands:
- `/create-handler` — nowy handler/kontroler
- `/create-service` — nowy serwis
- `/create-router` — nowy router
- `/create-model` — nowy model Mongoose

## Modele danych

| Model | Kluczowe pola |
|---|---|
| `User` | soft delete (`deletedAt`), `status` (active/inactive/banned/pending_verification) |
| `AuthSession` | refresh tokeny, TTL index na `expiresAt` |
| `Role` | hierarchiczne (`level` numeric), slug |
| `Permission` | slug-based (`users.read`, `roles.manage`) |
| `Address` | belongs to User, ownership guard |

## Middleware

- `requireAuth` — factory `createRequireAuth({ authService })`, waliduje JWT, ustawia `req.userId` / `req.sessionId`
- `requirePermission(slug)` — factory `createRequirePermission({ userRoleService })`, sprawdza RBAC

## Endpointy (5 routerów, ~34 endpointy)

| Router | Prefix | Przykładowe trasy |
|---|---|---|
| `AuthRouter` | `/api/auth` | login, logout, refresh, register, verify-email |
| `UserRouter` | `/api/users` | CRUD, banning, role management |
| `RoleRouter` | `/api/roles` | CRUD ról, przypisywanie permisji |
| `PermissionRouter` | `/api/permissions` | CRUD permisji |
| `AddressRouter` | `/api/addresses` | CRUD adresów |

## Znany techniczny dług

- Folder `UserAdressService` — literówka (brakuje `d`), nie naprawiaj bez decyzji
- Custom errors w 7 osobnych plikach — plan: konsolidacja do jednego pliku
- `tokenConfig` w `services/services.config.ts`, reszta konfiguracji inline — niespójność do ujednolicenia
- `DEFAULT_ROLE_SLUG=customer` w `.env` (nie `user`)
