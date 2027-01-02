# React Hook Form and Zod: design

## Goal

Replace the hand-written form state and validation with React Hook Form and Zod in every form. The app has one: the calculator in `src/app/page.tsx` (`bill`, `tip`, `people`).

## Behaviour: unchanged

- A keystroke that breaks the format or exceeds the maximum is dropped.
- On blur, the value is clamped to its limits and formatted. An empty field becomes the minimum.
- Results update on every accepted keystroke.
- The number of people is kept when the split section closes and reopens.
- Reset restores the defaults and closes the split section.

## Out of scope

- Error messages, a submit step, and any visual change.
- Changing `useTipCalculator`, `FieldInput` or the other components.
- Moving `splitOpen` into the form. It is UI state, not a form value.

## Approaches

1. **`useWatch` to read, `setValue` to write (proposed).** The page checks a keystroke with Zod, then calls `setValue`. `FieldInput` keeps its props. Fields are not registered, so focus-on-error and submit validation would need more work if they are ever wanted.
2. **`useController` for each field.** Registers the fields, ready for submit and errors, but needs three hook calls or a wrapper component for features this form does not use.
3. **`register` with `zodResolver`.** The most common setup, but it reports errors after a value is entered instead of dropping the keystroke, so it does not fit the required behaviour.

## Design

**`src/utils/validation.ts`**

- A module-level Zod object schema has one string field per form value. Each checks the existing format regex and the maximum from `LIMITS`.
- `TipFormValues` is inferred from the schema instead of written by hand.
- `isValidDraft(name, value)` keeps its signature and runs only the changed field's schema, `schema.shape[name].safeParse(value).success`.
- `normalizeValue` stays as it is. It corrects a value rather than validating it, and Zod has no built-in clamp.

**`src/app/page.tsx`**

- `useForm` with `defaultValues: DEFAULTS` replaces the `useState` for values.
- `useWatch` reads the three values. The React Hook Form docs advise it over `watch` for React Compiler compatibility.
- `onChange` calls `setValue` only if `isValidDraft` passes. `onBlur` calls `setValue` with the normalized value.
- Reset calls the form's `reset()` and closes the split section.

**Dependencies:** `react-hook-form` (7.94.0) and `zod` (4.6.7), the current versions. `@hookform/resolvers` is left out: it connects Zod to React Hook Form's own validation and errors, which this form does not use.

**Documentation:** update the form state and validation parts of `CLAUDE.md`, and `DOCUMENTATION.md` where it describes them.

## Success criteria

- `page.spec.tsx` and `validation.spec.ts` pass with their existing assertions unchanged.
- `npm run check` and `npm run build` pass.
- The gzip size of the page's JavaScript is reported before and after.
- End-to-end tests cover calculating a tip, splitting the bill and resetting.

## Risks

- **Bundle size:** two libraries replace about 30 lines. If the increase is too large, Zod Mini is a possible follow-up.
- **No failing test first:** behaviour does not change, so the existing tests already pass. They act as the safety net, run before and after the change.

## Branch

Work stays on `bump-version-0.0.1`. The workflow says `main`, but `main` still holds the old Vite app, 13 commits behind.
