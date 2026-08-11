# LocalData production architecture

**Decision date:** 2026-08-11

**Scope:** Phase 0 architecture freeze; no product implementation is claimed

**Working name:** LocalData (brand and canonical domain are not approved)

## Product boundary

LocalData is an English-first, browser-local suite for inspecting, querying, and converting structured data. Its public tool pages must be useful, indexable static documents; its Data Workspace must perform file work in the browser without an application backend.

### Goals

- Let a user choose a local CSV, JSON, Parquet, or SQLite file and complete the advertised task without uploading that file.
- Serve unique static HTML for each ready tool intent while reusing one runtime workspace and one capability registry.
- Keep expensive parsing, querying, profiling, and conversion in the sole package-supplied official DuckDB Worker.
- Fetch only bounded row windows and summaries into React, and keep DOM node counts controlled through virtualization.
- Make privacy, accessibility, dependency licenses, performance evidence, and deployment-size limits release gates.
- Preserve separate approvals for this plan, implementation, local verification, commit, push, candidate deployment, production verification, and search indexing.

### Non-goals for MVP

There is no application backend, upload endpoint, user database, authentication, session, payment, subscription, server-side conversion, AI, remote URL fetch, cloud-drive import, cross-device sync, collaboration, Excel support, or placeholder UI for those capabilities. Large-file editing on mobile is not promised. No empty API route, database table, SDK, health endpoint, or disabled future-feature button is to be created.

### Release waves

| Wave | Routes | Indexation rule |
| --- | --- | --- |
| MVP | `/`, `/csv-viewer`, `/csv-sql-query`, `/csv-to-json`, `/json-to-csv`, `/csv-to-parquet`, `/parquet-viewer`, `/sqlite-viewer`, `/privacy`, `/licenses` | A tool route becomes indexable only when its real capability, unique English content, accessibility checks, privacy checks, and route QA pass. |
| V1 | `/parquet-to-csv`, `/parquet-to-json`, `/json-viewer`, `/json-formatter`, `/sqlite-browser`, `/sqlite-query`, `/data-converter`, `/terms` | Architecture catalog only. Tasks 1-10 create no definition, content, navigation, or route artifact for this wave. A later approved plan must provide independent gates. |
| V1.1 | `/large-csv-viewer`, `/csv-editor`, `/merge-csv`, `/csv-splitter`, `/tsv-viewer`, `/ndjson-viewer` | Out of the MVP implementation plan. Each route needs an independent functionality, benchmark, content, and QA gate. |

`/workspace` is a runtime route used after a user starts from the home page. It is always `noindex`, is excluded from the sitemap, and does not compete with the indexable tool pages.

## Runtime and trust boundaries

```mermaid
flowchart LR
    Search["Search crawler or visitor"] --> Static["Static site origin\nNext.js export HTML, JS, CSS, icons"]
    Static --> Page["SSG Tool Page\ncontent and metadata"]
    Page --> Registry["Tool Registry\ncontent and capability mapping"]
    Page --> Workspace["Client Data Workspace\nnoindex runtime"]
    File["User-selected File\nprivate browser object"] --> Provider["Workspace Provider\nin-memory handle lifecycle"]
    Provider --> Workspace
    Workspace --> Capability["Capability layer\nintent-specific orchestration"]
    Capability --> EngineClient["Main-thread DuckDbClient\nDataEngine + operation control"]
    EngineClient <-->|"package-owned async protocol"| Worker["Sole official DuckDB Worker\nsingle-thread bundle"]
    Worker --> DuckDB["DuckDB-Wasm module"]
    DuckDB --> SQLite["Pinned sqlite extension\nread-only MVP adapter"]
    Asset["Controlled large-asset origin\nversioned Wasm/extension objects"] -->|"GET only; no user data"| Worker
    Worker -->|"bounded Arrow batches and operation results"| EngineClient
    EngineClient -->|"row windows, schema, profiles, Blob exports"| Workspace
    Workspace --> Grid["Virtualized DataGrid"]
    Workspace --> Download["Local Blob download"]
    Workspace -.->|"question and schema summary only"| BFF["Future consented AI BFF\ndesign only, not Phase 1"]
    BFF -.->|"proposed SQL only"| Workspace
```

The static site origin is trusted to deliver audited application code. A separately configured large-asset origin is trusted only to deliver immutable, hash-recorded engine assets. The browser owns the selected `File`, in-memory engine state, optional explicitly consented local persistence, results, and downloads. Neither trusted origin receives file bytes or derived data.

## Static document versus runtime workspace

### Indexable Tool Page

`ToolPage` is generated at build time from a validated `ToolDefinition`. The exported HTML contains the breadcrumb, unique H1 and introduction, tool controls in their initial state, supported inputs and limits, instructions, visible FAQ content, related tools, and privacy/license links. Metadata, canonical URL, structured data, and internal links come from the same registry. A crawler must see the useful document without executing the data engine.

### Data Workspace

The workspace owns active client state: selected file handle, format evidence, engine lifecycle, active table, row-window queries, profiling, conversion/export progress, and cancel/reset. It is embedded into a tool page with that tool's configured capability, or opened at `/workspace` from the home page. It never supplies the SEO document body.

## Module boundaries

The boundaries below use a Module / Interface / Seam / Adapter vocabulary so dependencies can be tested rather than inferred from folder names.

| Module | Responsibility | Provides | May consume | Must not consume |
| --- | --- | --- | --- | --- |
| Tool Registry | Single source for routes, release wave, status, content, formats, capability, and link graph | `ToolDefinition`, validated lookup/list APIs | schema validator | page-local duplicate catalogs; engine code |
| Tool Page | Render a static task document and mount a client workspace | static page composition | validated registry entry, SEO builders, workspace shell | engine implementation; raw files |
| Capability layer | Convert an advertised user intent into Data Engine operations and UI affordances | capability descriptors and commands | `DataEngine`, registry capability ID | SEO content; hosting APIs |
| Data Engine contracts | Stable browser-data vocabulary | open source, schema, rows, profile, query, export, close contracts | shared data types | React, Next.js, SEO modules |
| DuckDB client adapter | Implement contracts for CSV/JSON/Parquet and queries on the main thread while delegating database work | `DataEngine` implementation | `AsyncDuckDB`, its connection, and the official DuckDB Worker | React rendering; server modules; a custom/nested engine Worker |
| SQLite adapter | Map verified SQLite read-only behaviors onto the shared engine | table/schema/preview operations | DuckDB official `sqlite` extension | write APIs in MVP; a second engine without ADR approval |
| Engine operation control | Add application `requestId`, progress phases, AbortSignal cancellation, redacted errors, and close semantics without another `postMessage` layer | typed operation/result map over `DataEngine` | engine contracts and `DuckDbClient` | DOM; package-private Worker messages |
| Official DuckDB Worker | Sole engine Worker and owner of the DuckDB-Wasm instance/connection execution | package-owned `AsyncDuckDB` message protocol | exact package Worker JS and Wasm assets | application protocol code; nested Workers; React |
| SQL policy | Turn raw user SQL into an opaque validated single `SELECT` or fail closed | `validateAndCanonicalize(rawSql) → ValidatedSelect` | engine-native parse AST and locked DuckDB configuration | UI rendering; raw SQL execution; string matching as the only control |
| Workspace Provider | Hold a `File` reference and explicit state machine at the client root | select, replace, reset, reselect-required state | capability layer, engine operation control | server serialization, URL state, persistence by default |
| DataGrid | Render bounded windows and accessible controls | row/column virtualization and request events | row-window DTOs | whole-file parsing; full dataset in React state |
| SEO | Build metadata, canonical, sitemap, robots, structured data, internal links | pure build-time functions | validated registry and brand config | user data; engine APIs |
| Privacy | Define asset allowlist, redaction, persistence consent, and network-test invariants | policies and verification helpers | build asset manifest | file contents, analytics SDK by default |

The Capability interface is the principal seam between a page/workspace intent and the engine. `DuckDbClient` is the single adapter at the engine seam; the official package-owned Worker protocol is below that interface, not duplicated by LocalData. The SQLite adapter is a replaceable adapter behind shared contracts. Pages only compose; definitions only describe; capabilities orchestrate; the official Worker computes.

## Core contracts frozen for implementation

The detailed field definitions in the approved master specification remain binding. Phase 1-10 must preserve these semantic requirements even if naming is refined:

- `DataEngine.open(file, options, signal)`, `getRows(request, signal)`, `getProfile(tableId, signal)`, optional `query(requestWithValidatedSelect, signal)`, `export(request, signal)`, and `close()`.
- Raw SQL is not a `DataEngine` input. Only the SQL-policy Module can construct the opaque `ValidatedSelect` consumed by `query`; validation failure never reaches `AsyncDuckDBConnection.query/send`.
- Row offsets are non-negative `bigint`; window limits are integers from 1 through 1,000. `TotalRows` is exactly `{ kind: 'known'; value: bigint } | { kind: 'unknown' }`. A `RowWindow` carries `{ columns, rows, offset: bigint, totalRows: TotalRows }` and never converts an unsafe count to `number`.
- When `totalRows.kind === 'known'` and `value <= BigInt(Number.MAX_SAFE_INTEGER)`, DataGrid may convert once for a finite virtualizer and `aria-rowcount`. When it is unknown or larger, DataGrid uses next/previous cursor-style windows, shows an exact formatted bigint or “Row count not calculated,” and omits a misleading finite scrollbar/ARIA count. A short final window may promote the count to known.
- Application operations have `requestId` and one of open, rows, profile, query, export, cancel, or close, but these envelopes stay above `DuckDbClient`; they are not sent through a second custom Worker. `DuckDbClient` maps them to official `AsyncDuckDB`/connection calls and narrows every result type.
- Active streaming work uses the connection's `send()` path. Abort calls `AsyncDuckDB.cancelPendingQuery()`; if it does not settle within the documented grace period, `AsyncDuckDB.terminate()` kills the sole official Worker. Recovery creates a new official Worker and re-registers the still-held `File`; `close()` is idempotent and releases the connection, registered buffers, object URLs, pending operations, and owned caches.

## Target repository structure

Each leaf below has one primary responsibility. New files must stay within the corresponding boundary.

```text
app/
  (site)/
    page.tsx                         # static home document and workspace entry
    [toolSlug]/page.tsx              # build-time ToolPage route adapter
    privacy/page.tsx                 # current-behavior privacy document
    licenses/page.tsx                # shipped-dependency notices
    terms/page.tsx                   # V1 terms document; absent until approved
  workspace/page.tsx                 # noindex client workspace route
  layout.tsx                         # global static shell and metadata defaults
  sitemap.ts                         # indexable canonical production URLs only
  robots.ts                          # production/preview crawling policy
components/
  site/                              # header, footer, breadcrumb presentation
  tool-page/                         # static ToolPage content sections
  workspace/                         # workspace state views and controls
  data-grid/                         # accessible row/column virtualization
  ui/                                # token-based primitive controls
tools/
  registry.ts                        # sole tool lookup and enumerations
  schemas.ts                         # ToolDefinition validation
  definitions/                      # one unique content definition per tool
  capabilities/                     # tool-intent orchestration descriptors
engines/
  contracts.ts                       # engine-neutral data contracts
  operation-control.ts               # app request IDs, progress, cancellation and errors
  duckdb/                            # main-thread AsyncDuckDB adapter, SQL policy and asset manifest
  sqlite-adapter/                    # read-only SQLite behavior over DuckDB
  lightweight-csv/                   # absent unless benchmark ADR gate passes
lib/
  files/                             # format evidence and safe file metadata
  download/                          # Blob lifecycle and sanitized filenames
  privacy/                           # allowlist and no-egress assertions
  errors/                            # redacted structured error mapping
seo/
  metadata.ts                        # metadata and canonical generation
  structured-data.ts                 # safe breadcrumb/conditional schema output
  internal-links.ts                  # related-link graph validation
types/                               # cross-module non-engine domain types
tests/
  unit/                              # pure contract and policy tests
  integration/                       # operation-control, engine and round-trip tests
  e2e/                               # browser, static HTML, and no-egress tests
  fixtures/                          # small licensed/generated behavior fixtures
  benchmarks/                        # reproducible generators and evidence harness
docs/
  decisions/                         # architecture decision records
  benchmarks.md                      # measured environments, p50/p95, limits
public/
  engine-workers/                    # exact package-supplied DuckDB Worker JS, never custom code
  wasm/                              # only deployable assets at or below host limit
```

An immutable large-asset manifest belongs with the DuckDB adapter, but the oversize objects themselves must not be committed to `public/` or emitted into the Cloudflare Workers Static Assets bundle. Their approved controlled-host location is supplied as build-time public configuration and validated against the manifest.

## Client-only file lifecycle

1. The user chooses or drops a single file through a real file input. The entry surface inspects extension, MIME, magic bytes, and a bounded parsing probe; no single signal is trusted.
2. A root client Workspace Provider keeps the live `File` reference in memory. It stores neither the raw file nor its original name in URL parameters, cookies, local/session storage, server state, logs, or analytics.
3. Client navigation opens the selected tool or `/workspace`. A full refresh loses the in-memory reference and produces an explicit “Choose the file again” state.
4. Only after the user starts a data operation does the client dynamically import `DuckDbClient`, choose a prototype-proven manual bundle, create exactly one official `Worker(bundle.mainWorker)`, construct `AsyncDuckDB(logger, worker)`, and instantiate the pinned Wasm. LocalData never wraps that Worker inside a custom Worker.
5. The main-thread client reads one `ArrayBuffer` from the still-held browser `File` and calls the official `AsyncDuckDB.registerFileBuffer` transfer path with an opaque workspace-local name. The transfer, detached-buffer behavior, peak-copy cost, cancellation, and recovery must pass the real browser prototype; no additional whole-file decode/object copy is allowed. The official Worker owns the transferred buffer and database execution, while the client returns only schema, progress, summaries, and bounded result windows. If this one-buffer path fails the 100 MB evidence gate, the architecture must be revisited rather than claiming large-file support.
6. Export returns a `Blob`; the UI creates a short-lived object URL, triggers a local download with a sanitized filename, then revokes it.
7. Cancel calls `AsyncDuckDB.cancelPendingQuery()` for the active streaming operation. Replace/reset/close cancels outstanding work, closes connections, drops registered buffers, calls `AsyncDuckDB.terminate()` on the sole official Worker, revokes object URLs, and returns the state machine to `idle`.

The explicit state sequence is `idle → validating → loading-engine → opening → profiling → ready → querying/converting/exporting → ready`; every active state can reach `cancelled` or `error`, and reset always reaches `idle`.

## Locked user-SQL policy

DuckDB's official security guidance treats untrusted SQL like shell or Python code because it can read/write files, access networks, load extensions, mutate configuration, and exhaust resources. CSV SQL is therefore a restricted local query language, not unrestricted DuckDB SQL.

The SQL-policy Module is the only interface accepting raw SQL. DuckDB's published JSON-AST functions and configuration controls are core-engine documentation, not evidence that the pinned Wasm build exposes or enforces each one. Consequently `/csv-sql-query` starts `BLOCKED`; the real browser capability/security prototype in Task 6 must prove every step below before any raw user query can execute. It must:

1. reject input over 32,768 UTF-8 bytes;
2. parse through a prepared, parameterized `json_serialize_sql(?)` call only if the pinned browser build proves that function is available; require exactly one `SELECT_NODE` and fail closed on parser errors or unknown AST shapes;
3. recursively allow only base table `data`, declared CTE aliases, joins and subqueries composed from them; reject table-function/external-scan nodes and every non-SELECT statement;
4. canonicalize the validated AST through the browser-proven JSON deserialization path and return an opaque `ValidatedSelect`; raw input never reaches query execution;
5. use token/keyword/function deny checks only for early diagnostics—not as the security control—and keep regression cases for comments, quoting, case, Unicode, and multiple statements;
6. use trusted adapter code to materialize the selected CSV into in-memory table `data`, unregister the source buffer, and verify that no registered path remains before the SQL feature is enabled; raw SQL never receives a file-backed table or path;
7. preload only the exact audited JSON/AST dependency if the prototype proves it is required and compatible, then test and set `autoinstall_known_extensions=false`, `autoload_known_extensions=false`, `allow_community_extensions=false`, `enable_external_access=false`, `enable_logging=false`, `threads=1`, `memory_limit='512MB'`, `max_expression_depth=250`, `allowed_directories=[]`, `allowed_paths=[]`, and `allowed_configs=[]`; set `lock_configuration=true` last and never enable unsigned extensions;
8. verify every locked value and failed mutation in the pinned browser build, and keep the feature blocked if a required control cannot be enforced or reported. `allowed_paths` is not a read-only grant, so it remains empty. `max_temp_directory_size` is not claimed as an effective Wasm control because the Wasm WebDB has no effective temp directory; `memory_limit` is only defense in depth;
9. cap a preview at 10,000 rows, each UI row window at 1,000, query wall time at 15 seconds, cancellation grace at 2 seconds, and a streamed CSV/JSON result export at 256 MiB/60 seconds. The connection uses `send()` and cancellation uses `AsyncDuckDB.cancelPendingQuery()`; on grace expiry, terminate the sole Worker and rebuild the session;
10. expose export only through an engine-owned bounded result-to-`Blob` stream over the already validated canonical select. It exposes no output path and does not use user `COPY`.

Red-first tests must cover `ATTACH`/`DETACH`, `COPY` in both directions, `EXPORT`/`IMPORT`, `INSTALL`/`LOAD`/autoload, `SET`/`RESET`/`PRAGMA`, secrets, DDL/DML, external table functions, HTTP/S3/file URLs, globs, file writes, multi-statements, parser bypass forms, configuration mutation, deep/recursive/generator/Cartesian/huge-result abuse, result/window limits, timeout, cancellation, termination and recovery. Each denied query must produce no external request, no new/changed virtual file, no extension load, no locked-setting change, and no surviving runaway Worker. If AST serialization/canonicalization or any required setting is unavailable in the selected build, `/csv-sql-query` remains `BLOCKED`; the fallback is an independently reviewed parser/sandbox decision, never raw execution or regex/token filtering.

Primary sources: [DuckDB security overview](https://duckdb.org/docs/current/operations_manual/securing_duckdb/overview), [securing extensions](https://duckdb.org/docs/current/operations_manual/securing_duckdb/securing_extensions), [configuration settings](https://duckdb.org/docs/stable/configuration/overview), and [SQL AST JSON serialization](https://duckdb.org/docs/current/data/json/sql_to_and_from_json).

## Dynamic loading and asset hosting

Initial HTML routes load no DuckDB-Wasm, SQLite engine, SQL editor, or conversion engine. The first applicable file action dynamically imports the main-thread `DuckDbClient`; after a real browser prototype chooses the compatible manual bundle, it creates the one package-supplied official Worker and instantiates the pinned `@duckdb/duckdb-wasm@1.32.0` module. A custom outer/nested engine Worker is prohibited.

The package's raw `duckdb-coi.wasm` (33,968,067 bytes), `duckdb-eh.wasm` (34,242,586 bytes), and `duckdb-mvp.wasm` (39,362,651 bytes) all exceed Cloudflare Workers Static Assets' 25 MiB (26,214,400-byte) per-file limit. Asset decisions follow this order: install the exact package after the dependency recheck; run a local browser prototype against its unmodified candidate bytes; select one passing single-thread Worker/Wasm pair; lock hashes/bytes/provenance; generate an owner provisioning request; pause for a separately authorized owner to provision it; then verify the candidate origin. An implementation agent must not create or mutate R2/bucket/domain/origin state. Therefore:

- Next.js static HTML, normal JS/CSS, the exact package-supplied official Worker script, and assets that pass the limit stay on Workers Static Assets.
- Oversized DuckDB Wasm and any oversized extension object use a project-controlled, version-pinned R2 custom domain or independently controlled static origin approved by the owner.
- The application chooses one necessary compatible bundle; it must not download all variants.
- Every remote engine object has an exact URL, byte size, SHA-256, MIME type, license, and cache policy in an immutable manifest. Floating public CDNs and runtime version resolution are prohibited.
- The host must be verified for `application/wasm`, CORS, CSP, CORP/COEP behavior, `GET`/`HEAD` only, immutable caching, privacy disclosure, and failure behavior before the first engine feature can pass.
- A build check scans every final `out/` file, fails anything over 25 MiB, and separately proves every manifest object is intentionally external. Compression does not waive the stored-object limit.

The official DuckDB `sqlite` extension is also mirrored, pinned, hash-recorded, and loaded from a controlled origin only after the user opens SQLite. No unreviewed extension repository request is allowed at runtime.

## Capability detection and graceful degradation

The public static document, navigation, privacy, and licenses pages remain usable without the data runtime. Before enabling file work, a client-only capability check records only feature booleans—not user data.

| Capability | Level | Degradation |
| --- | --- | --- |
| Secure context, `File`, file input, `Blob`, `URL.createObjectURL`, `Worker`, WebAssembly, `AbortController` | Required | Show a specific unsupported-browser state while leaving the static document accessible. |
| `Blob.stream()` and supported file-registration APIs | Preferred | Use the validated lower-copy fallback; warn or reject before a predicted unsafe memory path. |
| OPFS / Storage API | Optional and consent-gated | Session-only processing remains available. No save promise is shown. |
| File System Access API handle | Optional | Fall back to a normal `File`; refresh requires reselection. |
| `SharedArrayBuffer` / cross-origin isolation | Not required | Keep the default single-thread bundle. No loss of advertised MVP behavior. |
| JavaScript disabled | Runtime unavailable | SSG content, limits, privacy, and navigation remain readable; controls state that JavaScript is required locally. |

Capabilities and browser families are not proxies for performance. File-size warnings and supported claims come only from the benchmark evidence described below.

## Performance and compatibility evidence plan

### Reproducible matrix

- CSV: generated 10 MB, 100 MB, and 500 MB sets covering narrow/wide rows, quoted newlines, Unicode, and sparse nulls.
- JSON/NDJSON: generated 10 MB and 100 MB object data.
- Parquet: generated multi-row-group files with strings, integers, bigint-range values, decimals, timestamps, and nulls.
- SQLite: generated database with multiple tables, a view, indexes, and one larger table.
- Browsers: current stable desktop Chrome, Edge, Firefox, and Safari. WebKit automation does not substitute for real Safari memory/device checks.

For each environment, record hardware, OS, browser build, cold/warm status, asset cache state, file generator seed/hash, engine version, time to first preview, open/query/sort/export p50 and p95, peak memory where observable, long tasks, cancel latency, DOM node peak, close/reopen behavior, and failures. Phase 5 records initial 10/100 MB CSV evidence; a 500 MB claim is reserved for the V1.1 Large CSV gate.

### Budgets and claim rules

- Before file choice, the network log contains no DuckDB/SQLite Wasm or extension request.
- Content-page targets are LCP ≤ 2.5 s, INP ≤ 200 ms, and CLS ≤ 0.1 on the documented mobile device/network profile.
- Parsing remains cancellable and the UI remains responsive; the exact responsiveness threshold is approved with the reference test device before marketing review.
- DataGrid DOM node count is automatically bounded under a documented viewport and overscan setting.
- Every final Workers Static Assets object is ≤ 26,214,400 bytes.
- No “opens X MB/GB,” speed, browser, offline, or persistence statement is publishable without matching measured evidence. “Designed for large files” may be used with a linked limitations page, but it is not proof of a capacity.
- Automated-only Safari, unknown memory peaks, and untested device classes are `NOT_VERIFIED`, never inferred as passing.

## Privacy, security, and accessibility architecture

The enforceable network and redaction rules are specified in [privacy-model.md](./privacy-model.md). File bytes, paths, names in telemetry, schema/columns, cells, SQL, results, and exports are prohibited egress. Cell and error content render as text; download names are sanitized; SQLite is read-only; optional browser persistence requires explicit user consent and clear/export controls.

The UI target is WCAG 2.2 AA. Keyboard access, focus order, a real file input, accessible names, low-noise live status, contrast, 200% zoom, reduced motion, touch targets, and the virtualized grid's semantics all require automated and manual evidence. Axe is a partial automation aid, not a WCAG conformance certificate.

## Future AI BFF boundary (design only)

No AI route or SDK is authorized in Phase 1-10. If separately approved later, the browser may send a user question and schema summary only after an explicit, content-specific consent step. A thin authenticated/rate-limited BFF would hold the provider secret and return proposed SQL. The user reviews that SQL; DuckDB executes it locally. File bytes, rows, cell values, result data, and sample data remain local by default. Any proposal to transmit samples reopens the privacy ADR, threat model, consent UI, E2E assertions, and publication copy before implementation.

## Decisions frozen in Phase 0

1. Use Next.js App Router static export for the MVP and do not depend on unsupported server features.
2. Use Cloudflare Workers Static Assets for deployable output assets, but externalize only host-oversize, audited engine objects to a controlled versioned origin.
3. Use exactly one package-supplied, single-thread official DuckDB Worker created by the main-thread `AsyncDuckDB` client after interaction; never add a custom outer/nested engine Worker or require cross-origin isolation.
4. Use the DuckDB official `sqlite` extension through a read-only adapter for MVP, subject to fixture compatibility gates.
5. Use one Tool Registry and one Workspace; keep SEO content outside the engine.
6. Default to session-only in-memory file handling. OPFS/IndexedDB is optional, explicit, and not a backup.
7. Ship without behavior analytics or third-party runtime scripts unless an owner approves a named provider and the privacy/tests are revised.
8. Treat English, light theme, WCAG 2.2 AA, local processing, exact-version assets, and evidence-gated performance claims as release constraints.
9. Treat user-authored SQL as untrusted code: `/csv-sql-query` remains blocked until the pinned-browser security prototype proves that only one AST-validated, canonicalized `SELECT` over an in-memory `data` table can reach a locked, resource-bounded DuckDB session.

## Risks and reversal criteria

| Risk | Current control | Reversal or stop trigger | Phase 0 status |
| --- | --- | --- | --- |
| DuckDB Wasm exceeds primary host limit | Split controlled asset hosting and manifest gate | No approved compliant asset origin, an object cannot be served immutably with required headers, or a final asset unexpectedly exceeds its host limit | `PARTIAL`—sizes verified; host not selected or upload-tested |
| DuckDB npm/release drift | Pin npm-installable `1.32.0`; install-time official recheck | A stable compatible npm release supersedes it or a security advisory requires change | `PASS` for snapshot; future install `NOT_VERIFIED` |
| SQLite behavior differs from desktop extension | Read-only adapter plus real compatibility fixtures | Views/types/corrupt-file/read-only gates fail materially | `NOT_VERIFIED` until browser integration tests |
| Browser memory copies defeat large-file goals | File registration, Worker ownership, row windows, measured peaks | 100 MB baseline cannot remain responsive/recover cleanly | `NOT_VERIFIED` until benchmarks |
| User SQL escapes the local dataset or exhausts the runtime | Proposed engine-native AST allowlist, no registered path, locked external/extension/config settings, caps, cancel-then-terminate | Any required control is unavailable in pinned Wasm, or a denied query causes I/O/network/extension/config mutation or unrecoverable timeout | `BLOCKED` until Task 6 pinned-browser security suite passes |
| Static export feature mismatch | Ban runtime server features and inspect `out/` | Approved requirement needs auth, server mutation, dynamic route behavior, or request-time rendering | `PASS` as architecture constraint |
| Privacy claim exceeds evidence | Canary network audit and no third-party scripts | Any request contains prohibited data or unapproved endpoint | `NOT_VERIFIED` until built E2E |
| Thin/duplicated SEO pages | Registry validation plus human unique-intent review | Content/function gate incomplete | `NOT_VERIFIED` until page review |

## Owner decisions required before their gates

| Decision | Needed by | Default if not approved |
| --- | --- | --- |
| Provision the prototype-selected, locked Wasm at an approved R2 custom domain or other controlled origin and return the ownership/header/log/rollback receipt | After local prototype and asset lock; before Phase 5 candidate acceptance | Implementation may use the local package-asset harness only; no CSV feature can be called complete and no agent may provision external state. |
| Approve final brand, domain, canonical base URL, trailing-slash policy, and production social metadata | Before production indexation, not MVP coding | Keep a single working-name configuration; previews remain `noindex`. |
| Confirm no behavior analytics for MVP, or approve an exact provider/data contract | Before adding any analytics dependency or claim | No analytics or third-party runtime script. |
| Approve reference devices, network profile, and responsiveness/memory thresholds | Before performance acceptance and marketing review | Report observations as `NOT_VERIFIED`; publish no numeric capacity. |
| Select CSV formula-injection export behavior: explicit warning plus opt-in escaping, or another reviewed policy | Before Phase 5 export acceptance | Block CSV export acceptance; never silently mutate data. |
| Approve English launch copy and human unique-intent review | Before an individual route becomes indexable | Route remains `noindex` and outside the sitemap. |
| Complete final trademark/domain, license-notice, and privacy/legal review | Before production deployment/indexation | Candidate artifacts only; no release. |

## Primary references

- [Next.js static export](https://nextjs.org/docs/app/guides/static-exports)
- [Cloudflare Workers Static Assets](https://developers.cloudflare.com/workers/static-assets/)
- [Cloudflare Workers platform limits](https://developers.cloudflare.com/workers/platform/limits/#static-assets)
- [Cloudflare Next.js on Workers / OpenNext](https://developers.cloudflare.com/workers/framework-guides/web-apps/nextjs/)
- [DuckDB-Wasm deployment](https://duckdb.org/docs/current/clients/wasm/deploying_duckdb_wasm)
- [DuckDB-Wasm instantiation](https://duckdb.org/docs/current/clients/wasm/instantiation)
- [DuckDB-Wasm `AsyncDuckDB` interface](https://shell.duckdb.org/docs/classes/index.AsyncDuckDB.html)
- [DuckDB security overview](https://duckdb.org/docs/current/operations_manual/securing_duckdb/overview)
- [DuckDB SQL AST JSON serialization](https://duckdb.org/docs/current/data/json/sql_to_and_from_json)
- [DuckDB-Wasm extensions](https://duckdb.org/docs/current/clients/wasm/extensions)
- [DuckDB SQLite import guide](https://duckdb.org/docs/stable/guides/database_integration/sqlite)
- [MDN Origin Private File System](https://developer.mozilla.org/en-US/docs/Web/API/File_System_API/Origin_private_file_system)
- [MDN storage quotas and eviction](https://developer.mozilla.org/en-US/docs/Web/API/Storage_API/Storage_quotas_and_eviction_criteria)
- [WCAG 2.2](https://www.w3.org/TR/WCAG22/)
