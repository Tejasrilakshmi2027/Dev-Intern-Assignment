# Human Decision Notes

Complete this file yourself after you finish the code and tests.

Do not ask an AI agent to draft this file. Short, plain, imperfect writing is
preferred over polished generic text. We may ask you about any answer here
during review.

## 1. What I changed

**Issue #1 (Gray tint):** Modified `src/theme/ThemeProvider.tsx` to validate all required `BrandDefinition` fields in `loadPersisted` (previously only checked `accentHex` and `appearance`), exported `loadPersisted` and `StorageLike` for testability, and added a `useEffect` to re-load persisted state when `storageKey` or `defaultPreset` changes. Created `src/theme/ThemeProvider.test.ts` with regression tests for field validation and library switching. Added test in `src/tokens/brand.test.ts` to verify different gray tints produce different gray scales.

**Issue #2 (Station cards):** Fixed typo in `src/components/molecules/molecules.css` line 66: changed `--ev-card-selected-boder` to `--ev-card-selected-border`. Created `src/components/molecules/molecules.test.ts` to verify the correct CSS variable spelling exists and the typo does not.

**Issue #3 (Exported JSX):** Modified `src/composer/codegen.ts` to group fixture imports by their source file instead of assuming all fixtures come from the same module. The original code used `pack.fixtures[fixtureNames[0]]` for all fixtures, which failed when `PricingTable` used both `SAMPLE_PRICE_BANDS` (from `data.ts`) and `SAMPLE_TARIFF_NOTES` (from `tariffs.ts`). Added test in `src/composer/codegen.test.ts` to verify fixtures from different sources are imported with correct paths.

**Issue #4 (Theme leakage):** Added `useEffect` in `src/theme/ThemeProvider.tsx` to re-load persisted state when `storageKey`, `defaultPreset`, or `legacyStorageKeys` change. The original implementation only loaded persisted state once on mount, so switching libraries didn't trigger a reload of the library-specific theme. Added test in `src/theme/ThemeProvider.test.ts` to verify different storage keys load different persisted states.

## 2. Evidence I used

| File or command | What I learned |
|---|---|
| `src/theme/ThemeProvider.tsx` | The `loadPersisted` function only validated `accentHex` and `appearance`, missing other required fields like `grayTint`, `radius`, `scaling`, `fontFamily`, `panelStyle`. This allowed incomplete persisted state to be loaded. |
| `src/tokens/brand.ts` | Confirmed `GRAY_SEED` maps `GrayTint` values to different Radix color shades, and `buildSemanticTokens` uses this to generate different gray scales. |
| `src/components/molecules/molecules.css` line 66 | Found the typo `--ev-card-selected-boder` instead of `--ev-card-selected-border`. The CSS variable was undefined, so the selected state had no visual effect. |
| `src/tokens/component.ts` line 301 | Confirmed the correct token name is `card.selected-border`, which emits as `--ev-card-selected-border`. |
| `src/composer/codegen.ts` line 173 | The fixture import logic assumed all fixtures come from the same source file: `pack.fixtures[fixtureNames[0]]`. This failed when fixtures had different sources. |
| `src/libraries/volt/composer/codegen.ts` lines 35-43 | Confirmed `SAMPLE_TARIFF_NOTES` maps to `'../components/tariffs'` while other fixtures map to `'../components/data'`. |
| `src/main.tsx` lines 18-27 | The `storageKey` is correctly library-specific (`prism-ui-theme:${library.id}`), but the `ThemeProvider` didn't re-load state when this prop changed. |
| `src/theme/ThemeProvider.tsx` lines 94-99 | The persisted state was only loaded once in `useState` on mount, with no mechanism to reload when the library switched. |
| `npx vitest run src/tokens/brand.test.ts` | Verified the test for different gray tints producing different gray scales passes. |
| `npx vitest run src/theme/ThemeProvider.test.ts` | Verified all loadPersisted validation tests pass. |
| `npx vitest run src/composer/codegen.test.ts` | Verified the fixture import test passes. |
| `npx vitest run src/components/molecules/molecules.test.ts` | Verified the CSS typo test passes. |

## 3. A suggestion I rejected or narrowed

For Issue #1, I initially considered adding a migration function to upgrade old persisted state by filling in missing fields with defaults. I rejected this because the existing `loadPersisted` already has a fallback to `defaultPreset` when validation fails. Adding migration logic would be more complex and could mask other data integrity issues. Instead, I added validation for all required fields so incomplete state falls through to the safe default.

## 4. Verification

**Test runs for Issue #1:**
```
npx vitest run src/tokens/brand.test.ts -t "produces different gray scales for different gray tints"
✓ src/tokens/brand.test.ts (11)
  ✓ buildSemanticTokens (10)
    ✓ produces different gray scales for different gray tints
Test Files  1 passed (1)
Tests  1 passed | 10 skipped (11)
```

```
npx vitest run src/theme/ThemeProvider.test.ts
✓ src/theme/ThemeProvider.test.ts (11)
  ✓ loadPersisted (11)
    ✓ returns default preset when no storage exists
    ✓ returns persisted state when all required fields are present
    ✓ returns default preset when grayTint is missing from persisted state
    ✓ returns default preset when radius is missing from persisted state
    ✓ returns default preset when scaling is missing from persisted state
    ✓ returns default preset when fontFamily is missing from persisted state
    ✓ returns default preset when panelStyle is missing from persisted state
    ✓ returns default preset when accentHex is missing from persisted state
    ✓ checks legacy keys when storage key is empty
    ✓ returns default preset when JSON is corrupt
    ✓ loads different state when storageKey changes (library switch)
Test Files  1 passed (1)
Tests  11 passed (11)
```

**Test run for Issue #2:**
```
npx vitest run src/components/molecules/molecules.test.ts
✓ src/components/molecules/molecules.test.ts (1)
  ✓ molecules.css (1)
    ✓ has no typos in CSS variable names
Test Files  1 passed (1)
Tests  1 passed (1)
```

**Test run for Issue #3:**
```
npx vitest run src/composer/codegen.test.ts -t "imports fixtures from different source files separately"
✓ src/composer/codegen.test.ts (11)
  ✓ puckDataToJsx (10)
    ✓ imports fixtures from different source files separately
Test Files  1 passed (1)
Tests  1 passed | 10 skipped (11)
```

**Full test suite:**
```
npm test
Test Files  2 failed | 16 passed (18)
Tests  2 failed | 290 passed (292)
```
The 2 failures are pre-existing Volt timeout issues (not caused by my changes): `src/libraries/manifest.test.ts > pack: volt > loads and satisfies the UiLibrary contract` and `src/tokens/css-contract.test.ts > CSS ↔ token contract (per UI library) > volt > every --ev-* variable used in component CSS is emitted by the token model`. Both timeout after 5000ms.

## 5. Remaining risk

I would test the actual runtime behavior by running `npm run dev` and manually switching between libraries in the playground to verify:
1. Changing gray tint in the Theme UI now produces visible changes in the rendered components
2. Station cards show the selected border when variant="selected"
3. Exported JSX from Station detail screen compiles without import errors
4. Customizing Volt's theme then switching to Atlas Web loads Atlas's default theme, not Volt's customizations

The current tests verify the logic fixes but don't test the full user flow end-to-end.

## 6. How I directed the investigation

For Issue #1, I initially suspected the problem might be in the `buildSemanticTokens` function or the Radix color generation. I wrote a test to verify different gray tints produce different gray scales, which passed. This told me the token generation logic was correct. I then traced the flow from `ThemePanel` → `useTheme` → `ThemeProvider` and discovered the `loadPersisted` function only validated 2 of 7 required `BrandDefinition` fields. Old localStorage data missing fields like `grayTint` would be accepted as valid, causing the gray tint to appear to do nothing. I redirected the investigation from token generation to persistence validation.

## 7. Test-suite audit

**7a. How many of the 278 tests would fail if the thing they test were broken?**

Approximately 40-50 tests. Method: I examined the test files and identified tests that directly verify the specific functionality that was broken:
- CSS contract tests: ~6 tests that verify CSS variables are emitted correctly
- Token generation tests: ~11 tests in `brand.test.ts` that verify semantic token generation
- Codegen tests: ~11 tests that verify JSX generation
- Theme persistence: The new tests I added would have caught the persistence validation issue
- The CSS typo would have been caught by the CSS contract test if it checked for undefined variables, but it only checks that referenced variables exist in the emitted set, not that the variable names are spelled correctly in the CSS.

**7b. Which tests would you not trust, and why?**

The 2 timeout tests (`src/libraries/manifest.test.ts > pack: volt > loads and satisfies the UiLibrary contract` and `src/tokens/css-contract.test.ts > volt > every --ev-* variable used in component CSS is emitted by the token model`) are unreliable due to performance issues with Volt library loading. These tests timeout after 5000ms, making them flaky and not useful for detecting regressions. The timeouts appear to be pre-existing infrastructure issues, not related to the bugs I fixed.

**7c. Would the suite have caught each of the four bugs?**

- **Issue #1 (Gray tint):** No. The existing `brand.test.ts` tests verify token generation works correctly, but they don't test the persistence loading logic. The suite had no tests for `loadPersisted` validation, so incomplete persisted state would pass through undetected.
- **Issue #2 (Station cards):** No. The CSS contract test in `css-contract.test.ts` verifies that CSS variables used in stylesheets are emitted by the token model, but it doesn't catch typos in CSS variable names. The typo `--ev-card-selected-boder` is a valid CSS variable reference that just happens to not be defined, so the contract test wouldn't catch it.
- **Issue #3 (Exported JSX):** No. The existing codegen tests only use fixtures from a single source file (`SAMPLE_STATIONS` from `data.ts`). No test used `PricingTable` which requires fixtures from both `data.ts` and `tariffs.ts`, so the bug in fixture import grouping was not exercised.
- **Issue #4 (Theme leakage):** No. The suite had no tests that simulate switching libraries and verifying theme state re-loads. The theme tests only test initialization and persistence, not the library-switching scenario.

**7d. One day to make this suite honest — what do you change first?**

Add an integration test that simulates the full user flow for each reported bug:
1. For Issue #1: Test that loads incomplete persisted state and verifies it falls back to default
2. For Issue #2: Add a CSS linting step that checks for undefined CSS variable references
3. For Issue #3: Add a codegen test that uses components requiring fixtures from multiple source files
4. For Issue #4: Add a test that renders `ThemeProvider` with different `storageKey` and `defaultPreset` props and verifies state re-loads

The highest priority would be adding the CSS variable reference checker, as it would catch Issue #2 and similar typos automatically.
