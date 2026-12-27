# Building a feature

For every feature, and every refactor or dependency change that touches the UI, go through the steps below in order. If you think a step doesn't apply, say so and ask before skipping it. Work on `main`; no branches, worktrees or PRs, even when a skill suggests them.

<!-- Every change of app behaviour, however small (a limit, a default, a message), goes through `/openspec-propose` before any edit in `src/`, so `openspec/` never falls behind the code. -->

## Human sign-off

Every step ends with a stop. Show the result, say what comes next, and wait for a person to approve it. Approval covers only that step. Silence, passing tests or an agent's review are not approval. If changes are requested, revise and ask again.

| Step                   | What the person approves                                         |
| ---------------------- | ---------------------------------------------------------------- |
| 1. Spec                | The problem, scope, options and chosen design                    |
| 2. Plan                | Tasks, scenarios, risks and new dependencies, after a discussion |
| 3. Unit tests and code | The failing tests first, then the finished code                  |
| 4. Browser check       | What was seen in the running app                                 |
| 5. End-to-end tests    | The scenarios covered and the results                            |
| 6. Review              | The findings, and which ones to fix                              |
| Commit                 | The final diff                                                   |

Record each approval in the feature's plan file: step, name, date and any comments.

Small fixes, such as a typo or a one-line change, need only approval of the final diff. Features, refactors and dependency changes need every sign-off.

## 1. Spec

Start from the feature's spec, if the project keeps one (CLAUDE.md says where). Note what existing code is reused and what the feature replaces.

Then decide what the request needs:

- **Intent unclear** (vague or garbled request, several readings): ask with `AskUserQuestion` before anything else, as many questions as it takes, with a recommended option first. Never ask what the code or existing patterns already answer.

<!-- - **Intent clear, but a real design choice is open:** run `/openspec-explore`. -->

- **Intent clear, but a real design choice is open:** use `superpowers:brainstorming`.
- **Intent and design both clear:** go straight to step 2.

## 2. Plan

use `superpowers:writing-plans`. List each scenario's user steps with the expected outcome on `- expect:` lines.

<!-- ## 2. Propose

Run `/openspec-propose <name>`. It writes the proposal, specs, design and tasks. List each scenario's user steps with the expected outcome on `- expect:` lines.

Then stop and wait for the author to review the proposal. -->

## 3. Unit tests first

Use `superpowers:test-driven-development`: write the tests, watch them fail with `npm test`, then implement.

## 4. Browser check

With the `playwright-cli` skill, drive the feature on the running dev server and confirm the `- expect:` outcomes.

### Screenshots

Every screenshot stays in the conversation and is re-read on every later turn, so take few and small ones.

- Check behaviour with `playwright-cli snapshot` (text), not screenshots. Search it instead of reading it whole when you look for one thing.
- Take a screenshot only to judge how something looks: layout, colours, spacing.
- Screenshot the element in question (`playwright-cli screenshot e5`), not the whole page. Never use `--hires`.
- Fix the window size before screenshots: `playwright-cli resize 1280 800` for desktop, `playwright-cli open --mobile` for phone.
- One screenshot per state you need to judge. Do not re-take one to confirm a change a snapshot already shows.

## 5. End-to-end tests

Write them for the feature's happy paths only, one per main scenario.

While working, run only the feature's own spec files (`npx playwright test tests/x/y.spec.ts`). Run the whole suite with `npm run verify` once, before the commit.

<!-- While working, run only the feature's own spec files (`npx playwright test tests/x/y.spec.ts`). Run the whole suite with `npm run test:e2e` once, before the commit. -->

## 6. Review

Run `/superpowers:requesting-code-review ` on the diff and apply what it finds.

<!-- ## 7. Improve the harness

Invoke the `improve-harness` skill. -->

## Subagents

Subagents that implement a task run only the unit tests of the files they touch (`npx vitest run <files>`). They do not run `npm run check`; the Stop hook covers that.
