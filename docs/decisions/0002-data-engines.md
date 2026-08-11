# ADR 0002: DuckDB-Wasm data engine and Worker lifecycle

- **Status:** Accepted with benchmark/asset gates; CSV SQL blocked pending pinned-browser security proof
- **Date:** 2026-08-11
- **Decision owners:** LocalData product/architecture owner

## Context

The MVP must open CSV, JSON, Parquet, and SQLite; expose schema and bounded rows; search/sort/profile; run CSV SQL; and export real CSV, JSON/NDJSON, or Parquet files. These operations must stay in the browser, remain cancellable, avoid blocking React's main thread, and reuse one capability pipeline rather than copy parser logic per route.

Large browser files are constrained by WebAssembly linear memory, JavaScript objects/strings, Arrow/results, export Blobs, and copies between `File`, Worker, engine, and UI. A theoretical Wasm memory ceiling is not a supported file size. Returning the full dataset to React or adding a full decoded string/object graph beside the one transferred source buffer would defeat the architecture.

DuckDB-Wasm provides an asynchronous API backed by its own Web Worker. The official instantiation sequence creates a browser `Worker` from the selected DuckDB bundle, passes that Worker to `new AsyncDuckDB(...)`, and then instantiates the Wasm module. Adding an application Worker around that sequence would create an unnecessary outer/nested Worker and make file registration, cancellation, termination, and asset ownership ambiguous.

DuckDB's security documentation treats untrusted SQL as executable code: it can read and write files, access the network, load extensions, mutate configuration, and exhaust resources. DuckDB-Wasm is a useful browser sandbox, but DuckDB states that its settings are defense-in-depth rather than a complete sandbox. The CSV SQL feature therefore needs a closed, parse-tree-based policy plus engine, browser, resource, and lifecycle controls; a keyword blacklist alone is not an authorization boundary.

The public async Wasm API exposes tokenization but not a SQLite-style per-statement authorizer callback. This ADR therefore treats DuckDB's SQL-to-JSON SELECT serializer as a candidate version-pinned validation component, not an assumed security API; raw SQL stays disabled until its exact-build red tests and canonical round trip pass.

DuckDB-Wasm's multithread bundle remains experimental and requires cross-origin isolation/`SharedArrayBuffer`; the MVP does not need that dependency.

## Decision

1. Use exact-pinned `@duckdb/duckdb-wasm@1.32.0` as the primary MVP data engine, subject to the official-version recheck and large-asset controls in [ADR 0001](./0001-static-runtime.md).
2. Freeze one non-nested topology: a lazily imported **main-thread `DuckDbClient`** creates exactly one official DuckDB engine `Worker`, constructs `AsyncDuckDB(logger, worker)`, and calls `instantiate(mainModule, null)`. The selected single-thread MVP or exception-handling bundle is allowed; the threads bundle and `pthreadWorker` are not. There is no application `duckdb.worker.ts`, outer engine Worker, nested Worker, or application `postMessage` protocol.
3. Keep `DataEngine` and request-specific result types as the application seam, implemented by the main-thread client with ordinary method calls and promises. DuckDB-Wasm's own `AsyncDuckDB`/`AsyncDuckDBConnection` protocol is the only Worker protocol. UI/capability modules cannot import DuckDB classes, retain connections, send Worker messages, or receive raw Arrow/engine error objects.
4. The main-thread lazy loader owns the exact asset manifest and lifecycle references: bundled DuckDB JS client chunk, selected official Worker JS URL, selected Wasm URL, optional approved extension URLs, the `Worker`, `AsyncDuckDB`, connections, registered synthetic names, pending request map, and revocable object URLs. The official Worker executes the engine and instantiates Wasm. No runtime floating CDN URL or user-derived asset URL is accepted.
5. Do not request the client chunk, Worker JS, Wasm, or extension before the user selects a relevant file or starts a relevant operation. Static tool content remains functional if the engine is unavailable.
6. Register a browser `File` under an application-generated synthetic name by reading one `ArrayBuffer` and using the official `AsyncDuckDB.registerFileBuffer` transfer path. The workspace provider retains the original `File` for hard-kill recovery; the sent buffer is treated as transferred/detached and is not duplicated or decoded wholesale. `registerFileURL`, `registerFileHandle`, and `registerOPFSFileName` are outside the frozen MVP source path. Before enabling raw CSV SQL, trusted adapter SQL materializes the source as `main.data`, calls `dropFile` for the registered buffer, and proves that the query profile has no accessible file path. The prototype and 10/100 MB benchmark must measure the required source-buffer copy/transfer; failure blocks capacity claims and may reverse this choice.
7. One active workspace owns one engine Worker. A file replacement, security-profile change, fatal error, cancellation escalation, or close ends that ownership and creates a fresh Worker on the next operation; locked settings and registered names are never recycled across sources.
8. Return schema, table summaries, progressive profiles, and bounded row/result windows. Do not send a full table, unbounded query result, or entire converted dataset into React state. User-query CSV/JSON export consumes bounded `send()` batches through an engine-owned operation and builds one capped local `Blob`; it exposes no output path and never uses user `COPY`. Format conversions that inherently create an engine file may use trusted adapter-owned fixed output names only in capabilities that accept no raw SQL, followed by `copyFileToBuffer`, drop, and lifecycle tests.
9. Execute search, sort, and filter against the complete active dataset through engine calls unless UI copy explicitly and truthfully identifies a current-result-only operation. Virtualization controls rendering, not data semantics.
10. Use the streaming/pending path (`AsyncDuckDBConnection.send`) for cancellable or potentially expensive work. An `AbortSignal` targets the owning request and calls `AsyncDuckDB.cancelPendingQuery()`; a missed cancellation deadline terminates the entire engine through `AsyncDuckDB.terminate()`, invalidates every request/source/connection, and requires a clean reopen. `query()` is limited to short, trusted setup/audit statements that do not accept user SQL.
11. Close is idempotent and ordered: stop accepting requests, cancel active work, settle/reject pending promises in the application request map, close connections, drop registered files and generated outputs, revoke object URLs, call `AsyncDuckDB.terminate()`, and clear references. Do not separately call the raw Worker's `terminate()` after `AsyncDuckDB.terminate()`; the official API owns that Worker termination. Do not use `reset()` as a security recovery shortcut: reset/reopen must be treated as a new database that requires the full bootstrap, registration, and policy audit, so fatal/cancel escalation uses terminate-and-recreate.
12. Apply the locked user-SQL policy below only to the MVP CSV SQL capability. All other capability SQL is private, adapter-generated SQL assembled from typed/escaped identifiers and fixed templates. Adding raw SQL over JSON, Parquet, SQLite, OPFS, remote URLs, or multiple sources requires an ADR amendment and a new threat-model/test gate.
13. Profile in stages: return row/schema/preview as soon as safe, then optional expensive null/distinct/min/max work. Expensive profiling must not block first preview.
14. Keep Papa Parse absent by default. Add `papaparse@5.5.4` and its types only if a reproducible small-CSV benchmark shows an owner-approved material improvement and all advertised CSV dialect, type, malformed-row, cancellation, and export semantics match the DuckDB path.

## Contract invariants

- `open(File, OpenOptions, AbortSignal)` validates combined extension/MIME/magic/probe evidence and returns a stable data-source ID plus table summaries. It never exposes or accepts a user-controlled local/remote path.
- `getRows({ tableId, offset, limit, sort, filters, search }, signal)` uses a non-negative `bigint` offset, integer limit from 1 through 1,000, and returns bounded records plus `TotalRows = { kind: 'known'; value: bigint } | { kind: 'unknown' }`. An unsafe count is never represented as `number`.
- DataGrid converts a known count to `number` only at or below `Number.MAX_SAFE_INTEGER`, where finite virtualization and `aria-rowcount` are valid. Unknown or larger counts use next/previous windows, show an exact bigint or “Row count not calculated,” and omit a misleading finite scrollbar/ARIA count. A short final window may promote an unknown count to known.
- `getProfile(tableId, signal)` may return an explicitly incomplete profile and later refresh; count availability uses the same `TotalRows` union, not `null` or an invented value.
- `query({ sourceId, select: ValidatedSelect }, signal)` exists only on the CSV SQL capability boundary. Only the SQL-policy Module can construct the opaque `ValidatedSelect`; raw SQL is not a `DataEngine` input. The call applies a preview ceiling, exact `TotalRows`, timing/truncation, and never logs or places SQL in a URL. There is no public `query(string)` or `unsafeQuery(string)` escape hatch.
- Trusted engine SQL is private to the adapter, uses fixed statement shapes plus bound values or strictly encoded synthetic identifiers, and is not callable with a capability-provided SQL string.
- `export(request, signal)` accepts a typed format/options request, not a path or SQL string. A user-query export refers to an in-memory accepted validated-query ID, rechecks that opaque record, streams bounded result batches into a capped CSV/JSON `Blob`, and exposes no VFS path or `COPY`. Other trusted conversions may use a fixed synthetic engine output, which is copied, dropped, and independently reopened in tests.
- `close()` is safe after success, cancellation, error, partial open, fatal Worker termination, or an earlier close.
- Client progress includes a named phase, completed value, and known total or `null`. Do not fabricate percent completion when the engine cannot supply a denominator.
- The main-thread client maps official Worker/engine errors to allowlisted codes/messages/details before returning them to capability/UI code. Error payloads contain no file name, schema value, cell value, SQL, result data, raw engine object, or engine stack; normal typed result DTOs are a separate path. Neither path reaches telemetry or a URL.

## Locked user-SQL policy

### Scope and default

User SQL is **deny by default** and is enabled only for one CSV source exposed as `main.data`. If any bootstrap assertion, parser/AST assertion, configuration setting, asset check, cancellation check, or attack-corpus test is unavailable or fails on the exact pinned build/browser, the SQL editor may remain visible as unavailable guidance but no user SQL reaches `send()` or `query()`.

The initial policy constants are implementation invariants, not user settings:

| Limit | Locked value |
| --- | --- |
| DuckDB threads | `1` |
| DuckDB memory limit | `512MB` |
| UTF-8 SQL input | 32,768 bytes |
| Parsed AST nodes | 1,000 |
| Subquery depth / CTE count / join count | `8` / `8` / `4` |
| Preview rows | 10,000 plus one truncation sentinel |
| DataGrid row window | 1,000 |
| Streamed CSV/JSON result export | 256 MiB and 60,000 ms |
| Interactive execution deadline | 15,000 ms |
| Cancellation grace before Worker termination | 2,000 ms |

Changing these values requires benchmark evidence and an ADR update; UI input cannot override them. DuckDB documents that some operations allocate outside its buffer manager, so `memory_limit` does not bound every possible allocation. Current DuckDB-Wasm source disables DuckDB's temporary directory, so `max_temp_directory_size` is not claimed as an effective Wasm control or storage boundary. Worker isolation and termination remain required.

### Trusted bootstrap, then irreversible lock

After the user chooses the CSV and before accepting SQL, the client performs this sequence with no user-provided statement, path, extension name, repository, or option:

1. Instantiate the single-thread bundle with `DuckDBConfig.path = ':memory:'`, `maximumThreads = 1`, `allowUnsignedExtensions = false`, no OPFS, and no pthread Worker.
2. Immediately apply the fixed `threads`, `memory_limit`, and `max_expression_depth` values before processing the untrusted file, and set `allow_community_extensions = false`.
3. Point the extension repository at the approved pinned controlled origin and load only the official `json` extension needed for `json_serialize_sql`/`json_deserialize_sql`. If the exact build already links it, record that instead of fetching it. The approved loaded set is the verified static baseline of the selected bundle plus `json`; no other dynamic extension is permitted in the CSV SQL profile. Then disable extension autoinstall and autoload before reading the source.
4. Generate one unguessable source ID but map it to a fixed, extension-correct virtual name such as `localdata-source.csv`. Read one source `ArrayBuffer`, transfer it through `registerFileBuffer`, and treat the sent buffer as detached; never call `registerFileURL`, `registerFileHandle`, or `registerOPFSFileName` for an MVP user source.
5. Create a physical in-memory `main.data` table with trusted adapter SQL over the registered source; identifiers and CSV options come from typed validated values, never raw SQL fragments. Close the trusted ingestion connection, call `dropFile('localdata-source.csv')`, and prove that direct reads and overwrites of the former source name fail. This engine-side materialization is specific to the raw-SQL sandbox and is included in its memory/size benchmark; it does not create a full JavaScript object graph.
6. Finish the lock and then audit all settings before the first user statement. The complete ordered configuration is:

```sql
SET threads = 1;
SET memory_limit = '512MB';
SET max_expression_depth = 250;
SET allow_community_extensions = false;

-- Load/verify only the controlled json extension here.
SET autoinstall_known_extensions = false;
SET autoload_known_extensions = false;

-- Register, materialize main.data, close ingestion, and drop the source here.
SET allowed_directories = [];
SET allowed_paths = [];
SET enable_external_access = false;
SET enable_logging = false;
SET allowed_configs = [];
SET lock_configuration = true;
```

DuckDB's file-access check authorizes a path without a read-versus-write mode; an allowed input could therefore also become a `COPY TO` target. The raw-SQL profile deliberately keeps both `allowed_paths` and `allowed_directories` empty after materializing and dropping the input. It has no source file, output file, URL registration, OPFS registration, or writable path.

Query-result export is an engine-owned operation over the already accepted opaque query ID, not a privilege toggle. It repeats validation of the stored canonical SELECT, uses `send()` to consume bounded batches, enforces the 256 MiB/60-second cap while building a local CSV/JSON `Blob`, and exposes no path or user `COPY`. A failed cap/cancel terminates and rebuilds the sole official Worker. Adding Parquet or any path-based user-query export requires a new security decision and red tests.

After locking, a trusted audit query must confirm every value through `current_setting`/`duckdb_settings`, confirm the loaded-extension set contains no unapproved dynamically loaded extension, and verify a probe `SET`, external read, external `ATTACH`, and `COPY` fail. `lock_configuration` is defense-in-depth, not the SELECT authorizer: current DuckDB source has built-in exceptions for `schema` and `search_path`, and the pinned build must be red-tested rather than assumed identical. The AST gate denies all configuration mutation regardless. Because the lock is irreversible for the active database, source replacement tears down the Worker instead of trying to unlock/reconfigure it.

### Parse-tree authorization and canonical execution

Text matching may provide an early friendly error, but it never authorizes execution. The hard gate is:

1. Reject input over the byte limit before parsing.
2. Pass the SQL as a **bound value** to the fixed trusted statement `SELECT json_serialize_sql(?)`; never concatenate it into that statement. This parses SQL but does not execute the user's statement.
3. Require `error = false` and exactly one serialized statement. Recursively traverse the entire returned JSON AST with an unknown-deny schema pinned to `@duckdb/duckdb-wasm@1.32.0`; reject an unknown/missing node, class, modifier, field shape, function, relation, catalog, or schema.
4. Allow only a single read-only SELECT tree composed of projection, literals, column references, casts, `CASE`, filters, grouping, ordering, bounded joins, non-recursive CTEs/subqueries, and limits. Every base-table reference must resolve to `main.data` or a CTE declared inside the same accepted tree. There are no table-function or replacement-scan relation nodes.
5. Maintain a version-controlled closed function/operator allowlist. The initial set is SQL comparison/boolean/arithmetic operators plus `abs`, `ceil`, `floor`, `round`, `lower`, `upper`, `length`, `trim`, `ltrim`, `rtrim`, `substr`, `substring`, `concat`, `coalesce`, `nullif`, `greatest`, `least`, `date_part`, `strftime`, `count`, `sum`, `avg`, `min`, `max`, `row_number`, `rank`, and `dense_rank`. A name is admitted only if every overload reachable for accepted source/argument types in the pinned build has been reviewed as side-effect-free; otherwise the entire name is denied. Unknown names are denied even when they resemble an allowed name.
6. Enforce the AST node, depth, CTE, and join limits. Recursive CTEs, dynamic SQL, macros, user-defined functions, sampling from external relations, and unknown syntax are denied.
7. Convert the exact accepted AST back to canonical SQL with a bound call to `json_deserialize_sql(?)`. Execute that canonical SQL, not the original text, inside the generated wrapper `SELECT * FROM (<canonical-select>) AS __localdata_result LIMIT 10001` through `send()`.

The parser serializer is itself a versioned security dependency. Its availability, SELECT-only behavior, AST schema, round-trip semantics, and rejection corpus must pass on the pinned Wasm/JSON-extension pair before user SQL is enabled. `json_execute_serialized_sql` is not exposed or used for user execution.

### Explicit deny behavior and defense-in-depth

| Capability | Authorization behavior | Independent backstop |
| --- | --- | --- |
| Multiple/non-SELECT statements | Deny unless the parsed result contains exactly one accepted SELECT AST. This rejects DDL, DML, transaction control, `CALL`, `PREPARE`/`EXECUTE`, macros, secrets, `VACUUM`, and database export/import. | Canonical execution uses only the accepted AST; the original string is never executed. |
| `ATTACH` / `DETACH` | Always deny, including SQLite/Postgres/MySQL aliases and URL/file targets. | `enable_external_access = false`; the raw-SQL profile has no allowed or registered path and no unapproved network/storage extension. |
| User `COPY` or file writes | Always deny `COPY`, `EXPORT DATABASE`, and any write statement. | Raw-SQL profile has no allowed path and no OPFS. User-query export streams bounded accepted-query batches to a capped local Blob and exposes no engine output path. |
| `INSTALL`, `FORCE INSTALL`, `LOAD`, extension update/autoload | Always deny statements and extension-management/table functions. | Unsigned false at open; community, autoinstall, and autoload false; external access false; configuration locked; only preloaded pinned `json` is approved. DuckDB-Wasm `INSTALL` being a no-op does not make it allowed because `LOAD` fetches/executes extension Wasm. |
| External table functions, replacement scans, file shorthand, URLs | Deny every table-function/replacement-scan relation, including `read_csv*`, `read_json*`, `read_parquet*`, `read_text`, `read_blob`, `glob`, `sqlite_scan`, `postgres_scan`, `mysql_scan`, `query`, and `query_table`; deny a path/URL relation even when quoted as a table. | External access false, empty path/directory allowlists, no registered file/URL/OPFS, and browser request interception/CSP allow only pinned engine assets loaded before SQL. Inert scalar string values are not network authority. |
| Configuration/catalog introspection or mutation | Deny `SET`, `RESET`, `PRAGMA`, `current_setting`, `duckdb_settings`, `duckdb_extensions`, `duckdb_secrets`, `pragma_*`, and all `duckdb_*`/information-schema relations/functions. | `allowed_configs = []` plus `lock_configuration = true`; no secrets are created. |
| Resource abuse | Deny recursive CTEs, generators/table functions, unknown functions, oversized/deep ASTs, and excess joins; cap returned rows and consume bounded record batches. | One thread, fixed buffer-manager limit, 15-second watchdog, 2-second cancellation grace, and forced Worker termination/reopen. |

An allowed query can still be computationally expensive. On deadline or user cancel, stop consuming batches and call `AsyncDuckDB.cancelPendingQuery()`. If cancellation has not acknowledged and settled the request within two seconds, call `AsyncDuckDB.terminate()` and mark the entire client closed; never reuse a potentially inconsistent connection. A Worker crash, out-of-memory condition, failed policy assertion, unexpected network request, or unexpected output file follows the same terminate-and-reopen path.

## Memory and copy constraints

- Never keep both a full `ArrayBuffer` and a full decoded string/object graph as the routine CSV/JSON path.
- Never clone an unbounded Arrow/result table from the official Worker into application state. Convert only the requested row window/batch to UI DTOs.
- Enforce maximum row-window and query-preview sizes at the client/adapter boundary, not just in DataGrid.
- `registerFileBuffer` transfers its buffer in the pinned source, so the sender treats it as detached and does not retain a duplicate; measure the browser `File` read, transfer, Worker ownership, and peak memory.
- Raw-SQL bootstrap materializes one engine-side table and then drops the registered file. Its source scan plus table storage must be included in peak-memory evidence; it may fail the SQL availability gate even when non-SQL preview remains supported.
- User-query export must include streamed result batches and the capped final Blob in peak-memory evidence. Cancel/error must not retain a partial Blob; path-based conversions separately test engine-output drop and `copyFileToBuffer` cleanup.
- File replacement terminates the source-specific locked Worker before the new source becomes ready.
- Benchmark 10 MB and 100 MB CSV in Phase 5 and keep 500 MB as the separately reviewed Large CSV evidence gate. Record time-to-preview, p50/p95, peak memory where observable, long tasks, cancel latency, forced-termination recovery, and close/reopen recovery.

## Alternatives considered

### Wrap AsyncDuckDB in a custom application Worker

Rejected. Official instantiation already creates the engine Worker and passes it to `AsyncDuckDB` on the caller thread. An outer Worker would either create a nested Worker or become a redundant proxy, complicating browser support, file-handle cloning, cancellation, errors, and termination. The typed application seam remains on the main thread.

### Authorize SQL with a keyword/regular-expression blacklist

Rejected. Comments, quoting, aliases, nested syntax, table functions, dynamic SQL, and future grammar changes make text matching an unsafe authorization mechanism. The selected policy parses to a version-pinned AST, denies unknown nodes/functions, executes only canonical SQL reconstructed from the accepted AST, and retains independent engine/browser controls.

### Allow arbitrary SQL after setting `enable_external_access = false`

Rejected. DuckDB explicitly describes its settings as defense-in-depth, and unrestricted SQL can still mutate in-memory state or exhaust resources. External-access and configuration locks supplement rather than replace the closed SELECT policy.

### Leave the registered source path available to user SQL

Rejected. DuckDB's current file-access check does not distinguish read from write, so an allowlisted input cannot be described as a read-only capability. The raw-SQL profile instead materializes `main.data`, drops the registered source, and locks with empty path/directory allowlists.

### Disable the CSV SQL feature

Retained as the mandatory safe fallback. If the pinned AST serializer, settings, asset isolation, or cancellation/termination gates do not pass, the product ships without executable user SQL until an amended design is approved.

### Parse every format with bespoke JavaScript libraries

Rejected. It duplicates type, error, cancellation, conversion, and query semantics across routes and cannot provide the same SQL/Parquet/SQLite-extension pipeline without more dependencies.

### Run DuckDB on the main thread

Rejected. Parsing/query work would compete with input, scrolling, focus, and cancellation UI. The single official DuckDB Worker is the required engine boundary; only its lightweight client/seam is on the main thread.

### Enable DuckDB multithreading by default

Rejected for MVP. It is experimental, needs cross-origin isolation/`SharedArrayBuffer`, complicates cross-origin engine delivery, and has no approved benchmark showing a user-visible benefit. Single-thread is a supported graceful baseline.

### Papa Parse for all CSV

Rejected as the default because SQL, Parquet conversion, and unified filtering still require DuckDB, creating two semantics and additional transfers. Retained only as the benchmark-gated small-file adapter described above.

### Load a full file into JavaScript objects, then pass rows to the grid

Rejected. It multiplies memory, stalls the UI, makes large-file claims untestable, and bypasses engine-side row-window semantics.

### Service Worker as the engine owner

Rejected. The official dedicated Worker has a clearer workspace lifecycle and does not introduce caching/network interception ambiguity into the privacy model.

### OPFS as the default working copy

Rejected. Session-only direct file handling is simpler and more honest. OPFS is opt-in only for an approved persistence/use case, with quota, clear/export, and non-backup semantics.

## Consequences

### Positive

- The topology matches official DuckDB-Wasm instantiation: one main-thread client and one official engine Worker, with no nested/custom engine Worker.
- One engine implements the MVP's core structured-data, SQL, conversion, and SQLite-extension pipeline.
- Heavy work and engine memory stay out of the UI thread while lifecycle ownership remains explicit.
- Typed windows and lifecycle operations create testable cancellation, reset, error, and privacy seams without duplicating DuckDB's internal Worker protocol.
- User SQL has an enforceable unknown-deny boundary plus independent engine/browser/resource controls.
- Static content and initial routes avoid the heavy engine request.
- A second lightweight parser or SQLite engine needs evidence rather than accidental adoption.

### Costs and risks

- DuckDB-Wasm has a large binary and controlled-host requirement; the JSON parser extension adds another pinned asset unless linked in the selected build.
- Browser Worker/Wasm/File registration behavior and memory vary; compatibility and performance remain `NOT_VERIFIED` until prototypes.
- The closed SQL subset is intentionally smaller than DuckDB SQL, and AST fixtures/allowlists must be reviewed whenever the engine changes.
- Source materialization/drop with empty paths plus `enable_external_access = false`, and the path-free bounded result export, must be proven on `1.32.0`; otherwise user SQL or export stays disabled.
- Query and export may still require substantial engine/Blob memory even when the grid is windowed.
- Cancellation is cooperative until the watchdog kills the Worker; forced termination loses the active workspace and requires re-registration.
- DuckDB resource settings cannot bound every allocation or CPU path; the Worker kill/reopen boundary is part of correctness, not only UX.
- Different DuckDB versions may change bundle selection, APIs, parser AST/type output, settings, and extension compatibility.
- Single-thread may be slower than experimental threads, but no capacity/speed claim can be made from theory.

## Validation required

| Evidence | Required status |
| --- | --- |
| Static/code assertion finds exactly one `new Worker(selectedBundle.mainWorker)`, one `new AsyncDuckDB(logger, worker)`, `pthreadWorker = null`, no `workers/duckdb.worker.ts`, and no app-level DuckDB `postMessage` protocol | `PASS` before Phase 5 engine work |
| Before-file network test shows no DuckDB client/Worker/Wasm/extension request; after activation every engine asset matches the manifest and no user-derived request occurs | `PASS` before Phase 5 acceptance |
| Pinned `1.32.0` integration covers buffer transfer/registration, bounded Arrow batches, `send()` plus `cancelPendingQuery()`, connection close, `dropFile(s)`, `AsyncDuckDB.terminate()`, fatal termination, and clean reopen | `PASS` in Phase 5 |
| CSV SQL bootstrap proves materialize-then-`dropFile`, empty allowed paths, `json_serialize_sql`/`json_deserialize_sql`, the exact settings and post-lock audits on the pinned Wasm/extension pair | `PASS` before any user SQL is executable; otherwise SQL is disabled |
| SQL authorization unit tests freeze the full accepted AST fixture schema, unknown-node denial, canonical round trip, all-overloads-safe function manifest, and byte/node/depth/CTE/join/result limits | `PASS` before any user SQL is executable |
| Attack corpus rejects mixed-case/comment/quoted/multi-statement bypasses; `ATTACH`/`DETACH`; `COPY`/export/write; DDL/DML/transactions; `INSTALL`/`LOAD`/autoload/update; `SET`/`RESET`/`PRAGMA`; secrets/macros/dynamic SQL; external readers/scanners/file shorthand/URLs; catalog introspection; recursion/generators | `PASS` in unit tests and a real browser |
| Browser request interception observes no request caused by accepted or rejected user SQL; raw-SQL virtual-filesystem audit sees no registered/allowed path; user-query export exposes no path and retains no partial Blob after success/failure | `PASS` in Chromium, Firefox, and WebKit |
| User cancellation and the 15-second watchdog settle within the 2-second grace or terminate the Worker; forced termination rejects all pending requests and reopens cleanly | `PASS` before SQL acceptance |
| User-query export accepts only a validated-query ID and typed CSV/JSON enum, repeats validation, enforces 256 MiB/60 seconds, streams bounded batches, reopens expected schema/rows, applies approved CSV formula-injection policy, and retains no partial Blob | `PASS` before export acceptance |
| CSV fixtures cover BOM, CRLF/LF, quoted newline, escaped quote, empty/duplicate header, empty file, malformed row, Unicode | `PASS` in Phase 5 |
| Full-dataset search/sort semantics and bounded client/grid window/DOM checks | `PASS` in Phase 5 |
| 10/100 MB benchmark evidence, cancellation, main-thread responsiveness, memory observation, close/reopen | `PASS` or explicitly bounded `PARTIAL`; no numeric marketing claim otherwise |
| Current stable Chrome, Edge, Firefox, Safari compatibility | Browser-specific result recorded; unsupported/untested is `NOT_VERIFIED`, not inferred |
| Controlled engine assets match manifest and host/privacy gates | `PASS` per ADR 0001 |
| Papa Parse gate, if proposed | Benchmark plus semantic-equivalence suite `PASS` and ADR amendment before addition |

## Reversal trigger

Disable executable user SQL immediately and require an ADR amendment if:

- `@duckdb/duckdb-wasm@1.32.0` lacks or changes any required setting, JSON serializer/deserializer behavior, AST field, cancellation API, file registration behavior, or termination recovery;
- the AST validator encounters an unknown node/function/overload or cannot prove that executed canonical SQL is the accepted tree;
- a raw-SQL Worker retains any registered/allowed path, or a user statement causes a network request, loads an unapproved extension, accesses a file, mutates catalog/configuration, retains an output, or evades a resource/result limit;
- cancellation misses the grace period and Worker termination/reopen cannot restore a clean state; or
- product scope requests arbitrary DuckDB SQL, remote URL access, raw SQL over SQLite/Parquet/JSON, OPFS, multiple sources, persistent state, or additional extensions.

Revisit the primary-engine choice or broader lifecycle if:

- the selected DuckDB version cannot satisfy real CSV/JSON/Parquet/SQL fixtures in target browsers;
- measured 100 MB baseline behavior cannot meet approved responsiveness/recovery thresholds after bounded optimization;
- asset hosting, license, advisory, or supply-chain requirements cannot be met;
- a small-CSV benchmark proves a materially better path and full semantic equivalence justifies the extra adapter;
- an approved feature requires verified multithread performance, SQLite-native semantics/editing/persistence, or another capability outside this contract; or
- official DuckDB Worker/file registration APIs materially change.

Any reversal updates dependencies, asset manifest/hosting, privacy network allowlist, SQL attack corpus, benchmarks, fixture expectations, architecture/implementation-plan topology, and this ADR before implementation proceeds. Reintroducing a custom outer/nested engine Worker is not an implicit fallback; it requires a separate decision with browser/file/cancellation evidence.

## Primary sources

- [DuckDB-Wasm official instantiation sequence](https://duckdb.org/docs/current/clients/wasm/instantiation)
- [DuckDB-Wasm deployment components and security warning](https://duckdb.org/docs/current/clients/wasm/deploying_duckdb_wasm)
- [DuckDB-Wasm data ingestion and file registration](https://duckdb.org/docs/current/clients/wasm/data_ingestion)
- [DuckDB-Wasm query API](https://duckdb.org/docs/current/clients/wasm/query)
- [DuckDB-Wasm extensions: `LOAD`, default autoload, repositories, and signing](https://duckdb.org/docs/current/clients/wasm/extensions)
- [DuckDB securing untrusted SQL, file access, configuration locking, and resource limits](https://duckdb.org/docs/current/operations_manual/securing_duckdb/overview)
- [DuckDB extension security controls](https://duckdb.org/docs/current/operations_manual/securing_duckdb/securing_extensions)
- [DuckDB configuration reference](https://duckdb.org/docs/current/configuration/overview)
- [DuckDB file-access and configuration-lock implementation](https://github.com/duckdb/duckdb/blob/main/src/main/config.cpp)
- [DuckDB out-of-memory guidance and `memory_limit` boundary](https://duckdb.org/docs/current/guides/performance/oom)
- [DuckDB SQL-to/from-JSON parser serialization](https://duckdb.org/docs/current/data/json/sql_to_and_from_json)
- [DuckDB-Wasm `AsyncDuckDB` API](https://shell.duckdb.org/docs/classes/index.AsyncDuckDB.html)
- [DuckDB-Wasm `AsyncDuckDBConnection` API](https://shell.duckdb.org/docs/classes/index.AsyncDuckDBConnection.html)
- [DuckDB-Wasm `DuckDBConfig` API](https://shell.duckdb.org/docs/interfaces/index.DuckDBConfig.html)
- [Pinned `v1.32.0` `AsyncDuckDB` source: Worker ownership, cancellation, registration, drop, and termination](https://github.com/duckdb/duckdb-wasm/blob/v1.32.0/packages/duckdb-wasm/src/parallel/async_bindings.ts)
- [Pinned `v1.32.0` `AsyncDuckDBConnection` source: streaming cancellation and close](https://github.com/duckdb/duckdb-wasm/blob/v1.32.0/packages/duckdb-wasm/src/parallel/async_connection.ts)
- [DuckDB-Wasm database open/reset implementation and disabled temporary directory](https://github.com/duckdb/duckdb-wasm/blob/main/lib/src/webdb.cc)
