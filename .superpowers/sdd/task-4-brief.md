### Task 4: Attribution and full regression verification

**Files:**
- Modify: `ASSET_CREDITS.md`

**Interfaces:**
- Consumes: source URL from the referenced controller example
- Produces: explicit local-file and original-model attribution

- [ ] **Step 1: Update the model credit**

Identify `public/models/shinchan.glb` as the animated Shinchan model used by the controller example and link `https://sketchfab.com/3d-models/shinchan-104d8e53f1034201bac4a8f0aa999ab8`. Preserve any license wording already recorded in the credits; do not infer a new license from the controller repository's MIT license.

- [ ] **Step 2: Run every repository assertion test**

Run:

```powershell
$tests = rg --files src -g '*.test.mjs'
foreach ($test in $tests) { node --experimental-strip-types $test; if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE } }
```

Expected: exit code 0 with no assertion failures.

- [ ] **Step 3: Run the production build again**

Run: `npm run build`

Expected: exit code 0 and generated `dist` output.

- [ ] **Step 4: Verify the rendered behavior**

Run the Vite app and inspect it at desktop and mobile viewport sizes. Confirm Shinchan plays idle while stationary, walk during normal movement, run while Shift-moving, and jump while airborne. Switch to Cubone and cat and confirm their rendering/movement is unchanged. Confirm the follow camera behaves exactly as before and the console contains no model or animation errors.

- [ ] **Step 5: Commit attribution**

Run: `git add ASSET_CREDITS.md && git commit -m "docs: credit animated Shinchan model"`
