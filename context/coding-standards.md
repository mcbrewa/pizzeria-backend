# Coding Standards

## Styl kodu

### Warunki w zmiennych

Zawsze wyciągaj warunki `if` do named variables z prefiksem `is`/`has`/`can`:

```ts
// Dobrze
const isIdInvalid = !idValidation.success;
if (isIdInvalid) { return; }

const isNotOwner = address.userId.toString() !== userId;
if (isNotOwner) { throw new ForbiddenError('Access denied'); }

// Źle — inline conditions
if (!idValidation.success) { return; }
if (address.userId.toString() !== userId) { throw ... }
```

### Bezpieczeństwo typów

- Nigdy `any` — właściwy typ lub `unknown` z type narrowing
- Unikaj `as` — zamiast tego type guards, narrowing, generyki
- Jedyny wyjątek dla `as`: zewnętrzne API bez typów, gdzie narrowing jest niemożliwy

### Defense-in-depth (guard checks)

Nigdy non-null assertion `!` na wartościach z middleware (`req.userId`, `req.sessionId`).
Kontroler sam się broni — early return, nie zakłada że middleware zadziałał:

```ts
const userId = req.userId;
const isNotAuthenticated = !userId;

if (isNotAuthenticated) {
  res.status(401).json(createErrorResponse(ErrorCodes.UNAUTHORIZED, 'Authentication required'));
  return;
}
// od tego momentu TS wie, że userId: string
```

### DRY

- Współdzielone DTO: `controllers/common/dtos.ts`
- Współdzielone schematy: `controllers/common/schemas.ts` (mongoId, email, password, pagination)
- Lokalne DTO w `types.ts` kontrolera — gdy używane w >1 kontrolerze → przenieś do `common/dtos.ts`

### Ogólne

- Funkcje max ~50 linii
- Bez zakomentowanego kodu
- Bez nieużywanych importów i zmiennych
- Komentarze tylko gdy WHY jest nieoczywiste (ukryty constraint, workaround buga) — nie opisuj WHAT

## Struktura plików

### Kontroler

```
controllers/
  ControllerName/
    index.ts     — klasa kontrolera (arrow function methods)
    types.ts     — config type, DTO typy, mappery (toXxxDto)
    schemas.ts   — schematy Zod
```

### Serwis

```
services/
  ServiceName/
    index.ts     — klasa implementacji
    types.ts     — interface IXxxService + config type + input/output types
```

### Router

```
routes/
  XxxRoutes/
    index.ts     — klasa routera (class-based, getRouter())
    types.ts     — config type, interface IXxxRouter
```

## Nazewnictwo

| Element | Konwencja | Przykład |
|---|---|---|
| Kontrolery | PascalCase + Controller | `UserController` |
| Serwisy | PascalCase + Service | `AuthSessionService` |
| Routery | PascalCase + Router | `UserRouter` |
| Schematy Zod | camelCase + Schema | `createUserSchema` |
| DTO typy | PascalCase + Dto | `UserDto` |
| Mappery | toXxxDto | `toUserDto` |
| Zmienne boolean | is/has/can prefix | `isIdInvalid`, `hasPermission` |

## Walidacja

- **Kontroler**: Zod schema + `validateRequest(schema, data, res)` — walidacja HTTP request, zwraca `400` przy błędzie
- **Serwis**: czysta logika biznesowa, bez HTTP — rzuca custom errors
- **Query params**: `z.coerce.number()` (string → number automatycznie)
- Reużywalne schematy w `common/schemas.ts` — nie redefiniuj `mongoId`, `email`, `password` etc.

## Obsługa błędów

- Custom errors: `NotFoundError`, `ConflictError`, `UnauthorizedError`, `ForbiddenError`, `ValidationError`
- `handleControllerError()` mapuje custom errors → HTTP status codes
- Nieznane błędy → 500 Internal Server Error
- Odpowiedzi sukcesu: `createSuccessResponse()` z `common/types.ts`
- Odpowiedzi błędu: `createErrorResponse(ErrorCodes.X, 'message')` z `common/types.ts`

## Projektowanie serwisów

### Limit zależności

Serwis nie powinien mieć więcej niż **3 zależności** w konstruktorze.
Przekroczenie tego limitu to sygnał, że serwis robi zbyt wiele rzeczy naraz.

```ts
// Dobrze — 3 zależności, jedna odpowiedzialność
type EmailVerificationServiceConfig = {
  userService: IUserService;
  verificationTokenService: IVerificationTokenService;
  emailService: IEmailService;
};

// Źle — 8 zależności = serwis robi za dużo
type AuthServiceConfig = {
  userService: IUserService;
  passwordService: IPasswordService;
  tokenService: ITokenService;
  authSessionService: IAuthSessionService;
  userRoleService: IUserRoleService;
  roleService: IRoleService;
  verificationTokenService: IVerificationTokenService;
  emailService: IEmailService;  // ← czas na podział
};
```

### Jak reagować na przekroczenie limitu

Gdy serwis ma >3 zależności — zaproponuj podział według odpowiedzialności:

| Symptom | Rozwiązanie |
|---|---|
| Serwis obsługuje >1 domenę (np. auth + email + hasła) | Wydziel osobny serwis per domena |
| Wiele metod nie używa tych samych zależności | Metody należą do różnych serwisów |
| Dodanie nowej funkcji wymaga kolejnej zależności | Stop — najpierw refaktor |

### Wyjątek — serwisy orkiestracyjne

Serwis orkiestracyjny (Application Service) może mieć więcej zależności,
**ale tylko jeśli** nie zawiera własnej logiki biznesowej — wyłącznie koordynuje inne serwisy.
Zawsze zaznacz to w nazwie lub komentarzu i rozważ czy nie lepiej podzielić odpowiedzialność
między kontroler a mniejsze serwisy.
