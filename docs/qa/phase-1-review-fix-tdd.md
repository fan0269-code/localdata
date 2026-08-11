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
