# Task 1 authoritative final gates

Date: 2026-08-11
Sequence: post-RSC scanner GREEN; this is the last full gate run before staging.
Runtime prefix: `PATH=/private/tmp/node-v24.18.1-darwin-arm64/bin:$PATH`

## all-direct official registry

Command: `PATH=/private/tmp/node-v24.18.1-darwin-arm64/bin:$PATH node scripts/verify-dependency-snapshot.mjs --registry https://registry.npmjs.org --all-direct`
Exit code: 0

```text
Dependency snapshot verified (all approved packages).
```

## installed-direct

Command: `PATH=/private/tmp/node-v24.18.1-darwin-arm64/bin:$PATH node scripts/verify-dependency-snapshot.mjs --registry https://registry.npmjs.org --installed-direct`
Exit code: 0

```text
Dependency snapshot verified (installed Task 1 direct packages).
```

## direct dependency checker

Command: `PATH=/private/tmp/node-v24.18.1-darwin-arm64/bin:$PATH node scripts/check-direct-dependencies.mjs`
Exit code: 0

```text
Direct dependencies verified (20).
```

## exact direct versions

Command: `PATH=/private/tmp/node-v24.18.1-darwin-arm64/bin:$PATH node -e "const p=require('./package.json'); for (const group of ['dependencies','devDependencies']) for (const [n,v] of Object.entries(p[group]||{})) if (/^[~^*]|latest$/.test(v)) throw Error(n+' is not exact')"`
Exit code: 0

```text
(no output)
```

## ESLint dependency tree

Command: `PATH=/private/tmp/node-v24.18.1-darwin-arm64/bin:$PATH npm ls eslint --all`
Exit code: 0

```text
localdata@0.1.0 /private/tmp/localdata-phase0-worktree-20260811
├─┬ eslint-config-next@16.3.0
│ ├─┬ @next/eslint-plugin-next@16.3.0
│ │ └─┬ @eslint-community/eslint-utils@4.9.1
│ │   └── eslint@9.39.5 deduped
│ ├─┬ eslint-import-resolver-typescript@3.10.1
│ │ └── eslint@9.39.5 deduped
│ ├─┬ eslint-plugin-import@2.32.0
│ │ └── eslint@9.39.5 deduped
│ ├─┬ eslint-plugin-jsx-a11y@6.10.2
│ │ └── eslint@9.39.5 deduped
│ ├─┬ eslint-plugin-react-hooks@7.1.1
│ │ └── eslint@9.39.5 deduped
│ ├─┬ eslint-plugin-react@7.37.5
│ │ └── eslint@9.39.5 deduped
│ ├── eslint@9.39.5 deduped
│ └─┬ typescript-eslint@8.67.0
│   ├─┬ @typescript-eslint/eslint-plugin@8.67.0
│   │ ├─┬ @typescript-eslint/type-utils@8.67.0
│   │ │ └── eslint@9.39.5 deduped
│   │ └── eslint@9.39.5 deduped
│   ├─┬ @typescript-eslint/parser@8.67.0
│   │ └── eslint@9.39.5 deduped
│   ├─┬ @typescript-eslint/utils@8.67.0
│   │ └── eslint@9.39.5 deduped
│   └── eslint@9.39.5 deduped
└─┬ eslint@9.39.5
  └─┬ @eslint-community/eslint-utils@4.10.1
    └── eslint@9.39.5 deduped

```

## fresh production build

Command: `PATH=/private/tmp/node-v24.18.1-darwin-arm64/bin:$PATH npm run build`
Exit code: 0

```text

> localdata@0.1.0 build
> next build --webpack

▲ Next.js 16.3.0 (webpack)
✓ Running next.config.ts took 79ms

  Creating an optimized production build ...
✓ Compiled successfully in 1010ms
  Running TypeScript ...
  Finished TypeScript in 1204ms ...
  Collecting page data using 6 workers ...
  Generating static pages using 6 workers (0/5) ...
  Generating static pages using 6 workers (1/5)
  Generating static pages using 6 workers (2/5)
  Generating static pages using 6 workers (3/5)
✓ Generating static pages using 6 workers (5/5) in 458ms
  Finalizing page optimization ...
  Collecting build traces ...

Route (app)
┌ ○ /
├ ○ /_not-found
├ ○ /licenses
└ ○ /privacy


○  (Static)  prerendered as static content

```

## lint

Command: `PATH=/private/tmp/node-v24.18.1-darwin-arm64/bin:$PATH npm run lint`
Exit code: 0

```text

> localdata@0.1.0 lint
> eslint .

```

## typecheck

Command: `PATH=/private/tmp/node-v24.18.1-darwin-arm64/bin:$PATH npm run typecheck`
Exit code: 0

```text

> localdata@0.1.0 typecheck
> tsc --noEmit

```

## unit

Command: `PATH=/private/tmp/node-v24.18.1-darwin-arm64/bin:$PATH npm run test`
Exit code: 0

```text

> localdata@0.1.0 test
> vitest run


 RUN  v4.1.10 /private/tmp/localdata-phase0-worktree-20260811


 Test Files  1 passed (1)
      Tests  135 passed (135)
   Start at  22:35:34
   Duration  6.74s (transform 43ms, setup 94ms, import 46ms, tests 5.92s, environment 574ms)

```

## SEO

Command: `PATH=/private/tmp/node-v24.18.1-darwin-arm64/bin:$PATH npm run check:seo`
Exit code: 0

```text

> localdata@0.1.0 check:seo
> node scripts/check-seo.mjs

SEO verified (3 static routes).
```

## licenses

Command: `PATH=/private/tmp/node-v24.18.1-darwin-arm64/bin:$PATH npm run check:licenses`
Exit code: 0

```text
The complete stdout for this successful invocation is byte-for-byte identical to docs/qa/phase-1-license-inventory.md and is embedded in docs/qa/phase-1-evidence.md.
```

## assets

Command: `PATH=/private/tmp/node-v24.18.1-darwin-arm64/bin:$PATH npm run check:assets`
Exit code: 0

```text

> localdata@0.1.0 check:assets
> node scripts/check-static-assets.mjs

asset: 404/index.html (6313 bytes)
asset: _not-found/index.html (6313 bytes)
asset: index.html (8177 bytes)
asset: licenses/index.html (13077 bytes)
asset: privacy/index.html (9401 bytes)
Static assets verified (44 files, limit 26214400 bytes).
```

## Chromium E2E

Command: `PATH=/private/tmp/node-v24.18.1-darwin-arm64/bin:$PATH PLAYWRIGHT_BROWSERS_PATH=/private/tmp/localdata-playwright npm run test:e2e -- --project=chromium`
Exit code: 0

```text

> localdata@0.1.0 test:e2e
> playwright test --project=chromium

[WebServer] (node:97074) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
[WebServer] (Use `node --trace-warnings ...` to show where the warning was created)
[WebServer] (node:97079) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
[WebServer] (Use `node --trace-warnings ...` to show where the warning was created)
[WebServer] (node:97083) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
[WebServer] (Use `node --trace-warnings ...` to show where the warning was created)
[WebServer] (node:97087) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
[WebServer] (Use `node --trace-warnings ...` to show where the warning was created)
[WebServer] (node:97098) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
[WebServer] (Use `node --trace-warnings ...` to show where the warning was created)
[WebServer] (node:97099) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
[WebServer] (Use `node --trace-warnings ...` to show where the warning was created)
[WebServer] (node:97096) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
[WebServer] (Use `node --trace-warnings ...` to show where the warning was created)
[WebServer] (node:97100) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
[WebServer] (Use `node --trace-warnings ...` to show where the warning was created)
[WebServer] (node:97097) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
[WebServer] (Use `node --trace-warnings ...` to show where the warning was created)
[WebServer] (node:97101) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
[WebServer] (Use `node --trace-warnings ...` to show where the warning was created)
[WebServer] ::ffff:127.0.0.1 - - [11/Aug/2026 22:36:00] "GET / HTTP/1.1" 200 -

Running 3 tests using 1 worker

(node:97130) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
[WebServer] ::ffff:127.0.0.1 - - [11/Aug/2026 22:36:00] "GET / HTTP/1.1" 200 -
[WebServer] ::ffff:127.0.0.1 - - [11/Aug/2026 22:36:00] "GET /_next/static/css/a29de9e864b01470.css HTTP/1.1" 200 -
[WebServer] ::ffff:127.0.0.1 - - [11/Aug/2026 22:36:00] "GET /_next/static/chunks/webpack-44d8aec3c26a0cdc.js HTTP/1.1" 200 -
[WebServer] ::ffff:127.0.0.1 - - [11/Aug/2026 22:36:00] "GET /_next/static/chunks/main-app-5e802b20e08fcff4.js HTTP/1.1" 200 -
[WebServer] ::ffff:127.0.0.1 - - [11/Aug/2026 22:36:00] "GET /_next/static/chunks/4bd1b696-92152b0f5947070d.js HTTP/1.1" 200 -
[WebServer] ::ffff:127.0.0.1 - - [11/Aug/2026 22:36:00] "GET /_next/static/chunks/794-7dc7a7b8a3a9b53e.js HTTP/1.1" 200 -
[WebServer] ::ffff:127.0.0.1 - - [11/Aug/2026 22:36:00] "GET /_next/static/chunks/500-b13bb91f5a6311b6.js HTTP/1.1" 200 -
[WebServer] ::ffff:127.0.0.1 - - [11/Aug/2026 22:36:00] "GET /_next/static/chunks/app/(site)/page-5b5818f4cc5d1943.js HTTP/1.1" 200 -
[WebServer] ::ffff:127.0.0.1 - - [11/Aug/2026 22:36:00] "HEAD / HTTP/1.1" 304 -
[WebServer] ::ffff:127.0.0.1 - - [11/Aug/2026 22:36:00] "HEAD /privacy/ HTTP/1.1" 200 -
[WebServer] ::ffff:127.0.0.1 - - [11/Aug/2026 22:36:00] "HEAD /licenses/ HTTP/1.1" 200 -
[WebServer] ::ffff:127.0.0.1 - - [11/Aug/2026 22:36:00] "GET /__next._tree.txt?_rsc=5CB68i4pnAekjehf HTTP/1.1" 200 -
[WebServer] ::ffff:127.0.0.1 - - [11/Aug/2026 22:36:00] "GET /licenses/__next._tree.txt?_rsc=5CB68i4pnAekjehf HTTP/1.1" 200 -
[WebServer] ::ffff:127.0.0.1 - - [11/Aug/2026 22:36:00] "GET /privacy/__next._tree.txt?_rsc=5CB68i4pnAekjehf HTTP/1.1" 200 -
[WebServer] ::ffff:127.0.0.1 - - [11/Aug/2026 22:36:00] "GET /__next.!KHNpdGUp.__PAGE__.txt?_rsc=gzSU19M5behYtFJ2 HTTP/1.1" 200 -
[WebServer] ::ffff:127.0.0.1 - - [11/Aug/2026 22:36:00] "GET /licenses/__next.!KHNpdGUp.licenses.__PAGE__.txt?_rsc=OkJ3veSI0-VJTWEr HTTP/1.1" 200 -
[WebServer] ::ffff:127.0.0.1 - - [11/Aug/2026 22:36:00] "GET /privacy/__next.!KHNpdGUp.privacy.__PAGE__.txt?_rsc=txQ20H7laEn0VMK1 HTTP/1.1" 200 -
  ✓  1 [chromium] › tests/e2e/static-shell.spec.ts:5:1 › home shell has useful landmarks and keyboard skip navigation (305ms)
[WebServer] ::ffff:127.0.0.1 - - [11/Aug/2026 22:36:00] "GET /privacy/ HTTP/1.1" 200 -
[WebServer] ::ffff:127.0.0.1 - - [11/Aug/2026 22:36:00] "GET /_next/static/css/a29de9e864b01470.css HTTP/1.1" 200 -
[WebServer] ::ffff:127.0.0.1 - - [11/Aug/2026 22:36:00] "GET /_next/static/chunks/794-7dc7a7b8a3a9b53e.js HTTP/1.1" 200 -
[WebServer] ::ffff:127.0.0.1 - - [11/Aug/2026 22:36:00] "GET /_next/static/chunks/webpack-44d8aec3c26a0cdc.js HTTP/1.1" 200 -
[WebServer] ::ffff:127.0.0.1 - - [11/Aug/2026 22:36:00] "GET /_next/static/chunks/4bd1b696-92152b0f5947070d.js HTTP/1.1" 200 -
[WebServer] ::ffff:127.0.0.1 - - [11/Aug/2026 22:36:00] "GET /_next/static/chunks/main-app-5e802b20e08fcff4.js HTTP/1.1" 200 -
[WebServer] ::ffff:127.0.0.1 - - [11/Aug/2026 22:36:00] "GET /_next/static/chunks/app/(site)/privacy/page-5b5818f4cc5d1943.js HTTP/1.1" 200 -
[WebServer] ::ffff:127.0.0.1 - - [11/Aug/2026 22:36:00] "GET /_next/static/chunks/500-b13bb91f5a6311b6.js HTTP/1.1" 200 -
[WebServer] ::ffff:127.0.0.1 - - [11/Aug/2026 22:36:01] "HEAD / HTTP/1.1" 200 -
[WebServer] ::ffff:127.0.0.1 - - [11/Aug/2026 22:36:01] "HEAD /privacy/ HTTP/1.1" 304 -
[WebServer] ::ffff:127.0.0.1 - - [11/Aug/2026 22:36:01] "HEAD /licenses/ HTTP/1.1" 200 -
[WebServer] ::ffff:127.0.0.1 - - [11/Aug/2026 22:36:01] "GET /__next._tree.txt?_rsc=WzUDN3am5ctH078F HTTP/1.1" 200 -
[WebServer] ::ffff:127.0.0.1 - - [11/Aug/2026 22:36:01] "GET /privacy/__next._tree.txt?_rsc=WzUDN3am5ctH078F HTTP/1.1" 200 -
[WebServer] ::ffff:127.0.0.1 - - [11/Aug/2026 22:36:01] "GET /licenses/__next._tree.txt?_rsc=WzUDN3am5ctH078F HTTP/1.1" 200 -
[WebServer] ::ffff:127.0.0.1 - - [11/Aug/2026 22:36:01] "GET /privacy/ HTTP/1.1" 304 -
[WebServer] ::ffff:127.0.0.1 - - [11/Aug/2026 22:36:01] "GET /__next.!KHNpdGUp.__PAGE__.txt?_rsc=hQ7q-rQ2__RZoLcD HTTP/1.1" 200 -
[WebServer] ::ffff:127.0.0.1 - - [11/Aug/2026 22:36:01] "GET /_next/static/css/a29de9e864b01470.css HTTP/1.1" 304 -
[WebServer] ::ffff:127.0.0.1 - - [11/Aug/2026 22:36:01] "GET /_next/static/chunks/webpack-44d8aec3c26a0cdc.js HTTP/1.1" 304 -
[WebServer] ::ffff:127.0.0.1 - - [11/Aug/2026 22:36:01] "GET /_next/static/chunks/4bd1b696-92152b0f5947070d.js HTTP/1.1" 304 -
[WebServer] ::ffff:127.0.0.1 - - [11/Aug/2026 22:36:01] "GET /_next/static/chunks/794-7dc7a7b8a3a9b53e.js HTTP/1.1" 304 -
[WebServer] ::ffff:127.0.0.1 - - [11/Aug/2026 22:36:01] "GET /_next/static/chunks/main-app-5e802b20e08fcff4.js HTTP/1.1" 304 -
[WebServer] ::ffff:127.0.0.1 - - [11/Aug/2026 22:36:01] "GET /_next/static/chunks/500-b13bb91f5a6311b6.js HTTP/1.1" 304 -
[WebServer] ::ffff:127.0.0.1 - - [11/Aug/2026 22:36:01] "GET /_next/static/chunks/app/(site)/privacy/page-5b5818f4cc5d1943.js HTTP/1.1" 304 -
[WebServer] ::ffff:127.0.0.1 - - [11/Aug/2026 22:36:01] "HEAD / HTTP/1.1" 200 -
[WebServer] ::ffff:127.0.0.1 - - [11/Aug/2026 22:36:01] "HEAD /licenses/ HTTP/1.1" 200 -
[WebServer] ::ffff:127.0.0.1 - - [11/Aug/2026 22:36:01] "GET /privacy/__next.!KHNpdGUp.privacy.__PAGE__.txt?_rsc=ocBZmg9TAPLo7gTe HTTP/1.1" 200 -
[WebServer] ::ffff:127.0.0.1 - - [11/Aug/2026 22:36:01] "GET /__next.!KHNpdGUp.__PAGE__.txt?_rsc=hQ7q-rQ2__RZoLcD HTTP/1.1" 200 -
[WebServer] ::ffff:127.0.0.1 - - [11/Aug/2026 22:36:01] "GET /licenses/__next.!KHNpdGUp.licenses.__PAGE__.txt?_rsc=7SYWgT6BwxH925Ea HTTP/1.1" 200 -
  ✓  2 [chromium] › tests/e2e/static-shell.spec.ts:17:3 › Privacy is useful static HTML after direct refresh (180ms)
[WebServer] ::ffff:127.0.0.1 - - [11/Aug/2026 22:36:01] "GET /licenses/ HTTP/1.1" 200 -
[WebServer] ::ffff:127.0.0.1 - - [11/Aug/2026 22:36:01] "GET /_next/static/css/a29de9e864b01470.css HTTP/1.1" 200 -
[WebServer] ::ffff:127.0.0.1 - - [11/Aug/2026 22:36:01] "GET /_next/static/chunks/webpack-44d8aec3c26a0cdc.js HTTP/1.1" 200 -
[WebServer] ::ffff:127.0.0.1 - - [11/Aug/2026 22:36:01] "GET /_next/static/chunks/4bd1b696-92152b0f5947070d.js HTTP/1.1" 200 -
[WebServer] ::ffff:127.0.0.1 - - [11/Aug/2026 22:36:01] "GET /_next/static/chunks/794-7dc7a7b8a3a9b53e.js HTTP/1.1" 200 -
[WebServer] ::ffff:127.0.0.1 - - [11/Aug/2026 22:36:01] "GET /_next/static/chunks/main-app-5e802b20e08fcff4.js HTTP/1.1" 200 -
[WebServer] ::ffff:127.0.0.1 - - [11/Aug/2026 22:36:01] "GET /_next/static/chunks/app/(site)/licenses/page-5b5818f4cc5d1943.js HTTP/1.1" 200 -
[WebServer] ::ffff:127.0.0.1 - - [11/Aug/2026 22:36:01] "GET /_next/static/chunks/500-b13bb91f5a6311b6.js HTTP/1.1" 200 -
[WebServer] ::ffff:127.0.0.1 - - [11/Aug/2026 22:36:01] "HEAD / HTTP/1.1" 200 -
[WebServer] ::ffff:127.0.0.1 - - [11/Aug/2026 22:36:01] "HEAD /privacy/ HTTP/1.1" 200 -
[WebServer] ::ffff:127.0.0.1 - - [11/Aug/2026 22:36:01] "GET /__next._tree.txt?_rsc=9eoz6ikm-U7ReHkr HTTP/1.1" 200 -
[WebServer] ::ffff:127.0.0.1 - - [11/Aug/2026 22:36:01] "GET /privacy/__next._tree.txt?_rsc=9eoz6ikm-U7ReHkr HTTP/1.1" 200 -
[WebServer] ::ffff:127.0.0.1 - - [11/Aug/2026 22:36:01] "GET /licenses/__next._tree.txt?_rsc=9eoz6ikm-U7ReHkr HTTP/1.1" 200 -
[WebServer] ::ffff:127.0.0.1 - - [11/Aug/2026 22:36:01] "GET /licenses/ HTTP/1.1" 304 -
[WebServer] ::ffff:127.0.0.1 - - [11/Aug/2026 22:36:01] "GET /licenses/__next.!KHNpdGUp.licenses.__PAGE__.txt?_rsc=AU40h75za1H9JYO8 HTTP/1.1" 200 -
[WebServer] ::ffff:127.0.0.1 - - [11/Aug/2026 22:36:01] "HEAD / HTTP/1.1" 200 -
[WebServer] ::ffff:127.0.0.1 - - [11/Aug/2026 22:36:01] "HEAD /privacy/ HTTP/1.1" 200 -
[WebServer] ::ffff:127.0.0.1 - - [11/Aug/2026 22:36:01] "GET /__next.!KHNpdGUp.__PAGE__.txt?_rsc=d7gZmMaemybopX-n HTTP/1.1" 200 -
[WebServer] ::ffff:127.0.0.1 - - [11/Aug/2026 22:36:01] "GET /privacy/__next.!KHNpdGUp.privacy.__PAGE__.txt?_rsc=1bCBt2LVQRUbtAXs HTTP/1.1" 200 -
[WebServer] ::ffff:127.0.0.1 - - [11/Aug/2026 22:36:01] "GET /licenses/__next.!KHNpdGUp.licenses.__PAGE__.txt?_rsc=AU40h75za1H9JYO8 HTTP/1.1" 200 -
  ✓  3 [chromium] › tests/e2e/static-shell.spec.ts:17:3 › Licenses is useful static HTML after direct refresh (169ms)

  3 passed (11.2s)
```

## CI release-token scan

Command: `rg -n "deploy|publish|wrangler|vercel" .github/workflows/ci.yml`
Exit code: 1

```text
(no output)
```

## future/runtime marker scan

Command: `rg -n -i "duckdb|sqlite|tanstack|\\.wasm" package.json package-lock.json out`
Exit code: 1

```text
(no output)
```

## native/Wasm filename scan

Command: `find out -type f \( -name '*.node' -o -name '*.dylib' -o -name '*.so' -o -name '*.dll' -o -name '*.wasm' \) -print`
Exit code: 0

```text
(no output)
```

## diff whitespace

Command: `git diff --check`
Exit code: 0

```text
(no output)
```
