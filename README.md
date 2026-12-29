<div align="center">

# Job Finder — Client

**A modern, full-stack career portal featuring multi-facet search, role-based dashboards, an end-to-end ATS pipeline, private cloud resume previews, and AI-powered matching.**

<p>
  <img src="https://img.shields.io/badge/React-19.3-61DAFB?style=flat-square&logo=react&logoColor=000" alt="React 19.3" />
  <img src="https://img.shields.io/badge/Vite-8.4-646CFF?style=flat-square&logo=vite&logoColor=fff" alt="Vite 8.4" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-4.3-06B6D4?style=flat-square&logo=tailwindcss&logoColor=fff" alt="Tailwind CSS 4.3" />
  <img src="https://img.shields.io/badge/React_Router-7.18-CA4245?style=flat-square&logo=reactrouter&logoColor=fff" alt="React Router 7.18" />
  <img src="https://img.shields.io/badge/Recharts-3.11-22B5BF?style=flat-square" alt="Recharts 3.11" />
  <img src="https://img.shields.io/badge/Hosted_on-Vercel-000000?style=flat-square&logo=vercel&logoColor=fff" alt="Hosted on Vercel" />
  <img src="https://img.shields.io/badge/npm_audit-0_vulnerabilities-22C55E?style=flat-square" alt="npm audit 0 vulnerabilities" />
  <img src="https://img.shields.io/badge/Tests-5%2F5_Vitest-6E9F18?style=flat-square&logo=vitest&logoColor=fff" alt="Vitest 5/5 passing" />
</p>

<p>
  <strong><a href="https://job-finder-one-xi.vercel.app">Live App</a></strong>
  &nbsp;&middot;&nbsp;
  <strong><a href="https://job-filder-server.vercel.app">Live REST API</a></strong>
  &nbsp;&middot;&nbsp;
  <strong><a href="https://github.com/kamru1i/job-finder-server">Server Repository</a></strong>
</p>

</div>

<p align="center">
  <img src="./docs/preview.png" alt="Job Finder Live Desktop Preview" width="100%" />
</p>

> **30-Second Reviewer Walkthrough**
>
> 1. **Discover Jobs:** Search directly from the Hero quick-search bar or head to [`/allJobs`](https://job-finder-one-xi.vercel.app/allJobs) to test live keyword search, category/type/work-mode/salary filters, sorting, and server-side pagination.
> 2. **Inspect & Match:** Open any job card (`/jobDetails/:id`) to check its deadline badge, bookmark/share buttons, view counter, SEO `JobPosting` schema, and the **AI Resume Match Analyzer**.
> 3. **1-Click Demo Access:** Visit [`/auth`](https://job-finder-one-xi.vercel.app/auth) and click **Demo Recruiter** or **Demo Candidate** (no sign-up needed):
>    - **Recruiter Hub (`/admin`):** Recharts analytics dashboard, job CRUD + AI description generator, ATS candidate pipeline with private PDF resume previews, and manual job-alert digest trigger.
>    - **Candidate Dashboard (`/dashboard`):** Submitted application tracking with status timeline, custom daily/weekly job alerts, and profile editor.

---

## Table of Contents

- [Project Overview & System Architecture](#project-overview--system-architecture)
- [Key Features](#key-features)
- [Application Routes](#application-routes)
- [Performance & Security Highlights](#performance--security-highlights)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Local Development Setup](#local-development-setup)
- [Environment Variables](#environment-variables)
- [CI/CD & Deployment](#cicd--deployment)
- [Author](#author)

---

## Project Overview & System Architecture

**Job Finder** transforms a traditional static career page into a production-grade hiring platform built for both candidates and recruiting teams. This repository hosts the **React 19 + Vite 8** frontend SPA, paired with the companion **[`job-finder-server`](https://github.com/kamru1i/job-finder-server)** Express 5 REST API.

Key engineering practices demonstrated across the dual-repo stack include modular architecture, role-based access control (`candidate` / `recruiter`), private cloud resume streaming, structured AI outputs with graceful fallbacks, route-level code splitting, SEO structured data (`JSON-LD JobPosting`), automated testing, and GitHub Actions CI.

```mermaid
flowchart LR
  subgraph Client["Frontend SPA (Vercel — Vite 8)"]
    UI["React 19 + Tailwind CSS v4"]
    Router["React Router 7 (Lazy Routes)"]
    Charts["Recharts Analytics (Async Chunk)"]
  end

  subgraph Server["REST API (Vercel Fluid Compute — Node 24)"]
    API["Express 5 Modular API"]
    Auth["scrypt + jose HS256 JWT"]
    AI["Vercel AI SDK 7 (Gemini 3.7 Flash)"]
    Sched["Vercel Schedules (Daily Digest)"]
  end

  subgraph Services["Cloud Services"]
    DB[("MongoDB Atlas 8")]
    Blob["Private Vercel Blob Storage"]
    SMTP["Nodemailer (Gmail SMTP)"]
  end

  subgraph DevOps["CI/CD Pipeline"]
    GH["GitHub Actions (lint · test · build)"]
    Deploy["Vercel Git Auto-Deploy"]
  end

  UI --> Router
  Router --> Charts
  UI -- "HTTPS JSON / Bearer JWT" --> API
  API --> Auth
  API --> DB
  API --> Blob
  API --> AI
  API --> SMTP
  Sched -- "POST /api/schedules/job-alerts" --> API
  GH --> Deploy
  Deploy --> Client
  Deploy --> Server
```

---

## Key Features

| Area | Capabilities | Engineering Highlights |
| --- | --- | --- |
| **Search, Filters & Pagination** | Debounced keyword search, category, job type, work mode (`Remote` / `Hybrid` / `On-site`), salary min/max range, 5 sort modes, and server-side pagination | URL-synced query params (`useSearchParams`), active filter chips, `AbortController` request cancellation |
| **Bookmarks, Sharing & Deadlines** | Save/unsave roles, 1-click job link copy, live `Open` / `Closing Soon` / `Expired` / `Closed` / `Draft` badges | `SavedJobsContext` persists to `localStorage` for guests and syncs to MongoDB when authenticated; expired/closed roles block applications |
| **Companies & Live Categories** | Browse hiring companies directory (`/companies`), company profiles (`/companies/:slug`), and 10 category cards with real open-role counts | All category icons statically bundled in `categoryIcons.js` (zero broken `/src/assets` paths in production) |
| **Authentication & RBAC** | Register/sign in as Candidate or Recruiter plus 1-click **Demo Recruiter** and **Demo Candidate** buttons | `AuthContext` restores sessions via `/api/auth/me`, auto-attaches `Authorization: Bearer` headers, and guards routes with `ProtectedRoute` |
| **Candidate Dashboard** | View submitted applications, expandable status history timeline, custom daily/weekly job alerts, resume preview, and profile editor | Authenticated PDF Blob preview modal with automatic `URL.revokeObjectURL` cleanup |
| **Recruiter Hub & ATS Pipeline** | Job CRUD (Create, Edit, Delete, Draft/Open/Closed, Featured toggle), ATS status pipeline (`Pending` → `Shortlisted` → `Interview` → `Hired` / `Rejected`) with notes, and Recharts analytics | Role-guarded (`/admin`), automated candidate status emails, live **"Send Digest Now"** trigger for scheduled alerts |
| **AI Hiring Suite** | PDF Resume-to-Job Match Score (matched/missing skills & tips), AI Cover Letter generator, and AI Job Circular generator | Powered by Vercel AI SDK 7 + `google/gemini-3.7-flash` on the server with transparent AI / Smart Rubric Analyzer mode badge |
| **Dark Mode, UX & SEO** | Persistent light/dark theme toggle, responsive sticky navigation, loading skeletons, retry states, SweetAlert2 toasts, and dynamic meta tags | `ThemeContext` + Tailwind v4 CSS tokens; `usePageSeo` injects OpenGraph, Twitter Card, and Google `JSON-LD JobPosting` schema |

---

## Application Routes

| Route | Layout | Access | Description |
| --- | --- | --- | --- |
| `/` | `Main` | Public | Landing page with Hero quick search, live Categories, Featured Jobs, and Job Alert banner *(eager)* |
| `/allJobs` | `Main` | Public | Filterable, sortable, URL-synced, paginated job directory *(lazy)* |
| `/jobDetails/:id` | `Main` | Public | Full job posting with view tracking, `JobPosting` JSON-LD, Save/Share, and AI Resume Match Analyzer *(lazy)* |
| `/applyNow/:id` | `Main` | Public | Application form with PDF upload, live AI Match Check, and AI Cover Letter generator *(lazy)* |
| `/category/:categoryName` | `Main` | Public | Jobs filtered by selected category *(lazy)* |
| `/companies` | `Main` | Public | Searchable directory of hiring companies with open role counts *(lazy)* |
| `/companies/:slug` | `Main` | Public | Company profile page listing all open positions at that company *(lazy)* |
| `/saved` | `Main` | Public | Bookmarked jobs (browser-persisted for guests, account-synced when signed in) *(lazy)* |
| `/auth` | `Main` | Public | Sign In / Sign Up tabs with Candidate/Recruiter selection and 1-click Demo Access *(lazy)* |
| `/dashboard` | `Main` | Protected (`auth`) | Candidate Dashboard: My Applications, Job Alerts, and Profile settings *(lazy)* |
| `/admin` | `Main` | Protected (`recruiter`) | Recruiter Hub: Lazy Recharts Analytics, Manage Jobs, ATS Pipeline, and Job Alerts *(lazy)* |
| `/uploadNewJob` | `Main` | Protected (`recruiter`) | Create or edit (`?edit=:id`) job listings with AI Job Circular drafting *(lazy)* |
| `*` | `Main` | Public | Styled 404 fallback page with navigation actions *(eager)* |

---

## Performance & Security Highlights

- **Code Splitting & Bundle Size (verified Vite 8.4.6 build in `1.04s`, 0 warnings):**
  - Main initial entry chunk: **`483.55 kB`** (`149.05 kB` gzip) — cut by over 50% from `1,033.63 kB` by lazy-loading secondary routes and isolating Recharts.
  - `AnalyticsTab` (Recharts async chunk): **`465.31 kB`** (`129.59 kB` gzip) — fetched only when recruiters open the Analytics tab.
  - Individual lazy route chunks: **`1.84 kB` – `16.18 kB`** (`0.85 kB` – `4.74 kB` gzip).
  - Stylesheet bundle: **`49.82 kB`** (`9.42 kB` gzip).
- **Security & Hygiene:**
  - `npm audit`: **0 vulnerabilities**.
  - `eslint .` (ESLint 10 flat config + `react-hooks` v7): **0 errors, 0 warnings**.
  - Unit & component tests (`vitest` + `@testing-library/react`): **5/5 passing**.
  - Client-side PDF validation (`application/pdf` + `2.8 MB` cap so base64 JSON stays safely under Vercel's `4.5 MB` body limit).
  - Private resume previews fetched exclusively via authenticated `Authorization: Bearer` requests into short-lived Blob URLs that are revoked on modal unmount.
  - No secrets stored in client code or repository history.

---

## Tech Stack

| Layer | Technologies |
| --- | --- |
| **Core UI** | React `19.3.1`, React DOM `19.3.1`, Radix UI (`accordion`, `slot`), `class-variance-authority`, `clsx`, `tailwind-merge` |
| **Routing & Forms** | React Router DOM `7.18.8`, React Hook Form `7.94.0`, SweetAlert2 `11.27.0` |
| **Data Viz & Icons** | Recharts `3.11.3`, Lucide React `1.96.0`, React Icons `5.7.0` |
| **Build & Styling** | Vite `8.4.6`, `@vitejs/plugin-react` `6.4.0`, Tailwind CSS `4.3.5`, `@tailwindcss/vite` `4.3.5`, `tw-animate-css` `1.5.0` |
| **Testing & Quality** | Vitest `5.1.2`, Happy DOM `21.0.4`, Testing Library (`react` `16.3.3`, `jest-dom` `8.0.0`), ESLint `10.17.0` |
| **Hosting & CI** | Vercel (Static SPA + SPA Rewrites, Node `24.x`), GitHub Actions (`.github/workflows/ci.yml`) |

---

## Project Structure

```text
job-finder-client/
├── .github/
│   └── workflows/
│       └── ci.yml                       # GitHub Actions: npm ci, lint, test, build
├── docs/
│   └── preview.png                      # Live desktop preview screenshot (1280×900)
├── public/
│   ├── categoryList.json                # Reference category metadata
│   ├── favicon.png                      # App favicon
│   └── jobs.json                        # Reference sample job data
├── src/
│   ├── assets/                          # Logos, hero banners, and 10 category PNG icons
│   ├── components/
│   │   ├── ui/
│   │   │   ├── accordion.jsx            # Radix Accordion primitive
│   │   │   ├── button.jsx               # CVA Button primitive
│   │   │   └── file/FileUpload.jsx      # Drag-and-drop PDF validator (2.8 MB cap)
│   │   ├── AiResumeMatcher.jsx          # Interactive AI match score & tips panel
│   │   ├── DeadlineBadge.jsx            # Semantic job status/deadline badge
│   │   ├── JobFilters.jsx               # Multi-facet search, filter, sort & chips bar
│   │   ├── ProtectedRoute.jsx           # Auth & recruiter role route guard
│   │   └── ResumePreviewModal.jsx       # Authenticated private PDF iframe modal
│   ├── context/
│   │   ├── AuthContext.jsx              # JWT session, login/register & demo access
│   │   ├── SavedJobsContext.jsx         # Guest localStorage + DB bookmark sync
│   │   └── ThemeContext.jsx             # Light/dark theme state & persistence
│   ├── lib/
│   │   ├── api.js                       # Centralized API client with Bearer token auth
│   │   ├── categoryIcons.js             # Static PNG icon mapping for prod bundles
│   │   ├── jobUtils.js                  # Deadline, slug, share & badge helpers
│   │   ├── seo.js                       # Dynamic meta tags & JSON-LD JobPosting hook
│   │   └── utils.js                     # Tailwind class-merge helper (cn)
│   ├── Main/
│   │   └── Main.jsx                     # Shared layout shell + ScrollRestoration
│   ├── Pages/
│   │   ├── AdminDashboard/              # Recruiter Hub (Analytics, Jobs, ATS, Alerts)
│   │   ├── AllJobs/                     # Paginated & filterable job directory
│   │   ├── ApplyNow/                    # Application form + AI cover letter & matcher
│   │   ├── Auth/                        # Sign In / Sign Up + 1-click demo buttons
│   │   ├── CandidateDashboard/          # My Applications, Job Alerts & Profile
│   │   ├── CategoryWiseJob/             # Category-filtered listings
│   │   ├── Companies/                   # Hiring companies directory & profile pages
│   │   ├── Home/                        # Banner, Category, Featured Jobs, Alert Banner
│   │   ├── JobDetails/                  # Full role view, SEO schema, AI match widget
│   │   ├── SavedJobs/                   # Bookmarked roles view
│   │   ├── Shared/                      # Nav, Footer, JobCard, ErrorPage
│   │   └── UploadNewJob/                # Create/Edit job form with AI generator
│   ├── Routes/
│   │   └── router.jsx                   # Route tree with React.lazy code splitting
│   ├── tests/
│   │   ├── setup.js                     # Testing Library matchers setup
│   │   └── jobUtils.test.jsx            # Utility & DeadlineBadge unit tests
│   ├── index.css                        # Tailwind CSS v4 theme & animations
│   └── main.jsx                         # App bootstrap with providers
├── .env.example                         # Environment variable template
├── components.json                      # UI component configuration
├── eslint.config.js                     # ESLint 10 flat configuration
├── index.html                           # Entry HTML document
├── package.json                         # Dependencies & scripts
├── vercel.json                          # Vercel SPA rewrite rules
└── vite.config.js                       # Vite 8, Tailwind v4 & Vitest config
```

---

## Local Development Setup

### Prerequisites

- **Node.js** `>= 22` (production runs on `24.x`)
- **npm** `>= 10`
- Running instance of [`job-finder-server`](https://github.com/kamru1i/job-finder-server) (or use the live API URL)

### Installation & Commands

```bash
# 1. Clone the repository
git clone https://github.com/kamru1i/job-finder-client.git
cd job-finder-client

# 2. Install dependencies
npm install

# 3. Configure environment variables
cp .env.example .env

# 4. Start the local dev server
npm run dev
```

Available scripts:

| Command | Description |
| --- | --- |
| `npm run dev` | Starts Vite development server with HMR |
| `npm run build` | Builds optimized production bundle into `dist/` |
| `npm run preview` | Previews the production build locally |
| `npm run lint` | Runs ESLint 10 across the repository |
| `npm test` | Runs Vitest unit & component tests once |

---

## Environment Variables

Create a `.env` file in the project root (see `.env.example`):

| Variable | Description | Example / Default |
| --- | --- | --- |
| `VITE_API_URL` | Base URL for the Job Finder REST API backend | `https://job-filder-server.vercel.app` (or `http://localhost:5000` locally) |

---

## CI/CD & Deployment

- **Continuous Integration (`.github/workflows/ci.yml`):** Runs automatically on every push and pull request to `main` using Node.js `24`:
  1. `npm ci`
  2. `npm run lint`
  3. `npm test`
  4. `npm run build`
- **Production Hosting (Vercel):** Connected directly to `kamru1i/job-finder-client` (`main` branch) with automatic deployments on push. Uses `vercel.json` to rewrite SPA routes to `/index.html` for seamless deep linking on Node.js `24.x`.

---

## Author

**Kamrul Islam** — Full-Stack Web Developer

- GitHub: [@kamru1i](https://github.com/kamru1i)
- Live App: [job-finder-one-xi.vercel.app](https://job-finder-one-xi.vercel.app)
- Live API: [job-filder-server.vercel.app](https://job-filder-server.vercel.app)
- Server Repository: [kamru1i/job-finder-server](https://github.com/kamru1i/job-finder-server)
