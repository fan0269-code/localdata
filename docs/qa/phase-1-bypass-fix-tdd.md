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
