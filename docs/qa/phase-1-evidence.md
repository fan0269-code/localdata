# Phase 1 evidence

Date: 2026-08-11
Scope: Task 1 static foundation and its reviewer-fix round only. This evidence is not deployment, publication, release, indexing, or legal authorization.

## Baseline and toolchain

- Worktree: `/private/tmp/localdata-phase0-worktree-20260811`
- Branch: `codex/localdata-mvp`
- Task 1 starting commit: `d11443a3b4ed34f83c563d788c361c56c138de1a`
- Reviewer-fix starting commit: `cb938947c16474ed06b012fec1b851f00473d2e1`
- Both starting states were clean.
- Every Node/npm/npx command used `PATH=/private/tmp/node-v24.18.1-darwin-arm64/bin:$PATH` or the same absolute Node binary.

```text
$ node --version
v24.18.1
$ npm --version
11.16.0
```


## I-4 supplemental RED — explicit RSC extension

Exit code: 1

```text

> localdata@0.1.0 test
> vitest run --run tests/unit/policy-scripts.test.ts -t RSC


 RUN  v4.1.10 /private/tmp/localdata-phase0-worktree-20260811

 ❯ tests/unit/policy-scripts.test.ts (135 tests | 2 failed | 133 skipped) 94ms
     × rejects an embedded runtime marker in RSC license output 55ms
     × rejects an embedded runtime marker in an RSC asset 38ms

⎯⎯⎯⎯⎯⎯⎯ Failed Tests 2 ⎯⎯⎯⎯⎯⎯⎯

 FAIL  tests/unit/policy-scripts.test.ts > license policy > rejects an embedded runtime marker in RSC license output
AssertionError: expected +0 not to be +0 // Object.is equality
 ❯ tests/unit/policy-scripts.test.ts:244:117
    242|   });
    243|   it('rejects an embedded runtime marker in RSC license output', () =>…
    244|     expect(runLicense({}, { 'licenses/index.html': '', 'route.rsc': 'W…
       |                                                                                                                     ^
    245|   });
    246| });

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/2]⎯

 FAIL  tests/unit/policy-scripts.test.ts > static asset policy > rejects an embedded runtime marker in an RSC asset
AssertionError: expected +0 not to be +0 // Object.is equality
 ❯ tests/unit/policy-scripts.test.ts:285:71

 Test Files  1 failed (1)
      Tests  2 failed | 133 skipped (135)
   Start at  22:32:48
   Duration  1.00s (transform 48ms, setup 122ms, import 43ms, tests 94ms, environment 626ms)

    283|   it('rejects an embedded runtime marker in an RSC asset', () => {
    284|     const dir = mkdtempSync(join(tmpdir(), 'localdata-rsc-runtime-'));…
    285|     expect(run('check-static-assets.mjs', ['--out', out]).status).not.…
       |                                                                       ^
    286|   });
    287| });

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[2/2]⎯
```

## I-4 supplemental GREEN — explicit RSC extension

Exit code: 0

```text

> localdata@0.1.0 test
> vitest run --run tests/unit/policy-scripts.test.ts -t RSC


 RUN  v4.1.10 /private/tmp/localdata-phase0-worktree-20260811


 Test Files  1 passed (1)
      Tests  2 passed | 133 skipped (135)
   Start at  22:33:08
   Duration  994ms (transform 47ms, setup 92ms, import 55ms, tests 93ms, environment 581ms)
```


On 2026-08-11 the owner approved `trailingSlash: true`; `next.config.ts` freezes that value. The canonical build remains `next build --webpack`, the supported production fallback selected after default Turbopack repeatedly failed its local process/port operation with `EPERM`.

## Historical-output retention audit

The initial Task 1 report retained some command fragments and outcome counts, but it did not retain the complete raw stdout/stderr for every pre-commit RED. This review does not rewrite summaries as though they were original transcripts.

- `NOT_VERIFIED: historical exact output not retained` — complete original TypeScript missing-root-modules RED; only the two TS6053 file names were retained.
- `NOT_VERIFIED: historical exact output not retained` — complete intentional raw-`img` lint-rule RED.
- `NOT_VERIFIED: historical exact output not retained` — complete absent-script RED output for direct-dependency, first license, static-asset, and SEO seams.
- `NOT_VERIFIED: historical exact output not retained` — complete initial E2E RED, Home-only GREEN, and first full three-route GREEN server transcripts.
- `NOT_VERIFIED: historical exact output not retained` — complete 17-failure expanded-license RED and 12-failure Lightning CSS RED stdout. Their retained counts remain chronology evidence, not complete console evidence.

No reproduction was substituted for those historical commands. All reviewer-fix RED/GREEN outputs were recovered from their original command-result records and are preserved verbatim in [phase-1-review-fix-tdd.md](./phase-1-review-fix-tdd.md).

### Owner waiver — 2026-08-12

The owner accepts the five `NOT_VERIFIED` historical-console gaps listed above for Task 1 acceptance. This waiver is limited to those unavailable original transcripts: it neither permits reconstructed or fabricated evidence nor waives the preserved reviewer-fix and final-gate evidence. It does not authorize a release, deployment, public indexing, domain approval, or legal approval.

## Reviewer finding dispositions

### I-1 — installed-direct lock contract

`verify-dependency-snapshot.mjs --installed-direct` now reads the manifest, package lock, and policy (with fixture-selectable paths), and checks:

- the lock root `dependencies` and `devDependencies` maps against the manifest;
- every Task 1 direct `node_modules/<name>` row;
- exact version and license;
- exact resolved tarball and integrity when approved;
- manifest role and rejection of unapproved direct entries.

A real lock-license-drift fixture and a root-map-drift fixture both false-greened before implementation. The focused RED exited 1 with 2 failures; the minimal implementation produced 2 passes. Full exact stdout is in the TDD transcript.

### I-2 — exact per-route SEO

The exported route table is fixed to:

| Route file | Canonical |
| --- | --- |
| `index.html` | `https://localdata.example/` |
| `privacy/index.html` | `https://localdata.example/privacy/` |
| `licenses/index.html` | `https://localdata.example/licenses/` |

Each page must contain exactly one canonical equal to its route and exactly one robots meta whose normalized tokens are exactly `noindex,nofollow`. Wrong-route, missing-trailing-slash, `index,follow`, `noindex,follow`, and duplicate-canonical fixtures all failed before the minimal parser/table change and pass afterward.

### I-3 — exact sharp family classifier

Every `node_modules/sharp` and `node_modules/@img/sharp-*` path is classified before the generic permissive SPDX branch. The approved map contains the 27 exact current-lock rows only:

- `sharp@0.35.3`;
- approved Apache-only `@img/sharp-*` platform rows at `0.35.3`;
- approved Windows/Wasm compound rows at `0.35.3`;
- approved `@img/sharp-libvips-*` rows at `1.3.2`.

The classifier compares exact full lock path, version, license expression, and the actual presence/value of `dev`, `optional`, `os`, `cpu`, and `libc`. The 47-case RED covered incomplete inventory, false/missing optional flags, wrong versions, wrong platform flags, a changed compound license, and an unexpected family path. The focused GREEN passed all 48 selected tests. No global Apache/LGPL allowance was added.

### I-4 — output bytes and embedded browser runtime

Both output scanners read each file as a `Buffer` and reject these magic bytes regardless of extension:

- Wasm `00 61 73 6d`;
- ELF `7f 45 4c 46`;
- Mach-O and fat Mach-O;
- PE/MZ `4d 5a`.

Browser-consumed JS, CSS, HTML, and RSC/text output also rejects high-signal runtime or embedded-loader markers including `WebAssembly.instantiate`, `WebAssembly.compile`, `WebAssembly.Module`, and `AGFzbQ`. The first focused RED contained 18 false-greens across both scanners; GREEN passed 20 tests, including two benign prose controls. A supplemental explicit `.rsc` RED then produced 2 false-greens, and the minimal extension-list change produced 2/2 GREEN.

Playwright checks network request URLs only. It is not described as a byte gate. The two Node output scanners are the byte/content gate.

### I-5 — evidence integrity

- The original reviewer-fix RED/GREEN command records, exit codes, stdout, and stderr are preserved in [phase-1-review-fix-tdd.md](./phase-1-review-fix-tdd.md).
- The final complete lock classification and output distribution are preserved in [phase-1-license-inventory.md](./phase-1-license-inventory.md).
- The final dependency/build/lint/type/unit/SEO/license/asset/Chromium/CI/diff commands and outputs are preserved in [phase-1-review-fix-final-gates.md](./phase-1-review-fix-final-gates.md).
- Historical output not retained verbatim is explicitly marked `NOT_VERIFIED` above. No missing historical console text was invented.

## Minimal CSS token observation

The `:root` block defines only four Task 1 tokens: `--color-surface`, `--color-text`, `--font-sans`, and `--space-page`. They are consumed by the body and page padding. No Task 2 design system was introduced.

## Final verification

The official-registry command was run after the implementation and again immediately before the final local gate sequence:

```text
$ node scripts/verify-dependency-snapshot.mjs --registry https://registry.npmjs.org --all-direct
Dependency snapshot verified (all approved packages).
exit 0
```

The final gate record shows:

- `--installed-direct`: PASS;
- direct dependency checker and exact direct-version assertion: PASS;
- `npm ls eslint --all`: PASS with the expected `eslint@9.39.5` tree;
- fresh `next build --webpack`: PASS, static routes `/`, `/_not-found`, `/licenses`, and `/privacy`;
- lint and typecheck: PASS;
- unit: `135 passed (135)`;
- SEO: `3 static routes`;
- licenses: complete inventory, zero unhandled rows, two output-distribution PASS lines;
- assets: `44 files`, each within `26,214,400` bytes;
- Chromium E2E: `3 passed`;
- CI release-token scan: no matches;
- future engine/runtime marker scan: no matches;
- native/Wasm filename scan: no output;
- `git diff --check`: no output.

The static site remains `noindex,nofollow` on the reserved placeholder origin `https://localdata.example`. The manifest, lock, output, and observed browser requests contain no Task 5 data engine/table package. Release/legal review, a real domain, indexing, hosting, deployment, push, and publication remain unauthorized.


## Appendix A — exact reviewer-fix RED/GREEN transcript

# Task 1 review-fix TDD transcript

Date: 2026-08-11

The blocks below are copied from the original command-result records. They preserve the focused RED/GREEN stdout and exit codes; no failed result was recreated after production code changed.

## I-1 RED — installed-direct lock license and root-map drift

Exit code: 1

```text

> localdata@0.1.0 test
> vitest run --run tests/unit/policy-scripts.test.ts -t installed-direct


 RUN  v4.1.10 /private/tmp/localdata-phase0-worktree-20260811

 ❯ tests/unit/policy-scripts.test.ts (63 tests | 2 failed | 61 skipped) 91ms
     × rejects installed-direct lock license drift from the approved snapshot 52ms
     × rejects installed-direct root-map drift from the manifest 38ms

⎯⎯⎯⎯⎯⎯⎯ Failed Tests 2 ⎯⎯⎯⎯⎯⎯⎯

 FAIL  tests/unit/policy-scripts.test.ts > direct dependency policy > rejects installed-direct lock license drift from the approved snapshot
AssertionError: expected +0 not to be +0 // Object.is equality
 ❯ tests/unit/policy-scripts.test.ts:33:31


⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/2]⎯

 FAIL  tests/unit/policy-scripts.test.ts > direct dependency policy > rejects installed-direct root-map drift from the manifest
AssertionError: expected +0 not to be +0 // Object.is equality
 ❯ tests/unit/policy-scripts.test.ts:43:31


⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[2/2]⎯


 Test Files  1 failed (1)
      Tests  2 failed | 61 skipped (63)
   Start at  16:31:16
   Duration  1.01s (transform 41ms, setup 110ms, import 43ms, tests 91ms, environment 661ms)

```

## I-1 GREEN — installed-direct lock contract

Exit code: 0

```text

> localdata@0.1.0 test
> vitest run --run tests/unit/policy-scripts.test.ts -t installed-direct


 RUN  v4.1.10 /private/tmp/localdata-phase0-worktree-20260811


 Test Files  1 passed (1)
      Tests  2 passed | 61 skipped (63)
   Start at  16:32:05
   Duration  961ms (transform 34ms, setup 113ms, import 37ms, tests 85ms, environment 622ms)

```

## I-2 RED — route canonical and robots policy

Exit code: 1

```text

> localdata@0.1.0 test
> vitest run --run tests/unit/policy-scripts.test.ts -t SEO policy


 RUN  v4.1.10 /private/tmp/localdata-phase0-worktree-20260811

 ❯ tests/unit/policy-scripts.test.ts (68 tests | 5 failed | 63 skipped) 251ms
     × rejects the Home canonical on Privacy 49ms
     × rejects a canonical without the trailing slash 45ms
     × rejects index,follow robots 43ms
     × rejects noindex without nofollow 60ms
     × rejects a duplicate canonical 53ms

⎯⎯⎯⎯⎯⎯⎯ Failed Tests 5 ⎯⎯⎯⎯⎯⎯⎯

 FAIL  tests/unit/policy-scripts.test.ts > SEO policy > rejects the Home canonical on Privacy
 FAIL  tests/unit/policy-scripts.test.ts > SEO policy > rejects a canonical without the trailing slash
 FAIL  tests/unit/policy-scripts.test.ts > SEO policy > rejects index,follow robots
 FAIL  tests/unit/policy-scripts.test.ts > SEO policy > rejects noindex without nofollow
 FAIL  tests/unit/policy-scripts.test.ts > SEO policy > rejects a duplicate canonical
AssertionError: expected +0 not to be +0 // Object.is equality
 ❯ tests/unit/policy-scripts.test.ts:70:44
     68|     ['a duplicate canonical', html('https://localdata.example/privacy/…
     69|   ])('rejects %s', (_case, privacyHtml) => {
     70|     expect(runSeo(privacyHtml).status).not.toBe(0);
       |                                            ^
     71|   });
     72| });

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/5]⎯


 Test Files  1 failed (1)
      Tests  5 failed | 63 skipped (68)
   Start at  16:32:48
   Duration  1.25s (transform 53ms, setup 139ms, import 48ms, tests 251ms, environment 660ms)

```

## I-2 GREEN — route canonical and robots policy

Exit code: 0

```text

> localdata@0.1.0 test
> vitest run --run tests/unit/policy-scripts.test.ts -t SEO policy


 RUN  v4.1.10 /private/tmp/localdata-phase0-worktree-20260811


 Test Files  1 passed (1)
      Tests  5 passed | 63 skipped (68)
   Start at  16:34:00
   Duration  1.17s (transform 47ms, setup 106ms, import 51ms, tests 209ms, environment 621ms)

```

## I-3 RED — exact sharp family classifier

Exit code: 1

```text

> localdata@0.1.0 test
> vitest run --run tests/unit/policy-scripts.test.ts -t sharp family


 RUN  v4.1.10 /private/tmp/localdata-phase0-worktree-20260811

 ❯ tests/unit/policy-scripts.test.ts (113 tests | 47 failed | 65 skipped) 1968ms
     × inventories the complete exact sharp family as build-only conditional 104ms
     × rejects sharp family row without optional=true: node_modules/@img/sharp-darwin-arm64 41ms
     × rejects sharp family row without optional=true: node_modules/@img/sharp-darwin-x64 40ms
     × rejects sharp family row without optional=true: node_modules/@img/sharp-freebsd-wasm32 39ms
     × rejects sharp family row without optional=true: node_modules/@img/sharp-linux-arm 39ms
     × rejects sharp family row without optional=true: node_modules/@img/sharp-linux-arm64 40ms
     × rejects sharp family row without optional=true: node_modules/@img/sharp-linux-ppc64 38ms
     × rejects sharp family row without optional=true: node_modules/@img/sharp-linux-riscv64 40ms
     × rejects sharp family row without optional=true: node_modules/@img/sharp-linux-s390x 38ms
     × rejects sharp family row without optional=true: node_modules/@img/sharp-linux-x64 40ms
     × rejects sharp family row without optional=true: node_modules/@img/sharp-linuxmusl-arm64 39ms
     × rejects sharp family row without optional=true: node_modules/@img/sharp-linuxmusl-x64 41ms
     × rejects sharp family row without optional=true: node_modules/@img/sharp-webcontainers-wasm32 39ms
     × rejects sharp family row without optional=true: node_modules/@img/sharp-wasm32 43ms
     × rejects sharp family row without optional=true: node_modules/@img/sharp-win32-arm64 41ms
     × rejects sharp family row without optional=true: node_modules/@img/sharp-win32-ia32 39ms
     × rejects sharp family row without optional=true: node_modules/@img/sharp-win32-x64 42ms
     × rejects sharp family row without optional=true: node_modules/sharp 38ms
     × rejects sharp family row without optional=true: node_modules/@img/sharp-libvips-darwin-arm64 41ms
     × rejects sharp family row without optional=true: node_modules/@img/sharp-libvips-darwin-x64 37ms
     × rejects sharp family row without optional=true: node_modules/@img/sharp-libvips-linux-arm 40ms
     × rejects sharp family row without optional=true: node_modules/@img/sharp-libvips-linux-arm64 39ms
     × rejects sharp family row without optional=true: node_modules/@img/sharp-libvips-linux-ppc64 41ms
     × rejects sharp family row without optional=true: node_modules/@img/sharp-libvips-linux-riscv64 38ms
     × rejects sharp family row without optional=true: node_modules/@img/sharp-libvips-linux-s390x 38ms
     × rejects sharp family row without optional=true: node_modules/@img/sharp-libvips-linux-x64 40ms
     × rejects sharp family row without optional=true: node_modules/@img/sharp-libvips-linuxmusl-arm64 38ms
     × rejects sharp family row without optional=true: node_modules/@img/sharp-libvips-linuxmusl-x64 44ms
     × rejects unapproved Apache-only sharp family version: node_modules/@img/sharp-darwin-arm64 40ms
     × rejects unapproved Apache-only sharp family version: node_modules/@img/sharp-darwin-x64 41ms
     × rejects unapproved Apache-only sharp family version: node_modules/@img/sharp-freebsd-wasm32 39ms
     × rejects unapproved Apache-only sharp family version: node_modules/@img/sharp-linux-arm 39ms
     × rejects unapproved Apache-only sharp family version: node_modules/@img/sharp-linux-arm64 38ms
     × rejects unapproved Apache-only sharp family version: node_modules/@img/sharp-linux-ppc64 38ms
     × rejects unapproved Apache-only sharp family version: node_modules/@img/sharp-linux-riscv64 41ms
     × rejects unapproved Apache-only sharp family version: node_modules/@img/sharp-linux-s390x 38ms
     × rejects unapproved Apache-only sharp family version: node_modules/@img/sharp-linux-x64 38ms
     × rejects unapproved Apache-only sharp family version: node_modules/@img/sharp-linuxmusl-arm64 43ms
     × rejects unapproved Apache-only sharp family version: node_modules/@img/sharp-linuxmusl-x64 38ms
     × rejects unapproved Apache-only sharp family version: node_modules/@img/sharp-webcontainers-wasm32 37ms
     × rejects unapproved Apache-only sharp family version: node_modules/sharp 39ms
     × rejects sharp family path/version/license/flag drift: node_modules/sharp 40ms
     × rejects sharp family path/version/license/flag drift: node_modules/@img/sharp-darwin-arm64 38ms
     × rejects sharp family path/version/license/flag drift: node_modules/@img/sharp-darwin-arm64 39ms
     × rejects sharp family path/version/license/flag drift: node_modules/@img/sharp-linux-x64 39ms
     × rejects sharp family path/version/license/flag drift: node_modules/@img/sharp-wasm32 39ms
     × rejects sharp family path/version/license/flag drift: node_modules/@img/sharp-plan9-x64 45ms

⎯⎯⎯⎯⎯⎯ Failed Tests 47 ⎯⎯⎯⎯⎯⎯⎯

 FAIL  tests/unit/policy-scripts.test.ts > license policy > inventories the complete exact sharp family as build-only conditional
AssertionError: expected [ 'BUILD_ONLY_CONDITIONAL', …(13) ] to have a length of 27 but got 14

- Expected
+ Received

- 27
+ 14

 ❯ tests/unit/policy-scripts.test.ts:126:60
    124|     const result = runLicense(sharpRows);
    125|     expect(result.status).toBe(0);
    126|     expect(result.stdout.match(/BUILD_ONLY_CONDITIONAL/g)).toHaveLengt…
       |                                                            ^
    127|   });
    128|   it.each(Object.entries(sharpRows))('rejects sharp family row without…

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/47]⎯

 FAIL  tests/unit/policy-scripts.test.ts > license policy > rejects sharp family row without optional=true: node_modules/@img/sharp-darwin-arm64
 FAIL  tests/unit/policy-scripts.test.ts > license policy > rejects sharp family row without optional=true: node_modules/@img/sharp-darwin-x64
 FAIL  tests/unit/policy-scripts.test.ts > license policy > rejects sharp family row without optional=true: node_modules/@img/sharp-freebsd-wasm32
 FAIL  tests/unit/policy-scripts.test.ts > license policy > rejects sharp family row without optional=true: node_modules/@img/sharp-linux-arm
 FAIL  tests/unit/policy-scripts.test.ts > license policy > rejects sharp family row without optional=true: node_modules/@img/sharp-linux-arm64
 FAIL  tests/unit/policy-scripts.test.ts > license policy > rejects sharp family row without optional=true: node_modules/@img/sharp-linux-ppc64
 FAIL  tests/unit/policy-scripts.test.ts > license policy > rejects sharp family row without optional=true: node_modules/@img/sharp-linux-riscv64
 FAIL  tests/unit/policy-scripts.test.ts > license policy > rejects sharp family row without optional=true: node_modules/@img/sharp-linux-s390x
 FAIL  tests/unit/policy-scripts.test.ts > license policy > rejects sharp family row without optional=true: node_modules/@img/sharp-linux-x64
 FAIL  tests/unit/policy-scripts.test.ts > license policy > rejects sharp family row without optional=true: node_modules/@img/sharp-linuxmusl-arm64
 FAIL  tests/unit/policy-scripts.test.ts > license policy > rejects sharp family row without optional=true: node_modules/@img/sharp-linuxmusl-x64
 FAIL  tests/unit/policy-scripts.test.ts > license policy > rejects sharp family row without optional=true: node_modules/@img/sharp-webcontainers-wasm32
 FAIL  tests/unit/policy-scripts.test.ts > license policy > rejects sharp family row without optional=true: node_modules/@img/sharp-wasm32
 FAIL  tests/unit/policy-scripts.test.ts > license policy > rejects sharp family row without optional=true: node_modules/@img/sharp-win32-arm64
 FAIL  tests/unit/policy-scripts.test.ts > license policy > rejects sharp family row without optional=true: node_modules/@img/sharp-win32-ia32
 FAIL  tests/unit/policy-scripts.test.ts > license policy > rejects sharp family row without optional=true: node_modules/@img/sharp-win32-x64
 FAIL  tests/unit/policy-scripts.test.ts > license policy > rejects sharp family row without optional=true: node_modules/sharp
 FAIL  tests/unit/policy-scripts.test.ts > license policy > rejects sharp family row without optional=true: node_modules/@img/sharp-libvips-darwin-arm64
 FAIL  tests/unit/policy-scripts.test.ts > license policy > rejects sharp family row without optional=true: node_modules/@img/sharp-libvips-darwin-x64
 FAIL  tests/unit/policy-scripts.test.ts > license policy > rejects sharp family row without optional=true: node_modules/@img/sharp-libvips-linux-arm
 FAIL  tests/unit/policy-scripts.test.ts > license policy > rejects sharp family row without optional=true: node_modules/@img/sharp-libvips-linux-arm64
 FAIL  tests/unit/policy-scripts.test.ts > license policy > rejects sharp family row without optional=true: node_modules/@img/sharp-libvips-linux-ppc64
 FAIL  tests/unit/policy-scripts.test.ts > license policy > rejects sharp family row without optional=true: node_modules/@img/sharp-libvips-linux-riscv64
 FAIL  tests/unit/policy-scripts.test.ts > license policy > rejects sharp family row without optional=true: node_modules/@img/sharp-libvips-linux-s390x
 FAIL  tests/unit/policy-scripts.test.ts > license policy > rejects sharp family row without optional=true: node_modules/@img/sharp-libvips-linux-x64
 FAIL  tests/unit/policy-scripts.test.ts > license policy > rejects sharp family row without optional=true: node_modules/@img/sharp-libvips-linuxmusl-arm64
 FAIL  tests/unit/policy-scripts.test.ts > license policy > rejects sharp family row without optional=true: node_modules/@img/sharp-libvips-linuxmusl-x64
AssertionError: expected +0 not to be +0 // Object.is equality
 ❯ tests/unit/policy-scripts.test.ts:129:78
    127|   });
    128|   it.each(Object.entries(sharpRows))('rejects sharp family row without…
    129|     expect(runLicense({ [path]: { ...entry, optional: false } }).statu…
       |                                                                              ^
    130|   });
    131|   it.each(Object.entries(sharpRows).filter(([, entry]) => entry.licens…

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[2/47]⎯

 FAIL  tests/unit/policy-scripts.test.ts > license policy > rejects unapproved Apache-only sharp family version: node_modules/@img/sharp-darwin-arm64
 FAIL  tests/unit/policy-scripts.test.ts > license policy > rejects unapproved Apache-only sharp family version: node_modules/@img/sharp-darwin-x64
 FAIL  tests/unit/policy-scripts.test.ts > license policy > rejects unapproved Apache-only sharp family version: node_modules/@img/sharp-freebsd-wasm32
 FAIL  tests/unit/policy-scripts.test.ts > license policy > rejects unapproved Apache-only sharp family version: node_modules/@img/sharp-linux-arm
 FAIL  tests/unit/policy-scripts.test.ts > license policy > rejects unapproved Apache-only sharp family version: node_modules/@img/sharp-linux-arm64
 FAIL  tests/unit/policy-scripts.test.ts > license policy > rejects unapproved Apache-only sharp family version: node_modules/@img/sharp-linux-ppc64
 FAIL  tests/unit/policy-scripts.test.ts > license policy > rejects unapproved Apache-only sharp family version: node_modules/@img/sharp-linux-riscv64
 FAIL  tests/unit/policy-scripts.test.ts > license policy > rejects unapproved Apache-only sharp family version: node_modules/@img/sharp-linux-s390x
 FAIL  tests/unit/policy-scripts.test.ts > license policy > rejects unapproved Apache-only sharp family version: node_modules/@img/sharp-linux-x64
 FAIL  tests/unit/policy-scripts.test.ts > license policy > rejects unapproved Apache-only sharp family version: node_modules/@img/sharp-linuxmusl-arm64
 FAIL  tests/unit/policy-scripts.test.ts > license policy > rejects unapproved Apache-only sharp family version: node_modules/@img/sharp-linuxmusl-x64
 FAIL  tests/unit/policy-scripts.test.ts > license policy > rejects unapproved Apache-only sharp family version: node_modules/@img/sharp-webcontainers-wasm32
 FAIL  tests/unit/policy-scripts.test.ts > license policy > rejects unapproved Apache-only sharp family version: node_modules/sharp
AssertionError: expected +0 not to be +0 // Object.is equality
 ❯ tests/unit/policy-scripts.test.ts:132:79
    130|   });
    131|   it.each(Object.entries(sharpRows).filter(([, entry]) => entry.licens…
    132|     expect(runLicense({ [path]: { ...entry, version: '9.9.9' } }).stat…
       |                                                                               ^
    133|   });
    134|   it.each([

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[3/47]⎯

 FAIL  tests/unit/policy-scripts.test.ts > license policy > rejects sharp family path/version/license/flag drift: node_modules/sharp
 FAIL  tests/unit/policy-scripts.test.ts > license policy > rejects sharp family path/version/license/flag drift: node_modules/@img/sharp-darwin-arm64
 FAIL  tests/unit/policy-scripts.test.ts > license policy > rejects sharp family path/version/license/flag drift: node_modules/@img/sharp-darwin-arm64
 FAIL  tests/unit/policy-scripts.test.ts > license policy > rejects sharp family path/version/license/flag drift: node_modules/@img/sharp-linux-x64
 FAIL  tests/unit/policy-scripts.test.ts > license policy > rejects sharp family path/version/license/flag drift: node_modules/@img/sharp-wasm32
 FAIL  tests/unit/policy-scripts.test.ts > license policy > rejects sharp family path/version/license/flag drift: node_modules/@img/sharp-plan9-x64
AssertionError: expected +0 not to be +0 // Object.is equality
 ❯ tests/unit/policy-scripts.test.ts:143:54
    141|     ['node_modules/@img/sharp-plan9-x64', { version: '0.35.3', license…
    142|   ])('rejects sharp family path/version/license/flag drift: %s', (path…
    143|     expect(runLicense({ [path]: entry }).status).not.toBe(0);
       |                                                      ^
    144|   });
    145|   it('does not exempt an unrelated optional LGPL package', () => expec…

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[4/47]⎯


 Test Files  1 failed (1)
      Tests  47 failed | 1 passed | 65 skipped (113)
   Start at  22:15:28
   Duration  2.88s (transform 46ms, setup 107ms, import 51ms, tests 1.97s, environment 635ms)

```

## I-3 GREEN — exact sharp family classifier

Exit code: 0

```text

> localdata@0.1.0 test
> vitest run --run tests/unit/policy-scripts.test.ts -t sharp family


 RUN  v4.1.10 /private/tmp/localdata-phase0-worktree-20260811


 Test Files  1 passed (1)
      Tests  48 passed | 65 skipped (113)
   Start at  22:16:53
   Duration  3.07s (transform 46ms, setup 104ms, import 61ms, tests 1.95s, environment 756ms)

```

## I-4 RED — renamed binary bytes and embedded loader markers

Exit code: 1

```text

> localdata@0.1.0 test
> vitest run --run tests/unit/policy-scripts.test.ts -t renamed|embedded|non-executable


 RUN  v4.1.10 /private/tmp/localdata-phase0-worktree-20260811

 ❯ tests/unit/policy-scripts.test.ts (133 tests | 18 failed | 113 skipped) 803ms
     × rejects renamed binary magic in license output: renamed-wasm.bin 51ms
     × rejects renamed binary magic in license output: renamed-elf.bin 40ms
     × rejects renamed binary magic in license output: renamed-mach-o.bin 40ms
     × rejects renamed binary magic in license output: renamed-fat-mach-o.bin 41ms
     × rejects renamed binary magic in license output: renamed-pe.bin 41ms
     × rejects embedded browser runtime marker in license output: WebAssembly.instantiate(bytes) 41ms
     × rejects embedded browser runtime marker in license output: WebAssembly.compile(bytes) 45ms
     × rejects embedded browser runtime marker in license output: new WebAssembly.Module(bytes) 39ms
     × rejects embedded browser runtime marker in license output: const embeddedModule = "AGFzbQAAAAA=" 40ms
     × rejects renamed static binary magic: renamed-wasm.bin 38ms
     × rejects renamed static binary magic: renamed-elf.bin 39ms
     × rejects renamed static binary magic: renamed-mach-o.bin 38ms
     × rejects renamed static binary magic: renamed-fat-mach-o.bin 42ms
     × rejects renamed static binary magic: renamed-pe.bin 37ms
     × rejects embedded runtime marker in browser asset bundle.js 38ms
     × rejects embedded runtime marker in browser asset bundle.js 41ms
     × rejects embedded runtime marker in browser asset bundle.js 37ms
     × rejects embedded runtime marker in browser asset route.txt 37ms

⎯⎯⎯⎯⎯⎯ Failed Tests 18 ⎯⎯⎯⎯⎯⎯⎯

 FAIL  tests/unit/policy-scripts.test.ts > license policy > rejects renamed binary magic in license output: renamed-wasm.bin
 FAIL  tests/unit/policy-scripts.test.ts > license policy > rejects renamed binary magic in license output: renamed-elf.bin
 FAIL  tests/unit/policy-scripts.test.ts > license policy > rejects renamed binary magic in license output: renamed-mach-o.bin
 FAIL  tests/unit/policy-scripts.test.ts > license policy > rejects renamed binary magic in license output: renamed-fat-mach-o.bin
 FAIL  tests/unit/policy-scripts.test.ts > license policy > rejects renamed binary magic in license output: renamed-pe.bin
AssertionError: expected +0 not to be +0 // Object.is equality
 ❯ tests/unit/policy-scripts.test.ts:230:85
    228|   });
    229|   it.each(renamedBinaries)('rejects renamed binary magic in license ou…
    230|     expect(runLicense({}, { 'licenses/index.html': '', [name]: bytes }…
       |                                                                                     ^
    231|   });
    232|   it.each([

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/18]⎯

 FAIL  tests/unit/policy-scripts.test.ts > license policy > rejects embedded browser runtime marker in license output: WebAssembly.instantiate(bytes)
 FAIL  tests/unit/policy-scripts.test.ts > license policy > rejects embedded browser runtime marker in license output: WebAssembly.compile(bytes)
 FAIL  tests/unit/policy-scripts.test.ts > license policy > rejects embedded browser runtime marker in license output: new WebAssembly.Module(bytes)
 FAIL  tests/unit/policy-scripts.test.ts > license policy > rejects embedded browser runtime marker in license output: const embeddedModule = "AGFzbQAAAAA="
AssertionError: expected +0 not to be +0 // Object.is equality
 ❯ tests/unit/policy-scripts.test.ts:238:91
    236|     'const embeddedModule = "AGFzbQAAAAA="',
    237|   ])('rejects embedded browser runtime marker in license output: %s', …
    238|     expect(runLicense({}, { 'licenses/index.html': '', 'bundle.js': ma…
       |                                                                                           ^
    239|   });
    240|   it('allows non-executable WebAssembly prose in license output', () =…

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[2/18]⎯

 FAIL  tests/unit/policy-scripts.test.ts > static asset policy > rejects renamed static binary magic: renamed-wasm.bin
 FAIL  tests/unit/policy-scripts.test.ts > static asset policy > rejects renamed static binary magic: renamed-elf.bin
 FAIL  tests/unit/policy-scripts.test.ts > static asset policy > rejects renamed static binary magic: renamed-mach-o.bin
 FAIL  tests/unit/policy-scripts.test.ts > static asset policy > rejects renamed static binary magic: renamed-fat-mach-o.bin
 FAIL  tests/unit/policy-scripts.test.ts > static asset policy > rejects renamed static binary magic: renamed-pe.bin
AssertionError: expected +0 not to be +0 // Object.is equality
 ❯ tests/unit/policy-scripts.test.ts:265:71
    263|   it.each(renamedBinaries)('rejects renamed static binary magic: %s', …
    264|     const dir = mkdtempSync(join(tmpdir(), 'localdata-renamed-binary-'…
    265|     expect(run('check-static-assets.mjs', ['--out', out]).status).not.…
       |                                                                       ^
    266|   });
    267|   it.each([

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[3/18]⎯

 FAIL  tests/unit/policy-scripts.test.ts > static asset policy > rejects embedded runtime marker in browser asset bundle.js
 FAIL  tests/unit/policy-scripts.test.ts > static asset policy > rejects embedded runtime marker in browser asset bundle.js
 FAIL  tests/unit/policy-scripts.test.ts > static asset policy > rejects embedded runtime marker in browser asset bundle.js
 FAIL  tests/unit/policy-scripts.test.ts > static asset policy > rejects embedded runtime marker in browser asset route.txt
AssertionError: expected +0 not to be +0 // Object.is equality
 ❯ tests/unit/policy-scripts.test.ts:274:71
    272|   ])('rejects embedded runtime marker in browser asset %s', (name, mar…
    273|     const dir = mkdtempSync(join(tmpdir(), 'localdata-embedded-runtime…
    274|     expect(run('check-static-assets.mjs', ['--out', out]).status).not.…
       |                                                                       ^
    275|   });
    276|   it('allows non-executable WebAssembly prose in a browser asset', () …

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[4/18]⎯


 Test Files  1 failed (1)
      Tests  18 failed | 2 passed | 113 skipped (133)
   Start at  22:17:51
   Duration  1.79s (transform 50ms, setup 113ms, import 45ms, tests 803ms, environment 635ms)

```

## I-4 GREEN — renamed binary bytes and embedded loader markers

Exit code: 0

```text

> localdata@0.1.0 test
> vitest run --run tests/unit/policy-scripts.test.ts -t renamed|embedded|non-executable


 RUN  v4.1.10 /private/tmp/localdata-phase0-worktree-20260811


 Test Files  1 passed (1)
      Tests  20 passed | 113 skipped (133)
   Start at  22:19:18
   Duration  1.74s (transform 47ms, setup 115ms, import 35ms, tests 792ms, environment 618ms)

```


## Appendix B — exact reviewer-fix final gate transcript

# Task 1 review-fix final gates

Date: 2026-08-11
Runtime prefix: `PATH=/private/tmp/node-v24.18.1-darwin-arm64/bin:$PATH`

The official-registry `--all-direct` gate ran immediately before this sequence and returned exit 0 with `Dependency snapshot verified (all approved packages).`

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
✓ Compiled successfully in 1009ms
  Running TypeScript ...
  Finished TypeScript in 1115ms ...
  Collecting page data using 6 workers ...
  Generating static pages using 6 workers (0/5) ...
  Generating static pages using 6 workers (1/5)
  Generating static pages using 6 workers (2/5)
  Generating static pages using 6 workers (3/5)
✓ Generating static pages using 6 workers (5/5) in 360ms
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
      Tests  133 passed (133)
   Start at  22:28:08
   Duration  6.43s (transform 41ms, setup 96ms, import 35ms, tests 5.59s, environment 597ms)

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
Full stdout is preserved in docs/qa/phase-1-license-inventory.md; that file includes the command banner, every LOCK INVENTORY row, and both OUT DISTRIBUTION PASS lines.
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

[WebServer] (node:94225) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
[WebServer] (Use `node --trace-warnings ...` to show where the warning was created)
[WebServer] (node:94229) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
[WebServer] (Use `node --trace-warnings ...` to show where the warning was created)
[WebServer] (node:94235) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
[WebServer] (Use `node --trace-warnings ...` to show where the warning was created)
[WebServer] (node:94239) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
[WebServer] (Use `node --trace-warnings ...` to show where the warning was created)
[WebServer] (node:94254) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
[WebServer] (Use `node --trace-warnings ...` to show where the warning was created)
[WebServer] (node:94250) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
[WebServer] (Use `node --trace-warnings ...` to show where the warning was created)
[WebServer] (node:94252) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
[WebServer] (Use `node --trace-warnings ...` to show where the warning was created)
[WebServer] (node:94253) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
[WebServer] (Use `node --trace-warnings ...` to show where the warning was created)
[WebServer] (node:94251) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
[WebServer] (Use `node --trace-warnings ...` to show where the warning was created)
[WebServer] (node:94255) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
[WebServer] (Use `node --trace-warnings ...` to show where the warning was created)
[WebServer] ::ffff:127.0.0.1 - - [11/Aug/2026 22:28:32] "GET / HTTP/1.1" 200 -

Running 3 tests using 1 worker

(node:94284) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
[WebServer] ::ffff:127.0.0.1 - - [11/Aug/2026 22:28:33] "GET / HTTP/1.1" 200 -
[WebServer] ::ffff:127.0.0.1 - - [11/Aug/2026 22:28:33] "GET /_next/static/css/a29de9e864b01470.css HTTP/1.1" 200 -
[WebServer] ::ffff:127.0.0.1 - - [11/Aug/2026 22:28:33] "GET /_next/static/chunks/webpack-44d8aec3c26a0cdc.js HTTP/1.1" 200 -
[WebServer] ::ffff:127.0.0.1 - - [11/Aug/2026 22:28:33] "GET /_next/static/chunks/4bd1b696-92152b0f5947070d.js HTTP/1.1" 200 -
[WebServer] ::ffff:127.0.0.1 - - [11/Aug/2026 22:28:33] "GET /_next/static/chunks/794-7dc7a7b8a3a9b53e.js HTTP/1.1" 200 -
[WebServer] ::ffff:127.0.0.1 - - [11/Aug/2026 22:28:33] "GET /_next/static/chunks/main-app-5e802b20e08fcff4.js HTTP/1.1" 200 -
[WebServer] ::ffff:127.0.0.1 - - [11/Aug/2026 22:28:33] "GET /_next/static/chunks/500-b13bb91f5a6311b6.js HTTP/1.1" 200 -
[WebServer] ::ffff:127.0.0.1 - - [11/Aug/2026 22:28:33] "GET /_next/static/chunks/app/(site)/page-5b5818f4cc5d1943.js HTTP/1.1" 200 -
[WebServer] ::ffff:127.0.0.1 - - [11/Aug/2026 22:28:33] "HEAD /privacy/ HTTP/1.1" 200 -
[WebServer] ::ffff:127.0.0.1 - - [11/Aug/2026 22:28:33] "HEAD /licenses/ HTTP/1.1" 200 -
[WebServer] ::ffff:127.0.0.1 - - [11/Aug/2026 22:28:33] "HEAD / HTTP/1.1" 304 -
[WebServer] ::ffff:127.0.0.1 - - [11/Aug/2026 22:28:33] "GET /privacy/__next._tree.txt?_rsc=5CB68i4pnAekjehf HTTP/1.1" 200 -
[WebServer] ::ffff:127.0.0.1 - - [11/Aug/2026 22:28:33] "GET /licenses/__next._tree.txt?_rsc=5CB68i4pnAekjehf HTTP/1.1" 200 -
[WebServer] ::ffff:127.0.0.1 - - [11/Aug/2026 22:28:33] "GET /__next._tree.txt?_rsc=5CB68i4pnAekjehf HTTP/1.1" 200 -
[WebServer] ::ffff:127.0.0.1 - - [11/Aug/2026 22:28:33] "GET /privacy/__next.!KHNpdGUp.privacy.__PAGE__.txt?_rsc=txQ20H7laEn0VMK1 HTTP/1.1" 200 -
[WebServer] ::ffff:127.0.0.1 - - [11/Aug/2026 22:28:33] "GET /licenses/__next.!KHNpdGUp.licenses.__PAGE__.txt?_rsc=OkJ3veSI0-VJTWEr HTTP/1.1" 200 -
[WebServer] ::ffff:127.0.0.1 - - [11/Aug/2026 22:28:33] "GET /__next.!KHNpdGUp.__PAGE__.txt?_rsc=gzSU19M5behYtFJ2 HTTP/1.1" 200 -
  ✓  1 [chromium] › tests/e2e/static-shell.spec.ts:5:1 › home shell has useful landmarks and keyboard skip navigation (385ms)
[WebServer] ::ffff:127.0.0.1 - - [11/Aug/2026 22:28:33] "GET /privacy/ HTTP/1.1" 200 -
[WebServer] ::ffff:127.0.0.1 - - [11/Aug/2026 22:28:33] "GET /_next/static/chunks/4bd1b696-92152b0f5947070d.js HTTP/1.1" 200 -
[WebServer] ::ffff:127.0.0.1 - - [11/Aug/2026 22:28:33] "GET /_next/static/chunks/webpack-44d8aec3c26a0cdc.js HTTP/1.1" 200 -
[WebServer] ::ffff:127.0.0.1 - - [11/Aug/2026 22:28:33] "GET /_next/static/chunks/main-app-5e802b20e08fcff4.js HTTP/1.1" 200 -
[WebServer] ::ffff:127.0.0.1 - - [11/Aug/2026 22:28:33] "GET /_next/static/css/a29de9e864b01470.css HTTP/1.1" 200 -
[WebServer] ::ffff:127.0.0.1 - - [11/Aug/2026 22:28:33] "GET /_next/static/chunks/794-7dc7a7b8a3a9b53e.js HTTP/1.1" 200 -
[WebServer] ::ffff:127.0.0.1 - - [11/Aug/2026 22:28:33] "GET /_next/static/chunks/500-b13bb91f5a6311b6.js HTTP/1.1" 200 -
[WebServer] ::ffff:127.0.0.1 - - [11/Aug/2026 22:28:33] "GET /_next/static/chunks/app/(site)/privacy/page-5b5818f4cc5d1943.js HTTP/1.1" 200 -
[WebServer] ::ffff:127.0.0.1 - - [11/Aug/2026 22:28:33] "HEAD / HTTP/1.1" 200 -
[WebServer] ::ffff:127.0.0.1 - - [11/Aug/2026 22:28:33] "HEAD /privacy/ HTTP/1.1" 304 -
[WebServer] ::ffff:127.0.0.1 - - [11/Aug/2026 22:28:33] "HEAD /licenses/ HTTP/1.1" 200 -
[WebServer] ::ffff:127.0.0.1 - - [11/Aug/2026 22:28:33] "GET /__next._tree.txt?_rsc=WzUDN3am5ctH078F HTTP/1.1" 200 -
[WebServer] ::ffff:127.0.0.1 - - [11/Aug/2026 22:28:33] "GET /licenses/__next._tree.txt?_rsc=WzUDN3am5ctH078F HTTP/1.1" 200 -
[WebServer] ::ffff:127.0.0.1 - - [11/Aug/2026 22:28:33] "GET /privacy/__next._tree.txt?_rsc=WzUDN3am5ctH078F HTTP/1.1" 200 -
[WebServer] ::ffff:127.0.0.1 - - [11/Aug/2026 22:28:33] "GET /privacy/ HTTP/1.1" 304 -
[WebServer] ::ffff:127.0.0.1 - - [11/Aug/2026 22:28:33] "GET /privacy/__next.!KHNpdGUp.privacy.__PAGE__.txt?_rsc=ocBZmg9TAPLo7gTe HTTP/1.1" 200 -
[WebServer] ::ffff:127.0.0.1 - - [11/Aug/2026 22:28:33] "GET /licenses/__next.!KHNpdGUp.licenses.__PAGE__.txt?_rsc=7SYWgT6BwxH925Ea HTTP/1.1" 200 -
[WebServer] ::ffff:127.0.0.1 - - [11/Aug/2026 22:28:33] "GET /__next.!KHNpdGUp.__PAGE__.txt?_rsc=hQ7q-rQ2__RZoLcD HTTP/1.1" 200 -
[WebServer] ::ffff:127.0.0.1 - - [11/Aug/2026 22:28:33] "GET /_next/static/css/a29de9e864b01470.css HTTP/1.1" 304 -
[WebServer] ::ffff:127.0.0.1 - - [11/Aug/2026 22:28:33] "GET /_next/static/chunks/4bd1b696-92152b0f5947070d.js HTTP/1.1" 304 -
[WebServer] ::ffff:127.0.0.1 - - [11/Aug/2026 22:28:33] "GET /_next/static/chunks/webpack-44d8aec3c26a0cdc.js HTTP/1.1" 304 -
[WebServer] ::ffff:127.0.0.1 - - [11/Aug/2026 22:28:33] "GET /_next/static/chunks/794-7dc7a7b8a3a9b53e.js HTTP/1.1" 304 -
[WebServer] ::ffff:127.0.0.1 - - [11/Aug/2026 22:28:33] "GET /_next/static/chunks/main-app-5e802b20e08fcff4.js HTTP/1.1" 304 -
[WebServer] ::ffff:127.0.0.1 - - [11/Aug/2026 22:28:33] "GET /_next/static/chunks/500-b13bb91f5a6311b6.js HTTP/1.1" 304 -
[WebServer] ::ffff:127.0.0.1 - - [11/Aug/2026 22:28:33] "GET /_next/static/chunks/app/(site)/privacy/page-5b5818f4cc5d1943.js HTTP/1.1" 304 -
[WebServer] ::ffff:127.0.0.1 - - [11/Aug/2026 22:28:33] "HEAD / HTTP/1.1" 200 -
[WebServer] ::ffff:127.0.0.1 - - [11/Aug/2026 22:28:33] "HEAD /privacy/ HTTP/1.1" 304 -
[WebServer] ::ffff:127.0.0.1 - - [11/Aug/2026 22:28:33] "HEAD /licenses/ HTTP/1.1" 200 -
[WebServer] ::ffff:127.0.0.1 - - [11/Aug/2026 22:28:33] "GET /__next._tree.txt?_rsc=WzUDN3am5ctH078F HTTP/1.1" 304 -
[WebServer] ::ffff:127.0.0.1 - - [11/Aug/2026 22:28:33] "GET /privacy/__next._tree.txt?_rsc=WzUDN3am5ctH078F HTTP/1.1" 304 -
[WebServer] ::ffff:127.0.0.1 - - [11/Aug/2026 22:28:33] "GET /licenses/__next._tree.txt?_rsc=WzUDN3am5ctH078F HTTP/1.1" 304 -
[WebServer] ::ffff:127.0.0.1 - - [11/Aug/2026 22:28:33] "GET /__next.!KHNpdGUp.__PAGE__.txt?_rsc=hQ7q-rQ2__RZoLcD HTTP/1.1" 200 -
[WebServer] ::ffff:127.0.0.1 - - [11/Aug/2026 22:28:33] "GET /privacy/__next.!KHNpdGUp.privacy.__PAGE__.txt?_rsc=ocBZmg9TAPLo7gTe HTTP/1.1" 200 -
[WebServer] ::ffff:127.0.0.1 - - [11/Aug/2026 22:28:33] "GET /licenses/__next.!KHNpdGUp.licenses.__PAGE__.txt?_rsc=7SYWgT6BwxH925Ea HTTP/1.1" 200 -
  ✓  2 [chromium] › tests/e2e/static-shell.spec.ts:17:3 › Privacy is useful static HTML after direct refresh (261ms)
[WebServer] ::ffff:127.0.0.1 - - [11/Aug/2026 22:28:34] "GET /licenses/ HTTP/1.1" 200 -
[WebServer] ::ffff:127.0.0.1 - - [11/Aug/2026 22:28:34] "GET /_next/static/css/a29de9e864b01470.css HTTP/1.1" 200 -
[WebServer] ::ffff:127.0.0.1 - - [11/Aug/2026 22:28:34] "GET /_next/static/chunks/794-7dc7a7b8a3a9b53e.js HTTP/1.1" 200 -
[WebServer] ::ffff:127.0.0.1 - - [11/Aug/2026 22:28:34] "GET /_next/static/chunks/4bd1b696-92152b0f5947070d.js HTTP/1.1" 200 -
[WebServer] ::ffff:127.0.0.1 - - [11/Aug/2026 22:28:34] "GET /_next/static/chunks/main-app-5e802b20e08fcff4.js HTTP/1.1" 200 -
[WebServer] ::ffff:127.0.0.1 - - [11/Aug/2026 22:28:34] "GET /_next/static/chunks/500-b13bb91f5a6311b6.js HTTP/1.1" 200 -
[WebServer] ::ffff:127.0.0.1 - - [11/Aug/2026 22:28:34] "GET /_next/static/chunks/app/(site)/licenses/page-5b5818f4cc5d1943.js HTTP/1.1" 200 -
[WebServer] ::ffff:127.0.0.1 - - [11/Aug/2026 22:28:34] "GET /_next/static/chunks/webpack-44d8aec3c26a0cdc.js HTTP/1.1" 200 -
[WebServer] ::ffff:127.0.0.1 - - [11/Aug/2026 22:28:34] "HEAD / HTTP/1.1" 200 -
[WebServer] ::ffff:127.0.0.1 - - [11/Aug/2026 22:28:34] "GET /licenses/ HTTP/1.1" 304 -
[WebServer] ::ffff:127.0.0.1 - - [11/Aug/2026 22:28:34] "HEAD /privacy/ HTTP/1.1" 200 -
[WebServer] ::ffff:127.0.0.1 - - [11/Aug/2026 22:28:34] "GET /__next._tree.txt?_rsc=9eoz6ikm-U7ReHkr HTTP/1.1" 200 -
[WebServer] ::ffff:127.0.0.1 - - [11/Aug/2026 22:28:34] "HEAD /privacy/ HTTP/1.1" 200 -
[WebServer] ::ffff:127.0.0.1 - - [11/Aug/2026 22:28:34] "HEAD / HTTP/1.1" 200 -
[WebServer] ::ffff:127.0.0.1 - - [11/Aug/2026 22:28:34] "GET /licenses/__next._tree.txt?_rsc=9eoz6ikm-U7ReHkr HTTP/1.1" 200 -
[WebServer] ::ffff:127.0.0.1 - - [11/Aug/2026 22:28:34] "GET /privacy/__next._tree.txt?_rsc=9eoz6ikm-U7ReHkr HTTP/1.1" 200 -
[WebServer] ::ffff:127.0.0.1 - - [11/Aug/2026 22:28:34] "GET /__next._tree.txt?_rsc=9eoz6ikm-U7ReHkr HTTP/1.1" 200 -
[WebServer] ::ffff:127.0.0.1 - - [11/Aug/2026 22:28:34] "GET /licenses/__next.!KHNpdGUp.licenses.__PAGE__.txt?_rsc=AU40h75za1H9JYO8 HTTP/1.1" 200 -
[WebServer] ::ffff:127.0.0.1 - - [11/Aug/2026 22:28:34] "GET /privacy/__next.!KHNpdGUp.privacy.__PAGE__.txt?_rsc=1bCBt2LVQRUbtAXs HTTP/1.1" 200 -
[WebServer] ::ffff:127.0.0.1 - - [11/Aug/2026 22:28:34] "GET /__next.!KHNpdGUp.__PAGE__.txt?_rsc=d7gZmMaemybopX-n HTTP/1.1" 200 -
  ✓  3 [chromium] › tests/e2e/static-shell.spec.ts:17:3 › Licenses is useful static HTML after direct refresh (162ms)

  3 passed (11.4s)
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

## Appendix H — duplicate-attribute first-wins repair (2026-08-12)

### RED

The fixture has a Privacy `link` whose first `href` is the wrong Home URL and second `href` is the expected Privacy URL, plus a `meta robots` whose first `content` is `index,follow` and second content is `noindex,nofollow`. It exercises the script process, not its source text, and asserts both resulting diagnostics.

Command:

```text
PATH=/private/tmp/node-v24.18.1-darwin-arm64/bin:$PATH npm run test -- --run tests/unit/policy-scripts.test.ts -t 'first duplicate canonical'
```

Exit code: 1

```text

> localdata@0.1.0 test
> vitest run --run tests/unit/policy-scripts.test.ts -t first duplicate canonical


 RUN  v4.1.10 /private/tmp/localdata-phase0-worktree-20260811

 ❯ tests/unit/policy-scripts.test.ts (148 tests | 1 failed | 147 skipped) 63ms
     × uses the first duplicate canonical and robots attributes 62ms

⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯

 FAIL  tests/unit/policy-scripts.test.ts > SEO policy > uses the first duplicate canonical and robots attributes
AssertionError: expected +0 not to be +0 // Object.is equality
 ❯ tests/unit/policy-scripts.test.ts:110:31

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/1]⎯


 Test Files  1 failed (1)
      Tests  1 failed | 147 skipped (148)
   Start at  08:43:26
   Duration  1.19s (transform 58ms, setup 113ms, import 62ms, tests 63ms, environment 829ms)
```

### GREEN

The minimal repair retains the first normalized attribute value when a duplicate name is encountered. The same test now receives the first `href` and first `content`, so it rejects the fixture and verifies both diagnostics.

Command:

```text
PATH=/private/tmp/node-v24.18.1-darwin-arm64/bin:$PATH npm run test -- --run tests/unit/policy-scripts.test.ts -t 'first duplicate canonical'
```

Exit code: 0

```text

> localdata@0.1.0 test
> vitest run --run tests/unit/policy-scripts.test.ts -t first duplicate canonical


 RUN  v4.1.10 /private/tmp/localdata-phase0-worktree-20260811


 Test Files  1 passed (1)
      Tests  1 passed | 147 skipped (148)
   Start at  08:43:47
   Duration  1.00s (transform 69ms, setup 105ms, import 85ms, tests 56ms, environment 630ms)
```

### Full gate ledger after GREEN

All Node commands used `PATH=/private/tmp/node-v24.18.1-darwin-arm64/bin:$PATH`.

| Command | Exit | Result |
| --- | ---: | --- |
| official `--all-direct` | 0 | `Dependency snapshot verified (all approved packages).` |
| `--installed-direct` | 0 | `Dependency snapshot verified (installed Task 1 direct packages).` |
| direct checker and `npm ls eslint --all` | 0 | direct 20 verified; ESLint tree resolved at 9.39.5 |
| `npm run build` | 0 | Webpack static build passed; 5 static pages generated |
| `npm run lint` and `npm run typecheck` | 0 | no diagnostics |
| `npm run test` | 0 | `Tests 148 passed (148)` |
| `npm run check:seo` | 0 | `SEO verified (3 static routes).` |
| `npm run check:licenses` | 0 | lock inventory and both OUT DISTRIBUTION assertions passed |
| `npm run check:assets` | 0 | `Static assets verified (44 files, limit 26214400 bytes).` |
| Chromium E2E | 0 | `3 passed (15.6s)` |
| no-release and future-runtime `rg` scans | 1 | expected empty output |
| native filename scan and `git diff --check` | 0 | empty output |

## Appendix G — final reviewer-axis TDD transcript (2026-08-12)

### RED: optional direct dependency, quoted attribute text, malformed and unclosed comments

Command:

```text
PATH=/private/tmp/node-v24.18.1-darwin-arm64/bin:$PATH npm run test -- --run tests/unit/policy-scripts.test.ts -t 'optional direct|attribute-like|metadata spoofed inside'
```

Exit code: 1

```text

> localdata@0.1.0 test
> vitest run --run tests/unit/policy-scripts.test.ts -t optional direct|attribute-like|metadata spoofed inside


 RUN  v4.1.10 /private/tmp/localdata-phase0-worktree-20260811

 ❯ tests/unit/policy-scripts.test.ts (147 tests | 4 failed | 143 skipped) 177ms
     × rejects an otherwise exact future Task 5 optional direct package 52ms
     × rejects attribute-like metadata embedded in quoted attribute values 43ms
     × rejects metadata spoofed inside a malformed --!> comment terminator 39ms
     × rejects metadata spoofed inside an EOF-unclosed comment 42ms

⎯⎯⎯⎯⎯⎯⎯ Failed Tests 4 ⎯⎯⎯⎯⎯⎯⎯

 FAIL  tests/unit/policy-scripts.test.ts > direct dependency policy > rejects an otherwise exact future Task 5 optional direct package
AssertionError: expected +0 not to be +0 // Object.is equality
 ❯ tests/unit/policy-scripts.test.ts:70:31

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/4]⎯

 FAIL  tests/unit/policy-scripts.test.ts > SEO policy > rejects attribute-like metadata embedded in quoted attribute values
AssertionError: expected +0 not to be +0 // Object.is equality
 ❯ tests/unit/policy-scripts.test.ts:105:40

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[2/4]⎯

 FAIL  tests/unit/policy-scripts.test.ts > SEO policy > rejects metadata spoofed inside a malformed --!> comment terminator
 FAIL  tests/unit/policy-scripts.test.ts > SEO policy > rejects metadata spoofed inside an EOF-unclosed comment
AssertionError: expected +0 not to be +0 // Object.is equality
 ❯ tests/unit/policy-scripts.test.ts:115:40

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[3/4]⎯


 Test Files  1 failed (1)
      Tests  4 failed | 143 skipped (147)
   Start at  08:30:01
   Duration  1.21s (transform 49ms, setup 124ms, import 39ms, tests 177ms, environment 666ms)
```

### GREEN: stateful comment stripping plus tag/attribute tokenization and optional-direct set

Command:

```text
PATH=/private/tmp/node-v24.18.1-darwin-arm64/bin:$PATH npm run test -- --run tests/unit/policy-scripts.test.ts -t 'optional direct|attribute-like|metadata spoofed inside'
```

Exit code: 0

```text

> localdata@0.1.0 test
> vitest run --run tests/unit/policy-scripts.test.ts -t optional direct|attribute-like|metadata spoofed inside


 RUN  v4.1.10 /private/tmp/localdata-phase0-worktree-20260811


 Test Files  1 passed (1)
      Tests  4 passed | 143 skipped (147)
   Start at  08:31:21
   Duration  1.36s (transform 50ms, setup 119ms, import 48ms, tests 175ms, environment 901ms)
```

### Full-gate ledger after GREEN

All Node commands below used `PATH=/private/tmp/node-v24.18.1-darwin-arm64/bin:$PATH` from `/private/tmp/localdata-phase0-worktree-20260811`.

| Command | Exit | Exact terminal result |
| --- | ---: | --- |
| `node scripts/verify-dependency-snapshot.mjs --registry https://registry.npmjs.org --all-direct` | 0 | `Dependency snapshot verified (all approved packages).` |
| `node scripts/verify-dependency-snapshot.mjs --registry https://registry.npmjs.org --installed-direct` | 0 | `Dependency snapshot verified (installed Task 1 direct packages).` |
| `node scripts/check-direct-dependencies.mjs` | 0 | `Direct dependencies verified (20).` |
| `npm ls eslint --all` | 0 | root and all resolved ESLint occurrences are `eslint@9.39.5`; no unmet dependency output |
| `npm run build` | 0 | Next.js 16.3.0 Webpack optimized build compiled, typechecked, generated 5 static pages, and reported `/`, `/_not-found`, `/licenses`, `/privacy` as static |
| `npm run lint` | 0 | no stdout or stderr |
| `npm run typecheck` | 0 | no stdout or stderr |
| `npm run test` | 0 | `Tests 147 passed (147)` |
| `npm run check:seo` | 0 | `SEO verified (3 static routes).` |
| `npm run check:licenses` | 0 | full lock inventory classified with `OUT DISTRIBUTION` results `PASS  no conditional packages, binaries, or runtime markers detected` and `PASS  required exported attribution/notices present` |
| `npm run check:assets` | 0 | `Static assets verified (44 files, limit 26214400 bytes).` |
| `npm run test:e2e -- --project=chromium` | 0 | `3 passed (21.2s)` |
| `rg -n "deploy\|publish\|wrangler\|vercel" .github/workflows/ci.yml` | 1 | no output (the expected no-release result) |
| `rg -n -i "duckdb\|sqlite\|tanstack\|\\.wasm" package.json package-lock.json out` | 1 | no output (the expected absent-future-runtime result) |
| `find out -type f \( -name '*.node' -o -name '*.dylib' -o -name '*.so' -o -name '*.dll' -o -name '*.wasm' \) -print` | 0 | no output |

The first sandbox-only E2E attempt was blocked before browser launch by Python static-server `PermissionError: [Errno 1] Operation not permitted`; the approved local-port rerun then showed the missing Playwright `chromium_headless_shell-1234` executable. The approved `node node_modules/playwright/cli.js install chromium` command installed only Chromium v1234, and the final E2E command above passed. The first sandbox-only all-direct attempt reported `getaddrinfo ENOTFOUND registry.npmjs.org`; the approved official-registry rerun above passed.

## Appendix E — scoped re-review focused RED/GREEN transcript

# Task 1 scoped re-review TDD transcript

Date: 2026-08-11

## R-1 RED — future direct install boundary

Command: PATH=/private/tmp/node-v24.18.1-darwin-arm64/bin:$PATH npm test -- --run tests/unit/policy-scripts.test.ts -t "future Task 5"
Exit code: 1

~~~text
> localdata@0.1.0 test
> vitest run --run tests/unit/policy-scripts.test.ts -t future Task 5

 RUN  v4.1.10 /private/tmp/localdata-phase0-worktree-20260811

 ❯ tests/unit/policy-scripts.test.ts (143 tests | 1 failed | 142 skipped) 53ms
     × rejects an otherwise exact future Task 5 direct package 53ms

⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯

 FAIL  tests/unit/policy-scripts.test.ts > direct dependency policy > rejects an otherwise exact future Task 5 direct package
AssertionError: expected +0 not to be +0 // Object.is equality
 ❯ tests/unit/policy-scripts.test.ts:60:31

 Test Files  1 failed (1)
      Tests  1 failed | 142 skipped (143)
   Start at  22:53:13
   Duration  1.06s (transform 72ms, setup 108ms, import 83ms, tests 53ms, environment 641ms)
~~~

## R-1 GREEN — future direct install boundary

Exit code: 0

~~~text
> localdata@0.1.0 test
> vitest run --run tests/unit/policy-scripts.test.ts -t future Task 5

 RUN  v4.1.10 /private/tmp/localdata-phase0-worktree-20260811

 Test Files  1 passed (1)
      Tests  1 passed | 142 skipped (143)
   Start at  22:54:06
   Duration  998ms (transform 76ms, setup 98ms, import 71ms, tests 50ms, environment 588ms)
~~~

## R-2 RED — data attributes and comments cannot spoof SEO tags

Command: PATH=/private/tmp/node-v24.18.1-darwin-arm64/bin:$PATH npm test -- --run tests/unit/policy-scripts.test.ts -t "data attributes|commented canonical"
Exit code: 1

~~~text
> localdata@0.1.0 test
> vitest run --run tests/unit/policy-scripts.test.ts -t data attributes|commented canonical

 RUN  v4.1.10 /private/tmp/localdata-phase0-worktree-20260811

 ❯ tests/unit/policy-scripts.test.ts (143 tests | 2 failed | 141 skipped) 96ms
     × rejects data attributes that spoof canonical and robots metadata 55ms
     × rejects commented canonical and robots tags 40ms

⎯⎯⎯⎯⎯⎯⎯ Failed Tests 2 ⎯⎯⎯⎯⎯⎯⎯

 FAIL  tests/unit/policy-scripts.test.ts > SEO policy > rejects data attributes that spoof canonical and robots metadata
AssertionError: expected +0 not to be +0 // Object.is equality
 ❯ tests/unit/policy-scripts.test.ts:91:40

 FAIL  tests/unit/policy-scripts.test.ts > SEO policy > rejects commented canonical and robots tags
AssertionError: expected +0 not to be +0 // Object.is equality
 ❯ tests/unit/policy-scripts.test.ts:95:40

 Test Files  1 failed (1)
      Tests  2 failed | 141 skipped (143)
   Start at  22:53:13
   Duration  1.04s (transform 70ms, setup 108ms, import 80ms, tests 96ms, environment 640ms)
~~~

The first implementation rejected data attributes but left the comment fixture false-green because the comment-removal regular expression matched literal backslashes. That intermediate run exited 1 with 1 failed | 1 passed | 141 skipped. The expression was corrected before final GREEN.

## R-2 GREEN — data attributes and comments cannot spoof SEO tags

Exit code: 0

~~~text
> localdata@0.1.0 test
> vitest run --run tests/unit/policy-scripts.test.ts -t data attributes|commented canonical

 RUN  v4.1.10 /private/tmp/localdata-phase0-worktree-20260811

 Test Files  1 passed (1)
      Tests  2 passed | 141 skipped (143)
   Start at  22:54:35
   Duration  871ms (transform 36ms, setup 84ms, import 32ms, tests 86ms, environment 506ms)
~~~

## R-3 RED — universal output marker scanning

Command: PATH=/private/tmp/node-v24.18.1-darwin-arm64/bin:$PATH npm test -- --run tests/unit/policy-scripts.test.ts -t "every license output extension|every static asset extension|generic JavaScript \.node"
Exit code: 1

~~~text
> localdata@0.1.0 test
> vitest run --run tests/unit/policy-scripts.test.ts -t every license output extension|every static asset extension|generic JavaScript \.node

 RUN  v4.1.10 /private/tmp/localdata-phase0-worktree-20260811

 ❯ tests/unit/policy-scripts.test.ts (143 tests | 4 failed | 138 skipped) 197ms
     × rejects embedded runtime marker in every license output extension: loader.mjs 50ms
     × rejects embedded runtime marker in every license output extension: loader 39ms
     × rejects embedded runtime marker in every static asset extension: loader.mjs 38ms
     × rejects embedded runtime marker in every static asset extension: loader 35ms

⎯⎯⎯⎯⎯⎯⎯ Failed Tests 4 ⎯⎯⎯⎯⎯⎯⎯

 FAIL  tests/unit/policy-scripts.test.ts > license policy > rejects embedded runtime marker in every license output extension: loader.mjs
 FAIL  tests/unit/policy-scripts.test.ts > license policy > rejects embedded runtime marker in every license output extension: loader
AssertionError: expected +0 not to be +0 // Object.is equality
 ❯ tests/unit/policy-scripts.test.ts:265:112

 FAIL  tests/unit/policy-scripts.test.ts > static asset policy > rejects embedded runtime marker in every static asset extension: loader.mjs
 FAIL  tests/unit/policy-scripts.test.ts > static asset policy > rejects embedded runtime marker in every static asset extension: loader
AssertionError: expected +0 not to be +0 // Object.is equality
 ❯ tests/unit/policy-scripts.test.ts:310:71

 Test Files  1 failed (1)
      Tests  4 failed | 1 passed | 138 skipped (143)
   Start at  22:53:13
   Duration  1.14s (transform 79ms, setup 108ms, import 89ms, tests 197ms, environment 641ms)
~~~

## R-3 GREEN — universal output marker scanning

Exit code: 0

~~~text
> localdata@0.1.0 test
> vitest run --run tests/unit/policy-scripts.test.ts -t every license output extension|every static asset extension|generic JavaScript \.node

 RUN  v4.1.10 /private/tmp/localdata-phase0-worktree-20260811

 Test Files  1 passed (1)
      Tests  5 passed | 138 skipped (143)
   Start at  22:54:06
   Duration  1.14s (transform 66ms, setup 98ms, import 74ms, tests 206ms, environment 589ms)
~~~


## Appendix F — scoped re-review final gate transcript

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



## Appendix C — complete final license inventory

# Task 1 final license inventory

Date: 2026-08-11
Command: `PATH=/private/tmp/node-v24.18.1-darwin-arm64/bin:$PATH npm run check:licenses`
Exit code: 0

This is the complete stdout captured from the final review-fix license gate. It is engineering evidence only; legal and release review remain unauthorized.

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

## Appendix D — authoritative post-RSC final gate transcript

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
