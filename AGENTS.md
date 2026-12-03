# Instructions and Rules for Kadr Project

## 0. Project Context

- Kadr is a photographer's portfolio website plus client galleries.
- It replaces the older `photographer_portfolio` project, which stays live until the portfolio is migrated here.
- Current phase: **client galleries first** (api + admin + gallery), then the portfolio migration.
- Gallery features, decisions and open questions: `docs/gallery-features.md`. Read it before any gallery work.
- Shared foundations (auth, file storage, images, previews) MUST be generic, not gallery-specific, so the portfolio can reuse them later.

## 1. STRICT CONSTRAINTS (CRITICAL RULES)

### 1.1 Git Version Control

**The agent is STRICTLY FORBIDDEN from:**

1. Running `git commit`.
2. Running `git push`.
3. Creating or switching branches (`git checkout -b`, `git branch`, `git switch -c`).
4. Modifying git history or branch states in any other way.

> **All commits, pushes, and branch management are performed EXCLUSIVELY by the user.**
> The agent only creates, edits, and verifies code files and runs local tests/builds/docker. When asked, the agent may propose a commit message.

### 1.2 Package & Dependency Management

- **NEVER install or add new packages autonomously.** If a new package is needed, the agent MUST name it, explain why, and get the user's confirmation before installing.
- Package manager is **pnpm** only. Never use `npm install` / `yarn` inside the repo.
- Respect pnpm's `minimumReleaseAge` policy: never add `minimumReleaseAgeExclude` entries; pick an older version range instead.
- Install scripts are allowed only for packages listed in `allowBuilds` in `pnpm-workspace.yaml`.

### 1.3 Zero Code Comments

- **STRICTLY FORBIDDEN: leaving comments in code** (`//`, `/* */`, `<!-- -->`), including commented-out code. Write self-documenting code with meaningful names and strict types.

### 1.4 SVG Assets Isolation

- **SVG MUST ALWAYS be a separate `.svg` file.** Inline `<svg>` markup in Vue templates, Astro, HTML, or TS files is forbidden.

### 1.5 Prohibition of TypeScript `enum`

- **STRICTLY FORBIDDEN: TypeScript `enum`.** Use `const ... as const` objects with union types derived via `(typeof Obj)[keyof typeof Obj]`, or string literal unions.

### 1.6 Magic Numbers and Magic Strings

- Values in business logic whose meaning is not obvious (limits, TTLs, thresholds, max lengths, cookie names, statuses, route paths) MUST be named constants (`const ... as const` or `SCREAMING_SNAKE_CASE`).
- Validation limits shared by backend and frontend live in `@kadr/shared` and are reused across Zod schemas, DB definitions and UI.
- This does NOT mean extracting every literal: self-evident presentational values (icon sizes, spacing, UI tweaks) stay inline.

---

## 2. Monorepo Architecture

- **pnpm workspaces**: `apps/*`, `packages/*`.

| Package            | Role                         | Stack                               |
| ------------------ | ---------------------------- | ----------------------------------- |
| `apps/api`         | Backend API                  | Fastify, Drizzle ORM, PostgreSQL    |
| `apps/admin`       | Admin panel for photographer | Vue 3, vue-router, TanStack Query   |
| `apps/gallery`     | Client gallery               | Vue 3 (single page, no router)      |
| `apps/portfolio`   | Public portfolio site        | Astro (static)                      |
| `packages/db`      | Database schema, migrations  | Drizzle ORM, PostgreSQL             |
| `packages/shared`  | Shared types, DTOs, Zod      | TypeScript, Zod                     |
| `packages/storage` | File storage port + S3       | AWS SDK (S3 / R2)                   |
| `packages/ui`      | Shared Vue components        | Vue 3, Reka UI (headless behaviour) |

- Internal packages are consumed as TypeScript source (`exports` → `./src/index.ts`), no build step. Depend on them with `workspace:*`.
- `@kadr/shared` must stay framework-free (no Vue, Fastify, Drizzle). All apps (admin, gallery, portfolio) share one UI system: `@kadr/ui`. No third-party styled component library (PrimeVue etc.).
- All configs are TypeScript (`.ts`) or JSON. No `.js` config files.
- Every package extends `tsconfig.base.json` (`strict`, `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`, `noPropertyAccessFromIndexSignature`, `noUnusedLocals`, `noUnusedParameters`, `verbatimModuleSyntax`). `apps/portfolio` extends it together with `astro/tsconfigs/strict`. Relative imports use explicit `.ts` extensions; env variables are read as `process.env['NAME']`.

---

## 3. Environment & Docker

- Node 24+, pnpm 12, Docker with Compose.
- **Development (`pnpm dev`)**: PostgreSQL runs in Docker (`docker-compose.yml`, service `postgres`), all apps run on the host with hot reload.
- **Compose files**: `docker-compose.yml` is the production base (the server runs only this file); `docker-compose.override.yml` is local only (published ports for PostgreSQL and Caddy) and is loaded automatically by `docker compose`.
- **Full stack in Docker (`pnpm docker:up` / `pnpm docker:down`)**: `migrate` applies migrations once, then `api` starts (`node --import tsx`, production dependencies only, `node` user). `caddy` (`docker/caddy/`) serves the static builds of `admin`, `gallery`, `portfolio` and proxies `/api/*` of admin and gallery to `api`. Site addresses come from `ADMIN_ADDRESS`, `GALLERY_ADDRESS`, `PORTFOLIO_ADDRESS` (local: ports, production: domains with automatic HTTPS).
- Migrations are applied by `apps/api/scripts/migrate.ts` (`pnpm --filter @kadr/api db:migrate` locally); drizzle-kit is only used to generate them (`pnpm --filter @kadr/db db:generate`).
- `pnpm dev` and `pnpm docker:up` use the same host ports; run one at a time.
- Ports: api `4000`, admin `5180`, gallery `5181`, portfolio `4321`, PostgreSQL `5440`. Do not change them without a reason: ports `3000`, `5173`–`5174`, `5432`–`5434` are taken by other local projects.
- All environment variables live in one root `.env` (created from `.env.example`, never committed). It is read by the api (`--env-file`), drizzle-kit, the Vite configs of admin and gallery, and docker-compose.
- Production target: own server with Docker (cron jobs needed), PostgreSQL in Docker on that server.

---

## 4. Backend Architecture (`apps/api`)

### 4.1 Feature Module Structure (`src/modules/<feature>/`)

```
src/
├── modules/<feature>/   # Business feature modules (vertical slices)
├── container/           # Composition root: wires modules with infrastructure
├── common/              # Cross-cutting: errors, response helpers, guards, utils
├── config.ts            # loadAppConfig(): typed config from env via requireEnv
├── server.ts            # buildServer(): Fastify instance, hooks, error handlers, routes
└── main.ts              # Entry: config, container, server, listen, graceful shutdown
```

```
src/modules/<feature>/
├── entities/
│   └── <name>.entity.ts             # Pure domain models
├── repositories/
│   ├── <name>.repository.ts         # Repository port interface
│   └── drizzle-<name>.repository.ts # Drizzle implementation
├── mappers/
│   └── <name>.mapper.ts             # DB row -> entity, entity -> DTO
├── use-cases/
│   └── <action>.use-case.ts         # One business operation per file
├── routes/
│   ├── <feature>.routes.ts          # Fastify route plugin
│   └── <feature>.schema.ts          # Route validation schemas
├── <feature>.service.ts             # Pure domain logic
└── index.ts                         # Public barrel export
```

- No controllers: route handlers parse the request, call one use case and return its result.
- Modules never import from `src/container/`; only the container depends on modules.
- Imports inside one module (or one top-level folder such as `container/`) are relative. Imports that cross into another area use the `@` aliases from `apps/api/tsconfig.json` (`@common/*`, `@config`, `@container/*`, `@modules/*`), always with the explicit `.ts` extension. Never `../` out of the current module.

### 4.2 Single Use Case per Route & Atomic Transactions

- A route handler calls **exactly one** use case. Multi-step workflows live inside a single use case and run atomically in `unitOfWork.run(async () => { ... })`.
- Route handlers contain zero business logic and zero arithmetic.
- Max 350 lines per use case file; split steps into named helper functions or `<feature>.service.ts` before hitting ESLint limits.

### 4.3 Classes vs Functions

- **A class is used when it implements a port (`implements`), extends something (`extends`, e.g. `AppError extends Error`) or holds state/dependencies.** Dependencies are injected through the constructor as `private readonly`:
  - use cases (see 4.4);
  - repositories: `DrizzleGalleryRepository implements GalleryRepository`;
  - infrastructure: `DbProvider`, `UnitOfWork`, `AsyncTxContext`, `ConsoleLogger implements Logger`, `Argon2PasswordHasher implements PasswordHasher`, `CryptoTokenService implements TokenService`, file storage, other SDK clients.
- **A port** is an interface for anything infrastructural a use case depends on: I/O, secrets, cryptography, external services. Use cases receive ports through the constructor and never import implementations. Plain ids are generated inline with `randomUUID()` from `node:crypto`, without a port.
- **Plain functions for pure deterministic logic**: mappers, `<feature>.service.ts` domain logic, helpers, container wiring.
- Constants and helpers that belong to one class live inside it as `private static readonly` fields and `private static` methods.
- No static-only classes. Related functions are grouped into a plain object, e.g. a mapper: `export const galleryMapper = { toEntity(row) {...}, toClientGalleryDto(gallery) {...} }`.

### 4.4 Use Case Shape

- One use case = one file = one exported class `<Action>UseCase implements UseCase<Input, Output>` (`src/common/use-case/use-case.ts`) with a single public method `execute(input)`.
- The constructor takes only what this use case needs.
- `<Action>Input` is a named interface in the use case file.
- The return type of `execute` is inferred, except when it returns a DTO from `@kadr/shared`, then it is annotated (`Promise<GalleryDto>`).

```ts
export interface TogglePhotoLikeInput {
  galleryId: string;
  photoId: string;
}

export class TogglePhotoLikeUseCase implements UseCase<
  TogglePhotoLikeInput,
  void
> {
  constructor(private readonly galleryRepository: GalleryRepository) {}

  async execute(input: TogglePhotoLikeInput) {
    const gallery = await this.galleryRepository.findById(input.galleryId);
    assertGalleryOpen(gallery, new Date());
    ...
  }
}
```

- Each module is assembled in `src/container/<feature>.container.ts` (`init<Feature>Container`): it creates the module's repositories, use cases, guards and the routes plugin, and returns only what others need: `routes` for the server, the guard for other modules, use cases used by CLI scripts. Route plugins receive their use cases through options and call `<useCase>.execute(input)`:

```ts
export function initGalleryContainer(
  config: AppConfig,
  infrastructure: InfrastructureContainer,
  authGuard: AuthGuard,
) {
  const galleryRepository = new DrizzleGalleryRepository(
    infrastructure.dbProvider,
  );
  const togglePhotoLike = new TogglePhotoLikeUseCase(galleryRepository);
  const routes = galleryRoutes({ togglePhotoLike, authGuard });

  return { routes };
}
```

- `app.container.ts` collects every module's `routes` into `container.routes`; `server.ts` only registers them in a loop and never wires modules itself.
- When a use case needs another use case, it receives that instance through its constructor.
- Use cases depend on repository ports (interfaces), never on Drizzle implementations.
- Use cases take the current time (`new Date()`) and pass it into pure service functions; services never read the clock themselves.
- Use cases return DTOs from `@kadr/shared`, produced by mappers. Defaults and statuses of new records (e.g. `status: PENDING`) are decided in the use case, not in mappers.
- `unitOfWork.run` is used only when several writes must succeed together.

### 4.5 Naming

- Classes: PascalCase nouns for components (`DbProvider`, `DrizzleGalleryRepository`, `R2FileStorage`), use cases are a PascalCase verb phrase with the `UseCase` suffix (`TogglePhotoLikeUseCase`, `CreateGalleryUseCase`).
- Functions and function objects: no `create` prefix (`galleryRoutes`, `initGalleryContainer`, `galleryMapper`, `successResponse`).
- Files in `apps/api` use kebab-case with role suffixes: `.service.ts`, `.use-case.ts`, `.table.ts`, `.repository.ts`, `drizzle-<name>.repository.ts`, `.schema.ts`, `.guard.ts`, `.routes.ts`, `.mapper.ts`, `.entity.ts`, `.provider.ts`, `.error.ts`, `.context.ts`. camelCase file names are forbidden.

### 4.6 Response Envelope

- Types live in `@kadr/shared` (`types/api.ts`):
  - `ApiSuccessResponse<T>`: `{ success: true, data: T, timestamp: number }`.
  - `ApiErrorResponse`: `{ success: false, code: AppErrorCode, message: string, timestamp: number }`. Never `data` in errors.
  - `ApiResponse<T> = ApiSuccessResponse<T> | ApiErrorResponse`.
- Built only by `successResponse(data)` and `errorResponse({ code, message })` from `src/common/utils/api-response.ts`.
- A global `preSerialization` hook wraps successful responses with `successResponse`; responses with status `>= 400` and docs routes pass through untouched. Handlers return data directly. No artificial `reply.status(201)`.

### 4.7 Routes

- All API route paths are declared once in `@kadr/shared` (`api/routes/`) and used by both Fastify and frontend transports. No inline or module-local route strings.
- Routes are split by zone, one constant per zone. Paths are full (`/api/admin/auth/login`). Each module has one routes plugin; protected routes attach the zone's guard per route via `onRequest` (e.g. `{ onRequest: guard }`):
  - `SystemApiRoutes` (`system.ts`) — service routes outside any zone (`health`); `API_PREFIX` also lives here;
  - `AdminApiRoutes` (`admin.ts`) — `/api/admin/*`, photographer session;
  - `GalleryApiRoutes` (`gallery.ts`) — `/api/gallery/*`, gallery link access;
  - `PublicApiRoutes` (`public.ts`) — `/api/public/*`, added with the portfolio.
- The API has three zones with different auth: `admin` (photographer session), `gallery` (secret gallery link), `public` (portfolio build, read-only).
- Rate limiting is per route, not global: routes that can be abused (login, upload start, gallery token lookup) set `config: { rateLimit: <CONSTANT> }` with a named constant. Volumetric protection is Cloudflare's job.

### 4.8 Isolation & Dependency Injection

- Fastify is used only in `src/server.ts`, `src/main.ts`, `*.routes.ts`, `*.guard.ts` and helpers inside a module's `routes/` folder (e.g. `session-cookie.ts`). `FastifyRequest`/`FastifyReply` never reach use cases, services or repositories.
- Route schemas live in `*.schema.ts`, never inline in handlers.
- Env variables are read only in `src/config.ts` via `requireEnv` from `@kadr/shared` (also used in Vite configs); the rest of the code receives `AppConfig`.
- Logging goes through the `Logger` port and `ConsoleLogger` from `@kadr/shared` (shared by api and worker); Fastify's built-in logger is off.
- Manual DI in `src/container/`: `infrastructure.container.ts`, `<feature>.container.ts` (one module: its repositories, use cases, guards, routes), `app.container.ts` (all modules + `routes` list). A repository another module needs is returned by its owner's container, like a guard.
- Mappers (`mappers/<name>.mapper.ts`) export one object `<name>Mapper` with plain methods for two jobs:
  - DB row -> entity (`galleryMapper.toEntity(row)`), used only by `drizzle-*.repository.ts`;
  - entity -> DTO from `@kadr/shared` (`toAdminGalleryDto`, `toClientGalleryDto`): dates to ISO strings, storage keys to URLs, computed fields. Fields are picked deliberately per consumer instead of copying the whole entity. Entities are never returned from the API directly.
- Infrastructure adapters are classes implementing a port interface (see 4.3).
- Pure domain calculations (e.g. package limit / extra photos price) live in `<feature>.service.ts` with zero framework or DB imports.

### 4.9 Database

- The schema of the single database is shared by api and worker and lives in `@kadr/db` (`packages/db`): `DbProvider`, `UnitOfWork`, tx context, helpers, tables and migrations. Apps import all of it from `@kadr/db`.
- `pg` is used only inside `@kadr/db`. In apps, Drizzle is used only in `drizzle-*.repository.ts` and row -> entity mappers.
- Tables live in `packages/db/src/tables/<domain>/<name>.table.ts` (`auth/`, `media/`, `gallery/`, `jobs/`), one file per table, all exported from `packages/db/src/index.ts`; exports use the `Table` suffix (`galleriesTable`, `galleryMediaTable`). `packages/db/drizzle.config.ts` collects them with the glob `./src/tables/*/*.table.ts`.
- Repositories, entities and mappers stay in the app module that owns the data; `@kadr/db` holds no business logic.
- Media files shared by galleries and the portfolio live in `src/common/media/` (`Media` entity, `MediaRepository` port, Drizzle implementation created in `infrastructure.container.ts`). Feature tables reference `media` by foreign key, feature repositories may read it through joins, and every write to `media` goes through `MediaRepository`.
- Columns with a fixed set of values (statuses, types) are Postgres enums: `pgEnum('<name>', pgEnumValues(Dictionary))`, where the dictionary is a `const ... as const` from `@kadr/shared` and `pgEnumValues` lives in `packages/db/src/pg-enum-values.ts`. The enum is exported from the table file with the `Enum` suffix (`galleryStatusEnum`). Never `text().$type<...>()` for such columns.
- Migrations are shared for the whole database in `packages/db/src/migrations/`. Migrations are generated with `drizzle-kit` and committed. Never use `drizzle-kit push`.
- No `BaseRepository`.
- Every repository method takes exactly one parameter, `input: <Method>Input`, even when it carries a single field (`findById(input: FindByIdInput)`, `createMany(input: CreateManyInput)`). Never positional parameters, never `Data` / `Filter` names.
- `<Method>Input` interfaces are short (`CountInGalleryInput`, not `GalleryMediaCountInGalleryInput`) and declared in the port file (`<name>.repository.ts`) next to the port. A record inside `createMany` input is `New<Entity>` (`NewMedia`, `NewJob`), passed as `items`.
- One repository method per kind of write: partial updates go through a single `update(input: UpdateInput)` with optional fields, not separate methods with the same body.
- Entities (`entities/*.entity.ts`) are business models with zero ORM imports.
- Every method of a `drizzle-<name>.repository.ts` returns its result through the row -> entity mapper. Never return a Drizzle row typed as an entity: TypeScript accepts it, but all extra columns (e.g. `passwordHash`) travel along at runtime.
- Row types (`typeof table.$inferSelect`) are used only in `drizzle-*.repository.ts` and in row -> entity mappers.
- Database access goes through `DbProvider` (`@kadr/db`); repositories always query via `dbProvider.current()`, which returns the active transaction or the pool.
- Transactions via `UnitOfWork` on top of `AsyncLocalStorage` (`AsyncTxContext`), both from `@kadr/db`. Repositories never receive a transaction as a parameter.
- A nested `unitOfWork.run` joins the outer transaction (no savepoints): if anything inside fails, everything rolls back.
- Only database queries go inside `unitOfWork.run`; side effects that cannot be rolled back (file storage, emails) run after it succeeds.
- Postgres constraint errors are detected with helpers in `@kadr/db` (e.g. `isUniqueViolation`), not by parsing messages.
- The `pg` pool MUST have an `error` listener, otherwise a dropped idle connection crashes the process.

### 4.10 Errors & Validation

- Two levels: Zod for request shapes, business rules in use cases.
- Error codes live in `@kadr/shared` (`errors/`), as `const ... as const` dictionaries:
  - `HttpStatusCode` — generic HTTP codes (`BAD_REQUEST: 400`, `NOT_FOUND: 404`, ...).
  - `DomainErrorCode` — numeric domain codes starting at `1001` (`GALLERY_NOT_FOUND`, `GALLERY_EXPIRED`, ...).
  - `AppErrorCode = DomainErrorCode | HttpStatusCode`.
- `AppError(code, message?)` (`src/common/error/app.error.ts`) carries only an `AppErrorCode`; without a message it uses the default message of the mapped HTTP status.
- `src/common/error/http-status.map.ts` holds `HTTP_STATUS_BY_APP_ERROR` (every `AppErrorCode` → HTTP status) and `HTTP_STATUS_MESSAGES`. Every new `DomainErrorCode` MUST be added there.
- `src/server.ts`:
  - error handler: `AppError` → mapped status + `errorResponse`; anything else is logged and returned as `500`;
  - not-found handler → `404` `errorResponse`;
  - schema error formatter → `AppError(BAD_REQUEST, "<field>: <reason>")`.
- The frontend decides what to show by `code`, not by `message`.
- Errors are never swallowed: no empty `catch`, no `.catch()` that hides failures, no returning `undefined` from a failed handler.

### 4.11 Files

- Photos are uploaded directly to object storage via presigned URLs; file bodies never go through the API.
- The `FileStorage` port and its `S3FileStorage` implementation live in `@kadr/storage` (`packages/storage`), shared by api and worker. The layout of storage keys (`media-storage-keys.ts`) stays in api; the worker receives ready keys in job payloads.
- Every media item has its own folder: `users/<userId>/<area>/<areaId>/<mediaId>/` with fixed file names (`original.<ext>`, `preview.webp`). The database stores only the original key (`media.storage_key`); every other file is derived from it (`mediaStorageKeys.preview(storageKey)`). Deleting a media item deletes its folder (`fileStorage.deletePrefix`).
- Clients see generated previews; originals are served only for downloads.

---

## 5. Frontend Architecture (`apps/admin`, `apps/gallery`)

### 5.1 Layers

`apps/admin` is split into feature modules:

```
src/
├── main.ts, App.vue
├── router/              # routes, route names; wires modules together
├── layouts/             # app shells (MainLayout, AuthLayout)
├── shared/              # code used by several modules (composables, services)
├── styles/
└── modules/<feature>/
    ├── domain/          # pure TypeScript: rules, formatting, constants; no Vue, no API
    ├── services/        # API calls + request/response types
    ├── composables/     # queries, mutations, form state
    ├── components/      # the module's Vue components
    └── pages/           # route pages
```

- `services/` call the API through the shared same-origin `http` from `@kadr/shared/http` with the app's zone routes (`AdminApiRoutes` in admin, `GalleryApiRoutes` in gallery), map error codes to user-friendly errors. No separate `api/` layer.
- A module never imports another module; shared code goes to `src/shared/`. Only `router/` and `layouts/` may import from several modules.
- Imports inside one folder are relative (`./x.ts`); everything else uses the `@/` alias.
- `apps/gallery` is a single page without vue-router (reads the gallery token from `location.pathname`) and keeps the flat layout: `src/services/`, `src/composables/`, `src/components/` (`shared/`, `features/`, `widgets/`), `src/pages/`.

### 5.2 State

- Server state in `admin` goes through TanStack Query.
- Client state lives in composables with module-level reactive singletons. No Pinia/Vuex.
- No `provide` / `inject` in application code.
- Auth relies on HttpOnly cookies; the session is hydrated in a router `beforeEach` guard.

### 5.3 Components & Styling

- Design reference: `docs/design.md` (gallery follows the portfolio's visual language).
- All design values are CSS custom properties from `@kadr/ui/styles.css` (`packages/ui/src/styles/tokens.css`): colors (semantic names: `--color-bg`, `--color-text`, `--color-accent`, ...), fonts, font sizes, spacing, layout, radius, motion, z-index. Never hardcode colors, fonts or spacing in components; add a token instead.
- Shared visual components are **CSS first**: BEM classes in `packages/ui/src/styles/components/*.css` (`.photo-card`, `.photo-card__frame`, `.btn--primary`). The portfolio (Astro) and the Vue apps use the same classes.
- Vue components in `@kadr/ui` exist only when they remove duplicated markup or add behaviour, contain minimal script and no styles of their own beyond the shared classes. Plain elements with a class (e.g. `<button class="btn btn--primary">`) do not get a Vue wrapper.
- App-specific layout lives in `<style scoped>` and uses only tokens. Global CSS only in `@kadr/ui` (tokens, base, typography and layout utilities, shared components).
- Components with non-trivial behaviour (dialog, alert dialog, drawer, dropdown menu, tabs, toggle group, toast) are built in `@kadr/ui` on top of Reka UI primitives (focus trap, keyboard, ARIA) and styled with our classes. Never hand-roll focus management or ARIA for these.
- Every app imports `@kadr/ui/styles.css` (fonts, tokens, base, shared component classes). Admin and gallery also import `@kadr/ui/app.css` (`packages/ui/src/styles/app.css`): it switches the body font to `--font-family-display` and overrides tokens (radius, control height, button padding, dialog spacing) for the app look; the portfolio keeps the base look. App-specific look is changed through tokens, never by overriding component classes.
- DRY: duplicated templates become components; duplicated CSS becomes a shared class in `@kadr/ui`.

---

## 6. Portfolio (`apps/portfolio`)

- Astro, static output. Data is fetched from the `public` API zone at build time.
- Images are served as optimized previews with responsive `srcset`, never raw originals.

---

## 7. Code Style

- A condition that is a function call goes into a named variable first: `const shouldRenew = authService.shouldRenewSession(expiresAt, now); if (!shouldRenew) return null;`, not `if (!authService.shouldRenewSession(...))`.
- An `if` with a single statement that fits on one line (Prettier's 80 columns) is written on one line without braces: `if (input.token === null) return;`. Otherwise use braces on separate lines.

## 8. Verification Before Completing Any Task

1. `pnpm typecheck` — 0 errors across all packages.
2. `pnpm lint` — 0 ESLint errors/warnings (`eslint.config.ts`: `strictTypeChecked`, `stylisticTypeChecked`, `vue/flat/recommended`). `.astro` files are not linted.
3. Respect ESLint complexity limits: `max-lines-per-function: 60`, at most 4 parameters per function (class constructors are exempt), `complexity: 10`, `max-depth: 3`, `max-statements: 15`, `max-nested-callbacks: 3`. Decompose code instead of disabling rules.
4. `pnpm format:check` — passes.
5. Verify behaviour empirically (run the app or the endpoint), not only by reading code.
6. No comments, no inline SVG, no `enum`, no unexplained magic values.
7. One use case per route; route paths only from the zone route constants in `@kadr/shared` (`api/routes/`).
8. No new packages without the user's confirmation.
