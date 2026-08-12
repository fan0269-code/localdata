# Phase 2 UI review

Date: 2026-08-12 (Asia/Shanghai)

Branch: `codex/localdata-mvp`

Task base: `edef3851c267a55337b9bdeeb1fa8793f0e5dc70`

Browser: Google Chrome for Testing `151.0.7922.34` (Playwright Chromium project, macOS arm64)

Static Home build hash (SHA-256 of `out/index.html`): `877516da6eae9fa067d417153c4b5cb3f53a4913bb3179a31053db4a2e252cf9`

## Direction and boundary

The Home page uses one quiet, token-based visual system: warm neutral surfaces, dark green trust accents, high-contrast controls, rounded panels, and a restrained monospace layer for formats and planned routes. Page order is navigation; hero and browser file chooser; formats/limits; popular workflows; three local-boundary steps; grouped directory preview; privacy/trust links; footer.

This is presentation only. The directory marks every supplied static route `Planned`. Choosing a file reports exactly `Data engine is not available in this phase`. There is no data read, fabricated row, navigation to an engine, upload, backend, persistence, telemetry, Wasm file, or Wasm request.

The controller authorized one narrow truthfulness exception to the original modify list: only the first Privacy-page paragraph was updated because Task 1's `no file chooser` wording became stale. It now states that the native chooser is a presentation/interaction entry point and selection does not read, process, save, or transmit file contents. Metadata, route, and all remaining privacy promises are unchanged.

## Screenshot evidence

Screenshots were created only after deterministic Home E2E assertions passed. They are full-page Chromium snapshots and were visually inspected for clipping, overlap, hierarchy, and horizontal overflow.

| Viewport | Evidence path | SHA-256 | Inspection |
| --- | --- | --- | --- |
| 1440×900 | `tests/e2e/home-accessibility.spec.ts-snapshots/home-1440x900-chromium-darwin.png` | `4f5b80ee1bbbd9dedc1a07a6f19c4138c9a05c909fba32c5658b126c7463068e` | PASS — complete desktop composition, no clipping/overlap |
| 1024×768 | `tests/e2e/home-accessibility.spec.ts-snapshots/home-1024x768-chromium-darwin.png` | `ed0cd127427c5538f402e4b618147304f1fcf1d39a218805a9d2313a6dbc442d` | PASS — two-column hero and full directory remain readable |
| 390×844 | `tests/e2e/home-accessibility.spec.ts-snapshots/home-390x844-chromium-darwin.png` | `be4abd3ec226ee9418eef130993e7ceb93a039191101c094f51d8ab78ddc2d50` | PASS — single-column title, chooser, then verification details; no clipped text or horizontal overflow |

Creation command:

```text
PLAYWRIGHT_BROWSERS_PATH=/private/tmp/localdata-playwright npm run test:e2e -- tests/e2e/home-accessibility.spec.ts --project=chromium --update-snapshots
Result: PASS — 8 passed after the Hero DOM-order fix.
```

## Accessibility and manual review checklist

Automated results are supporting evidence, not a replacement for assistive-technology review.

| Check | Result | Evidence / limitation |
| --- | --- | --- |
| Keyboard only | PASS | Chromium Tab reaches the visible Choose button; Enter and Space each open the real browser file chooser, accept a file, keep the selected basename visible, and announce the phase diagnostic. Task 1 skip-link E2E also passes. |
| Visible focus | PASS | The focused chooser exposes the global 3px focus outline; screenshot styling hook and computed browser style are asserted. |
| 200% zoom | PASS | Chromium at 1024×768 with document zoom 2 keeps chooser and final trust section visible and has no horizontal overflow. |
| Text contrast | PASS | Axe reports zero serious/critical violations at all three viewports, including color-contrast; visual screenshot inspection found no low-contrast body/control text. This does not replace later human approval of the visual direction. |
| Reduced motion | PASS | With `prefers-reduced-motion: reduce`, browser-computed button transition is `0s` and animation is `none`; global scrolling and nonessential animation are reduced. |
| Touch targets | PASS | Mobile Chromium inspection found no visible link or button below 24×24 CSS px; primary chooser has a 48px minimum height. |
| macOS VoiceOver file input/status | BLOCKED | This headless execution environment cannot provide reliable VoiceOver speech/rotor output. Semantics are covered by real file input, named button, polite status, assertive text+icon errors, and browser tests; a human macOS VoiceOver pass remains required before approval. |
| Mobile overflow | PASS | 390×844 DOM overflow assertion passes and the full-page screenshot was visually inspected; no clipped error/control or horizontal overflow. |

## Automated evidence summary

- Dropzone TDD RED: missing `components/workspace/FileDropzone`, exit 1.
- Dropzone GREEN: 1 file, 10 tests passed before review; 11 tests passed after adding and closing the review regressions.
- UI states TDD RED: missing `components/site/FormatBadge`, exit 1.
- UI states GREEN: 1 file, 7 tests passed before review; 8 tests passed after adding and closing the review policy regression.
- Home E2E RED: finished composition absent; section/file chooser/trust assertions failed.
- Home deterministic GREEN: 7 tests passed.
- Review closure: all 5 Important findings have dedicated RED evidence and pass focused validation (2 files, 19 tests).
- Full unit suite: 3 files, 167 tests passed.
- Focused Privacy truthfulness TDD RED: stale `no file chooser` text; GREEN after the authorized single-paragraph fix.
- Hero DOM-order TDD RED: expected `title → subtitle → file-selection → privacy badge → formats/limits`, but current DOM placed the badge and formats before file selection; GREEN after the grid-area-preserving reorder.
- Full Chromium E2E after the Hero fix: 11 tests passed.
- `lint`, `typecheck`, static build, asset gate, and SEO gate: PASS.
- `find out -type f -iname '*.wasm' -print`: no output.

## Approval gate

The UI is ready for controller review. Task 3 must not start until explicit human approval of this direction. The VoiceOver row remains a concrete blocked manual item for that review.
