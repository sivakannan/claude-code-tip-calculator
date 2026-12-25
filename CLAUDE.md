# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

Behavioral guidelines live in `.claude/CLAUDE.md` and also apply; this file covers the project itself.

## Project

Single-page tip calculator (Next.js 16 App Router, React 19, TypeScript, React Hook Form, Zod). It is the source code for a Udemy course, "Claude Code: AI Crash Course for Developers".

## Commands

```bash
npm run dev        # dev server at http://localhost:3000
npm run build      # next build (also type-checks)
npm run lint       # eslint
npm run test:run   # all tests once (`npm test` starts watch mode)

npx tsc --noEmit                                          # type-check only
npx vitest run src/utils/validation.spec.ts               # one test file
npx vitest run src/app/page.spec.tsx -t "normalizes on blur"   # one test by name
```

Vitest does not type-check, and `next build` type-checks spec files too, so passing tests do not guarantee a passing build.

## Architecture

`src/app/page.tsx` is a client component that owns all state: a React Hook Form instance for `bill`, `tip` and `people`, plus `useState` for whether the split section is open. Components under `src/components/` are presentational.

**Form values are strings throughout**, including numeric fields, so partial input such as `''` or `'1.'` can exist while typing. `useTipCalculator` parses them to numbers for the calculations, and `formatCurrency` turns the results into display strings. The schemas in `validation.ts` also parse them, to check limits and clamp, but return strings.

**Validation has two stages**, both in `src/utils/validation.ts` and sharing `LIMITS`:

- `tipFormSchema` runs on each change. It checks only format and maximum, and `useTipField` silently drops a change that fails, so there are no error messages.
- `normalizedTipFormSchema` runs on blur. It clamps to min/max and formats the value. Minimums are enforced only here (e.g. people `1` is allowed while typing, then becomes `2`).

The schemas are applied by `useTipField`, not by a React Hook Form resolver.

**Adding or changing a form field** touches `DEFAULTS` (`src/types/tip-state.ts`), `LIMITS` and both schemas (`validation.ts`), and `page.tsx`. The `min`/`max` props in `page.tsx` are hardcoded separately from `LIMITS`; keep them in sync.

`FieldInput` and `ComputedField` both wrap `Field`, which provides the label and row layout. `FieldInput` derives the input's `id` from its label, so labels must be unique on the page.

## Conventions

- Each component has a kebab-case folder with `name.tsx`, `name.types.ts` (props), `name.module.css` and `name.spec.tsx`. Components are named exports; the `page.tsx` and `layout.tsx` route files use default exports.
- CSS Modules use kebab-case class names, accessed as `styles['field-row']`.
- `page.spec.tsx` finds fields by label text and then walks the DOM structure rendered by `Field`, so changing `Field`'s markup can break those tests.

## Rules in `.claude/rules/`

- `structure.md`: where new and moved files go.
- `tests.md`: unit and end-to-end test conventions (loads when working on test files).
- `performance.md`: rendering, per-keystroke work and bundle size (loads when working on `src/`, `vitest.config.mts` or `package.json`).
