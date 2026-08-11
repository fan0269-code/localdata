# Phase 1 evidence

Date: 2026-08-11
Scope: Task 1 static foundation only. This evidence is not deployment, publication, release, or legal authorization.

## Baseline and toolchain

- Worktree: `/private/tmp/localdata-phase0-worktree-20260811`
- Branch: `codex/localdata-mvp`
- Starting HEAD: `d11443a3b4ed34f83c563d788c361c56c138de1a`
- Initial `git status --short`: empty; no pre-existing dirty paths.
- Every Node/npm/npx command used the temporary official runtime through `PATH=/private/tmp/node-v24.18.1-darwin-arm64/bin:$PATH` (or the same absolute Node binary).

```text
$ node --version
v24.18.1
$ npm --version
11.16.0
```

The created ignore rules were checked directly:

```text
$ git check-ignore -v node_modules out test-results
.gitignore:1:node_modules/ node_modules
.gitignore:3:out/ out
.gitignore:6:test-results/ test-results
```

## Dependency policy and owner decision

The machine-readable policy contains only the Required runtime and Required build/development dependency tables from `docs/dependencies.md`. Conditional and Rejected entries are excluded. Every approved package has an exact version, role, and `firstInstallTask`:

- `--all-direct` checks all 23 approved packages, including the Task 5 proposals, against exact official npm metadata without installing the future set.
- `--installed-direct` checks the 20 Task 1 manifest entries and rejects an unapproved direct package.
- `package.json`, `package-lock.json`, the current static output, and observed browser requests contain no future data engine or table package.

The final official-registry recheck was run from the main executor because this agent's escalated network remained DNS-restricted:

```text
$ node scripts/verify-dependency-snapshot.mjs --registry https://registry.npmjs.org --all-direct
Dependency snapshot verified (all approved packages).
exit 0

$ node scripts/verify-dependency-snapshot.mjs --registry https://registry.npmjs.org --installed-direct
Dependency snapshot verified (installed Task 1 direct packages).
exit 0

$ node scripts/check-direct-dependencies.mjs
Direct dependencies verified (20).
exit 0
```

The exact-version assertion over both direct dependency groups exited 0 with no output. Only Task 1 packages were installed; no future package was added to the manifest or lock as a direct dependency.

On 2026-08-11 the owner approved `trailingSlash: true`; `next.config.ts` freezes that value for the static export.

## RED to GREEN ledger

| Seam | RED observed before implementation | Minimal GREEN |
| --- | --- | --- |
| TypeScript/App Router | `npm run typecheck` returned TS6053 because `app/layout.tsx` and `app/(site)/page.tsx` did not exist. | Minimal typed root modules and static config made the command exit 0. The final strict include covers all `*.ts`/`*.tsx` plus `.next/types` and `.next/dev/types`. |
| Lint rule | After compatibility corrections, an intentional raw `<img>` failed `@next/next/no-img-element`. | The raw fixture was removed; the rule stayed enabled and lint exits 0. |
| Direct dependency checker | Focused unit tests failed while `check-direct-dependencies.mjs` was absent. | Exact/ranged/lock-drift cases passed after the minimal checker. |
| License checker | Allow/deny/unknown/MPL tests failed while `check-licenses.mjs` was absent. | The first exact inventory/output-boundary implementation made the focused cases pass. |
| Asset checker | Exact 26,214,400/26,214,401 byte and external-manifest tests failed while `check-static-assets.mjs` was absent. | The output-size checker passed the boundary cases and rejected native/Wasm extensions. |
| Static shell E2E | Home failed its navigation assertion; Privacy and Licenses direct routes returned 404. | Home-only passed after the shared semantic shell, then all three routes passed after truthful trust pages. |
| Exported SEO | The exported-HTML fixture command failed while `check-seo.mjs` was absent. | Title, description, one H1, canonical, and robots checks pass for three static routes. |
| Expanded license policy | The first expanded policy suite had 17 expected failures before exact caniuse/axe/sharp rules and output scanning. | Exact path/version/license/role rules and attribution/output checks passed. |
| Lightning CSS closure | After the eleven-platform fixtures and notice/output cases were added, the focused suite reported `12 failed | 49 passed`. | Exact top-level 1.32.0 build-only and nested Vite 1.33.0 test-only rules plus exact notice stripping produced `61 passed (61)`. |
| Unit/E2E separation | Final `npm test` initially loaded the Playwright spec and failed with `Playwright Test did not expect test() to be called here.` | Vitest collection was limited to `tests/unit/**/*.test.{ts,tsx}`; final unit and Playwright commands pass independently. |

The TypeScript 7 and ESLint 10 import-time failures were compatibility stop gates, not substitutes for the required lint-rule RED:

- `typescript@7.0.2` was outside resolved `typescript-eslint@8.67.0`'s `<6.1.0` range. Official-source review froze exact `typescript@6.0.3`; side-by-side TS 7 and canary/override approaches were rejected.
- `eslint@10.8.1` crashed in the selected Next Babel parser path with `scopeManager.addGlobals is not a function`. Official-source review froze exact `eslint@9.39.5`; canary, override, and parser substitution were rejected.
- `npm ls eslint --all` ends with one deduped `eslint@9.39.5` tree under Next's lint stack.

## Build runner decision

Default Turbopack failed both sandboxed and escalated runs while its CSS worker attempted to bind a local process port (`Operation not permitted`). Official Next 16.3.0 documentation and the installed CLI identify `next build --webpack` as the supported non-experimental production alternative. The canonical `build` script uses that path while retaining `output: 'export'`, Tailwind/PostCSS, and the no-server boundary.

Fresh canonical result:

```text
$ npm run build
> next build --webpack
▲ Next.js 16.3.0 (webpack)
✓ Compiled successfully in 1089ms
✓ Generating static pages using 6 workers (5/5) in 416ms
Route (app)
○ /
○ /_not-found
○ /licenses
○ /privacy
exit 0
```

## Exact license disposition and output boundary

The checker separates `LOCK INVENTORY` from `OUT DISTRIBUTION`, parses every SPDX `AND` atom, and fails unknown/malformed/unreviewed rows. It implements only exact reviewed exceptions:

- exact CSSTools MIT-0: allow/no notice;
- `caniuse-lite@1.0.30001809` CC-BY-4.0: full Can I Use/caniuse.com/Alexis Deveria/caniuse-lite/Ben Briggs/CC BY 4.0/AS-IS/no-endorsement attribution;
- exact `@axe-core/playwright@4.12.1` and `axe-core@4.12.1`: test-only MPL-2.0 notice, prohibited from output;
- exact sharp/libvips platform/version/license expressions: build-only conditional, prohibited from output;
- top-level `lightningcss@1.32.0` plus eleven exact optional platforms: `BUILD_ONLY_CONDITIONAL`;
- nested `vite/node_modules/lightningcss@1.33.0` plus eleven exact optional platforms: `TEST_ONLY_NOTICE`.

MPL is not globally allowed. Every path/version/`dev`/`optional` mismatch fails. Every output file, including every Licenses HTML/RSC artifact, is scanned. Only the complete canonical notice payload is stripped before the remaining text is scanned; native filenames, copied wrapper/source markers, and `.node/.dylib/.so/.dll/.wasm` files fail anywhere. A normal JavaScript `.node` property fixture passes.

```text
$ npm run check:licenses
LOCK INVENTORY
... exact reviewed inventory ...
OUT DISTRIBUTION
PASS  no conditional packages, binaries, or runtime markers detected
PASS  required exported attribution/notices present
exit 0
```

The Licenses page distinguishes current installed/locked packages from future policy approvals and does not imply a data engine exists. The dispositions are engineering controls only; legal/release review remains unapproved.

## Final verification

```text
$ npm run lint
> eslint .
exit 0

$ npm run typecheck
> tsc --noEmit
exit 0

$ npm run test
Test Files  1 passed (1)
Tests  61 passed (61)
exit 0

$ npm run check:seo
SEO verified (3 static routes).
exit 0

$ npm run check:assets
Static assets verified (44 files, limit 26214400 bytes).
exit 0

$ npm run test:e2e -- --project=chromium
3 passed (11.2s)
exit 0
```

Chromium was the only Playwright browser installed, under `/private/tmp/localdata-playwright`. The E2E server rebuilt the canonical Webpack static export, verified Home/Privacy/Licenses direct refreshes, keyboard skip focus, useful landmarks, no absolute privacy claim, and zero data-engine/native-module request URLs.

CI contains only lockfile install and local verification steps. The no-release scan and final static-boundary scans returned no output:

```text
$ rg -n "deploy|publish|wrangler|vercel" .github/workflows/ci.yml
(no output)
$ rg -n -i "duckdb|sqlite|tanstack|\\.wasm" package.json package-lock.json out
(no output)
$ find out -type f \( -name '*.node' -o -name '*.dylib' -o -name '*.so' -o -name '*.dll' -o -name '*.wasm' \) -print
(no output)
$ git diff --check
(no output)
```

The canonical base URL remains the reserved placeholder `https://localdata.example`, with `noindex, nofollow`. A real domain, indexing, hosting, secrets, deployment, push, and publication are outside Task 1 and remain unapproved.
