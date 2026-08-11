# Task 1 scoped re-review final gates

Date: 2026-08-11
Scope: R-1 install boundary, R-2 SEO attribute/comment spoofing, and R-3 universal output marker scan.
Runtime prefix: `PATH=/private/tmp/node-v24.18.1-darwin-arm64/bin:$PATH`.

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
✓ Running next.config.ts took 71ms

  Creating an optimized production build ...
✓ Compiled successfully in 855ms
  Running TypeScript ...
  Finished TypeScript in 1060ms ...
  Collecting page data using 6 workers ...
  Generating static pages using 6 workers (0/5) ...
  Generating static pages using 6 workers (1/5)
  Generating static pages using 6 workers (2/5)
  Generating static pages using 6 workers (3/5)
✓ Generating static pages using 6 workers (5/5) in 403ms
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
      Tests  143 passed (143)
   Start at  22:55:56
   Duration  6.31s (transform 31ms, setup 78ms, import 31ms, tests 5.61s, environment 498ms)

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

> localdata@0.1.0 check:licenses
> node scripts/check-licenses.mjs --out out

LOCK INVENTORY
ALLOW_NO_NOTICE  @adobe/css-tools@4.5.0  MIT
ALLOW_NO_NOTICE  @alloc/quick-lru@5.2.0  MIT
ALLOW_NO_NOTICE  @asamuzakjp/css-color@6.0.7  MIT
ALLOW_NO_NOTICE  @asamuzakjp/css-color/node_modules/lru-cache@11.5.2  BlueOak-1.0.0
ALLOW_NO_NOTICE  @asamuzakjp/dom-selector@8.3.2  MIT
ALLOW_NO_NOTICE  @asamuzakjp/dom-selector/node_modules/lru-cache@11.5.2  BlueOak-1.0.0
NOTICE_REQUIRED  @axe-core/playwright@4.12.1  MPL-2.0  test-only; MPL-2.0 notice required
ALLOW_NO_NOTICE  @babel/code-frame@7.29.7  MIT
ALLOW_NO_NOTICE  @babel/compat-data@7.29.7  MIT
ALLOW_NO_NOTICE  @babel/core@7.29.7  MIT
ALLOW_NO_NOTICE  @babel/core/node_modules/semver@6.3.1  ISC
ALLOW_NO_NOTICE  @babel/generator@7.29.8  MIT
ALLOW_NO_NOTICE  @babel/helper-compilation-targets@7.29.7  MIT
ALLOW_NO_NOTICE  @babel/helper-compilation-targets/node_modules/semver@6.3.1  ISC
ALLOW_NO_NOTICE  @babel/helper-globals@7.29.7  MIT
ALLOW_NO_NOTICE  @babel/helper-module-imports@7.29.7  MIT
ALLOW_NO_NOTICE  @babel/helper-module-transforms@7.29.7  MIT
ALLOW_NO_NOTICE  @babel/helper-string-parser@7.29.7  MIT
ALLOW_NO_NOTICE  @babel/helper-validator-identifier@7.29.7  MIT
ALLOW_NO_NOTICE  @babel/helper-validator-option@7.29.7  MIT
ALLOW_NO_NOTICE  @babel/helpers@7.29.7  MIT
ALLOW_NO_NOTICE  @babel/parser@7.29.8  MIT
ALLOW_NO_NOTICE  @babel/runtime@7.29.7  MIT
ALLOW_NO_NOTICE  @babel/template@7.29.7  MIT
ALLOW_NO_NOTICE  @babel/traverse@7.29.8  MIT
ALLOW_NO_NOTICE  @babel/types@7.29.8  MIT
ALLOW_NO_NOTICE  @bramus/specificity@2.4.2  MIT
ALLOW_NO_NOTICE  @csstools/color-helpers@6.1.0  MIT-0
ALLOW_NO_NOTICE  @csstools/css-calc@3.3.0  MIT
ALLOW_NO_NOTICE  @csstools/css-color-parser@4.1.10  MIT
ALLOW_NO_NOTICE  @csstools/css-parser-algorithms@4.0.0  MIT
ALLOW_NO_NOTICE  @csstools/css-syntax-patches-for-csstree@1.1.7  MIT-0
ALLOW_NO_NOTICE  @csstools/css-tokenizer@4.0.0  MIT
ALLOW_NO_NOTICE  @emnapi/core@1.10.0  MIT
ALLOW_NO_NOTICE  @emnapi/runtime@1.11.3  MIT
ALLOW_NO_NOTICE  @emnapi/wasi-threads@1.2.1  MIT
ALLOW_NO_NOTICE  @eslint-community/eslint-utils@4.10.1  MIT
ALLOW_NO_NOTICE  @eslint-community/eslint-utils/node_modules/eslint-visitor-keys@3.4.3  Apache-2.0
ALLOW_NO_NOTICE  @eslint-community/regexpp@4.12.2  MIT
ALLOW_NO_NOTICE  @eslint/config-array@0.21.2  Apache-2.0
ALLOW_NO_NOTICE  @eslint/config-helpers@0.4.2  Apache-2.0
ALLOW_NO_NOTICE  @eslint/core@0.17.0  Apache-2.0
ALLOW_NO_NOTICE  @eslint/eslintrc@3.3.6  MIT
ALLOW_NO_NOTICE  @eslint/eslintrc/node_modules/globals@14.0.0  MIT
ALLOW_NO_NOTICE  @eslint/js@9.39.5  MIT
ALLOW_NO_NOTICE  @eslint/object-schema@2.1.7  Apache-2.0
ALLOW_NO_NOTICE  @eslint/plugin-kit@0.4.1  Apache-2.0
ALLOW_NO_NOTICE  @exodus/bytes@1.15.1  MIT
ALLOW_NO_NOTICE  @humanfs/core@0.19.2  Apache-2.0
ALLOW_NO_NOTICE  @humanfs/node@0.16.8  Apache-2.0
ALLOW_NO_NOTICE  @humanfs/types@0.15.0  Apache-2.0
ALLOW_NO_NOTICE  @humanwhocodes/module-importer@1.0.1  Apache-2.0
ALLOW_NO_NOTICE  @humanwhocodes/retry@0.4.3  Apache-2.0
ALLOW_NO_NOTICE  @img/colour@1.1.0  MIT
BUILD_ONLY_CONDITIONAL  @img/sharp-darwin-arm64@0.35.3  Apache-2.0  installed
BUILD_ONLY_CONDITIONAL  @img/sharp-darwin-x64@0.35.3  Apache-2.0  lock-only
BUILD_ONLY_CONDITIONAL  @img/sharp-freebsd-wasm32@0.35.3  Apache-2.0  lock-only
BUILD_ONLY_CONDITIONAL  @img/sharp-libvips-darwin-arm64@1.3.2  LGPL-3.0-or-later  installed
BUILD_ONLY_CONDITIONAL  @img/sharp-libvips-darwin-x64@1.3.2  LGPL-3.0-or-later  lock-only
BUILD_ONLY_CONDITIONAL  @img/sharp-libvips-linux-arm@1.3.2  LGPL-3.0-or-later  lock-only
BUILD_ONLY_CONDITIONAL  @img/sharp-libvips-linux-arm64@1.3.2  LGPL-3.0-or-later  lock-only
BUILD_ONLY_CONDITIONAL  @img/sharp-libvips-linux-ppc64@1.3.2  LGPL-3.0-or-later  lock-only
BUILD_ONLY_CONDITIONAL  @img/sharp-libvips-linux-riscv64@1.3.2  LGPL-3.0-or-later  lock-only
BUILD_ONLY_CONDITIONAL  @img/sharp-libvips-linux-s390x@1.3.2  LGPL-3.0-or-later  lock-only
BUILD_ONLY_CONDITIONAL  @img/sharp-libvips-linux-x64@1.3.2  LGPL-3.0-or-later  lock-only
BUILD_ONLY_CONDITIONAL  @img/sharp-libvips-linuxmusl-arm64@1.3.2  LGPL-3.0-or-later  lock-only
BUILD_ONLY_CONDITIONAL  @img/sharp-libvips-linuxmusl-x64@1.3.2  LGPL-3.0-or-later  lock-only
BUILD_ONLY_CONDITIONAL  @img/sharp-linux-arm@0.35.3  Apache-2.0  lock-only
BUILD_ONLY_CONDITIONAL  @img/sharp-linux-arm64@0.35.3  Apache-2.0  lock-only
BUILD_ONLY_CONDITIONAL  @img/sharp-linux-ppc64@0.35.3  Apache-2.0  lock-only
BUILD_ONLY_CONDITIONAL  @img/sharp-linux-riscv64@0.35.3  Apache-2.0  lock-only
BUILD_ONLY_CONDITIONAL  @img/sharp-linux-s390x@0.35.3  Apache-2.0  lock-only
BUILD_ONLY_CONDITIONAL  @img/sharp-linux-x64@0.35.3  Apache-2.0  lock-only
BUILD_ONLY_CONDITIONAL  @img/sharp-linuxmusl-arm64@0.35.3  Apache-2.0  lock-only
BUILD_ONLY_CONDITIONAL  @img/sharp-linuxmusl-x64@0.35.3  Apache-2.0  lock-only
BUILD_ONLY_CONDITIONAL  @img/sharp-wasm32@0.35.3  Apache-2.0 AND LGPL-3.0-or-later AND MIT  lock-only
BUILD_ONLY_CONDITIONAL  @img/sharp-webcontainers-wasm32@0.35.3  Apache-2.0  lock-only
BUILD_ONLY_CONDITIONAL  @img/sharp-win32-arm64@0.35.3  Apache-2.0 AND LGPL-3.0-or-later  lock-only
BUILD_ONLY_CONDITIONAL  @img/sharp-win32-ia32@0.35.3  Apache-2.0 AND LGPL-3.0-or-later  lock-only
BUILD_ONLY_CONDITIONAL  @img/sharp-win32-x64@0.35.3  Apache-2.0 AND LGPL-3.0-or-later  lock-only
ALLOW_NO_NOTICE  @jridgewell/gen-mapping@0.3.13  MIT
ALLOW_NO_NOTICE  @jridgewell/remapping@2.3.5  MIT
ALLOW_NO_NOTICE  @jridgewell/resolve-uri@3.1.2  MIT
ALLOW_NO_NOTICE  @jridgewell/sourcemap-codec@1.5.5  MIT
ALLOW_NO_NOTICE  @jridgewell/trace-mapping@0.3.31  MIT
ALLOW_NO_NOTICE  @napi-rs/wasm-runtime@1.2.2  MIT
ALLOW_NO_NOTICE  @next/env@16.3.0  MIT
ALLOW_NO_NOTICE  @next/eslint-plugin-next@16.3.0  MIT
ALLOW_NO_NOTICE  @next/eslint-plugin-next/node_modules/@eslint-community/eslint-utils@4.9.1  MIT
ALLOW_NO_NOTICE  @next/eslint-plugin-next/node_modules/eslint-visitor-keys@3.4.3  Apache-2.0
ALLOW_NO_NOTICE  @next/swc-darwin-arm64@16.3.0  MIT
ALLOW_NO_NOTICE  @next/swc-darwin-x64@16.3.0  MIT
ALLOW_NO_NOTICE  @next/swc-linux-arm64-gnu@16.3.0  MIT
ALLOW_NO_NOTICE  @next/swc-linux-arm64-musl@16.3.0  MIT
ALLOW_NO_NOTICE  @next/swc-linux-x64-gnu@16.3.0  MIT
ALLOW_NO_NOTICE  @next/swc-linux-x64-musl@16.3.0  MIT
ALLOW_NO_NOTICE  @next/swc-win32-arm64-msvc@16.3.0  MIT
ALLOW_NO_NOTICE  @next/swc-win32-x64-msvc@16.3.0  MIT
ALLOW_NO_NOTICE  @nodelib/fs.scandir@2.1.5  MIT
ALLOW_NO_NOTICE  @nodelib/fs.stat@2.0.5  MIT
ALLOW_NO_NOTICE  @nodelib/fs.walk@1.2.8  MIT
ALLOW_NO_NOTICE  @nolyfill/is-core-module@1.0.39  MIT
ALLOW_NO_NOTICE  @oxc-project/types@0.143.0  MIT
ALLOW_NO_NOTICE  @playwright/test@1.62.1  Apache-2.0
ALLOW_NO_NOTICE  @rolldown/binding-android-arm64@1.2.3  MIT
ALLOW_NO_NOTICE  @rolldown/binding-darwin-arm64@1.2.3  MIT
ALLOW_NO_NOTICE  @rolldown/binding-darwin-x64@1.2.3  MIT
ALLOW_NO_NOTICE  @rolldown/binding-freebsd-x64@1.2.3  MIT
ALLOW_NO_NOTICE  @rolldown/binding-linux-arm-gnueabihf@1.2.3  MIT
ALLOW_NO_NOTICE  @rolldown/binding-linux-arm64-gnu@1.2.3  MIT
ALLOW_NO_NOTICE  @rolldown/binding-linux-arm64-musl@1.2.3  MIT
ALLOW_NO_NOTICE  @rolldown/binding-linux-ppc64-gnu@1.2.3  MIT
ALLOW_NO_NOTICE  @rolldown/binding-linux-s390x-gnu@1.2.3  MIT
ALLOW_NO_NOTICE  @rolldown/binding-linux-x64-gnu@1.2.3  MIT
ALLOW_NO_NOTICE  @rolldown/binding-linux-x64-musl@1.2.3  MIT
ALLOW_NO_NOTICE  @rolldown/binding-openharmony-arm64@1.2.3  MIT
ALLOW_NO_NOTICE  @rolldown/binding-win32-arm64-msvc@1.2.3  MIT
ALLOW_NO_NOTICE  @rolldown/binding-win32-x64-msvc@1.2.3  MIT
ALLOW_NO_NOTICE  @rolldown/pluginutils@1.0.1  MIT
ALLOW_NO_NOTICE  @rtsao/scc@1.1.0  MIT
ALLOW_NO_NOTICE  @standard-schema/spec@1.1.0  MIT
ALLOW_NO_NOTICE  @swc/helpers@0.5.15  Apache-2.0
ALLOW_NO_NOTICE  @tailwindcss/node@4.3.3  MIT
ALLOW_NO_NOTICE  @tailwindcss/oxide@4.3.3  MIT
ALLOW_NO_NOTICE  @tailwindcss/oxide-android-arm64@4.3.3  MIT
ALLOW_NO_NOTICE  @tailwindcss/oxide-darwin-arm64@4.3.3  MIT
ALLOW_NO_NOTICE  @tailwindcss/oxide-darwin-x64@4.3.3  MIT
ALLOW_NO_NOTICE  @tailwindcss/oxide-freebsd-x64@4.3.3  MIT
ALLOW_NO_NOTICE  @tailwindcss/oxide-linux-arm-gnueabihf@4.3.3  MIT
ALLOW_NO_NOTICE  @tailwindcss/oxide-linux-arm64-gnu@4.3.3  MIT
ALLOW_NO_NOTICE  @tailwindcss/oxide-linux-arm64-musl@4.3.3  MIT
ALLOW_NO_NOTICE  @tailwindcss/oxide-linux-x64-gnu@4.3.3  MIT
ALLOW_NO_NOTICE  @tailwindcss/oxide-linux-x64-musl@4.3.3  MIT
ALLOW_NO_NOTICE  @tailwindcss/oxide-wasm32-wasi@4.3.3  MIT
ALLOW_NO_NOTICE  @tailwindcss/oxide-win32-arm64-msvc@4.3.3  MIT
ALLOW_NO_NOTICE  @tailwindcss/oxide-win32-x64-msvc@4.3.3  MIT
ALLOW_NO_NOTICE  @tailwindcss/postcss@4.3.3  MIT
ALLOW_NO_NOTICE  @testing-library/dom@10.4.1  MIT
ALLOW_NO_NOTICE  @testing-library/jest-dom@7.0.1  MIT
ALLOW_NO_NOTICE  @testing-library/jest-dom/node_modules/dom-accessibility-api@0.6.3  MIT
ALLOW_NO_NOTICE  @testing-library/react@16.3.2  MIT
ALLOW_NO_NOTICE  @tybys/wasm-util@0.10.3  MIT
ALLOW_NO_NOTICE  @types/aria-query@5.0.4  MIT
ALLOW_NO_NOTICE  @types/chai@5.2.3  MIT
ALLOW_NO_NOTICE  @types/deep-eql@4.0.2  MIT
ALLOW_NO_NOTICE  @types/estree@1.0.9  MIT
ALLOW_NO_NOTICE  @types/json-schema@7.0.15  MIT
ALLOW_NO_NOTICE  @types/json5@0.0.29  MIT
ALLOW_NO_NOTICE  @types/node@24.13.3  MIT
ALLOW_NO_NOTICE  @types/react@19.2.18  MIT
ALLOW_NO_NOTICE  @types/react-dom@19.2.4  MIT
ALLOW_NO_NOTICE  @typescript-eslint/scope-manager@8.67.0  MIT
ALLOW_NO_NOTICE  @typescript-eslint/types@8.67.0  MIT
ALLOW_NO_NOTICE  @typescript-eslint/visitor-keys@8.67.0  MIT
ALLOW_NO_NOTICE  @unrs/resolver-binding-android-arm-eabi@1.12.2  MIT
ALLOW_NO_NOTICE  @unrs/resolver-binding-android-arm64@1.12.2  MIT
ALLOW_NO_NOTICE  @unrs/resolver-binding-darwin-arm64@1.12.2  MIT
ALLOW_NO_NOTICE  @unrs/resolver-binding-darwin-x64@1.12.2  MIT
ALLOW_NO_NOTICE  @unrs/resolver-binding-freebsd-x64@1.12.2  MIT
ALLOW_NO_NOTICE  @unrs/resolver-binding-linux-arm-gnueabihf@1.12.2  MIT
ALLOW_NO_NOTICE  @unrs/resolver-binding-linux-arm-musleabihf@1.12.2  MIT
ALLOW_NO_NOTICE  @unrs/resolver-binding-linux-arm64-gnu@1.12.2  MIT
ALLOW_NO_NOTICE  @unrs/resolver-binding-linux-arm64-musl@1.12.2  MIT
ALLOW_NO_NOTICE  @unrs/resolver-binding-linux-loong64-gnu@1.12.2  MIT
ALLOW_NO_NOTICE  @unrs/resolver-binding-linux-loong64-musl@1.12.2  MIT
ALLOW_NO_NOTICE  @unrs/resolver-binding-linux-ppc64-gnu@1.12.2  MIT
ALLOW_NO_NOTICE  @unrs/resolver-binding-linux-riscv64-gnu@1.12.2  MIT
ALLOW_NO_NOTICE  @unrs/resolver-binding-linux-riscv64-musl@1.12.2  MIT
ALLOW_NO_NOTICE  @unrs/resolver-binding-linux-s390x-gnu@1.12.2  MIT
ALLOW_NO_NOTICE  @unrs/resolver-binding-linux-x64-gnu@1.12.2  MIT
ALLOW_NO_NOTICE  @unrs/resolver-binding-linux-x64-musl@1.12.2  MIT
ALLOW_NO_NOTICE  @unrs/resolver-binding-openharmony-arm64@1.12.2  MIT
ALLOW_NO_NOTICE  @unrs/resolver-binding-wasm32-wasi@1.12.2  MIT
ALLOW_NO_NOTICE  @unrs/resolver-binding-wasm32-wasi/node_modules/@emnapi/runtime@1.10.0  MIT
ALLOW_NO_NOTICE  @unrs/resolver-binding-win32-arm64-msvc@1.12.2  MIT
ALLOW_NO_NOTICE  @unrs/resolver-binding-win32-ia32-msvc@1.12.2  MIT
ALLOW_NO_NOTICE  @unrs/resolver-binding-win32-x64-msvc@1.12.2  MIT
ALLOW_NO_NOTICE  @vitest/expect@4.1.10  MIT
ALLOW_NO_NOTICE  @vitest/mocker@4.1.10  MIT
ALLOW_NO_NOTICE  @vitest/pretty-format@4.1.10  MIT
ALLOW_NO_NOTICE  @vitest/runner@4.1.10  MIT
ALLOW_NO_NOTICE  @vitest/snapshot@4.1.10  MIT
ALLOW_NO_NOTICE  @vitest/spy@4.1.10  MIT
ALLOW_NO_NOTICE  @vitest/utils@4.1.10  MIT
ALLOW_NO_NOTICE  acorn@8.18.0  MIT
ALLOW_NO_NOTICE  acorn-jsx@5.3.2  MIT
ALLOW_NO_NOTICE  ajv@6.15.0  MIT
ALLOW_NO_NOTICE  ansi-regex@5.0.1  MIT
ALLOW_NO_NOTICE  ansi-styles@5.2.0  MIT
ALLOW_NO_NOTICE  argparse@2.0.1  Python-2.0
ALLOW_NO_NOTICE  aria-query@5.3.0  Apache-2.0
ALLOW_NO_NOTICE  array-buffer-byte-length@1.0.2  MIT
ALLOW_NO_NOTICE  array-includes@3.1.9  MIT
ALLOW_NO_NOTICE  array.prototype.findlast@1.2.5  MIT
ALLOW_NO_NOTICE  array.prototype.findlastindex@1.2.6  MIT
ALLOW_NO_NOTICE  array.prototype.flat@1.3.3  MIT
ALLOW_NO_NOTICE  array.prototype.flatmap@1.3.3  MIT
ALLOW_NO_NOTICE  array.prototype.tosorted@1.1.4  MIT
ALLOW_NO_NOTICE  arraybuffer.prototype.slice@1.0.4  MIT
ALLOW_NO_NOTICE  assertion-error@2.0.1  MIT
ALLOW_NO_NOTICE  ast-types-flow@0.0.8  MIT
ALLOW_NO_NOTICE  async-function@1.0.0  MIT
ALLOW_NO_NOTICE  available-typed-arrays@1.0.7  MIT
NOTICE_REQUIRED  axe-core@4.12.1  MPL-2.0  test-only; MPL-2.0 notice required
ALLOW_NO_NOTICE  axobject-query@4.1.0  Apache-2.0
ALLOW_NO_NOTICE  balanced-match@1.0.2  MIT
ALLOW_NO_NOTICE  baseline-browser-mapping@2.11.13  Apache-2.0
ALLOW_NO_NOTICE  bidi-js@1.0.3  MIT
ALLOW_NO_NOTICE  brace-expansion@1.1.18  MIT
ALLOW_NO_NOTICE  braces@3.0.3  MIT
ALLOW_NO_NOTICE  browserslist@4.28.8  MIT
ALLOW_NO_NOTICE  call-bind@1.0.9  MIT
ALLOW_NO_NOTICE  call-bind-apply-helpers@1.0.2  MIT
ALLOW_NO_NOTICE  call-bound@1.0.4  MIT
ALLOW_NO_NOTICE  callsites@3.1.0  MIT
NOTICE_REQUIRED  caniuse-lite@1.0.30001809  CC-BY-4.0  build-data
ALLOW_NO_NOTICE  chai@6.2.2  MIT
ALLOW_NO_NOTICE  chalk@4.1.2  MIT
ALLOW_NO_NOTICE  chalk/node_modules/ansi-styles@4.3.0  MIT
ALLOW_NO_NOTICE  client-only@0.0.1  MIT
ALLOW_NO_NOTICE  color-convert@2.0.1  MIT
ALLOW_NO_NOTICE  color-name@1.1.4  MIT
ALLOW_NO_NOTICE  concat-map@0.0.1  MIT
ALLOW_NO_NOTICE  convert-source-map@2.0.0  MIT
ALLOW_NO_NOTICE  cross-spawn@7.0.6  MIT
ALLOW_NO_NOTICE  css-tree@3.2.1  MIT
ALLOW_NO_NOTICE  css.escape@1.5.1  MIT
ALLOW_NO_NOTICE  csstype@3.2.3  MIT
ALLOW_NO_NOTICE  damerau-levenshtein@1.0.8  BSD-2-Clause
ALLOW_NO_NOTICE  data-urls@7.0.0  MIT
ALLOW_NO_NOTICE  data-urls/node_modules/whatwg-url@16.0.1  MIT
ALLOW_NO_NOTICE  data-view-buffer@1.0.2  MIT
ALLOW_NO_NOTICE  data-view-byte-length@1.0.2  MIT
ALLOW_NO_NOTICE  data-view-byte-offset@1.0.1  MIT
ALLOW_NO_NOTICE  debug@4.4.3  MIT
ALLOW_NO_NOTICE  decimal.js@10.6.0  MIT
ALLOW_NO_NOTICE  deep-is@0.1.4  MIT
ALLOW_NO_NOTICE  define-data-property@1.1.4  MIT
ALLOW_NO_NOTICE  define-properties@1.2.1  MIT
ALLOW_NO_NOTICE  dequal@2.0.3  MIT
ALLOW_NO_NOTICE  detect-libc@2.1.2  Apache-2.0
ALLOW_NO_NOTICE  doctrine@2.1.0  Apache-2.0
ALLOW_NO_NOTICE  dom-accessibility-api@0.5.16  MIT
ALLOW_NO_NOTICE  dunder-proto@1.0.1  MIT
ALLOW_NO_NOTICE  electron-to-chromium@1.5.404  ISC
ALLOW_NO_NOTICE  emoji-regex@9.2.2  MIT
ALLOW_NO_NOTICE  enhanced-resolve@5.24.5  MIT
ALLOW_NO_NOTICE  entities@8.0.0  BSD-2-Clause
ALLOW_NO_NOTICE  es-abstract@1.24.2  MIT
ALLOW_NO_NOTICE  es-abstract-get@1.0.0  MIT
ALLOW_NO_NOTICE  es-define-property@1.0.1  MIT
ALLOW_NO_NOTICE  es-errors@1.3.0  MIT
ALLOW_NO_NOTICE  es-iterator-helpers@1.4.0  MIT
ALLOW_NO_NOTICE  es-module-lexer@2.3.1  MIT
ALLOW_NO_NOTICE  es-object-atoms@1.1.2  MIT
ALLOW_NO_NOTICE  es-set-tostringtag@2.1.0  MIT
ALLOW_NO_NOTICE  es-shim-unscopables@1.1.0  MIT
ALLOW_NO_NOTICE  es-to-primitive@1.3.4  MIT
ALLOW_NO_NOTICE  escalade@3.2.0  MIT
ALLOW_NO_NOTICE  escape-string-regexp@4.0.0  MIT
ALLOW_NO_NOTICE  eslint@9.39.5  MIT
ALLOW_NO_NOTICE  eslint-config-next@16.3.0  MIT
ALLOW_NO_NOTICE  eslint-config-next/node_modules/aria-query@5.3.2  Apache-2.0
ALLOW_NO_NOTICE  eslint-config-next/node_modules/eslint-import-resolver-typescript@3.10.1  ISC
ALLOW_NO_NOTICE  eslint-config-next/node_modules/eslint-plugin-import@2.32.0  MIT
ALLOW_NO_NOTICE  eslint-config-next/node_modules/eslint-plugin-import/node_modules/debug@3.2.7  MIT
ALLOW_NO_NOTICE  eslint-config-next/node_modules/eslint-plugin-jsx-a11y@6.10.2  MIT
ALLOW_NO_NOTICE  eslint-config-next/node_modules/eslint-plugin-react@7.37.5  MIT
ALLOW_NO_NOTICE  eslint-config-next/node_modules/ignore@7.0.6  MIT
ALLOW_NO_NOTICE  eslint-config-next/node_modules/semver@6.3.1  ISC
ALLOW_NO_NOTICE  eslint-config-next/node_modules/typescript-eslint@8.67.0  MIT
ALLOW_NO_NOTICE  eslint-config-next/node_modules/typescript-eslint/node_modules/@typescript-eslint/eslint-plugin@8.67.0  MIT
ALLOW_NO_NOTICE  eslint-config-next/node_modules/typescript-eslint/node_modules/@typescript-eslint/eslint-plugin/node_modules/@typescript-eslint/type-utils@8.67.0  MIT
ALLOW_NO_NOTICE  eslint-config-next/node_modules/typescript-eslint/node_modules/@typescript-eslint/parser@8.67.0  MIT
ALLOW_NO_NOTICE  eslint-config-next/node_modules/typescript-eslint/node_modules/@typescript-eslint/typescript-estree@8.67.0  MIT
ALLOW_NO_NOTICE  eslint-config-next/node_modules/typescript-eslint/node_modules/@typescript-eslint/typescript-estree/node_modules/@typescript-eslint/project-service@8.67.0  MIT
ALLOW_NO_NOTICE  eslint-config-next/node_modules/typescript-eslint/node_modules/@typescript-eslint/typescript-estree/node_modules/@typescript-eslint/tsconfig-utils@8.67.0  MIT
ALLOW_NO_NOTICE  eslint-config-next/node_modules/typescript-eslint/node_modules/@typescript-eslint/utils@8.67.0  MIT
ALLOW_NO_NOTICE  eslint-config-next/node_modules/typescript-eslint/node_modules/balanced-match@4.0.4  MIT
ALLOW_NO_NOTICE  eslint-config-next/node_modules/typescript-eslint/node_modules/brace-expansion@5.0.9  MIT
ALLOW_NO_NOTICE  eslint-config-next/node_modules/typescript-eslint/node_modules/minimatch@10.2.6  BlueOak-1.0.0
ALLOW_NO_NOTICE  eslint-config-next/node_modules/typescript-eslint/node_modules/semver@7.8.5  ISC
ALLOW_NO_NOTICE  eslint-import-resolver-node@0.3.10  MIT
ALLOW_NO_NOTICE  eslint-import-resolver-node/node_modules/debug@3.2.7  MIT
ALLOW_NO_NOTICE  eslint-module-utils@2.14.0  MIT
ALLOW_NO_NOTICE  eslint-module-utils/node_modules/debug@3.2.7  MIT
ALLOW_NO_NOTICE  eslint-plugin-react-hooks@7.1.1  MIT
ALLOW_NO_NOTICE  eslint-scope@8.4.0  BSD-2-Clause
ALLOW_NO_NOTICE  eslint-visitor-keys@5.0.1  Apache-2.0
ALLOW_NO_NOTICE  eslint/node_modules/eslint-visitor-keys@4.2.1  Apache-2.0
ALLOW_NO_NOTICE  espree@10.4.0  BSD-2-Clause
ALLOW_NO_NOTICE  espree/node_modules/eslint-visitor-keys@4.2.1  Apache-2.0
ALLOW_NO_NOTICE  esquery@1.7.0  BSD-3-Clause
ALLOW_NO_NOTICE  esrecurse@4.3.0  BSD-2-Clause
ALLOW_NO_NOTICE  estraverse@5.3.0  BSD-2-Clause
ALLOW_NO_NOTICE  estree-walker@3.0.3  MIT
ALLOW_NO_NOTICE  esutils@2.0.3  BSD-2-Clause
ALLOW_NO_NOTICE  expect-type@1.4.0  Apache-2.0
ALLOW_NO_NOTICE  fast-deep-equal@3.1.3  MIT
ALLOW_NO_NOTICE  fast-glob@3.3.1  MIT
ALLOW_NO_NOTICE  fast-glob/node_modules/glob-parent@5.1.2  ISC
ALLOW_NO_NOTICE  fast-json-stable-stringify@2.1.0  MIT
ALLOW_NO_NOTICE  fast-levenshtein@2.0.6  MIT
ALLOW_NO_NOTICE  fastq@1.20.1  ISC
ALLOW_NO_NOTICE  file-entry-cache@8.0.0  MIT
ALLOW_NO_NOTICE  fill-range@7.1.1  MIT
ALLOW_NO_NOTICE  find-up@5.0.0  MIT
ALLOW_NO_NOTICE  flat-cache@4.0.1  MIT
ALLOW_NO_NOTICE  flatted@3.4.4  ISC
ALLOW_NO_NOTICE  for-each@0.3.5  MIT
ALLOW_NO_NOTICE  fsevents@2.3.2  MIT
ALLOW_NO_NOTICE  function-bind@1.1.2  MIT
ALLOW_NO_NOTICE  function.prototype.name@1.2.0  MIT
ALLOW_NO_NOTICE  functions-have-names@1.2.3  MIT
ALLOW_NO_NOTICE  generator-function@2.0.1  MIT
ALLOW_NO_NOTICE  gensync@1.0.0-beta.2  MIT
ALLOW_NO_NOTICE  get-intrinsic@1.3.0  MIT
ALLOW_NO_NOTICE  get-proto@1.0.1  MIT
ALLOW_NO_NOTICE  get-symbol-description@1.1.0  MIT
ALLOW_NO_NOTICE  get-tsconfig@4.14.1  MIT
ALLOW_NO_NOTICE  glob-parent@6.0.2  ISC
ALLOW_NO_NOTICE  globals@16.4.0  MIT
ALLOW_NO_NOTICE  globalthis@1.0.4  MIT
ALLOW_NO_NOTICE  gopd@1.2.0  MIT
ALLOW_NO_NOTICE  graceful-fs@4.2.11  ISC
ALLOW_NO_NOTICE  has-bigints@1.1.0  MIT
ALLOW_NO_NOTICE  has-flag@4.0.0  MIT
ALLOW_NO_NOTICE  has-property-descriptors@1.0.2  MIT
ALLOW_NO_NOTICE  has-proto@1.2.0  MIT
ALLOW_NO_NOTICE  has-symbols@1.1.0  MIT
ALLOW_NO_NOTICE  has-tostringtag@1.0.2  MIT
ALLOW_NO_NOTICE  hasown@2.0.4  MIT
ALLOW_NO_NOTICE  hermes-estree@0.25.1  MIT
ALLOW_NO_NOTICE  hermes-parser@0.25.1  MIT
ALLOW_NO_NOTICE  html-encoding-sniffer@6.0.0  MIT
ALLOW_NO_NOTICE  ignore@5.3.2  MIT
ALLOW_NO_NOTICE  import-fresh@3.3.1  MIT
ALLOW_NO_NOTICE  imurmurhash@0.1.4  MIT
ALLOW_NO_NOTICE  indent-string@4.0.0  MIT
ALLOW_NO_NOTICE  internal-slot@1.1.0  MIT
ALLOW_NO_NOTICE  is-array-buffer@3.0.5  MIT
ALLOW_NO_NOTICE  is-async-function@2.1.1  MIT
ALLOW_NO_NOTICE  is-bigint@1.1.0  MIT
ALLOW_NO_NOTICE  is-boolean-object@1.2.2  MIT
ALLOW_NO_NOTICE  is-bun-module@2.0.0  MIT
ALLOW_NO_NOTICE  is-callable@1.2.7  MIT
ALLOW_NO_NOTICE  is-core-module@2.16.2  MIT
ALLOW_NO_NOTICE  is-data-view@1.0.2  MIT
ALLOW_NO_NOTICE  is-date-object@1.1.0  MIT
ALLOW_NO_NOTICE  is-document.all@1.0.0  MIT
ALLOW_NO_NOTICE  is-extglob@2.1.1  MIT
ALLOW_NO_NOTICE  is-finalizationregistry@1.1.1  MIT
ALLOW_NO_NOTICE  is-generator-function@1.1.2  MIT
ALLOW_NO_NOTICE  is-glob@4.0.3  MIT
ALLOW_NO_NOTICE  is-map@2.0.3  MIT
ALLOW_NO_NOTICE  is-negative-zero@2.0.3  MIT
ALLOW_NO_NOTICE  is-number@7.0.0  MIT
ALLOW_NO_NOTICE  is-number-object@1.1.1  MIT
ALLOW_NO_NOTICE  is-potential-custom-element-name@1.0.1  MIT
ALLOW_NO_NOTICE  is-regex@1.2.1  MIT
ALLOW_NO_NOTICE  is-set@2.0.3  MIT
ALLOW_NO_NOTICE  is-shared-array-buffer@1.0.4  MIT
ALLOW_NO_NOTICE  is-string@1.1.1  MIT
ALLOW_NO_NOTICE  is-symbol@1.1.1  MIT
ALLOW_NO_NOTICE  is-typed-array@1.1.15  MIT
ALLOW_NO_NOTICE  is-weakmap@2.0.2  MIT
ALLOW_NO_NOTICE  is-weakref@1.1.1  MIT
ALLOW_NO_NOTICE  is-weakset@2.0.4  MIT
ALLOW_NO_NOTICE  isarray@2.0.5  MIT
ALLOW_NO_NOTICE  isexe@2.0.0  ISC
ALLOW_NO_NOTICE  iterator.prototype@1.1.5  MIT
ALLOW_NO_NOTICE  jiti@2.7.0  MIT
ALLOW_NO_NOTICE  js-tokens@4.0.0  MIT
ALLOW_NO_NOTICE  js-yaml@4.3.1  MIT
ALLOW_NO_NOTICE  jsdom@30.0.1  MIT
ALLOW_NO_NOTICE  jsdom/node_modules/lru-cache@11.5.2  BlueOak-1.0.0
ALLOW_NO_NOTICE  jsesc@3.1.0  MIT
ALLOW_NO_NOTICE  json-buffer@3.0.1  MIT
ALLOW_NO_NOTICE  json-schema-traverse@0.4.1  MIT
ALLOW_NO_NOTICE  json-stable-stringify-without-jsonify@1.0.1  MIT
ALLOW_NO_NOTICE  json5@2.2.3  MIT
ALLOW_NO_NOTICE  jsx-ast-utils@3.3.5  MIT
ALLOW_NO_NOTICE  keyv@4.5.4  MIT
ALLOW_NO_NOTICE  language-subtag-registry@0.3.23  CC0-1.0
ALLOW_NO_NOTICE  language-tags@1.0.9  MIT
ALLOW_NO_NOTICE  levn@0.4.1  MIT
BUILD_ONLY_CONDITIONAL  lightningcss@1.32.0  MPL-2.0  installed
BUILD_ONLY_CONDITIONAL  lightningcss-android-arm64@1.32.0  MPL-2.0  lock-only
BUILD_ONLY_CONDITIONAL  lightningcss-darwin-arm64@1.32.0  MPL-2.0  installed
BUILD_ONLY_CONDITIONAL  lightningcss-darwin-x64@1.32.0  MPL-2.0  lock-only
BUILD_ONLY_CONDITIONAL  lightningcss-freebsd-x64@1.32.0  MPL-2.0  lock-only
BUILD_ONLY_CONDITIONAL  lightningcss-linux-arm-gnueabihf@1.32.0  MPL-2.0  lock-only
BUILD_ONLY_CONDITIONAL  lightningcss-linux-arm64-gnu@1.32.0  MPL-2.0  lock-only
BUILD_ONLY_CONDITIONAL  lightningcss-linux-arm64-musl@1.32.0  MPL-2.0  lock-only
BUILD_ONLY_CONDITIONAL  lightningcss-linux-x64-gnu@1.32.0  MPL-2.0  lock-only
BUILD_ONLY_CONDITIONAL  lightningcss-linux-x64-musl@1.32.0  MPL-2.0  lock-only
BUILD_ONLY_CONDITIONAL  lightningcss-win32-arm64-msvc@1.32.0  MPL-2.0  lock-only
BUILD_ONLY_CONDITIONAL  lightningcss-win32-x64-msvc@1.32.0  MPL-2.0  lock-only
ALLOW_NO_NOTICE  locate-path@6.0.0  MIT
ALLOW_NO_NOTICE  lodash.merge@4.6.2  MIT
ALLOW_NO_NOTICE  loose-envify@1.4.0  MIT
ALLOW_NO_NOTICE  lru-cache@5.1.1  ISC
ALLOW_NO_NOTICE  lz-string@1.5.0  MIT
ALLOW_NO_NOTICE  magic-string@0.30.21  MIT
ALLOW_NO_NOTICE  math-intrinsics@1.1.0  MIT
ALLOW_NO_NOTICE  mdn-data@2.27.1  CC0-1.0
ALLOW_NO_NOTICE  merge2@1.4.1  MIT
ALLOW_NO_NOTICE  micromatch@4.0.8  MIT
ALLOW_NO_NOTICE  min-indent@1.0.1  MIT
ALLOW_NO_NOTICE  minimatch@3.1.5  ISC
ALLOW_NO_NOTICE  minimist@1.2.8  MIT
ALLOW_NO_NOTICE  ms@2.1.3  MIT
ALLOW_NO_NOTICE  nanoid@3.3.18  MIT
ALLOW_NO_NOTICE  napi-postinstall@0.3.4  MIT
ALLOW_NO_NOTICE  natural-compare@1.4.0  MIT
ALLOW_NO_NOTICE  next@16.3.0  MIT
ALLOW_NO_NOTICE  next/node_modules/postcss@8.5.23  MIT
ALLOW_NO_NOTICE  node-exports-info@1.6.2  MIT
ALLOW_NO_NOTICE  node-exports-info/node_modules/semver@6.3.1  ISC
ALLOW_NO_NOTICE  node-releases@2.0.53  MIT
ALLOW_NO_NOTICE  object-assign@4.1.1  MIT
ALLOW_NO_NOTICE  object-inspect@1.13.4  MIT
ALLOW_NO_NOTICE  object-keys@1.1.1  MIT
ALLOW_NO_NOTICE  object.assign@4.1.7  MIT
ALLOW_NO_NOTICE  object.entries@1.1.9  MIT
ALLOW_NO_NOTICE  object.fromentries@2.0.8  MIT
ALLOW_NO_NOTICE  object.groupby@1.0.3  MIT
ALLOW_NO_NOTICE  object.values@1.2.1  MIT
ALLOW_NO_NOTICE  obug@2.1.4  MIT
ALLOW_NO_NOTICE  optionator@0.9.4  MIT
ALLOW_NO_NOTICE  own-keys@1.0.2  MIT
ALLOW_NO_NOTICE  p-limit@3.1.0  MIT
ALLOW_NO_NOTICE  p-locate@5.0.0  MIT
ALLOW_NO_NOTICE  parent-module@1.0.1  MIT
ALLOW_NO_NOTICE  parse5@8.0.1  MIT
ALLOW_NO_NOTICE  path-exists@4.0.0  MIT
ALLOW_NO_NOTICE  path-key@3.1.1  MIT
ALLOW_NO_NOTICE  path-parse@1.0.7  MIT
ALLOW_NO_NOTICE  pathe@2.0.3  MIT
ALLOW_NO_NOTICE  picocolors@1.1.1  ISC
ALLOW_NO_NOTICE  picomatch@2.3.2  MIT
ALLOW_NO_NOTICE  playwright@1.62.1  Apache-2.0
ALLOW_NO_NOTICE  playwright-core@1.62.1  Apache-2.0
ALLOW_NO_NOTICE  possible-typed-array-names@1.1.0  MIT
ALLOW_NO_NOTICE  postcss@8.5.26  MIT
ALLOW_NO_NOTICE  prelude-ls@1.2.1  MIT
ALLOW_NO_NOTICE  pretty-format@27.5.1  MIT
ALLOW_NO_NOTICE  prop-types@15.8.1  MIT
ALLOW_NO_NOTICE  prop-types/node_modules/react-is@16.13.1  MIT
ALLOW_NO_NOTICE  punycode@2.3.1  MIT
ALLOW_NO_NOTICE  queue-microtask@1.2.3  MIT
ALLOW_NO_NOTICE  react@19.2.8  MIT
ALLOW_NO_NOTICE  react-dom@19.2.8  MIT
ALLOW_NO_NOTICE  react-is@17.0.2  MIT
ALLOW_NO_NOTICE  redent@3.0.0  MIT
ALLOW_NO_NOTICE  reflect.getprototypeof@1.0.10  MIT
ALLOW_NO_NOTICE  regexp.prototype.flags@1.5.4  MIT
ALLOW_NO_NOTICE  require-from-string@2.0.2  MIT
ALLOW_NO_NOTICE  resolve@2.0.0-next.7  MIT
ALLOW_NO_NOTICE  resolve-from@4.0.0  MIT
ALLOW_NO_NOTICE  resolve-pkg-maps@1.0.0  MIT
ALLOW_NO_NOTICE  reusify@1.1.0  MIT
ALLOW_NO_NOTICE  rolldown@1.2.3  MIT
ALLOW_NO_NOTICE  run-parallel@1.2.0  MIT
ALLOW_NO_NOTICE  safe-array-concat@1.1.4  MIT
ALLOW_NO_NOTICE  safe-push-apply@1.0.0  MIT
ALLOW_NO_NOTICE  safe-regex-test@1.1.0  MIT
ALLOW_NO_NOTICE  saxes@6.0.0  ISC
ALLOW_NO_NOTICE  scheduler@0.27.0  MIT
ALLOW_NO_NOTICE  semver@7.8.5  ISC
ALLOW_NO_NOTICE  set-function-length@1.2.2  MIT
ALLOW_NO_NOTICE  set-function-name@2.0.2  MIT
ALLOW_NO_NOTICE  set-proto@1.0.0  MIT
BUILD_ONLY_CONDITIONAL  sharp@0.35.3  Apache-2.0  installed
ALLOW_NO_NOTICE  shebang-command@2.0.0  MIT
ALLOW_NO_NOTICE  shebang-regex@3.0.0  MIT
ALLOW_NO_NOTICE  side-channel@1.1.1  MIT
ALLOW_NO_NOTICE  side-channel-list@1.0.1  MIT
ALLOW_NO_NOTICE  side-channel-map@1.0.1  MIT
ALLOW_NO_NOTICE  side-channel-weakmap@1.0.2  MIT
ALLOW_NO_NOTICE  siginfo@2.0.0  ISC
ALLOW_NO_NOTICE  source-map-js@1.2.1  BSD-3-Clause
ALLOW_NO_NOTICE  stable-hash@0.0.5  MIT
ALLOW_NO_NOTICE  stackback@0.0.2  MIT
ALLOW_NO_NOTICE  std-env@4.2.0  MIT
ALLOW_NO_NOTICE  stop-iteration-iterator@1.1.0  MIT
ALLOW_NO_NOTICE  string.prototype.includes@2.0.1  MIT
ALLOW_NO_NOTICE  string.prototype.matchall@4.0.12  MIT
ALLOW_NO_NOTICE  string.prototype.repeat@1.0.0  MIT
ALLOW_NO_NOTICE  string.prototype.trim@1.2.11  MIT
ALLOW_NO_NOTICE  string.prototype.trimend@1.0.10  MIT
ALLOW_NO_NOTICE  string.prototype.trimstart@1.0.8  MIT
ALLOW_NO_NOTICE  strip-bom@3.0.0  MIT
ALLOW_NO_NOTICE  strip-indent@3.0.0  MIT
ALLOW_NO_NOTICE  strip-json-comments@3.1.1  MIT
ALLOW_NO_NOTICE  styled-jsx@5.1.6  MIT
ALLOW_NO_NOTICE  supports-color@7.2.0  MIT
ALLOW_NO_NOTICE  supports-preserve-symlinks-flag@1.0.0  MIT
ALLOW_NO_NOTICE  symbol-tree@3.2.4  MIT
ALLOW_NO_NOTICE  tailwindcss@4.3.3  MIT
ALLOW_NO_NOTICE  tapable@2.3.3  MIT
ALLOW_NO_NOTICE  tinybench@2.9.0  MIT
ALLOW_NO_NOTICE  tinyexec@1.3.0  MIT
ALLOW_NO_NOTICE  tinyglobby@0.2.17  MIT
ALLOW_NO_NOTICE  tinyglobby/node_modules/fdir@6.5.0  MIT
ALLOW_NO_NOTICE  tinyglobby/node_modules/picomatch@4.0.5  MIT
ALLOW_NO_NOTICE  tinyrainbow@3.1.1  MIT
ALLOW_NO_NOTICE  tldts@7.4.10  MIT
ALLOW_NO_NOTICE  tldts-core@7.4.10  MIT
ALLOW_NO_NOTICE  to-regex-range@5.0.1  MIT
ALLOW_NO_NOTICE  tough-cookie@6.0.2  BSD-3-Clause
ALLOW_NO_NOTICE  tr46@6.0.0  MIT
ALLOW_NO_NOTICE  ts-api-utils@2.5.0  MIT
ALLOW_NO_NOTICE  tsconfig-paths@3.15.0  MIT
ALLOW_NO_NOTICE  tsconfig-paths/node_modules/json5@1.0.2  MIT
ALLOW_NO_NOTICE  tslib@2.8.1  0BSD
ALLOW_NO_NOTICE  type-check@0.4.0  MIT
ALLOW_NO_NOTICE  typed-array-buffer@1.0.3  MIT
ALLOW_NO_NOTICE  typed-array-byte-length@1.0.3  MIT
ALLOW_NO_NOTICE  typed-array-byte-offset@1.0.4  MIT
ALLOW_NO_NOTICE  typed-array-length@1.0.8  MIT
ALLOW_NO_NOTICE  typescript@6.0.3  Apache-2.0
ALLOW_NO_NOTICE  unbox-primitive@1.1.0  MIT
ALLOW_NO_NOTICE  undici@8.10.0  MIT
ALLOW_NO_NOTICE  undici-types@7.18.2  MIT
ALLOW_NO_NOTICE  unrs-resolver@1.12.2  MIT
ALLOW_NO_NOTICE  update-browserslist-db@1.3.1  MIT
ALLOW_NO_NOTICE  uri-js@4.4.1  BSD-2-Clause
ALLOW_NO_NOTICE  vite@8.2.1  MIT
ALLOW_NO_NOTICE  vite/node_modules/fsevents@2.3.3  MIT
TEST_ONLY_NOTICE  vite/node_modules/lightningcss@1.33.0  MPL-2.0  installed
TEST_ONLY_NOTICE  vite/node_modules/lightningcss-android-arm64@1.33.0  MPL-2.0  lock-only
TEST_ONLY_NOTICE  vite/node_modules/lightningcss-darwin-arm64@1.33.0  MPL-2.0  installed
TEST_ONLY_NOTICE  vite/node_modules/lightningcss-darwin-x64@1.33.0  MPL-2.0  lock-only
TEST_ONLY_NOTICE  vite/node_modules/lightningcss-freebsd-x64@1.33.0  MPL-2.0  lock-only
TEST_ONLY_NOTICE  vite/node_modules/lightningcss-linux-arm-gnueabihf@1.33.0  MPL-2.0  lock-only
TEST_ONLY_NOTICE  vite/node_modules/lightningcss-linux-arm64-gnu@1.33.0  MPL-2.0  lock-only
TEST_ONLY_NOTICE  vite/node_modules/lightningcss-linux-arm64-musl@1.33.0  MPL-2.0  lock-only
TEST_ONLY_NOTICE  vite/node_modules/lightningcss-linux-x64-gnu@1.33.0  MPL-2.0  lock-only
TEST_ONLY_NOTICE  vite/node_modules/lightningcss-linux-x64-musl@1.33.0  MPL-2.0  lock-only
TEST_ONLY_NOTICE  vite/node_modules/lightningcss-win32-arm64-msvc@1.33.0  MPL-2.0  lock-only
TEST_ONLY_NOTICE  vite/node_modules/lightningcss-win32-x64-msvc@1.33.0  MPL-2.0  lock-only
ALLOW_NO_NOTICE  vite/node_modules/picomatch@4.0.5  MIT
ALLOW_NO_NOTICE  vitest@4.1.10  MIT
ALLOW_NO_NOTICE  vitest/node_modules/picomatch@4.0.5  MIT
ALLOW_NO_NOTICE  w3c-xmlserializer@5.0.0  MIT
ALLOW_NO_NOTICE  webidl-conversions@8.0.1  BSD-2-Clause
ALLOW_NO_NOTICE  whatwg-mimetype@5.0.0  MIT
ALLOW_NO_NOTICE  whatwg-url@17.1.0  MIT
ALLOW_NO_NOTICE  which@2.0.2  ISC
ALLOW_NO_NOTICE  which-boxed-primitive@1.1.1  MIT
ALLOW_NO_NOTICE  which-builtin-type@1.2.1  MIT
ALLOW_NO_NOTICE  which-collection@1.0.2  MIT
ALLOW_NO_NOTICE  which-typed-array@1.1.22  MIT
ALLOW_NO_NOTICE  why-is-node-running@2.3.0  MIT
ALLOW_NO_NOTICE  word-wrap@1.2.5  MIT
ALLOW_NO_NOTICE  xml-name-validator@5.0.0  Apache-2.0
ALLOW_NO_NOTICE  xmlchars@2.2.0  MIT
ALLOW_NO_NOTICE  yallist@3.1.1  ISC
ALLOW_NO_NOTICE  yocto-queue@0.1.0  MIT
ALLOW_NO_NOTICE  zod@4.4.3  MIT
ALLOW_NO_NOTICE  zod-validation-error@4.0.2  MIT

OUT DISTRIBUTION
PASS  no conditional packages, binaries, or runtime markers detected
PASS  required exported attribution/notices present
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

[WebServer] (node:5928) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
[WebServer] (Use `node --trace-warnings ...` to show where the warning was created)
[WebServer] (node:5933) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
[WebServer] (Use `node --trace-warnings ...` to show where the warning was created)
[WebServer] (node:5938) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
[WebServer] (Use `node --trace-warnings ...` to show where the warning was created)
[WebServer] (node:5940) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
[WebServer] (Use `node --trace-warnings ...` to show where the warning was created)
[WebServer] (node:5955) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
[WebServer] (Use `node --trace-warnings ...` to show where the warning was created)
[WebServer] (node:5952) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
[WebServer] (Use `node --trace-warnings ...` to show where the warning was created)
[WebServer] (node:5954) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
[WebServer] (Use `node --trace-warnings ...` to show where the warning was created)
[WebServer] (node:5953) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
[WebServer] (Use `node --trace-warnings ...` to show where the warning was created)
[WebServer] (node:5951) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
[WebServer] (Use `node --trace-warnings ...` to show where the warning was created)
[WebServer] (node:5956) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
[WebServer] (Use `node --trace-warnings ...` to show where the warning was created)
[WebServer] ::ffff:127.0.0.1 - - [11/Aug/2026 22:56:32] "GET / HTTP/1.1" 200 -

Running 3 tests using 1 worker

(node:5985) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
[WebServer] ::ffff:127.0.0.1 - - [11/Aug/2026 22:56:33] "GET / HTTP/1.1" 200 -
[WebServer] ::ffff:127.0.0.1 - - [11/Aug/2026 22:56:33] "GET /_next/static/css/a29de9e864b01470.css HTTP/1.1" 200 -
[WebServer] ::ffff:127.0.0.1 - - [11/Aug/2026 22:56:33] "GET /_next/static/chunks/webpack-44d8aec3c26a0cdc.js HTTP/1.1" 200 -
[WebServer] ::ffff:127.0.0.1 - - [11/Aug/2026 22:56:33] "GET /_next/static/chunks/4bd1b696-92152b0f5947070d.js HTTP/1.1" 200 -
[WebServer] ::ffff:127.0.0.1 - - [11/Aug/2026 22:56:33] "GET /_next/static/chunks/794-7dc7a7b8a3a9b53e.js HTTP/1.1" 200 -
[WebServer] ::ffff:127.0.0.1 - - [11/Aug/2026 22:56:33] "GET /_next/static/chunks/main-app-5e802b20e08fcff4.js HTTP/1.1" 200 -
[WebServer] ::ffff:127.0.0.1 - - [11/Aug/2026 22:56:33] "GET /_next/static/chunks/500-b13bb91f5a6311b6.js HTTP/1.1" 200 -
[WebServer] ::ffff:127.0.0.1 - - [11/Aug/2026 22:56:33] "GET /_next/static/chunks/app/(site)/page-5b5818f4cc5d1943.js HTTP/1.1" 200 -
[WebServer] ::ffff:127.0.0.1 - - [11/Aug/2026 22:56:33] "HEAD /privacy/ HTTP/1.1" 200 -
[WebServer] ::ffff:127.0.0.1 - - [11/Aug/2026 22:56:33] "HEAD / HTTP/1.1" 304 -
[WebServer] ::ffff:127.0.0.1 - - [11/Aug/2026 22:56:33] "HEAD /licenses/ HTTP/1.1" 200 -
[WebServer] ::ffff:127.0.0.1 - - [11/Aug/2026 22:56:33] "GET /privacy/__next._tree.txt?_rsc=5CB68i4pnAekjehf HTTP/1.1" 200 -
[WebServer] ::ffff:127.0.0.1 - - [11/Aug/2026 22:56:33] "GET /__next._tree.txt?_rsc=5CB68i4pnAekjehf HTTP/1.1" 200 -
[WebServer] ::ffff:127.0.0.1 - - [11/Aug/2026 22:56:33] "GET /licenses/__next._tree.txt?_rsc=5CB68i4pnAekjehf HTTP/1.1" 200 -
[WebServer] ::ffff:127.0.0.1 - - [11/Aug/2026 22:56:33] "GET /privacy/__next.!KHNpdGUp.privacy.__PAGE__.txt?_rsc=txQ20H7laEn0VMK1 HTTP/1.1" 200 -
[WebServer] ::ffff:127.0.0.1 - - [11/Aug/2026 22:56:33] "GET /__next.!KHNpdGUp.__PAGE__.txt?_rsc=gzSU19M5behYtFJ2 HTTP/1.1" 200 -
[WebServer] ::ffff:127.0.0.1 - - [11/Aug/2026 22:56:33] "GET /licenses/__next.!KHNpdGUp.licenses.__PAGE__.txt?_rsc=OkJ3veSI0-VJTWEr HTTP/1.1" 200 -
  ✓  1 [chromium] › tests/e2e/static-shell.spec.ts:5:1 › home shell has useful landmarks and keyboard skip navigation (358ms)
[WebServer] ::ffff:127.0.0.1 - - [11/Aug/2026 22:56:33] "GET /privacy/ HTTP/1.1" 200 -
[WebServer] ::ffff:127.0.0.1 - - [11/Aug/2026 22:56:33] "GET /_next/static/chunks/webpack-44d8aec3c26a0cdc.js HTTP/1.1" 200 -
[WebServer] ::ffff:127.0.0.1 - - [11/Aug/2026 22:56:33] "GET /_next/static/css/a29de9e864b01470.css HTTP/1.1" 200 -
[WebServer] ::ffff:127.0.0.1 - - [11/Aug/2026 22:56:33] "GET /_next/static/chunks/4bd1b696-92152b0f5947070d.js HTTP/1.1" 200 -
[WebServer] ::ffff:127.0.0.1 - - [11/Aug/2026 22:56:33] "GET /_next/static/chunks/794-7dc7a7b8a3a9b53e.js HTTP/1.1" 200 -
[WebServer] ::ffff:127.0.0.1 - - [11/Aug/2026 22:56:33] "GET /_next/static/chunks/main-app-5e802b20e08fcff4.js HTTP/1.1" 200 -
[WebServer] ::ffff:127.0.0.1 - - [11/Aug/2026 22:56:33] "GET /_next/static/chunks/500-b13bb91f5a6311b6.js HTTP/1.1" 200 -
[WebServer] ::ffff:127.0.0.1 - - [11/Aug/2026 22:56:33] "GET /_next/static/chunks/app/(site)/privacy/page-5b5818f4cc5d1943.js HTTP/1.1" 200 -
[WebServer] ::ffff:127.0.0.1 - - [11/Aug/2026 22:56:33] "HEAD /licenses/ HTTP/1.1" 200 -
[WebServer] ::ffff:127.0.0.1 - - [11/Aug/2026 22:56:33] "HEAD / HTTP/1.1" 200 -
[WebServer] ::ffff:127.0.0.1 - - [11/Aug/2026 22:56:33] "HEAD /privacy/ HTTP/1.1" 304 -
[WebServer] ::ffff:127.0.0.1 - - [11/Aug/2026 22:56:33] "GET /__next._tree.txt?_rsc=WzUDN3am5ctH078F HTTP/1.1" 200 -
[WebServer] ::ffff:127.0.0.1 - - [11/Aug/2026 22:56:33] "GET /privacy/__next._tree.txt?_rsc=WzUDN3am5ctH078F HTTP/1.1" 200 -
[WebServer] ::ffff:127.0.0.1 - - [11/Aug/2026 22:56:33] "GET /licenses/__next._tree.txt?_rsc=WzUDN3am5ctH078F HTTP/1.1" 200 -
[WebServer] ::ffff:127.0.0.1 - - [11/Aug/2026 22:56:33] "GET /__next.!KHNpdGUp.__PAGE__.txt?_rsc=hQ7q-rQ2__RZoLcD HTTP/1.1" 200 -
[WebServer] ::ffff:127.0.0.1 - - [11/Aug/2026 22:56:33] "GET /privacy/ HTTP/1.1" 304 -
[WebServer] ::ffff:127.0.0.1 - - [11/Aug/2026 22:56:33] "GET /licenses/__next.!KHNpdGUp.licenses.__PAGE__.txt?_rsc=7SYWgT6BwxH925Ea HTTP/1.1" 200 -
[WebServer] ::ffff:127.0.0.1 - - [11/Aug/2026 22:56:33] "GET /privacy/__next.!KHNpdGUp.privacy.__PAGE__.txt?_rsc=ocBZmg9TAPLo7gTe HTTP/1.1" 200 -
[WebServer] ::ffff:127.0.0.1 - - [11/Aug/2026 22:56:33] "GET /_next/static/chunks/webpack-44d8aec3c26a0cdc.js HTTP/1.1" 304 -
[WebServer] ::ffff:127.0.0.1 - - [11/Aug/2026 22:56:33] "GET /_next/static/css/a29de9e864b01470.css HTTP/1.1" 304 -
[WebServer] ::ffff:127.0.0.1 - - [11/Aug/2026 22:56:33] "GET /_next/static/chunks/794-7dc7a7b8a3a9b53e.js HTTP/1.1" 304 -
[WebServer] ::ffff:127.0.0.1 - - [11/Aug/2026 22:56:33] "GET /_next/static/chunks/500-b13bb91f5a6311b6.js HTTP/1.1" 304 -
[WebServer] ::ffff:127.0.0.1 - - [11/Aug/2026 22:56:33] "GET /_next/static/chunks/main-app-5e802b20e08fcff4.js HTTP/1.1" 304 -
[WebServer] ::ffff:127.0.0.1 - - [11/Aug/2026 22:56:33] "GET /_next/static/chunks/4bd1b696-92152b0f5947070d.js HTTP/1.1" 304 -
[WebServer] ::ffff:127.0.0.1 - - [11/Aug/2026 22:56:33] "GET /_next/static/chunks/app/(site)/privacy/page-5b5818f4cc5d1943.js HTTP/1.1" 304 -
[WebServer] ::ffff:127.0.0.1 - - [11/Aug/2026 22:56:33] "HEAD / HTTP/1.1" 200 -
[WebServer] ::ffff:127.0.0.1 - - [11/Aug/2026 22:56:33] "HEAD /licenses/ HTTP/1.1" 200 -
[WebServer] ::ffff:127.0.0.1 - - [11/Aug/2026 22:56:33] "HEAD /privacy/ HTTP/1.1" 304 -
[WebServer] ::ffff:127.0.0.1 - - [11/Aug/2026 22:56:33] "GET /privacy/__next._tree.txt?_rsc=WzUDN3am5ctH078F HTTP/1.1" 304 -
[WebServer] ::ffff:127.0.0.1 - - [11/Aug/2026 22:56:33] "GET /licenses/__next._tree.txt?_rsc=WzUDN3am5ctH078F HTTP/1.1" 304 -
[WebServer] ::ffff:127.0.0.1 - - [11/Aug/2026 22:56:33] "GET /__next._tree.txt?_rsc=WzUDN3am5ctH078F HTTP/1.1" 304 -
[WebServer] ::ffff:127.0.0.1 - - [11/Aug/2026 22:56:33] "GET /privacy/__next.!KHNpdGUp.privacy.__PAGE__.txt?_rsc=ocBZmg9TAPLo7gTe HTTP/1.1" 200 -
[WebServer] ::ffff:127.0.0.1 - - [11/Aug/2026 22:56:33] "GET /licenses/__next.!KHNpdGUp.licenses.__PAGE__.txt?_rsc=7SYWgT6BwxH925Ea HTTP/1.1" 304 -
[WebServer] ::ffff:127.0.0.1 - - [11/Aug/2026 22:56:34] "GET /__next.!KHNpdGUp.__PAGE__.txt?_rsc=hQ7q-rQ2__RZoLcD HTTP/1.1" 304 -
  ✓  2 [chromium] › tests/e2e/static-shell.spec.ts:17:3 › Privacy is useful static HTML after direct refresh (142ms)
[WebServer] ::ffff:127.0.0.1 - - [11/Aug/2026 22:56:34] "GET /licenses/ HTTP/1.1" 200 -
[WebServer] ::ffff:127.0.0.1 - - [11/Aug/2026 22:56:34] "GET /_next/static/css/a29de9e864b01470.css HTTP/1.1" 200 -
[WebServer] ::ffff:127.0.0.1 - - [11/Aug/2026 22:56:34] "GET /_next/static/chunks/main-app-5e802b20e08fcff4.js HTTP/1.1" 200 -
[WebServer] ::ffff:127.0.0.1 - - [11/Aug/2026 22:56:34] "GET /_next/static/chunks/webpack-44d8aec3c26a0cdc.js HTTP/1.1" 200 -
[WebServer] ::ffff:127.0.0.1 - - [11/Aug/2026 22:56:34] "GET /_next/static/chunks/4bd1b696-92152b0f5947070d.js HTTP/1.1" 200 -
[WebServer] ::ffff:127.0.0.1 - - [11/Aug/2026 22:56:34] "GET /_next/static/chunks/500-b13bb91f5a6311b6.js HTTP/1.1" 200 -
[WebServer] ::ffff:127.0.0.1 - - [11/Aug/2026 22:56:34] "GET /_next/static/chunks/794-7dc7a7b8a3a9b53e.js HTTP/1.1" 200 -
[WebServer] ::ffff:127.0.0.1 - - [11/Aug/2026 22:56:34] "GET /_next/static/chunks/app/(site)/licenses/page-5b5818f4cc5d1943.js HTTP/1.1" 200 -
[WebServer] ::ffff:127.0.0.1 - - [11/Aug/2026 22:56:34] "HEAD / HTTP/1.1" 200 -
[WebServer] ::ffff:127.0.0.1 - - [11/Aug/2026 22:56:34] "GET /licenses/ HTTP/1.1" 304 -
[WebServer] ::ffff:127.0.0.1 - - [11/Aug/2026 22:56:34] "HEAD /privacy/ HTTP/1.1" 200 -
[WebServer] ::ffff:127.0.0.1 - - [11/Aug/2026 22:56:34] "GET /__next._tree.txt?_rsc=9eoz6ikm-U7ReHkr HTTP/1.1" 200 -
[WebServer] ::ffff:127.0.0.1 - - [11/Aug/2026 22:56:34] "GET /privacy/__next._tree.txt?_rsc=9eoz6ikm-U7ReHkr HTTP/1.1" 200 -
[WebServer] ----------------------------------------
[WebServer] Exception occurred during processing of request from ('::ffff:127.0.0.1', 51614, 0, 0)
[WebServer] Traceback (most recent call last):
[WebServer]   File "/Library/Frameworks/Python.framework/Versions/3.12/lib/python3.12/socketserver.py", line 692, in process_request_thread
[WebServer]     self.finish_request(request, client_address)
[WebServer]   File "/Library/Frameworks/Python.framework/Versions/3.12/lib/python3.12/http/server.py", line 1311, in finish_request
[WebServer]     self.RequestHandlerClass(request, client_address, self,
[WebServer]   File "/Library/Frameworks/Python.framework/Versions/3.12/lib/python3.12/http/server.py", line 672, in __init__
[WebServer]     super().__init__(*args, **kwargs)
[WebServer]   File "/Library/Frameworks/Python.framework/Versions/3.12/lib/python3.12/socketserver.py", line 761, in __init__
[WebServer]     self.handle()
[WebServer]   File "/Library/Frameworks/Python.framework/Versions/3.12/lib/python3.12/http/server.py", line 436, in handle
[WebServer]     self.handle_one_request()
[WebServer]   File "/Library/Frameworks/Python.framework/Versions/3.12/lib/python3.12/http/server.py", line 424, in handle_one_request
[WebServer]     method()
[WebServer]   File "/Library/Frameworks/Python.framework/Versions/3.12/lib/python3.12/http/server.py", line 679, in do_GET
[WebServer]     self.copyfile(f, self.wfile)
[WebServer]   File "/Library/Frameworks/Python.framework/Versions/3.12/lib/python3.12/http/server.py", line 878, in copyfile
[WebServer]     shutil.copyfileobj(source, outputfile)
[WebServer]   File "/Library/Frameworks/Python.framework/Versions/3.12/lib/python3.12/shutil.py", line 204, in copyfileobj
[WebServer]     fdst_write(buf)
[WebServer]   File "/Library/Frameworks/Python.framework/Versions/3.12/lib/python3.12/socketserver.py", line 840, in write
[WebServer]     self._sock.sendall(b)
[WebServer] BrokenPipeError: [Errno 32] Broken pipe
[WebServer] ----------------------------------------
[WebServer] ::ffff:127.0.0.1 - - [11/Aug/2026 22:56:34] "HEAD / HTTP/1.1" 200 -
[WebServer] ::ffff:127.0.0.1 - - [11/Aug/2026 22:56:34] "GET /licenses/__next._tree.txt?_rsc=9eoz6ikm-U7ReHkr HTTP/1.1" 200 -
[WebServer] ::ffff:127.0.0.1 - - [11/Aug/2026 22:56:34] "HEAD /privacy/ HTTP/1.1" 200 -
[WebServer] ::ffff:127.0.0.1 - - [11/Aug/2026 22:56:34] "GET /__next._tree.txt?_rsc=9eoz6ikm-U7ReHkr HTTP/1.1" 200 -
[WebServer] ::ffff:127.0.0.1 - - [11/Aug/2026 22:56:34] "GET /privacy/__next._tree.txt?_rsc=9eoz6ikm-U7ReHkr HTTP/1.1" 200 -
[WebServer] ::ffff:127.0.0.1 - - [11/Aug/2026 22:56:34] "GET /licenses/__next.!KHNpdGUp.licenses.__PAGE__.txt?_rsc=AU40h75za1H9JYO8 HTTP/1.1" 200 -
[WebServer] ::ffff:127.0.0.1 - - [11/Aug/2026 22:56:34] "GET /__next.!KHNpdGUp.__PAGE__.txt?_rsc=d7gZmMaemybopX-n HTTP/1.1" 200 -
[WebServer] ::ffff:127.0.0.1 - - [11/Aug/2026 22:56:34] "GET /privacy/__next.!KHNpdGUp.privacy.__PAGE__.txt?_rsc=1bCBt2LVQRUbtAXs HTTP/1.1" 200 -
  ✓  3 [chromium] › tests/e2e/static-shell.spec.ts:17:3 › Licenses is useful static HTML after direct refresh (139ms)

  3 passed (10.2s)
```

## CI release-token scan

Command: `rg -n "deploy|publish|wrangler|vercel" .github/workflows/ci.yml`
Exit code: 1

```text
(no output)
```

## future/runtime marker scan

Command: `rg -n -i "duckdb|sqlite|tanstack|\.wasm" package.json package-lock.json out`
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
