# Phase 1 — Project Architecture & Foundation

> Companion document to [PRD.md](PRD.md). This covers **architecture, structure, and standards only** — no business logic, no components, no APIs are implemented here. Every developer (including future-you) should read this before writing the first line of Phase 2 code.

---

## 1. Overall System Architecture

### 1.1 High-Level Architecture Diagram (text form)

```
                              ┌───────────────────────────┐
                              │        USER BROWSER        │
                              └──────────────┬─────────────┘
                                             │ HTTPS
                                             ▼
                        ┌────────────────────────────────────┐
                        │     FRONTEND — React.js (Vercel)     │
                        │  - React Router DOM (pages/routes)   │
                        │  - Tailwind CSS (UI)                 │
                        │  - Axios/Fetch (API client layer)    │
                        │  - Recharts (dashboard charts)       │
                        │  - JWT stored (httpOnly cookie /     │
                        │    memory + refresh strategy)        │
                        └──────────────┬───────────────────────┘
                                       │ REST API calls
                                       │ (JSON over HTTPS, /api/v1/...)
                                       ▼
                        ┌────────────────────────────────────┐
                        │   BACKEND — Node.js + Express        │
                        │           (Render)                   │
                        │  - Route layer                       │
                        │  - Controller layer                  │
                        │  - Middleware (auth, validation,     │
                        │    error handling, rate limiting)    │
                        │  - Service layer (business logic)    │
                        │  - Model layer (Mongoose schemas)    │
                        └───────┬───────────────┬───────────────┘
                                │               │
                     Mongoose   │               │  Cloudinary SDK
                     (MongoDB   │               │  (file upload/
                     driver)    │               │   fetch URLs)
                                ▼               ▼
                  ┌───────────────────┐   ┌───────────────────────┐
                  │  MongoDB Atlas     │   │  Cloudinary            │
                  │  (Cloud Database)  │   │  (File/Image Storage)  │
                  └───────────────────┘   └───────────────────────┘
```

### 1.2 How the pieces communicate

- **Frontend ↔ Backend**: The React app never talks to MongoDB or Cloudinary directly. It only calls the Express REST API (`https://api.yourcrm.com/api/v1/...`) using JSON over HTTPS. This is the golden rule of the architecture: **the browser only knows about the backend API, nothing else.**
- **Backend ↔ Database**: Express uses Mongoose (an ODM) to talk to MongoDB Atlas over a secure connection string (`MONGODB_URI`). All reads/writes go through Mongoose models — never raw queries scattered in controllers.
- **Backend ↔ Cloudinary**: When a user uploads a file (e.g., a contact's avatar or attachment), the browser sends the file to the Express backend, which forwards it to Cloudinary using the Cloudinary SDK/API. Cloudinary returns a permanent URL, and only that **URL** (not the file itself) is stored in MongoDB.
- **Authentication flow**: Login/Register hits `/api/v1/auth`. Backend verifies credentials with bcrypt, issues a JWT, and returns it to the frontend. The frontend attaches this JWT (as `Authorization: Bearer <token>`) on every subsequent protected API request. Backend middleware verifies the JWT before letting the request reach a controller.
- **Deployment communication**: Vercel (frontend) and Render (backend) are two independently deployed services. They communicate purely over the public internet via HTTPS REST calls — this is why **CORS** must be explicitly configured on the backend to allow the Vercel domain.

### 1.3 Why this architecture (in plain terms)

This is a classic **3-tier architecture**:
1. **Presentation tier** — React frontend (what the user sees/interacts with)
2. **Application tier** — Express backend (business rules, security, orchestration)
3. **Data tier** — MongoDB Atlas + Cloudinary (persistent storage)

Each tier is independently deployable, independently scalable, and replaceable without rewriting the others — this is what makes it "enterprise-grade" instead of a monolith.

---

## 2. Project Folder Structure

Two separate repositories/folders are recommended (or a monorepo with two top-level folders): `frontend/` and `backend/`. Keeping them separate (even in one repo) mirrors how they're deployed independently.

### 2.1 Frontend Folder Structure

```
frontend/
├── public/                    # Static assets served as-is (favicon, robots.txt)
├── src/
│   ├── assets/                 # Images, icons, fonts, static SVGs bundled by the build
│   ├── components/             # Reusable, "dumb" UI building blocks
│   │   ├── common/              # Truly generic: Button, Modal, Input, Loader, Table
│   │   └── layout/               # Structural: Sidebar, Navbar, PageWrapper, ProtectedLayout
│   ├── pages/                  # Route-level "smart" components (one per page/route)
│   │   ├── auth/                 # Login, Register, ForgotPassword pages
│   │   ├── dashboard/
│   │   ├── contacts/
│   │   ├── companies/
│   │   ├── deals/
│   │   ├── tasks/
│   │   └── settings/
│   ├── features/               # (Optional, scales better) feature-sliced modules —
│   │                            # each folder groups its own components/hooks/api for
│   │                            # that domain (contacts/, deals/, tasks/...)
│   ├── routes/                 # React Router route definitions & route guards
│   │   ├── AppRoutes.jsx
│   │   └── ProtectedRoute.jsx
│   ├── services/ (a.k.a. api/) # All Axios/fetch calls to the backend, grouped by resource
│   │   ├── axiosInstance.js     # Base Axios config (baseURL, interceptors, JWT header)
│   │   ├── authService.js
│   │   ├── contactService.js
│   │   ├── dealService.js
│   │   └── ...
│   ├── hooks/                  # Custom reusable React hooks (useAuth, useDebounce, useFetch)
│   ├── context/                # React Context providers (AuthContext, ThemeContext)
│   ├── store/                  # (If Redux is later adopted) slices/store config
│   ├── utils/                  # Pure helper functions (formatDate, currencyFormatter)
│   ├── constants/               # Static values: roles, pipeline stages, status enums, routes
│   ├── validations/             # Form/input validation schemas (e.g., Yup/Zod schemas)
│   ├── styles/                  # Tailwind config extensions, global.css
│   ├── App.jsx
│   └── main.jsx
├── .env                        # Local environment variables (never committed)
├── .env.example                 # Template of required env vars (committed)
├── tailwind.config.js
├── vite.config.js               # (or CRA config)
└── package.json
```

**Explanation of every folder:**

| Folder | Purpose |
|---|---|
| `public/` | Files served exactly as-is, no processing (favicon, static manifest). |
| `assets/` | Build-time assets — images/icons imported inside components. |
| `components/common/` | Generic UI pieces with **zero business knowledge** — a `Button` doesn't know what a "Deal" is. |
| `components/layout/` | Structural shell components used across pages (Sidebar, Topbar). |
| `pages/` | One component per route. These compose `components/` and call `services/`. |
| `features/` | Optional but recommended once the app grows — co-locates everything related to one domain (e.g. all "Deals" logic) instead of scattering it across `components/`, `hooks/`, `services/`. |
| `routes/` | Central place defining URL → page mapping, and which routes require login. |
| `services/` | **Only** place allowed to make HTTP requests. Pages/components call these, never `axios` directly. |
| `hooks/` | Reusable stateful logic extracted out of components (e.g. `useContacts()`). |
| `context/` | Global state shared across the tree without prop-drilling (e.g. logged-in user). |
| `store/` | Reserved for Redux if/when the app's state needs outgrow Context API. |
| `utils/` | Pure, stateless helper functions — no React, no side effects. |
| `constants/` | Hard-coded values used app-wide (enum-like data), avoids "magic strings." |
| `validations/` | Client-side form validation schemas, kept separate from UI code. |
| `styles/` | Tailwind customization and any truly global CSS. |

### 2.2 Backend Folder Structure

```
backend/
├── src/
│   ├── config/                 # Configuration & third-party service setup
│   │   ├── db.js                 # MongoDB connection logic
│   │   ├── cloudinary.js          # Cloudinary SDK setup
│   │   └── env.js                 # Centralized env var loading/validation
│   ├── models/                 # Mongoose schemas (one file per collection)
│   │   ├── User.model.js
│   │   ├── Contact.model.js
│   │   ├── Company.model.js
│   │   ├── Deal.model.js
│   │   ├── Task.model.js
│   │   ├── Activity.model.js
│   │   ├── Note.model.js
│   │   └── Tag.model.js
│   ├── controllers/            # Request handlers — receive req/res, call services
│   │   ├── auth.controller.js
│   │   ├── contact.controller.js
│   │   ├── deal.controller.js
│   │   └── ...
│   ├── services/               # Business logic, DB operations, orchestration
│   │   ├── auth.service.js
│   │   ├── contact.service.js
│   │   └── ...
│   ├── routes/                 # Express routers — map URL + method → controller
│   │   ├── v1/
│   │   │   ├── auth.routes.js
│   │   │   ├── contact.routes.js
│   │   │   ├── deal.routes.js
│   │   │   └── index.js          # Combines all v1 routes
│   │   └── index.js
│   ├── middlewares/            # Cross-cutting request logic
│   │   ├── auth.middleware.js     # JWT verification
│   │   ├── role.middleware.js     # RBAC checks
│   │   ├── error.middleware.js    # Centralized error handler
│   │   ├── validate.middleware.js # Runs validation schemas
│   │   ├── rateLimiter.middleware.js
│   │   └── upload.middleware.js   # Multer config for file uploads
│   ├── validations/            # Request payload validation schemas (Joi/Zod)
│   │   ├── auth.validation.js
│   │   └── contact.validation.js
│   ├── utils/                  # Pure helper functions
│   │   ├── generateToken.js
│   │   ├── asyncHandler.js
│   │   └── apiResponse.js
│   ├── constants/               # Enums & fixed values (roles, pipeline stages, error codes)
│   ├── app.js                   # Express app setup (middlewares, routes mounted)
│   └── server.js                # Entry point — starts the HTTP server
├── .env
├── .env.example
└── package.json
```

**Explanation of every folder:**

| Folder | Purpose |
|---|---|
| `config/` | Anything that configures a third-party connection or reads environment setup once, at startup. |
| `models/` | Defines the **shape** of data and DB-level rules (required fields, refs, indexes). No business logic here. |
| `controllers/` | Thin layer: parses `req`, calls the right `service`, sends `res`. No direct DB queries here. |
| `services/` | The "brains" — actual business logic and database operations live here. Reusable outside HTTP context (e.g., from a script or cron job). |
| `routes/` | Pure routing — declares which controller handles which endpoint. `v1/` enables future API versioning without breaking old clients. |
| `middlewares/` | Functions that run *before* a controller: authentication, authorization, validation, logging, error catching. |
| `validations/` | Schema definitions describing what a valid request body looks like, used by `validate.middleware.js`. |
| `utils/` | Small, pure, reusable functions with no framework dependency. |
| `constants/` | Centralized fixed values so nothing is hard-coded inline (e.g., `ROLES.ADMIN`). |
| `app.js` vs `server.js` | `app.js` builds the Express app (good for testing); `server.js` actually starts listening — separating them makes automated testing easier later. |

---

## 3. Naming Conventions

| Item | Convention | Example |
|---|---|---|
| **React Components** | PascalCase, file name = component name | `ContactCard.jsx`, `DealTable.jsx` |
| **Pages** | PascalCase, suffixed with `Page` (optional but clear) | `ContactsPage.jsx`, `LoginPage.jsx` |
| **Frontend API service files** | camelCase, suffixed `Service` | `contactService.js`, `authService.js` |
| **Backend API endpoints (URLs)** | lowercase, plural nouns, kebab-case if multi-word | `/api/v1/contacts`, `/api/v1/sales-pipeline` |
| **Frontend Routes (paths)** | lowercase, kebab-case | `/forgot-password`, `/deals/:id` |
| **Mongoose Models** | PascalCase singular, file suffixed `.model.js` | `Contact.model.js` exports `Contact` |
| **Controllers** | camelCase file suffixed `.controller.js`, functions verbNoun | `contact.controller.js` → `createContact`, `getContactById` |
| **Services (backend)** | camelCase file suffixed `.service.js` | `contact.service.js` → `createContactService()` |
| **Utilities** | camelCase, descriptive verb-based names | `formatCurrency.js`, `generateToken.js` |
| **Constants** | UPPER_SNAKE_CASE for values, camelCase file name | `constants/roles.js` → `export const ADMIN = "admin"` |
| **Custom Hooks** | camelCase prefixed `use` | `useAuth.js`, `useDebounce.js` |
| **Folders** | lowercase, kebab-case if multi-word | `sales-pipeline/`, `common/` |
| **Environment variables** | UPPER_SNAKE_CASE | `MONGODB_URI`, `JWT_SECRET` |
| **Database fields** | camelCase | `firstName`, `dealValue`, `createdAt` |

**Why this matters:** consistent naming lets any developer predict where to find something without searching — e.g., "the delete-contact logic" is obviously in `contact.service.js`, exposed via `contact.controller.js`, wired in `contact.routes.js`.

---

## 4. Code Organization Rules

| Concern | Where it goes | Rule |
|---|---|---|
| **API calls (frontend)** | `src/services/*.js` | Components/pages never call `axios`/`fetch` directly — always through a service function. Keeps HTTP concerns out of UI code. |
| **Reusable UI components** | `src/components/common/` (generic) or `src/features/<domain>/components/` (domain-specific) | If a component could be reused in a totally different app, it belongs in `common/`. If it's tied to "Deals" logic, it belongs with that feature. |
| **Custom hooks (frontend)** | `src/hooks/` (shared) or inside a `features/<domain>/hooks/` folder (domain-specific) | Extract any `useState`/`useEffect` combo reused in 2+ places into a hook. |
| **Validation** | Frontend: `src/validations/`. Backend: `src/validations/`, enforced via `validate.middleware.js` | Validation schemas are defined once and reused — never validate ad hoc inline inside a controller or submit handler. |
| **Helper/utility functions** | `src/utils/` (both frontend & backend) | Pure functions only — no side effects, no framework imports. If it touches the DB or HTTP, it's not a "util," it belongs in `services/`. |
| **Business logic (backend)** | `src/services/` | Controllers must stay thin. If a controller has `if/else` business rules or direct Mongoose queries beyond a single call, move it to a service. |
| **Cross-cutting concerns (auth, logging, error handling)** | `src/middlewares/` | Anything that needs to run on multiple/all routes. |
| **Global frontend state** | `src/context/` (or `src/store/` if Redux is introduced) | Only truly global data (current user, theme) — not page-local state. |

---

## 5. Environment Variables

### Frontend (`frontend/.env`)

| Variable | Purpose |
|---|---|
| `VITE_API_BASE_URL` | Base URL of the backend API (e.g., `https://crm-api.onrender.com/api/v1`). Lets the same code point to local backend in dev and deployed backend in production. |
| `VITE_CLOUDINARY_CLOUD_NAME` | *(Only if uploading directly from the browser via an unsigned preset)* — identifies which Cloudinary account to upload to. |
| `VITE_APP_NAME` | Display name of the app used in UI (title, branding) — avoids hard-coding brand text. |

### Backend (`backend/.env`)

| Variable | Purpose |
|---|---|
| `PORT` | Port the Express server listens on locally (Render assigns its own in production). |
| `NODE_ENV` | `development` / `production` — toggles things like verbose error messages, logging, and CORS strictness. |
| `MONGODB_URI` | Full MongoDB Atlas connection string (includes username/password/cluster) — how the backend connects to the database. |
| `JWT_SECRET` | Secret key used to sign and verify JWT tokens. Must be long, random, and never exposed. |
| `JWT_EXPIRES_IN` | How long an access token stays valid (e.g., `15m`, `7d`). |
| `JWT_REFRESH_SECRET` | Separate secret for signing refresh tokens (if refresh-token flow is used). |
| `JWT_REFRESH_EXPIRES_IN` | Expiry duration for refresh tokens. |
| `BCRYPT_SALT_ROUNDS` | Number of salt rounds bcrypt uses when hashing passwords (controls hash strength vs. speed). |
| `CLOUDINARY_CLOUD_NAME` | Identifies your Cloudinary account for server-side uploads. |
| `CLOUDINARY_API_KEY` | Cloudinary API authentication key. |
| `CLOUDINARY_API_SECRET` | Cloudinary API authentication secret (server-side only, never sent to frontend). |
| `CLIENT_URL` | The deployed frontend's URL (e.g., `https://crm.vercel.app`) — used to configure CORS allow-list. |
| `RATE_LIMIT_WINDOW_MS` | Time window for rate-limiting middleware (e.g., `900000` for 15 min). |
| `RATE_LIMIT_MAX_REQUESTS` | Max requests allowed per IP within the rate-limit window. |

> **Rule:** every variable above must also appear (with a placeholder/dummy value) in a committed `.env.example` file so new developers know exactly what to configure — the real `.env` is always in `.gitignore`.

---

## 6. Database Planning

### 6.1 Collections Required (from PRD's modules)

1. **Users** — system accounts (Admin, Sales Manager, Sales Executive)
2. **Contacts** — individual people (leads/customers)
3. **Companies** — organizations a contact may belong to
4. **Deals** — sales opportunities tied to a contact/company, moving through the pipeline
5. **Tasks** — calls, meetings, follow-ups with due dates
6. **Activities** — timeline/history log (status changes, calls, meetings)
7. **Notes** — free-text notes attached to contacts/companies/deals
8. **Tags** — labels that can be attached to contacts/companies/deals for filtering

### 6.2 Relationships Between Collections (conceptual, no schema yet)

- **User → Contacts/Companies/Deals/Tasks**: One-to-many. A User (owner) creates and owns many Contacts, Deals, Tasks. Each of those records references the owning `User`.
- **Company → Contacts**: One-to-many. A Company can have multiple linked Contacts; a Contact optionally belongs to one Company.
- **Contact → Deals**: One-to-many. A Contact can have multiple Deals associated with them.
- **Company → Deals**: One-to-many (optional/derived). A Deal may reference a Company directly, or indirectly through its Contact.
- **Deal → Tasks**: One-to-many. Follow-ups/calls/meetings are usually tied to a specific Deal (or Contact).
- **Deal/Contact/Company → Activities**: One-to-many, polymorphic. An Activity entry references *what kind* of record it relates to (Contact, Company, or Deal) and its ID — this is what powers the "Customer Timeline."
- **Deal/Contact/Company → Notes**: One-to-many, polymorphic. Same idea — a Note can be attached to any of these entity types.
- **Contact/Company/Deal → Tags**: Many-to-many. A Tag can be applied to many records, and a record can have many Tags.
- **Deal → Sales Pipeline Stage**: Not a separate collection — the pipeline stage (New, Qualified, Contacted, Meeting Scheduled, Proposal Sent, Negotiation, Won, Lost) is a **status field** on the Deal itself, not its own collection.

This relationship map is what will directly inform schema design (`ref` fields, embedding vs. referencing decisions) in Phase 2 — but that implementation is intentionally deferred.

---

## 7. API Structure

### 7.1 REST Architecture Principles

- Resource-based URLs (nouns, not verbs): `/contacts`, not `/getContacts`.
- HTTP methods express intent: `GET` (read), `POST` (create), `PUT/PATCH` (update), `DELETE` (remove).
- Stateless: every request carries its own auth (JWT) — the server holds no session.
- JSON request/response bodies throughout.

### 7.2 API Versioning

All routes are prefixed with a version segment so future breaking changes don't break existing clients:

```
/api/v1/auth
/api/v1/users
/api/v1/contacts
/api/v1/companies
/api/v1/deals
/api/v1/pipeline
/api/v1/tasks
/api/v1/activities
/api/v1/notes
/api/v1/tags
/api/v1/reports
/api/v1/dashboard
```

If breaking changes are ever needed, a `/api/v2/...` namespace is introduced alongside `v1` rather than modifying it in place.

### 7.3 Example Resource Endpoint Shape (structure only, not implemented)

```
GET    /api/v1/contacts          → list contacts (supports query params: page, limit, search, filter)
GET    /api/v1/contacts/:id      → get one contact
POST   /api/v1/contacts          → create contact
PUT    /api/v1/contacts/:id      → update contact
DELETE /api/v1/contacts/:id      → delete contact
```

This same shape repeats consistently across all resources — predictability is the point.

---

## 8. Routing Structure

### 8.1 Frontend Routes (React Router)

```
/login
/register
/forgot-password

/                       → redirects to /dashboard (protected)
/dashboard              (protected)
/contacts               (protected)
/contacts/:id           (protected)
/companies              (protected)
/companies/:id          (protected)
/deals                  (protected)
/deals/:id              (protected)
/pipeline                (protected)
/tasks                  (protected)
/reports                 (protected)
/settings                (protected)
/users                   (protected, admin-only)
```

### 8.2 Backend Routes

Mirrors the API structure in section 7.2 — each resource gets its own Express router file mounted under `/api/v1`.

### 8.3 Protected Routes — how they work

- **Frontend**: A `ProtectedRoute` wrapper component checks whether a valid JWT/auth state exists (via `AuthContext`). If not authenticated, it redirects to `/login`. Route-level role checks (e.g., only Admin can see `/users`) are layered on top of this same wrapper.
- **Backend**: `auth.middleware.js` verifies the JWT on every protected route before the request reaches the controller. A separate `role.middleware.js` checks the decoded user's role for endpoints restricted to Admin/Sales Manager (e.g., User Management). Public routes (`/auth/login`, `/auth/register`) skip this middleware entirely.

This is a **defense-in-depth** approach: the frontend hides UI you shouldn't see, but the backend is the real gatekeeper — it must never trust the frontend alone.

---

## 9. State Management

**Recommendation: React Context API (+ local component state), not Redux — for now.**

**Why:**
- The CRM's global state needs are modest at this stage: current authenticated user, role/permissions, maybe theme. Context API handles this cleanly with zero extra dependencies.
- Most CRM data (contacts, deals, tasks) is **server state**, not client state — it's fetched, cached, and mutated via API calls. This is better handled by a data-fetching pattern (or later, a library like React Query/TanStack Query) than by Redux, which is designed for complex *client-side* state.
- Redux adds boilerplate (actions, reducers, store wiring) that isn't justified until the app has deeply nested, frequently-cross-cutting client state or complex undo/redo-style interactions — a CRM typically doesn't.
- **Escape hatch:** if the app grows to the point where Context causes unnecessary re-renders across many unrelated components, or client-side state truly becomes complex, migrating to Redux Toolkit later is a contained, well-understood refactor — the `store/` folder placeholder in the frontend structure already anticipates this.

---

## 10. Error Handling Strategy

### 10.1 Backend Error Handling

- All controllers are wrapped in an `asyncHandler` utility that catches rejected promises and forwards errors to Express's error-handling middleware (avoids repetitive try/catch in every controller).
- A single centralized `error.middleware.js` sits at the end of the middleware chain, formats every error consistently, and sends the response — no controller manually shapes an error response.
- Custom error classes (e.g., `NotFoundError`, `ValidationError`, `UnauthorizedError`) are thrown from services/controllers with an appropriate HTTP status code attached.

### 10.2 Frontend Error Handling

- A shared Axios instance (`axiosInstance.js`) has a response interceptor that catches API errors globally — e.g., automatically redirecting to `/login` on a `401`.
- Page/feature-level components catch and display errors locally (toast notifications, inline form errors) using the standardized error shape the backend always returns.
- A top-level **Error Boundary** component catches unexpected render-time crashes so one broken page doesn't blank the whole app.

### 10.3 Standard API Response Format

**Success:**
```json
{
  "success": true,
  "message": "Contact created successfully",
  "data": { }
}
```

**Error:**
```json
{
  "success": false,
  "message": "Contact not found",
  "error": {
    "code": "NOT_FOUND",
    "details": null
  }
}
```

### 10.4 Validation Response Format

```json
{
  "success": false,
  "message": "Validation failed",
  "errors": [
    { "field": "email", "message": "Email is required" },
    { "field": "phone", "message": "Phone number is invalid" }
  ]
}
```

Keeping this shape identical across every endpoint means the frontend needs **one** generic error-handling function, not custom logic per API call.

---

## 11. Security Planning

| Concern | Approach |
|---|---|
| **JWT** | Used for stateless authentication. Access token carries user ID + role, signed with `JWT_SECRET`, short-lived (e.g., 15 min). A longer-lived refresh token issues new access tokens without forcing re-login. Tokens are verified on every protected request via middleware. |
| **bcrypt** | Passwords are never stored in plain text. `bcrypt` hashes passwords with a salt (`BCRYPT_SALT_ROUNDS`) before saving to MongoDB, and compares hashes on login — the original password is never recoverable. |
| **CORS** | Backend explicitly allow-lists only the deployed frontend's origin (`CLIENT_URL`) plus localhost in dev — prevents arbitrary websites from calling the API using a logged-in user's browser session. |
| **Rate Limiting** | Middleware (e.g., `express-rate-limit`) caps requests per IP within a time window — mitigates brute-force login attempts and abuse. Applied more strictly to `/auth` routes. |
| **Helmet** | Sets secure HTTP headers by default (prevents clickjacking, MIME sniffing, disables `X-Powered-By`, etc.) — a baseline hardening layer with near-zero effort. |
| **Input Validation** | Every request body is validated against a schema (e.g., Joi/Zod) in `validations/`, enforced by middleware **before** it reaches a controller — prevents malformed/malicious data from ever touching business logic or the database. |
| **Additional baseline practices** | HTTPS enforced everywhere (handled by Vercel/Render), sensitive env vars never committed, MongoDB Atlas IP allow-listing, least-privilege DB user, `role.middleware.js` enforcing RBAC on sensitive endpoints. |

---

## 12. Development Standards

| Area | Standard |
|---|---|
| **Folder naming** | lowercase, kebab-case for multi-word folders (`sales-pipeline/`, not `SalesPipeline/`). |
| **File naming** | PascalCase for React components (`ContactCard.jsx`); camelCase for everything else (`contactService.js`, `authMiddleware.js`); `.model.js` / `.controller.js` / `.service.js` / `.route.js` suffixes on the backend for instant identification. |
| **Git commits** | Follow **Conventional Commits**: `feat:`, `fix:`, `chore:`, `refactor:`, `docs:`, `style:`, `test:`. Example: `feat(contacts): add contact search and filter`. Keeps history readable and enables changelog generation later. |
| **Branch naming** | `feature/<short-description>`, `fix/<short-description>`, `chore/<short-description>` — e.g., `feature/contact-crud`, `fix/jwt-refresh-bug`. `main` is always deployable; work happens on branches merged via PR. |
| **Reusable code** | If logic/UI is duplicated in 2+ places, extract it (hook, util, component, service function) rather than copy-pasting. But don't over-abstract on the first use — extract on the second repetition, not preemptively. |
| **Clean architecture** | Strict separation of concerns across layers (routes → controllers → services → models on backend; pages → components → services on frontend). No layer should skip another (e.g., a controller should never write a raw Mongoose query that belongs in a service). Keep functions small and single-purpose. |
| **Code reviews** | Every PR reviewed before merging into `main`, even solo — use it as a self-review checkpoint. |
| **Linting/formatting** | ESLint + Prettier configured on both frontend and backend from day one, enforced pre-commit if possible — prevents style debates and catches bugs early. |

---

## 13. Final Development Roadmap (Post-Phase 1)

Per the PRD's phased plan, once this architecture/foundation is in place:

- **Phase 2 — Authentication Module**: Register, Login, Logout, Forgot Password, JWT issuing/refresh, protected route wiring (frontend + backend).
- **Phase 3 — Dashboard Module**: Summary cards, recent activity feed, Recharts-powered analytics widgets.
- **Phase 4 — Contacts & Companies Module**: Full CRUD, search/filter, notes, tags, file attachments (Cloudinary).
- **Phase 5 — Deals & Sales Pipeline**: Deal CRUD, pipeline stage management (kanban-style board), deal ownership.
- **Phase 6 — Tasks & Activities**: Task CRUD (calls/meetings/follow-ups), due dates/priority, activity timeline logging.
- **Phase 7 — Reports & Analytics**: Revenue reports, won-vs-lost stats, sales performance dashboards.
- **Phase 8 — User Management & Security**: Admin user management, role assignment, RBAC enforcement across all modules.
- **Phase 9 — Testing & Cloud Deployment**: Unit/integration tests, final Vercel + Render deployment, environment hardening, monitoring.

Each of these phases will build strictly on top of the folder structure, naming conventions, and layering rules defined here — no phase should need to restructure the foundation, only fill it in.
