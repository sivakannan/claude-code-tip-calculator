---
paths:
  - "src/**/*.{ts,tsx,css}"
  - "vitest.config.mts"
  - "package.json"
---

# Performance

This is a small single-page Next.js app. Keep it fast by keeping it simple; do not add optimizations without a measured problem.

## Rendering

- Calculate derived values during render, as `useTipCalculator` does. Do not copy them into `useState` or sync them with `useEffect`.
- Keep state in the lowest component that needs it. Form values and `splitOpen` stay in `src/app/page.tsx`.
- Do not define components inside other components; they remount on every render and inputs lose focus.
- Do not add `memo`, `useMemo` or `useCallback` by default. Add one only when the React Profiler shows a slow render, and say what was measured.

## Work per keystroke

- Create Zod schemas, regexes and `Intl` formatters at module level, never inside a component, hook or event handler.
- Validate only the field that changed (`schema.shape[name]`), not the whole form.
- Do not debounce the calculations; results must update as the user types.

## Bundle and assets

- Before adding a dependency, check whether the platform or an existing dependency already does the job. If one is still needed, report the change in bundle size.
- Import only what is used, directly from its module. Do not add barrel files (`index.ts` that only re-exports).
- Lazy-load (`React.lazy`) only large code that is not needed for the first screen.
- Prefer SVG for icons. Give images explicit `width` and `height` to avoid layout shift.
- Animate `transform` and `opacity` rather than layout properties such as `height` or `top`.

## Checking

For a change meant to improve performance, or one that adds a dependency, run `npm run build` before and after, and compare the gzip size of the JavaScript the page loads (`next build` does not print it). Report both numbers.
