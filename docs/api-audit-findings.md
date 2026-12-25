# Go Backend API — Code Quality & Best Practices Audit

**Date:** 2026-12-25
**Scope:** `apps/api` (`gov-portal/api`, Go 1.25 / toolchain `go1.26.1`)
**Mode:** Read-only code quality, architecture, security, performance, and production-readiness audit.

---

## 1. Executive Summary

### Verification Baseline
- `go vet ./...`: **PASS** (0 issues)
- `make lint-api` (`golangci-lint`): **PASS** (0 issues)
- `go test ./...` & `go test -race ./...`: **PASS** (no data races detected), **but** all tests in `staff`, `taxonomy`, and `events` skip without `DATABASE_URL` (`0.0%` unit coverage offline).

### Overall Assessment
The `gov-portal/api` codebase (~12.4k LOC of non-generated Go across 46 files) is **well-structured, idiomatic, and disciplined** for a Beta modular monolith:

- **Strengths**:
  - Clean flat-file domain modules (`auth`, `events`, `health`, `staff`, `taxonomy`) with clear dependency direction (`handler → service → repo/store`) and manual DI in `apps/api/cmd/api/main.go`.
  - Contract-first OpenAPI (`oapi-codegen` strict server) and explicit parameterized SQL (`sqlc` + `pgx/v5`) with zero ORM bloat.
  - Strong security fundamentals: Argon2id with timing-safe dummy verification, Go 1.25 `http.CrossOriginProtection`, `SameSite=Lax`/`HttpOnly` SCS sessions, PostgreSQL advisory transaction locks (`pg_advisory_xact_lock`) for last-active-admin invariants, and audit metadata secret stripping.
- **Major Concerns**:
  1. **Data integrity / atomicity**: `events.Repository.Create` and `Update` mutate `events` and `event_tags` outside a shared transaction in production (`*pgxpool.Pool`).
  2. **Scalability (N+1 queries)**: `staff.Repository.List`, `taxonomy.Service.List`, and `taxonomy.Service.ListTags` (including unauthenticated public endpoints) execute `1 + N` queries.
  3. **Auth/session edge cases & drift**: `PostAuthLogin` mutates the session before `UpdateLastLogin` (committing a session cookie even on 500), `PostAuthChangePassword` omits `RenewToken`, and 4-way copy-pasted session auth logic has already drifted in `events`.
  4. **Production hardening gaps**: Missing request body size limits, `SESSION_COOKIE_SECURE` defaulting to `false` without a production guard, outdated `golang.org/x/crypto` (`v0.17.0`) and `x/net` (`v0.19.0`), unstopped `pgxstore` cleanup goroutine, and `os.Exit(1)` bypassing `defer` cleanup.
  5. **Testability gap**: Zero DB-free unit tests in `staff`, `taxonomy`, `events`, and most `internal/platform/*` packages.

---

## 2. Findings

### F-01: Non-atomic event creation and tag replacement in production
- **Priority**: High
- **Location**: `apps/api/internal/modules/events/repo.go:27-42`, `L61-109`, `L207-263`
- **Problem**: `Create` and `Update` call `r.withSavepoint` only around the `events` INSERT/UPDATE, and then invoke `r.replaceTags(ctx, created.ID, tagIDs)` **outside** it. Worse, `withSavepoint` only begins a savepoint when `r.conn` is a `pgx.Tx` (true in tests, not in production where `r.conn` is `*pgxpool.Pool`).
- **Impact**: In production, `CreateEvent` and `UpdateEvent` run across multiple autocommitted statements. If `AddEventTag` fails mid-loop (e.g., concurrent tag deletion violating the FK, or transient DB error), `Create` leaves an event committed with partial/no tags, and `Update` (which ran `DeleteEventTags` first) permanently wipes existing tags.
- **Recommendation**: Replace `withSavepoint` with a `withTx` helper matching `apps/api/internal/modules/staff/repo.go:36-52` (type-asserting `Begin(ctx) (pgx.Tx, error)`, which works for both `*pgxpool.Pool` transactions and `pgx.Tx` savepoints) and execute `CreateEvent`/`UpdateEvent` + `replaceTags` inside the same transaction.
- **Effort**: Small

---

### F-02: N+1 database queries on staff listing and public/admin taxonomy listings
- **Priority**: High
- **Location**:
  - `apps/api/internal/modules/staff/repo.go:118-125`
  - `apps/api/internal/modules/taxonomy/service.go:150-157`
  - `apps/api/internal/modules/taxonomy/service_tag.go:93-100`
- **Problem**:
  - `staff.Repository.List` runs `CountStaffMembers` + `ListStaffMembers`, then calls `hydrateFromRow` per row, executing `ListRolesByStaffMemberID` once per staff member (`2 + N` queries; up to 102 queries at `pageSize=100`).
  - `taxonomy.Service.List` and `ListTags` load all categories/tags (unpaginated) and call `CountByCategoryID` / `CountByTagID` in a loop (`1 + N` queries).
- **Impact**: Latency and DB connection pool contention scale linearly with result size. Because `GET /api/v1/public/categories` and `GET /api/v1/public/tags` are unauthenticated public endpoints, this is also an easy DB amplification vector under traffic.
- **Recommendation**:
  - Add a batch `ListRolesByStaffMemberIDs` query (`WHERE staff_member_id = ANY($1::uuid[])`) mirroring `ListEventTagIDsByEventIDs` in `apps/api/db/queries/events.sql:223-227`.
  - Extend `taxonomy.UsageChecker` with batch methods `CountByCategoryIDs(ctx, []string) (map[string]int64, error)` and `CountByTagIDs(ctx, []string) (map[string]int64, error)` backed by `GROUP BY` queries (`WHERE category_id = ANY($1::uuid[]) GROUP BY category_id`).
- **Effort**: Small

---

### F-03: Session mutation before fallible DB write on login and missing token rotation on password change
- **Priority**: High
- **Location**: `apps/api/internal/modules/auth/handler.go:91-116`, `L223-229`
- **Problem**:
  1. In `PostAuthLogin`, `h.sessionMgr.RenewToken` and `Put(StaffMemberIDKey, ...)` run **before** `h.loginRecorder.UpdateLastLogin`. Because `scs.LoadAndSave` commits modified session state whenever `WriteHeader` is called, a failure in `UpdateLastLogin` returns HTTP 500 **while still issuing a valid authenticated session cookie**.
  2. In `PostAuthChangePassword`, `VersionKey` and `ExpiresAtKey` are updated in place without calling `h.sessionMgr.RenewToken(ctx)`.
- **Impact**: Login can issue an active session on an errored request; password change leaves the pre-change session token ID valid (contrary to OWASP session-rotation guidance on credential change).
- **Recommendation**: Call `UpdateLastLogin` before mutating the session (or treat last-login recording as best-effort with structured warning logging so a timestamp write cannot break login). Call `h.sessionMgr.RenewToken(ctx)` in `PostAuthChangePassword` before updating `VersionKey`/`ExpiresAtKey`.
- **Effort**: Small

---

### F-04: Missing request body size limits and unsafe production cookie default
- **Priority**: High
- **Location**:
  - `apps/api/internal/platform/httpserver/server.go:22-37`
  - `apps/api/internal/platform/config/config.go:24-42`
- **Problem**:
  1. No `http.MaxBytesReader` middleware is installed on the Chi router; JSON handlers decode arbitrarily large request bodies into memory.
  2. `SESSION_COOKIE_SECURE` defaults to `false`, and `config.Load()` does not enforce or reject `SessionCookieSecure == false` when `APP_ENV=production`.
- **Impact**: Unbounded JSON payloads allow trivial memory-exhaustion DoS; a single missing env var in production silently serves session cookies without the `Secure` attribute.
- **Recommendation**: Add a small body-limit middleware (e.g., 1 MiB for JSON endpoints via `http.MaxBytesReader`) in `httpserver`. In `config.Load()`, either default `SessionCookieSecure` to `true` when `IsProduction()` or fail fast with a validation error if `IsProduction() && !cfg.SessionCookieSecure`.
- **Effort**: Small

---

### F-05: Outdated security-sensitive dependencies and `go.mod` hygiene drift
- **Priority**: High
- **Location**: `apps/api/go.mod:6-33`
- **Problem**:
  - `golang.org/x/crypto v0.17.0` and `golang.org/x/net v0.19.0` are ~3 years old (Dec 2023) with multiple patched CVEs in subsequent releases.
  - `github.com/google/uuid v1.5.0` is listed as `// indirect` (line 22) even though `apps/api/internal/modules/events/handler.go:10` and `apps/api/internal/modules/events/repo.go:11` import it directly.
  - `github.com/go-playground/validator/v10 v10.14.1` (plus 4 transitive packages) is in `go.mod` solely for `_ = validator.New()` in `apps/api/cmd/api/main.go:249`.
- **Impact**: Unpatched vulnerabilities in cryptographic/network dependencies and inconsistent module manifests.
- **Recommendation**: Upgrade `golang.org/x/crypto`, `golang.org/x/net`, `golang.org/x/sys`, and `github.com/google/uuid`; remove `go-playground/validator/v10` (or actually use it if planned); run `go mod tidy` and `govulncheck ./...`.
- **Effort**: Small

---

### F-06: Duplicated session authentication and RFC 9457 builders across 4 modules with live behavioral drift
- **Priority**: Medium
- **Location**:
  - `apps/api/internal/modules/staff/handler.go:42-81`, `apps/api/internal/modules/staff/service.go:48-77`
  - `apps/api/internal/modules/taxonomy/handler.go:30-66`, `apps/api/internal/modules/taxonomy/service.go:32-58`
  - `apps/api/internal/modules/events/handler.go:32-69`, `apps/api/internal/modules/events/service.go:27-48`
  - `apps/api/cmd/api/main.go:45-139`
- **Problem**: Every module re-implements session lookup, expiry checking (`ExpiresAtKey`), session destruction, `SessionVersion` validation, `MustChangePassword`/temp-password checks, `StaffIdentity`, `main.go` adapters, and `ProblemDetails` constructors. This has already caused concrete drift:
  - `events/service.go:38` checks `identity.SessionVersion != sessionVersion` without `identity.SessionVersion > 0` (unlike `staff`, `taxonomy`, and `auth`).
  - `events/service.go:42` uses `s.now().After(*identity.TempPasswordExpiresAt)` instead of `platformauth.IsTempPasswordExpired` (`!expiresAt.After(now)` — off-by-equality bug).
  - `events/handler.go:614` returns `Title: "Forbidden"` for `password-change-required`, while `staff` and `taxonomy` return `Title: "Password Change Required"`.
- **Impact**: Security-critical auth rules diverge subtly across endpoints, and adding each new module (e.g., `articles`) multiplies the boilerplate and drift risk.
- **Recommendation**: Extract a single `platform/session` (or `platform/auth`) authenticator helper that validates session expiry, version, active/deleted status, and `MustChangePassword` against a small `StaffIdentityLoader` interface, plus shared `openapi.ProblemDetails` constructors in `platform/httpserver` (or `internal/platform/problem`). Keep role-specific authorization (`HasRole`) in each module.
- **Effort**: Medium

---

### F-07: TOCTOU race condition on category and tag deletion returns 500 instead of 409
- **Priority**: Medium
- **Location**:
  - `apps/api/internal/modules/taxonomy/service.go:116-130`, `apps/api/internal/modules/taxonomy/repo.go:232-246`
  - `apps/api/internal/modules/taxonomy/service_tag.go:63-77`, `apps/api/internal/modules/taxonomy/repo_tag.go:187-201`
- **Problem**: `Delete` and `DeleteTag` check usage count first, then run `DELETE` in a separate statement without mapping PostgreSQL foreign-key violation (`23503`). Both `events.category_id` and `event_tags.tag_id` enforce FKs without `ON DELETE CASCADE`.
- **Impact**: If an event concurrently references a category/tag between the count and delete, PostgreSQL rejects the `DELETE` with SQLSTATE `23503`, which bubbles up as an unhandled `500 Internal Server Error` instead of `409 Conflict`.
- **Recommendation**: Map `pgErr.Code == "23503"` in `taxonomy.Repository.Delete` and `DeleteTag` to `ErrCategoryInUse` and `ErrTagInUse` (wrapping the delete in `withSavepoint` so it remains safe inside outer transactions).
- **Effort**: Small

---

### F-08: Inconsistent error responses for 405, recovered panics, and raw JSON unmarshal errors
- **Priority**: Medium
- **Location**: `apps/api/internal/platform/httpserver/server.go:31`, `L41-49`, `L81-90`
- **Problem**:
  1. `r.MethodNotAllowed` is not configured (only `r.NotFound` is), so 405 responses return Chi's empty plain-text body instead of RFC 9457 `application/problem+json`.
  2. `middleware.Recoverer` logs panics to Chi's unstructured stderr logger and writes a plain-text `500` instead of logging via `opts.Logger` (`slog`) and writing `ProblemDetails`.
  3. `badRequestHandler` sets `Detail: err.Error()`, exposing raw Go/JSON decode messages (including internal struct/type names) to clients.
- **Impact**: Breaks the RFC 9457 contract on 405 and 500 panics, loses structured log correlation (`request_id`) on panics, and leaks internal Go type details on malformed JSON.
- **Recommendation**: Add `r.MethodNotAllowed` using `WriteProblem`, replace `middleware.Recoverer` with a 15-line `slog`-backed recovery middleware that writes `ProblemDetails`, and sanitize `badRequestHandler` detail messages.
- **Effort**: Small

---

### F-09: Resource lifecycle, startup DB verification, and graceful shutdown gaps
- **Priority**: Medium
- **Location**:
  - `apps/api/cmd/api/main.go:240-256`, `L316-333`
  - `apps/api/internal/platform/session/session.go:21-32`
  - `apps/api/internal/platform/db/db.go:11-29`
- **Problem**:
  1. `pgxstore.New(pool)` starts a background cleanup goroutine (`startCleanup`), but `session.go:23` discards the `*pgxstore.PostgresStore` reference, so `StopCleanup()` is never called during shutdown before `pool.Close()`.
  2. `main()` calls `os.Exit(1)` at lines 252, 319, and 330 after registering `defer stop()` and `defer pool.Close()`, bypassing all deferred cleanup.
  3. `db.NewPool` does not `Ping` the database on startup (unlike `dbtest.OpenPool`) and hardcodes `MaxConns = 10` / `MinConns = 1` without config overrides.
- **Impact**: Misconfigured DB credentials fail only on the first request rather than at boot; shutdown can race the cleanup goroutine against `pool.Close()`; `os.Exit` skips clean teardown.
- **Recommendation**: Extract `run(ctx context.Context) error` from `main()` so `defer`s always execute before exiting; return a `cleanup func()` (calling `store.StopCleanup()`) from `session.NewManager`; add a bounded startup `pool.Ping` (e.g., 5s timeout) and optional pool-size env vars in `config.Config`.
- **Effort**: Small

---

### F-10: Lost-update race and unvalidated timezone in `events.Service.Update`
- **Priority**: Medium
- **Location**: `apps/api/internal/modules/events/service.go:61-64`, `L240-370`
- **Problem**:
  1. `Update` reads the full event (`GetByID`), merges patched fields in Go, and writes every column back (`UpdateEvent`) without a transaction or optimistic concurrency check (unlike `staff/repo.go` which uses `FOR UPDATE` inside a transaction).
  2. `Timezone` is accepted as any non-empty string on `Create` and `Update` without validating via `time.LoadLocation`.
- **Impact**: Concurrent edits to different fields of the same event silently overwrite each other; invalid IANA timezone names (e.g., `"UTC+8"` or typos) are persisted and can break downstream date formatting/ICS generation.
- **Recommendation**: Validate `timezone` with `time.LoadLocation` (rejecting invalid strings with `ValidationError`). For concurrent updates, either use partial SQL updates (`CASE WHEN set_<field>`) like `apps/api/db/queries/taxonomy.sql:42-57` or check `updated_at` / lock the row in a transaction.
- **Effort**: Medium

---

### F-11: Unchecked `Close()` error and non-atomic file writes in `LocalStorage.Put`
- **Priority**: Medium
- **Location**: `apps/api/internal/platform/storage/storage.go:54-72`
- **Problem**: `Put` creates the target file directly and discards the error from `f.Close()` (`defer func() { _ = f.Close() }()`). If `io.Copy` fails halfway or `Close()` fails (disk full / flush error), a partial/corrupt file remains at the final path.
- **Impact**: Once file uploads are wired, failed writes will silently serve truncated/corrupt assets.
- **Recommendation**: Write to a temp file in `filepath.Dir(full)` via `os.CreateTemp`, explicitly check `f.Close()`, remove the temp file on any error, and `os.Rename` atomically into `full`.
- **Effort**: Small

---

### F-12: Testing gaps — zero offline unit tests for 3 core modules and 6 platform packages
- **Priority**: Medium
- **Location**:
  - `apps/api/internal/modules/staff/` (`0.0%` without DB)
  - `apps/api/internal/modules/taxonomy/` (`0.0%` without DB)
  - `apps/api/internal/modules/events/` (`0.0%` without DB)
  - `apps/api/internal/platform/{config,db,jsonfield,logger,session,storage}` (no `*_test.go` files)
- **Problem**:
  - Every test in `staff`, `taxonomy`, and `events` calls `dbtest.OpenPool(t)` and skips when `DATABASE_URL` is unset. Even pure domain/service rules (`NormalizeSlug`, `NormalizeRoles`, `validatePublishRequirements`, `validateURLs`, pagination clamping, status transitions) have zero unit tests.
  - Security-relevant platform code like `storage.LocalStorage.safePath` (path traversal protection) and `jsonfield.NullableString` (3-state JSON unmarshaling) have no tests at all.
  - Test adapter structs (`authStaffAdapter`, `taxonomyStaffAuthAdapter`, `eventsStaffAuthAdapter`) are copy-pasted across `main.go` and multiple `*_test.go` files.
- **Impact**: `go test ./...` gives a false sense of green coverage when run without PostgreSQL, and pure business logic regressions require a full DB stack to catch.
- **Recommendation**: Add fast, DB-free unit tests for `storage`, `jsonfield`, `config`, and domain/service validation logic in `staff`, `taxonomy`, and `events` (keep the existing PostgreSQL integration tests as-is — they are high value).
- **Effort**: Medium

---

### F-13: `OpenAPISpecHandler` performs disk I/O per request and exposes docs unconditionally
- **Priority**: Low
- **Location**: `apps/api/internal/platform/httpserver/scalar.go:35-52`, `apps/api/internal/platform/httpserver/server.go:38-39`
- **Problem**: `OpenAPISpecHandler` calls `os.ReadFile(specPath)` on every request, and `/api/docs` + `/api/openapi.yaml` are always mounted regardless of `APP_ENV` (and Scalar loads unpinned JS from `cdn.jsdelivr.net`).
- **Impact**: Unnecessary disk I/O per request and unintended public exposure of internal admin API schemas in production.
- **Recommendation**: Gate `/api/docs` and `/api/openapi.yaml` behind an `EnableDocs` option (e.g., `!cfg.IsProduction()`) and load/cache the spec bytes once (or `embed.FS`) when enabled.
- **Effort**: Small

---

### F-14: Dead code, unused `validator` dependency, and duplicated repo utilities
- **Priority**: Low
- **Location**:
  - `apps/api/cmd/api/main.go:13`, `L249-253`
  - `apps/api/internal/platform/config/config.go:63` (`IsProduction` unused)
  - `apps/api/internal/modules/staff/repo.go:862-919`, `apps/api/internal/modules/taxonomy/repo.go:265-306`, `apps/api/internal/modules/events/repo.go:430-489`
- **Problem**: `_ = validator.New()` is dead code; `storage.NewLocal(...)` result is discarded (acceptable placeholder per `docs/STACK.md`); `newUUIDv4()` is hand-rolled in `staff` and `taxonomy` while `events` uses `google/uuid`'s `uuid.NewV7()`; `parseUUID`, `toPgText`/`toPGText`, `fromPgTimestamptz`, `isUniqueViolation`, and `escapeLikePattern` are duplicated 3 times with slightly inconsistent naming.
- **Impact**: Minor maintenance friction and inconsistent UUID versions across tables.
- **Recommendation**: Remove `_ = validator.New()` (F-05); consolidate tiny pgx conversion/UUID/LIKE helpers into `internal/platform/db` (or `internal/platform/pgutil`) and standardize on `google/uuid` (`uuid.NewV7()` or `uuid.New()`).
- **Effort**: Small

---

### F-15: Silent invalid-UUID swallowing in repository helpers
- **Priority**: Low
- **Location**: `apps/api/internal/modules/events/repo.go:44-59`, `L446-455`, `apps/api/internal/modules/taxonomy/repo.go:101-115`
- **Problem**: `events.Repository.toPGNullUUID` silently converts a malformed non-empty UUID string into SQL `NULL` instead of returning an error. `CountByCategoryID`/`CountByTagID` return `0, nil` on invalid UUIDs.
- **Impact**: Bugs passing a malformed `ActorID` or `CategoryID` from internal callers fail silently (recording `updated_by = NULL` or returning unfiltered results) rather than surfacing immediately.
- **Recommendation**: Return an explicit error from `toPGNullUUID` when a non-empty string fails `uuid.Parse` (or validate UUID format at the service boundary).
- **Effort**: Small

---

## 3. Large File Assessment

*Generated files (`internal/gen/**`) are excluded. All non-generated production files ≥ 300 LOC are evaluated on responsibility, complexity, and maintainability—never line count alone.*

| File | LOC | Responsibilities | Verdict | Reason | Proposed Structure |
|------|-----|------------------|---------|--------|--------------------|
| `apps/api/internal/modules/staff/repo.go` | 919 | Staff CRUD, role management, last-active-admin locking, audit log persistence & metadata sanitization, pgx/UUID/LIKE helpers | **SPLIT** | Mixes 3 distinct concerns (staff lifecycle persistence, audit logging/redaction, and generic pgx helpers). Splitting improves readability and mirrors `taxonomy`'s flat-file pattern (`*_tag.go`). | Keep `repo.go` (core staff CRUD & role batching), extract `repo_audit.go` (audit log insert/list & metadata sanitization), move shared pgx/UUID/LIKE helpers to `internal/platform/db`. |
| `apps/api/internal/modules/events/handler.go` | 644 | 8 OpenAPI handlers, session auth/RBAC, DTO mapping, RFC 9457 problem builders | **REFACTOR** | Cohesive HTTP adapter; length comes from duplicated session auth (`requireEditor`) and verbose problem builders/error-mapping boilerplate, not mixed responsibilities. | Keep as one file; remove duplicated auth & problem helpers via F-06 (~120 LOC reduction). |
| `apps/api/internal/modules/events/service.go` | 601 | Event CRUD/lifecycle use cases, taxonomy validation & batch hydration, auth | **REFACTOR** | `Update` (~135 LOC) is long due to repetitive `OptionalString` patching, and `Authenticate` duplicates platform auth. Domain cohesion is otherwise strong. | Keep as one file; extract `applyUpdateFields` helper from `Update` and remove duplicated `Authenticate` via F-06. |
| `apps/api/internal/modules/staff/handler.go` | 555 | 9 OpenAPI handlers, admin auth, DTO mapping, RFC 9457 problem builders | **REFACTOR** | Clean single responsibility; bulk is repetitive `requireAdmin` + problem-building boilerplate. | Keep as one file; deduplicate auth & problem helpers via F-06 (~110 LOC reduction). |
| `apps/api/internal/modules/events/repo.go` | 489 | Event SQL persistence, tag association, batch hydration, pgx helpers | **REFACTOR** | Cohesive single-aggregate repo; only needs transactional `withTx` fix (F-01) and removal of duplicated pgx helpers (F-14). | Keep as one file; extract generic pgx/UUID/LIKE helpers to `internal/platform/db`. |
| `apps/api/internal/modules/taxonomy/handler.go` | 465 | Category OpenAPI handlers, session auth/RBAC, DTO mapping, problem builders | **REFACTOR** | Already cleanly split from `handler_tag.go`; only needs auth/problem deduplication (F-06). | Keep as one file; share auth & problem helpers via F-06. |
| `apps/api/internal/modules/taxonomy/handler_tag.go` | 344 | Tag OpenAPI handlers and Tag DTO mapping | **KEEP** | Focused, readable, mirrors `handler.go` cleanly. | No structural change needed. |
| `apps/api/cmd/api/main.go` | 334 | Cross-module adapter structs (~190 LOC) + composition root & HTTP server lifecycle (~140 LOC) | **REFACTOR** | Over half the file is repetitive `StaffIdentity` adapter boilerplate; `main()` also mixes `os.Exit` with `defer`. | Extract `run(ctx)` (F-09); unifying `StaffIdentity` auth (F-06) removes ~90 LOC of adapters naturally. Keep remaining wiring in `main.go` (or move adapters to `cmd/api/adapters.go` once more modules are added). |
| `apps/api/internal/modules/auth/handler.go` | 308 | Login, logout, me, change-password handlers and session cookie management | **KEEP** | Cohesive and readable; only needs the targeted fixes in F-03. | No structural change needed. |
| `apps/api/internal/modules/taxonomy/repo.go` | 306 | Category SQL persistence and pgx helpers | **KEEP** | Already split from `repo_tag.go`; shrinks slightly once shared pgx helpers move (F-14). | No structural change needed. |

*(Large test files — `staff/repo_test.go` 887 LOC, `events/handler_test.go` 801 LOC, `taxonomy/handler_test.go` 737 LOC, `auth/handler_test.go` 647 LOC — are comprehensive integration suites and should be **KEEP**, with optional extraction of duplicated test server/adapter wiring into a shared internal test helper package.)*

---

## 4. Recommended Implementation Roadmap

### Phase 1 — Immediate Correctness & Security Fixes (Low Effort, High Impact)
1. **F-01**: Wrap `events.Repository.Create` and `Update` + `replaceTags` in a real `withTx` transaction.
2. **F-03**: Fix `PostAuthLogin` ordering (`UpdateLastLogin` before session mutation) and add `RenewToken` to `PostAuthChangePassword`.
3. **F-04**: Add `http.MaxBytesReader` body limit middleware and enforce `SessionCookieSecure` in production.
4. **F-05**: Upgrade `golang.org/x/crypto`, `golang.org/x/net`, remove unused `validator/v10`, and run `go mod tidy`.
5. **F-07**: Map PostgreSQL FK violation `23503` in `taxonomy` delete paths to `ErrCategoryInUse` / `ErrTagInUse`.

### Phase 2 — Performance & Production Hardening
6. **F-02**: Eliminate N+1 queries in `staff.Repository.List` (batch roles) and `taxonomy.Service.List` / `ListTags` (batch usage counts).
7. **F-08**: Add RFC 9457 `MethodNotAllowed` handler, `slog`-backed panic recovery middleware, and sanitized bad-request details.
8. **F-09**: Refactor `main.go` to `run(ctx) error`, wire `pgxstore.StopCleanup()` on shutdown, add startup DB `Ping`, and make pool limits configurable.
9. **F-11**: Make `LocalStorage.Put` atomic (temp file + checked `Close()` + rename) before file uploads go live.
10. **F-10**: Validate `events.Timezone` with `time.LoadLocation` and close the lost-update gap on `events.Update`.

### Phase 3 — Maintainability & Test Coverage
11. **F-06**: Consolidate session authentication and RFC 9457 problem builders into `internal/platform/` (best done before adding `articles` or other new modules).
12. **F-14 & F-15**: Extract shared pgx/UUID/LIKE helpers into `internal/platform/db`, split `staff/repo_audit.go`, and stop silently swallowing invalid UUIDs.
13. **F-13**: Gate `/api/docs` & `/api/openapi.yaml` for non-production and cache spec bytes.
14. **F-12**: Add DB-free unit tests for `storage`, `jsonfield`, `config`, and core domain/service logic in `staff`, `taxonomy`, and `events`.

---

### What Should Remain Unchanged
- **Flat-file modular monolith & manual DI**: The `internal/modules/<domain>` layout (`domain.go`, `service.go`, `repo.go`, `handler.go`) and explicit constructor wiring in `cmd/api/main.go` are clean, idiomatic Go. Do **not** introduce a DI container or deeper sub-package hierarchies (`domain/`, `usecase/`, `infra/`).
- **Contract-first OpenAPI + `sqlc` + `pgx/v5`**: Strict server interfaces and explicit SQL queries are working well; do **not** introduce an ORM or hand-written router bindings.
- **Argon2id password hashing & `http.CrossOriginProtection`**: Both are well-implemented (including constant-time comparison and timing-safe dummy verification).
- **Staff last-active-admin concurrency control**: The `pg_advisory_xact_lock` + `FOR UPDATE` pattern in `staff/repo.go` and its concurrency tests in `staff/repo_test.go` are solid and should be kept as-is.
- **Beta-to-Production seams**: Keep `storage.Storage` and `platform/session` seams intact per `docs/STACK.md`, and keep rate limiting, OIDC, S3, and distributed caching deferred until their planned production slices.
