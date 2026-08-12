# Candidate static hosting

## Scope

This configuration prepares a publicly reachable, non-indexable Cloudflare Workers Static Assets candidate. It serves only the current static Home, Privacy, Licenses, and native 404 output from `out/`.

The candidate has no Worker script, application backend, bindings, R2 bucket, secret, data engine, Wasm, upload path, or runtime data processing. Ordinary hosting access logs may still contain request metadata such as IP address, user agent, time, and static path. Provider retention remains a release-review item.

Creating or changing a Cloudflare account, deployment, DNS record, custom domain, R2 object, or secret is outside this repository step and requires separate authorization.

## Configuration

`wrangler.jsonc` fixes the candidate Worker name to `localdata-preview`, uses compatibility date `2026-08-12`, and publishes `./out`. `assets.not_found_handling` is `404-page`, so unknown paths use the generated static 404 rather than falling back to the Home document as an SPA.

`public/_headers` applies the candidate policy to every static path. Next copies this file to `out/_headers` during the production build. The policy provides:

- `X-Robots-Tag: noindex, nofollow, noarchive` as defense in depth in addition to the current document metadata;
- a default-deny CSP with same-origin connections only, no Worker destination or external source, no object embedding, no framing, and no `unsafe-eval`;
- no-referrer, MIME-sniffing, and frame protections;
- a deny-by-default Permissions Policy for capabilities the static candidate does not use.

The current Next.js static export emits framework bootstrap code in inline `<script>` elements. Its generated 404 also uses inline style elements/attributes. For this candidate only, `script-src` and `style-src` therefore include the minimum compatible `'unsafe-inline'` allowance; all other CSP source lists remain restricted to the current static needs. This weakens CSP's protection against injected inline content. It is a recorded preview limitation, not a claim that the CSP is perfect and not a policy suitable for a future data engine without a new output-level CSP review, browser test, and likely nonce/hash strategy.

`connect-src 'self'` permits only the same-origin static route/RSC payload requests that Next App Router uses for link prefetching and client navigation. It does not permit an external API, upload, telemetry endpoint, backend, or controlled asset origin. `worker-src 'none'` remains appropriate because the current candidate has no data Worker. Neither directive may be loosened to an external source or Worker destination until an approved, immutable engine/asset manifest and the privacy-model candidate checks exist.

## Local preparation and verification

From the repository root:

```sh
npm run build
node scripts/check-candidate-hosting.mjs
npm run check:assets
npm run check:seo
npm run check:licenses
```

The hosting checker fails if the configuration gains a Worker/runtime field, uses an SPA fallback, changes the exact static-only headers, permits an external CSP connection, lacks the generated static 404, or fails to copy `_headers` byte-for-byte into `out/`.

## Separately authorized deployment gate

Only after local checks and controller review pass may an authorized operator authenticate the exact project-local Wrangler pin and run:

```sh
npm exec -- wrangler whoami
npm exec -- wrangler deploy --config wrangler.jsonc
```

`wrangler@4.121.0` is a deployment-only development dependency, deliberately pinned with the rest of the toolchain. Do not substitute a global or floating CLI version. If the identity check reports that the CLI is not authenticated, the operator must explicitly complete `npm exec -- wrangler login` before deployment; dashboard login alone does not establish the CLI credential.

The owner-supplied candidate address is `https://localdata-preview.fan13519996230.workers.dev`, with deployment identity `f1953834-92b0-4a0c-a3dd-1a2bb4c0fa4a`. The static metadata and SEO checker use this exact origin for Home, Privacy, and Licenses canonicals while retaining `noindex,nofollow`; this records the candidate address and does not authorize a production release or indexability change.

Post-deployment verification must directly refresh `/`, `/privacy/`, and `/licenses/`; follow the existing Home, Privacy, and Licenses links through normal Next client navigation; confirm same-origin route/RSC payloads succeed; confirm a missing path returns the static 404 rather than Home; confirm every response carries the candidate headers and robots remain noindex; and record that the browser makes no external request or CSP violation. Deployment success alone does not satisfy the privacy model's future engine or production-release gates.

## Platform references

- [Workers Static Assets configuration](https://developers.cloudflare.com/workers/wrangler/configuration/#assets)
- [Static-site generation and custom 404 pages](https://developers.cloudflare.com/workers/static-assets/routing/static-site-generation/)
- [Static asset `_headers`](https://developers.cloudflare.com/workers/static-assets/headers/)
