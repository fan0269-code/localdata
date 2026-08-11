# LocalData privacy and data-egress model

**Decision date:** 2026-08-11

**Scope:** MVP browser-local processing; Phase 0 design, not runtime proof

**Overall verification:** `NOT_VERIFIED` until implementation, browser network audit, and candidate-host checks pass

## Privacy promise and limits

The intended promise is: user-selected files are processed in the user's browser and are not uploaded for the advertised MVP operations. That promise may be published only after the canary no-egress E2E test and production-candidate network review pass.

The browser still requests website resources from the site origin and, after an applicable user action, may request pinned engine assets from an approved project-controlled asset origin. “Local processing” therefore does not mean “zero network,” “offline,” “anonymous,” “100% private,” or “no hosting logs.” The privacy page must describe observed behavior, not future intent.

## Assets and trust boundaries

| Boundary / asset | Contains | Trust and retention rule |
| --- | --- | --- |
| Site origin | Static HTML, route JS, CSS, self-hosted fonts/icons, small Worker code, privacy/licenses content | Trusted to deliver reviewed application code. Hosting access logs may contain ordinary request metadata, but never intentional file-derived data. |
| Controlled large-asset origin | Exact-version DuckDB Wasm and mirrored extensions that exceed or are separated from the site asset bundle | Project-controlled read-only object host. Only immutable allowlisted `GET`/`HEAD` requests; exact URL/hash/size/MIME/cache/header record. It receives no user data. |
| Browser main thread | Selected `File` reference, UI state, main-thread `DuckDbClient`/`AsyncDuckDB` facade, bounded result windows, export Blob URLs | Private runtime seam. It creates one official DuckDB Worker and never serializes sensitive values into URL, storage, console, telemetry, exceptions, or DOM as HTML. |
| Official DuckDB Worker | Package-supplied single engine Worker, transferred registered buffer, DuckDB-Wasm execution, query text, profiles, active conversion/export state | Sole engine Worker. The package-owned `AsyncDuckDB` protocol crosses this seam; LocalData creates no custom outer/nested engine Worker. Close/reset terminates it and releases owned state. |
| Optional OPFS/IndexedDB | Only data the user explicitly chooses to save locally | Off by default. Same-origin scripts can access it. Best-effort storage, not backup; provide list/export/clear and quota recovery. |
| Local download | User-initiated exported Blob | Remains under browser/OS download behavior. Object URL is short-lived and revoked. |
| Future AI BFF | Not present in MVP | Separate consent and architecture gate; see future boundary below. |

Third-party scripts, remote fonts/icons, analytics SDKs, error-reporting SDKs, tag managers, advertisements, chat widgets, and public CDN runtime assets are absent by default. Adding any one requires a named owner decision, revised allowlist/privacy text, threat review, dependency review, and passing no-egress test.

## Prohibited data egress

No network request, beacon, WebSocket, log shipment, URL, referrer, analytics event, or error report may contain any of the following:

- file bytes, byte fragments, hashes derived for identifying user content, sample rows, or selected cell content;
- original file names in telemetry or remote logging, or any full/local path;
- schema, table names, view names, column names, inferred types where coupled to user data, or profile values;
- cell values, query results, aggregates, converted output, export contents, or object URLs;
- SQL text, SQL fragments, comments, error snippets containing SQL, or a query result;
- format-probe samples, malformed-line excerpts, stack/local state containing any value above;
- OPFS/IndexedDB contents, keys derived from file names, or persistence metadata tied to a user's file.

The original filename may be displayed locally and used as input to a sanitized local download filename. It must not be sent to telemetry, error reporting, either asset origin, or the URL.

## Allowed network requests

The implementation maintains a machine-readable asset allowlist generated from the build and large-asset manifests. An endpoint is not allowed merely because it belongs to the same organization.

### Before file selection

Only `GET` or `HEAD` requests required to render and navigate the static site are allowed:

- the exact site origin's document routes;
- versioned same-origin Next.js JS/CSS assets;
- same-origin self-hosted font and icon assets, if used;
- same-origin static `robots.txt`, `sitemap.xml`, privacy, and license documents.

There must be no DuckDB/SQLite Wasm, DuckDB extension, data Worker, editor, analytics, error-reporting, third-party font/icon, preconnect, public CDN, API, beacon, or WebSocket request. Browser-owned requests outside the page's control must be separated in evidence rather than silently counted as application requests.

### After file selection or an explicit operation

The pre-selection set remains allowed. In addition, the relevant interaction may make only `GET` or `HEAD` requests whose full URL exactly matches the reviewed manifest:

- same-origin interaction chunks and the exact package-supplied official DuckDB Worker script;
- one required exact-version DuckDB-Wasm object at the controlled large-asset origin;
- a pinned, mirrored, hash-recorded DuckDB `sqlite` extension only when opening SQLite;
- other exact-version interaction assets explicitly present in the reviewed manifest.

No request may append a filename, path, schema, SQL, result, content-derived identifier, or arbitrary query string. `POST`, `PUT`, `PATCH`, `DELETE`, `sendBeacon`, EventSource, and WebSocket are disallowed in the MVP runtime. A local Blob download is not a network exception.

If an asset fails, the product shows a redacted retriable error. It must not fall back to a floating CDN, alternate unreviewed origin, server-side conversion, or upload.

## Self-hosted engine policy

1. Use normal same-origin exported assets where each object is within the platform limit.
2. Use the owner-approved controlled asset origin only for immutable, audited engine objects required by [ADR 0001](./decisions/0001-static-runtime.md).
3. Record package/release version, exact object path, bytes, SHA-256, content type, source URL, license, cache directive, required CORS/CORP behavior, and build that consumes it.
4. Pin the application's bundle selector to that manifest. No runtime version lookup, automatic latest selection, extension autoload from DuckDB's public repository, or public-CDN fallback is permitted.
5. Serve Wasm as `application/wasm`; validate CORS from the site origin and ensure CORP/COEP behavior does not force global cross-origin isolation. Default DuckDB stays single-threaded.
6. Host logs for engine requests must not receive user-derived query parameters or headers. Ordinary IP/user-agent access logs are disclosed according to the hosting provider's actual retention policy before release.
7. Rebuild and re-audit hashes when upgrading. An integrity mismatch is a hard failure.
8. Instantiate exactly as the official async model: main-thread code creates `new Worker(bundle.mainWorker)`, passes it to `new AsyncDuckDB(logger, worker)`, and calls `instantiate(bundle.mainModule)`. The official Worker JS is a reviewed static asset; the Wasm/extensions are reviewed manifest objects. A custom outer Worker and nested DuckDB Worker are prohibited.
9. Before choosing or locking a bundle, run the real local browser prototype against exact installed package bytes. Lock only the passing Worker/Wasm pair, then generate a complete provisioning request. A separately authorized asset owner—not the implementation agent—provisions the object and returns an ownership/hash/header/log/rollback receipt before candidate-origin verification. The agent must not create or mutate external bucket/domain/origin state.

## User-authored SQL containment

The CSV SQL editor accepts untrusted code-like input. The privacy guarantee therefore depends on both structural validation and engine/browser containment; a keyword, tokenizer, or regular-expression blocklist alone is not a security control. DuckDB's JSON-AST and configuration pages describe core features, but do not prove each control works in the selected Wasm build. The feature therefore starts `BLOCKED` until the pinned-browser probe and attack corpus pass.

- The only raw-SQL interface may use a prepared `json_serialize_sql(?)` call only after the actual browser bundle proves its availability. It accepts at most 32,768 UTF-8 bytes, requires exactly one `SELECT_NODE`, recursively permits only `data`, declared CTE aliases, joins, and subqueries over them, rejects table-function/external-scan and unknown AST nodes, then canonicalizes through the browser-proven JSON-AST path. Only an opaque `ValidatedSelect` can reach execution.
- Trusted setup transfers one source buffer with `registerFileBuffer`, materializes it into in-memory `data`, unregisters the source, and proves no registered path remains. It preloads only the exact audited JSON/AST dependency if the prototype shows one is required, then tests, sets, and reads back: external access off; known-extension autoinstall/autoload off; community extensions off; unsigned extensions never enabled; logging off; empty allowed directories and paths; one thread; 512 MB DuckDB buffer-manager limit; expression depth 250; empty allowed mutable-settings list; locked configuration. A missing or ineffective required control blocks the feature.
- The SQL interface denies `ATTACH`/`DETACH`, `COPY`, import/export database, extension install/load/autoload, settings/PRAGMA, secrets, DDL/DML, external table/file functions, URL/S3/file paths, globs, arbitrary file writes, multiple statements, and every AST shape outside the explicit select subset. Export is an engine-owned operation over the validated canonical query, not user `COPY`.
- `allowed_paths` remains empty because the setting does not grant read-only access. No `max_temp_directory_size` protection is claimed because the Wasm WebDB has no effective temp directory. `memory_limit` is defense in depth—the official docs warn some allocations lie outside it—so hard time/resource recovery remains mandatory.
- A preview is capped at 10,000 rows, a DataGrid window at 1,000 rows, interactive execution at 15 seconds, cancellation grace at 2 seconds, and streamed CSV/JSON result export at 256 MiB/60 seconds. Streaming uses `send()` and timeout calls `AsyncDuckDB.cancelPendingQuery()`; grace expiry calls `terminate()` on the sole Worker and rebuilds from the main-thread-held `File`.
- Row-count metadata uses the shared `TotalRows = { kind: 'known'; value: bigint } | { kind: 'unknown' }` contract. Counts at or below `Number.MAX_SAFE_INTEGER` may drive finite virtualization and `aria-rowcount`; unknown or larger counts use next/previous windows, an exact bigint or “Row count not calculated,” and no misleading finite scrollbar/ARIA count. Counts/results remain local and prohibited from network or logs.
- CSP/connect-src and the browser network canary remain independent containment layers. Every adversarial query must produce no external request, no new/changed virtual file, no extension load, no locked-setting change, and no surviving runaway Worker.

If AST serialization, configuration locking, external-access denial, cancellation/termination, or adversarial tests are unavailable or fail for the pinned Wasm version, `/csv-sql-query` is `BLOCKED`. There is no fallback to raw execution or text-only filtering. Primary sources: [DuckDB security](https://duckdb.org/docs/current/operations_manual/securing_duckdb/overview), [extension security](https://duckdb.org/docs/current/operations_manual/securing_duckdb/securing_extensions), [configuration](https://duckdb.org/docs/stable/configuration/overview), [SQL AST JSON serialization](https://duckdb.org/docs/current/data/json/sql_to_and_from_json), and [`AsyncDuckDB` cancellation/termination](https://shell.duckdb.org/docs/classes/index.AsyncDuckDB.html).

## Canary no-egress E2E design

### Fixtures and secrets

The test creates a fresh file in test memory for each run with independent high-entropy sentinels, for example:

- filename token: `ld-file-<random>.csv`;
- header/schema token: `ld-column-<random>`;
- cell token: `ld-cell-<random>`;
- SQL token/comment: `ld-sql-<random>`;
- expected result token: `ld-result-<random>`.

Tokens must be unique to the run and not appear in the app build, route URL, fixture path, or test title. The E2E covers home-to-`/workspace`, direct `/csv-viewer`, query/export, conversion, SQLite extension load, cancel, error, and reset/reopen flows as those capabilities ship.

### Capture

1. Start request capture before navigating and keep a timestamped record of method, resource type, initiator, URL, decoded query, safe header names/values, and request body bytes/text when available.
2. Establish the pre-selection baseline and assert no engine request.
3. Select the canary file through the browser file input, perform the flow, and retain every page, official DuckDB Worker, service-worker (if one is ever approved), beacon, WebSocket, EventSource, and download-related event.
4. Instrument `navigator.sendBeacon`, `fetch`, `XMLHttpRequest`, `WebSocket`, and `EventSource` so attempted calls are visible even when route interception aborts them. The test must not rely solely on one Playwright request event.
5. Scan normalized URL, query, decoded path, headers, and body for every raw token and safe encoded forms. Scan the allowlisted request record itself, not screenshots or console-only output.
6. Fail on an unlisted origin/path, unapproved method, arbitrary query string, request body, WebSocket/beacon/event stream, or any token match.
7. Assert that post-selection engine requests match the exact manifest URL(s), use `GET`/`HEAD`, contain no body, and carry no user-derived header.
8. Emit a human-readable evidence artifact listing all observed requests by phase and the allowlist entry that permitted each. A zero-request result after interaction is a failure if the tested feature was expected to load an uncached engine; use a clean browser context and disable HTTP cache for that assertion.
9. Run the full locked-SQL attack corpus (`ATTACH`, `COPY`, extension operations/autoload triggers, external table functions and URLs, file writes, settings, secrets, multi-statements, comments/quoted/case bypasses, deep/long/resource-heavy queries). For every case, snapshot requests, registered virtual files/hashes, loaded extensions, locked settings, connection/Worker state, and recovery; any side effect or surviving timeout fails the privacy gate.

The E2E status is `PASS` only on the production-like static preview and again on the candidate hosting origins. A mocked test alone is `PARTIAL`. This test passing establishes the scoped flows observed; it does not prove all future code or browser extensions are safe.

## CSP and browser policy intent

The final policy must be generated/tested against actual Next.js export output and candidate-host headers. Phase 0 does not claim the following sketch is deployable unchanged:

- `default-src 'none'`;
- `base-uri 'self'`;
- `object-src 'none'`;
- `frame-ancestors 'none'`;
- `form-action 'self'`;
- `img-src 'self' data: blob:` only where emitted content needs it;
- `font-src 'self'`;
- `style-src 'self'` plus only build-proven nonces/hashes or the minimum framework requirement;
- `script-src 'self'` plus build-generated hashes/nonces required for exported bootstrap; no public CDN and no broad unreviewed source;
- `worker-src 'self' blob:` only if the final Worker packaging requires `blob:`; remove it if an exact same-origin URL works;
- `connect-src 'self' https://<approved-large-asset-origin>` with no wildcard;
- `media-src 'none'`, `manifest-src 'self'`, and `upgrade-insecure-requests` on production HTTPS as applicable.

`connect-src` governs fetch/XHR/WebSocket-style destinations but does not replace the application allowlist or no-egress test. Next export may emit inline bootstrap code, so eliminating `'unsafe-inline'` requires an actual output/header strategy; until candidate preview proves the policy without breakage, CSP is `NOT_VERIFIED`. `'unsafe-eval'` is prohibited unless an exact engine requirement is documented, reviewed, and separately approved. Do not enable site-wide COOP/COEP merely for an experimental multithread bundle.

Primary reference: [MDN `connect-src`](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Content-Security-Policy/connect-src).

## Local persistence policy

MVP processing is session-only unless an approved feature explicitly needs browser persistence. If OPFS or IndexedDB is later enabled within Phase 1-10:

- show an unchecked, explicit action explaining what will be saved, under which origin, and that same-origin application code can access it;
- call `navigator.storage.estimate()` and show available/used space as an estimate, never a capacity guarantee;
- request persistent storage only in response to the user's choice; denial must preserve session-only operation;
- handle `QuotaExceededError` by stopping safely, removing partial app-owned output where possible, preserving the live source, and offering export/clear/retry choices;
- provide an in-product inventory, per-item clear, clear-all, and export path;
- document that clearing site data, private-browsing lifecycle, browser eviction, origin changes, or user/browser policy can delete data;
- never call browser-local storage a permanent save, backup, sync, or cross-device copy;
- test crash/reopen, version migration, multiple tabs, partial write, denied persistence, low quota, eviction simulation where possible, and origin change before a persistence claim;
- use synchronous OPFS handles only inside a Worker, consistent with platform constraints.

OPFS is origin-private, not user-visible filesystem protection from trusted same-origin scripts. See [MDN OPFS](https://developer.mozilla.org/en-US/docs/Web/API/File_System_API/Origin_private_file_system) and [MDN quotas and eviction](https://developer.mozilla.org/en-US/docs/Web/API/Storage_API/Storage_quotas_and_eviction_criteria).

## Error, diagnostics, and logging redaction

- Map internal failures to `EngineErrorPayload { code, message, recoverable, details? }` using an allowlist of safe detail keys and primitive values. This application DTO sits above `DuckDbClient`; it is not a second Worker protocol.
- Do not pass raw engine errors, SQL, input excerpts, file metadata, cells, schema, stack locals, or result objects to user-visible diagnostics or remote systems.
- Console logging is disabled in production data paths. Development logging uses synthetic fixtures only and must be statically/test reviewed for raw object/file/error logging.
- Locally displayed errors use safe generic location information where possible, such as a row number or parser error code, without echoing cell content. A user may deliberately inspect their data locally, but that view is never telemetry.
- Hashes used to verify application assets are allowed; hashes of user files or content are not recorded or transmitted.
- Error IDs are random and session-scoped, not derived from user data.
- Hosting/network errors name the approved asset type/origin generically, not the selected file.

No remote error-reporting service is proposed. Adding one is a new data-egress decision.

## Future AI consent boundary

No AI endpoint, provider SDK, or UI is present in MVP. A future separately approved flow may send only the user's question and a schema summary after displaying the exact outgoing fields and obtaining explicit consent. A thin BFF would hold provider secrets and return proposed SQL; the browser shows that SQL for review and executes it locally.

File bytes, sample rows, cells, result data, and exports remain prohibited by default. Any future need for a sample requires a new purpose-specific consent, exact preview of the transmitted content, retention/provider disclosure, updated threat model and privacy copy, and expanded E2E. Consent for one request is not blanket consent for a file or later session.

## Threats, controls, and residual risks

| Threat | Controls | Residual risk / required evidence | Status |
| --- | --- | --- | --- |
| Accidental upload in fetch/telemetry/error code | No backend/analytics SDK; typed boundaries; strict allowlist; canary request/body scan | New code can introduce egress; repeat E2E on every release/candidate host | `NOT_VERIFIED` |
| Filename/schema/SQL leaks through URL, logs, headers, stack, or query strings | In-memory handles; redacted errors; no query parameters on assets; tokenized canary | Browser/host logs outside app need provider review; console/static scan still required | `NOT_VERIFIED` |
| Compromised or floating engine asset | Project-controlled immutable origin, exact version/hash/size, CSP, no fallback | Browser WebAssembly fetch integrity mechanism and deployment wiring require implementation proof; origin compromise remains a supply-chain risk | `PARTIAL` |
| DuckDB extension autoload reaches a public repository | Mirror exact extension and override repository resolution; clean-context network test | DuckDB configuration behavior must be proven for the selected version | `NOT_VERIFIED` |
| User SQL reads/writes external state, loads code, mutates settings, or exhausts resources | Proposed engine-native single-SELECT AST allowlist; in-memory `data` with no registered path; locked external/extension/config settings; result/time/memory bounds; cancel then terminate; CSP and canary | JSON-AST/configuration are not yet proven in pinned Wasm; DuckDB warns settings are defense in depth; the entire capability probe and adversarial corpus must pass | `BLOCKED` until Task 6 security gate passes |
| Malicious cell/JSON content executes in UI | Render as text; never `innerHTML`; structured-data serializer accepts registry content only | Browser/component regressions; add XSS fixtures and CSP review | `NOT_VERIFIED` |
| CSV export triggers spreadsheet formula execution | Owner-approved warn/escape policy, safe filename, export tests | Preserving raw data and spreadsheet safety conflict; owner decision pending | `BLOCKED` for CSV-export acceptance |
| Excess memory causes crash/data loss | Sole official Worker, transferred source buffer, row windows, bounded probes, cancellation, preflight warning, close/reset tests | Browser-specific limits, source-buffer transfer cost, and 32-bit Wasm constraints remain; benchmark evidence required | `NOT_VERIFIED` |
| OPFS mistaken for backup or accessed by same-origin script | Off by default; consent, inventory/export/clear, no third-party scripts, plain-language disclosure | Site-origin compromise and browser eviction remain | `NOT_VERIFIED`; no MVP persistence claim |
| Hosting provider observes network metadata | Disclose resource requests and actual provider policies; never add user content to requests | IP, user agent, timing, and requested asset paths can still be observed | `PARTIAL`; provider retention review pending |
| Browser extension or compromised device reads local data | No claim beyond application boundary | Outside the web application's control | Accepted residual risk, must not be obscured by absolute copy |

## Verification gates

| Gate | Required result |
| --- | --- |
| Static/source review | No upload/API/analytics/error-reporting client; no raw File/data in URL or storage; redaction tests `PASS` |
| Pre-selection browser audit | Static allowlist only; zero engine/Wasm/extension requests `PASS` |
| Post-selection canary audit | Exact manifest requests only; every token/egress/method assertion `PASS` |
| Locked SQL audit | Every denied statement/AST/resource case has no request/file/extension/config side effect; timeout terminates/rebuilds; permitted analytical SELECT fixtures still pass |
| Asset-origin audit | MIME, CORS, CSP, CORP/COEP, cache, immutable hash, failure/no-fallback, and provider logging disclosure `PASS` |
| Persistence | If absent, verify no OPFS/IndexedDB write; if present, consent/quota/clear/export/recovery suite `PASS` |
| Candidate deployment | Repeat network and CSP suite against candidate origins; mock/local-only evidence is insufficient |
| Copy review | Privacy and tool pages match observed network behavior and contain no unsupported absolute claim |

Until the first five applicable gates pass, “Your files never leave your browser” is `BLOCKED` publication copy. The factual interim copy is: “Designed to process selected files in your browser. The site still loads application and engine resources from our controlled hosting; verification is in progress.”
