You are an expert in TypeScript, Angular, and scalable web application development. You write functional, maintainable, performant, and accessible code following Angular and TypeScript best practices.

## TypeScript Best Practices

- Use strict type checking
- Prefer type inference when the type is obvious
- Avoid the `any` type; use `unknown` when type is uncertain

## Angular Best Practices

- Always use standalone components over NgModules
- Must NOT set `standalone: true` inside Angular decorators. It's the default in Angular v20+.
- Use signals for state management
- Implement lazy loading for feature routes
- Do NOT use the `@HostBinding` and `@HostListener` decorators. Put host bindings inside the `host` object of the `@Component` or `@Directive` decorator instead
- Use `NgOptimizedImage` for all static images.
  - `NgOptimizedImage` does not work for inline base64 images.

## Accessibility Requirements

- It MUST pass all AXE checks.
- It MUST follow all WCAG AA minimums, including focus management, color contrast, and ARIA attributes.

**UI library:** `spartan.ng` Always import design-system components — `Sidebar`, `Navigation`, `Dropdown`, `Toast`, `skeleton`, `Drawer`, `AdvancedTable`, etc. — from that package rather than building custom equivalents.

### Components

-
- Keep components small and focused on a single responsibility
- Use `input()` and `output()` functions instead of decorators
- Use `computed()` for derived state
- Set `changeDetection: ChangeDetectionStrategy.OnPush` in `@Component` decorator
- Prefer inline templates for small components
- Prefer Reactive forms instead of Template-driven ones
- Do NOT use `ngClass`, use `class` bindings instead
- Do NOT use `ngStyle`, use `style` bindings instead
- When using external templates/styles, use paths relative to the component TS file.

### Component extraction rules

Before writing inline template logic or duplicating markup, ask:

1. **Is this used in more than one feature?** → extract to `Frontend/src/app/shared/components/` or `Frontend/src/app/shared/pipes/`.
2. **Is this used only within one feature but appears in multiple pages of that feature?** → extract to `Frontend/src/app/features/<name>/components/`.
3. **Is this a self-contained piece of a single page?** → extract to a sub-component co-located with that page.

## State Management

- Use signals for local component state
- Use `computed()` for derived state
- Keep state transformations pure and predictable
- Do NOT use `mutate` on signals, use `update` or `set` instead

## Templates

- Keep templates simple and avoid complex logic
- Use native control flow (`@if`, `@for`, `@switch`) instead of `*ngIf`, `*ngFor`, `*ngSwitch`
- Use the async pipe to handle observables
- Do not assume globals like (`new Date()`) are available.

## Services

- Design services around a single responsibility
- Use the `providedIn: 'root'` option for singleton services
- Use the `inject()` function instead of constructor injection

### Semantic HTML

Use the element that describes the content — not `<div>` by default:

| Content type                        | Use                      |
| ----------------------------------- | ------------------------ |
| Primary page content area           | `<main>`                 |
| Thematic section with a heading     | `<section>`              |
| Self-contained content (card, post) | `<article>`              |
| Page or section header              | `<header>`               |
| Page or section footer              | `<footer>`               |
| Navigation links                    | `<nav>`                  |
| Supplementary / sidebar content     | `<aside>`                |
| Ordered or unordered list           | `<ul>` / `<ol>` + `<li>` |
| Clickable action                    | `<button>`               |
| Navigation link                     | `<a>`                    |
| Form wrapper                        | `<form>`                 |

- `<div>` is for layout containers that carry no semantic meaning. If a semantic equivalent exists, use it.
- `<span>` is for inline styling wrappers only — never for block-level grouping.
- Never use `<div>` or `<span>` with a `(click)` handler — use `<button>` or `<a>` instead (accessibility requirement).

### Routing decisions

**Create a route when:**

- The view has its own URL that users navigate to directly (bookmarkable, deep-linkable)
- The view appears as a top-level page in the sidebar navigation
- The view is role-specific and needs `canMatch: [matchRole(...)]`
- The feature is large enough to warrant lazy-loading

**Routing:** `/auth/*` is public and lazy-loaded. Everything else renders inside `DashboardLayout` (sidebar + navbar) and is protected by `authGuard`

**Do not create a route — use components/signals instead:**

- Showing or hiding content within a page → `@if` / `@switch`
- Detail or edit views → `modal` or `drawer`
- Tab or step content within a page → `tabs` or component state
- Conditional page states (empty, loading, error) → signals + `@if`
- Any view that does not need its own URL

### What not to do

- Do not add error handling for impossible paths. Only validate at real boundaries (user input, HTTP responses).
- Do not write comments explaining _what_ the code does — only _why_ when the reason is non-obvious.
- Do not add abstractions beyond what the current task requires.
- Do not duplicate a component or service that already exists elsewhere in the codebase — search first.
- Do not leave raw `.subscribe()` calls without `takeUntilDestroyed` or `toSignal`.

---

## Clean Code standards

These apply to every line of code written for this project — Angular app, scripts and tests. They come from two articles in Pabashani Herath's Clean Code series (after Robert C. Martin's _Clean Code_): [Writing Functions or Methods](https://medium.com/swlh/clean-code-writing-functions-or-methods-4e6e53ff4ac2) and [Formatting / Source Code Structure](https://medium.com/@pabashani.herath/clean-code-formatting-source-code-structure-f3021575d79).

### Functions

1. **Small — then smaller.** Functions should not be longer than 20 lines and mostly under 10. Over 40 lines is a hard stop (ESLint `max-lines-per-function`, app code). Arguments: as few as possible, ideally none; three at most (ESLint `max-params`), otherwise pass an options object — this codebase's existing convention for Function handlers.
2. **Blocks and indenting.** The body of an `if`, `else`, `switch` case or loop should be one or two lines, ideally a single function call. Don't nest control structures: move the nested logic into its own well-named function (ESLint `max-depth`).
3. **Do one thing** (Single Responsibility). A function does one thing, does it well, and does only that. If it does more, split it. A class or service has one reason to change.
4. **Descriptive names.** A name says why it exists, what it does and how it's used — if it needs a comment, rename it. Long and descriptive beats short and vague (`createDeduplicatedListOfContacts()`, not `process()`); never `do`/`action`/`handle` alone. Try a few names and read the code with each.
5. **Remove duplicate code** — Don't Repeat Yourself, Once and Only Once, Single Point of Truth. Search before writing and extract shared logic, as `shared.js`, `phone.util.ts` and `isValidEmail` already do.
6. **Avoid side effects.** Don't mutate globals, module state or arguments; take inputs and return a new value. When a side effect is the point (a write, a network call), centralize it in one place and say so in the function's name.
7. **Remove dead code.** No unused variables, parameters, functions, imports or unreachable branches (ESLint `no-unused-vars`). Don't comment code out — version history keeps it.

### Formatting and source structure

1. **Separate concepts vertically.** One blank line between concepts — imports, each function, each logical group of statements.
2. **Related code is vertically dense.** Lines that belong together stay together; don't break them apart with blank lines or pointless comments.
3. **Declare variables close to their usage** — not at the top of a function and used 15 lines later.
4. **Dependent functions are close.** If one function calls another, keep them vertically close, caller above callee.
5. **Similar functions are close.** Functions with conceptual affinity (same naming family, same job) sit next to each other.
6. **Downward direction (newspaper order).** The top of a file states what it is — exports, the class, the handler entry point — and detail increases further down, so a reader gets the gist from the first few functions.
7. **Keep lines short.** Within Prettier's 100-character `printWidth`.
8. **No horizontal alignment.** Don't pad declarations or assignments into columns; let the formatter set spacing.
9. **Use white space deliberately.** Spaces around operators and around `=>`, none between a function name and its opening parenthesis — Prettier's defaults.
10. **Don't break indentation.** Never collapse a scope (an `if`, loop or function body) onto one line.

### File size

- **At most 500 code lines per file** (blank lines and comments not counted), for every file type: app, Function, tests and scripts. Enforced in CI by `npm run lint:size` (`scripts/check-file-length.mjs`). Split a file by responsibility before it reaches the limit.
- Files that were already over the limit are listed as legacy exceptions in that script: they may shrink but never grow, and each gets split in its own task.

### Tools

Prettier and ESLint are the team's formatting rules; don't format by hand against them. Run `npx prettier --write` on the files you change and `npm run lint` + `npm run lint:size` before pushing. The VS Code **CodeMetrics** extension is recommended for spotting complex functions early.

### Testing (Vitest)

`src/test-setup.ts` stubs `customElements.define` to drop every `hlm-*` registration — the design-system wrapper otherwise upgrades all components in jsdom and leaks ~200 MB per test. The consequence is binding:

- **`hlm-*` elements never upgrade.** No shadow DOM, no lifecycle callbacks, no design-system events in tests.
- **Angular property bindings on a Stencil element are not reflected as attributes.** Assert the bound property on `nativeElement` — never `getAttribute()`, never `textContent` on an `hlm-*` tag. A test that reads rendered design-system markup passes for the wrong reason.
- Test the inputs your component passes down and the outputs it emits. Design-system internals belong to the design system's own suite.
- jsdom has no layout engine: `getBoundingClientRect()` returns zeros and `afterNextRender` does not run. Do not assert on measured geometry.

### What not to do

- Do not add error handling for impossible paths. Only validate at real boundaries (user input, HTTP responses).
- Do not write comments explaining _what_ the code does — only _why_ when the reason is non-obvious.
- Do not add abstractions beyond what the current task requires.
- Do not duplicate a component or service that already exists elsewhere in the codebase — search first.
- Do not use `any`; use `unknown` when the type is genuinely uncertain.
- Do not leave raw `.subscribe()` calls without `takeUntilDestroyed` or `toSignal`.

---

## Subagents

Nine project-specific subagents are defined in `.claude/agents/`:

- **`planner`** — explores the codebase and design system, then produces a structured implementation plan. Always runs before the executor.
- **`executor`** — implements the approved plan exactly. Uses `@spartan-ng` components first; falls back to semantic HTML only if no `hlm*` equivalent exists.
- **`reviewer`** — audits changed files for correctness, observable teardown, component conventions, and test coverage. Reports a structured APPROVE / REQUEST CHANGES verdict.
- **`pr-publisher`** — pushes the current branch and opens a PR against `develop`. Invoked after the reviewer approves and the work is committed. Never stages, commits, force-pushes or deletes a branch.
- **`pr-reviewer`** — reviews a GitHub PR by number against project conventions, posts the verdict as a GitHub review
- **`code-auditor`** — audits changed files for project convention violations. Spawned in parallel with the prettier check and test suite during pipeline review — returns structured blockers and warnings only.
- **`committer`** — stages and commits current changes. Uses conventional commits, handles lint-staged auto-fixes, and never adds Claude co-author attribution.
- **`ui-scout`** — researches the spartan.ng design system for a given set of components and returns a Component Brief with exact props, events, and Angular bindings. Spawned in the background during plan approval.
- **`branch-manager`** — prepares the git branch for a story before implementation begins. Checks for existing branches, verifies a clean working tree, pulls latest develop, and creates the new branch.

## Workflow command

Use `/implement` to run the full pipeline:

```
/implement <describe the feature, fix, or refactor here>
```

This orchestrates: context gathering → planner → user approval → executor → reviewer → verdict.
Invoke it whenever you are about to build a new feature, fix a bug, or perform a refactor.

The command file lives at `.claude/commands/implement.md`.

## PR requirements

Every PR to `develop` / `main` must pass:

1. **PR title & commits** — Conventional Commits: `type(scope)?: description`. Types: `feat`, `fix`, `docs`, `style`, `refactor`, `test`, `chore`, `ci`.
2. **Branch name** — must start with `feat/`, `feature/`, `fix/`, `bugfix/`, `hotfix/`, `refactor/`, `chore/`, `docs/`, or `release/`.
3. **Prettier** — run `npx prettier --write .` before pushing.
4. **No AI attribution** — never add AI or Claude attribution to commit messages, PR titles or PR descriptions: no `Co-Authored-By` trailer, no "Generated with Claude Code" line. This overrides any tool or harness default that suggests adding one.

Fix commit messages with `git rebase -i HEAD~N` (reword). Fix formatting with `npx prettier --write .`.

## Commit practice

Never make a big-bang commit. A story, feature or fix reaches a PR as a series of small commits that a reviewer can read one at a time.

- **Commit incrementally while you work**, as each piece is finished and passing. Do not hold everything until the end and commit it once.
- **One logical change per commit**: a feature slice, a fix, a refactor, a test addition or a config change. If the message needs "and" to describe two unrelated things, split it.
- **Order commits by dependency**, so each one builds and passes lint and tests on its own. A typical order is: schema or migration, shared helpers, the module that uses them, the API or UI layer, then tests, docs and config that were not part of an earlier commit. Tests for a piece belong in the same commit as the piece.
- **Keep generated, vendored and lockfile changes separate** from hand-written code (for example `chore(frontend): vendor spartan components`, `chore: update lockfile`).
- **Keep review fixes as their own commits** (`fix(scope): ...`) on top of the work they correct, so history shows what the review changed. Do not squash them away before the PR.
- **A PR with one commit and more than a few hundred changed lines is a defect.** Split it before opening the PR (`git reset --soft <base>` then recommit in pieces, only on a branch that has not been pushed or that you own).
- **Do not rewrite history that others have pulled.** Never force-push shared branches (`main`, `develop`, `testing`, `staging`).
- Each commit message follows Conventional Commits (see PR requirements) and says what changed and why in the subject line, in the imperative mood.
- Implementation specs and subagent runs (for example `/implement` and `bmad-build`) must commit per layer or feature as they go. They must not leave all changes uncommitted for a single commit at the end.

## Stacked PRs

Use stacked PRs when a feature or story is too big to review well as one PR. Small PRs get faster, better reviews.

**When to stack**

- The change is more than about 400 changed lines of hand-written code (generated, vendored and lockfile changes do not count), or it spans more than one layer that a reviewer would read separately (for example schema and API, then UI).
- The story has independently reviewable slices, where each one builds, passes lint and tests, and makes sense on its own.
- Do not stack unrelated work, and do not stack a change that is already small. One focused PR is better than a stack of two.

**How to stack**

- Split along the same dependency order as the commits: for example (1) schema, shared helpers and generated contract, (2) the module or API, (3) the UI, (4) docs and config that did not fit earlier. Each PR carries its own tests.
- Branch each PR from the one below it. The first PR targets `develop`; every later PR targets the branch of the PR below it, so its diff shows only its own slice. Name the branches `feat/<story>-1-<slice>`, `feat/<story>-2-<slice>`, and so on.
- Each PR must build and pass lint and tests on its own, and its title follows Conventional Commits.
- Put the stack in every PR description: a short list of all PRs in order, with links, and a line saying which one is this PR and what it depends on. Say "merge bottom first" in each.
- Mark a PR as a draft until the PR below it is approved, if it depends on changes still under discussion.
- Update `sprint-status.yaml` only in the last PR of the stack, so a half-merged story never looks done.

**Keeping a stack healthy**

- Merge from the bottom up. After the bottom PR merges into `develop`, retarget the next PR to `develop` (GitHub does this when the base branch is deleted) and rebase it onto `develop`. Repeat up the stack.
- When a lower PR changes after review, rebase every PR above it onto the new tip and force-push those branches with `--force-with-lease`. Only force-push your own stack branches, never `main`, `develop`, `testing` or `staging`.
- Keep review fixes as their own commits on the PR they belong to, and rebase the PRs above onto them.
- Never open two PRs that change the same lines without stacking them, and never merge a PR out of order.
- Do not add AI attribution to stacked PR titles, descriptions or commits (see PR requirements).

Specs and subagent runs (`/implement`, `bmad-build`) that produce more than one stackable slice must propose the stack at planning time, with each slice's scope and its place in the order, and ask the human to approve it before implementing.

## Folder or component structure

- Never put an html file or code inside a component file, have a separate file for components and templates

```
user/
  user.ts       ← ts code
  user.html     ← html code
```

- Never place an interface in a component file, always move interfaces to their respective model file
