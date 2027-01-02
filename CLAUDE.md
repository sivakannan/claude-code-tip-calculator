# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

Behavioral guidelines live in `.claude/CLAUDE.md` and also apply; this file covers the project itself.

## Project

Single-page tip calculator (Next.js 16 App Router, React 19, TypeScript). It is the source code for a Udemy course, "Claude Code: AI Crash Course for Developers".

## Commands

```bash
npm run dev        # dev server at http://localhost:3000
npm run build      # next build (also type-checks)
npm run lint       # eslint
npm run test:run   # all tests once
npm run check      # every check: types, lint, format, tests, knip, dupes

npx tsc --noEmit                                          # type-check only
npx vitest run src/utils/validation.spec.ts               # one test file
npx vitest run src/app/page.spec.tsx -t "normalizes on blur"   # one test by name
```

Vitest does not type-check, and `next build` type-checks spec files too, so passing tests do not guarantee a passing build.

`.claude/hooks/check-all.sh` runs these checks when Claude finishes a turn: types, lint and format failures block, while tests, knip and dupes only warn. `.githooks/pre-push` runs `npm run check` and blocks the push on any failure. Turn it on once per clone with `git config core.hooksPath .githooks`.

## Architecture

`src/app/page.tsx` is a client component that owns all state: React Hook Form for the form values (`bill`, `tip` and `people`) and `useState` for whether the split section is open. Fields are not registered; the page reads them with `useWatch` and writes them with `setValue`. Components under `src/components/` are presentational.

**Form values are strings throughout**, including numeric fields, so partial input such as `''` or `'1.'` can exist while typing. `useTipCalculator` parses them to numbers for the calculations, and `formatCurrency` turns the results into display strings. The functions in `validation.ts` also parse them, to check limits and clamp, but return strings.

**Validation has two stages**, both in `src/utils/validation.ts` and sharing `LIMITS`:

- `isValidDraft` runs on each change. It checks only format and maximum, using that field's Zod schema in `tipFormSchema`, and `page.tsx` silently drops a change that fails, so there are no error messages.
- `normalizeValue` runs on blur. It clamps to min/max and formats the value. Minimums are enforced only here (e.g. people `1` is allowed while typing, then becomes `2`).

**Adding or changing a form field** touches `DEFAULTS` (`src/types/tip-state.ts`), `LIMITS` and `tipFormSchema` (`validation.ts`), and `page.tsx`. The `min`/`max` props in `page.tsx` are hardcoded separately from `LIMITS`; keep them in sync.

`FieldInput` and `ComputedField` both wrap `Field`, which provides the label and row layout. `FieldInput` derives the input's `id` from its label, so labels must be unique on the page.

## Conventions

- Each component has a kebab-case folder with `name.tsx`, `name.types.ts` (props), `name.module.css` and `name.spec.tsx`. Components are named exports; the `page.tsx` and `layout.tsx` route files use default exports.
- CSS Modules use kebab-case class names, accessed as `styles['field-row']`.
- `page.spec.tsx` finds fields by label text and then walks the DOM structure rendered by `Field`, so changing `Field`'s markup can break those tests.

## Rules in `.claude/rules/`

- `structure.md`: where new and moved files go.
- `tests.md`: unit and end-to-end test conventions (loads when working on test files).
- `performance.md`: rendering, per-keystroke work and bundle size (loads when working on `src/`, `vitest.config.mts` or `package.json`).
- `feature-workflow.md`: the steps for building a feature, or a refactor or dependency change that touches the UI.

## Documentation

- **`docs/`** holds the spec of each feature (`01`-`14`) and `00-architecture.md` with the shared plan (implemenation order and older plans written before the switch to TMDB lists). Read the matching doc before building a feature; it is the spec step 1 of `feature-workflow.md` starts from.

## Commits

Before every commit, use the `committing-with-commitlint` skill.
