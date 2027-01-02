# React Hook Form and Zod Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Move the calculator form to React Hook Form and Zod without changing how it behaves.

**Architecture:** A module-level Zod schema in `validation.ts` checks each keystroke. `page.tsx` reads values with `useWatch` and writes accepted ones with `setValue`. Components and `useTipCalculator` do not change.

**Tech Stack:** Next.js 16, React 19, React Hook Form 7.94.0, Zod 4.6.7, Vitest, Playwright.

**Spec:** `docs/superpowers/specs/2026-12-27-react-hook-form-zod-design.md`

## Approvals

| Step                   | Name       | Date       | Comments                                                                             |
| ---------------------- | ---------- | ---------- | ------------------------------------------------------------------------------------ |
| 1. Spec                | sivakannan | 2026-12-27 | Option A; stay on `bump-version-0.0.1`; existing tests instead of failing ones first |
| 2. Plan                | sivakannan | 2026-12-27 | Run natively in one session                                                          |
| 3. Unit tests and code | sivakannan | 2026-12-27 | Accepted the +43 KB gzip increase                                                    |
| 4. Browser check       |            |            |                                                                                      |
| 5. End-to-end tests    |            |            |                                                                                      |
| 6. Review              |            |            |                                                                                      |
| Commit                 |            |            |                                                                                      |

## Global Constraints

- Behaviour is unchanged. Existing assertions in `page.spec.tsx` and `validation.spec.ts` are not edited; new tests may be added.
- New dependencies: `react-hook-form` and `zod` only. No `@hookform/resolvers`.
- Schemas and regexes live at module level. Validate only the changed field.
- `src/components/` and `useTipCalculator` are not modified.
- Work on `bump-version-0.0.1`. Nothing is committed until the Commit sign-off.
- Stop for approval after Tasks 2, 3, 4 and 5.
- Run `export PATH="/opt/homebrew/bin:$PATH"` before npm or npx.
- A dev server already runs on port 3000. Do not start or stop one.

## Review Focus

Cases the existing tests miss. Task 1 adds a test for each.

1. Results update while typing, before blur.
2. Typing still works after Reset.
3. Pasting invalid text leaves the previous value.
4. A partial decimal (`1.`) becomes `1.00` on blur.
5. Closing the split section straight after typing `1` person still corrects it to `2`.

## Scenarios

**Calculate a tip**

1. Open the page, enter Bill `100`, then Tip `10`.
   - expect: Tip amount is `10.00` and Total is `110.00`
2. Leave the Bill field.
   - expect: Bill shows `100.00`

**Split the bill**

1. Enter Bill `100` and Tip `10`, open "Are you splitting the bill?", enter `4` people.
   - expect: Tip per person is `2.50` and Total per person is `27.50`
2. Close and reopen the section.
   - expect: Number of people is still `4`

**Reset**

1. Enter Bill `100` and Tip `10`, open the split section, click Reset.
   - expect: Bill is `0.00`, Tip is `0`, and Tip amount and Total are `0.00`
   - expect: Number of people is not visible

**Invalid input** (browser check only)

1. Type `101` in Tip.
   - expect: Tip shows `10`
2. Enter `1` person and leave the field.
   - expect: Number of people shows `2`

## Risks

- **Bundle size grows.** Task 1 measures before, Task 2 after. If the increase looks too large, stop and discuss.
- **Unregistered fields.** `setValue`, `useWatch` and `reset` are used without `register`. The persistence and reset tests cover this.
- **Playwright port.** `playwright.config.ts` defaults to port 5173, but the dev server uses 3000. Run it with `PORT=3000`; the config is not changed.

---

### Task 1: Baseline and safety-net tests

**Files:**

- Modify: `src/app/page.spec.tsx`

- [ ] **Step 1: Measure the baseline bundle**

Run `npm run build`, then sum the gzip size of the scripts the page loads:

```bash
grep -oE '/_next/static/[^"\\]+\.js' .next/server/app/index.html | sort -u |
  while read -r f; do gzip -c ".next${f#/_next}" | wc -c; done |
  awk '{ s += $1 } END { print s " bytes gzip" }'
```

Expected: build succeeds and the total is above 0. Record it in Results.

- [ ] **Step 2: Add the Review Focus tests** in a new `describe('Page – form state')`, using the file's existing helpers

| Test                                  | Actions                                                | Assertion                          |
| ------------------------------------- | ------------------------------------------------------ | ---------------------------------- |
| `updates results before blur`         | Tip `10`, tab; clear Bill, type `100`, no tab          | Tip amount `10.00`, Total `110.00` |
| `accepts input after reset`           | Bill `100`, Reset, clear Bill, type `40`               | Bill `40`, Total `40.00`           |
| `ignores an invalid paste`            | Click Bill, `user.paste('12abc')`                      | Bill `0.00`                        |
| `completes a partial decimal on blur` | Clear Bill, type `1.`, tab                             | Bill `1.00`                        |
| `corrects people when split closes`   | Open split, clear people, type `1`, click toggle twice | Number of people `2`               |

- [ ] **Step 3: Run the tests against the current code**

Run: `npx vitest run src/app/page.spec.tsx src/utils/validation.spec.ts`
Expected: PASS, including the 5 new tests. They describe current behaviour, so a failure means the test is wrong.

### Task 2: Move the form to Zod and React Hook Form

**Files:**

- Modify: `package.json`, `package-lock.json`, `src/utils/validation.ts`, `src/app/page.tsx`, `CLAUDE.md`, `DOCUMENTATION.md`

**Interfaces:**

- Produces: `isValidDraft(name: keyof TipFormValues, value: string): boolean`, `normalizeValue(name: keyof TipFormValues, value: string): string` and `type TipFormValues`, all with the same shapes as today.

- [ ] **Step 1: Install**

Run: `npm install react-hook-form@^7.94.0 zod@^4.6.7`
Expected: both under `dependencies`, no peer dependency errors.

- [ ] **Step 2: Move the draft rules in `validation.ts` to Zod**

- Add an unexported `tipFormSchema = z.object({ bill, tip, people })`. Each field is `z.string().regex(...)` with its current `FORMATS` pattern, plus a `refine` that keeps the current maximum check, `(parseFloat(value) || 0) <= max`.
- Remove `FORMATS`. Keep `LIMITS`, which `normalizeValue` also uses.
- Replace the interface with `export type TipFormValues = z.infer<typeof tipFormSchema>`.
- `isValidDraft` returns `tipFormSchema.shape[name].safeParse(value).success`.
- Leave `normalizeValue` unchanged.

- [ ] **Step 3: Check validation**

Run: `npx vitest run src/utils/validation.spec.ts`
Expected: PASS, spec file unchanged.

- [ ] **Step 4: Move form state in `page.tsx` to React Hook Form**

- `useForm<TipFormValues>({ defaultValues: DEFAULTS })` replaces the values `useState`. `splitOpen` stays in `useState`.
- Read values with `useWatch({ control, name: ['bill', 'tip', 'people'] })`, not `watch`.
- `fieldProps(name)` still returns `value`, `onChange` and `onBlur`. `onChange` calls `setValue` only when `isValidDraft` passes. `onBlur` calls `setValue` with `normalizeValue(name, getValues(name))`.
- `handleReset` calls `reset()` and `setSplitOpen(false)`.

- [ ] **Step 5: Update the docs**

- `CLAUDE.md`, Architecture: form values live in React Hook Form and `splitOpen` in `useState`; `isValidDraft` uses the Zod schema; adding a field touches `DEFAULTS`, `LIMITS`, `tipFormSchema` and `page.tsx`.
- `DOCUMENTATION.md`, Tech Stack: add a "Forms / Validation" row with React Hook Form 7 and Zod 4.

- [ ] **Step 6: Run every check**

Run: `npm run check`
Expected: `All checks green.` If a check fails for a reason that predates this work, report it instead of fixing it.

- [ ] **Step 7: Measure the bundle again** with the commands from Task 1, Step 1

Expected: build succeeds. Record the total and the difference in Results.

- [ ] **Step 8: Stop for the "Unit tests and code" sign-off.** Show the diff, test results and both bundle sizes.

### Task 3: Browser check

- [ ] **Step 1:** With the `playwright-cli` skill, run all four Scenarios on `http://localhost:3000`, using text snapshots.

Expected: every `- expect:` line holds, with no console errors.

- [ ] **Step 2: Stop for the "Browser check" sign-off.** Report what was seen for each line.

### Task 4: End-to-end tests

**Files:**

- Create: `tests/tip-form/calculate-tip.spec.ts`, `tests/tip-form/split-bill.spec.ts`, `tests/tip-form/reset.spec.ts`

- [ ] **Step 1: Write one test per file** for the first three Scenarios, with the `playwright-cli` skill, starting from `tests/seed.spec.ts`

- Find inputs with `getByLabel(..., { exact: true })` and buttons with `getByRole`.
- Computed values have no label, role or test id, so match them with `getByText('110.00', { exact: true })`. After Reset, expect two `0.00` matches.

- [ ] **Step 2: Run them**

Run: `PORT=3000 npx playwright test tests/tip-form`
Expected: 3 passed.

- [ ] **Step 3: Stop for the "End-to-end tests" sign-off.**

### Task 5: Review and commit

- [ ] **Step 1:** Run `/superpowers:requesting-code-review` on the uncommitted diff.
- [ ] **Step 2: Stop for the "Review" sign-off.** The person chooses which findings to fix.
- [ ] **Step 3:** Apply the chosen fixes, then run `npm run check` and `PORT=3000 npm run verify`.

Expected: `All checks green.` and every Playwright test passes.

- [ ] **Step 4: Stop for the "Commit" sign-off** on the final diff, then make one commit: `Move form state and validation to React Hook Form and Zod`.

## Results

| Measure               | Before        | After         | Difference           |
| --------------------- | ------------- | ------------- | -------------------- |
| Page JavaScript, gzip | 177,578 bytes | 220,716 bytes | +43,138 bytes (+24%) |
