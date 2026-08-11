# LocalData SEO and content model

**Decision date:** 2026-08-11

**Launch language:** English

**Working brand:** LocalData; production name/domain/canonical remain owner decisions

SEO is a consequence of a useful, working tool and a distinct static document. A registered route is not automatically publishable or indexable.

## Page responsibilities

### Indexable Tool Page

An indexable tool route is statically generated from one validated registry entry. Its exported HTML, without engine execution, contains:

1. a visible breadcrumb whose hierarchy matches its structured data;
2. one unique H1 and a task-specific introductory paragraph;
3. the tool's initial operation area above the fold;
4. supported inputs/outputs, known limits, UTF-8/format constraints, and a local-processing explanation;
5. concrete steps for that exact task;
6. implemented features and honest boundaries/error recovery;
7. a format/operation explanation that is not interchangeable with an adjacent route;
8. visible, page-specific FAQ content where questions are genuinely useful;
9. validated related-tool links;
10. links to the current Privacy and Licenses pages.

The client workspace mounted on this document is configured by `capabilityId`. It does not generate the static body or metadata. A crawler does not need to run DuckDB-Wasm to understand the tool.

### `/workspace`

`/workspace` is the client runtime entered from the home page after a file is selected. It handles format detection, active data state, engine progress, row windows, query/conversion/export, cancel, reset, and reselection. It has a self-canonical if needed for navigation hygiene, but always carries `noindex, nofollow`, is omitted from the sitemap, and is not a keyword landing page. It does not copy a tool page's article or FAQ.

### Trust and directory pages

`/privacy` and `/licenses` are indexable only when they accurately describe shipped behavior and dependencies. `/terms` is V1 and absent throughout Tasks 1-10. The home page is a static, indexable workflow/directory entry, not a mass of copied tool text. Preview hosts, internal test pages, unfinished MVP routes, and error pages are `noindex`.

## Single Tool Registry contract

All tool routes, navigation groups, content, metadata, capabilities, sitemap membership, and related links come from one registry. Page components must not carry a second slug list.

```ts
export type DataFormat =
  | 'csv'
  | 'tsv'
  | 'json'
  | 'ndjson'
  | 'parquet'
  | 'sqlite';

export type ToolCategory = 'view' | 'query' | 'convert' | 'edit' | 'utility';
export type ReleaseWave = 'mvp' | 'v1' | 'v1.1';
export type ToolStatus = 'planned' | 'beta' | 'ready';

export interface ToolDefinition {
  slug: string;
  category: ToolCategory;
  releaseWave: ReleaseWave;
  status: ToolStatus;
  title: string;
  h1: string;
  metaTitle: string;
  metaDescription: string;
  searchIntent: string;
  inputFormats: readonly DataFormat[];
  outputFormats: readonly DataFormat[];
  capabilityId: string;
  intro: string;
  steps: readonly { title: string; body: string }[];
  limitations: readonly string[];
  faqs: readonly { question: string; answer: string }[];
  relatedToolSlugs: readonly string[];
  indexable: boolean;
}
```

These fields are complete for Phase 1-10. Brand/canonical defaults live in a separate single site configuration, not repeated in definitions. Renderers derive canonical paths, Open Graph/Twitter values, breadcrumb nodes, and structured-data identifiers from the validated definition plus site configuration; authors do not paste raw JSON-LD.

The type can represent all three release-wave enum values, but the Phase 1-10 registry contains exactly the seven MVP tool definitions. The V1/V1.1 route tables below are architecture/content catalogs only: the MVP plan must not create their definition modules, copy, navigation items, preview pages, route files, static output, review artifacts, or sitemap entries. Engine primitives shared with a future tool do not authorize its product artifact.

## Registry validation rules

Validation runs in unit tests, `check:seo`, and during build. A failed rule stops the build for an indexable route.

### Identity and shape

- `slug` matches `^[a-z0-9]+(?:-[a-z0-9]+)*$`, is globally unique, excludes leading/trailing slash, and maps to exactly one build-time route.
- Every enum value is defined; format arrays are duplicate-free; `title`, `h1`, `searchIntent`, `intro`, step titles/bodies, limitations, questions, and answers are trimmed and non-empty.
- A definition has at least three task-specific steps, at least one honest limitation, and at least two visible FAQs when FAQ content is appropriate. A tool is not made indexable by padding weak FAQs; human review can approve no FAQ with a recorded reason, in which case no FAQ schema is emitted.
- `capabilityId` exists in the approved Capability Registry. Its supported input/output formats and operations exactly cover the definition and do not advertise more.
- Conversion routes have non-empty, different input/output format sets. View/query routes may have empty `outputFormats` unless an implemented export is part of their promise.
- Tool functionality/status, release wave, and route implementation are cross-checked. No planned/beta capability is described as available.

### Indexability and metadata

- `indexable: true` requires `status: 'ready'`, the route's release gate to be open, real capability E2E `PASS`, privacy gate `PASS`, unique-content review `PASS`, no unresolved P0/P1, and production canonical approval.
- `metaTitle` is unique and target range 30-60 characters; `metaDescription` is unique and target range 120-160 characters. A length outside the range requires a recorded editorial reason, not truncation. No title or description claims unmeasured capacity/speed/browser support.
- `h1`, `metaTitle`, `intro`, `searchIntent`, steps, limitations, and FAQ answer sets are checked for exact duplication and high normalized similarity across routes. Threshold-based checks flag human review; they do not automatically certify uniqueness.
- Canonical path equals the registered production path. Query strings, preview hosts, `/workspace`, and trailing-slash variants never become alternate canonicals.

### Related links

- Every `relatedToolSlugs` entry exists, is unique, is not the current slug, and is semantically adjacent.
- An indexable page links only to ready/indexable MVP tool pages in its Related Tools section. Tasks 1-10 emit no unavailable future-wave navigation item or crawlable tool claim.
- Every indexable tool has at least two outgoing related-tool links and at least two incoming links from indexable tools.
- Prefer same-format adjacent tasks, then one format hub/general converter when that destination is ready. Until `/data-converter` is a ready V1 page, use another genuinely relevant ready page rather than a dead hub.
- The generated graph has no dangling indexable node, broken URL, self-edge, or route not emitted in `out/`.
- Anchor text is supplied by the destination context and reads naturally; it is not a keyword-spun list.

## Release-wave indexation gates

| Wave | Routes | Gate |
| --- | --- | --- |
| MVP | `/csv-viewer`, `/csv-sql-query`, `/csv-to-json`, `/json-to-csv`, `/csv-to-parquet`, `/parquet-viewer`, `/sqlite-viewer` | Phase 3 may generate all definitions, but each starts `noindex` until its Phase 5-9 behavior, unique content, privacy, static HTML, accessibility, and E2E evidence pass. Home, Privacy, and Licenses require their own current-content review. |
| V1 | `/parquet-to-csv`, `/parquet-to-json`, `/json-viewer`, `/json-formatter`, `/sqlite-browser`, `/sqlite-query`, `/data-converter`, `/terms` | Catalog only. Tasks 1-10 create no definition/content/navigation/route/review/static-output artifact. A separately approved later plan supplies every implementation/content/indexation gate. |
| V1.1 | `/large-csv-viewer`, `/csv-editor`, `/merge-csv`, `/csv-splitter`, `/tsv-viewer`, `/ndjson-viewer` | Catalog only. Tasks 1-10 create no product artifact. A later `/large-csv-viewer` plan additionally requires differentiated UX and 500 MB cross-browser evidence before indexation. |

An incomplete MVP route may be emitted only for its scheduled implementation/review and must use `noindex, nofollow`, stay outside navigation/sitemap/structured data, label unavailable behavior, and fail a production-canonical build. Future-wave routes are not emitted at all in Tasks 1-10.

## Unique search-intent rules

Each page must answer what the user can do, what stays local, supported input/output, limits, exact steps, recovery, and its difference from adjacent tools. Shared layout and privacy facts may be reused; intent paragraphs, examples, steps, limitations, and FAQs must be authored for the capability.

| Route | Primary intent and required differentiation |
| --- | --- |
| `/csv-viewer` | Fast, ordinary CSV inspection: table, search/sort over full dataset semantics, schema/file information, and export. It does not claim the independently benchmarked high-capacity UX of Large CSV Viewer. |
| `/large-csv-viewer` | V1.1 capacity-oriented inspection with explicit progress/cancel/memory degradation, controlled DOM, and tested 500 MB class evidence. It cannot be indexed as a synonym of CSV Viewer. |
| `/csv-sql-query` | Run the explicitly restricted, AST-validated analytical SELECT subset against an in-memory logical `data` table, with result limits, timing, cancel, and result export. It stays unavailable/noindex until the pinned-browser security gate passes and is not a general CSV viewer article. |
| `/csv-to-json` | Produce a real JSON array or NDJSON download, including malformed-row and null/type behavior; not a preview-only viewer. |
| `/json-to-csv` | Convert object array/single object under explicit column/nested/quoted-field rules; not a JSON formatter. |
| `/csv-to-parquet` | Generate and independently reopen a real Parquet file, with type mapping disclosed; not a renamed extension or generic converter shell. |
| `/parquet-viewer` | Inspect Parquet schema, row windows, row groups/types/nulls/profile; conversion links are secondary. |
| `/sqlite-viewer` | Quickly open a database, list tables/schema, and preview the first/selected table in read-only mode. |
| `/sqlite-browser` | V1 structure navigation across tables/views/columns/indexes; it is more comprehensive than quick preview and does not center SQL execution. |
| `/sqlite-query` | V1 read-only SQL execution against actual table names, with cancel/result/timing/export; not a structure browser. |
| `/data-converter` | V1 hub that exposes only completed conversion capabilities and delegates to them; it cannot duplicate every converter's body. |

The other V1/V1.1 routes follow the same rule: format and operation must change the real workflow, UI, examples, error cases, and acceptance evidence—not merely keywords.

## Metadata, canonical, robots, and sitemap generation

### Metadata

- Generate unique title, description, canonical, Open Graph title/description/URL/type, and Twitter title/description from registry and site configuration.
- Default OG images, if used, are self-hosted and branded from approved configuration. Do not generate a route image claiming an unavailable capability.
- Never interpolate file names, schema, SQL, user data, or runtime query strings into metadata or structured data.
- Only one canonical link is emitted. The production origin is explicit; localhost, preview URLs, and environment-provided request hosts cannot become canonicals.

### Sitemap

`sitemap.xml` contains only 200-status, canonical, production, `indexable: true` routes plus approved indexable trust/home pages. It contains no `/workspace`, query URL, preview/internal/test route, redirect, 404, noindex page, planned/beta tool, or alternate trailing-slash form. The generated sitemap must be parsed after build and every listed URL matched to a file/static route.

Follow Google's sitemap requirements, including absolute canonical URLs and consistent encoding: [Build and submit a sitemap](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap).

### Robots and preview behavior

- Production `robots.txt` allows indexable static pages and points to the production sitemap. `noindex` remains a page-level directive; do not block a URL in robots if crawlers need to see its `noindex`.
- `/workspace`, authorized unfinished previews, and internal/test pages emit a robots meta `noindex, nofollow` and an equivalent `X-Robots-Tag` only if the selected static host header configuration is verified.
- Every non-production deployment is globally `noindex, nofollow` via generated metadata and candidate-host header configuration; it publishes no production sitemap/canonical host.
- Do not use `robots.txt` as the only preview protection. Sensitive previews require actual access control in a separately approved deployment architecture.

Google's robots meta behavior is the primary reference: [Robots meta tag and `X-Robots-Tag`](https://developers.google.com/search/docs/crawling-indexing/robots-meta-tag).

### Canonical and URL policy

The owner must approve the final brand/domain and one trailing-slash policy before production indexation. Build tests normalize internal links, sitemap URLs, canonical tags, and exported files to that policy. Redirects cannot be implemented by Next static runtime APIs; any alias/redirect must be explicit in the approved host configuration and tested separately. See Google's [canonical guidance](https://developers.google.com/search/docs/crawling-indexing/consolidate-duplicate-urls).

## Structured data

- Emit `BreadcrumbList` only when its nodes exactly match a visible breadcrumb and canonical URLs. A tool page hierarchy is Home → category/hub only if that category/hub is a real navigable canonical page → current tool; otherwise use Home → current tool.
- Construct JSON-LD from validated registry/site strings with a serializer that escapes `<`, U+2028, and U+2029 and never accepts runtime/user data. Tests parse the emitted JSON and scan for closing-script injection.
- Visible FAQ content remains useful when page-specific. However, Google removed FAQ rich-result documentation and ended FAQ rich results in May 2026. Therefore LocalData does **not** promise FAQ rich-result eligibility or use it as an SEO acceptance gate. `FAQPage` JSON-LD is optional/conditional, emitted only after current search-engine and schema review, and must exactly mirror visible questions/answers without marketing additions.
- Do not emit ratings, reviews, software-application claims, HowTo, datasets, or other schema without eligible visible content and an approved use case.

Primary references: [Google breadcrumb structured data](https://developers.google.com/search/docs/appearance/structured-data/breadcrumb) and [Google Search documentation update removing FAQ rich results](https://developers.google.com/search/updates#removing-faq-rich-result).

## Static-HTML and content acceptance

For every indexable route, `check:seo` reads the built `out/` HTML without a browser runtime and verifies:

- exactly one non-empty H1, a task-specific intro, steps, limitations, privacy statement/link, and related links are present;
- title, description, canonical, robots, OG/Twitter metadata, and valid JSON-LD match the registry/configuration;
- no Wasm/engine execution is needed to reveal the content;
- no planned/beta/unimplemented claim or numeric performance/capacity claim appears without a linked evidence ID;
- all internal links resolve under the chosen URL policy, and the page participates in the required link graph;
- the page appears in the sitemap if and only if it is production-canonical and indexable;
- page body/signature comparisons do not cross the duplicate-content rejection threshold without human approval.

The browser E2E then confirms direct navigation and refresh work, initial controls reflect the real capability, and the engine does not load before file selection.

## Rejection rules

Reject or keep `noindex` when any of the following is true:

- the advertised operation is absent, fake, preview-only, or fails its behavior/E2E gate;
- the page swaps a keyword into shared copy, duplicates an adjacent route's intent, or has no task-specific examples/errors/limits;
- metadata/H1/search intent conflicts with the implemented capability or input/output formats;
- copy says “supports,” “instant,” “secure,” “private,” “offline,” “any size,” a concrete MB/GB limit, a browser matrix, or output fidelity without the required evidence;
- visible content or FAQ contains claims not present in registry/capability tests;
- Related Tools includes a self-link, dead/unready page, or insufficient in/out links;
- canonical, robots, sitemap, status, or environment disagree;
- structured data is invisible, inaccurate, unsafe, duplicated from another page, or used only to chase a removed/unsupported rich result;
- a route is thin because shared UI is the only unique part.

Changing `indexable` from false to true is a reviewed content/release action. An engine implementation passing does not make that change automatically.

## Pre-publication SEO acceptance checklist

Every row records `PASS`, `PARTIAL`, `NOT_VERIFIED`, or `BLOCKED` with an evidence link. Production indexation requires all applicable rows `PASS`.

- [ ] Capability: direct route workflow, errors, cancel/reset, and output/reopen tests pass on the actual advertised formats.
- [ ] Privacy: canary no-egress test passes on the candidate host; copy matches observed network requests.
- [ ] Status: registry says `ready`; release wave is open; no unresolved P0/P1 or content blocker.
- [ ] Intent: human reviewer confirms unique user task, intro, examples, steps, boundaries, error guidance, and FAQs.
- [ ] Claims: every numeric size/speed/vitals/browser/fidelity claim has current benchmark evidence; unsupported claims are removed.
- [ ] Static HTML: built output contains H1, content, controls, limitations, visible FAQ when used, privacy/licenses, and links without executing JavaScript/Wasm.
- [ ] Metadata: unique title/description/H1; one production canonical; correct OG/Twitter; no preview or user data.
- [ ] Index controls: production page says index/follow; preview/workspace/unready variants say noindex/nofollow; direct refresh returns expected content.
- [ ] Sitemap/robots: canonical route is in the production sitemap exactly once; no ineligible route appears; robots permits the crawler to observe page directives.
- [ ] Structured data: breadcrumb matches visible navigation and parses safely; optional FAQ schema mirrors visible content and carries no rich-result promise.
- [ ] Links: no broken/self/unready links; at least two semantically relevant outgoing and incoming edges; anchors read naturally.
- [ ] Accessibility: keyboard path, focus, headings/landmarks, 200% zoom, contrast, reduced motion, touch targets, automated axe, and manual WCAG 2.2 AA review pass or carry an approved limitation.
- [ ] Visual/responsive: 1440, 1024, and 390 px review has no critical overflow or hidden error/control.
- [ ] Brand/legal: owner-approved brand, domain, canonical policy, privacy, dependency notices, trademark/domain review, and English copy.
- [ ] Production verification: post-deployment status, headers, canonical, sitemap, robots, CSP, assets, no-egress test, and search-indexing submission are separately authorized and evidenced.

At Phase 0, the model and official-source drift check are `PASS`; route content, runtime behavior, canonical ownership, candidate-host headers, and indexation are `NOT_VERIFIED`. No route is approved for publication by this document.
