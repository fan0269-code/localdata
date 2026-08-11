# ADR 0001: Static runtime and split engine-asset hosting

- **Status:** Accepted with implementation gates
- **Date:** 2026-08-11
- **Decision owners:** LocalData product/architecture owner

## Context

The MVP has no application backend, authentication, server-side mutation, upload, database, payment, or AI requirement. Its indexable tool pages must be complete static HTML, while data processing runs in the browser. The default deployment target is Cloudflare Workers Static Assets; Cloudflare Pages and Vercel must remain compatible static hosts.

Next.js supports static export with `output: 'export'` and writes route HTML/assets to `out/`. Its static mode does not support request-dependent route handlers, cookies, Server Actions, ISR, rewrites, redirects, headers, Proxy, default server image optimization, Draft Mode, intercepting routes, or dynamic routes that cannot be enumerated with `generateStaticParams`. These constraints fit the MVP if tool slugs and trust pages are generated at build time.

Cloudflare limits each Workers Static Asset to 25 MiB (26,214,400 bytes). In the official `@duckdb/duckdb-wasm@1.32.0` npm tarball, the raw `duckdb-coi.wasm` (33,968,067 bytes), `duckdb-eh.wasm` (34,242,586 bytes), and `duckdb-mvp.wasm` (39,362,651 bytes) all exceed that limit. An all-in-`out/` Workers deployment is therefore not viable with these raw engine objects.

## Decision

1. Build the MVP with Next.js App Router and `output: 'export'`. All indexable routes and tool slugs are known at build time. Page code must not use a feature that needs the Next.js server runtime.
2. Deploy static HTML, CSS, ordinary JS, Worker scripts, self-hosted fonts/icons, and other compliant files as Cloudflare Workers Static Assets. Phase 1-10 generates only candidate configuration/instructions; actual deployment remains a separate authorization gate.
3. Do not emit any raw asset over 26,214,400 bytes into the Workers Static Assets candidate. A reproducible post-build scan fails the build and prints path and byte size for every oversize file, including Wasm, Worker, and extension assets.
4. Before bundle selection or locking, run a real local browser prototype against the exact installed package Worker/Wasm candidates. Select one single-thread pair only from recorded query, file-registration, cancellation, termination, request, and Worker-count evidence. If none passes, stop before asset-host design is treated as implementable.
5. Lock the selected package-owned Worker/Wasm bytes in an immutable manifest containing package/release version, SHA-256, byte size, MIME type, source, license, object key, cache policy, and allowed site origin. No floating CDN, latest alias, unreviewed fallback, arbitrary query string, or DuckDB public extension autoload is permitted.
6. Generate an owner-controlled provisioning request from that lock. A separately authorized asset owner—not a Phase 0 or implementation agent—must provision the exact oversize Wasm at a project-controlled versioned R2 custom domain or independently controlled static origin and return an identity/date/hash/path/header/log/rollback receipt. This is a static asset boundary, not an application backend; agents may not create or mutate the bucket/domain/origin without separate authorization.
7. Only after the receipt exists, verify `application/wasm`, exact bytes/hash, `GET`/`HEAD` only, CORS, CSP, CORP/COEP behavior, immutable caching, failure/no-fallback, and host log/privacy disclosure against the candidate origin. Default single-thread DuckDB avoids a site-wide cross-origin-isolation dependency.
8. Keep Cloudflare Pages and Vercel as static-output compatibility targets: they may host the same `out/` only after their current object limits, headers, canonical behavior, and candidate configuration pass. Compatibility is not deployment approval and is `NOT_VERIFIED` in Phase 0.
9. Use Cloudflare's official Workers/OpenNext path only if an approved future requirement genuinely needs request-time Next.js behavior. That is an ADR change, dependency/deployment review, privacy review, and new implementation scope—not a Phase 1 fallback.

## Alternatives considered

### Put all DuckDB assets in Workers Static Assets

Rejected for the selected snapshot. Every raw DuckDB Wasm variant is larger than the documented single-file limit. Compression is a transfer optimization, not evidence that Cloudflare accepts the source object.

### Use a public CDN for oversized Wasm

Rejected. Floating or third-party engine delivery weakens version control, CSP/privacy, availability, and supply-chain evidence. A controlled, immutable origin is required.

### Use Cloudflare Pages instead of Workers Static Assets

Retained only as a compatibility candidate. It does not remove the need to verify current per-asset limits and final assets. Changing the primary static host supplies no application capability benefit at MVP scope.

### Use Vercel static hosting

Retained as a compatibility candidate. Static export should remain portable, but current limits, headers, canonical behavior, privacy, and candidate asset hosting still need proof.

### Use Next.js server runtime through OpenNext immediately

Rejected. It adds a server runtime, runtime-specific configuration, security/deployment surface, and possible privacy ambiguity without an MVP server requirement. OpenNext is justified only by an approved request-time feature that static export cannot supply.

### Replace Next.js with a smaller static generator

Rejected for Phase 0. Next static export meets the approved route/content architecture, and switching would not solve the oversize DuckDB object.

### Change data engine solely to fit the primary host

Rejected before a bounded engine prototype. DuckDB supplies the shared CSV/JSON/Parquet/SQL/SQLite-extension pipeline. A replacement needs capability, browser, performance, license, privacy, and migration evidence, not just a smaller binary.

## Consequences

### Positive

- SEO documents are deployable as portable static output and do not depend on engine availability.
- There is no application server handling files or user data in the MVP.
- A controlled large-asset boundary makes the Cloudflare limit explicit instead of hiding an inevitable upload failure.
- Heavy assets remain lazy and versioned, and normal site assets remain on the primary origin.
- A later backend requires an explicit architecture decision rather than incidental server code.

### Costs and risks

- The owner must supply and govern a second controlled origin before Phase 5 can pass.
- Cross-origin engine fetching adds CORS, CSP, cache, integrity, outage, logging, and privacy checks.
- Next static export cannot implement runtime headers/redirects itself; candidate host configuration must supply and verify them.
- The engine manifest and build scan become release-critical tooling.
- An external object origin can fail independently. The UI must show a redacted recoverable error and never fall back to an unapproved CDN/upload.
- Cloudflare, Next.js, and package limits/behavior can drift; install and deployment gates must recheck official docs.

## Validation required

| Evidence | Required status before relevant gate |
| --- | --- |
| `next build` produces complete static HTML in `out/`; every registered indexable route refreshes without a server | `PASS` before Phase 3 acceptance |
| Automated scan reports every final asset and fails any Workers candidate object over 26,214,400 bytes | `PASS` in Phase 1 and every later build |
| Pre-file-selection network trace has no engine/extension request | `PASS` before Phase 5 acceptance |
| Local browser prototype proves one sole-official-Worker bundle before selection/lock | `PASS` before manifest creation |
| Large-asset lock matches exact package bytes, SHA-256, MIME, source/license, and prototype-selected Worker bundle | `PASS` before owner handoff |
| Owner provisioning receipt matches the lock, exact origin/object, owner, headers/log disclosure, and rollback pairing | `PASS` before candidate verification |
| Candidate asset origin passes CORS, CSP, CORP/COEP, cache, failure/no-fallback, and privacy-log review | `PASS` before Phase 5 acceptance |
| SQLite extension resolves only to the pinned mirrored object | `PASS` before Phase 9 acceptance |
| Pages/Vercel portability | `NOT_VERIFIED` is acceptable for MVP coding; `PASS` required before claiming those deployment targets |
| Candidate deployment and production verification | Separately authorized; not performed in Phase 0-10 |

The all-in-Workers option is `BLOCKED` at this snapshot. The split-host architecture is `PARTIAL` until the local prototype selects and locks a bundle, the owner supplies the provisioning receipt, and candidate-host tests pass.

## Reversal trigger

Revisit this ADR if any of the following occurs:

- an approved requirement needs authentication, request-time rendering, server mutation, protected dynamic preview, runtime headers that cannot be safely supplied by the host, or another non-static Next feature;
- the chosen controlled asset origin cannot meet immutable URL/hash, MIME, CORS/CSP, privacy, availability, cost, or object-size requirements;
- a verified DuckDB release produces a compatible final engine asset within the primary host limit and consolidating origins materially reduces risk;
- the selected engine cannot meet the MVP compatibility/performance/privacy gates and a replacement changes the hosting design;
- an official platform limit or Next static-export behavior changes materially.

Reversal requires an updated ADR, implementation plan, dependency snapshot, privacy model, build gates, and deployment review.

## Primary sources

- [Next.js static exports](https://nextjs.org/docs/app/guides/static-exports)
- [Cloudflare Workers Static Assets](https://developers.cloudflare.com/workers/static-assets/)
- [Cloudflare Workers platform limits](https://developers.cloudflare.com/workers/platform/limits/#static-assets)
- [Cloudflare Next.js on Workers / OpenNext](https://developers.cloudflare.com/workers/framework-guides/web-apps/nextjs/)
- [DuckDB-Wasm npm 1.32.0 tarball](https://registry.npmjs.org/@duckdb/duckdb-wasm/-/duckdb-wasm-1.32.0.tgz)
- [DuckDB-Wasm deployment](https://duckdb.org/docs/current/clients/wasm/deploying_duckdb_wasm)
