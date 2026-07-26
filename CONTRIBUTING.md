# Contributing Guide

> Companion to [ARCHITECTURE.md](ARCHITECTURE.md) (structure & naming) and [PRD.md](PRD.md) (product scope). This document covers **how work gets done day to day**: coding standards, commit/branch conventions, clean code principles, scalability guidelines, and documentation standards. Read this before opening your first PR.

---

## 1. Coding Standards

- **No semicolons, single quotes, 2-space indentation** — matches every file already in `backend/src` and `frontend/src`. Don't mix styles within the same file.
- **ES Modules only** (`import`/`export`) — both `package.json` files set `"type": "module"`. Never use `require()`.
- **One export focus per file.** A file named `formatDate.js` exports date helpers, nothing else. If you need an unrelated helper, it gets its own file.
- **Functions do one thing.** If a function needs a comment to explain "and then it also...", split it.
- **Explicit over clever.** Prefer a readable `if/else` over a dense one-liner ternary chain. Optimize for the next reader, not for fewest characters.
- **Run the linter before committing**: `npm run lint` inside `frontend/`. Fix warnings — don't silence them with inline disables unless you leave a comment explaining why.

**Common beginner mistakes to avoid:**
- Calling `axios` directly inside a component instead of going through `src/services/*.js`.
- Hard-coding a URL, color, or magic number instead of using `constants/`.
- Putting business logic in a controller (backend) or a page component (frontend) instead of a `service`/`hook`.
- Committing `.env` — it's git-ignored on purpose; only `.env.example` is committed.

---

## 2. Git Commit Message Conventions

This project follows **[Conventional Commits](https://www.conventionalcommits.org/)**:

```
<type>(<optional scope>): <short summary>

<optional longer body>
```

| Type | When to use |
|---|---|
| `feat` | A new feature (`feat(contacts): add contact search`) |
| `fix` | A bug fix (`fix(auth): correct token expiry check`) |
| `chore` | Tooling, config, dependencies — no source behavior change |
| `refactor` | Code restructuring with no behavior change |
| `docs` | Documentation only |
| `style` | Formatting only (no logic change) |
| `test` | Adding/updating tests |

**Why:** a scannable history (`git log --oneline`) tells you what changed and why without opening every diff, and enables automatic changelog generation later.

**Beginner mistakes:** vague messages like `"update"` or `"fix stuff"`; bundling unrelated changes (a config tweak + a feature) into one commit — split them instead.

---

## 3. Branch Naming Conventions

```
feature/<short-description>   e.g. feature/contact-crud
fix/<short-description>       e.g. fix/jwt-refresh-bug
chore/<short-description>     e.g. chore/update-dependencies
```

- `main` is always deployable — never commit directly to it; work happens on a branch, merged via PR (even solo, this is a self-review checkpoint).
- Keep branches short-lived and scoped to one feature/fix — a branch that touches five unrelated things is hard to review and hard to revert.

---

## 4. Clean Code Principles (applied to this project)

1. **Separation of concerns** — routes → controllers → services → models (backend); pages → components → services (frontend). No layer skips another (a controller never writes a raw Mongoose query — that belongs in a service).
2. **DRY, but not prematurely** — extract a helper/component on the *second* repetition, not the first. Three similar lines is fine; three duplicated 20-line blocks is not.
3. **Meaningful names** — `getContactById`, not `getData`. A good name makes a comment unnecessary.
4. **Small functions/components** — if a component's JSX is scrolling past one screen, it's doing too much; split it.
5. **Fail fast, fail loud** — see `backend/src/config/env.js`: missing required config throws immediately at startup instead of failing mysteriously later.
6. **No dead code** — delete unused files/exports instead of commenting them out "just in case." Git history is the safety net, not commented-out blocks.

---

## 5. Keeping the Project Scalable

- **Vertical slices over one giant folder** — once a domain (Contacts, Deals) grows, its components/hooks/services can move into `src/features/<domain>/` (already reserved in [ARCHITECTURE.md](ARCHITECTURE.md#21-frontend-folder-structure)) instead of scattering across shared folders.
- **API versioning from day one** — all backend routes are mounted under `/api/v1/...` so a future breaking change ships as `/api/v2/...` alongside it, not as an in-place rewrite.
- **Services own business logic, not controllers** — keeps logic reusable outside HTTP (scripts, cron jobs, tests) as the app grows.
- **Environment-driven config** — nothing environment-specific (URLs, secrets, limits) is hard-coded; it all flows through `.env` → `config/env.js` (backend) or `constants/config.js` (frontend), so scaling from local → staging → production is a config change, not a code change.
- **Centralized cross-cutting concerns** — one axios instance, one error middleware, one toast system. Adding a new feature never means re-inventing error handling or auth headers.
- **Don't add abstractions for hypothetical needs** — e.g., no Redux until Context API actually causes a measurable problem (see [ARCHITECTURE.md §9](ARCHITECTURE.md#9-state-management)).

---

## 6. Documentation Standards

- **PRD.md** — product scope and requirements. Update when *what* the product does changes.
- **ARCHITECTURE.md** — system structure, naming conventions, API/DB shape. Update when *how the system is organized* changes (new folder pattern, new architectural decision).
- **CONTRIBUTING.md** (this file) — team workflow and standards. Update when *how we work* changes.
- **Code comments** — only for the *why*, never the *what*. If a comment explains what the next line does, delete the comment and rename the variable/function instead. Reserve comments for non-obvious constraints (e.g., "must run last — see error.middleware.js").
- **`.env.example`** — must always list every variable `.env` needs, with a placeholder value, kept in sync whenever a new variable is introduced.
- **README.md** (per package) — setup/run instructions only. If a new script or env requirement is added to `package.json`, reflect it here.

---

## 7. Pull Request Checklist

Before opening a PR (or merging into `main`):

- [ ] Branch follows naming convention (§3)
- [ ] Commits follow Conventional Commits (§2)
- [ ] `npm run lint` passes (frontend)
- [ ] No `.env`, secrets, or `node_modules` committed
- [ ] New env vars added to the relevant `.env.example`
- [ ] No dead/commented-out code left behind
