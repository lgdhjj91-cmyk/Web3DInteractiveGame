# Admin Editor Convenience Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add session-scoped Admin login, safe placed-object reset/copy/delete controls, numbered duplicate labels, reliable decimal fields, and correct default-town-object classification.

**Architecture:** Keep authored layout overrides in `adminLayoutStore` and placed objects in `editorStore`. Add pure helpers for session authentication, object origin/reset, and copy naming so Node tests can exercise behavior without mounting React. The Admin panel composes both stores and keeps only temporary input drafts and reset baselines locally.

**Tech Stack:** React 19, TypeScript 5.8, Zustand 5, Vite 8, Node assert tests.

## Global Constraints

- Admin password is configured only through `VITE_ADMIN_PASSWORD`.
- Successful access lasts only for the current browser session.
- Raw passwords are never written to browser storage.
- Existing user changes in `src/data/defaultBuildLayout.ts` must be preserved.
- Build-mode copy keeps its coin cost; Admin copy is free.
- Duplicate labels use positive integer suffixes instead of repeated `Copy`.

---

### Task 1: Environment Password and Session Unlock

**Files:**
- Modify: `.gitignore`
- Create: `.env.example`
- Modify: `src/store/adminLayoutStore.ts`
- Test: `src/store/adminLayoutStore.test.mjs`

**Interfaces:**
- Produces: `createAdminSessionMarker(password: string): string`, `isAdminSessionUnlocked(storage, password): boolean`, and store `unlock(password)` behavior using `import.meta.env.VITE_ADMIN_PASSWORD`.

- [ ] **Step 1: Write the failing tests** asserting correct/wrong configured-password checks, marker persistence, marker invalidation after password change, and absence of raw password storage.
- [ ] **Step 2: Run test to verify it fails** with `node --experimental-strip-types src/store/adminLayoutStore.test.mjs`; expect missing session helper exports.
- [ ] **Step 3: Implement the minimal authentication helpers and store initialization**, remove in-game password mutation, and add `.env` conventions.
- [ ] **Step 4: Run the focused test** with the same command; expect exit code 0.
- [ ] **Step 5: Commit** `git add .gitignore .env.example src/store/adminLayoutStore.ts src/store/adminLayoutStore.test.mjs && git commit -m "feat: remember admin access for browser session"`.

### Task 2: Placed Object Origins, Reset, and Numbered Copies

**Files:**
- Modify: `src/data/defaultBuildLayout.ts`
- Modify: `src/editor/editorLayoutDefaults.ts`
- Modify: `src/editor/editorOperations.ts`
- Modify: `src/editor/editorStore.ts`
- Test: `src/data/defaultBuildLayout.test.mjs`
- Test: `src/editor/editorOperations.test.mjs`
- Test: `src/editor/editorStore.test.mjs`

**Interfaces:**
- Produces: `isDefaultEditorObjectId(id: string): boolean`, `getDefaultEditorObject(id: string)`, `normalizeDuplicateLabels(objects)`, store `resetObject(id, fallback)`, and `duplicateSelectedObject(options?: { free?: boolean })`.

- [ ] **Step 1: Write failing tests** for stable default-ID classification, baked default reset lookup, legacy `Copy` normalization, next-number selection, and free Admin duplication.
- [ ] **Step 2: Run focused tests** with `node --experimental-strip-types src/data/defaultBuildLayout.test.mjs`, `node --experimental-strip-types src/editor/editorOperations.test.mjs`, and `node --experimental-strip-types src/editor/editorStore.test.mjs`; expect new assertions to fail.
- [ ] **Step 3: Implement pure origin and naming helpers**, preserving transforms currently edited by the user and changing only legacy labels.
- [ ] **Step 4: Implement store reset and free-copy paths**, increment persistence version, and migrate legacy labels without changing Build-mode charging.
- [ ] **Step 5: Re-run all three focused tests**; expect exit code 0 from each.
- [ ] **Step 6: Commit** `git add src/data/defaultBuildLayout.ts src/editor/editorLayoutDefaults.ts src/editor/editorOperations.ts src/editor/editorStore.ts src/data/defaultBuildLayout.test.mjs src/editor/editorOperations.test.mjs src/editor/editorStore.test.mjs && git commit -m "feat: add safe admin object operations"`.

### Task 3: Admin Panel Controls and Decimal Inputs

**Files:**
- Modify: `src/components/ui/AdminLayoutPanel.tsx`
- Modify: `src/components/ui/adminLayoutAssets.test.mjs`
- Modify: `src/styles.css`

**Interfaces:**
- Consumes: session unlock state and placed-object helpers from Tasks 1-2.
- Produces: grouped Town/default picker, filtered User-placed picker, reset baseline, Copy/Delete controls, and draft-based `NumberField`.

- [ ] **Step 1: Write failing UI contract assertions** for no password creation UI, grouped default assets, filtered user assets, Reset/Copy/Delete actions, free duplication, confirmation, and number draft commit handlers.
- [ ] **Step 2: Run test to verify it fails** with `node --experimental-strip-types src/components/ui/adminLayoutAssets.test.mjs`; expect missing UI contracts.
- [ ] **Step 3: Implement panel behavior**, capturing a cloned user-object baseline on selection, using baked transforms for defaults, and resetting invalid numeric drafts on blur.
- [ ] **Step 4: Add compact action-row styles** consistent with the existing Admin panel.
- [ ] **Step 5: Re-run the UI test**; expect exit code 0.
- [ ] **Step 6: Commit** `git add src/components/ui/AdminLayoutPanel.tsx src/components/ui/adminLayoutAssets.test.mjs src/styles.css && git commit -m "feat: improve admin asset editing controls"`.

### Task 4: Full Verification

**Files:**
- Verify all modified files.

**Interfaces:**
- Consumes: completed Tasks 1-3.
- Produces: verified test and production-build evidence.

- [ ] **Step 1: Run every Node test** with PowerShell: `Get-ChildItem -Recurse -Filter *.test.mjs | ForEach-Object { node --experimental-strip-types $_.FullName; if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE } }`; expect exit code 0.
- [ ] **Step 2: Run the production build** with `npm run build`; expect TypeScript and Vite exit code 0.
- [ ] **Step 3: Review `git diff HEAD^` and `git status --short`** to verify the user’s pre-existing layout changes remain and no generated files are included.
